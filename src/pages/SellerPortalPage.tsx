import { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertOctagon,
  Building2,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  LayoutGrid,
  MapPin,
  PackagePlus,
  Printer,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Table2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DISEASES_DATA } from '../data/seedData';
import { formatScratchCodeDisplay, generatePacketQrDataUrl } from '../lib/codeGenerator';
import { pickLocalized } from '../lib/i18n';
import type {
  FakeReport,
  Language,
  Packet,
  Product,
  ProductType,
  Season,
  Seller,
  SoilType,
} from '../types';
import type { TranslationDictionary } from '../lib/i18n';

interface SellerPortalPageProps {
  language: Language;
  activeSeller: Seller | null;
  products: Product[];
  packets: Packet[];
  packetSecrets: Record<string, string>;
  fakeReports: FakeReport[];
  onLoadBatchSecrets: (packetIds: string[]) => Promise<void>;
  onAddProductWithPackets: (
    productData: Omit<Product, 'id' | 'createdAt' | 'ownerUid'>,
    quantity: number
  ) => Promise<Product>;
  onToggleBatchRecall: (productId: string, recalled: boolean, reason?: string) => Promise<void> | void;
  activeTab: 'products' | 'reports' | 'analytics';
  onTabChange: (tab: 'products' | 'reports' | 'analytics') => void;
  t: TranslationDictionary;
}

const SOILS: SoilType[] = ['Black', 'Red', 'Alluvial'];
const SEASONS: Season[] = ['Kharif', 'Rabi'];

