import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertOctagon,
  ArrowLeft,
  ArrowRight,
  Ban,
  Check,
  CheckCircle2,
  Download,
  FileText,
  Filter,
  FlaskConical,
  MapPin,
  RotateCcw,
  ShieldAlert,
  ShieldBan,
} from 'lucide-react';
import { INDIA_STATES_DISTRICTS } from '../data/seedData';
import type {
  FakeReport,
  InspectionStage,
  Packet,
  Product,
  Seller,
  SellerStatus,
} from '../types';
import type { TranslationDictionary } from '../lib/i18n';

export type AdminTab = 'overview' | 'pipeline' | 'sellers' | 'products' | 'reports';

interface AdminDashboardPageProps {
  sellers: Seller[];
  products: Product[];
  packets: Packet[];
  fakeReports: FakeReport[];
  fakeDetectionsCount: number;
  onUpdateSellerStatus: (sellerId: string, status: SellerStatus) => Promise<void> | void;
  onUpdateReportCase: (
    reportId: string,
    updates: { caseStatus?: InspectionStage; inspectorNote?: string; sampleId?: string }
  ) => Promise<void> | void;
  onToggleBatchRecall: (productId: string, recalled: boolean, reason?: string) => Promise<void> | void;
  activeTab?: AdminTab;
  onTabChange?: (tab: AdminTab) => void;
  t: TranslationDictionary;
}

const PIPELINE_STAGES: InspectionStage[] = [
  'Reported',
  'Field Inspection',
  'Lab Analysis',
  'Resolved',
];

