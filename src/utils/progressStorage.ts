import {cleanJourney,cleanMaterialChecks,type JourneyProgress} from '../wellbeing';
import type {
  BusinessCatalogItem,
  BusinessClient,
  BusinessData,
  BusinessExpense,
  BusinessOrder,
  CrochetUsageGoal,
  UserProject,
  UserProjectStatus,
  YarnStockItem,
} from '../types/crochet';

export interface CounterProject {
  id: string;
  name: string;
  rows: number;
  targetRows: number;
  recipeId?: string | null;
}

export interface StoredProgress {
  favorites: string[];
  completed: string[];
  recipeRows: Record<string, number>;
  recipeTimers: Record<string, number>;
  recipeSteps: Record<string, number>;
  lastRecipeId: string | null;
  standaloneCounters: CounterProject[];
  activeCounterId: string;
  onboardingCompleted: boolean;
  usageGoal: CrochetUsageGoal | null;
  myProjects: UserProject[];
  journey?: JourneyProgress|null;
  materialChecks?: Record<string,string[]>;
  business: BusinessData;
  updatedAt: string;
}

export const STORAGE_KEY = 'crocheteca_progress_v1';

export const EMPTY_BUSINESS_DATA: BusinessData = {
  orders: [],
  clients: [],
  yarnStock: [],
  expenses: [],
  catalog: [],
};

export const DEFAULT_PROGRESS: StoredProgress = {
  favorites: [],
  completed: [],
  recipeRows: {},
  recipeTimers: {},
  recipeSteps: {},
  lastRecipeId: null,
  standaloneCounters: [],
  activeCounterId: '',
  onboardingCompleted: false,
  usageGoal: null,
  myProjects: [],
    journey: null,
    materialChecks: {},
  business: {
    orders: [],
    clients: [],
    yarnStock: [],
    expenses: [],
    catalog: [],
  },
  updatedAt: '',
};

function sanitizeNumberRecord(value: unknown, minValue = 0): Record<string, number> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }
  const result: Record<string, number> = {};
  for (const [key, rawVal] of Object.entries(value)) {
    if (typeof rawVal === 'number' && Number.isFinite(rawVal)) {
      result[key] = Math.max(minValue, Math.floor(rawVal));
    }
  }
  return result;
}

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.length > 0);
}

function sanitizeUsageGoal(value: unknown): CrochetUsageGoal | null {
  if (value === 'aprendendo' || value === 'hobby' || value === 'negocio') {
    return value;
  }
  return null;
}

function sanitizeProjectStatus(value: unknown): UserProjectStatus {
  if (value === 'concluida' || value === 'pausada' || value === 'em_andamento') {
    return value;
  }
  return 'em_andamento';
}

function sanitizeMyProjects(value: unknown): UserProject[] {
  if (!Array.isArray(value)) return [];
  const valid: UserProject[] = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const candidate = item as Partial<UserProject>;
    if (typeof candidate.id !== 'string' || typeof candidate.name !== 'string') continue;
    valid.push({
      id: candidate.id,
      name: candidate.name,
      status: sanitizeProjectStatus(candidate.status),
      material: typeof candidate.material === 'string' ? candidate.material : '',
      color: typeof candidate.color === 'string' ? candidate.color : '',
      notes: typeof candidate.notes === 'string' ? candidate.notes : '',
      photoDataUrl:
        typeof candidate.photoDataUrl === 'string' && candidate.photoDataUrl.startsWith('data:image/')
          ? candidate.photoDataUrl
          : null,
      currentRows:
        typeof candidate.currentRows === 'number' && Number.isFinite(candidate.currentRows)
          ? Math.max(0, Math.floor(candidate.currentRows))
          : 0,
      targetRows:
        typeof candidate.targetRows === 'number' && Number.isFinite(candidate.targetRows)
          ? Math.max(1, Math.floor(candidate.targetRows))
          : 20,
      timeSpentSeconds:
        typeof candidate.timeSpentSeconds === 'number' && Number.isFinite(candidate.timeSpentSeconds)
          ? Math.max(0, Math.floor(candidate.timeSpentSeconds))
          : 0,
      linkedRecipeId: typeof candidate.linkedRecipeId === 'string' ? candidate.linkedRecipeId : null,
      createdAt:
        typeof candidate.createdAt === 'string' ? candidate.createdAt : new Date().toISOString(),
      updatedAt:
        typeof candidate.updatedAt === 'string' ? candidate.updatedAt : new Date().toISOString(),
    });
  }
  return valid;
}

