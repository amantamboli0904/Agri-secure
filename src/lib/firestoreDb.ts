import {
  collection,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { computePacketId, computeScratchHash, encryptQrPayload, normalizeScratchCode } from './crypto';
import { generateScratchCode } from './codeGenerator';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  FakeReport,
  FarmerPreferences,
  InspectionStage,
  Packet,
  Product,
  ScanHistoryItem,
  Seller,
  SellerStatus,
} from '../types';

function toIsoString(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value && typeof (value as { toDate?: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

function mapSeller(data: Record<string, unknown>): Seller {
  return {
    id: String(data.id),
    ownerUid: String(data.ownerUid),
    businessName: String(data.businessName),
    ownerName: String(data.ownerName),
    gstNumber: String(data.gstNumber),
    licenseNumber: String(data.licenseNumber),
    state: String(data.state),
    district: String(data.district),
    status: data.status as SellerStatus,
    registeredAt: toIsoString(data.registeredAt),
  };
}

function mapProduct(data: Record<string, unknown>): Product {
  return {
    id: String(data.id),
    sellerId: String(data.sellerId),
    ownerUid: String(data.ownerUid),
    name: String(data.name),
    type: data.type as Product['type'],
    company: String(data.company),
    batchNumber: String(data.batchNumber),
    mfgDate: String(data.mfgDate),
    expiryDate: String(data.expiryDate),
    dosage: String(data.dosage),
    suitableSoils: Array.isArray(data.suitableSoils) ? (data.suitableSoils as Product['suitableSoils']) : [],
    suitableSeasons: Array.isArray(data.suitableSeasons) ? (data.suitableSeasons as Product['suitableSeasons']) : [],
    targetDiseases: Array.isArray(data.targetDiseases) ? (data.targetDiseases as string[]) : [],
    createdAt: toIsoString(data.createdAt),
    isRecalled: Boolean(data.isRecalled),
    recallReason: typeof data.recallReason === 'string' ? data.recallReason : undefined,
    recalledBy:
      data.recalledBy === 'manufacturer' || data.recalledBy === 'government'
        ? data.recalledBy
        : undefined,
    recalledAt: data.recalledAt ? toIsoString(data.recalledAt) : undefined,
  };
}

function mapPacket(data: Record<string, unknown>): Packet {
  return {
    id: String(data.id),
    productId: String(data.productId),
    ownerUid: String(data.ownerUid),
    batchNumber: String(data.batchNumber),
    serialNumber: Number(data.serialNumber),
    outerQrPayload: String(data.outerQrPayload),
    scratchCodeHash: String(data.scratchCodeHash),
    status: data.status as Packet['status'],
    redeemedByUid: typeof data.redeemedByUid === 'string' ? data.redeemedByUid : undefined,
    redeemedAt: data.redeemedAt ? toIsoString(data.redeemedAt) : undefined,
    createdAt: toIsoString(data.createdAt),
  };
}

function mapScanHistory(data: Record<string, unknown>): ScanHistoryItem {
  return {
    id: String(data.id),
    userId: String(data.userId),
    scannedAt: toIsoString(data.scannedAt),
    productId: typeof data.productId === 'string' ? data.productId : undefined,
    productName: String(data.productName),
    company: typeof data.company === 'string' ? data.company : undefined,
    batchNumber: typeof data.batchNumber === 'string' ? data.batchNumber : undefined,
    scratchCodeEntered:
      typeof data.scratchCodeEntered === 'string' ? data.scratchCodeEntered : undefined,
    outcome: data.outcome as ScanHistoryItem['outcome'],
    isExpired: Boolean(data.isExpired),
    isSellerBlocked: Boolean(data.isSellerBlocked),
    isRecalled: Boolean(data.isRecalled),
  };
}

function mapFakeReport(data: Record<string, unknown>): FakeReport {
  return {
    id: String(data.id),
    reporterUid: String(data.reporterUid),
    productId: typeof data.productId === 'string' ? data.productId : undefined,
    sellerUid: typeof data.sellerUid === 'string' ? data.sellerUid : undefined,
    productName: String(data.productName),
    batchNumber: typeof data.batchNumber === 'string' ? data.batchNumber : undefined,
    sellerShopName: String(data.sellerShopName),
    state: String(data.state),
    district: String(data.district),
    reason: data.reason as FakeReport['reason'],
    note: typeof data.note === 'string' ? data.note : undefined,
    photoDataUrl: typeof data.photoDataUrl === 'string' ? data.photoDataUrl : undefined,
    reportedAt: toIsoString(data.reportedAt),
    caseStatus: (data.caseStatus as InspectionStage) || 'Reported',
    sampleId: typeof data.sampleId === 'string' ? data.sampleId : undefined,
    inspectorNote: typeof data.inspectorNote === 'string' ? data.inspectorNote : undefined,
  };
}

function maskScratchCode(code: string): string {
  const clean = normalizeScratchCode(code);
  if (clean.length <= 4) return clean;
  if (clean.length <= 8) return `${clean.slice(0, 2)}****${clean.slice(-2)}`;
  return `${clean.slice(0, 4)}-****-${clean.slice(-4)}`;
}

// ---------- FARMER OPERATIONS ----------

export async function loadFarmerWorkspace(uid: string): Promise<{
  products: Product[];
  scanHistory: ScanHistoryItem[];
}> {
  let products: Product[] = [];
  let scanHistory: ScanHistoryItem[] = [];

  try {
    const prodSnap = await getDocs(
      query(collection(db, 'products'), where('isRecalled', '==', false), limit(100))
    );
    products = prodSnap.docs
      .map((d) => mapProduct(d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'products');
  }

  try {
    const histSnap = await getDocs(
      query(collection(db, 'scanHistory'), where('userId', '==', uid), limit(100))
    );
    scanHistory = histSnap.docs
      .map((d) => mapScanHistory(d.data() as Record<string, unknown>))
      .sort((a, b) => b.scannedAt.localeCompare(a.scannedAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'scanHistory');
  }

  return { products, scanHistory };
}

export async function verifyOuterQrInFirestore(
  productId: string,
  batchNumber: string
): Promise<{ product: Product; seller: Seller | null } | null> {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(productId)) {
    return null;
  }

  let prodSnap;
  try {
    prodSnap = await getDoc(doc(db, 'products', productId));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `products/${productId}`);
  }

  if (!prodSnap.exists()) return null;
  const product = mapProduct(prodSnap.data() as Record<string, unknown>);
  if (product.batchNumber !== batchNumber) return null;

  let seller: Seller | null = null;
  try {
    const sellerSnap = await getDoc(doc(db, 'sellers', product.sellerId));
    if (sellerSnap.exists()) {
      seller = mapSeller(sellerSnap.data() as Record<string, unknown>);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `sellers/${product.sellerId}`);
  }

  return { product, seller };
}

export async function verifyAndRedeemScratchCodeInFirestore(
  productId: string,
  rawCode: string,
  userId: string
): Promise<{
  outcome: 'GENUINE' | 'FAKE_ALREADY_USED' | 'FAKE_INVALID_CODE';
  timestamp: string;
  maskedCode: string;
}> {
  const normalized = normalizeScratchCode(rawCode);
  const maskedCode = maskScratchCode(normalized);
  const packetId = computePacketId(productId, normalized);
  const expectedHash = computeScratchHash(productId, normalized);
  const packetRef = doc(db, 'packets', packetId);

  try {
    const txResult = await runTransaction(db, async (tx) => {
      const snap = await tx.get(packetRef);
      if (!snap.exists()) {
        return {
          outcome: 'FAKE_INVALID_CODE' as const,
          timestamp: new Date().toISOString(),
        };
      }
      const data = snap.data() as Record<string, unknown>;
      if (data.productId !== productId || data.scratchCodeHash !== expectedHash) {
        return {
          outcome: 'FAKE_INVALID_CODE' as const,
          timestamp: new Date().toISOString(),
        };
      }
      if (data.status === 'used') {
        return {
          outcome: 'FAKE_ALREADY_USED' as const,
          timestamp: toIsoString(data.redeemedAt),
        };
      }

      tx.update(packetRef, {
        status: 'used',
        redeemedByUid: userId,
        redeemedAt: serverTimestamp(),
      });

      return {
        outcome: 'GENUINE' as const,
        timestamp: new Date().toISOString(),
      };
    });

    return {
      ...txResult,
      maskedCode,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `packets/${packetId}`);
  }
}

export async function recordScanInFirestore(
  uid: string,
  item: Omit<ScanHistoryItem, 'id' | 'userId' | 'scannedAt'>,
  isFakeDetection: boolean
): Promise<ScanHistoryItem> {
  const scanId = `scan_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const payload: Record<string, unknown> = {
    id: scanId,
    userId: uid,
    scannedAt: serverTimestamp(),
    productName: item.productName.slice(0, 160),
    outcome: item.outcome,
    isExpired: Boolean(item.isExpired),
    isSellerBlocked: Boolean(item.isSellerBlocked),
    isRecalled: Boolean(item.isRecalled),
  };
  if (item.productId) payload.productId = item.productId.slice(0, 128);
  if (item.company) payload.company = item.company.slice(0, 140);
  if (item.batchNumber) payload.batchNumber = item.batchNumber.slice(0, 60);
  if (item.scratchCodeEntered) payload.scratchCodeEntered = item.scratchCodeEntered.slice(0, 20);

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'scanHistory', scanId), payload);
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `scanHistory/${scanId}`);
  }

  if (isFakeDetection) {
    const metricsRef = doc(db, 'metrics', 'global');
    try {
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(metricsRef);
        if (!snap.exists()) {
          tx.set(metricsRef, {
            fakeDetectionsCount: 1,
            updatedAt: serverTimestamp(),
          });
        } else {
          const current = Number(snap.data().fakeDetectionsCount) || 0;
          tx.update(metricsRef, {
            fakeDetectionsCount: current + 1,
            updatedAt: serverTimestamp(),
          });
        }
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'metrics/global');
    }
  }

  return {
    ...item,
    id: scanId,
    userId: uid,
    scannedAt: new Date().toISOString(),
  };
}

export async function clearFarmerScanHistoryInFirestore(scanIds: string[]): Promise<void> {
  if (scanIds.length === 0) return;
  try {
    for (let i = 0; i < scanIds.length; i += 400) {
      const chunk = scanIds.slice(i, i + 400);
      const batch = writeBatch(db);
      for (const id of chunk) {
        batch.delete(doc(db, 'scanHistory', id));
      }
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, 'scanHistory');
  }
}

export async function updateFarmerPreferencesInFirestore(
  uid: string,
  prefs: FarmerPreferences
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid), {
      soil: prefs.soil,
      season: prefs.season,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function submitFakeReportInFirestore(
  reporterUid: string,
  report: Omit<FakeReport, 'id' | 'reporterUid' | 'reportedAt'>
): Promise<FakeReport> {
  const reportId = `rep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const payload: Record<string, unknown> = {
    id: reportId,
    reporterUid,
    productName: report.productName.trim().slice(0, 160),
    sellerShopName: report.sellerShopName.trim().slice(0, 140),
    state: report.state.slice(0, 60),
    district: report.district.slice(0, 60),
    reason: report.reason,
    reportedAt: serverTimestamp(),
    caseStatus: 'Reported',
    updatedAt: serverTimestamp(),
  };

  if (report.productId) payload.productId = report.productId.slice(0, 128);
  if (report.sellerUid) payload.sellerUid = report.sellerUid.slice(0, 128);
  if (report.batchNumber) payload.batchNumber = report.batchNumber.slice(0, 60);
  if (report.note?.trim()) payload.note = report.note.trim().slice(0, 600);
  if (report.photoDataUrl && report.photoDataUrl.length <= 80000) {
    payload.photoDataUrl = report.photoDataUrl;
  }

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'fakeReports', reportId), payload);
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `fakeReports/${reportId}`);
  }

  return {
    ...report,
    id: reportId,
    reporterUid,
    reportedAt: new Date().toISOString(),
    caseStatus: 'Reported',
  };
}

