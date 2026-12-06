import { useEffect, useId, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, Upload, QrCode, AlertCircle } from 'lucide-react';
import type { TranslationDictionary } from '../lib/i18n';

interface QrScannerPanelProps {
  onQrDecoded: (rawText: string) => void;
  t: TranslationDictionary;
}

export function QrScannerPanel({ onQrDecoded, t }: QrScannerPanelProps) {
  const scannerElementId = useId().replace(/:/g, '_');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualText, setManualText] = useState('');

  const stopCamera = async () => {
    try {
      if (scannerRef.current && scannerRef.current.isScanning) {
        await scannerRef.current.stop();
      }
      scannerRef.current?.clear();
    } catch {
      // Ignore cleanup errors
    } finally {
      setCameraActive(false);
    }
  };

  useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode(scannerElementId);
      }
      setCameraActive(true);
      await scannerRef.current.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          void stopCamera();
          onQrDecoded(decodedText);
        },
        () => {
          // Ignore per-frame decode misses
        }
      );
    } catch (err) {
      setCameraActive(false);
      const msg =
        err instanceof Error
          ? err.message
          : 'Camera unavailable or permission denied. Upload a QR image or paste text below.';
      setCameraError(msg);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCameraError(null);
    try {
      const tempScanner = scannerRef.current ?? new Html5Qrcode(scannerElementId);
      scannerRef.current = tempScanner;
      const decodedText = await tempScanner.scanFile(file, true);
      onQrDecoded(decodedText);
    } catch {
      setCameraError('Could not read a valid QR code from that image. Try a clearer image or paste the QR payload.');
    } finally {
      e.target.value = '';
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualText.trim()) return;
    onQrDecoded(manualText.trim());
  };

  return (
    <div className="space-y-6">
      {/* Camera & Upload Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => (cameraActive ? void stopCamera() : void startCamera())}
          className={`flex items-center justify-center gap-2.5 min-h-[52px] px-5 py-3 rounded-xl font-semibold text-base transition-colors ${
            cameraActive
              ? 'bg-[#B42318] text-white hover:bg-[#912018]'
              : 'bg-[#1B6E3B] text-white hover:bg-[#155930]'
          }`}
        >
          {cameraActive ? (
            <>
              <CameraOff className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t.stopCameraBtn}</span>
            </>
          ) : (
            <>
              <Camera className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t.scanCameraBtn}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center justify-center gap-2.5 min-h-[52px] px-5 py-3 rounded-xl font-semibold text-base bg-[#EFF3EC] hover:bg-[#E2EAE0] text-[#142319] border border-[#CFD8C9] transition-colors"
        >
          <Upload className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{t.uploadQrBtn}</span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
          aria-label={t.uploadQrBtn}
        />
      </div>

      {/* Camera Viewport Container */}
      <div
        id={scannerElementId}
        className={`w-full max-w-md mx-auto rounded-2xl overflow-hidden border border-[#CFD8C9] bg-[#142319] ${
          cameraActive ? 'min-h-[260px]' : 'hidden'
        }`}
      />

      {cameraError && (
        <div
          role="alert"
          className="flex items-start gap-3 p-4 rounded-xl bg-[#FEF3F2] border border-[#FECDCA] text-[#912018] text-sm"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{cameraError}</span>
        </div>
      )}

      {/* Paste QR Payload Fallback */}
      <form onSubmit={handleManualSubmit} className="space-y-2.5">
        <label htmlFor="manual-qr-input" className="block text-sm font-semibold text-[#142319]">
          {t.pasteQrLabel}
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            id="manual-qr-input"
            type="text"
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            placeholder={t.pasteQrPlaceholder}
            className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-white border border-[#CBD4C5] font-mono text-sm text-[#142319] placeholder:text-[#7B8B7E] focus:outline-none focus:ring-2 focus:ring-[#1B6E3B]"
          />
          <button
            type="submit"
            disabled={!manualText.trim()}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-xl font-semibold text-sm bg-[#142319] text-white hover:bg-[#23382A] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <QrCode className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.verifyQrBtn}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