function sanitizeBusinessData(value: unknown): BusinessData {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { orders: [], clients: [], yarnStock: [], expenses: [], catalog: [] };
  }
  const raw = value as Partial<BusinessData>;

  const orders: BusinessOrder[] = Array.isArray(raw.orders)
    ? raw.orders
        .filter((o): o is BusinessOrder => Boolean(o && typeof o.id === 'string' && typeof o.pieceName === 'string'))
        .map((o) => ({
          id: o.id,
          clientName: typeof o.clientName === 'string' ? o.clientName : '',
          clientPhone: typeof o.clientPhone === 'string' ? o.clientPhone : '',
          pieceName: o.pieceName,
          amount: typeof o.amount === 'number' && Number.isFinite(o.amount) ? Math.max(0, o.amount) : 0,
          materialCost:
            typeof o.materialCost === 'number' && Number.isFinite(o.materialCost)
              ? Math.max(0, o.materialCost)
              : 0,
          hoursWorked:
            typeof o.hoursWorked === 'number' && Number.isFinite(o.hoursWorked)
              ? Math.max(0, o.hoursWorked)
              : 0,
          dueDate: typeof o.dueDate === 'string' ? o.dueDate : '',
          status:
            o.status === 'orcamento' ||
            o.status === 'em_producao' ||
            o.status === 'pronta' ||
            o.status === 'entregue'
              ? o.status
              : 'em_producao',
          notes: typeof o.notes === 'string' ? o.notes : '',
          createdAt: typeof o.createdAt === 'string' ? o.createdAt : new Date().toISOString(),
        }))
    : [];

  const clients: BusinessClient[] = Array.isArray(raw.clients)
    ? raw.clients
        .filter((c): c is BusinessClient => Boolean(c && typeof c.id === 'string' && typeof c.name === 'string'))
        .map((c) => ({
          id: c.id,
          name: c.name,
          phone: typeof c.phone === 'string' ? c.phone : '',
          notes: typeof c.notes === 'string' ? c.notes : '',
          createdAt: typeof c.createdAt === 'string' ? c.createdAt : new Date().toISOString(),
        }))
    : [];

  const yarnStock: YarnStockItem[] = Array.isArray(raw.yarnStock)
    ? raw.yarnStock
        .filter((y): y is YarnStockItem => Boolean(y && typeof y.id === 'string' && typeof y.brand === 'string'))
        .map((y) => ({
          id: y.id,
          brand: y.brand,
          color: typeof y.color === 'string' ? y.color : '',
          texOrWeight: typeof y.texOrWeight === 'string' ? y.texOrWeight : '',
          quantitySkeins:
            typeof y.quantitySkeins === 'number' && Number.isFinite(y.quantitySkeins)
              ? Math.max(0, y.quantitySkeins)
              : 0,
          gramsPerSkein:
            typeof y.gramsPerSkein === 'number' && Number.isFinite(y.gramsPerSkein)
              ? Math.max(0, y.gramsPerSkein)
              : 200,
          minAlertSkeins:
            typeof y.minAlertSkeins === 'number' && Number.isFinite(y.minAlertSkeins)
              ? Math.max(0, y.minAlertSkeins)
              : 1,
        }))
    : [];

  const expenses: BusinessExpense[] = Array.isArray(raw.expenses)
    ? raw.expenses
        .filter((e): e is BusinessExpense => Boolean(e && typeof e.id === 'string' && typeof e.description === 'string'))
        .map((e) => ({
          id: e.id,
          description: e.description,
          category: typeof e.category === 'string' ? e.category : 'Outros',
          amount: typeof e.amount === 'number' && Number.isFinite(e.amount) ? Math.max(0, e.amount) : 0,
          date: typeof e.date === 'string' ? e.date : '',
        }))
    : [];

  const catalog: BusinessCatalogItem[] = Array.isArray(raw.catalog)
    ? raw.catalog
        .filter((item): item is BusinessCatalogItem => Boolean(item && typeof item.id === 'string' && typeof item.name === 'string'))
        .map((item) => ({
          id: item.id,
          name: item.name,
          description: typeof item.description === 'string' ? item.description : '',
          basePrice:
            typeof item.basePrice === 'number' && Number.isFinite(item.basePrice)
              ? Math.max(0, item.basePrice)
              : 0,
          estimatedHours:
            typeof item.estimatedHours === 'number' && Number.isFinite(item.estimatedHours)
              ? Math.max(0, item.estimatedHours)
              : 0,
        }))
    : [];

  return { orders, clients, yarnStock, expenses, catalog };
}