export function SellerPortalPage({
  language,
  activeSeller,
  products,
  packets,
  packetSecrets,
  fakeReports,
  onLoadBatchSecrets,
  onAddProductWithPackets,
  onToggleBatchRecall,
  activeTab,
  onTabChange,
  t,
}: SellerPortalPageProps) {
  const tab = activeTab;
  const setTab = onTabChange;
  const [recallInputs, setRecallInputs] = useState<Record<string, string>>({});
  const [creatingBatch, setCreatingBatch] = useState(false);
  const [batchError, setBatchError] = useState<string | null>(null);

  // Add Product Form State
  const [prodName, setProdName] = useState('');
  const [prodType, setProdType] = useState<ProductType>('seed');
  const [prodCompany, setProdCompany] = useState(activeSeller?.businessName || '');
  const [prodBatch, setProdBatch] = useState('KM-NEW-2612');
  const [prodMfg, setProdMfg] = useState('2026-11-01');
  const [prodExp, setProdExp] = useState('2028-10-31');
  const [prodDosage, setProdDosage] = useState('250 ml in 200 L water per acre');
  const [prodSoils, setProdSoils] = useState<SoilType[]>(['Black', 'Alluvial']);
  const [prodSeasons, setProdSeasons] = useState<Season[]>(['Kharif']);
  const [prodDiseases, setProdDiseases] = useState<string[]>(['leaf_blight']);
  const [packetQty, setPacketQty] = useState(10);

  // Sheet Display State — strictly scoped to logged-in manufacturer's products!
  const sellerProducts = products.filter((p) => p.sellerId === activeSeller?.id);
  const sellerProductIds = new Set(sellerProducts.map((p) => p.id));
  const ownFakeReports = fakeReports.filter(
    (rep) =>
      rep.sellerUid === activeSeller?.ownerUid ||
      (rep.productId && sellerProductIds.has(rep.productId))
  );
  const [selectedProductId, setSelectedProductId] = useState<string>(
    sellerProducts[0]?.id || ''
  );
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [revealCodesInPreview, setRevealCodesInPreview] = useState(false);
  const [sheetViewMode, setSheetViewMode] = useState<'cards' | 'table'>('cards');
  const [packetStatusFilter, setPacketStatusFilter] = useState<'all' | 'unused' | 'used'>('all');

  useEffect(() => {
    if (activeSeller) {
      setProdCompany(activeSeller.businessName);
      const firstForSeller = products.find((p) => p.sellerId === activeSeller.id);
      setSelectedProductId((prev) => prev || firstForSeller?.id || '');
    }
  }, [activeSeller?.id, products]);

  const selectedProduct = sellerProducts.find((p) => p.id === selectedProductId) || sellerProducts[0];
  const allBatchPackets = selectedProduct
    ? packets.filter((pk) => pk.productId === selectedProduct.id)
    : [];
  const selectedPackets = allBatchPackets.filter((pk) =>
    packetStatusFilter === 'all' ? true : pk.status === packetStatusFilter
  );

  useEffect(() => {
    let mounted = true;
    const samplePayload = selectedPackets[0]?.outerQrPayload;
    if (!samplePayload) {
      setQrDataUrl('');
      return;
    }
    generatePacketQrDataUrl(samplePayload)
      .then((url) => {
        if (mounted) setQrDataUrl(url);
      })
      .catch(() => {
        if (mounted) setQrDataUrl('');
      });
    return () => {
      mounted = false;
    };
  }, [selectedProduct?.id, selectedPackets[0]?.outerQrPayload]);

  useEffect(() => {
    if (!selectedProduct) return;
    const missingIds = allBatchPackets
      .filter((pk) => !pk.scratchCode && !packetSecrets[pk.id])
      .map((pk) => pk.id);
    if (missingIds.length > 0) {
      void onLoadBatchSecrets(missingIds);
    }
  }, [selectedProduct?.id, allBatchPackets.length, packetSecrets, onLoadBatchSecrets]);

  const toggleSoil = (soil: SoilType) => {
    setProdSoils((prev) =>
      prev.includes(soil) ? (prev.length > 1 ? prev.filter((s) => s !== soil) : prev) : [...prev, soil]
    );
  };

  const toggleSeason = (season: Season) => {
    setProdSeasons((prev) =>
      prev.includes(season) ? (prev.length > 1 ? prev.filter((s) => s !== season) : prev) : [...prev, season]
    );
  };

  const toggleDisease = (diseaseId: string) => {
    setProdDiseases((prev) =>
      prev.includes(diseaseId) ? prev.filter((d) => d !== diseaseId) : [...prev, diseaseId]
    );
  };

  const handleAddProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSeller || activeSeller.status !== 'Approved' || creatingBatch) return;
    if (!prodName.trim() || !prodBatch.trim()) return;

    setCreatingBatch(true);
    setBatchError(null);
    try {
      const created = await onAddProductWithPackets(
        {
          sellerId: activeSeller.id,
          name: prodName.trim(),
          type: prodType,
          company: prodCompany.trim() || activeSeller.businessName,
          batchNumber: prodBatch.trim().toUpperCase(),
          mfgDate: prodMfg,
          expiryDate: prodExp,
          dosage: prodDosage.trim(),
          suitableSoils: prodSoils,
          suitableSeasons: prodSeasons,
          targetDiseases: prodDiseases,
        },
        Math.max(1, Math.min(50, packetQty))
      );

      setProdName('');
      setProdBatch(`KM-${Math.floor(1000 + Math.random() * 9000)}`);
      setSelectedProductId(created.id);
    } catch (err) {
      setBatchError(err instanceof Error ? err.message : 'Unable to create product batch.');
    } finally {
      setCreatingBatch(false);
    }
  };

  const handleDownloadCsv = () => {
    if (!selectedProduct || selectedPackets.length === 0) return;
    const headers = ['Serial', 'ProductName', 'BatchNumber', 'ScratchCode', 'Status', 'OuterQRPayload'];
    const rows = selectedPackets.map((pk) => [
      String(pk.serialNumber).padStart(2, '0'),
      `"${selectedProduct.name.replace(/"/g, '""')}"`,
      selectedProduct.batchNumber,
      pk.scratchCode || packetSecrets[pk.id] || '',
      pk.status,
      `"${pk.outerQrPayload}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedProduct.batchNumber}_packets.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadQrPng = () => {
    if (!selectedProduct || !qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `${selectedProduct.batchNumber}_outer_qr.png`;
    link.click();
  };

  const isApproved = activeSeller?.status === 'Approved';

  return (
    <div className="space-y-6">
      {/* Manufacturer Header (Scoped strictly to authenticated manufacturer) */}
      <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18202A]">
            {t.sellerPortalTitle}
          </h1>
          <p className="text-sm text-[#5A6577] mt-1">
            {activeSeller?.businessName} · {activeSeller?.district}, {activeSeller?.state} · License:{' '}
            <span className="font-mono font-semibold text-[#18202A]">{activeSeller?.licenseNumber}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center bg-[#F3EFE9] p-1 rounded-xl border border-[#E6DDD0]">
          <button
            type="button"
            onClick={() => setTab('products')}
            className={`px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              tab === 'products'
                ? 'bg-[#FFF8EB] text-[#B45309] border border-[#E6B86A]'
                : 'text-[#5A5044] border border-transparent'
            }`}
          >
            {t.sellerProductsTab} ({sellerProducts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('analytics')}
            className={`px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              tab === 'analytics'
                ? 'bg-[#FFF8EB] text-[#B45309] border border-[#E6B86A]'
                : 'text-[#5A5044] border border-transparent'
            }`}
          >
            {t.tabAnalyticsRecall}
          </button>
          <button
            type="button"
            onClick={() => setTab('reports')}
            className={`px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              tab === 'reports'
                ? 'bg-[#FFF8EB] text-[#B45309] border border-[#E6B86A]'
                : 'text-[#5A5044] border border-transparent'
            }`}
          >
            {t.tabReports} ({ownFakeReports.length})
          </button>
        </div>
      </div>

      {tab === 'analytics' ? (
        (() => {
          const allSellerPackets = packets.filter((pk) => sellerProductIds.has(pk.productId));
          const redeemedCount = allSellerPackets.filter((pk) => pk.status === 'used').length;
          const activeRecallCount = sellerProducts.filter((p) => p.isRecalled).length;
          const batchChartData = sellerProducts.map((prod) => {
            const pks = packets.filter((pk) => pk.productId === prod.id);
            const used = pks.filter((pk) => pk.status === 'used').length;
            return {
              batch: prod.batchNumber,
              issued: pks.length,
              redeemed: used,
            };
          });

          return (
            <div className="no-print space-y-6">
              {/* Manufacturer Analytics KPIs */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] border-t-[#B45309] p-4">
                  <p className="text-xs font-medium text-[#5A6577]">Registered Batches</p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#18202A] tabular-nums">
                    {sellerProducts.length}
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] border-t-[#2563EB] p-4">
                  <p className="text-xs font-medium text-[#5A6577]">Packets Issued</p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#18202A] tabular-nums">
                    {allSellerPackets.length}
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] border-t-[#1B6E3B] p-4">
                  <p className="text-xs font-medium text-[#5A6577]">Verified Genuine</p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#15803D] tabular-nums">
                    {redeemedCount}
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] border-t-[#B42318] p-4">
                  <p className="text-xs font-medium text-[#5A6577]">Active Recalls</p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#B42318] tabular-nums">
                    {activeRecallCount}
                  </p>
                </div>
              </div>

              {/* Issuance vs Redemption Chart */}
              <section className="bg-white rounded-xl border border-[#E3E7EE] p-5 space-y-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#18202A]">
                    Batch Issuance vs. Farmer Scratch Redemptions
                  </h2>
                  <p className="text-xs text-[#5A6577]">
                    Live dual-QR verification rate across your manufactured batches.
                  </p>
                </div>
                <div className="w-full h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={batchChartData} margin={{ top: 8, right: 16, left: -16, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE0" vertical={false} />
                      <XAxis dataKey="batch" tick={{ fontSize: 11, fill: '#334155' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#334155' }} />
                      <Tooltip />
                      <Bar dataKey="issued" name="Issued" fill="#D9822B" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="redeemed" name="Redeemed" fill="#1B6E3B" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              {/* Batch Recall & Quality Control Management */}
              <section className="bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] border-t-[#B42318] overflow-hidden">
                <div className="px-5 py-4 border-b border-[#E5EAE0] flex items-center gap-2.5">
                  <AlertOctagon className="w-5 h-5 text-[#B42318]" aria-hidden="true" />
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#18202A]">
                      Batch Recall &amp; Quality Control
                    </h2>
                    <p className="text-xs text-[#5A6577]">
                      Recalling a batch immediately warns every farmer who scans its outer QR.
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#E5EAE0] bg-[#FAF8F5] text-xs font-semibold text-[#5A5044]">
                        <th className="py-3 px-4">{t.productName}</th>
                        <th className="py-3 px-4">{t.batchNumber}</th>
                        <th className="py-3 px-4">{t.statusCol}</th>
                        <th className="py-3 px-4">Recall Reason</th>
                        <th className="py-3 px-4 text-right">{t.actionsCol}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0ECE4]">
                      {sellerProducts.map((prod) => (
                        <tr key={prod.id} className="hover:bg-[#FCFBF8]">
                          <td className="py-3.5 px-4 font-semibold text-[#18202A]">{prod.name}</td>
                          <td className="py-3.5 px-4 font-mono text-xs tabular-nums">
                            {prod.batchNumber}
                          </td>
                          <td className="py-3.5 px-4 text-xs font-bold">
                            {prod.isRecalled ? (
                              <span className="text-[#B42318]">{t.recalledStatus}</span>
                            ) : (
                              <span className="text-[#15803D]">Active</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-xs">
                            {prod.isRecalled ? (
                              <span className="text-[#7A271A]">{prod.recallReason}</span>
                            ) : (
                              <input
                                type="text"
                                value={recallInputs[prod.id] || ''}
                                onChange={(e) =>
                                  setRecallInputs((prev) => ({
                                    ...prev,
                                    [prod.id]: e.target.value,
                                  }))
                                }
                                placeholder="Reason (e.g. germination below norm)"
                                aria-label={`Recall reason for ${prod.batchNumber}`}
                                className="w-full min-w-[200px] min-h-[34px] px-2.5 rounded-lg border border-[#DCD6CC] text-xs"
                              />
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            {prod.isRecalled ? (
                              <button
                                type="button"
                                onClick={() => onToggleBatchRecall(prod.id, false)}
                                className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-lg bg-[#ECFDF3] border border-[#BBF7D0] text-[#15803D] text-xs font-semibold"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                {t.liftRecallBtn}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  onToggleBatchRecall(
                                    prod.id,
                                    true,
                                    recallInputs[prod.id]?.trim() ||
                                      'Voluntary manufacturer quality recall issued.'
                                  )
                                }
                                className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-lg bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#B42318] text-xs font-semibold"
                              >
                                <AlertOctagon className="w-3.5 h-3.5" aria-hidden="true" />
                                {t.issueRecallBtn}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          );
        })()
      ) : tab === 'reports' ? (
        <section className="no-print bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] border-t-[#B45309] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5EAE0] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#B45309]" aria-hidden="true" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#18202A]">
                  Counterfeit Reports on Your Products
                </h2>
                <p className="text-xs text-[#5A6577]">
                  Showing only reports linked to {activeSeller?.businessName} batches.
                </p>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-[#B45309] tabular-nums">
              {ownFakeReports.length} incidents
            </span>
          </div>

          {ownFakeReports.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#5A6577]">
              No counterfeit reports have been filed against your products.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E5EAE0] bg-[#FAF8F5] text-xs font-semibold text-[#5A5044]">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">{t.productName}</th>
                    <th className="py-3 px-4">Reported Shop</th>
                    <th className="py-3 px-4">{t.locationCol}</th>
                    <th className="py-3 px-4">{t.statusCol}</th>
                    <th className="py-3 px-4">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0ECE4]">
                  {ownFakeReports.map((rep) => (
                    <tr key={rep.id} className="hover:bg-[#FCFBF8]">
                      <td className="py-3.5 px-4 font-mono text-xs text-[#5A6577] whitespace-nowrap tabular-nums">
                        {rep.reportedAt.slice(0, 10)}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#18202A]">{rep.productName}</p>
                        <p className="text-xs text-[#B42318] font-medium">
                          {rep.reason.replace(/_/g, ' ')}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-[#18202A]">
                        {rep.sellerShopName}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#4B5563] whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#8B95A5]" aria-hidden="true" />
                          {rep.district}, {rep.state}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-bold text-[#B45309] whitespace-nowrap">
                        {rep.caseStatus || 'Reported'}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#4B5563] max-w-xs">
                        {rep.note || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <div className="space-y-6">
          {/* Seller Status Banner */}
          {activeSeller?.status === 'Approved' && (
            <div className="no-print p-4 rounded-xl bg-[#ECFDF3] border border-[#ABEFC6] text-[#14532D] text-sm font-medium flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#1B6E3B] shrink-0" aria-hidden="true" />
              <span>{t.sellerStatusApprovedBanner}</span>
            </div>
          )}
          {activeSeller?.status === 'Pending' && (
            <div className="no-print p-4 rounded-xl bg-[#FEFCE8] border border-[#FDE68A] text-[#92400E] text-sm font-medium flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t.sellerStatusPendingBanner}</span>
            </div>
          )}
          {activeSeller?.status === 'Blocked' && (
            <div className="no-print p-4 rounded-xl bg-[#FEF3F2] border border-[#FECDCA] text-[#912018] text-sm font-medium flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t.sellerStatusBlockedBanner}</span>
            </div>
          )}

          {/* Module 2 Form: Add Product & Generate Packets */}
          <section className="no-print bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] border-t-[#1B6E3B] p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#EDF1EA]">
              <PackagePlus className="w-5 h-5 text-[#1B6E3B]" aria-hidden="true" />
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#142319]">
                {t.addProductTitle}
              </h2>
            </div>

            <form onSubmit={(e) => void handleAddProductSubmit(e)} className="space-y-4">
              {batchError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#991B1B]"
                >
                  {batchError}
                </div>
              )}
              <fieldset disabled={!isApproved || creatingBatch} className="space-y-4 disabled:opacity-55">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="prod-name" className="block text-xs font-semibold text-[#142319] mb-1">
                      {t.productName} *
                    </label>
                    <input
                      id="prod-name"
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="e.g. KrishiMax Zinc Booster"
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD4C5] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-type" className="block text-xs font-semibold text-[#142319] mb-1">
                      {t.productType} *
                    </label>
                    <select
                      id="prod-type"
                      value={prodType}
                      onChange={(e) => setProdType(e.target.value as ProductType)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD4C5] text-sm bg-white"
                    >
                      <option value="seed">{t.productTypes.seed}</option>
                      <option value="pesticide">{t.productTypes.pesticide}</option>
                      <option value="fertilizer">{t.productTypes.fertilizer}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="prod-company" className="block text-xs font-semibold text-[#142319] mb-1">
                      {t.companyName} *
                    </label>
                    <input
                      id="prod-company"
                      type="text"
                      required
                      value={prodCompany}
                      onChange={(e) => setProdCompany(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD4C5] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-batch" className="block text-xs font-semibold text-[#142319] mb-1">
                      {t.batchNumber} *
                    </label>
                    <input
                      id="prod-batch"
                      type="text"
                      required
                      value={prodBatch}
                      onChange={(e) => setProdBatch(e.target.value.toUpperCase())}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD4C5] font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-mfg" className="block text-xs font-semibold text-[#142319] mb-1">
                      {t.mfgDate} *
                    </label>
                    <input
                      id="prod-mfg"
                      type="date"
                      required
                      value={prodMfg}
                      onChange={(e) => setProdMfg(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD4C5] text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-exp" className="block text-xs font-semibold text-[#142319] mb-1">
                      {t.expiryDate} *
                    </label>
                    <input
                      id="prod-exp"
                      type="date"
                      required
                      value={prodExp}
                      onChange={(e) => setProdExp(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD4C5] text-sm tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="prod-dosage" className="block text-xs font-semibold text-[#142319] mb-1">
                      {t.dosageLabel} *
                    </label>
                    <input
                      id="prod-dosage"
                      type="text"
                      required
                      value={prodDosage}
                      onChange={(e) => setProdDosage(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD4C5] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-qty" className="block text-xs font-semibold text-[#142319] mb-1">
                      {t.packetQuantity} (1–50)
                    </label>
                    <input
                      id="prod-qty"
                      type="number"
                      min={1}
                      max={50}
                      value={packetQty}
                      onChange={(e) => setPacketQty(Number(e.target.value) || 10)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD4C5] font-mono text-sm tabular-nums"
                    />
                  </div>
                </div>

                {/* Soils, Seasons, Target Diseases */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2">
                  <div>
                    <span className="block text-xs font-semibold text-[#142319] mb-2">{t.selectSoil}</span>
                    <div className="flex flex-wrap gap-2">
                      {SOILS.map((s) => {
                        const active = prodSoils.includes(s);
                        return (
                          <button
                            key={s}
                            type="button"
                            onClick={() => toggleSoil(s)}
                            className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border transition-colors ${
                              active
                                ? 'bg-[#1B6E3B] border-[#1B6E3B] text-white'
                                : 'bg-[#F8FAF7] border-[#CBD4C5] text-[#394A3D]'
                            }`}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#142319] mb-2">{t.selectSeason}</span>
                    <div className="flex flex-wrap gap-2">
                      {SEASONS.map((se) => {
                        const active = prodSeasons.includes(se);
                        return (
                          <button
                            key={se}
                            type="button"
                            onClick={() => toggleSeason(se)}
                            className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border transition-colors ${
                              active
                                ? 'bg-[#1B6E3B] border-[#1B6E3B] text-white'
                                : 'bg-[#F8FAF7] border-[#CBD4C5] text-[#394A3D]'
                            }`}
                          >
                            {se}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#142319] mb-2">{t.treatsDiseases}</span>
                    <div className="flex flex-wrap gap-1.5">
                      {DISEASES_DATA.map((d) => {
                        const active = prodDiseases.includes(d.id);
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => toggleDisease(d.id)}
                            className={`px-2.5 py-1.5 min-h-[34px] rounded-lg text-[11px] font-semibold border transition-colors ${
                              active
                                ? 'bg-[#142319] border-[#142319] text-white'
                                : 'bg-[#F8FAF7] border-[#CBD4C5] text-[#394A3D]'
                            }`}
                          >
                            {pickLocalized(d.name, language).split(' ')[0]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={creatingBatch}
                    className="min-h-[48px] px-6 py-2.5 rounded-xl bg-[#1B6E3B] hover:bg-[#155930] disabled:opacity-50 text-white font-semibold text-sm transition-colors"
                  >
                    {creatingBatch ? 'Generating Batch...' : `${t.generatePacketsBtn} (${packetQty})`}
                  </button>
                </div>
              </fieldset>
            </form>
          </section>

          {/* Printable Dual-QR & Scratch Slip Sheet */}
          <section className="bg-white rounded-2xl border border-[#DCE2D7] p-4 sm:p-6 space-y-5">
            <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EDF1EA]">
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#142319]">
                  {t.printableSheetTitle}
                </h2>
                <p className="text-xs text-[#556658] mt-0.5">
                  {selectedPackets.length} packets · Batch {selectedProduct?.batchNumber || '—'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Select product batch"
                  value={selectedProduct?.id || ''}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full sm:w-auto min-h-[42px] px-3 rounded-xl border border-[#CBD4C5] bg-white text-xs sm:text-sm font-semibold text-[#142319] sm:max-w-[240px]"
                >
                  {sellerProducts.length === 0 ? (
                    <option value="">No batches yet</option>
                  ) : (
                    sellerProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.batchNumber})
                      </option>
                    ))
                  )}
                </select>

                <button
                  type="button"
                  onClick={() => setRevealCodesInPreview((v) => !v)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-[#CBD4C5] bg-[#F8FAF7] hover:bg-[#EEF2EB] text-xs font-semibold text-[#142319]"
                >
                  {revealCodesInPreview ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{revealCodesInPreview ? 'Mask Foil' : 'Reveal Codes'}</span>
                </button>

                <div className="flex items-center bg-[#EEF2EB] p-0.5 rounded-xl border border-[#DCE2D7]">
                  <button
                    type="button"
                    onClick={() => setSheetViewMode('cards')}
                    aria-label="Card sheet view"
                    className={`min-h-[36px] px-2.5 rounded-lg flex items-center gap-1 text-xs font-semibold transition-colors ${
                      sheetViewMode === 'cards' ? 'bg-white text-[#142319] shadow-xs' : 'text-[#4B5B4E]'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sheet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSheetViewMode('table')}
                    aria-label="Table view"
                    className={`min-h-[36px] px-2.5 rounded-lg flex items-center gap-1 text-xs font-semibold transition-colors ${
                      sheetViewMode === 'table' ? 'bg-white text-[#142319] shadow-xs' : 'text-[#4B5B4E]'
                    }`}
                  >
                    <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Table</span>
                  </button>
                </div>

                <div className="flex items-center bg-[#EEF2EB] p-0.5 rounded-xl border border-[#DCE2D7]">
                  {(['all', 'unused', 'used'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setPacketStatusFilter(st)}
                      className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                        packetStatusFilter === st
                          ? 'bg-white text-[#142319] shadow-xs'
                          : 'text-[#4B5B4E]'
                      }`}
                    >
                      {st === 'all'
                        ? `All (${allBatchPackets.length})`
                        : st === 'unused'
                        ? `${t.statusUnused} (${allBatchPackets.filter((p) => p.status === 'unused').length})`
                        : `${t.statusUsed} (${allBatchPackets.filter((p) => p.status === 'used').length})`}
                    </button>
                  ))}
                </div>

                {qrDataUrl && (
                  <button
                    type="button"
                    onClick={handleDownloadQrPng}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-[#CBD4C5] bg-white hover:bg-[#EEF2EB] text-xs font-semibold text-[#142319]"
                  >
                    <QrCode className="w-4 h-4" aria-hidden="true" />
                    <span>QR PNG</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl border border-[#CBD4C5] bg-white hover:bg-[#EEF2EB] text-xs font-semibold text-[#142319]"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>CSV</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-[#142319] hover:bg-[#23382A] text-white text-xs font-semibold"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>{t.printDownloadBtn}</span>
                </button>
              </div>
            </div>

            {selectedProduct && selectedPackets.length > 0 ? (
              sheetViewMode === 'cards' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                  {selectedPackets.map((pkt) => (
                    <div
                      key={pkt.id}
                      className="print-break-avoid rounded-xl border border-[#CBD4C5] p-3.5 sm:p-4 bg-[#FAFBF9] flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4"
                    >
                      {/* Outer QR Image */}
                      <div className="shrink-0 flex sm:flex-col items-center gap-3 sm:gap-1 sm:text-center">
                        {qrDataUrl ? (
                          <img
                            src={qrDataUrl}
                            alt={`Outer QR for ${selectedProduct.name} packet ${pkt.serialNumber}`}
                            className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg border border-[#DCE2D7] bg-white p-1 shrink-0"
                          />
                        ) : (
                          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg border border-[#DCE2D7] bg-white flex items-center justify-center text-[10px] text-[#556658] shrink-0">
                            QR
                          </div>
                        )}
                        <div className="sm:hidden min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#142319] truncate">
                              {selectedProduct.name}
                            </span>
                            <span className="font-mono text-xs font-bold text-[#556658] tabular-nums shrink-0">
                              #{String(pkt.serialNumber).padStart(2, '0')}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#556658] font-mono tabular-nums">
                            {t.outerQrLabel} · Batch {pkt.batchNumber}
                          </p>
                          <p
                            className={`text-[11px] font-bold ${
                              pkt.status === 'used' ? 'text-[#B42318]' : 'text-[#15803D]'
                            }`}
                          >
                            {pkt.status === 'used' ? t.statusUsed : t.statusUnused}
                          </p>
                        </div>
                        <p className="hidden sm:block text-[10px] font-semibold text-[#556658]">
                          {t.outerQrLabel}
                        </p>
                      </div>

                      {/* Packet Info & Scratch Slip Graphic */}
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="hidden sm:flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#142319] truncate">
                            {selectedProduct.name}
                          </span>
                          <span className="font-mono text-xs font-bold text-[#556658] tabular-nums shrink-0">
                            #{String(pkt.serialNumber).padStart(2, '0')}
                          </span>
                        </div>

                        <p className="hidden sm:block text-[11px] text-[#556658] font-mono tabular-nums">
                          Batch: {pkt.batchNumber} ·{' '}
                          <span className={pkt.status === 'used' ? 'text-[#B42318]' : 'text-[#15803D]'}>
                            {pkt.status === 'used' ? t.statusUsed : t.statusUnused}
                          </span>
                        </p>

                        {/* Scratch-off Slip Preview */}
                        <div className="rounded-lg border border-[#AEB9AA] overflow-hidden">
                          <div className="px-2.5 py-1 bg-[#EEF2EB] text-[10px] font-semibold text-[#394A3D] flex items-center justify-between">
                            <span>{t.scratchSlipLabel}</span>
                            <span>12-CHAR</span>
                          </div>
                          <div
                            className="relative px-2.5 py-2.5 text-center font-mono text-xs sm:text-sm font-bold tracking-wider tabular-nums break-all"
                            style={
                              revealCodesInPreview
                                ? { backgroundColor: '#FFFFFF', color: '#142319' }
                                : {
                                    backgroundImage:
                                      'repeating-linear-gradient(135deg, #BFC7BE, #BFC7BE 8px, #D3DAD2 8px, #D3DAD2 16px)',
                                    color: '#2B3A2E',
                                  }
                            }
                          >
                            {revealCodesInPreview
                              ? (pkt.scratchCode || packetSecrets[pkt.id]
                                  ? formatScratchCodeDisplay(pkt.scratchCode || packetSecrets[pkt.id])
                                  : 'Loading...')
                              : t.scratchOverlayText}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#E5EAE0] bg-[#F8FAF7] text-xs font-semibold text-[#4B5B4E]">
                        <th className="py-3 px-3">#</th>
                        <th className="py-3 px-3">{t.outerQrLabel}</th>
                        <th className="py-3 px-3">{t.batchNumber}</th>
                        <th className="py-3 px-3">{t.scratchSlipLabel}</th>
                        <th className="py-3 px-3">{t.statusCol}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EDF1EA]">
                      {selectedPackets.map((pkt) => (
                        <tr key={pkt.id} className="print-break-avoid hover:bg-[#FAFBF9]">
                          <td className="py-3 px-3 font-mono text-xs font-bold tabular-nums">
                            {String(pkt.serialNumber).padStart(2, '0')}
                          </td>
                          <td className="py-2 px-3">
                            {qrDataUrl && (
                              <img
                                src={qrDataUrl}
                                alt={`Outer QR ${pkt.serialNumber}`}
                                className="w-14 h-14 rounded border border-[#DCE2D7] bg-white p-0.5"
                              />
                            )}
                          </td>
                          <td className="py-3 px-3 font-mono text-xs tabular-nums">
                            {pkt.batchNumber}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className="inline-block px-3 py-1.5 rounded border border-[#AEB9AA] font-mono text-xs font-bold tracking-wider tabular-nums"
                              style={
                                revealCodesInPreview
                                  ? { backgroundColor: '#FFFFFF', color: '#142319' }
                                  : {
                                      backgroundImage:
                                        'repeating-linear-gradient(135deg, #BFC7BE, #BFC7BE 6px, #D3DAD2 6px, #D3DAD2 12px)',
                                      color: '#2B3A2E',
                                    }
                              }
                            >
                              {revealCodesInPreview
                                ? (pkt.scratchCode || packetSecrets[pkt.id]
                                    ? formatScratchCodeDisplay(pkt.scratchCode || packetSecrets[pkt.id])
                                    : 'Loading...')
                                : t.scratchOverlayText}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-xs font-bold">
                            <span className={pkt.status === 'used' ? 'text-[#B42318]' : 'text-[#15803D]'}>
                              {pkt.status === 'used' ? t.statusUsed : t.statusUnused}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : (
              <p className="text-sm text-[#556658] py-8 text-center">
                No packets found for this seller yet. Add a product above to generate dual-QR sheets.
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
