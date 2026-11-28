import React from 'react';
import { Calculator, FolderHeart, Home, Library, Menu, Shuffle } from 'lucide-react';

export type AppTab =
  | 'inicio'
  | 'receitas'
  | 'minhas-pecas'
  | 'ferramentas'
  | 'aprenda'
  | 'negocio'
  | 'assistente'
  | 'conta'
  | 'extras';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenSurprise: () => void;
  isSidebarOpen: boolean;
  onOpenSidebar: () => void;
}

const BOTTOM_NAV_ITEMS: { id: Extract<AppTab, 'inicio' | 'receitas' | 'minhas-pecas' | 'ferramentas'>; label: string }[] = [
  { id: 'inicio', label: 'Início' },
  { id: 'receitas', label: 'Receitas' },
  { id: 'minhas-pecas', label: 'Minhas peças' },
  { id: 'ferramentas', label: 'Ferramentas' },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  onOpenSurprise,
  isSidebarOpen,
  onOpenSidebar,
}) => {
  return (
    <>
      <header className="lg:hidden sticky top-0 z-30 bg-[#FAFAF8]/95 backdrop-blur-md border-b border-[#E5E2DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[52px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onOpenSidebar}
              aria-label="Abrir menu lateral"
              aria-expanded={isSidebarOpen}
              aria-controls="mobile-sidebar-drawer"
              className="min-h-[44px] min-w-[44px] -ml-2 inline-flex items-center justify-center rounded-xl text-[#1F2421] hover:bg-[#EFECE6] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E4A]"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('inicio')}
              className="font-display text-xl font-bold tracking-tight text-[#1B5E4A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B5E4A] cursor-pointer"
            >
              Crochela
            </button>
          </div>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenSurprise}
              className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#1B5E4A] text-white text-sm font-semibold hover:bg-[#144838] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E4A]"
            >
              <Shuffle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Receita surpresa</span>
            </button>
          </div>
        </div>
      </header>

      {/* Menu inferior fixo com 4 abas: Início, Receitas, Minhas peças, Ferramentas (64px + 52px top = 116px <= 15%) */}
      <nav
        aria-label="Menu inferior"
        data-testid="mobile-bottom-nav"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-[#E5E2DC] grid grid-cols-4 items-center px-1"
      >
        {BOTTOM_NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          const Icon =
            item.id === 'inicio'
              ? Home
              : item.id === 'receitas'
                ? Library
                : item.id === 'minhas-pecas'
                  ? FolderHeart
                  : Calculator;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-lg transition-colors cursor-pointer ${
                isActive ? 'text-[#1B5E4A] font-semibold' : 'text-[#575D59]'
              }`}
            >
              <Icon
                className="w-5 h-5"
                strokeWidth={isActive ? 2.4 : 1.9}
                aria-hidden="true"
              />
              <span className="text-[11px] leading-none whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
