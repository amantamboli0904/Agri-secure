import { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Columns3,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageCheck,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Users,
  X,
} from 'lucide-react';
import type { AuthRole, AuthSession, Language } from '../types';
import type { TranslationDictionary } from '../lib/i18n';

export type FarmerRoute =
  | '/farmer/verify'
  | '/farmer/advice'
  | '/farmer/diseases'
  | '/farmer/history';
export type ManufacturerRoute = '/manufacturer/products' | '/manufacturer/reports' | '/manufacturer/analytics';
export type GovernmentRoute =
  | '/government/dashboard'
  | '/government/pipeline'
  | '/government/sellers'
  | '/government/products'
  | '/government/reports';

interface RoleShellProps {
  session: AuthSession;
  currentPath: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  accessDeniedNotice?: string | null;
  onDismissAccessDenied?: () => void;
  t: TranslationDictionary;
  children: React.ReactNode;
}

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिं' },
  { code: 'mr', label: 'मर' },
];

interface RoleTheme {
  sidebarBg: string;
  sidebarBorder: string;
  activeBg: string;
  activeIcon: string;
  brandIconBg: string;
  canvasBg: string;
  badgeBg: string;
  badgeText: string;
  roleLabel: string;
  RoleIcon: typeof Sprout;
}

export function RoleShell({
  session,
  currentPath,
  onNavigate,
  onLogout,
  language,
  onLanguageChange,
  accessDeniedNotice,
  onDismissAccessDenied,
  t,
  children,
}: RoleShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const themes: Record<AuthRole, RoleTheme> = {
    farmer: {
      sidebarBg: 'bg-[#143322]',
      sidebarBorder: 'border-[#0F2619]',
      activeBg: 'bg-[#1B6E3B] text-white font-semibold',
      activeIcon: 'text-[#86EFAC]',
      brandIconBg: 'bg-[#1B6E3B]',
      canvasBg: 'bg-[#F4F8F5]',
      badgeBg: 'bg-[#ECFDF3] border-[#BBF7D0]',
      badgeText: 'text-[#15803D]',
      roleLabel: t.roleFarmer,
      RoleIcon: Sprout,
    },
    manufacturer: {
      sidebarBg: 'bg-[#292524]',
      sidebarBorder: 'border-[#1C1917]',
      activeBg: 'bg-[#B45309] text-white font-semibold',
      activeIcon: 'text-[#FDE68A]',
      brandIconBg: 'bg-[#B45309]',
      canvasBg: 'bg-[#FAF8F5]',
      badgeBg: 'bg-[#FFF8EB] border-[#FDE68A]',
      badgeText: 'text-[#B45309]',
      roleLabel: t.roleSeller,
      RoleIcon: Building2,
    },
    government: {
      sidebarBg: 'bg-[#0F172A]',
      sidebarBorder: 'border-[#020617]',
      activeBg: 'bg-[#1E293B] text-white font-semibold border-l-2 border-[#38BDF8]',
      activeIcon: 'text-[#38BDF8]',
      brandIconBg: 'bg-[#1E293B]',
      canvasBg: 'bg-[#F5F7FA]',
      badgeBg: 'bg-[#EEF2F7] border-[#CBD5E1]',
      badgeText: 'text-[#1E293B]',
      roleLabel: t.roleAdmin,
      RoleIcon: Landmark,
    },
  };

  const theme = themes[session.role];
  const RoleIcon = theme.RoleIcon;

  // Strictly isolated menu items per role — ZERO cross-role links!
  const navItems =
    session.role === 'farmer'
      ? [
          { path: '/farmer/verify', label: t.navVerify, icon: QrCode },
          { path: '/farmer/advice', label: t.navAdvice, icon: Sprout },
          { path: '/farmer/diseases', label: t.navDiseases, icon: BookOpen },
          { path: '/farmer/history', label: t.navHistory, icon: Clock },
        ]
      : session.role === 'manufacturer'
        ? [
            { path: '/manufacturer/products', label: t.sellerProductsTab, icon: PackageCheck },
            { path: '/manufacturer/analytics', label: t.tabAnalyticsRecall, icon: BarChart3 },
            { path: '/manufacturer/reports', label: t.tabReports, icon: ShieldAlert },
          ]
        : [
            { path: '/government/dashboard', label: t.tabOverview, icon: LayoutDashboard },
            { path: '/government/pipeline', label: t.tabPipeline, icon: Columns3 },
            { path: '/government/sellers', label: t.tabSellers, icon: Users },
            { path: '/government/products', label: t.tabProducts, icon: Building2 },
            { path: '/government/reports', label: t.tabReports, icon: ShieldAlert },
          ];

  const renderSidebar = (isMobileDrawer = false) => (
    <div className={`flex flex-col h-full ${theme.sidebarBg} text-white/90`}>
      <div className="h-14 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-8 h-8 rounded-lg ${theme.brandIconBg} flex items-center justify-center shrink-0`}>
            <ShieldCheck className="w-4.5 h-4.5 text-white" aria-hidden="true" />
          </div>
          {(!sidebarCollapsed || isMobileDrawer) && (
            <div className="min-w-0">
              <span className="font-display text-sm font-bold text-white block truncate">
                {t.appName}
              </span>
              <span className="text-[10px] text-white/65 block truncate">{theme.roleLabel}</span>
            </div>
          )}
        </div>

        {isMobileDrawer && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label={t.close}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-white/75 hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2.5 space-y-1.5" aria-label={`${theme.roleLabel} menu`}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = currentPath === item.path;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => {
                onNavigate(item.path);
                setMobileMenuOpen(false);
              }}
              title={item.label}
              className={`w-full flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors ${
                active ? theme.activeBg : 'text-white/75 hover:bg-white/10 hover:text-white font-medium'
              }`}
            >
              <Icon
                className={`w-4.5 h-4.5 shrink-0 ${active ? theme.activeIcon : 'text-white/65'}`}
                aria-hidden="true"
              />
              {(!sidebarCollapsed || isMobileDrawer) && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-2.5 border-t border-white/10 space-y-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onLogout();
          }}
          title={t.logoutBtn}
          className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[42px] rounded-lg text-xs font-semibold text-white/80 hover:bg-red-500/20 hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          {(!sidebarCollapsed || isMobileDrawer) && <span className="truncate">{t.logoutBtn}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen ${theme.canvasBg} text-[#18202A] flex`}>
      <aside
        className={`no-print hidden lg:block relative shrink-0 transition-all duration-200 border-r ${theme.sidebarBorder} ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[236px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebar(false)}</div>

        <button
          type="button"
          onClick={() => setSidebarCollapsed((c) => !c)}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute top-11 -right-3 z-30 w-6 h-6 rounded-full bg-white border border-[#D4DAE3] shadow-xs flex items-center justify-center text-[#4B5563] hover:text-[#18202A]"
        >
          {sidebarCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
      </aside>

      {mobileMenuOpen && (
        <div className="no-print lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 w-72 max-w-[82vw] h-full shadow-2xl">{renderSidebar(true)}</div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Role Top Header */}
        <header className="no-print sticky top-0 z-30 h-14 bg-white border-b border-[#E3E7EE]">
          <div className="h-full px-2.5 sm:px-6 flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#374151] hover:bg-[#F3F4F6] shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className={`inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-1 rounded-lg border text-xs font-bold ${theme.badgeBg} ${theme.badgeText} min-w-0 max-w-full`}>
                <RoleIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{session.name}</span>
                <span className="hidden sm:inline font-normal opacity-80 shrink-0">· {theme.roleLabel}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div
                className="flex items-center bg-[#F3F5F8] p-0.5 rounded-lg border border-[#DCE1E8]"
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
                      className={`px-1.5 sm:px-2 py-1 min-h-[32px] text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        active ? 'bg-[#222A32] text-white' : 'text-[#4B5563] hover:text-[#18202A]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onLogout}
                aria-label={t.logoutBtn}
                title={t.logoutBtn}
                className="inline-flex items-center justify-center gap-1.5 min-h-[34px] px-2 sm:px-3 py-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#B42318] text-xs font-bold transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{t.logoutBtn}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Access Denied Banner if user attempted to visit another role's URL */}
        {accessDeniedNotice && (
          <div className="no-print max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4">
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs sm:text-sm font-semibold flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{accessDeniedNotice}</span>
              </div>
              {onDismissAccessDenied && (
                <button
                  type="button"
                  onClick={onDismissAccessDenied}
                  className="text-xs font-bold underline shrink-0"
                >
                  {t.close}
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
