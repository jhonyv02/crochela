export type DifficultyLevel = 'Iniciante' | 'Intermediário' | 'Avançado';

export type RecipeCategory =
  | 'Vestuário'
  | 'Vestidos'
  | 'Croppeds'
  | 'Blusas e regatas'
  | 'Conjuntos'
  | 'Saias de praia'
  | 'Tapetes'
  | 'Bolsas'
  | 'Acessórios'
  | 'Decoração'
  | 'Cama, Mesa e Banho'
  | 'Infantil'
  | 'Moda Praia'
  | 'Amigurumis';

export type SortOption = 'curadoria' | 'tempo_menor' | 'nivel_facil' | 'alfabetica';

export type VerifiedChartType =
  | 'circular_12pa'
  | 'granny_square'
  | 'mesh_grid'
  | 'oval_base';

export interface StitchGlossaryItem {
  abbr: string;
  name: string;
  explanation: string;
}

export interface RecipeStep {
  number: number;
  title: string;
  instruction: string;
  rowsRange?: string;
  stitchCount?: string;
}

export interface Recipe {
  id: string;
  title: string;
  category: RecipeCategory;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  yarn: string;
  yarnAmount?: string;
  hookSize: string;
  finishedSize?: string;
  imageUrl: string;
  curated: boolean;
  summary: string;
  materials: string[];
  targetRows: number;
  stitchGlossary?: StitchGlossaryItem[];
  verifiedChartType?: VerifiedChartType;
  needsTechnicalReview?: boolean;
  reviewNote?: string;
  steps: RecipeStep[];
}

export interface RecipeFilters {
  query: string;
  category: RecipeCategory | 'Todas';
  difficulty: DifficultyLevel | 'Todas';
  sortBy: SortOption;
  onlyCurated?: boolean;
  onlyFavorites?: boolean;
  favoriteIds?: string[];
}

export interface StitchEntry {
  id: string;
  name: string;
  abbr: string;
  difficulty: DifficultyLevel;
  symbolType:
    | 'chain'
    | 'slip'
    | 'single'
    | 'half-double'
    | 'double'
    | 'treble'
    | 'magic-ring'
    | 'increase'
    | 'decrease'
    | 'popcorn'
    | 'puff'
    | 'v-stitch';
  shortDesc: string;
  howTo: string;
  tip: string;
}

export type LearnLevel = 'comecando' | 'basicos' | 'intermediarios' | 'avancadas';

export interface LearnLesson {
  id: string;
  level: LearnLevel;
  title: string;
  summary: string;
  steps: string[];
  tip: string;
  stitchId?: string;
}

export interface GaugeMeasurement {
  hookMm: string;
  brazilianYarns: string;
  texRange: string;
  tensionSample: string;
  recommendedPieces: string;
}

export interface PieceSizeReference {
  piece: string;
  sizeLabel: string;
  dimensions: string;
  notes: string;
}

export interface PriceCalculatorInput {
  materialCost: number;
  hoursWorked: number;
  hourlyRate: number;
  extraCosts: number;
  profitMarginPercent: number;
}

export interface PriceCalculatorResult {
  materialAndExtras: number;
  laborCost: number;
  baseCost: number;
  profitAmount: number;
  suggestedPrice: number;
}

export interface SalePricingWithMarginInput {
  materialCost: number;
  hoursWorked: number;
  hourlyRate: number;
  extraCosts: number;
  desiredMarginPercent: number;
}

export interface SalePricingWithMarginResult {
  materialAndExtras: number;
  laborCost: number;
  totalCost: number;
  suggestedPrice: number;
  estimatedProfit: number;
  realMarginPercent: number;
  markupPercent: number;
  markupComparisonPrice: number;
}

export type PieceShape = 'retangular' | 'redonda' | 'vestuario';
export type StitchDensity = 'baixo' | 'meio_alto' | 'alto' | 'fantasia';

export interface MaterialCalculatorInput {
  shape: PieceShape;
  widthCm: number;
  lengthCm: number;
  stitch: StitchDensity;
  yarnMetersPerSkein: number;
  yarnGramsPerSkein: number;
  includeSafetyMargin: boolean;
}

export interface MaterialCalculatorResult {
  areaCm2: number;
  estimatedMeters: number;
  estimatedGrams: number;
  skeinsNeeded: number;
}

export type CrochetUsageGoal = 'aprendendo' | 'hobby' | 'negocio';

export type UserProjectStatus = 'em_andamento' | 'concluida' | 'pausada';

export interface UserProject {
  id: string;
  name: string;
  status: UserProjectStatus;
  material: string;
  color: string;
  notes: string;
  photoDataUrl: string | null;
  currentRows: number;
  targetRows: number;
  timeSpentSeconds: number;
  linkedRecipeId: string | null;
  createdAt: string;
  updatedAt: string;
}

export type BusinessOrderStatus = 'orcamento' | 'em_producao' | 'pronta' | 'entregue';

export interface BusinessClient {
  id: string;
  name: string;
  phone: string;
  notes: string;
  createdAt: string;
}

export interface BusinessOrder {
  id: string;
  clientName: string;
  clientPhone: string;
  pieceName: string;
  amount: number;
  materialCost: number;
  hoursWorked: number;
  dueDate: string;
  status: BusinessOrderStatus;
  notes: string;
  createdAt: string;
}

export interface YarnStockItem {
  id: string;
  brand: string;
  color: string;
  texOrWeight: string;
  quantitySkeins: number;
  gramsPerSkein: number;
  minAlertSkeins: number;
}

export interface BusinessExpense {
  id: string;
  description: string;
  category: string;
  amount: number;
  date: string;
}

export interface BusinessCatalogItem {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  estimatedHours: number;
}

export interface BusinessData {
  orders: BusinessOrder[];
  clients: BusinessClient[];
  yarnStock: YarnStockItem[];
  expenses: BusinessExpense[];
  catalog: BusinessCatalogItem[];
}
