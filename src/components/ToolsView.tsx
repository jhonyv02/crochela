import React, { useMemo, useState } from 'react';
import {
  Calculator,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  Sparkles,
} from 'lucide-react';
import type { CounterProject } from '../hooks/useLocalProgress';
import type { PieceShape, Recipe, StitchDensity } from '../types/crochet';
import {
  calculateCrochetPrice,
  calculateRequiredYarn,
  formatBRL,
} from '../utils/crochetLogic';
import { tr } from '../i18n';
import { localizeRecipe } from '../data/localizeRecipe';

const quickPriceEs = new Intl.NumberFormat('es-419', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const formatQuickPrice = (amount: number) => tr(formatBRL(amount), quickPriceEs.format(amount));

export type ToolsSubTab = 'contador' | 'preco' | 'materiais';

interface ToolsViewProps {
  activeSubTab: ToolsSubTab;
  onSelectSubTab: (tab: ToolsSubTab) => void;
  counters: CounterProject[];
  activeCounterId: string;
  onSelectCounter: (id: string) => void;
  onUpdateCounter: (id: string, patch: Partial<CounterProject>) => void;
  onAddCounter: (name: string, targetRows: number, recipeId?: string | null) => void;
  recipes: Recipe[];
  recipeRows: Record<string, number>;
  lastRecipeId: string | null;
  onChangeRecipeRowCount: (recipeId: string, rows: number) => void;
  onOpenBusinessPricing?: () => void;
}

type UnifiedCounterItem =
  | {
      kind: 'recipe';
      key: string;
      recipeId: string;
      name: string;
      rows: number;
      targetRows: number;
    }
  | {
      kind: 'custom';
      key: string;
      counterId: string;
      name: string;
      rows: number;
      targetRows: number;
    };

export const ToolsView: React.FC<ToolsViewProps> = ({
  activeSubTab,
  onSelectSubTab,
  counters,
  activeCounterId,
  onSelectCounter,
  onUpdateCounter,
  onAddCounter,
  recipes,
  recipeRows,
  lastRecipeId,
  onChangeRecipeRowCount,
  onOpenBusinessPricing,
}) => {
  const [isFullscreenCounter, setIsFullscreenCounter] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [selectedUnifiedKey, setSelectedUnifiedKey] = useState<string>('');

  // Price calculator state
  const [materialCost, setMaterialCost] = useState(45);
  const [hoursWorked, setHoursWorked] = useState(6);
  const [hourlyRate, setHourlyRate] = useState(25);
  const [extraCosts, setExtraCosts] = useState(12);
  const [profitMarginPercent, setProfitMarginPercent] = useState(25);

  // Material calculator state
  const [shape, setShape] = useState<PieceShape>('retangular');
  const [widthCm, setWidthCm] = useState(50);
  const [lengthCm, setLengthCm] = useState(75);
  const [stitch, setStitch] = useState<StitchDensity>('alto');
  const [yarnMetersPerSkein, setYarnMetersPerSkein] = useState(226);
  const [yarnGramsPerSkein, setYarnGramsPerSkein] = useState(200);
  const [includeSafetyMargin, setIncludeSafetyMargin] = useState(true);

  // Unifica contadores customizados + receitas em andamento sem duplicar quando vinculados
  const unifiedItems = useMemo<UnifiedCounterItem[]>(() => {
    const linkedRecipeIds = new Set(
      counters.map((c) => c.recipeId).filter((id): id is string => Boolean(id))
    );

    const recipeItems: UnifiedCounterItem[] = recipes
      .filter((r) => !linkedRecipeIds.has(r.id) && ((recipeRows[r.id] ?? 0) > 0 || r.id === lastRecipeId))
      .map((r) => ({
        kind: 'recipe',
        key: `recipe:${r.id}`,
        recipeId: r.id,
        name: localizeRecipe(r).title,
        rows: recipeRows[r.id] ?? 0,
        targetRows: r.targetRows,
      }));

    const customItems: UnifiedCounterItem[] = counters.map((c) => ({
      kind: 'custom',
      key: `custom:${c.id}`,
      counterId: c.id,
      name: c.name,
      rows: c.recipeId ? recipeRows[c.recipeId] ?? c.rows : c.rows,
      targetRows: c.targetRows,
    }));

    return [...recipeItems, ...customItems];
  }, [counters, lastRecipeId, recipeRows, recipes]);

  const activeUnified = useMemo(() => {
    if (selectedUnifiedKey) {
      const matched = unifiedItems.find((i) => i.key === selectedUnifiedKey);
      if (matched) return matched;
    }
    if (activeCounterId) {
      const matchedCustom = unifiedItems.find(
        (i) => i.kind === 'custom' && i.counterId === activeCounterId
      );
      if (matchedCustom) return matchedCustom;
    }
    return unifiedItems[0] ?? null;
  }, [activeCounterId, selectedUnifiedKey, unifiedItems]);

  const updateUnifiedRows = (item: UnifiedCounterItem, nextRows: number) => {
    const safeRows = Math.max(0, Math.floor(nextRows));
    if (item.kind === 'recipe') {
      onChangeRecipeRowCount(item.recipeId, safeRows);
    } else {
      onUpdateCounter(item.counterId, { rows: safeRows });
    }
  };

  const handleTapIncrement = () => {
    if (!activeUnified) return;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(25);
      } catch {
        // Ignore vibration unsupported
      }
    }
    updateUnifiedRows(activeUnified, activeUnified.rows + 1);
  };

  const priceResult = calculateCrochetPrice({
    materialCost,
    hoursWorked,
    hourlyRate,
    extraCosts,
    profitMarginPercent,
  });

  const materialResult = calculateRequiredYarn({
    shape,
    widthCm,
    lengthCm,
    stitch,
    yarnMetersPerSkein,
    yarnGramsPerSkein,
    includeSafetyMargin,
  });

  // Distraction-free full-screen counter overlay
  if (isFullscreenCounter && activeUnified) {
    return (
      <div
        className="fixed inset-0 z-50 bg-[#F9F6EF] flex flex-col justify-between p-4 sm:p-8"
        role="region"
        aria-label={tr("Contador de carreiras em tela cheia", "Contador de vueltas en pantalla completa")}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#48634E]">{tr("Contador em tela cheia", "Contador en pantalla completa")}</p>
            <h2 className="font-display text-2xl font-bold text-[#35332D]">{activeUnified.name}</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsFullscreenCounter(false)}
            className="min-h-[48px] px-4 py-2 rounded-xl bg-white border border-[#D8CFC0] text-sm font-semibold text-[#35332D] inline-flex items-center gap-2 cursor-pointer"
          >
            <Minimize2 className="w-4 h-4" aria-hidden="true" />
            <span>{tr("Sair da tela cheia", "Salir de pantalla completa")}</span>
          </button>
        </div>

        <div className="text-center space-y-2 my-auto">
          <span className="font-mono text-8xl sm:text-9xl font-bold text-[#35332D] tabular-nums block">
            {activeUnified.rows}
          </span>
          <p className="text-base text-[#615B51] tabular-nums">
            {tr(`Meta: ${activeUnified.targetRows} carreiras`, `Meta: ${activeUnified.targetRows} vueltas`)}
          </p>
        </div>

        <div className="space-y-4 max-w-xl w-full mx-auto">
          <button
            type="button"
            onClick={handleTapIncrement}
            aria-label={tr("Somar +1 carreira", "Sumar una vuelta")}
            className="w-full min-h-[200px] rounded-3xl bg-[#48634E] text-white hover:bg-[#354C3C] active:scale-[0.98] transition-all flex flex-col items-center justify-center gap-2 shadow-lg cursor-pointer"
          >
            <span className="font-mono text-5xl font-bold">+1</span>
            <span className="text-base font-medium text-white/90">
              {tr("Toque aqui sem precisar olhar", "Toca aquí sin tener que mirar")}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => updateUnifiedRows(activeUnified, activeUnified.rows - 1)}
              className="min-h-[56px] rounded-2xl bg-white border border-[#D8CFC0] text-base font-semibold text-[#35332D] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Minus className="w-5 h-5" aria-hidden="true" />
              <span>{tr("Voltar 1", "Restar 1")}</span>
            </button>
            <button
              type="button"
              onClick={() => updateUnifiedRows(activeUnified, 0)}
              className="min-h-[56px] rounded-2xl bg-white border border-[#D8CFC0] text-base font-semibold text-[#35332D] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>{tr("Zerar", "Reiniciar")}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="space-y-2 border-b border-[#E4DDD0] pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#35332D]">
          {tr("Ferramentas de execução", "Herramientas de crochet")}
        </h1>
        <p className="text-base text-[#615B51]">
          {tr("Conte carreiras sincronizadas com sua receita, calcule preços e estime a quantidade de novelos antes de comprar.", "Cuenta las vueltas de tu patrón, calcula precios y estima cuántos ovillos necesitas antes de comprar.")}
        </p>
      </div>

      {/* Sub-navigation Tabs */}
      <div
        role="tablist"
        aria-label={tr("Escolha uma ferramenta", "Elige una herramienta")}
        className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#EDE6D9]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'contador'}
          onClick={() => onSelectSubTab('contador')}
          className={`min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            activeSubTab === 'contador'
              ? 'bg-white text-[#48634E] shadow-sm'
              : 'text-[#615B51] hover:text-[#35332D]'
          }`}
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>{tr("Contador de carreiras", "Contador de vueltas")}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'preco'}
          onClick={() => onSelectSubTab('preco')}
          className={`min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            activeSubTab === 'preco'
              ? 'bg-white text-[#48634E] shadow-sm'
              : 'text-[#615B51] hover:text-[#35332D]'
          }`}
        >
          <Calculator className="w-4 h-4" aria-hidden="true" />
          <span>{tr("Calculadora de preço", "Calculadora de precios")}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'materiais'}
          onClick={() => onSelectSubTab('materiais')}
          className={`min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            activeSubTab === 'materiais'
              ? 'bg-white text-[#48634E] shadow-sm'
              : 'text-[#615B51] hover:text-[#35332D]'
          }`}
        >
          <Ruler className="w-4 h-4" aria-hidden="true" />
          <span>{tr("Calculadora de materiais", "Calculadora de materiales")}</span>
        </button>
      </div>

      {/* 1. Contador de Carreiras Unificado */}
      {activeSubTab === 'contador' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {activeUnified ? (
            <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E4DDD0] p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#35332D]">
                    {activeUnified.name}
                  </h2>
                  <p className="text-sm text-[#615B51] tabular-nums">
                    {tr(`Progresso: ${activeUnified.rows} de ${activeUnified.targetRows} carreiras`, `Progreso: ${activeUnified.rows} de ${activeUnified.targetRows} vueltas`)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFullscreenCounter(true)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F1ECE1] text-sm font-semibold text-[#35332D] hover:bg-[#E4DDD0] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                  <span>{tr("Abrir em tela cheia", "Abrir en pantalla completa")}</span>
                </button>
              </div>

              <div className="text-center py-4 bg-[#F9F6EF] rounded-2xl border border-[#EDE6D9]">
                <span
                  data-testid="tools-counter-value"
                  className="font-display text-8xl sm:text-9xl font-bold text-[#35332D] tabular-nums"
                >
                  {activeUnified.rows}
                </span>
                <span className="mt-1 block text-sm text-[#615B51]">{tr("carreiras contadas", "vueltas contadas")}</span>
              </div>

              <button
                type="button"
                onClick={handleTapIncrement}
                aria-label={tr("Somar +1 carreira", "Sumar una vuelta")}
                className="w-full min-h-[200px] rounded-3xl bg-[#48634E] text-white hover:bg-[#354C3C] active:scale-[0.98] transition-all flex flex-col items-center justify-center gap-2 cursor-pointer"
              >
                <span className="font-display text-6xl font-bold">+1</span><span className="text-lg font-semibold">{tr("Toque para avançar", "Toca para avanzar")}</span>
                <span className="text-sm text-white/90">
                  {tr("Sincronizado automaticamente com sua receita", "Sincronizado automáticamente con tu patrón")}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => updateUnifiedRows(activeUnified, activeUnified.rows - 1)}
                  className="min-h-[48px] px-4 py-3 rounded-xl border border-[#D8CFC0] bg-white text-sm font-semibold text-[#35332D] hover:bg-[#F7F6F3] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                  <span>{tr("Diminuir 1", "Restar 1")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateUnifiedRows(activeUnified, 0)}
                  className="min-h-[48px] px-4 py-3 rounded-xl border border-[#D8CFC0] bg-white text-sm font-semibold text-[#35332D] hover:bg-[#F7F6F3] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{tr("Zerar contador", "Reiniciar contador")}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E4DDD0] p-6 sm:p-8 text-center space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#35332D]">
                {tr("Nenhum contador ativo no momento", "No hay ningún contador activo")}
              </h2>
              <p className="text-sm sm:text-base text-[#615B51]">
                {tr("Inicie qualquer receita da biblioteca ou crie um contador avulso abaixo para sua peça livre.", "Abre un patrón de la biblioteca o crea aquí un contador independiente para tu proyecto.")}
              </p>
            </div>
          )}

          {/* Lista unificada + Criação */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E4DDD0] p-6 space-y-5">
            <h3 className="font-display text-xl font-bold text-[#35332D]">
              {tr("Receitas e contadores", "Patrones y contadores")}
            </h3>

            {unifiedItems.length > 0 && (
              <div className="space-y-2">
                {unifiedItems.map((item) => {
                  const isSelected = activeUnified?.key === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setSelectedUnifiedKey(item.key);
                        if (item.kind === 'custom') {
                          onSelectCounter(item.counterId);
                        }
                      }}
                      className={`w-full min-h-[56px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#48634E] bg-[#EEF2E8]'
                          : 'border-[#E4DDD0] bg-[#F9F6EF] hover:bg-[#F1ECE1]'
                      }`}
                    >
                      <span className="font-semibold text-[#35332D] truncate">{item.name}</span>
                      <span className="font-mono text-sm font-bold text-[#48634E] tabular-nums shrink-0">
                        {item.rows}/{item.targetRows}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {activeUnified && activeUnified.kind === 'custom' && (
              <div className="pt-3 border-t border-[#EDE6D9] space-y-2">
                <label htmlFor="target-rows-input" className="block text-sm font-semibold text-[#35332D]">
                  {tr("Meta de carreiras do contador", "Meta de vueltas del contador")}
                </label>
                <input
                  id="target-rows-input"
                  type="number"
                  min={1}
                  value={activeUnified.targetRows}
                  onChange={(e) =>
                    onUpdateCounter(activeUnified.counterId, {
                      targetRows: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D8CFC0] bg-[#F9F6EF] font-mono text-base tabular-nums"
                />
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newProjectName.trim()) return;
                onAddCounter(newProjectName, 20, null);
                setNewProjectName('');
                setSelectedUnifiedKey('');
              }}
              className="pt-3 border-t border-[#EDE6D9] space-y-2"
            >
              <label htmlFor="new-project-name" className="block text-sm font-semibold text-[#35332D]">
                {tr("Criar novo contador avulso", "Crear un contador independiente")}
              </label>
              <div className="flex gap-2">
                <input
                  id="new-project-name"
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder={tr("Ex: Sousplat verde", "Ej.: Individual verde")}
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D8CFC0] bg-[#F9F6EF] text-sm"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#48634E] text-white text-sm font-semibold hover:bg-[#354C3C] cursor-pointer whitespace-nowrap"
                >
                  {tr("Adicionar", "Agregar")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Calculadora de Preço */}
      {activeSubTab === 'preco' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E4DDD0] p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#35332D]">
                {tr("Calculadora de preço rápida", "Calculadora rápida de precios")}
              </h2>
              <p className="mt-1 text-sm text-[#615B51]">
                {tr("Valorize seu tempo e material. Para calcular com margem líquida real e enviar orçamento no WhatsApp, use também a área Meu Negócio.", "Dale valor a tu tiempo y a tus materiales. Para calcular con un margen real y enviar un presupuesto por WhatsApp, usa Mi negocio.")}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="calc-material" className="block text-sm font-semibold text-[#35332D] mb-1.5">
                  {tr("Custo dos materiais (R$)", "Costo de los materiales (moneda local)")}
                </label>
                <input
                  id="calc-material"
                  type="number"
                  min={0}
                  step="0.5"
                  value={materialCost}
                  onChange={(e) => setMaterialCost(Number(e.target.value) || 0)}
                  className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#D8CFC0] bg-[#F9F6EF] font-mono text-base tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="calc-extras" className="block text-sm font-semibold text-[#35332D] mb-1.5">
                  {tr("Embalagem e extras (R$)", "Empaque y extras (moneda local)")}
                </label>
                <input
                  id="calc-extras"
                  type="number"
                  min={0}
                  step="0.5"
                  value={extraCosts}
                  onChange={(e) => setExtraCosts(Number(e.target.value) || 0)}
                  className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#D8CFC0] bg-[#F9F6EF] font-mono text-base tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="calc-hours" className="block text-sm font-semibold text-[#35332D] mb-1.5">
                  {tr("Horas trabalhadas", "Horas trabajadas")}
                </label>
                <input
                  id="calc-hours"
                  type="number"
                  min={0}
                  step="0.5"
                  value={hoursWorked}
                  onChange={(e) => setHoursWorked(Number(e.target.value) || 0)}
                  className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#D8CFC0] bg-[#F9F6EF] font-mono text-base tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="calc-rate" className="block text-sm font-semibold text-[#35332D] mb-1.5">
                  {tr("Valor da sua hora (R$/h)", "Valor de tu hora (moneda local)")}
                </label>
                <input
                  id="calc-rate"
                  type="number"
                  min={0}
                  step="1"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value) || 0)}
                  className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#D8CFC0] bg-[#F9F6EF] font-mono text-base tabular-nums"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="calc-margin" className="block text-sm font-semibold text-[#35332D] mb-1.5">
                  {tr("Acréscimo sobre o custo (%)", "Recargo sobre el costo (%)")}
                </label>
                <input
                  id="calc-margin"
                  type="number"
                  min={0}
                  max={300}
                  value={profitMarginPercent}
                  onChange={(e) => setProfitMarginPercent(Number(e.target.value) || 0)}
                  className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#D8CFC0] bg-[#F9F6EF] font-mono text-base tabular-nums"
                />
              </div>
            </div>

            {onOpenBusinessPricing && (
              <button
                type="button"
                onClick={onOpenBusinessPricing}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#48634E]/40 bg-[#EEF2E8] text-[#48634E] text-sm font-bold cursor-pointer"
              >
                {tr("Abrir calculadora avançada com margem real em Meu Negócio", "Abrir calculadora avanzada con margen real en Mi negocio")}
              </button>
            )}
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E4DDD0] p-6 sm:p-8 space-y-5">
            <div>
              <span className="text-sm font-semibold text-[#48634E]">{tr("Preço sugerido de venda", "Precio de venta sugerido (moneda local)")}</span>
              <p
                data-testid="price-suggested-total"
                className="mt-1 font-mono text-4xl sm:text-5xl font-bold text-[#35332D] tabular-nums"
              >
                {formatQuickPrice(priceResult.suggestedPrice)}
              </p>
            </div>

            <dl className="space-y-3 pt-4 border-t border-[#EDE6D9] text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-[#615B51]">{tr("Materiais + extras", "Materiales + extras")}</dt>
                <dd className="font-mono font-semibold text-[#35332D] tabular-nums">
                  {formatQuickPrice(priceResult.materialAndExtras)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#615B51]">{tr(`Sua mão de obra (${hoursWorked}h)`, `Tu mano de obra (${hoursWorked} h)`)}</dt>
                <dd className="font-mono font-semibold text-[#35332D] tabular-nums">
                  {formatQuickPrice(priceResult.laborCost)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#615B51]">{tr("Custo base total", "Costo base total")}</dt>
                <dd className="font-mono font-semibold text-[#35332D] tabular-nums">
                  {formatQuickPrice(priceResult.baseCost)}
                </dd>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#EDE6D9]">
                <dt className="text-[#48634E] font-semibold">
                  {tr(`Acréscimo adicional (${profitMarginPercent}%)`, `Recargo adicional (${profitMarginPercent}%)`)}
                </dt>
                <dd className="font-mono font-bold text-[#48634E] tabular-nums">
                  {formatQuickPrice(priceResult.profitAmount)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {/* 3. Calculadora de Materiais */}
      {activeSubTab === 'materiais' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E4DDD0] p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#35332D]">
                {tr("Calculadora de materiais", "Calculadora de materiales")}
              </h2>
              <p className="mt-1 text-sm text-[#615B51]">
                {tr("Estime quantos metros e novelos comprar para não faltar fio no meio da peça nem desperdiçar material.", "Estima cuántos metros y ovillos comprar para no quedarte sin hilo ni desperdiciar material.")}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="mat-shape" className="block text-sm font-semibold text-[#35332D] mb-1.5">
                  {tr("Formato da peça", "Forma de la pieza")}
                </label>
                <select
                  id="mat-shape"
                  value={shape}
                  onChange={(e) => setShape(e.target.value as PieceShape)}
                  className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#D8CFC0] bg-[#F9F6EF] text-base cursor-pointer"
                >
                  <option value="retangular">{tr("Retangular (tapete, manta, trilho)", "Rectangular (alfombra, manta, camino de mesa)")}</option>
                  <option value="redonda">{tr("Redonda (mandala, sousplat, cesto)", "Redonda (mandala, individual, canasta)")}</option>
                  <option value="vestuario">{tr("Vestuário (blusa, cardigã)", "Ropa (blusa, cárdigan)")}</option>
                </select>
              </div>

              <div>
                <label htmlFor="mat-stitch" className="block text-sm font-semibold text-[#35332D] mb-1.5">
                  {tr("Ponto principal", "Punto principal")}
                </label>
                <select
                  id="mat-stitch"
                  value={stitch}
                  onChange={(e) => setStitch(e.target.value as StitchDensity)}
                  className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#D8CFC0] bg-[#F9F6EF] text-base cursor-pointer"
                >
                  <option value="alto">{tr("Ponto Alto (rende mais)", "Punto alto (rinde más)")}</option>
                  <option value="meio_alto">{tr("Meio Ponto Alto", "Medio punto alto")}</option>
                  <option value="baixo">{tr("Ponto Baixo (trama fechada)", "Punto bajo (trama cerrada)")}</option>
                  <option value="fantasia">{tr("Ponto Pipoca / Relevo", "Punto popcorn / relieve")}</option>
                </select>
              </div>

              <div>
                <label htmlFor="mat-width" className="block text-sm font-semibold text-[#35332D] mb-1.5">
                  {shape === 'redonda' ? tr('Diâmetro desejado (cm)', 'Diámetro deseado (cm)') : tr('Largura (cm)', 'Ancho (cm)')}
                </label>
                <input
                  id="mat-width"
                  type="number"
                  min={5}
                  value={widthCm}
                  onChange={(e) => setWidthCm(Math.max(5, Number(e.target.value) || 5))}
                  className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#D8CFC0] bg-[#F9F6EF] font-mono text-base tabular-nums"
                />
              </div>

              {shape !== 'redonda' && (
                <div>
                  <label htmlFor="mat-length" className="block text-sm font-semibold text-[#35332D] mb-1.5">
                    {tr("Comprimento / Altura (cm)", "Largo / alto (cm)")}
                  </label>
                  <input
                    id="mat-length"
                    type="number"
                    min={5}
                    value={lengthCm}
                    onChange={(e) => setLengthCm(Math.max(5, Number(e.target.value) || 5))}
                    className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#D8CFC0] bg-[#F9F6EF] font-mono text-base tabular-nums"
                  />
                </div>
              )}

              <div>
                <label htmlFor="mat-skein-m" className="block text-sm font-semibold text-[#35332D] mb-1.5">
                  {tr("Metragem do novelo (m)", "Longitud del ovillo (m)")}
                </label>
                <input
                  id="mat-skein-m"
                  type="number"
                  min={20}
                  value={yarnMetersPerSkein}
                  onChange={(e) => setYarnMetersPerSkein(Math.max(20, Number(e.target.value) || 20))}
                  className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#D8CFC0] bg-[#F9F6EF] font-mono text-base tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="mat-skein-g" className="block text-sm font-semibold text-[#35332D] mb-1.5">
                  {tr("Peso do novelo (g)", "Peso del ovillo (g)")}
                </label>
                <input
                  id="mat-skein-g"
                  type="number"
                  min={20}
                  value={yarnGramsPerSkein}
                  onChange={(e) => setYarnGramsPerSkein(Math.max(20, Number(e.target.value) || 20))}
                  className="w-full min-h-[48px] px-3.5 py-2 rounded-xl border border-[#D8CFC0] bg-[#F9F6EF] font-mono text-base tabular-nums"
                />
              </div>
            </div>

            <label className="flex items-center gap-3 pt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeSafetyMargin}
                onChange={(e) => setIncludeSafetyMargin(e.target.checked)}
                className="w-5 h-5 accent-[#48634E] rounded cursor-pointer"
              />
              <span className="text-sm font-medium text-[#35332D]">
                {tr("Incluir margem de segurança de +10% para variações de tensão", "Incluir un 10% extra por variaciones de tensión")}
              </span>
            </label>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E4DDD0] p-6 sm:p-8 space-y-5">
            <div>
              <span className="text-sm font-semibold text-[#48634E]">{tr("Quantidade para comprar", "Cantidad para comprar")}</span>
              <p
                data-testid="material-skeins-needed"
                className="mt-1 font-mono text-4xl sm:text-5xl font-bold text-[#35332D] tabular-nums"
              >
                {materialResult.skeinsNeeded}{' '}
                <span className="text-2xl font-sans font-semibold">
                  {materialResult.skeinsNeeded === 1 ? tr('novelo', 'ovillo') : tr('novelos', 'ovillos')}
                </span>
              </p>
            </div>

            <dl className="space-y-3 pt-4 border-t border-[#EDE6D9] text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-[#615B51]">{tr("Metragem estimada", "Longitud estimada")}</dt>
                <dd className="font-mono font-semibold text-[#35332D] tabular-nums">
                  {materialResult.estimatedMeters.toLocaleString(tr('pt-BR', 'es-MX'))} m
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#615B51]">{tr("Peso total estimado", "Peso total estimado")}</dt>
                <dd className="font-mono font-semibold text-[#35332D] tabular-nums">
                  {materialResult.estimatedGrams.toLocaleString(tr('pt-BR', 'es-MX'))} g
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#615B51]">{tr("Área aproximada da peça", "Área aproximada de la pieza")}</dt>
                <dd className="font-mono font-semibold text-[#35332D] tabular-nums">
                  {materialResult.areaCm2.toLocaleString(tr('pt-BR', 'es-MX'))} cm²
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </section>
  );
};
