import { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldBan,
  UserPlus,
} from 'lucide-react';
import { INDIA_STATES_DISTRICTS } from '../../data/seedData';
import {
  completeManufacturerOnboarding,
  logoutFirebase,
  resolvePortalLogin,
  signInWithGooglePopup,
} from '../../lib/auth';
import type { AuthSession, Language, Seller } from '../../types';
import type { TranslationDictionary } from '../../lib/i18n';

interface ManufacturerLoginProps {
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

export function ManufacturerLogin({
  language,
  onLanguageChange,
  onSuccess,
  onBack,
  t,
}: ManufacturerLoginProps) {
  const states = Object.keys(INDIA_STATES_DISTRICTS);
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [viewState, setViewState] = useState<'signin' | 'onboarding' | 'pending' | 'blocked'>('signin');
  const [sellerRecord, setSellerRecord] = useState<Seller | null>(null);

  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [stateVal, setStateVal] = useState(states[0] || 'Maharashtra');
  const [district, setDistrict] = useState(INDIA_STATES_DISTRICTS[states[0]]?.[0] || 'Pune');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkUserStatus = async (user: User) => {
    const result = await resolvePortalLogin(user, 'manufacturer');
    if (result.status === 'authenticated') {
      onSuccess(result.session);
    } else if (result.status === 'needs_onboarding') {
      setGoogleUser(result.user);
      setOwnerName((prev) => prev || result.user.displayName || '');
      setViewState('onboarding');
    } else if (result.status === 'pending_approval') {
      setGoogleUser(result.user);
      setSellerRecord(result.seller);
      setViewState('pending');
    } else if (result.status === 'seller_blocked') {
      setGoogleUser(result.user);
      setSellerRecord(result.seller);
      setViewState('blocked');
    } else if (result.status === 'denied') {
      setError(result.error);
      setViewState('signin');
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      const user = await signInWithGooglePopup();
      await checkUserStatus(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshStatus = async () => {
    if (!googleUser) return;
    setError(null);
    setLoading(true);
    try {
      await checkUserStatus(googleUser);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not refresh status.');
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchAccount = async () => {
    await logoutFirebase();
    setGoogleUser(null);
    setSellerRecord(null);
    setViewState('signin');
    setError(null);
  };

  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanBiz = businessName.trim();
    const cleanOwner = ownerName.trim();
    const cleanGst = gstNumber.trim().toUpperCase();
    const cleanLic = licenseNumber.trim().toUpperCase();
    const cleanPhone = phone.trim();
    const cleanAddress = address.trim();

    if (cleanBiz.length < 2 || cleanOwner.length < 2) {
      setError('Business name and owner name are required.');
      return;
    }
    if (!/^[0-9A-Z]{15}$/.test(cleanGst)) {
      setError('GSTIN must be exactly 15 alphanumeric characters.');
      return;
    }
    if (cleanLic.length < 4) {
      setError('Please enter a valid seed/pesticide license number.');
      return;
    }
    if (cleanPhone.length < 6 || cleanAddress.length < 3) {
      setError('Please enter a valid contact phone and business address.');
      return;
    }

    setLoading(true);
    try {
      let activeUser = googleUser;
      if (!activeUser) {
        activeUser = await signInWithGooglePopup();
        setGoogleUser(activeUser);
        const existing = await resolvePortalLogin(activeUser, 'manufacturer');
        if (existing.status === 'authenticated') {
          onSuccess(existing.session);
          return;
        }
        if (existing.status === 'pending_approval') {
          setSellerRecord(existing.seller);
          setViewState('pending');
          return;
        }
        if (existing.status === 'seller_blocked') {
          setSellerRecord(existing.seller);
          setViewState('blocked');
          return;
        }
        if (existing.status === 'denied') {
          setGoogleUser(null);
          setError(existing.error);
          return;
        }
      }

      const seller = await completeManufacturerOnboarding(activeUser, {
        businessName: cleanBiz,
        ownerName: cleanOwner,
        gstNumber: cleanGst,
        licenseNumber: cleanLic,
        phone: cleanPhone,
        address: cleanAddress,
        state: stateVal,
        district,
      });
      setSellerRecord(seller);
      setViewState('pending');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#18202A] flex flex-col">
      <header className="bg-[#292524] text-white border-b border-[#B45309]">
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
                  language === item.code ? 'bg-[#D9822B] text-white' : 'text-white/80 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-lg bg-white rounded-2xl border border-[#EADFD2] border-t-[4px] border-t-[#D9822B] shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#FFF8EB] text-[#B45309] flex items-center justify-center shrink-0">
              <Building2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                /login/manufacturer
              </p>
              <h1 className="font-display text-xl font-bold text-[#18202A]">
                {t.manufacturerLoginCard}
              </h1>
            </div>
          </div>

          {(viewState === 'signin' || viewState === 'onboarding') && (
            <div
              className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#FAF4EB] border border-[#EADFD2]"
              role="tablist"
              aria-label="Manufacturer login or registration"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewState === 'signin'}
                onClick={() => {
                  setViewState('signin');
                  setError(null);
                }}
                className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors ${
                  viewState === 'signin'
                    ? 'bg-white text-[#92400E] shadow-xs'
                    : 'text-[#6B5E50] hover:text-[#18202A]'
                }`}
              >
                {t.signInBtn}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewState === 'onboarding'}
                onClick={() => {
                  setViewState('onboarding');
                  setError(null);
                }}
                className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 ${
                  viewState === 'onboarding'
                    ? 'bg-white text-[#92400E] shadow-xs'
                    : 'text-[#6B5E50] hover:text-[#18202A]'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.sellerRegisterTab}</span>
              </button>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs font-semibold flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {viewState === 'signin' && (
            <div className="space-y-4">
              <p className="text-sm text-[#5A5044] leading-relaxed">
                Already registered? Sign in with your approved Google business account to manage batches, dual-QR sheets, and recalls.
              </p>
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleGoogleSignIn()}
                className="w-full min-h-[48px] px-4 rounded-xl bg-[#B45309] hover:bg-[#92400E] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Building2 className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{t.googleSignInBtn}</span>
              </button>

              <p className="text-center text-xs text-[#5A5044]">
                New agro-input manufacturer or seller?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setViewState('onboarding');
                    setError(null);
                  }}
                  className="font-bold text-[#B45309] underline"
                >
                  Register your business
                </button>
              </p>
            </div>
          )}

          {viewState === 'pending' && sellerRecord && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Awaiting Department of Agriculture Approval</span>
                </div>
                <p className="text-xs leading-relaxed">
                  {t.registrationPendingMsg}
                </p>
                <p className="text-xs font-mono pt-1">
                  {sellerRecord.businessName} · License: {sellerRecord.licenseNumber}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleRefreshStatus()}
                  className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>Check Approval Status</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleSwitchAccount()}
                  className="min-h-[44px] px-4 rounded-xl border border-[#DFD4C7] text-xs font-semibold text-[#5A5044]"
                >
                  Use Another Account
                </button>
              </div>
            </div>
          )}

          {viewState === 'blocked' && sellerRecord && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <ShieldBan className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Manufacturer Account Blocked</span>
                </div>
                <p className="text-xs leading-relaxed">
                  {t.sellerStatusBlockedBanner} ({sellerRecord.businessName})
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleSwitchAccount()}
                className="w-full min-h-[44px] px-4 rounded-xl border border-[#DFD4C7] text-xs font-semibold text-[#5A5044]"
              >
                Sign Out
              </button>
            </div>
          )}

          {viewState === 'onboarding' && (
            <form onSubmit={(e) => void handleOnboardingSubmit(e)} className="space-y-3">
              {googleUser ? (
                <div className="p-3 rounded-xl bg-[#FFFBF4] border border-[#F3DFC1] flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-bold text-[#18202A] truncate">{googleUser.email}</p>
                    <p className="text-[#6B5E50]">Submit company license details for Govt verification</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleSwitchAccount()}
                    className="text-xs font-bold text-[#B45309] underline shrink-0"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <p className="text-xs text-[#5A5044] leading-relaxed">
                  Enter your company license and GST details below, then verify with your Google business account to submit for Department of Agriculture approval.
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="m-biz" className="block text-xs font-bold text-[#18202A] mb-1">
                    {t.businessName} *
                  </label>
                  <input
                    id="m-biz"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Company name"
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFD4C7] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m-own" className="block text-xs font-bold text-[#18202A] mb-1">
                    {t.ownerName} *
                  </label>
                  <input
                    id="m-own"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Director / Owner name"
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFD4C7] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m-phone" className="block text-xs font-bold text-[#18202A] mb-1">
                    {t.phone} *
                  </label>
                  <input
                    id="m-phone"
                    type="tel"
                    required
                    maxLength={24}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Contact mobile"
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFD4C7] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m-gst" className="block text-xs font-bold text-[#18202A] mb-1">
                    15-Char {t.gstNumber} *
                  </label>
                  <input
                    id="m-gst"
                    type="text"
                    required
                    minLength={15}
                    maxLength={15}
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                    placeholder="15-character GSTIN"
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFD4C7] font-mono text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="m-lic" className="block text-xs font-bold text-[#18202A] mb-1">
                    {t.licenseNumber} *
                  </label>
                  <input
                    id="m-lic"
                    type="text"
                    required
                    minLength={4}
                    maxLength={60}
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value.toUpperCase())}
                    placeholder="Seed / Pesticide license no."
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFD4C7] font-mono text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="m-state" className="block text-xs font-bold text-[#18202A] mb-1">
                      {t.reportState}
                    </label>
                    <select
                      id="m-state"
                      value={stateVal}
                      onChange={(e) => {
                        const st = e.target.value;
                        setStateVal(st);
                        setDistrict(INDIA_STATES_DISTRICTS[st]?.[0] || '');
                      }}
                      className="w-full min-h-[42px] px-2 rounded-xl border border-[#DFD4C7] text-xs bg-white"
                    >
                      {states.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="m-dist" className="block text-xs font-bold text-[#18202A] mb-1">
                      {t.reportDistrict}
                    </label>
                    <select
                      id="m-dist"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full min-h-[42px] px-2 rounded-xl border border-[#DFD4C7] text-xs bg-white"
                    >
                      {(INDIA_STATES_DISTRICTS[stateVal] || []).map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="m-addr" className="block text-xs font-bold text-[#18202A] mb-1">
                  {t.address} *
                </label>
                <input
                  id="m-addr"
                  type="text"
                  required
                  minLength={3}
                  maxLength={250}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Registered manufacturing / warehouse address"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#DFD4C7] text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] rounded-xl bg-[#B45309] hover:bg-[#92400E] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>
                  {googleUser
                    ? t.submitRegistration
                    : 'Register Business with Google'}
                </span>
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