// ---------- MANUFACTURER OPERATIONS ----------

export async function loadManufacturerWorkspace(
  uid: string,
  sellerId: string
): Promise<{
  seller: Seller | null;
  products: Product[];
  packets: Packet[];
  fakeReports: FakeReport[];
}> {
  let seller: Seller | null = null;
  let products: Product[] = [];
  let packets: Packet[] = [];
  let fakeReports: FakeReport[] = [];

  try {
    const sellerSnap = await getDoc(doc(db, 'sellers', sellerId));
    if (sellerSnap.exists()) {
      seller = mapSeller(sellerSnap.data() as Record<string, unknown>);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `sellers/${sellerId}`);
  }

  try {
    const prodSnap = await getDocs(
      query(collection(db, 'products'), where('ownerUid', '==', uid), limit(100))
    );
    products = prodSnap.docs
      .map((d) => mapProduct(d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'products');
  }

  try {
    const pktSnap = await getDocs(
      query(collection(db, 'packets'), where('ownerUid', '==', uid), limit(250))
    );
    packets = pktSnap.docs
      .map((d) => mapPacket(d.data() as Record<string, unknown>))
      .sort((a, b) => a.serialNumber - b.serialNumber);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'packets');
  }

  try {
    const repSnap = await getDocs(
      query(collection(db, 'fakeReports'), where('sellerUid', '==', uid), limit(100))
    );
    fakeReports = repSnap.docs
      .map((d) => mapFakeReport(d.data() as Record<string, unknown>))
      .sort((a, b) => b.reportedAt.localeCompare(a.reportedAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'fakeReports');
  }

  return { seller, products, packets, fakeReports };
}

export async function loadPacketSecretsForBatch(
  packetIds: string[]
): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  if (packetIds.length === 0) return result;

  try {
    const snaps = await Promise.all(
      packetIds.slice(0, 50).map((id) => getDoc(doc(db, 'packets', id, 'secret', 'slip')))
    );
    snaps.forEach((snap, idx) => {
      if (snap.exists()) {
        const code = snap.data().scratchCode;
        if (typeof code === 'string') {
          result[packetIds[idx]] = code;
        }
      }
    });
    return result;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'packets/secret/slip');
  }
}

