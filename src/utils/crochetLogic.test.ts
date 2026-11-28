import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppQuoteUrl,
  calculateCrochetPrice,
  calculateRequiredYarn,
  calculateSalePricingWithMargin,
  clampStepNumber,
  filterAndSortRecipes,
  formatDuration,
  formatTimeMinutes,
  pickSurpriseRecipe,
} from './crochetLogic';
import { DEFAULT_PROGRESS, parseStoredProgress } from './progressStorage';
import type { Recipe } from '../types/crochet';

const MOCK_RECIPES: Recipe[] = [
  {
    id: 'r1',
    title: 'Tapete Mandala Folha',
    category: 'Tapetes',
    difficulty: 'Iniciante',
    estimatedMinutes: 150,
    yarn: 'Barbante nº 6 Natural',
    hookSize: '3,5 mm',
    imageUrl: '/img1.jpg',
    curated: true,
    summary: 'Tapete redondo firme.',
    materials: ['1 cone de barbante nº 6'],
    targetRows: 18,
    steps: [{ number: 1, title: 'Início', instruction: 'Faça 6 correntinhas.' }],
  },
  {
    id: 'r2',
    title: 'Ursinho Mel Amigurumi',
    category: 'Amigurumis',
    difficulty: 'Intermediário',
    estimatedMinutes: 240,
    yarn: 'Fio Amigurumi 100% Algodão',
    hookSize: '2,5 mm',
    imageUrl: '/img2.jpg',
    curated: false,
    summary: 'Ursinho macio.',
    materials: ['1 novelo Amigurumi'],
    targetRows: 30,
    steps: [{ number: 1, title: 'Cabeça', instruction: 'Anel mágico com 6 pb.' }],
  },
  {
    id: 'r3',
    title: 'Cardigã Quadradinhos da Vovó',
    category: 'Vestuário',
    difficulty: 'Avançado',
    estimatedMinutes: 600,
    yarn: 'Fio Charme Mescla',
    hookSize: '3,0 mm',
    imageUrl: '/img3.jpg',
    curated: true,
    summary: 'Cardigã confortável.',
    materials: ['4 novelos Charme'],
    targetRows: 42,
    steps: [{ number: 1, title: 'Squares', instruction: 'Faça 24 quadrados.' }],
  },
];

test('filterAndSortRecipes searches by recipe name and yarn ignoring accents', () => {
  const byTitle = filterAndSortRecipes(MOCK_RECIPES, {
    query: 'cardiga',
    category: 'Todas',
    difficulty: 'Todas',
    sortBy: 'curadoria',
  });
  assert.equal(byTitle.length, 1);
  assert.equal(byTitle[0].id, 'r3');

  const byYarn = filterAndSortRecipes(MOCK_RECIPES, {
    query: 'Barbante nº 6',
    category: 'Todas',
    difficulty: 'Todas',
    sortBy: 'curadoria',
  });
  assert.equal(byYarn.length, 1);
  assert.equal(byYarn[0].id, 'r1');
});

test('filterAndSortRecipes filters by category, difficulty, curated, and favorites', () => {
  const byCategoryAndDiff = filterAndSortRecipes(MOCK_RECIPES, {
    query: '',
    category: 'Amigurumis',
    difficulty: 'Intermediário',
    sortBy: 'curadoria',
  });
  assert.equal(byCategoryAndDiff.length, 1);
  assert.equal(byCategoryAndDiff[0].id, 'r2');

  const curatedOnly = filterAndSortRecipes(MOCK_RECIPES, {
    query: '',
    category: 'Todas',
    difficulty: 'Todas',
    sortBy: 'curadoria',
    onlyCurated: true,
  });
  assert.deepEqual(
    curatedOnly.map((r) => r.id),
    ['r3', 'r1']
  );

  const favoritesOnly = filterAndSortRecipes(MOCK_RECIPES, {
    query: '',
    category: 'Todas',
    difficulty: 'Todas',
    sortBy: 'alfabetica',
    onlyFavorites: true,
    favoriteIds: ['r1', 'r3'],
  });
  assert.deepEqual(
    favoritesOnly.map((r) => r.id),
    ['r3', 'r1']
  );
});

test('filterAndSortRecipes sorts by tempo_menor, nivel_facil, and alfabetica', () => {
  const shortestFirst = filterAndSortRecipes(MOCK_RECIPES, {
    query: '',
    category: 'Todas',
    difficulty: 'Todas',
    sortBy: 'tempo_menor',
  });
  assert.deepEqual(
    shortestFirst.map((r) => r.id),
    ['r1', 'r2', 'r3']
  );

  const easiestFirst = filterAndSortRecipes(MOCK_RECIPES, {
    query: '',
    category: 'Todas',
    difficulty: 'Todas',
    sortBy: 'nivel_facil',
  });
  assert.deepEqual(
    easiestFirst.map((r) => r.id),
    ['r1', 'r2', 'r3']
  );

  const alphabetical = filterAndSortRecipes(MOCK_RECIPES, {
    query: '',
    category: 'Todas',
    difficulty: 'Todas',
    sortBy: 'alfabetica',
  });
  assert.deepEqual(
    alphabetical.map((r) => r.id),
    ['r3', 'r1', 'r2']
  );
});

test('clampStepNumber keeps step numbers within valid recipe bounds', () => {
  assert.equal(clampStepNumber(0, 5), 1);
  assert.equal(clampStepNumber(3, 5), 3);
  assert.equal(clampStepNumber(12, 5), 5);
});

