import type {
  DifficultyLevel,
  MaterialCalculatorInput,
  MaterialCalculatorResult,
  PriceCalculatorInput,
  PriceCalculatorResult,
  Recipe,
  RecipeFilters,
  SalePricingWithMarginInput,
  SalePricingWithMarginResult,
} from '../types/crochet';

const DIFFICULTY_RANK: Record<DifficultyLevel, number> = {
  Iniciante: 1,
  Intermediário: 2,
  Avançado: 3,
};

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function clampStepNumber(stepNumber: number, totalSteps: number): number {
  const maxSteps = Math.max(1, totalSteps);
  if (!Number.isFinite(stepNumber) || stepNumber < 1) return 1;
  return Math.min(Math.floor(stepNumber), maxSteps);
}

export function filterAndSortRecipes(recipes: Recipe[], filters: RecipeFilters): Recipe[] {
  const normalizedQuery = normalizeText(filters.query);
  const favoriteSet = new Set(filters.favoriteIds ?? []);

  const filtered = recipes.filter((recipe) => {
    if (filters.onlyFavorites && !favoriteSet.has(recipe.id)) {
      return false;
    }

    if (filters.onlyCurated && !recipe.curated) {
      return false;
    }

    if (filters.category !== 'Todas' && recipe.category !== filters.category) {
      return false;
    }

    if (filters.difficulty !== 'Todas' && recipe.difficulty !== filters.difficulty) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const haystack = normalizeText(
        `${recipe.title} ${recipe.yarn} ${recipe.category} ${recipe.materials.join(' ')}`
      );
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  if (filters.sortBy === 'tempo_menor') {
    sorted.sort((a, b) => a.estimatedMinutes - b.estimatedMinutes);
  } else if (filters.sortBy === 'nivel_facil') {
    sorted.sort((a, b) => {
      const diffDelta = DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
      if (diffDelta !== 0) return diffDelta;
      return a.estimatedMinutes - b.estimatedMinutes;
    });
  } else if (filters.sortBy === 'alfabetica') {
    sorted.sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  } else {
    sorted.sort((a, b) => {
      if (a.curated !== b.curated) return a.curated ? -1 : 1;
      return a.title.localeCompare(b.title, 'pt-BR');
    });
  }

  return sorted;
}

export function pickSurpriseRecipe(
  recipes: Recipe[],
  excludeId?: string,
  randomFn: () => number = Math.random
): Recipe | null {
  if (recipes.length === 0) return null;
  const pool =
    recipes.length > 1 && excludeId ? recipes.filter((item) => item.id !== excludeId) : recipes;
  const rawIndex = Math.floor(randomFn() * pool.length);
  const safeIndex = Math.min(Math.max(rawIndex, 0), pool.length - 1);
  return pool[safeIndex] ?? null;
}

export function calculateCrochetPrice(input: PriceCalculatorInput): PriceCalculatorResult {
  const materialCost = Math.max(0, Number.isFinite(input.materialCost) ? input.materialCost : 0);
  const hoursWorked = Math.max(0, Number.isFinite(input.hoursWorked) ? input.hoursWorked : 0);
  const hourlyRate = Math.max(0, Number.isFinite(input.hourlyRate) ? input.hourlyRate : 0);
  const extraCosts = Math.max(0, Number.isFinite(input.extraCosts) ? input.extraCosts : 0);
  const profitMarginPercent = Math.max(
    0,
    Number.isFinite(input.profitMarginPercent) ? input.profitMarginPercent : 0
  );

  const materialAndExtras = roundMoney(materialCost + extraCosts);
  const laborCost = roundMoney(hoursWorked * hourlyRate);
  const baseCost = roundMoney(materialAndExtras + laborCost);
  const profitAmount = roundMoney(baseCost * (profitMarginPercent / 100));
  const suggestedPrice = roundMoney(baseCost + profitAmount);

  return {
    materialAndExtras,
    laborCost,
    baseCost,
    profitAmount,
    suggestedPrice,
  };
}

/**
 * Calcula preço com margem de lucro real sobre o preço de venda:
 *   Preço = Custo Total / (1 - Margem%)
 * E retorna em paralelo o acréscimo sobre o custo (Markup%) e o preço por acréscimo direto,
 * evitando que a artesã ache que 30% sobre custo equivale a 30% de margem líquida.
 */
export function calculateSalePricingWithMargin(
  input: SalePricingWithMarginInput
): SalePricingWithMarginResult {
  const materialCost = Math.max(0, Number.isFinite(input.materialCost) ? input.materialCost : 0);
  const hoursWorked = Math.max(0, Number.isFinite(input.hoursWorked) ? input.hoursWorked : 0);
  const hourlyRate = Math.max(0, Number.isFinite(input.hourlyRate) ? input.hourlyRate : 0);
  const extraCosts = Math.max(0, Number.isFinite(input.extraCosts) ? input.extraCosts : 0);
  const rawMargin = Number.isFinite(input.desiredMarginPercent) ? input.desiredMarginPercent : 0;
  const safeMargin = Math.min(85, Math.max(0, rawMargin));

  const materialAndExtras = roundMoney(materialCost + extraCosts);
  const laborCost = roundMoney(hoursWorked * hourlyRate);
  const totalCost = roundMoney(materialAndExtras + laborCost);

  const divisor = 1 - safeMargin / 100;
  const suggestedPrice = divisor > 0 ? roundMoney(totalCost / divisor) : totalCost;
  const estimatedProfit = roundMoney(Math.max(0, suggestedPrice - totalCost));
  const realMarginPercent =
    suggestedPrice > 0 ? roundMoney((estimatedProfit / suggestedPrice) * 100) : 0;
  const markupPercent = totalCost > 0 ? roundMoney((estimatedProfit / totalCost) * 100) : 0;
  const markupComparisonPrice = roundMoney(totalCost * (1 + safeMargin / 100));

  return {
    materialAndExtras,
    laborCost,
    totalCost,
    suggestedPrice,
    estimatedProfit,
    realMarginPercent,
    markupPercent,
    markupComparisonPrice,
  };
}

export function buildWhatsAppQuoteUrl(params: {
  phone?: string;
  clientName?: string;
  pieceName: string;
  price: number;
  deliveryDate?: string;
  notes?: string;
}): { url: string; message: string } {
  const greeting = params.clientName?.trim()
    ? `Olá, ${params.clientName.trim()}!`
    : 'Olá!';
  const lines = [
    `${greeting} Tudo bem?`,
    `Segue o orçamento da sua peça de crochê artesanal:`,
    `• Peça: ${params.pieceName.trim() || 'Peça sob encomenda'}`,
    `• Valor: ${formatBRL(Math.max(0, params.price))}`,
  ];
  if (params.deliveryDate?.trim()) {
    lines.push(`• Prazo combinado: ${params.deliveryDate.trim()}`);
  }
  if (params.notes?.trim()) {
    lines.push(`• Observações: ${params.notes.trim()}`);
  }
  lines.push('Me avise se quiser confirmar a cor do fio e iniciar a produção!');

  const message = lines.join('\n');
  const digits = (params.phone || '').replace(/\D/g, '');
  const phoneWithCountry =
    digits.length === 10 || digits.length === 11 ? `55${digits}` : digits;
  const base = phoneWithCountry ? `https://wa.me/${phoneWithCountry}` : 'https://wa.me/';
  return {
    url: `${base}?text=${encodeURIComponent(message)}`,
    message,
  };
}

export function calculateRequiredYarn(input: MaterialCalculatorInput): MaterialCalculatorResult {
  const width = Math.max(1, Number.isFinite(input.widthCm) ? input.widthCm : 1);
  const length = Math.max(1, Number.isFinite(input.lengthCm) ? input.lengthCm : 1);
  const yarnMetersPerSkein = Math.max(
    10,
    Number.isFinite(input.yarnMetersPerSkein) ? input.yarnMetersPerSkein : 100
  );
  const yarnGramsPerSkein = Math.max(
    10,
    Number.isFinite(input.yarnGramsPerSkein) ? input.yarnGramsPerSkein : 100
  );

  let areaCm2: number;
  if (input.shape === 'redonda') {
    const radius = width / 2;
    areaCm2 = Math.PI * radius * radius;
  } else if (input.shape === 'vestuario') {
    areaCm2 = width * length * 1.15;
  } else {
    areaCm2 = width * length;
  }

  const stitchFactorMap = {
    baixo: 0.145,
    meio_alto: 0.125,
    alto: 0.11,
    fantasia: 0.155,
  } as const;

  const baseMeters = areaCm2 * stitchFactorMap[input.stitch];
  const safetyMultiplier = input.includeSafetyMargin ? 1.1 : 1;
  const estimatedMeters = Math.ceil(baseMeters * safetyMultiplier);
  const exactSkeins = estimatedMeters / yarnMetersPerSkein;
  const estimatedGrams = Math.ceil(exactSkeins * yarnGramsPerSkein);
  const skeinsNeeded = Math.max(1, Math.ceil(exactSkeins));

  return {
    areaCm2: Math.round(areaCm2),
    estimatedMeters,
    estimatedGrams,
    skeinsNeeded,
  };
}

export function formatDuration(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

export function formatTimeMinutes(minutes: number): string {
  const safe = Math.max(1, Math.round(minutes));
  if (safe < 60) {
    return `${safe} min`;
  }
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}min`;
}

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function roundMoney(n: number): number {
  return Math.round(n * 100) / 100;
}