export async function createProductWithPacketsInFirestore(
  uid: string,
  productData: Omit<Product, 'id' | 'createdAt' | 'ownerUid'>,
  quantity: number
): Promise<{ product: Product; packets: Packet[] }> {
  const qty = Math.max(1, Math.min(50, quantity));
  const productId = `prod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const batchNumber = productData.batchNumber.trim().toUpperCase().slice(0, 60);
  const encryptedOuterQr = encryptQrPayload({ productId, batchNumber });

  const usedCodes = new Set<string>();
  const batch = writeBatch(db);

  batch.set(doc(db, 'products', productId), {
    id: productId,
    sellerId: productData.sellerId,
    ownerUid: uid,
    name: productData.name.trim().slice(0, 140),
    type: productData.type,
    company: productData.company.trim().slice(0, 140),
    batchNumber,
    mfgDate: productData.mfgDate,
    expiryDate: productData.expiryDate,
    dosage: productData.dosage.trim().slice(0, 240),
    suitableSoils: productData.suitableSoils,
    suitableSeasons: productData.suitableSeasons,
    targetDiseases: productData.targetDiseases.slice(0, 10),
    isRecalled: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const createdPackets: Packet[] = [];
  const nowIso = new Date().toISOString();

  for (let i = 0; i < qty; i++) {
    const code = generateScratchCode(usedCodes);
    const packetId = computePacketId(productId, code);
    const scratchCodeHash = computeScratchHash(productId, code);

    batch.set(doc(db, 'packets', packetId), {
      id: packetId,
      productId,
      ownerUid: uid,
      batchNumber,
      serialNumber: i + 1,
      outerQrPayload: encryptedOuterQr,
      scratchCodeHash,
      status: 'unused',
      createdAt: serverTimestamp(),
    });

    batch.set(doc(db, 'packets', packetId, 'secret', 'slip'), {
      ownerUid: uid,
      scratchCode: code,
      createdAt: serverTimestamp(),
    });

    createdPackets.push({
      id: packetId,
      productId,
      ownerUid: uid,
      batchNumber,
      serialNumber: i + 1,
      outerQrPayload: encryptedOuterQr,
      scratchCode: code,
      scratchCodeHash,
      status: 'unused',
      createdAt: nowIso,
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `products/${productId}`);
  }

  const createdProduct: Product = {
    ...productData,
    id: productId,
    ownerUid: uid,
    batchNumber,
    isRecalled: false,
    createdAt: nowIso,
  };

  return { product: createdProduct, packets: createdPackets };
}

export async function toggleBatchRecallInFirestore(
  productId: string,
  recalled: boolean,
  by: 'manufacturer' | 'government',
  reason?: string
): Promise<void> {
  try {
    if (recalled) {
      await updateDoc(doc(db, 'products', productId), {
        isRecalled: true,
        recallReason: (reason || 'Quality inspection directive — sale suspended.').slice(0, 300),
        recalledBy: by,
        recalledAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'products', productId), {
        isRecalled: false,
        recallReason: deleteField(),
        recalledBy: deleteField(),
        recalledAt: deleteField(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `products/${productId}`);
  }
}

// ---------- GOVERNMENT ADMIN OPERATIONS ----------

export async function loadGovernmentWorkspace(): Promise<{
  sellers: Seller[];
  products: Product[];
  packets: Packet[];
  fakeReports: FakeReport[];
  fakeDetectionsCount: number;
}> {
  let sellers: Seller[] = [];
  let products: Product[] = [];
  let packets: Packet[] = [];
  let fakeReports: FakeReport[] = [];
  let fakeDetectionsCount = 0;

  try {
    const selSnap = await getDocs(query(collection(db, 'sellers'), limit(200)));
    sellers = selSnap.docs
      .map((d) => mapSeller(d.data() as Record<string, unknown>))
      .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'sellers');
  }

  try {
    const prodSnap = await getDocs(query(collection(db, 'products'), limit(200)));
    products = prodSnap.docs
      .map((d) => mapProduct(d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'products');
  }

  try {
    const pktSnap = await getDocs(query(collection(db, 'packets'), limit(500)));
    packets = pktSnap.docs.map((d) => mapPacket(d.data() as Record<string, unknown>));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'packets');
  }

  try {
    const repSnap = await getDocs(query(collection(db, 'fakeReports'), limit(200)));
    fakeReports = repSnap.docs
      .map((d) => mapFakeReport(d.data() as Record<string, unknown>))
      .sort((a, b) => b.reportedAt.localeCompare(a.reportedAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'fakeReports');
  }

  try {
    const metricsSnap = await getDoc(doc(db, 'metrics', 'global'));
    if (metricsSnap.exists()) {
      fakeDetectionsCount = Number(metricsSnap.data().fakeDetectionsCount) || 0;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'metrics/global');
  }

  return { sellers, products, packets, fakeReports, fakeDetectionsCount };
}

export async function updateSellerStatusInFirestore(
  sellerId: string,
  status: SellerStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'sellers', sellerId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `sellers/${sellerId}`);
  }
}

export async function updateReportCaseInFirestore(
  reportId: string,
  updates: { caseStatus?: InspectionStage; inspectorNote?: string; sampleId?: string }
): Promise<void> {
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.caseStatus) payload.caseStatus = updates.caseStatus;
  if (typeof updates.inspectorNote === 'string') {
    payload.inspectorNote = updates.inspectorNote.slice(0, 600);
  }
  if (typeof updates.sampleId === 'string') {
    payload.sampleId = updates.sampleId.slice(0, 40);
  }

  try {
    await updateDoc(doc(db, 'fakeReports', reportId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `fakeReports/${reportId}`);
  }
}
