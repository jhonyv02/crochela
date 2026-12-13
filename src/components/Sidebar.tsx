import { tr } from '../i18n';
import React, { useEffect } from 'react';
import {
  BookOpen,
  Gift,
  Calculator,
  FolderHeart,
  Home,
  Library,
  Ruler,
  ShoppingBag,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Store,
  Tag,
  UserCheck,
  X,
} from 'lucide-react';
import type { AppTab } from './Header';
import type { ToolsSubTab } from './ToolsView';

interface SidebarProps {
  activeTab: AppTab;
  activeToolsSubTab: ToolsSubTab;
  hasSelectedRecipe: boolean;
  totalRecipesCount: number;
  myProjectsCount: number;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectTab: (tab: AppTab) => void;
  onSelectTool: (subTab: ToolsSubTab) => void;
  onOpenSurprise: () => void;
  onOpenSalesPage: () => void;
}

const MAIN_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'inicio', label: tr("Início", "Inicio") },
  { id: 'receitas', label: tr("Receitas", "Patrones") },
  { id: 'jornada', label: tr("Minha jornada e conquistas", "Mi camino y logros") },
  { id: 'minhas-pecas', label: tr("Minhas peças", "Mis piezas") },
  { id: 'aprenda', label: tr("Aprenda Crochê", "Aprende crochet") },
  { id: 'ferramentas', label: tr("Ferramentas", "Herramientas") },
  { id: 'assistente', label: tr("Assistente IA", "Asistente IA") },
  { id: 'negocio', label: tr("Meu Negócio", "Mi negocio") },
  { id: 'extras', label: tr("Meus Extras", "Mis extras") },
  { id: 'conta', label: tr("Minha Conta e Backup", "Mi cuenta y copia de seguridad") },
];

const TOOL_SHORTCUTS: { id: ToolsSubTab; label: string }[] = [
  { id: 'contador', label: tr("Contador de carreiras", "Contador de vueltas") },
  { id: 'preco', label: tr("Calculadora de preço", "Calculadora de precios") },
  { id: 'materiais', label: tr("Calculadora de fios", "Calculadora de hilos") },
];

function getPrimaryIcon(id: AppTab) {
  switch (id) {
    case 'jornada':
      return Gift;
    case 'inicio':
      return Home;
    case 'receitas':
      return Library;
    case 'minhas-pecas':
      return FolderHeart;
    case 'aprenda':
      return BookOpen;
    case 'ferramentas':
      return Calculator;
    case 'assistente':
      return Sparkles;
    case 'negocio':
      return Store;
    case 'extras':
      return ShoppingBag;
    case 'conta':
      return UserCheck;
  }
}

function getToolIcon(id: ToolsSubTab) {
  switch (id) {
    case 'contador':
      return SlidersHorizontal;
    case 'preco':
      return Tag;
    case 'materiais':
      return Ruler;
  }
}

interface SidebarContentProps {
  activeTab: AppTab;
  activeToolsSubTab: ToolsSubTab;
  hasSelectedRecipe: boolean;
  totalRecipesCount: number;
  myProjectsCount: number;
  showCloseButton: boolean;
  onClose: () => void;
  onSelectTab: (tab: AppTab) => void;
  onSelectTool: (subTab: ToolsSubTab) => void;
  onOpenSurprise: () => void;
  onOpenSalesPage: () => void;
}

