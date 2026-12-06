import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Landmark,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { resolvePortalLogin, signInWithGooglePopup } from '../../lib/auth';
import type { AuthSession, Language } from '../../types';
import type { TranslationDictionary } from '../../lib/i18n';

interface GovernmentLoginProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onSuccess: (session: AuthSession) => void;
  onBack: () => void;
  t: TranslationDictionary;
}

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिं' },
  { code: 'mr', label: 'मर' },
];

export function GovernmentLogin({
  language,
  onLanguageChange,
  onSuccess,
  onBack,
  t,
}: GovernmentLoginProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      const user = await signInWithGooglePopup();
      const result = await resolvePortalLogin(user, 'government');
      if (result.status === 'authenticated') {
        onSuccess(result.session);
      } else if (result.status === 'denied') {
        setError(result.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EEF2F7] text-[#18202A] flex flex-col">
      <header className="bg-[#0F172A] text-white border-b border-[#334155]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white/90 hover:text-white min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.backToPortals}</span>
          </button>

          <div className="flex items-center bg-white/10 p-0.5 rounded-lg">
            {LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => onLanguageChange(item.code)}
                className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors ${
                  language === item.code ? 'bg-white text-[#0F172A]' : 'text-white/80 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#CBD5E1] border-t-[4px] border-t-[#1E293B] shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#EEF2F7] text-[#1E293B] flex items-center justify-center shrink-0">
                <Landmark className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#334155]">
                  /login/government
                </p>
                <h1 className="font-display text-xl font-bold text-[#0F172A]">
                  {t.governmentLoginCard}
                </h1>
              </div>
            </div>
            <ShieldCheck className="w-5 h-5 text-[#1E293B]" aria-hidden="true" />
          </div>

          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#475569] leading-relaxed">
            Restricted to authorized Department of Agriculture administrators. Access is verified against the official admin registry.
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs font-semibold flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleSignIn}
            className="w-full min-h-[48px] px-4 rounded-xl bg-[#1E293B] hover:bg-[#0F172A] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Landmark className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{t.googleSignInBtn}</span>
          </button>
        </div>
      </main>
    </div>
  );
}
