import { paymentMarket, internationalCheckoutHref } from './paymentMarket';
import { tr } from './i18n';
import {JourneyView} from './components/JourneyView';
import { BASIC_RECIPE_COUNT, isBasicReference } from './plans';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import './index.css';
import { MarketingTracking } from './tracking/MarketingTracking';
import { trackMeta } from './tracking/browser';
import { WifiOff } from 'lucide-react';
import { AboutAccessView } from './components/AboutAccessView';
import { AssistantView } from './components/AssistantView';
import { AuthGateView } from './components/AuthGateView';
import { BusinessView } from './components/BusinessView';
import { CrochetingModeView } from './components/CrochetingModeView';
import { CrochelaQuizView } from './components/CrochelaQuizView';
import { Header, type AppTab } from './components/Header';
import { HomeView } from './components/HomeView';
import { ExtrasView } from './components/ExtrasView';
import { CheckoutView } from './components/CheckoutView';
import { LearnView } from './components/LearnView';
import { LibraryView } from './components/LibraryView';
import { MyProjectsView } from './components/MyProjectsView';
import { OnboardingView } from './components/OnboardingView';
import { RecipeDetailView } from './components/RecipeDetailView';
import { SalesPageView } from './components/SalesPageView';
import { ThankYouView } from './components/ThankYouView';
import { Sidebar } from './components/Sidebar';
import { SurpriseModal } from './components/SurpriseModal';
import { ToolsView, type ToolsSubTab } from './components/ToolsView';
import { RECIPES } from './data/recipes';
import { recipeDisplayCopy } from './components/RecipeCard';
import { useAuthSession } from './hooks/useAuthSession';
import { useLocalProgress } from './hooks/useLocalProgress';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import type {
  CrochetUsageGoal,
  DifficultyLevel,
  Recipe,
  RecipeCategory,
  SortOption,
} from './types/crochet';
import {
  clampStepNumber,
  filterAndSortRecipes,
  pickSurpriseRecipe,
} from './utils/crochetLogic';

function normalizeRoutePath(pathname: string): string {
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned || '/';
}

export default function App() {
  const [trackingRoute, setTrackingRoute] = useState(()=>normalizeRoutePath(window.location.pathname));
  const [editingPrivacy, setEditingPrivacy] = useState(false);
  useEffect(() => {
    const update = () => {
      setTrackingRoute(normalizeRoutePath(window.location.pathname));
      setEditingPrivacy(false);
    };
    window.addEventListener('popstate', update);
    window.addEventListener('crochela:navigate', update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener('crochela:navigate', update);
    };
  }, []);
  return (
    <>
      <AppContent onOpenPrivacy={() => setEditingPrivacy(true)} />
      <MarketingTracking route={trackingRoute} editing={editingPrivacy} onClose={() => setEditingPrivacy(false)} />
    </>
  );
}

