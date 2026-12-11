import React from 'react';
import {
  CalendarDays,
  CalendarRange,
  Cloud,
  Globe,
  Loader2,
  Package,
  SlidersHorizontal,
  Star,
  UserCircle2,
} from 'lucide-react';
import type { TabId } from '../types';
import { isSafeHttpUrl } from '../utils/pricing';
import { PWAInstallButton } from './PWAInstallButton';

export interface AuthUserSummary {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

interface HeaderProps {
  activeTab: TabId;
  savedCount: number;
  authUser: AuthUserSummary | null;
  cloudSyncing: boolean;
  onSelectTab: (tab: TabId) => void;
  onOpenFavorites: () => void;
  onOpenAccount: () => void;
}

const NAV_ITEMS: Array<{ id: TabId; label: string; shortLabel: string; icon: React.ReactNode }> = [
  { id: 'config', label: 'Nuevo Menú', shortLabel: 'Config', icon: <SlidersHorizontal className="w-5 h-5" /> },
  { id: 'menu', label: 'Mi Semana', shortLabel: 'Semana', icon: <CalendarDays className="w-5 h-5" /> },
  { id: 'month', label: 'Mes', shortLabel: 'Mes', icon: <CalendarRange className="w-5 h-5" /> },
  { id: 'discover', label: 'Buscar IA', shortLabel: 'IA', icon: <Globe className="w-5 h-5" /> },
  { id: 'pantry', label: 'Despensa', shortLabel: 'Despensa', icon: <Package className="w-5 h-5" /> },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  savedCount,
  authUser,
  cloudSyncing,
  onSelectTab,
  onOpenFavorites,
  onOpenAccount,
}) => {
  const firstName = authUser?.displayName?.split(' ')[0] || authUser?.email?.split('@')[0] || 'Cuenta';

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-2xl border-b border-zinc-900/[0.07]">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('menu')}
            className="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-[#062E20] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6B49] rounded-lg"
          >
            <svg width="32" height="32" viewBox="0 0 64 64" fill="none" className="shrink-0" aria-hidden="true">
              <rect width="64" height="64" rx="16" fill="#0A5339" />
              <path
                d="M20 29C15.5 28.5 13 24.5 14 20.5C15 16.5 19 14.5 22.5 16C24.5 11.5 29 9.5 32 9.5C35 9.5 39.5 11.5 41.5 16C45 14.5 49 16.5 50 20.5C51 24.5 48.5 28.5 44 29V34H20V29Z"
                fill="#FFFFFF"
              />
              <rect x="20" y="29" width="24" height="4.5" rx="2" fill="#F59E0B" />
              <path
                d="M17 42H47L43.5 54C43.1 55.2 42 56 40.7 56H23.3C22 56 20.9 55.2 20.5 54L17 42Z"
                fill="#10B981"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            </svg>
            <span>CestaLibre</span>
          </button>

          {/* Zone 2: Clean Typographic Single-line Navigation */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Navegación principal">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B6B49] after:content-[""] after:absolute after:left-0 after:right-0 after:-bottom-[15px] after:h-[2px] after:rounded-full after:bg-[#0B6B49] after:transition-transform after:duration-200 ${
                    active
                      ? 'text-[#074C34] after:scale-x-100'
                      : 'text-zinc-500 hover:text-zinc-900 after:scale-x-0 hover:after:scale-x-50'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Install App + Favoritas + Optional Account Sync */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={onOpenFavorites}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold whitespace-nowrap shrink-0 transition-all active:scale-[0.98]"
            >
              <Star className="w-3.5 h-3.5 text-amber-400" />
              <span>Favoritas</span>
              {savedCount > 0 && (
                <span className="font-mono tabular-nums text-amber-300">({savedCount})</span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label={authUser ? `Cuenta de ${firstName}` : 'Iniciar sesión opcional'}
              className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border transition-all ${
                authUser
                  ? 'bg-[#E6F4EE]/80 border-[#0B6B49]/25 text-[#074C34] hover:bg-[#E6F4EE]'
                  : 'bg-white border-zinc-200/90 text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              {authUser ? (
                <>
                  {authUser.photoURL && isSafeHttpUrl(authUser.photoURL) ? (
                    <img
                      src={authUser.photoURL}
                      alt={firstName}
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <Cloud className="w-3.5 h-3.5 text-[#0B6B49] shrink-0" />
                  )}
                  <span className="hidden sm:inline max-w-[84px] truncate">{firstName}</span>
                  {cloudSyncing && <Loader2 className="w-3 h-3 animate-spin text-[#0B6B49]" />}
                </>
              ) : (
                <>
                  <UserCircle2 className="w-4 h-4 text-zinc-500 shrink-0" />
                  <span className="hidden sm:inline">Entrar</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-2xl border-t border-zinc-900/[0.08] px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] grid grid-cols-5 items-center"
        aria-label="Navegación móvil"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center justify-center min-h-[48px] transition-colors ${
                active ? 'text-[#0B6B49]' : 'text-zinc-400'
              }`}
            >
              {active && (
                <span
                  className="absolute top-0 left-3 right-3 h-[2px] rounded-full bg-[#0B6B49]"
                  aria-hidden="true"
                />
              )}
              <span className="relative">{item.icon}</span>
              <span className="text-[11px] font-semibold mt-0.5 whitespace-nowrap">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
