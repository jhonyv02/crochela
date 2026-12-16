import { tr } from '../i18n';
import React from 'react';
import { Calculator, FolderHeart, Library, Menu, Shuffle, UserRound } from 'lucide-react';

export type AppTab =
  | 'inicio'
  | 'receitas'
  | 'minhas-pecas'
  | 'ferramentas'
  | 'aprenda'
  | 'negocio'
  | 'assistente'
  | 'conta'
  | 'extras'
  | 'jornada';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenSurprise: () => void;
  isSidebarOpen: boolean;
  onOpenSidebar: () => void;
}

const BOTTOM_NAV_ITEMS: { id: Extract<AppTab, 'receitas' | 'minhas-pecas' | 'ferramentas' | 'conta'>; label: string }[] = [
  { id: 'receitas', label: tr("Receitas", "Patrones") },
  { id: 'ferramentas', label: tr("Ferramentas", "Herramientas") },
  { id: 'minhas-pecas', label: tr("Minhas peças", "Mis piezas") },
  { id: 'conta', label: 'Perfil' },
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
      <header className="lg:hidden sticky top-0 z-30 bg-[#FFF9F3]/95 backdrop-blur-md border-b border-[#EBDDE2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[52px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onOpenSidebar}
              aria-label={tr("Abrir menu lateral", "Abrir menú lateral")}
              aria-expanded={isSidebarOpen}
              aria-controls="mobile-sidebar-drawer"
              className="min-h-[44px] min-w-[44px] -ml-2 inline-flex items-center justify-center rounded-xl text-[#352A30] hover:bg-[#EBDDE2] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AD526F]"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('receitas')}
              className="font-display text-xl font-bold tracking-tight text-[#78374F] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#AD526F] cursor-pointer"
            >
              Crochela
            </button>
          </div>

          <div className={`flex items-center shrink-0 ${activeTab === 'receitas' ? 'hidden' : ''}`}>
            <button
              type="button"
              onClick={onOpenSurprise}
              className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#AD526F] text-white text-sm font-semibold hover:bg-[#78374F] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AD526F]"
            >
              <Shuffle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tr("Receita surpresa", "Patrón sorpresa")}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Menu inferior fixo com 4 abas: Início, Receitas, Minhas peças, Ferramentas (64px + 52px top = 116px <= 15%) */}
      <nav
        aria-label={tr("Menu inferior", "Menú inferior")}
        data-testid="mobile-bottom-nav"
        className="crochela-bottom-nav lg:hidden fixed left-3 right-3 z-40 h-[68px] bg-white/95 backdrop-blur-md border border-[#EBDDE2] rounded-3xl shadow-lg grid grid-cols-4 items-center px-1.5"
      >
        {BOTTOM_NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          const Icon =
            item.id === 'receitas'
              ? Library
              : item.id === 'minhas-pecas'
                ? FolderHeart
                : item.id === 'conta'
                  ? UserRound
                  : Calculator;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-lg transition-colors cursor-pointer ${
                isActive ? 'bg-[#F7E4E9] text-[#78374F] font-semibold' : 'text-[#786B72]'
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