function AppContent({ onOpenPrivacy }: { onOpenPrivacy: () => void }) {
  const [routePath, setRoutePath] = useState<string>(() =>
    normalizeRoutePath(window.location.pathname)
  );
  const [activeTab, setActiveTab] = useState<AppTab>('inicio');
  const [activeToolsSubTab, setActiveToolsSubTab] = useState<ToolsSubTab>('contador');
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [isCrochetingMode, setIsCrochetingMode] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const isOnline = useOnlineStatus();
  const {
    session,
    loading: authLoading,
    login,
    register,
    recoverAccess,
    claimOrder,
    logout,
  } = useAuthSession();

  const isBasic = !session.isAdmin && isBasicReference(session.entitlement?.externalReference);
  const availableRecipes = useMemo(()=>isBasic?RECIPES.slice(0,BASIC_RECIPE_COUNT):RECIPES,[isBasic]);
  const autostartSkipOnboarding =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  useEffect(() => {
    const handlePopState = () => {
      setRoutePath(normalizeRoutePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (targetPath: string) => {
    const normalized = normalizeRoutePath(targetPath);
    if (normalizeRoutePath(window.location.pathname) !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setRoutePath(normalized);
    window.dispatchEvent(new Event('crochela:navigate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Library search, filter & sort state
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<RecipeCategory | 'Todas'>('Todas');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | 'Todas'>('Todas');
  const [sortBy, setSortBy] = useState<SortOption>('curadoria');
  const [onlyCurated, setOnlyCurated] = useState(false);

  // Surprise modal state
  const [surpriseRecipe, setSurpriseRecipe] = useState<Recipe | null>(null);

  const {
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
  } = useLocalProgress(session.hasPaidAccess);

  const filteredRecipes = useMemo(
    () =>
      filterAndSortRecipes(availableRecipes, {
        query,
        category: selectedCategory,
        difficulty: selectedDifficulty,
        sortBy,
        onlyCurated,
      }),
    [availableRecipes, query, selectedCategory, selectedDifficulty, sortBy, onlyCurated]
  );

  const favoriteRecipes = useMemo(
    () =>
      filterAndSortRecipes(availableRecipes, {
        query: '',
        category: 'Todas',
        difficulty: 'Todas',
        sortBy: 'curadoria',
        onlyFavorites: true,
        favoriteIds: progress.favorites,
      }),
    [availableRecipes, progress.favorites]
  );

  const selectedRecipe = useMemo(
    () => availableRecipes.find((r) => r.id === selectedRecipeId) ?? null,
    [availableRecipes, selectedRecipeId]
  );

  const lastRecipe = useMemo(
    () => availableRecipes.find((r) => r.id === progress.lastRecipeId) ?? null,
    [availableRecipes, progress.lastRecipeId]
  );

  const lastRecipeStep = lastRecipe
    ? clampStepNumber(progress.recipeSteps[lastRecipe.id] ?? 1, lastRecipe.steps.length)
    : 1;

  const lastRecipeRows = lastRecipe ? (progress.recipeRows[lastRecipe.id] ?? 0) : 0;

  const activeCustomProject = useMemo(
    () => progress.myProjects.find((p) => p.status === 'em_andamento') ?? null,
    [progress.myProjects]
  );

  const handleSelectTab = (tab: AppTab) => {
    setSelectedRecipeId(null);
    setIsCrochetingMode(false);
    setActiveTab(tab);
    setIsMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTool = (subTab: ToolsSubTab) => {
    setSelectedRecipeId(null);
    setIsCrochetingMode(false);
    setActiveTab('ferramentas');
    setActiveToolsSubTab(subTab);
    setIsMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRecipe = (recipeId: string) => {
    if (!availableRecipes.some(r=>r.id===recipeId)) return;
    markRecipeOpened(recipeId);
    setSelectedRecipeId(recipeId);
    setIsCrochetingMode(false);
    setSurpriseRecipe(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRecipesWithCategory = (category?: RecipeCategory) => {
    setSelectedRecipeId(null);
    setIsCrochetingMode(false);
    if (category) {
      setSelectedCategory(category);
    }
    setActiveTab('receitas');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSurprise = () => {
    const picked = pickSurpriseRecipe(availableRecipes, surpriseRecipe?.id ?? selectedRecipeId ?? undefined);
    setSurpriseRecipe(picked);
  };

  const handleResetFilters = () => {
    setQuery('');
    setSelectedCategory('Todas');
    setSelectedDifficulty('Todas');
    setSortBy('curadoria');
    setOnlyCurated(false);
  };

  const handleOpenFullscreenCounterFromRecipe = (recipe: Recipe) => {
    const existing = progress.standaloneCounters.find(
      (c) => c.recipeId === recipe.id || c.name === recipe.title
    );
    if (existing) {
      setActiveCounterId(existing.id);
      updateStandaloneCounter(existing.id, {
        rows: progress.recipeRows[recipe.id] ?? existing.rows,
        targetRows: recipe.targetRows,
        recipeId: recipe.id,
      });
    } else {
      addStandaloneCounter(recipe.title, recipe.targetRows, recipe.id);
    }
    setSelectedRecipeId(null);
    setIsCrochetingMode(false);
    setActiveTab('ferramentas');
    setActiveToolsSubTab('contador');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOnboardingGoal = (goal: CrochetUsageGoal) => {
    setOnboardingChoice(goal);
    if (goal === 'aprendendo') {
      setActiveTab('aprenda');
    } else if (goal === 'negocio') {
      setActiveTab('negocio');
    } else {
      setActiveTab('inicio');
    }
  };

  if (routePath === '/quiz') {
    return <CrochelaQuizView onOpenPrivacy={onOpenPrivacy} />;
  }

  if (routePath === '/checkout') {
    return <CheckoutView onNavigate={navigateTo} onOpenPrivacy={onOpenPrivacy} isAuthenticated={session.authenticated} hasPaidAccess={session.hasPaidAccess}
      onClaimApprovedOrder={async (orderId, orderToken)=>{await claimOrder({orderId,orderToken});}}
      onRegisterWithOrder={async payload=>{const result=await register(payload);if(!result.hasPaidAccess)throw Error('Não foi possível vincular a compra. Recupere pelo código do pedido.');}}
      onLoginWithOrder={async payload=>{const result=await login(payload);if(!result.hasPaidAccess)throw Error('Não foi possível vincular a compra. Recupere pelo código do pedido.');}} />;
  }

  if (routePath === '/obrigado') {
    return <ThankYouView onNavigate={navigateTo} />;
  }

  if (routePath === '/login' && (!session.authenticated || !session.hasPaidAccess)) {
    return (
      <AuthGateView
        session={session}
        loading={authLoading}
        onLogin={login}
        onRecoverAccess={recoverAccess}
        onLogout={logout}
        onGoToSalesPage={() => navigateTo('/')}
      />
    );
  }

  // Rota principal '/': página de vendas
  if (routePath !== '/app' && routePath !== '/login') {
    return (
      <SalesPageView
        onBackToApp={() => navigateTo('/app')}
        onOpenPrivacy={onOpenPrivacy}
        onNavigateToCheckout={() => {trackMeta('CheckoutClick',{content_ids:['crochela'],content_type:'product'},undefined,true);if(paymentMarket==='international')window.location.assign(internationalCheckoutHref());else navigateTo('/checkout');}}
        isAuthenticated={session.authenticated}
        hasPaidAccess={session.hasPaidAccess}
      />
    );
  }

  // Bloqueio real de acesso pago na rota /app
  if (authLoading || !session.authenticated || !session.hasPaidAccess) {
    return (
      <AuthGateView
        session={session}
        loading={authLoading}
        onLogin={login}
        onRecoverAccess={recoverAccess}
        onLogout={logout}
        onGoToSalesPage={() => navigateTo('/')}
      />
    );
  }

  // Primeira entrada: pergunta leve e pulável sobre como usa o crochê
  if (!progress.onboardingCompleted && !autostartSkipOnboarding) {
    return (
      <div className="min-h-screen bg-[#FFF9F3] text-[#352A30]">
        <OnboardingView
          userName={session.user?.name}
          onSelectGoal={handleSelectOnboardingGoal}
          onSkip={() => setOnboardingChoice(null)}
        />
      </div>
    );
  }

  return (
    <div className="crochela-workspace min-h-screen flex flex-col lg:flex-row bg-[#FFF9F3] text-[#352A30]">
      <Sidebar
        activeTab={activeTab}
        activeToolsSubTab={activeToolsSubTab}
        hasSelectedRecipe={selectedRecipe !== null}
        totalRecipesCount={availableRecipes.length}
        myProjectsCount={progress.myProjects.length}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onSelectTab={handleSelectTab}
        onSelectTool={handleSelectTool}
        onOpenSurprise={handleOpenSurprise}
        onOpenSalesPage={() => navigateTo('/')}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {!isCrochetingMode && <Header
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onOpenSurprise={handleOpenSurprise}
          isSidebarOpen={isMobileSidebarOpen}
          onOpenSidebar={() => setIsMobileSidebarOpen(true)}
        />}

        {!isOnline && (
          <div
            role="status"
            className="bg-[#FFF8EB] border-b border-[#E7C88B] px-4 py-2 text-xs sm:text-sm text-[#6B420B] flex items-center justify-center gap-2"
          >
            <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{tr("Você está sem internet. Suas receitas salvas e contadores continuam funcionando no aparelho.", "No tienes conexión. Tus patrones guardados y los contadores siguen funcionando en este dispositivo.")}</span>
          </div>
        )}

        <main className="flex-1 pb-28 lg:pb-12">
          {isBasic && <div className="m-3 rounded-xl border border-[#EBDDE2] bg-[#F7E4E9] p-3 text-sm flex flex-wrap items-center justify-between gap-2"><span>{tr("Você está no Crochela Básico · 32 receitas iniciais", "Tienes Crochela Básico · 32 patrones iniciales")}</span><a href="/checkout?plan=complete" className="font-bold underline text-[#78374F]">{tr("Conhecer o Completo", "Ver el plan Completo")}</a></div>}
          {!selectedRecipe && (activeTab==='inicio'||activeTab==='receitas') && <section className="mx-auto max-w-6xl px-4 pt-4 space-y-3">
            {lastRecipe&&!progress.completed.includes(lastRecipe.id)&&<button type="button" onClick={()=>{handleOpenRecipe(lastRecipe.id);setIsCrochetingMode(true)}} className="w-full flex items-center gap-3 rounded-2xl border border-[#EBDDE2] bg-white p-3 text-left"><img src={lastRecipe.imageUrl} alt="" className="size-16 rounded-lg object-cover"/><span className="min-w-0 flex-1"><span className="block font-bold text-[#78374F]">{tr("Continue de onde parou", "Retoma donde te quedaste")}</span><span className="block text-sm">{recipeDisplayCopy(lastRecipe).title}{tr(" · Passo ", " · Paso ")}{lastRecipeStep}{tr(" · Carreira ", " · Vuelta ")}{lastRecipeRows}</span></span><span className="font-bold text-[#78374F]">Continuar ›</span></button>}
            <button type="button" onClick={()=>handleSelectTab('jornada')} className="w-full flex flex-wrap gap-2 items-center justify-between rounded-2xl border border-[#EBDDE2] bg-[#F7E4E9] p-4 text-left"><span><span className="block font-bold text-[#78374F]">{tr('Minha jornada e conquistas', 'Mi camino y logros')}</span><span className="block text-sm text-[#352A30]">{tr('Seu desafio de 7 dias, álbum de peças e opinião.', 'Tu reto de 7 días, álbum de proyectos y comentarios.')}</span></span><span className="font-bold text-[#78374F]">{tr('Abrir ›', 'Abrir ›')}</span></button>
          </section>}
          {selectedRecipe && isCrochetingMode ? (
            <CrochetingModeView
              localVoiceOnly={isBasic}
              recipe={selectedRecipe}
              currentStepNumber={progress.recipeSteps[selectedRecipe.id] ?? 1}
              rowCount={progress.recipeRows[selectedRecipe.id] ?? 0}
              timerSeconds={progress.recipeTimers[selectedRecipe.id] ?? 0}
              onExit={() => setIsCrochetingMode(false)}
              onChangeStep={(stepNumber) => setRecipeStep(selectedRecipe.id, stepNumber)}
              onChangeRowCount={(rows) => setRecipeRowCount(selectedRecipe.id, rows)}
              onChangeTimerSeconds={(secs) => setRecipeTimerSeconds(selectedRecipe.id, secs)}
            />
          ) : selectedRecipe ? (
            <RecipeDetailView
              checkedMaterials={progress.materialChecks?.[selectedRecipe.id]??[]}
              onToggleMaterial={item=>toggleMaterial(selectedRecipe.id,item)}
              localVoiceOnly={isBasic}
              recipe={selectedRecipe}
              isFavorite={progress.favorites.includes(selectedRecipe.id)}
              isCompleted={progress.completed.includes(selectedRecipe.id)}
              currentStepNumber={progress.recipeSteps[selectedRecipe.id] ?? 1}
              rowCount={progress.recipeRows[selectedRecipe.id] ?? 0}
              timerSeconds={progress.recipeTimers[selectedRecipe.id] ?? 0}
              onBack={() => setSelectedRecipeId(null)}
              onStartCrocheting={() => setIsCrochetingMode(true)}
              onToggleFavorite={() => toggleFavorite(selectedRecipe.id)}
              onToggleCompleted={() => toggleCompleted(selectedRecipe.id)}
              onChangeStep={(stepNumber) => setRecipeStep(selectedRecipe.id, stepNumber)}
              onChangeRowCount={(rows) => setRecipeRowCount(selectedRecipe.id, rows)}
              onChangeTimerSeconds={(secs) => setRecipeTimerSeconds(selectedRecipe.id, secs)}
              onOpenFullscreenCounter={() => handleOpenFullscreenCounterFromRecipe(selectedRecipe)}
            />
          ) : activeTab === 'jornada' ? (
            <JourneyView key={session.user?.id} recipes={availableRecipes} journey={progress.journey??null} onUpdate={setJourney} onOpenRecipe={handleOpenRecipe} projects={progress.myProjects} onProjects={()=>handleSelectTab('minhas-pecas')} onLearn={()=>handleSelectTab('aprenda')} isAdmin={Boolean(session.isAdmin)}/>
          ) : activeTab === 'inicio' ? (
            <HomeView
              userName={session.user?.name}
              usageGoal={progress.usageGoal}
              lastRecipe={lastRecipe}
              lastRecipeStep={lastRecipeStep}
              lastRecipeRows={lastRecipeRows}
              activeCustomProject={activeCustomProject}
              totalRecipesCount={availableRecipes.length}
              onContinueRecipe={(id) => {
                markRecipeOpened(id);
                setSelectedRecipeId(id);
                setIsCrochetingMode(true);
              }}
              onOpenRecipes={handleOpenRecipesWithCategory}
              onOpenPriceCalculator={() => handleSelectTool('preco')}
              onOpenRowCounter={() => handleSelectTool('contador')}
              onOpenLearn={() => handleSelectTab('aprenda')}
              onOpenMyProjects={() => handleSelectTab('minhas-pecas')}
              onOpenBusiness={() => handleSelectTab('negocio')}
              onOpenAssistant={() => handleSelectTab('assistente')}
            />
          ) : activeTab === 'receitas' ? (
            <LibraryView
              mode="biblioteca"
              recipes={filteredRecipes}
              totalRecipesCount={availableRecipes.length}
              lastRecipe={lastRecipe}
              lastRecipeStep={lastRecipeStep}
              lastRecipeRows={lastRecipeRows}
              query={query}
              onQueryChange={setQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedDifficulty={selectedDifficulty}
              onDifficultyChange={setSelectedDifficulty}
              sortBy={sortBy}
              onSortChange={setSortBy}
              onlyCurated={onlyCurated}
              onToggleCurated={() => setOnlyCurated((v) => !v)}
              favoriteIds={progress.favorites}
              completedIds={progress.completed}
              recipeRows={progress.recipeRows}
              recipeSteps={progress.recipeSteps}
              onOpenRecipe={handleOpenRecipe}
              onToggleFavorite={toggleFavorite}
              onOpenSurprise={handleOpenSurprise}
              onGoToLibrary={() => handleSelectTab('receitas')}
              onResetFilters={handleResetFilters}
            />
          ) : activeTab === 'minhas-pecas' ? (
            <MyProjectsView
              projects={progress.myProjects}
              favoriteRecipes={favoriteRecipes}
              favoriteIds={progress.favorites}
              completedIds={progress.completed}
              recipeRows={progress.recipeRows}
              recipeSteps={progress.recipeSteps}
              onAddProject={addProject}
              onUpdateProject={updateProject}
              onDeleteProject={deleteProject}
              onOpenRecipe={handleOpenRecipe}
              onToggleFavorite={toggleFavorite}
              onGoToRecipes={() => handleSelectTab('receitas')}
            />
          ) : activeTab === 'ferramentas' ? (
            <ToolsView
              activeSubTab={activeToolsSubTab}
              onSelectSubTab={setActiveToolsSubTab}
              counters={progress.standaloneCounters}
              activeCounterId={progress.activeCounterId}
              onSelectCounter={setActiveCounterId}
              onUpdateCounter={updateStandaloneCounter}
              onAddCounter={addStandaloneCounter}
              recipes={availableRecipes}
              recipeRows={progress.recipeRows}
              lastRecipeId={progress.lastRecipeId}
              onChangeRecipeRowCount={setRecipeRowCount}
              onOpenBusinessPricing={() => handleSelectTab('negocio')}
            />
          ) : activeTab === 'aprenda' ? (
            <LearnView />
          ) : activeTab === 'negocio' ? (
            <BusinessView
              business={progress.business}
              onUpdateBusiness={updateBusinessData}
            />
          ) : activeTab === 'extras' ? (
            <ExtrasView />
          ) : activeTab === 'assistente' ? (
            isBasic ? <section className="mx-auto max-w-lg p-6 text-center space-y-4"><h2 className="font-bold text-xl text-[#78374F]">{tr("Assistente exclusivo do Crochela Completo", "Asistente exclusivo del plan Crochela Completo")}</h2><p>{tr("Desbloqueie todas as coleções, voz neural e assistente de IA com o plano completo.", "Accede a todas las colecciones, la voz neuronal y el asistente de IA con el plan Completo.")}</p><a href="/checkout?plan=complete" className="block rounded-xl bg-[#AD526F] p-3 font-bold text-white">{tr("Conhecer o plano completo", "Ver el plan Completo")}</a></section> : <AssistantView />
          ) : (
            <AboutAccessView
              user={session.user}
              entitlement={session.entitlement}
              syncStatus={syncStatus}
              lastSyncedAt={lastSyncedAt}
              onExportBackup={exportBackupJson}
              onImportBackup={importBackupJson}
              onLogout={logout}
            />
          )}
        </main>

        <footer className="hidden lg:block border-t border-[#EBDDE2] bg-white pb-8 pt-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#786B72]">
            <div>
              <span className="font-display font-bold text-[#78374F] text-base">Crochela</span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums">
                {availableRecipes.length}{tr(" receitas em passo a passo no navegador", " patrones paso a paso en el navegador")}</span>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => handleSelectTab('inicio')}
                className="hover:text-[#352A30] cursor-pointer"
              >{tr("Início", "Inicio")}</button>
              <button
                type="button"
                onClick={() => handleSelectTab('receitas')}
                className="hover:text-[#352A30] cursor-pointer"
              >{tr("Receitas", "Patrones")}</button>
              <button
                type="button"
                onClick={() => handleSelectTab('minhas-pecas')}
                className="hover:text-[#352A30] cursor-pointer"
              >{tr("Minhas peças", "Mis piezas")}</button>
              <button
                type="button"
                onClick={() => handleSelectTab('aprenda')}
                className="hover:text-[#352A30] cursor-pointer"
              >{tr("Aprenda Crochê", "Aprende crochet")}</button>
              <button
                type="button"
                onClick={() => handleSelectTab('negocio')}
                className="hover:text-[#352A30] cursor-pointer"
              >{tr("Meu Negócio", "Mi negocio")}</button>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/');
                }}
                className="hover:text-[#352A30] font-medium text-[#78374F]"
              >{tr("Página de vendas", "Página de compra")}</a>
            </div>
          </div>
        </footer>

        <SurpriseModal
          recipe={surpriseRecipe}
          onClose={() => setSurpriseRecipe(null)}
          onRedraw={handleOpenSurprise}
          onAccept={handleOpenRecipe}
        />
      </div>
    </div>
  );
}
