import {cleanJourney,type JourneyProgress} from '../wellbeing';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { BusinessData, CrochetUsageGoal, UserProject } from '../types/crochet';
import {
  createEmptyProgress,
  parseStoredProgress,
  STORAGE_KEY,
  type CounterProject,
  type StoredProgress,
} from '../utils/progressStorage';

export type { CounterProject, StoredProgress };

function loadProgress(): StoredProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return parseStoredProgress(raw);
  } catch {
    return createEmptyProgress();
  }
}

function mergeProgressData(local: StoredProgress, remoteRaw: unknown): StoredProgress {
  const remote = parseStoredProgress(JSON.stringify(remoteRaw));
  const remoteTime = remote.updatedAt ? Date.parse(remote.updatedAt) : 0;
  const localTime = local.updatedAt ? Date.parse(local.updatedAt) : 0;

  // Se o local está vazio e o remoto tem conteúdo, ou remoto é mais recente, prefere remoto preservando progresso maior
  const localHasAnyData =
    local.favorites.length > 0 ||
    local.completed.length > 0 ||
    Object.keys(local.recipeRows).length > 0 ||
    local.myProjects.length > 0 || Boolean(local.journey) || Object.keys(local.materialChecks??{}).length>0 ||
    local.business.orders.length > 0;

  if (!localHasAnyData || remoteTime > localTime) {
    return {
      ...remote,
      favorites: Array.from(new Set([...remote.favorites, ...local.favorites])),
      completed: Array.from(new Set([...remote.completed, ...local.completed])),
      recipeRows: { ...local.recipeRows, ...remote.recipeRows },
      recipeSteps: { ...local.recipeSteps, ...remote.recipeSteps },
      recipeTimers: { ...local.recipeTimers, ...remote.recipeTimers },
      onboardingCompleted: remote.onboardingCompleted || local.onboardingCompleted,
      usageGoal: remote.usageGoal ?? local.usageGoal,
      journey: remote.journey ?? local.journey ?? null,
      materialChecks: {...local.materialChecks,...remote.materialChecks},
    };
  }

  return local;
}