const SidebarContent: React.FC<SidebarContentProps> = ({
  activeTab,
  activeToolsSubTab,
  hasSelectedRecipe,
  totalRecipesCount,
  myProjectsCount,
  showCloseButton,
  onClose,
  onSelectTab,
  onSelectTool,
  onOpenSurprise,
  onOpenSalesPage,
}) => {
  return (
    <div className="flex flex-col h-full bg-white text-[#35332D]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#EDE6D9] shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectTab('receitas');
            onClose();
          }}
          className="font-display text-2xl font-bold tracking-tight text-[#48634E] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#48634E]"
        >
          Crochela
        </button>

        {showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            aria-label={tr("Fechar menu lateral", "Cerrar menú lateral")}
            className="min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center rounded-xl text-[#615B51] hover:text-[#35332D] hover:bg-[#F5F3EE] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#48634E]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav aria-label={tr("Menu lateral", "Menú lateral")} className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-1">
          <p className="px-3 pb-1 text-xs font-semibold text-[#615B51]">{tr("Navegação", "Navegación")}</p>
          {MAIN_ITEMS.map((item) => {
            const Icon = getPrimaryIcon(item.id);
            const isActive = !hasSelectedRecipe && activeTab === item.id;
            const countLabel =
              item.id === 'receitas'
                ? totalRecipesCount
                : item.id === 'minhas-pecas' && myProjectsCount > 0
                  ? myProjectsCount
                  : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onClose();
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#48634E] ${
                  isActive
                    ? 'bg-[#E7EEDF] text-[#48634E] font-semibold'
                    : 'text-[#514E45] font-medium hover:bg-[#F5F3EE] hover:text-[#35332D]'
                }`}
              >
                <span className="inline-flex items-center gap-3 min-w-0">
                  <Icon
                    className="w-4 h-4 shrink-0"
                    strokeWidth={isActive ? 2.3 : 1.9}
                    aria-hidden="true"
                  />
                  <span className="truncate whitespace-nowrap">{item.label}</span>
                </span>
                {countLabel !== null && (
                  <span
                    className={`text-xs tabular-nums shrink-0 ${
                      isActive ? 'text-[#48634E]' : 'text-[#615B51]'
                    }`}
                  >
                    {countLabel}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="space-y-1 pt-4 border-t border-[#EDE6D9]">
          <p className="px-3 pb-1 text-xs font-semibold text-[#615B51]">{tr("Ferramentas rápidas", "Herramientas rápidas")}</p>
          {TOOL_SHORTCUTS.map((tool) => {
            const Icon = getToolIcon(tool.id);
            const isActive =
              !hasSelectedRecipe &&
              activeTab === 'ferramentas' &&
              activeToolsSubTab === tool.id;

            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  onSelectTool(tool.id);
                  onClose();
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full min-h-[44px] px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#48634E] ${
                  isActive
                    ? 'bg-[#E7EEDF] text-[#48634E] font-semibold'
                    : 'text-[#514E45] font-medium hover:bg-[#F5F3EE] hover:text-[#35332D]'
                }`}
              >
                <Icon
                  className="w-4 h-4 shrink-0"
                  strokeWidth={isActive ? 2.3 : 1.9}
                  aria-hidden="true"
                />
                <span className="truncate whitespace-nowrap">{tool.label}</span>
              </button>
            );
          })}

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onOpenSalesPage();
              onClose();
            }}
            className="w-full min-h-[44px] px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm font-medium text-[#514E45] hover:bg-[#F5F3EE] hover:text-[#35332D] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#48634E]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={1.9} aria-hidden="true" />
            <span className="truncate whitespace-nowrap">{tr("Página de vendas", "Página de ventas")}</span>
          </a>
        </div>
      </nav>

      <div className="p-4 border-t border-[#EDE6D9] shrink-0">
        <button
          type="button"
          onClick={() => {
            onOpenSurprise();
            onClose();
          }}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#48634E] text-white text-sm font-semibold hover:bg-[#354C3C] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#48634E]"
        >
          <Shuffle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{tr("Receita surpresa", "Patrón sorpresa")}</span>
        </button>
      </div>
    </div>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  activeToolsSubTab,
  hasSelectedRecipe,
  totalRecipesCount,
  myProjectsCount,
  isMobileOpen,
  onCloseMobile,
  onSelectTab,
  onSelectTool,
  onOpenSurprise,
  onOpenSalesPage,
}) => {
  useEffect(() => {
    if (!isMobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  return (
    <>
      <aside
        aria-label="Menu lateral principal"
        data-testid="desktop-sidebar"
        className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen border-r border-[#E4DDD0] bg-white z-20"
      >
        <SidebarContent
          activeTab={activeTab}
          activeToolsSubTab={activeToolsSubTab}
          hasSelectedRecipe={hasSelectedRecipe}
          totalRecipesCount={totalRecipesCount}
          myProjectsCount={myProjectsCount}
          showCloseButton={false}
          onClose={() => {}}
          onSelectTab={onSelectTab}
          onSelectTool={onSelectTool}
          onOpenSurprise={onOpenSurprise}
          onOpenSalesPage={onOpenSalesPage}
        />
      </aside>

      {isMobileOpen && (
        <div
          id="mobile-sidebar-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={tr("Menu lateral", "Menú lateral")}
          data-testid="mobile-sidebar-drawer"
          className="lg:hidden fixed inset-0 z-50 flex"
        >
          <div
            onClick={onCloseMobile}
            aria-hidden="true"
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full border-r border-[#E4DDD0] bg-white shadow-xl">
            <SidebarContent
              activeTab={activeTab}
              activeToolsSubTab={activeToolsSubTab}
              hasSelectedRecipe={hasSelectedRecipe}
              totalRecipesCount={totalRecipesCount}
              myProjectsCount={myProjectsCount}
              showCloseButton={true}
              onClose={onCloseMobile}
              onSelectTab={onSelectTab}
              onSelectTool={onSelectTool}
              onOpenSurprise={onOpenSurprise}
              onOpenSalesPage={onOpenSalesPage}
            />
          </aside>
        </div>
      )}
    </>
  );
};