test('parseStoredProgress starts with empty favorites and preserves legacy saved data', () => {
  const fresh = parseStoredProgress(null);
  assert.deepEqual(fresh.favorites, []);
  assert.equal(fresh.lastRecipeId, null);
  assert.deepEqual(fresh.recipeSteps, {});

  const legacyRaw = JSON.stringify({
    favorites: ['tapete-mandala-folha'],
    liked: ['r1'],
    completed: ['sousplat-linho-botanico'],
    recipeRows: { 'tapete-mandala-folha': 7 },
    recipeTimers: { 'tapete-mandala-folha': 125 },
    standaloneCounters: [{ id: 'c1', name: 'Tapete', rows: 4, targetRows: 18 }],
    activeCounterId: 'c1',
  });

  const migrated = parseStoredProgress(legacyRaw);
  assert.deepEqual(migrated.favorites, ['tapete-mandala-folha']);
  assert.deepEqual(migrated.completed, ['sousplat-linho-botanico']);
  assert.equal(migrated.recipeRows['tapete-mandala-folha'], 7);
  assert.equal(migrated.recipeTimers['tapete-mandala-folha'], 125);
  assert.equal(migrated.lastRecipeId, null);
  assert.deepEqual(migrated.recipeSteps, {});
  assert.equal(DEFAULT_PROGRESS.favorites.length, 0);
});

test('pickSurpriseRecipe excludes current recipe when possible', () => {
  const picked = pickSurpriseRecipe(MOCK_RECIPES, 'r1', () => 0);
  assert.ok(picked);
  assert.notEqual(picked.id, 'r1');
});

test('calculateCrochetPrice computes labor, base cost, profit, and suggested price', () => {
  const res = calculateCrochetPrice({
    materialCost: 45,
    hoursWorked: 5,
    hourlyRate: 25,
    extraCosts: 10,
    profitMarginPercent: 20,
  });
  assert.equal(res.materialAndExtras, 55);
  assert.equal(res.laborCost, 125);
  assert.equal(res.baseCost, 180);
  assert.equal(res.profitAmount, 36);
  assert.equal(res.suggestedPrice, 216);
});

test('calculateRequiredYarn computes area, meters with margin, and whole skeins', () => {
  const rect = calculateRequiredYarn({
    shape: 'retangular',
    widthCm: 50,
    lengthCm: 70,
    stitch: 'alto',
    yarnMetersPerSkein: 200,
    yarnGramsPerSkein: 200,
    includeSafetyMargin: true,
  });
  assert.equal(rect.areaCm2, 3500);
  assert.equal(rect.estimatedMeters, 424);
  assert.equal(rect.skeinsNeeded, 3);

  const round = calculateRequiredYarn({
    shape: 'redonda',
    widthCm: 40,
    lengthCm: 40,
    stitch: 'baixo',
    yarnMetersPerSkein: 150,
    yarnGramsPerSkein: 150,
    includeSafetyMargin: false,
  });
  assert.equal(round.areaCm2, Math.round(Math.PI * 20 * 20));
  assert.ok(round.skeinsNeeded >= 2);
});

test('formatDuration and formatTimeMinutes format cleanly', () => {
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(65), '01:05');
  assert.equal(formatDuration(3665), '01:01:05');

  assert.equal(formatTimeMinutes(45), '45 min');
  assert.equal(formatTimeMinutes(120), '2h');
  assert.equal(formatTimeMinutes(155), '2h 35min');
});

test('calculateSalePricingWithMargin distinguishes real sale margin from cost markup', () => {
  // Custo = 70 (20 material + 50 mão de obra); margem real desejada = 30%
  // Preço com margem real = 70 / (1 - 0.30) = 100.00 -> Lucro = 30.00 -> Margem real = 30% -> Markup = 42.86%
  // Já acréscimo de 30% sobre custo seria 70 * 1.30 = 91.00 (que daria ~23% de margem real).
  const pricing = calculateSalePricingWithMargin({
    materialCost: 15,
    extraCosts: 5,
    hoursWorked: 2,
    hourlyRate: 25,
    desiredMarginPercent: 30,
  });

  assert.equal(pricing.materialAndExtras, 20);
  assert.equal(pricing.laborCost, 50);
  assert.equal(pricing.totalCost, 70);
  assert.equal(pricing.suggestedPrice, 100);
  assert.equal(pricing.estimatedProfit, 30);
  assert.equal(pricing.realMarginPercent, 30);
  assert.equal(pricing.markupPercent, 42.86);
  assert.equal(pricing.markupComparisonPrice, 91);
});

test('buildWhatsAppQuoteUrl formats BR phone and URL-encoded quote text', () => {
  const quote = buildWhatsAppQuoteUrl({
    phone: '(11) 99876-5432',
    clientName: 'Dona Lúcia',
    pieceName: 'Tapete Mandala Folha',
    price: 185.5,
    deliveryDate: '2026-12-10',
    notes: 'Barbante nº 6 cru',
  });

  assert.ok(quote.url.startsWith('https://wa.me/5511998765432?text='));
  assert.match(quote.message, /Dona Lúcia/);
  assert.match(quote.message, /Tapete Mandala Folha/);
  assert.match(quote.message, /185,50/);
  assert.match(quote.message, /2026-12-10/);
});

test('DEFAULT_PROGRESS starts clean without pre-seeded fictitious counters or projects', () => {
  assert.equal(DEFAULT_PROGRESS.standaloneCounters.length, 0);
  assert.equal(DEFAULT_PROGRESS.myProjects.length, 0);
  assert.equal(DEFAULT_PROGRESS.activeCounterId, '');
  assert.equal(DEFAULT_PROGRESS.onboardingCompleted, false);
});

