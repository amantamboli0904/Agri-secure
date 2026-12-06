import { ShieldCheck } from 'lucide-react';
import type { Language, UserRole } from '../types';
import type { TranslationDictionary } from '../lib/i18n';

export type FarmerTab = 'verify' | 'advice' | 'diseases' | 'history';

interface TopBarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  role: UserRole;
  onSwitchRole: () => void;
  farmerTab: FarmerTab;
  onFarmerTabChange: (tab: FarmerTab) => void;
  t: TranslationDictionary;
}

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिं' },
  { code: 'mr', label: 'मर' },
];

export function TopBar({
  language,
  onLanguageChange,
  role,
  onSwitchRole,
  farmerTab,
  onFarmerTabChange,
  t,
}: TopBarProps) {
  const farmerLinks: { id: FarmerTab; label: string }[] = [
    { id: 'verify', label: t.navVerify },
    { id: 'advice', label: t.navAdvice },
    { id: 'diseases', label: t.navDiseases },
    { id: 'history', label: t.navHistory },
  ];

  return (
    <header className="no-print sticky top-0 z-40 h-14 bg-white/95 backdrop-blur-md border-b border-[#DCE2D7]">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={onSwitchRole}
          className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B6E3B] rounded-lg"
        >
          <ShieldCheck className="w-6 h-6 text-[#1B6E3B] shrink-0" aria-hidden="true" />
          <span className="font-display text-lg font-bold tracking-tight text-[#142319]">
            {t.appName}
          </span>
        </button>

        {/* Zone 2: Desktop Single-Line Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
          {role === 'farmer' &&
            farmerLinks.map((link) => {
              const active = farmerTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onFarmerTabChange(link.id)}
                  className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    active
                      ? 'text-[#1B6E3B] border-[#1B6E3B] font-semibold'
                      : 'text-[#4B5B4E] border-transparent hover:text-[#142319]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          {role === 'seller' && (
            <span className="text-sm font-semibold text-[#1B6E3B] whitespace-nowrap shrink-0">
              {t.navSeller}
            </span>
          )}
          {role === 'admin' && (
            <span className="text-sm font-semibold text-[#1B6E3B] whitespace-nowrap shrink-0">
              {t.navAdmin}
            </span>
          )}
        </nav>

        {/* Zone 3: Always-visible Language Switcher + Role Switch */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div
            className="flex items-center bg-[#EEF2EB] p-0.5 rounded-lg border border-[#DCE2D7]"
            role="group"
            aria-label="Language switcher"
          >
            {LANGUAGES.map((item) => {
              const active = language === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onLanguageChange(item.code)}
                  className={`px-2.5 py-1.5 min-h-[34px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1B6E3B] text-white shadow-xs'
                      : 'text-[#394A3D] hover:text-[#142319]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {role !== 'landing' && (
            <button
              type="button"
              onClick={onSwitchRole}
              className="px-3 py-2 min-h-[38px] text-xs font-semibold text-[#142319] bg-[#F1F5EE] hover:bg-[#E4ECE0] border border-[#CFD8C9] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {t.switchRole}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
