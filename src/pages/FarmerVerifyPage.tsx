import { useEffect, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flag,
  Leaf,
  Loader2,
  Printer,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Trash2,
  Volume2,
} from 'lucide-react';
import { DISEASES_DATA } from '../data/seedData';
import { decryptQrPayload } from '../lib/crypto';
import { pickLocalized } from '../lib/i18n';
import { DiseaseImage } from '../components/DiseaseImage';
import { QrScannerPanel } from '../components/QrScannerPanel';
import { ReportFakeModal } from '../components/ReportFakeModal';
import type {
  FakeReport,
  FarmerPreferences,
  Language,
  Product,
  ScanHistoryItem,
  Seller,
  VerificationOutcome,
} from '../types';
import type { TranslationDictionary } from '../lib/i18n';

interface FarmerVerifyPageProps {
  mode: 'verify' | 'history';
  language: Language;
  scanHistory: ScanHistoryItem[];
  farmerPrefs: FarmerPreferences;
  pendingQrPayload?: string | null;
  onConsumePendingQr: () => void;
  onVerifyOuterQr: (
    productId: string,
    batchNumber: string
  ) => Promise<{ product: Product; seller: Seller | null } | null>;
  onVerifyScratchCode: (
    productId: string,
    rawCode: string
  ) => Promise<{
    outcome: 'GENUINE' | 'FAKE_ALREADY_USED' | 'FAKE_INVALID_CODE';
    timestamp: string;
    maskedCode: string;
  }>;
  onRecordScan: (
    item: Omit<ScanHistoryItem, 'id' | 'userId' | 'scannedAt'>,
    isFakeDetection: boolean
  ) => Promise<void> | void;
  onSubmitFakeReport: (
    report: Omit<FakeReport, 'id' | 'reporterUid' | 'reportedAt'>
  ) => Promise<void> | void;
  onClearHistory: () => Promise<void> | void;
  onGoToAdvice: () => void;
  onOpenDisease: (diseaseId: string) => void;
  t: TranslationDictionary;
}

interface Step2Result {
  outcome: Exclude<VerificationOutcome, 'POSSIBLY_FAKE_QR'>;
  timestamp: string;
  codeEntered: string;
}