export function useLocalProgress(canSyncCloud = false) {
  const [progress, setProgress] = useState<StoredProgress>(() => loadProgress());
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const hasHydratedCloudRef = useRef(false);

  // Salva imediatamente no aparelho sempre que houver alteração
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota errors
    }
  }, [progress]);

  // Busca estado salvo na conta quando o acesso pago está ativo
  useEffect(() => {
    if (!canSyncCloud) {
      hasHydratedCloudRef.current = false;
      return;
    }

    let cancelled = false;
    setSyncStatus('syncing');
    void (async () => {
      try {
        const res = await fetch('/api/app/sync', {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (!res.ok || cancelled) {
          setSyncStatus('error');
          return;
        }
        const json = (await res.json()) as { data: unknown; updatedAt: string | null };
        if (json.data) {
          setProgress((prev) => mergeProgressData(prev, json.data));
        }
        if (json.updatedAt) {
          setLastSyncedAt(json.updatedAt);
        }
        hasHydratedCloudRef.current = true;
        setSyncStatus('synced');
      } catch {
        if (!cancelled) {
          setSyncStatus('error');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [canSyncCloud]);

  // Sincronização em segundo plano com debounce de 1.2s
  useEffect(() => {
    if (!canSyncCloud || !hasHydratedCloudRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSyncStatus('syncing');
      void fetch('/api/app/sync', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ data: progress }),
      })
        .then(async (res) => {
          if (!res.ok) {
            setSyncStatus('error');
            return;
          }
          const json = (await res.json()) as { updatedAt?: string };
          if (json.updatedAt) {
            setLastSyncedAt(json.updatedAt);
          }
          setSyncStatus('synced');
        })
        .catch(() => {
          setSyncStatus('error');
        });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [canSyncCloud, progress]);

  const updateWithTimestamp = useCallback(
    (updater: (prev: StoredProgress) => StoredProgress) => {
      setProgress((prev) => ({
        ...updater(prev),
        updatedAt: new Date().toISOString(),
      }));
    },
    []
  );

  const setJourney=useCallback((journey:JourneyProgress)=>updateWithTimestamp(prev=>({...prev,journey:cleanJourney(journey)})),[updateWithTimestamp]);
  const toggleMaterial=useCallback((recipeId:string,item:string)=>updateWithTimestamp(prev=>{const checks=prev.materialChecks??{};const old=checks[recipeId]??[];return {...prev,materialChecks:{...checks,[recipeId]:old.includes(item)?old.filter(s=>s!==item):[...old,item]}}}),[updateWithTimestamp]);

  const toggleFavorite = useCallback(
    (recipeId: string) => {
      updateWithTimestamp((prev) => {
        const exists = prev.favorites.includes(recipeId);
        return {
          ...prev,
          favorites: exists
            ? prev.favorites.filter((id) => id !== recipeId)
            : [...prev.favorites, recipeId],
        };
      });
    },
    [updateWithTimestamp]
  );

  const toggleCompleted = useCallback(
    (recipeId: string) => {
      updateWithTimestamp((prev) => {
        const exists = prev.completed.includes(recipeId);
        return {
          ...prev,
          completed: exists
            ? prev.completed.filter((id) => id !== recipeId)
            : [...prev.completed, recipeId],
        };
      });
    },
    [updateWithTimestamp]
  );

  const setRecipeStep = useCallback(
    (recipeId: string, stepNumber: number) => {
      const safeStep = Math.max(1, Math.floor(stepNumber));
      updateWithTimestamp((prev) => ({
        ...prev,
        lastRecipeId: recipeId,
        recipeSteps: {
          ...prev.recipeSteps,
          [recipeId]: safeStep,
        },
      }));
    },
    [updateWithTimestamp]
  );

  const markRecipeOpened = useCallback(
    (recipeId: string) => {
      updateWithTimestamp((prev) => ({
        ...prev,
        lastRecipeId: recipeId,
        recipeSteps: {
          ...prev.recipeSteps,
          [recipeId]: prev.recipeSteps[recipeId] ?? 1,
        },
      }));
    },
    [updateWithTimestamp]
  );

  const setRecipeRowCount = useCallback(
    (recipeId: string, rows: number) => {
      const safeRows = Math.max(0, Math.floor(rows));
      updateWithTimestamp((prev) => ({
        ...prev,
        lastRecipeId: recipeId,
        recipeRows: {
          ...prev.recipeRows,
          [recipeId]: safeRows,
        },
        // Mantém contadores vinculados em perfeita sincronia
        standaloneCounters: prev.standaloneCounters.map((c) =>
          c.recipeId === recipeId ? { ...c, rows: safeRows } : c
        ),
      }));
    },
    [updateWithTimestamp]
  );

  const setRecipeTimerSeconds = useCallback(
    (recipeId: string, seconds: number) => {
      const safeSeconds = Math.max(0, Math.floor(seconds));
      updateWithTimestamp((prev) => ({
        ...prev,
        recipeTimers: {
          ...prev.recipeTimers,
          [recipeId]: safeSeconds,
        },
      }));
    },
    [updateWithTimestamp]
  );

  const setActiveCounterId = useCallback(
    (id: string) => {
      updateWithTimestamp((prev) => ({ ...prev, activeCounterId: id }));
    },
    [updateWithTimestamp]
  );

  const updateStandaloneCounter = useCallback(
    (id: string, patch: Partial<CounterProject>) => {
      updateWithTimestamp((prev) => {
        const target = prev.standaloneCounters.find((c) => c.id === id);
        const nextRows =
          typeof patch.rows === 'number' ? Math.max(0, Math.floor(patch.rows)) : undefined;
        const nextRecipeRows =
          target?.recipeId && nextRows !== undefined
            ? { ...prev.recipeRows, [target.recipeId]: nextRows }
            : prev.recipeRows;

        return {
          ...prev,
          recipeRows: nextRecipeRows,
          standaloneCounters: prev.standaloneCounters.map((c) =>
            c.id === id ? { ...c, ...patch } : c
          ),
        };
      });
    },
    [updateWithTimestamp]
  );

  const addStandaloneCounter = useCallback(
    (name: string, targetRows = 20, recipeId: string | null = null) => {
      const newCounter: CounterProject = {
        id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: name.trim() || 'Nova Peça',
        rows: 0,
        targetRows: Math.max(1, targetRows),
        recipeId,
      };
      updateWithTimestamp((prev) => {
        const initialRows = recipeId ? prev.recipeRows[recipeId] ?? 0 : 0;
        const created = { ...newCounter, rows: initialRows };
        return {
          ...prev,
          standaloneCounters: [...prev.standaloneCounters, created],
          activeCounterId: created.id,
        };
      });
    },
    [updateWithTimestamp]
  );

  const setOnboardingChoice = useCallback(
    (usageGoal: CrochetUsageGoal | null) => {
      updateWithTimestamp((prev) => ({
        ...prev,
        onboardingCompleted: true,
        usageGoal,
      }));
    },
    [updateWithTimestamp]
  );

  const addProject = useCallback(
    (projectInput: Omit<UserProject, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: UserProject = {
        ...projectInput,
        id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        createdAt: now,
        updatedAt: now,
      };
      updateWithTimestamp((prev) => ({
        ...prev,
        myProjects: [created, ...prev.myProjects],
      }));
      return created;
    },
    [updateWithTimestamp]
  );

  const updateProject = useCallback(
    (projectId: string, patch: Partial<UserProject>) => {
      const now = new Date().toISOString();
      updateWithTimestamp((prev) => ({
        ...prev,
        myProjects: prev.myProjects.map((p) =>
          p.id === projectId ? { ...p, ...patch, updatedAt: now } : p
        ),
      }));
    },
    [updateWithTimestamp]
  );

  const deleteProject = useCallback(
    (projectId: string) => {
      updateWithTimestamp((prev) => ({
        ...prev,
        myProjects: prev.myProjects.filter((p) => p.id !== projectId),
      }));
    },
    [updateWithTimestamp]
  );

  const updateBusinessData = useCallback(
    (updater: (prev: BusinessData) => BusinessData) => {
      updateWithTimestamp((prev) => ({
        ...prev,
        business: updater(prev.business),
      }));
    },
    [updateWithTimestamp]
  );

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(
      {
        version: 2,
        exportedAt: new Date().toISOString(),
        progress,
      },
      null,
      2
    );
  }, [progress]);

  const importBackupJson = useCallback((rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as { progress?: unknown } | Record<string, unknown>;
      const payload =
        parsed && typeof parsed === 'object' && 'progress' in parsed ? parsed.progress : parsed;
      const sanitized = parseStoredProgress(JSON.stringify(payload));
      setProgress({
        ...sanitized,
        updatedAt: new Date().toISOString(),
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    progress,
    syncStatus,
    lastSyncedAt,
    setJourney,
    toggleMaterial,
    toggleFavorite,
    toggleCompleted,
    setRecipeStep,
    markRecipeOpened,
    setRecipeRowCount,
    setRecipeTimerSeconds,
    setActiveCounterId,
    updateStandaloneCounter,
    addStandaloneCounter,
    setOnboardingChoice,
    addProject,
    updateProject,
    deleteProject,
    updateBusinessData,
    exportBackupJson,
    importBackupJson,
  };
}