export function createEmptyProgress(): StoredProgress {
  return {
    favorites: [],
    completed: [],
    recipeRows: {},
    recipeTimers: {},
    recipeSteps: {},
    lastRecipeId: null,
    standaloneCounters: [],
    activeCounterId: '',
    onboardingCompleted: false,
    usageGoal: null,
    myProjects: [],
    journey: null,
    materialChecks: {},
    business: { orders: [], clients: [], yarnStock: [], expenses: [], catalog: [] },
    updatedAt: '',
  };
}

export function parseStoredProgress(raw: string | null): StoredProgress {
  if (!raw) {
    return createEmptyProgress();
  }

  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return createEmptyProgress();
    }

    const rawCounters = Array.isArray(parsed.standaloneCounters) ? parsed.standaloneCounters : [];
    const validCounters = rawCounters
      .filter(
        (c): c is CounterProject =>
          Boolean(c) &&
          typeof c === 'object' &&
          typeof (c as CounterProject).id === 'string' &&
          typeof (c as CounterProject).name === 'string' &&
          typeof (c as CounterProject).rows === 'number' &&
          typeof (c as CounterProject).targetRows === 'number'
      )
      .map((c) => ({
        id: c.id,
        name: c.name,
        rows: Math.max(0, Math.floor(c.rows)),
        targetRows: Math.max(1, Math.floor(c.targetRows)),
        recipeId: typeof c.recipeId === 'string' ? c.recipeId : null,
      }));

    const activeCounterId =
      typeof parsed.activeCounterId === 'string' &&
      validCounters.some((c) => c.id === parsed.activeCounterId)
        ? parsed.activeCounterId
        : validCounters[0]?.id ?? '';

    return {
      favorites: sanitizeStringArray(parsed.favorites),
      completed: sanitizeStringArray(parsed.completed),
      recipeRows: sanitizeNumberRecord(parsed.recipeRows, 0),
      recipeTimers: sanitizeNumberRecord(parsed.recipeTimers, 0),
      recipeSteps: sanitizeNumberRecord(parsed.recipeSteps, 1),
      lastRecipeId:
        typeof parsed.lastRecipeId === 'string' && parsed.lastRecipeId.length > 0
          ? parsed.lastRecipeId
          : null,
      standaloneCounters: validCounters,
      activeCounterId,
      onboardingCompleted: Boolean(parsed.onboardingCompleted),
      usageGoal: sanitizeUsageGoal(parsed.usageGoal),
      myProjects: sanitizeMyProjects(parsed.myProjects),
      journey: cleanJourney(parsed.journey),
      materialChecks: cleanMaterialChecks(parsed.materialChecks),
      business: sanitizeBusinessData(parsed.business),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return createEmptyProgress();
  }
}
