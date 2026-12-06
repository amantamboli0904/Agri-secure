export type Language = 'en' | 'hi' | 'mr';

export type UserRole = 'landing' | 'farmer' | 'seller' | 'admin';

export type SellerStatus = 'Pending' | 'Approved' | 'Blocked';

export type ProductType = 'seed' | 'pesticide' | 'fertilizer';

export type SoilType = 'Black' | 'Red' | 'Alluvial';

export type Season = 'Kharif' | 'Rabi';

export type PacketStatus = 'unused' | 'used';

export type VerificationOutcome =
  | 'GENUINE'
  | 'FAKE_ALREADY_USED'
  | 'FAKE_INVALID_CODE'
  | 'POSSIBLY_FAKE_QR';

export type InspectionStage =
  | 'Reported'
  | 'Field Inspection'
  | 'Lab Analysis'
  | 'Resolved';

export interface Seller {
  id: string;
  ownerUid: string;
  businessName: string;
  ownerName: string;
  gstNumber: string;
  licenseNumber: string;
  phone?: string;
  address?: string;
  email?: string;
  state: string;
  district: string;
  status: SellerStatus;
  registeredAt: string;
}

export interface Product {
  id: string;
  sellerId: string;
  ownerUid: string;
  name: string;
  type: ProductType;
  company: string;
  batchNumber: string;
  mfgDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  dosage: string;
  suitableSoils: SoilType[];
  suitableSeasons: Season[];
  targetDiseases: string[]; // disease IDs
  createdAt: string;
  isRecalled?: boolean;
  recallReason?: string;
  recalledBy?: 'manufacturer' | 'government';
  recalledAt?: string;
}

export interface Packet {
  id: string;
  productId: string;
  ownerUid: string;
  batchNumber: string;
  serialNumber: number;
  outerQrPayload: string; // AES-256 encrypted JSON of { productId, batchNumber }
  scratchCode?: string; // Loaded only for the owning manufacturer from packets/{id}/secret/slip
  scratchCodeHash: string;
  status: PacketStatus;
  redeemedByUid?: string;
  redeemedAt?: string;
  createdAt: string;
}

export interface QrDecryptedPayload {
  productId: string;
  batchNumber: string;
}

export interface FakeReport {
  id: string;
  reporterUid: string;
  productId?: string;
  sellerUid?: string;
  productName: string;
  batchNumber?: string;
  sellerShopName: string;
  state: string;
  district: string;
  reason: 'ALREADY_USED' | 'INVALID_CODE' | 'INVALID_QR' | 'SUSPICIOUS_SELLER';
  note?: string;
  photoDataUrl?: string;
  reportedAt: string; // ISO string
  caseStatus?: InspectionStage;
  sampleId?: string;
  inspectorNote?: string;
}

export interface ScanHistoryItem {
  id: string;
  userId: string;
  scannedAt: string;
  productId?: string;
  productName: string;
  company?: string;
  batchNumber?: string;
  scratchCodeEntered?: string;
  outcome: VerificationOutcome;
  isExpired?: boolean;
  isSellerBlocked?: boolean;
  isRecalled?: boolean;
}

export interface LocalizedText {
  en: string;
  hi: string;
  mr: string;
}

export interface CropRecommendation {
  id: string;
  soil: SoilType;
  season: Season;
  rank: number;
  cropName: LocalizedText;
  seedVariety: string;
  seedRatePerAcre: LocalizedText;
  fertilizerName: string;
  fertilizerDosagePerAcre: LocalizedText;
  applicationTiming: LocalizedText;
  yieldPotential: string;
  linkedDiseaseId?: string;
}

export interface DiseaseInfo {
  id: string;
  name: LocalizedText;
  cropsAffected: LocalizedText;
  symptoms: LocalizedText;
  description: LocalizedText;
  preventionAndTreatment: LocalizedText;
  imagePath?: string;
  severity: 'High' | 'Moderate';
}

export interface FarmerPreferences {
  soil: SoilType;
  season: Season;
}

export type AuthRole = 'farmer' | 'manufacturer' | 'government';

export interface AuthSession {
  userId: string;
  role: AuthRole;
  name: string;
  identifier: string;
  sellerId?: string;
  state?: string;
  district?: string;
  farmerPrefs?: FarmerPreferences;
  loginTime: string;
}
