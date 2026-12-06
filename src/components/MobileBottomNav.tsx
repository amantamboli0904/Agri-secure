import { BookOpen, Clock, QrCode, Sprout } from 'lucide-react';
import type { FarmerTab } from './TopBar';
import type { TranslationDictionary } from '../lib/i18n';

interface MobileBottomNavProps {
  activeTab: FarmerTab;
  onTabChange: (tab: FarmerTab) => void;
  t: TranslationDictionary;
}

export function MobileBottomNav({ activeTab, onTabChange, t }: MobileBottomNavProps) {
  const items: { id: FarmerTab; label: string; icon: typeof QrCode }[] = [
    { id: 'verify', label: t.navVerify, icon: QrCode },
    { id: 'advice', label: t.navAdvice, icon: Sprout },
    { id: 'diseases', label: t.navDiseases, icon: BookOpen },
    { id: 'history', label: t.navHistory, icon: Clock },
  ];

  return (
    <nav
      className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 pb-safe bg-white/95 backdrop-blur-md border-t border-[#E3E7EE]"
      aria-label="Farmer mobile navigation"
    >
      <div className="grid grid-cols-4 h-full max-w-xl mx-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`flex flex-col items-center justify-center min-h-[44px] px-1 transition-colors ${
                active ? 'text-[#1B6E3B]' : 'text-[#5A6577] hover:text-[#18202A]'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" strokeWidth={active ? 2.4 : 1.9} aria-hidden="true" />
              <span className="text-[11px] font-semibold leading-tight mt-1 truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