export function FarmerVerifyPage({
  mode,
  language,
  scanHistory,
  farmerPrefs,
  pendingQrPayload,
  onConsumePendingQr,
  onVerifyOuterQr,
  onVerifyScratchCode,
  onRecordScan,
  onSubmitFakeReport,
  onClearHistory,
  onGoToAdvice,
  onOpenDisease,
  t,
}: FarmerVerifyPageProps) {
  const [scannedProduct, setScannedProduct] = useState<Product | null>(null);
  const [scannedSeller, setScannedSeller] = useState<Seller | null>(null);
  const [qrFailed, setQrFailed] = useState(false);
  const [verifyingQr, setVerifyingQr] = useState(false);
  const [verifyingScratch, setVerifyingScratch] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [scratchInput, setScratchInput] = useState('');
  const [step2Result, setStep2Result] = useState<Step2Result | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportBannerMsg, setReportBannerMsg] = useState<string | null>(null);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'genuine' | 'fake'>('all');
  const [historyReportTarget, setHistoryReportTarget] = useState<ScanHistoryItem | null>(null);
  const [clearingHistory, setClearingHistory] = useState(false);

  const processQrText = async (rawText: string) => {
    setStep2Result(null);
    setScratchInput('');
    setReportBannerMsg(null);
    setActionError(null);

    const decoded = decryptQrPayload(rawText);
    if (!decoded) {
      setScannedProduct(null);
      setScannedSeller(null);
      setQrFailed(true);
      await onRecordScan(
        {
          productName: 'Unrecognized / Tampered QR',
          outcome: 'POSSIBLY_FAKE_QR',
        },
        true
      );
      return;
    }

    setVerifyingQr(true);
    try {
      const result = await onVerifyOuterQr(decoded.productId, decoded.batchNumber);
      if (!result) {
        setScannedProduct(null);
        setScannedSeller(null);
        setQrFailed(true);
        await onRecordScan(
          {
            productId: decoded.productId,
            productName: `Unregistered Batch (${decoded.batchNumber})`,
            batchNumber: decoded.batchNumber,
            outcome: 'POSSIBLY_FAKE_QR',
          },
          true
        );
        return;
      }

      setQrFailed(false);
      setScannedProduct(result.product);
      setScannedSeller(result.seller);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to verify QR code against registry.'
      );
    } finally {
      setVerifyingQr(false);
    }
  };

  useEffect(() => {
    if (pendingQrPayload) {
      void processQrText(pendingQrPayload);
      onConsumePendingQr();
    }
  }, [pendingQrPayload]);

  const speakResult = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech synthesis errors on unsupported browsers
    }
  };

  const resetVerification = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setScannedProduct(null);
    setScannedSeller(null);
    setQrFailed(false);
    setActionError(null);
    setScratchInput('');
    setStep2Result(null);
    setReportBannerMsg(null);
  };

  const handleVerifyScratch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scannedProduct || verifyingScratch) return;

    const normalized = scratchInput.replace(/[^A-Z0-9]/gi, '').toUpperCase();
    if (!normalized) return;

    const isExpired = new Date(scannedProduct.expiryDate) < new Date();
    const isSellerBlocked = scannedSeller?.status === 'Blocked';
    const isRecalled = Boolean(scannedProduct.isRecalled);

    setVerifyingScratch(true);
    setActionError(null);

    try {
      const verification = await onVerifyScratchCode(scannedProduct.id, normalized);
      setStep2Result({
        outcome: verification.outcome,
        timestamp: verification.timestamp,
        codeEntered: verification.maskedCode,
      });

      await onRecordScan(
        {
          productId: scannedProduct.id,
          productName: scannedProduct.name,
          company: scannedProduct.company,
          batchNumber: scannedProduct.batchNumber,
          scratchCodeEntered: verification.maskedCode,
          outcome: verification.outcome,
          isExpired,
          isSellerBlocked,
          isRecalled,
        },
        verification.outcome !== 'GENUINE'
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to verify scratch code. Please retry.'
      );
    } finally {
      setVerifyingScratch(false);
    }
  };

  if (mode === 'history') {
    const filteredHistory = scanHistory.filter((item) => {
      if (historyFilter === 'genuine') return item.outcome === 'GENUINE';
      if (historyFilter === 'fake') return item.outcome !== 'GENUINE';
      return true;
    });

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142319]">{t.historyTitle}</h1>
            <p className="text-sm text-[#4B5B4E] mt-1 tabular-nums">
              {scanHistory.length} synced packet verifications
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-[#EEF2EB] p-1 rounded-xl border border-[#DCE2D7]">
              {(
                [
                  { id: 'all', label: `All (${scanHistory.length})` },
                  {
                    id: 'genuine',
                    label: `Genuine (${scanHistory.filter((h) => h.outcome === 'GENUINE').length})`,
                  },
                  {
                    id: 'fake',
                    label: `Fake (${scanHistory.filter((h) => h.outcome !== 'GENUINE').length})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHistoryFilter(tab.id)}
                  className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg transition-colors ${
                    historyFilter === tab.id ? 'bg-white text-[#142319] shadow-xs' : 'text-[#4B5B4E]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {scanHistory.length > 0 && (
              <button
                type="button"
                disabled={clearingHistory}
                onClick={async () => {
                  setClearingHistory(true);
                  try {
                    await onClearHistory();
                  } finally {
                    setClearingHistory(false);
                  }
                }}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#CBD4C5] bg-white hover:bg-[#FEF2F2] hover:text-[#912018] disabled:opacity-50 text-xs font-semibold text-[#394A3D] transition-colors"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                {clearingHistory ? 'Clearing...' : t.clearHistory}
              </button>
            )}
          </div>
        </div>

        {reportBannerMsg && (
          <div
            role="status"
            className="p-4 rounded-xl bg-[#ECFDF3] border border-[#BBF7D0] text-[#14532D] text-sm font-semibold flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{reportBannerMsg}</span>
          </div>
        )}

        {filteredHistory.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#DCE2D7] p-10 text-center space-y-3">
            <Clock className="w-10 h-10 text-[#869688] mx-auto" aria-hidden="true" />
            <p className="text-sm text-[#4B5B4E]">{t.historyEmpty}</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#DCE2D7] divide-y divide-[#EDF1EA]">
            {filteredHistory.map((item) => {
              const isGenuine = item.outcome === 'GENUINE';
              return (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {isGenuine ? (
                        <CheckCircle2 className="w-5 h-5 text-[#1B6E3B] shrink-0" aria-hidden="true" />
                      ) : (
                        <ShieldX className="w-5 h-5 text-[#B42318] shrink-0" aria-hidden="true" />
                      )}
                      <h2 className="font-display font-bold text-base text-[#142319]">
                        {item.productName}
                      </h2>
                    </div>
                    <p className="text-xs text-[#556658] tabular-nums">
                      {new Date(item.scannedAt).toLocaleString()}
                      {item.batchNumber ? ` · Batch ${item.batchNumber}` : ''}
                      {item.scratchCodeEntered ? ` · Code ${item.scratchCodeEntered}` : ''}
                      {item.isRecalled ? ` · ${t.recalledStatus}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-sm font-bold">
                      {item.outcome === 'GENUINE' && (
                        <span className="text-[#15803D]">{t.genuineTitle}</span>
                      )}
                      {item.outcome === 'FAKE_ALREADY_USED' && (
                        <span className="text-[#B42318]">{t.alreadyUsedTitle}</span>
                      )}
                      {item.outcome === 'FAKE_INVALID_CODE' && (
                        <span className="text-[#B42318]">{t.invalidCodeTitle}</span>
                      )}
                      {item.outcome === 'POSSIBLY_FAKE_QR' && (
                        <span className="text-[#B42318]">{t.possiblyFakeTitle}</span>
                      )}
                    </div>

                    {!isGenuine && (
                      <button
                        type="button"
                        onClick={() => setHistoryReportTarget(item)}
                        className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1 rounded-lg bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-xs font-semibold text-[#B42318]"
                      >
                        <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                        Report
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <ReportFakeModal
          isOpen={Boolean(historyReportTarget)}
          onClose={() => setHistoryReportTarget(null)}
          defaultProductName={historyReportTarget?.productName || 'Suspected Input'}
          defaultProductId={historyReportTarget?.productId}
          defaultBatchNumber={historyReportTarget?.batchNumber}
          defaultReason={
            historyReportTarget?.outcome === 'FAKE_ALREADY_USED'
              ? 'ALREADY_USED'
              : historyReportTarget?.outcome === 'POSSIBLY_FAKE_QR'
              ? 'INVALID_QR'
              : 'INVALID_CODE'
          }
          onSubmitReport={async (rep) => {
            await onSubmitFakeReport(rep);
            setReportBannerMsg(t.reportSuccessMsg);
          }}
          t={t}
        />
      </div>
    );
  }

  // Active product verification metadata
  const isExpired = scannedProduct ? new Date(scannedProduct.expiryDate) < new Date() : false;
  const isSellerBlocked = scannedSeller?.status === 'Blocked';
  const isSoilSeasonMismatch = scannedProduct
    ? !scannedProduct.suitableSoils.includes(farmerPrefs.soil) ||
      !scannedProduct.suitableSeasons.includes(farmerPrefs.season)
    : false;
  const targetDiseaseList = scannedProduct
    ? DISEASES_DATA.filter((d) => scannedProduct.targetDiseases.includes(d.id))
    : [];

  const cleanScratchCount = scratchInput.replace(/[^A-Z0-9]/gi, '').length;
  const formattedScratchPreview = scratchInput
    .replace(/[^A-Z0-9]/gi, '')
    .toUpperCase()
    .replace(/(.{4})(?=.)/g, '$1-');

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-3xl font-bold text-[#142319]">{t.verifyTitle}</h1>
          <p className="mt-1 text-xs sm:text-base text-[#4B5B4E] leading-relaxed">{t.verifySubtitle}</p>
        </div>

        {(scannedProduct || qrFailed) && (
          <button
            type="button"
            onClick={resetVerification}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#CBD4C5] hover:bg-[#EFF3EC] text-sm font-semibold text-[#142319] shrink-0"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            {t.scanAnotherBtn}
          </button>
        )}
      </div>

      {/* Clear 2-Step Dual-QR + Serial Progress Strip */}
      <div
        className="grid grid-cols-2 gap-2 sm:gap-3"
        aria-label="Dual-QR verification steps"
      >
        <div
          className={`rounded-xl border px-3 py-2.5 flex items-center gap-2 ${
            scannedProduct
              ? 'bg-[#ECFDF3] border-[#ABEFC6] text-[#14532D]'
              : qrFailed
                ? 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
                : 'bg-white border-[#1B6E3B] text-[#142319] ring-1 ring-[#1B6E3B]/20'
          }`}
        >
          <span
            className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
              scannedProduct
                ? 'bg-[#1B6E3B] text-white'
                : qrFailed
                  ? 'bg-[#B42318] text-white'
                  : 'bg-[#1B6E3B] text-white'
            }`}
          >
            1
          </span>
          <span className="text-xs sm:text-sm font-semibold leading-tight line-clamp-2">
            {t.step1Label}
          </span>
        </div>

        <div
          className={`rounded-xl border px-3 py-2.5 flex items-center gap-2 ${
            step2Result?.outcome === 'GENUINE'
              ? 'bg-[#ECFDF3] border-[#ABEFC6] text-[#14532D]'
              : step2Result
                ? 'bg-[#FEF3F2] border-[#FECDCA] text-[#912018]'
                : scannedProduct
                  ? 'bg-[#FFF8EB] border-[#D9822B] text-[#92400E] ring-1 ring-[#D9822B]/25'
                  : 'bg-[#F8FAF7] border-[#DCE2D7] text-[#5A6577]'
          }`}
        >
          <span
            className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
              step2Result?.outcome === 'GENUINE'
                ? 'bg-[#1B6E3B] text-white'
                : step2Result
                  ? 'bg-[#B42318] text-white'
                  : scannedProduct
                    ? 'bg-[#D9822B] text-white'
                    : 'bg-[#DCE2D7] text-[#4B5B4E]'
            }`}
          >
            2
          </span>
          <span className="text-xs sm:text-sm font-semibold leading-tight line-clamp-2">
            {t.step2Label}
          </span>
        </div>
      </div>

      {reportBannerMsg && (
        <div
          role="status"
          className="p-4 rounded-xl bg-[#ECFDF3] border border-[#BBF7D0] text-[#14532D] text-sm font-semibold flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{reportBannerMsg}</span>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-[#FEF3F2] border border-[#FECDCA] text-[#912018] text-sm font-semibold"
        >
          {actionError}
        </div>
      )}

      {/* Step 1: Outer QR Scanner */}
      {!scannedProduct && !qrFailed && (
        <section className="bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] border-t-[#1B6E3B] p-4 sm:p-7 space-y-4 sm:space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFF2F6]">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#18202A]">{t.step1Label}</h2>
            <span className="text-[11px] sm:text-xs font-medium text-[#5A6577]">AES-256 Protected</span>
          </div>

          {verifyingQr ? (
            <div className="py-12 text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#1B6E3B] mx-auto" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#394A3D]">Checking batch in registry...</p>
            </div>
          ) : (
            <QrScannerPanel onQrDecoded={(txt) => void processQrText(txt)} t={t} />
          )}
        </section>
      )}

      {/* Failed Outer QR Outcome */}
      {qrFailed && (
        <section
          role="alert"
          className="bg-[#FEF3F2] rounded-2xl border border-[#FECDCA] p-6 sm:p-8 text-center space-y-5"
        >
          <ShieldAlert className="w-14 h-14 text-[#B42318] mx-auto" aria-hidden="true" />
          <div className="space-y-2 max-w-lg mx-auto">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#912018]">
              {t.possiblyFakeTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#7A271A]">{t.possiblyFakeMsg}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => speakResult(`${t.possiblyFakeTitle}. ${t.possiblyFakeMsg}`)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[52px] px-5 py-3 rounded-xl bg-white border border-[#FECDCA] text-[#912018] font-semibold text-sm"
            >
              <Volume2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              Listen
            </button>
            <button
              type="button"
              onClick={() => setReportModalOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-xl bg-[#B42318] hover:bg-[#912018] text-white font-semibold text-base"
            >
              <Flag className="w-5 h-5 shrink-0" aria-hidden="true" />
              {t.reportFakeBtn}
            </button>
            <button
              type="button"
              onClick={resetVerification}
              className="w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-xl bg-white border border-[#FECDCA] text-[#912018] font-semibold text-base"
            >
              {t.scanAnotherBtn}
            </button>
          </div>
        </section>
      )}

      {/* Valid Outer QR Decoded -> Show Preliminary Status, Step 2 Serial/Scratch Verification & Product Details */}
      {scannedProduct && (
        <div className="space-y-5">
          {/* Preliminary Status & Critical Safety Warnings (Always at Top on Mobile & Desktop) */}
          <div className="space-y-3">
            <div className="p-3.5 sm:p-5 rounded-2xl bg-[#ECFDF3] border border-[#ABEFC6] flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-[#1B6E3B] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold text-[#15803D]">{t.preliminaryResult}</p>
                <p className="text-xs sm:text-base font-semibold text-[#142319] mt-0.5 leading-relaxed">
                  {t.preliminaryValidMsg}
                </p>
              </div>
            </div>

            {scannedProduct.isRecalled && (
              <div
                role="alert"
                className="p-4 sm:p-5 rounded-2xl bg-[#FEF2F2] border-2 border-[#B42318] flex items-start gap-3"
              >
                <AlertOctagon className="w-6 h-6 text-[#B42318] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#912018]">{t.batchRecalledTitle}</p>
                  <p className="text-xs sm:text-sm text-[#7A271A]">{t.batchRecalledMsg}</p>
                  {scannedProduct.recallReason && (
                    <p className="text-xs font-semibold text-[#912018]">
                      Reason ({scannedProduct.recalledBy === 'government' ? 'Dept. of Agriculture' : 'Manufacturer'}):{' '}
                      {scannedProduct.recallReason}
                    </p>
                  )}
                </div>
              </div>
            )}

            {isSellerBlocked && (
              <div
                role="alert"
                className="p-4 sm:p-5 rounded-2xl bg-[#FEF3F2] border border-[#FECDCA] flex items-start gap-3"
              >
                <ShieldX className="w-6 h-6 text-[#B42318] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#912018]">{t.sellerBlockedTitle}</p>
                  <p className="text-xs sm:text-sm text-[#7A271A]">{t.sellerBlockedMsg}</p>
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(true)}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#912018] underline"
                  >
                    <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                    {t.reportFakeBtn}
                  </button>
                </div>
              </div>
            )}

            {isExpired && (
              <div
                role="alert"
                className="p-4 sm:p-5 rounded-2xl bg-[#FEF3F2] border border-[#FECDCA] flex items-start gap-3"
              >
                <AlertTriangle className="w-6 h-6 text-[#B42318] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-[#912018]">{t.expiredWarningTitle}</p>
                  <p className="text-xs sm:text-sm text-[#7A271A]">
                    {t.expiredWarningMsg} ({scannedProduct.expiryDate})
                  </p>
                </div>
              </div>
            )}

            {isSoilSeasonMismatch && (
              <div className="p-4 sm:p-5 rounded-2xl bg-[#FEFCE8] border border-[#FDE68A] flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#92400E]">{t.unsuitableSoilSeasonTitle}</p>
                  <p className="text-xs sm:text-sm text-[#78350F]">
                    {t.unsuitableSoilSeasonMsg} ({t.yourProfile}: {t.soils[farmerPrefs.soil]} ·{' '}
                    {t.seasons[farmerPrefs.season]}).
                  </p>
                  <button
                    type="button"
                    onClick={onGoToAdvice}
                    className="text-xs font-bold text-[#92400E] underline"
                  >
                    {t.changeSoilSeason}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            {/* Left on Desktop / Second on Mobile: Product Metadata & Diseases */}
            <div className="order-2 lg:order-1 lg:col-span-7 space-y-4">
              {/* Product Details Card */}
              <section className="bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] border-t-[#1B6E3B] p-4 sm:p-6 space-y-4 sm:space-y-5">
              <div>
                <p className="text-xs font-medium text-[#556658]">
                  {t.productTypes[scannedProduct.type]} · {scannedProduct.company}
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#142319] mt-1">
                  {scannedProduct.name}
                </h2>
              </div>

              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-[#EDF1EA] text-sm">
                <div>
                  <dt className="text-xs text-[#556658]">{t.batchNumber}</dt>
                  <dd className="font-mono font-semibold text-[#142319] mt-0.5 tabular-nums break-words">
                    {scannedProduct.batchNumber}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#556658]">{t.mfgDate}</dt>
                  <dd className="font-semibold text-[#142319] mt-0.5 tabular-nums">
                    {scannedProduct.mfgDate}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#556658]">{t.expiryDate}</dt>
                  <dd
                    className={`font-semibold mt-0.5 tabular-nums ${
                      isExpired ? 'text-[#B42318]' : 'text-[#142319]'
                    }`}
                  >
                    {scannedProduct.expiryDate}
                  </dd>
                </div>
                <div className="col-span-2 sm:col-span-3 pt-2 border-t border-[#EDF1EA]">
                  <dt className="text-xs text-[#556658]">{t.dosageLabel}</dt>
                  <dd className="font-semibold text-[#142319] mt-0.5">{scannedProduct.dosage}</dd>
                </div>
                <div className="col-span-2 sm:col-span-3">
                  <dt className="text-xs text-[#556658]">{t.suitableFor}</dt>
                  <dd className="font-medium text-[#27382B] mt-0.5">
                    {scannedProduct.suitableSoils.map((s) => t.soils[s]).join(', ')} ·{' '}
                    {scannedProduct.suitableSeasons.map((se) => t.seasons[se]).join(', ')}
                  </dd>
                </div>
              </dl>

              {/* Target Diseases with Symptom Photos */}
              {targetDiseaseList.length > 0 && (
                <div className="pt-4 border-t border-[#EDF1EA] space-y-3">
                  <h3 className="text-sm font-bold text-[#142319] flex items-center gap-2">
                    <Leaf className="w-4 h-4 text-[#1B6E3B]" aria-hidden="true" />
                    {t.treatsDiseases}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {targetDiseaseList.map((dis) => (
                      <button
                        key={dis.id}
                        type="button"
                        onClick={() => onOpenDisease(dis.id)}
                        className="text-left rounded-xl border border-[#DCE2D7] hover:border-[#1B6E3B] overflow-hidden bg-[#F9FBF8] transition-colors flex items-center gap-3 p-2"
                      >
                        <DiseaseImage
                          imagePath={dis.imagePath}
                          alt={pickLocalized(dis.name, language)}
                          className="w-16 h-16 rounded-lg shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#142319] truncate">
                            {pickLocalized(dis.name, language)}
                          </p>
                          <p className="text-[11px] text-[#556658] line-clamp-2 mt-0.5">
                            {pickLocalized(dis.symptoms, language)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
            </div>

            {/* Right on Desktop / First on Mobile: Step 2 12-Character Scratch Code Verification */}
            <div className="order-1 lg:order-2 lg:col-span-5 space-y-4">
              {!step2Result ? (
                <section className="bg-white rounded-xl border border-[#E3E7EE] border-t-[3px] border-t-[#D9822B] p-4 sm:p-6 space-y-4 sm:space-y-5 shadow-xs">
                  <div className="pb-3 border-b border-[#EFF2F6]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#B45309]">{t.step2Label}</p>
                      <span className="font-mono text-[11px] font-semibold text-[#5A6577] tabular-nums">
                        {scannedProduct.batchNumber}
                      </span>
                    </div>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#18202A] mt-0.5">
                      {t.scratchCardTitle}
                    </h2>
                    <p className="text-xs text-[#5A6577] mt-1 leading-relaxed">{t.scratchCardHint}</p>
                  </div>

                  <form onSubmit={(e) => void handleVerifyScratch(e)} className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="scratch-code-input"
                        className="block text-xs sm:text-sm font-semibold text-[#142319]"
                      >
                        {t.enterScratchCodeLabel}
                      </label>
                      <span className="font-mono text-[11px] font-semibold text-[#5A6577] tabular-nums shrink-0">
                        {cleanScratchCount}/12
                      </span>
                    </div>
                    <input
                      id="scratch-code-input"
                      type="text"
                      autoCapitalize="characters"
                      autoCorrect="off"
                      spellCheck={false}
                      maxLength={16}
                      value={scratchInput}
                      onChange={(e) => setScratchInput(e.target.value.toUpperCase())}
                      placeholder={t.enterScratchCodePlaceholder}
                      className="w-full min-h-[50px] px-3 sm:px-4 py-2.5 rounded-xl border border-[#CBD4C5] bg-white font-mono text-base sm:text-lg font-bold tracking-[0.12em] sm:tracking-widest text-center text-[#142319] placeholder:text-[#8E9B90] placeholder:font-normal placeholder:tracking-normal placeholder:text-xs sm:placeholder:text-sm focus:outline-none focus:ring-2 focus:ring-[#1B6E3B]"
                    />
                    {formattedScratchPreview && (
                      <p className="text-center font-mono text-xs font-semibold text-[#4B5B4E] tabular-nums break-all">
                        {formattedScratchPreview}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={verifyingScratch || cleanScratchCount < 6}
                      className="w-full min-h-[50px] sm:min-h-[52px] rounded-xl bg-[#1B6E3B] hover:bg-[#155930] disabled:opacity-40 text-white font-semibold text-sm sm:text-base transition-colors inline-flex items-center justify-center gap-2"
                    >
                      {verifyingScratch && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                      <span>{verifyingScratch ? 'Verifying...' : t.verifyScratchBtn}</span>
                    </button>
                  </form>
                </section>
            ) : step2Result.outcome === 'GENUINE' ? (
              <section
                role="status"
                className="bg-[#15803D] text-white rounded-2xl p-6 sm:p-8 text-center space-y-4"
              >
                <CheckCircle2 className="w-16 h-16 mx-auto text-white" aria-hidden="true" />
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold">{t.genuineTitle}</h2>
                <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                  {t.genuineSubtitle}
                </p>
                <div className="p-3.5 rounded-xl bg-black/20 font-mono text-xs sm:text-sm tabular-nums space-y-1">
                  <p>Code: {step2Result.codeEntered}</p>
                  <p>
                    {t.redeemedNowAt}: {new Date(step2Result.timestamp).toLocaleString()}
                  </p>
                </div>
                <div className="space-y-2.5 pt-2">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        speakResult(
                          `${t.genuineTitle}. ${scannedProduct.name}. ${t.genuineSubtitle}`
                        )
                      }
                      className="min-h-[44px] rounded-xl bg-black/20 hover:bg-black/30 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      Listen
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="no-print min-h-[44px] rounded-xl bg-black/20 hover:bg-black/30 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                      Receipt
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={resetVerification}
                    className="no-print w-full min-h-[52px] rounded-xl bg-white text-[#14532D] hover:bg-[#F0FDF4] font-bold text-base transition-colors"
                  >
                    {t.scanAnotherBtn}
                  </button>
                </div>
              </section>
            ) : (
              <section
                role="alert"
                className="bg-[#B42318] text-white rounded-2xl p-6 sm:p-8 text-center space-y-4"
              >
                <ShieldX className="w-16 h-16 mx-auto text-white" aria-hidden="true" />
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                  {step2Result.outcome === 'FAKE_ALREADY_USED'
                    ? t.alreadyUsedTitle
                    : t.invalidCodeTitle}
                </h2>
                <p className="text-sm sm:text-base text-white/95 leading-relaxed">
                  {step2Result.outcome === 'FAKE_ALREADY_USED'
                    ? t.alreadyUsedSubtitle
                    : t.invalidCodeSubtitle}
                </p>
                <div className="p-3.5 rounded-xl bg-black/20 font-mono text-xs sm:text-sm tabular-nums space-y-1">
                  <p>Code: {step2Result.codeEntered}</p>
                  {step2Result.outcome === 'FAKE_ALREADY_USED' && (
                    <p>
                      {t.previouslyRedeemedAt}: {new Date(step2Result.timestamp).toLocaleString()}
                    </p>
                  )}
                </div>

                <div className="space-y-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      speakResult(
                        step2Result.outcome === 'FAKE_ALREADY_USED'
                          ? `${t.alreadyUsedTitle}. ${t.alreadyUsedSubtitle}`
                          : `${t.invalidCodeTitle}. ${t.invalidCodeSubtitle}`
                      )
                    }
                    className="w-full min-h-[44px] rounded-xl bg-black/20 hover:bg-black/30 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Listen
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(true)}
                    className="w-full min-h-[52px] rounded-xl bg-white text-[#912018] hover:bg-[#FEF3F2] font-bold text-base inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Flag className="w-5 h-5 shrink-0" aria-hidden="true" />
                    {t.reportFakeBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep2Result(null)}
                    className="w-full min-h-[44px] rounded-xl bg-black/20 hover:bg-black/30 text-white font-semibold text-sm transition-colors"
                  >
                    Try Another Scratch Code
                  </button>
                </div>
              </section>
            )}
          </div>
        </div>
        </div>
      )}

      <ReportFakeModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        defaultProductName={scannedProduct?.name || 'Unrecognized / Suspected Input'}
        defaultProductId={scannedProduct?.id}
        defaultSellerUid={scannedProduct?.ownerUid}
        defaultBatchNumber={scannedProduct?.batchNumber}
        defaultReason={
          qrFailed
            ? 'INVALID_QR'
            : step2Result?.outcome === 'FAKE_ALREADY_USED'
            ? 'ALREADY_USED'
            : isSellerBlocked
            ? 'SUSPICIOUS_SELLER'
            : 'INVALID_CODE'
        }
        onSubmitReport={async (rep) => {
          await onSubmitFakeReport(rep);
          setReportBannerMsg(t.reportSuccessMsg);
        }}
        t={t}
      />
    </div>
  );
}