export function AdminDashboardPage({
  sellers,
  products,
  packets,
  fakeReports,
  fakeDetectionsCount,
  onUpdateSellerStatus,
  onUpdateReportCase,
  onToggleBatchRecall,
  activeTab: controlledTab,
  onTabChange,
  t,
}: AdminDashboardPageProps) {
  const [localTab, setLocalTab] = useState<AdminTab>('overview');
  const activeTab = controlledTab ?? localTab;
  const setActiveTab = (next: AdminTab) => {
    setLocalTab(next);
    onTabChange?.(next);
  };

  // Pipeline card note editor state
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [pipelineSearch, setPipelineSearch] = useState('');
  const [pipelineStateFilter, setPipelineStateFilter] = useState('ALL');

  // Filters for Fake Reports & Products
  const [filterState, setFilterState] = useState('ALL');
  const [filterDistrict, setFilterDistrict] = useState('ALL');
  const [filterProduct, setFilterProduct] = useState('ALL');
  const [filterFromDate, setFilterFromDate] = useState('');
  const [productQuery, setProductQuery] = useState('');
  const [productStatusFilter, setProductStatusFilter] = useState<'ALL' | 'ACTIVE' | 'EXPIRED' | 'BLOCKED' | 'RECALLED'>('ALL');

  const approvedCount = sellers.filter((s) => s.status === 'Approved').length;
  const pendingCount = sellers.filter((s) => s.status === 'Pending').length;
  const blockedCount = sellers.filter((s) => s.status === 'Blocked').length;
  const verifiedGenuineCount = packets.filter((p) => p.status === 'used').length;

  const statesList = Object.keys(INDIA_STATES_DISTRICTS);
  const districtsForSelectedState =
    filterState === 'ALL'
      ? Array.from(new Set(fakeReports.map((r) => r.district))).sort()
      : INDIA_STATES_DISTRICTS[filterState] || [];

  const filteredReports = useMemo(() => {
    return fakeReports.filter((rep) => {
      if (filterState !== 'ALL' && rep.state !== filterState) return false;
      if (filterDistrict !== 'ALL' && rep.district !== filterDistrict) return false;
      if (filterProduct !== 'ALL' && rep.productName !== filterProduct) return false;
      if (filterFromDate) {
        const repDate = rep.reportedAt.slice(0, 10);
        if (repDate < filterFromDate) return false;
      }
      return true;
    });
  }, [fakeReports, filterState, filterDistrict, filterProduct, filterFromDate]);

  const uniqueReportProducts = useMemo(
    () => Array.from(new Set(fakeReports.map((r) => r.productName))),
    [fakeReports]
  );

  // State-level chart data
  const stateChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of statesList) counts[s] = 0;
    for (const rep of fakeReports) {
      counts[rep.state] = (counts[rep.state] || 0) + 1;
    }
    return Object.entries(counts).map(([state, count]) => ({
      state: state === 'Madhya Pradesh' ? 'MP' : state,
      fullState: state,
      reports: count,
    }));
  }, [fakeReports, statesList]);

  const reasonChartData = useMemo(() => {
    const labels: Record<FakeReport['reason'], string> = {
      ALREADY_USED: 'Code Reused',
      INVALID_CODE: 'Invalid Code',
      INVALID_QR: 'Tampered QR',
      SUSPICIOUS_SELLER: 'Blocked Seller',
    };
    const counts: Record<FakeReport['reason'], number> = {
      ALREADY_USED: 0,
      INVALID_CODE: 0,
      INVALID_QR: 0,
      SUSPICIOUS_SELLER: 0,
    };
    for (const rep of fakeReports) {
      counts[rep.reason] = (counts[rep.reason] || 0) + 1;
    }
    return (Object.keys(counts) as FakeReport['reason'][]).map((reason) => ({
      reason: labels[reason],
      count: counts[reason],
    }));
  }, [fakeReports]);

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    return products.filter((prod) => {
      const seller = sellers.find((s) => s.id === prod.sellerId);
      const expired = new Date(prod.expiryDate) < new Date();
      const blocked = seller?.status === 'Blocked';
      if (productStatusFilter === 'BLOCKED' && !blocked) return false;
      if (productStatusFilter === 'EXPIRED' && !expired) return false;
      if (productStatusFilter === 'RECALLED' && !prod.isRecalled) return false;
      if (productStatusFilter === 'ACTIVE' && (blocked || expired || prod.isRecalled)) return false;
      if (q) {
        const hay = `${prod.name} ${prod.company} ${prod.batchNumber}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, sellers, productQuery, productStatusFilter]);

  // District heatmap grid across Maharashtra + neighbouring states
  const districtTiles = useMemo(() => {
    const counts: Record<string, { state: string; district: string; count: number }> = {};
    for (const [st, dists] of Object.entries(INDIA_STATES_DISTRICTS)) {
      for (const d of dists.slice(0, 4)) {
        counts[`${st}__${d}`] = { state: st, district: d, count: 0 };
      }
    }
    for (const rep of fakeReports) {
      const key = `${rep.state}__${rep.district}`;
      if (!counts[key]) {
        counts[key] = { state: rep.state, district: rep.district, count: 0 };
      }
      counts[key].count += 1;
    }
    return Object.values(counts).sort((a, b) => b.count - a.count);
  }, [fakeReports]);

  const getHeatCellClass = (count: number) => {
    if (count >= 2) return 'bg-[#B42318] text-white border-[#912018]';
    if (count === 1) return 'bg-[#FEF0C7] text-[#7A2E0E] border-[#FDE68A]';
    return 'bg-[#F4F7F2] text-[#4B5B4E] border-[#E2E6DC]';
  };

  const hasActiveFilters =
    filterState !== 'ALL' ||
    filterDistrict !== 'ALL' ||
    filterProduct !== 'ALL' ||
    Boolean(filterFromDate);

  const resetReportFilters = () => {
    setFilterState('ALL');
    setFilterDistrict('ALL');
    setFilterProduct('ALL');
    setFilterFromDate('');
  };

  const handleExportReportsCsv = () => {
    const headers = ['Date', 'Product', 'Batch', 'Reason', 'ShopName', 'State', 'District', 'Note'];
    const rows = filteredReports.map((rep) => [
      rep.reportedAt.slice(0, 10),
      `"${rep.productName.replace(/"/g, '""')}"`,
      rep.batchNumber || '',
      rep.reason,
      `"${rep.sellerShopName.replace(/"/g, '""')}"`,
      `"${rep.state}"`,
      `"${rep.district}"`,
      `"${(rep.note || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'agri_secure_fake_reports.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142319]">{t.adminTitle}</h1>
          <p className="text-sm sm:text-base text-[#4B5B4E] mt-1">{t.adminSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#E9EEF4] rounded-xl border border-[#DCE1E8]">
          {(
            [
              { id: 'overview', label: t.tabOverview },
              { id: 'pipeline', label: `${t.tabPipeline} (${fakeReports.length})` },
              { id: 'sellers', label: `${t.tabSellers} (${sellers.length})` },
              { id: 'products', label: `${t.tabProducts} (${products.length})` },
              { id: 'reports', label: `${t.tabReports} (${fakeReports.length})` },
            ] as { id: AdminTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#FFF8EB] text-[#B45309] border border-[#E6B86A]'
                  : 'text-[#4B5563] border border-transparent hover:text-[#18202A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPI Grid (with 3px top accent stripes matching reference UI) */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] border-t-[#222A32] p-4">
          <p className="text-xs font-medium text-[#5A6577]">{t.kpiTotalSellers}</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#18202A] tabular-nums">
            {sellers.length}
          </p>
          <p className="mt-1 text-[11px] text-[#5A6577] tabular-nums">
            {approvedCount} / {pendingCount} / {blockedCount}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] border-t-[#2563EB] p-4">
          <p className="text-xs font-medium text-[#5A6577]">{t.kpiTotalProducts}</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#18202A] tabular-nums">
            {products.length}
          </p>
          <p className="mt-1 text-[11px] text-[#5A6577]">Registered batches</p>
        </div>

        <div className="bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] border-t-[#D9822B] p-4">
          <p className="text-xs font-medium text-[#5A6577]">{t.kpiTotalPackets}</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#18202A] tabular-nums">
            {packets.length}
          </p>
          <p className="mt-1 text-[11px] text-[#5A6577]">Dual-QR issued</p>
        </div>

        <div className="bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] border-t-[#1B6E3B] p-4">
          <p className="text-xs font-medium text-[#5A6577]">{t.kpiVerifiedGenuine}</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#15803D] tabular-nums">
            {verifiedGenuineCount}
          </p>
          <p className="mt-1 text-[11px] text-[#5A6577]">Redeemed codes</p>
        </div>

        <div className="bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] border-t-[#D97706] p-4">
          <p className="text-xs font-medium text-[#5A6577]">{t.kpiFakeDetections}</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#B42318] tabular-nums">
            {fakeDetectionsCount}
          </p>
          <p className="mt-1 text-[11px] text-[#5A6577]">Blocked / invalid scans</p>
        </div>

        <div className="bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] border-t-[#B42318] p-4">
          <p className="text-xs font-medium text-[#5A6577]">{t.kpiFakeReports}</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#B42318] tabular-nums">
            {fakeReports.length}
          </p>
          <p className="mt-1 text-[11px] text-[#5A6577]">Field submissions</p>
        </div>
      </section>

      {/* Overview Tab: Heatmap + Recharts */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* District Heatmap Tile Grid */}
          <section className="lg:col-span-7 bg-white rounded-2xl border border-[#DCE2D7] p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#142319]">{t.heatmapTitle}</h2>
                <p className="text-xs text-[#556658] mt-0.5">{t.heatmapSubtitle}</p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-[#4B5B4E]">
                <span>0 Clean</span>
                <span className="font-semibold text-[#92400E]">1 Alert</span>
                <span className="font-semibold text-[#B42318]">2+ Hotspot</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {districtTiles.map((tile) => (
                <button
                  key={`${tile.state}-${tile.district}`}
                  type="button"
                  onClick={() => {
                    setFilterState(tile.state);
                    setFilterDistrict(tile.district);
                    setActiveTab('reports');
                  }}
                  className={`p-3 rounded-xl border text-left transition-transform hover:scale-[1.01] ${getHeatCellClass(
                    tile.count
                  )}`}
                >
                  <p className="text-[10px] opacity-80 truncate">{tile.state}</p>
                  <div className="flex items-baseline justify-between gap-1 mt-0.5">
                    <span className="text-xs font-bold truncate">{tile.district}</span>
                    <span className="font-mono text-sm font-extrabold tabular-nums">
                      {tile.count}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Recharts State Bar Chart */}
          <section className="lg:col-span-5 bg-white rounded-2xl border border-[#DCE2D7] p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#142319]">{t.chartTitle}</h2>
              <p className="text-xs text-[#556658] mt-0.5">
                Counterfeit incidents reported per state
              </p>
            </div>

            <div className="w-full h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stateChartData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE0" vertical={false} />
                  <XAxis
                    dataKey="state"
                    tick={{ fontSize: 11, fill: '#394A3D' }}
                    axisLine={{ stroke: '#CBD4C5' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#394A3D' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #DCE2D7',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="reports" radius={[6, 6, 0, 0]}>
                    {stateChartData.map((entry, idx) => (
                      <Cell
                        key={`cell-${idx}`}
                        fill={entry.reports >= 5 ? '#B42318' : entry.reports >= 2 ? '#D97706' : '#1B6E3B'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="pt-4 border-t border-[#EDF1EA] space-y-2">
              <p className="text-xs font-bold text-[#142319]">Incident Breakdown by Reason</p>
              <div className="w-full h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={reasonChartData}
                    layout="vertical"
                    margin={{ top: 0, right: 16, left: 10, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5EAE0" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#394A3D' }} />
                    <YAxis
                      type="category"
                      dataKey="reason"
                      width={92}
                      tick={{ fontSize: 11, fill: '#394A3D' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #DCE2D7',
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" fill="#2C4A34" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Module 7: Field Enforcement & Inspection Pipeline (Kanban Board) */}
      {activeTab === 'pipeline' && (
        <section className="space-y-4">
          <div className="bg-white rounded-xl border border-[#E3E7EE] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#18202A]">{t.pipelineTitle}</h2>
              <p className="text-xs text-[#5A6577] mt-0.5">{t.pipelineSubtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={pipelineSearch}
                onChange={(e) => setPipelineSearch(e.target.value)}
                placeholder="Search shop, product, district..."
                aria-label="Search enforcement cases"
                className="min-h-[38px] px-3 rounded-lg border border-[#DCE1E8] bg-[#F8FAFC] text-xs text-[#18202A] focus:bg-white focus:border-[#1B6E3B] focus:outline-none"
              />
              <select
                aria-label="Filter pipeline by state"
                value={pipelineStateFilter}
                onChange={(e) => setPipelineStateFilter(e.target.value)}
                className="min-h-[38px] px-2.5 rounded-lg border border-[#DCE1E8] bg-white text-xs font-semibold text-[#18202A]"
              >
                <option value="ALL">{t.allOption} ({t.filterState})</option>
                {statesList.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 4-Column Kanban Grid matching reference UI Pipelines board */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
            {PIPELINE_STAGES.map((stage, stageIdx) => {
              const stageMeta: Record<
                InspectionStage,
                { label: string; topBorder: string; accentText: string; dotColor: string }
              > = {
                Reported: {
                  label: t.stageReported,
                  topBorder: 'border-t-[#B42318]',
                  accentText: 'text-[#B42318]',
                  dotColor: 'bg-[#B42318]',
                },
                'Field Inspection': {
                  label: t.stageInspection,
                  topBorder: 'border-t-[#D9822B]',
                  accentText: 'text-[#B45309]',
                  dotColor: 'bg-[#D9822B]',
                },
                'Lab Analysis': {
                  label: t.stageLab,
                  topBorder: 'border-t-[#2563EB]',
                  accentText: 'text-[#1D4ED8]',
                  dotColor: 'bg-[#2563EB]',
                },
                Resolved: {
                  label: t.stageResolved,
                  topBorder: 'border-t-[#1B6E3B]',
                  accentText: 'text-[#15803D]',
                  dotColor: 'bg-[#1B6E3B]',
                },
              };

              const meta = stageMeta[stage];
              const q = pipelineSearch.trim().toLowerCase();
              const stageReports = fakeReports.filter((rep) => {
                const currentStage = rep.caseStatus || 'Reported';
                if (currentStage !== stage) return false;
                if (pipelineStateFilter !== 'ALL' && rep.state !== pipelineStateFilter) return false;
                if (q) {
                  const hay = `${rep.productName} ${rep.sellerShopName} ${rep.district} ${rep.state} ${rep.sampleId || ''}`.toLowerCase();
                  if (!hay.includes(q)) return false;
                }
                return true;
              });

              return (
                <div
                  key={stage}
                  className="bg-[#EEF2F6] rounded-xl border border-[#DCE1E8] p-3 space-y-3"
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between px-1 py-0.5">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${meta.dotColor}`} aria-hidden="true" />
                      <h3 className="font-display text-sm font-bold text-[#18202A]">{meta.label}</h3>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#5A6577] bg-white border border-[#DCE1E8] px-2 py-0.5 rounded-md tabular-nums">
                      {stageReports.length}
                    </span>
                  </div>

                  {/* Case Cards */}
                  <div className="space-y-3">
                    {stageReports.length === 0 ? (
                      <div className="bg-white/65 border border-dashed border-[#CBD4DF] rounded-xl p-5 text-center text-xs text-[#6B7280]">
                        No cases in {meta.label}
                      </div>
                    ) : (
                      stageReports.map((rep) => {
                        const matchedProduct = rep.productId
                          ? products.find((p) => p.id === rep.productId)
                          : undefined;
                        const matchedSeller = matchedProduct
                          ? sellers.find((s) => s.id === matchedProduct.sellerId)
                          : sellers.find((s) =>
                              s.businessName.toLowerCase() === rep.sellerShopName.toLowerCase()
                            );
                        const isEditing = editingNoteId === rep.id;
                        const prevStage = stageIdx > 0 ? PIPELINE_STAGES[stageIdx - 1] : null;
                        const nextStage =
                          stageIdx < PIPELINE_STAGES.length - 1
                            ? PIPELINE_STAGES[stageIdx + 1]
                            : null;

                        const handleAdvance = (targetStage: InspectionStage) => {
                          const generatedSample =
                            !rep.sampleId &&
                            (targetStage === 'Field Inspection' || targetStage === 'Lab Analysis')
                              ? `SMP-${rep.state.slice(0, 2).toUpperCase()}-${String(
                                  26100 + Math.floor(Math.random() * 899)
                                )}`
                              : rep.sampleId;
                          onUpdateReportCase(rep.id, {
                            caseStatus: targetStage,
                            sampleId: generatedSample,
                          });
                        };

                        return (
                          <article
                            key={rep.id}
                            className={`bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] ${meta.topBorder} p-3.5 space-y-2.5`}
                          >
                            {/* Top Meta Row */}
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className={`font-bold ${meta.accentText}`}>
                                {rep.reason.replace(/_/g, ' ')}
                              </span>
                              <span className="font-mono text-[#6B7280] tabular-nums">
                                {rep.reportedAt.slice(0, 10)}
                              </span>
                            </div>

                            {/* Product & Dealer */}
                            <div>
                              <h4 className="font-display text-sm font-bold text-[#18202A] leading-snug">
                                {rep.productName}
                              </h4>
                              <p className="text-xs font-medium text-[#4B5563] mt-0.5">
                                {rep.sellerShopName}
                              </p>
                            </div>

                            {/* District & Sample Metadata */}
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#5A6577]">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#6B7280]" aria-hidden="true" />
                                {rep.district}, {rep.state}
                              </span>
                              {rep.sampleId && (
                                <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#1D4ED8] tabular-nums">
                                  <FlaskConical className="w-3 h-3" aria-hidden="true" />
                                  {rep.sampleId}
                                </span>
                              )}
                            </div>

                            {/* Farmer Evidence Note */}
                            {rep.note && (
                              <div className="flex items-start gap-2 bg-[#F8FAFC] border border-[#E6EBF2] rounded-lg p-2">
                                {rep.photoDataUrl && (
                                  <img
                                    src={rep.photoDataUrl}
                                    alt="Farmer evidence"
                                    className="w-9 h-9 rounded object-cover border border-[#DCE1E8] shrink-0"
                                  />
                                )}
                                <p className="text-[11px] text-[#4B5563] leading-relaxed">
                                  {rep.note}
                                </p>
                              </div>
                            )}

                            {/* Inspector / Lab Note Section */}
                            <div className="pt-1 border-t border-[#F0F3F7]">
                              {isEditing ? (
                                <div className="space-y-1.5">
                                  <textarea
                                    rows={2}
                                    value={noteDraft}
                                    onChange={(e) => setNoteDraft(e.target.value)}
                                    placeholder={t.inspectorNotePlaceholder}
                                    className="w-full px-2.5 py-1.5 rounded-lg border border-[#CBD4DF] text-xs text-[#18202A] focus:outline-none focus:border-[#1B6E3B]"
                                  />
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setEditingNoteId(null)}
                                      className="px-2.5 py-1 rounded text-[11px] font-semibold text-[#5A6577] hover:bg-[#F3F5F8]"
                                    >
                                      {t.close}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onUpdateReportCase(rep.id, {
                                          inspectorNote: noteDraft.trim(),
                                        });
                                        setEditingNoteId(null);
                                      }}
                                      className="px-2.5 py-1 rounded bg-[#1B6E3B] text-white text-[11px] font-semibold"
                                    >
                                      {t.saveNoteBtn}
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingNoteId(rep.id);
                                    setNoteDraft(rep.inspectorNote || '');
                                  }}
                                  className="w-full text-left flex items-start gap-1.5 text-[11px] text-[#5A6577] hover:text-[#18202A] py-0.5"
                                >
                                  <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#8B95A5]" aria-hidden="true" />
                                  <span className="leading-snug">
                                    {rep.inspectorNote || t.inspectorNotePlaceholder}
                                  </span>
                                </button>
                              )}
                            </div>

                            {/* Card Action Footer */}
                            <div className="pt-2 border-t border-[#F0F3F7] flex flex-wrap items-center justify-between gap-1.5">
                              <div className="flex items-center gap-1">
                                {prevStage && (
                                  <button
                                    type="button"
                                    onClick={() => handleAdvance(prevStage)}
                                    title={`${t.moveBack}: ${prevStage}`}
                                    className="inline-flex items-center gap-1 min-h-[30px] px-2 rounded-md border border-[#DCE1E8] bg-[#F8FAFC] hover:bg-[#EEF2F6] text-[11px] font-semibold text-[#4B5563]"
                                  >
                                    <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                                  </button>
                                )}
                                {nextStage && (
                                  <button
                                    type="button"
                                    onClick={() => handleAdvance(nextStage)}
                                    className="inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-md bg-[#222A32] hover:bg-[#14191F] text-[11px] font-semibold text-white"
                                  >
                                    <span>{t.advanceStage}</span>
                                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                                  </button>
                                )}
                              </div>

                              {matchedSeller && (
                                matchedSeller.status === 'Blocked' ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B42318]">
                                    <ShieldAlert className="w-3 h-3" aria-hidden="true" />
                                    {t.sellerAlreadyBlocked}
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => onUpdateSellerStatus(matchedSeller.id, 'Blocked')}
                                    className="inline-flex items-center gap-1 min-h-[30px] px-2 rounded-md bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[11px] font-semibold text-[#B42318]"
                                  >
                                    <ShieldBan className="w-3 h-3" aria-hidden="true" />
                                    {t.blockMatchedSeller}
                                  </button>
                                )
                              )}
                            </div>
                          </article>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Sellers Table (Approve / Block) */}
      {(activeTab === 'sellers' || activeTab === 'overview') && (
        <section className="bg-white rounded-2xl border border-[#DCE2D7] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5EAE0] flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#142319]">{t.tabSellers}</h2>
            <span className="text-xs text-[#556658] tabular-nums">{sellers.length} registered</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E5EAE0] bg-[#F8FAF7] text-xs font-semibold text-[#4B5B4E]">
                  <th className="py-3 px-4">{t.sellerCol}</th>
                  <th className="py-3 px-4">{t.licenseGstCol}</th>
                  <th className="py-3 px-4">{t.locationCol}</th>
                  <th className="py-3 px-4">{t.statusCol}</th>
                  <th className="py-3 px-4 text-right">{t.actionsCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1EA]">
                {sellers.map((s) => (
                  <tr key={s.id} className="hover:bg-[#FAFBF9]">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#142319]">{s.businessName}</p>
                      <p className="text-xs text-[#556658]">
                        {s.ownerName}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#394A3D] tabular-nums">
                      <p>{s.licenseNumber}</p>
                      <p className="text-[#556658]">GST: {s.gstNumber}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#394A3D]">
                      {s.district}, {s.state}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-bold">
                      {s.status === 'Approved' && (
                        <span className="text-[#15803D]">{t.sellerStatuses.Approved}</span>
                      )}
                      {s.status === 'Pending' && (
                        <span className="text-[#B45309]">{t.sellerStatuses.Pending}</span>
                      )}
                      {s.status === 'Blocked' && (
                        <span className="text-[#B42318]">{t.sellerStatuses.Blocked}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {s.status !== 'Approved' && (
                          <button
                            type="button"
                            onClick={() => onUpdateSellerStatus(s.id, 'Approved')}
                            className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1 rounded-lg bg-[#1B6E3B] hover:bg-[#155930] text-white text-xs font-semibold"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            {t.approveBtn}
                          </button>
                        )}
                        {s.status !== 'Blocked' && (
                          <button
                            type="button"
                            onClick={() => onUpdateSellerStatus(s.id, 'Blocked')}
                            className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1 rounded-lg bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B42318] border border-[#FECACA] text-xs font-semibold"
                          >
                            <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                            {t.blockBtn}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Products Table */}
      {activeTab === 'products' && (
        <section className="bg-white rounded-2xl border border-[#DCE2D7] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5EAE0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#142319]">{t.tabProducts}</h2>
              <span className="text-xs text-[#556658] tabular-nums">
                Showing {filteredProducts.length} of {products.length} batches
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                placeholder="Search product or batch..."
                aria-label="Search product or batch"
                className="min-h-[38px] px-3 rounded-lg border border-[#CBD4C5] text-xs bg-white"
              />
              <select
                aria-label="Filter products by status"
                value={productStatusFilter}
                onChange={(e) =>
                  setProductStatusFilter(
                    e.target.value as 'ALL' | 'ACTIVE' | 'EXPIRED' | 'BLOCKED' | 'RECALLED'
                  )
                }
                className="min-h-[38px] px-2.5 rounded-lg border border-[#CBD4C5] text-xs font-semibold bg-white"
              >
                <option value="ALL">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="RECALLED">{t.recalledStatus}</option>
                <option value="EXPIRED">Expired</option>
                <option value="BLOCKED">Seller Blocked</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E5EAE0] bg-[#F8FAF7] text-xs font-semibold text-[#4B5B4E]">
                  <th className="py-3 px-4">{t.productName}</th>
                  <th className="py-3 px-4">{t.batchNumber}</th>
                  <th className="py-3 px-4">{t.expiryDate}</th>
                  <th className="py-3 px-4">Packets (Used / Total)</th>
                  <th className="py-3 px-4">{t.statusCol}</th>
                  <th className="py-3 px-4 text-right">{t.actionsCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1EA]">
                {filteredProducts.map((prod) => {
                  const seller = sellers.find((s) => s.id === prod.sellerId);
                  const prodPackets = packets.filter((pk) => pk.productId === prod.id);
                  const used = prodPackets.filter((pk) => pk.status === 'used').length;
                  const expired = new Date(prod.expiryDate) < new Date();
                  return (
                    <tr key={prod.id} className="hover:bg-[#FAFBF9]">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#142319]">{prod.name}</p>
                        <p className="text-xs text-[#556658]">
                          {t.productTypes[prod.type]} · {prod.company}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums">{prod.batchNumber}</td>
                      <td
                        className={`py-3.5 px-4 text-xs font-semibold tabular-nums ${
                          expired ? 'text-[#B42318]' : 'text-[#394A3D]'
                        }`}
                      >
                        {prod.expiryDate} {expired ? '(Expired)' : ''}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums">
                        {used} / {prodPackets.length}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-bold">
                        {prod.isRecalled ? (
                          <span className="text-[#B42318]">{t.recalledStatus}</span>
                        ) : seller?.status === 'Blocked' ? (
                          <span className="text-[#B42318]">Seller Blocked</span>
                        ) : (
                          <span className="text-[#15803D]">Active</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {prod.isRecalled ? (
                          <button
                            type="button"
                            onClick={() => onToggleBatchRecall(prod.id, false)}
                            className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg bg-[#ECFDF3] border border-[#BBF7D0] text-[#15803D] text-xs font-semibold"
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
                                'Government quality inspection directive — sale suspended.'
                              )
                            }
                            className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#B42318] text-xs font-semibold"
                          >
                            <AlertOctagon className="w-3.5 h-3.5" aria-hidden="true" />
                            {t.issueRecallBtn}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Fake Reports Table with Filters */}
      {(activeTab === 'reports' || activeTab === 'overview') && (
        <section className="bg-white rounded-2xl border border-[#DCE2D7] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5EAE0] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#1B6E3B]" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-[#142319]">{t.tabReports}</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#556658] tabular-nums">
                  Showing {filteredReports.length} of {fakeReports.length}
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetReportFilters}
                    className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg border border-[#CBD4C5] bg-white hover:bg-[#EEF2EB] text-xs font-semibold text-[#142319]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleExportReportsCsv}
                  className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-lg border border-[#CBD4C5] bg-[#F8FAF7] hover:bg-[#EEF2EB] text-xs font-semibold text-[#142319]"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Export CSV
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label htmlFor="flt-state" className="block text-[11px] font-semibold text-[#556658] mb-1">
                  {t.filterState}
                </label>
                <select
                  id="flt-state"
                  value={filterState}
                  onChange={(e) => {
                    setFilterState(e.target.value);
                    setFilterDistrict('ALL');
                  }}
                  className="w-full min-h-[40px] px-3 rounded-lg border border-[#CBD4C5] bg-white text-xs font-medium"
                >
                  <option value="ALL">{t.allOption}</option>
                  {statesList.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="flt-dist" className="block text-[11px] font-semibold text-[#556658] mb-1">
                  {t.filterDistrict}
                </label>
                <select
                  id="flt-dist"
                  value={filterDistrict}
                  onChange={(e) => setFilterDistrict(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-lg border border-[#CBD4C5] bg-white text-xs font-medium"
                >
                  <option value="ALL">{t.allOption}</option>
                  {districtsForSelectedState.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="flt-prod" className="block text-[11px] font-semibold text-[#556658] mb-1">
                  {t.filterProduct}
                </label>
                <select
                  id="flt-prod"
                  value={filterProduct}
                  onChange={(e) => setFilterProduct(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-lg border border-[#CBD4C5] bg-white text-xs font-medium"
                >
                  <option value="ALL">{t.allOption}</option>
                  {uniqueReportProducts.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="flt-date" className="block text-[11px] font-semibold text-[#556658] mb-1">
                  {t.filterDate}
                </label>
                <input
                  id="flt-date"
                  type="date"
                  value={filterFromDate}
                  onChange={(e) => setFilterFromDate(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-lg border border-[#CBD4C5] bg-white text-xs font-medium tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E5EAE0] bg-[#F8FAF7] text-xs font-semibold text-[#4B5B4E]">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Product &amp; Reason</th>
                  <th className="py-3 px-4">Shop / Seller</th>
                  <th className="py-3 px-4">{t.locationCol}</th>
                  <th className="py-3 px-4">{t.statusCol}</th>
                  <th className="py-3 px-4">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1EA]">
                {filteredReports.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-sm text-[#556658]">
                      No counterfeit reports match the selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredReports.map((rep) => {
                    const currentStage = rep.caseStatus || 'Reported';
                    const stageColor =
                      currentStage === 'Resolved'
                        ? 'text-[#15803D]'
                        : currentStage === 'Lab Analysis'
                          ? 'text-[#1D4ED8]'
                          : currentStage === 'Field Inspection'
                            ? 'text-[#B45309]'
                            : 'text-[#B42318]';
                    return (
                      <tr key={rep.id} className="hover:bg-[#FAFBF9]">
                        <td className="py-3.5 px-4 font-mono text-xs text-[#556658] whitespace-nowrap tabular-nums">
                          {rep.reportedAt.slice(0, 10)}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-[#142319]">{rep.productName}</p>
                          <p className="text-xs text-[#B42318] font-medium">{rep.reason.replace(/_/g, ' ')}</p>
                        </td>
                        <td className="py-3.5 px-4 text-xs font-medium text-[#142319]">
                          {rep.sellerShopName}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#394A3D] whitespace-nowrap">
                          {rep.district}, {rep.state}
                        </td>
                        <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setActiveTab('pipeline')}
                            className={`font-bold hover:underline ${stageColor}`}
                          >
                            {currentStage}
                          </button>
                          {rep.sampleId && (
                            <p className="font-mono text-[11px] text-[#5A6577] tabular-nums">
                              {rep.sampleId}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#4B5B4E] max-w-xs">
                          <div className="flex items-center gap-2.5">
                            {rep.photoDataUrl && (
                              <img
                                src={rep.photoDataUrl}
                                alt="Report evidence"
                                className="w-10 h-10 rounded-lg border border-[#DCE2D7] object-cover shrink-0"
                              />
                            )}
                            <span>{rep.note || '—'}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
