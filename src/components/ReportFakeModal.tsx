import { useState } from 'react';
import { Flag, Upload, X } from 'lucide-react';
import { INDIA_STATES_DISTRICTS } from '../data/seedData';
import type { FakeReport } from '../types';
import type { TranslationDictionary } from '../lib/i18n';

interface ReportFakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultProductName: string;
  defaultProductId?: string;
  defaultSellerUid?: string;
  defaultBatchNumber?: string;
  defaultReason: FakeReport['reason'];
  onSubmitReport: (report: Omit<FakeReport, 'id' | 'reporterUid' | 'reportedAt'>) => void;
  t: TranslationDictionary;
}

export function ReportFakeModal({
  isOpen,
  onClose,
  defaultProductName,
  defaultProductId,
  defaultSellerUid,
  defaultBatchNumber,
  defaultReason,
  onSubmitReport,
  t,
}: ReportFakeModalProps) {
  const states = Object.keys(INDIA_STATES_DISTRICTS);
  const [sellerShopName, setSellerShopName] = useState('');
  const [state, setState] = useState(states[0] || 'Maharashtra');
  const [district, setDistrict] = useState(INDIA_STATES_DISTRICTS[states[0]]?.[0] || 'Nashik');
  const [note, setNote] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);

  if (!isOpen) return null;

  const districtsForState = INDIA_STATES_DISTRICTS[state] || [];

  const handleStateChange = (newState: string) => {
    setState(newState);
    const list = INDIA_STATES_DISTRICTS[newState] || [];
    setDistrict(list[0] || '');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const maxDim = 480;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.65);
        if (compressed.length <= 75000) {
          setPhotoDataUrl(compressed);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sellerShopName.trim()) return;
    onSubmitReport({
      productId: defaultProductId,
      sellerUid: defaultSellerUid,
      productName: defaultProductName || 'Unknown Input',
      batchNumber: defaultBatchNumber,
      sellerShopName: sellerShopName.trim(),
      state,
      district,
      reason: defaultReason,
      note: note.trim() || undefined,
      photoDataUrl,
    });
    setSellerShopName('');
    setNote('');
    setPhotoDataUrl(undefined);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-fake-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-[#DCE2D7] shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5EAE0]">
          <div className="flex items-center gap-2.5">
            <Flag className="w-5 h-5 text-[#B42318]" aria-hidden="true" />
            <h2 id="report-fake-title" className="font-display text-lg font-bold text-[#142319]">
              {t.reportModalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#4B5B4E] hover:bg-[#F1F5EE]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="p-3 rounded-xl bg-[#F6F8F5] border border-[#E2E6DC] text-sm">
            <span className="text-[#556658]">{t.productName}: </span>
            <span className="font-semibold text-[#142319]">{defaultProductName}</span>
          </div>

          <div>
            <label htmlFor="report-shop" className="block text-sm font-semibold text-[#142319] mb-1.5">
              {t.reportShopName} *
            </label>
            <input
              id="report-shop"
              type="text"
              required
              value={sellerShopName}
              onChange={(e) => setSellerShopName(e.target.value)}
              placeholder="e.g. Shree Krishi Seva Kendra"
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-[#CBD4C5] bg-white text-base text-[#142319] focus:outline-none focus:ring-2 focus:ring-[#1B6E3B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="report-state" className="block text-sm font-semibold text-[#142319] mb-1.5">
                {t.reportState} *
              </label>
              <select
                id="report-state"
                value={state}
                onChange={(e) => handleStateChange(e.target.value)}
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#CBD4C5] bg-white text-base text-[#142319] focus:outline-none focus:ring-2 focus:ring-[#1B6E3B]"
              >
                {states.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="report-district" className="block text-sm font-semibold text-[#142319] mb-1.5">
                {t.reportDistrict} *
              </label>
              <select
                id="report-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-[#CBD4C5] bg-white text-base text-[#142319] focus:outline-none focus:ring-2 focus:ring-[#1B6E3B]"
              >
                {districtsForState.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="report-note" className="block text-sm font-semibold text-[#142319] mb-1.5">
              {t.reportNote}
            </label>
            <textarea
              id="report-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Describe torn seal, bill issue, or shop details..."
              className="w-full px-4 py-2.5 rounded-xl border border-[#CBD4C5] bg-white text-base text-[#142319] focus:outline-none focus:ring-2 focus:ring-[#1B6E3B]"
            />
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#142319] mb-1.5">{t.reportPhoto}</span>
            <label className="flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl border border-dashed border-[#AEB9AA] bg-[#F7F9F6] hover:bg-[#EFF3EC] cursor-pointer text-sm font-medium text-[#394A3D]">
              <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{photoDataUrl ? 'Photo attached (tap to replace)' : 'Attach packet or receipt photo'}</span>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
            {photoDataUrl && (
              <img
                src={photoDataUrl}
                alt="Counterfeit report attachment"
                className="mt-2 h-24 w-auto rounded-lg border border-[#DCE2D7] object-cover"
              />
            )}
          </div>

          <button
            type="submit"
            className="w-full min-h-[52px] rounded-xl bg-[#B42318] hover:bg-[#912018] text-white font-semibold text-base transition-colors"
          >
            {t.submitReportBtn}
          </button>
        </form>
      </div>
    </div>
  );
}
