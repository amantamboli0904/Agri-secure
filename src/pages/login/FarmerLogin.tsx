import { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  ShieldCheck,
  Sprout,
  UserPlus,
} from 'lucide-react';
import { INDIA_STATES_DISTRICTS } from '../../data/seedData';
import {
  completeFarmerOnboarding,
  logoutFirebase,
  resolvePortalLogin,
  signInWithGooglePopup,
} from '../../lib/auth';
import type { AuthSession, Language } from '../../types';
import type { TranslationDictionary } from '../../lib/i18n';

interface FarmerLoginProps {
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

export function FarmerLogin({
  language,
  onLanguageChange,
  onSuccess,
  onBack,
  t,
}: FarmerLoginProps) {
  const states = Object.keys(INDIA_STATES_DISTRICTS);
  const [authMode, setAuthMode] = useState<'signin' | 'register'>('signin');
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [village, setVillage] = useState('');
  const [stateVal, setStateVal] = useState(states[0] || 'Maharashtra');
  const [district, setDistrict] = useState(INDIA_STATES_DISTRICTS[states[0]]?.[0] || 'Nashik');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      const user = await signInWithGooglePopup();
      const result = await resolvePortalLogin(user, 'farmer');
      if (result.status === 'authenticated') {
        onSuccess(result.session);
      } else if (result.status === 'needs_onboarding') {
        setGoogleUser(result.user);
        setName((prev) => prev || result.user.displayName || '');
        setAuthMode('register');
      } else if (result.status === 'denied') {
        setError(result.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanMobile = mobile.replace(/\s+/g, '').trim();
    if (cleanName.length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (cleanMobile && !/^\+?[0-9]{10,13}$/.test(cleanMobile)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    try {
      let activeUser = googleUser;
      if (!activeUser) {
        activeUser = await signInWithGooglePopup();
        setGoogleUser(activeUser);
        const existing = await resolvePortalLogin(activeUser, 'farmer');
        if (existing.status === 'authenticated') {
          onSuccess(existing.session);
          return;
        }
        if (existing.status === 'denied') {
          setGoogleUser(null);
          setError(existing.error);
          return;
        }
      }

      const session = await completeFarmerOnboarding(activeUser, {
        name: cleanName,
        mobile: cleanMobile,
        village,
        state: stateVal,
        district,
      });
      onSuccess(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete registration.');
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchAccount = async () => {
    await logoutFirebase();
    setGoogleUser(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F2F7F4] text-[#18202A] flex flex-col">
      <header className="bg-[#1B6E3B] text-white border-b border-[#14532D]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white/90 hover:text-white min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.backToPortals}</span>
          </button>

          <div className="flex items-center bg-black/20 p-0.5 rounded-lg">
            {LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => onLanguageChange(item.code)}
                className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors ${
                  language === item.code ? 'bg-white text-[#14532D]' : 'text-white/85 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#D4E2D9] border-t-[4px] border-t-[#1B6E3B] shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#ECFDF3] text-[#1B6E3B] flex items-center justify-center shrink-0">
                <Sprout className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#1B6E3B]">
                  /login/farmer
                </p>
                <h1 className="font-display text-xl font-bold text-[#18202A]">
                  {t.farmerLoginCard}
                </h1>
              </div>
            </div>
            <ShieldCheck className="w-5 h-5 text-[#1B6E3B]" aria-hidden="true" />
          </div>

          {/* Sign In / New Farmer Registration Switcher */}
          <div
            className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EEF4F0] border border-[#D4E2D9]"
            role="tablist"
            aria-label="Farmer login or registration"
          >
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'signin'}
              onClick={() => {
                setAuthMode('signin');
                setError(null);
              }}
              className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors ${
                authMode === 'signin'
                  ? 'bg-white text-[#14532D] shadow-xs'
                  : 'text-[#4B5B4E] hover:text-[#18202A]'
              }`}
            >
              {t.signInBtn}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'register'}
              onClick={() => {
                setAuthMode('register');
                setError(null);
              }}
              className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 ${
                authMode === 'register'
                  ? 'bg-white text-[#14532D] shadow-xs'
                  : 'text-[#4B5B4E] hover:text-[#18202A]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.signUpBtn}</span>
            </button>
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

          {authMode === 'signin' ? (
            <div className="space-y-4">
              <p className="text-sm text-[#4B5B4E] leading-relaxed">
                Already registered? Sign in with your Google account to verify agricultural inputs and access your synced history from any device.
              </p>

              <button
                type="button"
                disabled={loading}
                onClick={() => void handleGoogleSignIn()}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#1B6E3B] hover:bg-[#155930] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{t.googleSignInBtn}</span>
              </button>

              <p className="text-center text-xs text-[#4B5B4E]">
                New farmer?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setError(null);
                  }}
                  className="font-bold text-[#1B6E3B] underline"
                >
                  Register here
                </button>
              </p>
            </div>
          ) : (
            <form onSubmit={(e) => void handleRegisterSubmit(e)} className="space-y-3.5">
              {googleUser ? (
                <div className="p-3 rounded-xl bg-[#F4F9F5] border border-[#D4E5D9] flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-bold text-[#18202A] truncate">{googleUser.email}</p>
                    <p className="text-[#4B5B4E]">Google account verified — complete profile below</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleSwitchAccount()}
                    className="text-xs font-bold text-[#1B6E3B] underline shrink-0"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <p className="text-xs text-[#4B5B4E] leading-relaxed">
                  Fill in your farm profile below, then connect your Google account to activate your Farmer portal immediately.
                </p>
              )}

              <div>
                <label htmlFor="f-name" className="block text-xs font-bold text-[#18202A] mb-1">
                  Full Name *
                </label>
                <input
                  id="f-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD7CF] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="f-mob" className="block text-xs font-bold text-[#18202A] mb-1">
                    Mobile Number
                  </label>
                  <input
                    id="f-mob"
                    type="tel"
                    maxLength={14}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="10-digit mobile"
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD7CF] font-mono text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="f-vil" className="block text-xs font-bold text-[#18202A] mb-1">
                    Village / Taluka
                  </label>
                  <input
                    id="f-vil"
                    type="text"
                    maxLength={100}
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder="Village name"
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#CBD7CF] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="f-state" className="block text-xs font-bold text-[#18202A] mb-1">
                    {t.reportState} *
                  </label>
                  <select
                    id="f-state"
                    value={stateVal}
                    onChange={(e) => {
                      const st = e.target.value;
                      setStateVal(st);
                      setDistrict(INDIA_STATES_DISTRICTS[st]?.[0] || '');
                    }}
                    className="w-full min-h-[44px] px-2.5 rounded-xl border border-[#CBD7CF] text-xs bg-white"
                  >
                    {states.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="f-dist" className="block text-xs font-bold text-[#18202A] mb-1">
                    {t.reportDistrict} *
                  </label>
                  <select
                    id="f-dist"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full min-h-[44px] px-2.5 rounded-xl border border-[#CBD7CF] text-xs bg-white"
                  >
                    {(INDIA_STATES_DISTRICTS[stateVal] || []).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] rounded-xl bg-[#1B6E3B] hover:bg-[#155930] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>
                  {googleUser
                    ? t.createAccountBtn
                    : 'Register with Google'}
                </span>
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
