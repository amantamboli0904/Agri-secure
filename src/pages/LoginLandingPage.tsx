import { ArrowRight, Building2, Landmark, Lock, ShieldAlert, Sprout } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import type { AuthRole, Language } from '../types';
import type { TranslationDictionary } from '../lib/i18n';

interface LoginLandingPageProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onNavigateLogin: (role: AuthRole) => void;
  noticeMessage?: string | null;
  onDismissNotice?: () => void;
  t: TranslationDictionary;
}

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'mr', label: 'मराठी' },
];

export function LoginLandingPage({
  language,
  onLanguageChange,
  onNavigateLogin,
  noticeMessage,
  onDismissNotice,
  t,
}: LoginLandingPageProps) {
  const cards: {
    role: AuthRole;
    title: string;
    desc: string;
    icon: typeof Sprout;
    topStripe: string;
    iconBg: string;
    btnClass: string;
    routeLabel: string;
  }[] = [
    {
      role: 'farmer',
      title: t.farmerLoginCard,
      desc: t.roleFarmerDesc,
      icon: Sprout,
      topStripe: 'border-t-[4px] border-t-[#1B6E3B]',
      iconBg: 'bg-[#ECFDF3] text-[#1B6E3B]',
      btnClass: 'bg-[#1B6E3B] group-hover:bg-[#155930] text-white',
      routeLabel: '/login/farmer',
    },
    {
      role: 'manufacturer',
      title: t.manufacturerLoginCard,
      desc: t.roleSellerDesc,
      icon: Building2,
      topStripe: 'border-t-[4px] border-t-[#D9822B]',
      iconBg: 'bg-[#FFF8EB] text-[#B45309]',
      btnClass: 'bg-[#B45309] group-hover:bg-[#92400E] text-white',
      routeLabel: '/login/manufacturer',
    },
    {
      role: 'government',
      title: t.governmentLoginCard,
      desc: t.roleAdminDesc,
      icon: Landmark,
      topStripe: 'border-t-[4px] border-t-[#1E293B]',
      iconBg: 'bg-[#EEF2F7] text-[#1E293B]',
      btnClass: 'bg-[#1E293B] group-hover:bg-[#0F172A] text-white',
      routeLabel: '/login/government',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#18202A] flex flex-col">
      {/* Header with Logo & Language Switcher ONLY */}
      <header className="bg-white border-b border-[#E3E7EE] sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 min-h-16 py-2 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <BrandLogo size="sm" />
            <div className="min-w-0">
              <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#18202A] block leading-tight whitespace-nowrap">
                {t.appName}
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium text-[#5A6577] block truncate">
                {t.tagline}
              </span>
            </div>
          </div>

          <div
            className="flex items-center bg-[#F3F5F8] p-0.5 sm:p-1 rounded-lg border border-[#DCE1E8] shrink-0"
            role="group"
            aria-label="Language switcher"
          >
            {LANGUAGES.map((item) => {
              const active = language === item.code;
              const shortLabel =
                item.code === 'en' ? 'EN' : item.code === 'hi' ? 'हिं' : 'मर';
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onLanguageChange(item.code)}
                  className={`px-2 sm:px-2.5 py-1 min-h-[34px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    active ? 'bg-[#222A32] text-white' : 'text-[#4B5563] hover:text-[#18202A]'
                  }`}
                >
                  <span className="sm:hidden">{shortLabel}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col justify-center space-y-8">
        {noticeMessage && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm font-semibold flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{noticeMessage}</span>
            </div>
            {onDismissNotice && (
              <button
                type="button"
                onClick={onDismissNotice}
                className="text-xs font-bold underline shrink-0"
              >
                {t.close}
              </button>
            )}
          </div>
        )}

        {/* Hero Heading */}
        <section className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B6E3B] uppercase tracking-wider">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Role-Isolated Authentication</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#18202A] leading-tight text-balance">
            {t.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#5A6577] leading-relaxed">
            {t.loginLandingSubtitle}
          </p>
        </section>

        {/* Three Role Login Cards */}
        <section
          aria-label="Role login portals"
          className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6"
        >
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.role}
                type="button"
                onClick={() => onNavigateLogin(card.role)}
                className={`group text-left bg-white rounded-2xl border border-[#E3E7EE] ${card.topStripe} p-6 sm:p-7 hover:shadow-lg transition-all flex flex-col justify-between min-h-[248px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B6E3B]`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.iconBg}`}
                    >
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#6B7280]">
                      {card.routeLabel}
                    </span>
                  </div>

                  <h2 className="font-display text-xl font-bold text-[#18202A]">
                    {card.title}
                  </h2>
                  <p className="mt-2 text-sm text-[#5A6577] leading-relaxed">{card.desc}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#EFF2F6]">
                  <span
                    className={`w-full min-h-[46px] px-4 rounded-xl font-semibold text-sm flex items-center justify-between transition-colors ${card.btnClass}`}
                  >
                    <span>{card.title}</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </button>
            );
          })}
        </section>
      </main>

      <footer className="py-4 px-4 text-center text-xs text-[#6B7280] border-t border-[#E3E7EE] bg-white">
        Agri Secure · Protected Dual-QR Agricultural Verification Platform
      </footer>
    </div>
  );
}
