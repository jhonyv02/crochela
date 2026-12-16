import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  Edit3,
  Heart,
  Minus,
  PauseCircle,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { Recipe, UserProject, UserProjectStatus } from '../types/crochet';
import { tr } from '../i18n';
import { formatDuration } from '../utils/crochetLogic';
import { compressImageFileToDataUrl } from '../utils/imageUpload';
import { RecipeCard } from './RecipeCard';
import { RecipeImage } from './RecipeImage';

interface MyProjectsViewProps {
  projects: UserProject[];
  favoriteRecipes: Recipe[];
  favoriteIds: string[];
  completedIds: string[];
  recipeRows: Record<string, number>;
  recipeSteps: Record<string, number>;
  onAddProject: (input: Omit<UserProject, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateProject: (id: string, patch: Partial<UserProject>) => void;
  onDeleteProject: (id: string) => void;
  onOpenRecipe: (recipeId: string) => void;
  onToggleFavorite: (recipeId: string) => void;
  onGoToRecipes: () => void;
}

type ProjectsTab = UserProjectStatus | 'favoritas';

const TABS: { id: ProjectsTab; label: string }[] = [
  { id: 'em_andamento', label: tr("Em andamento", "En curso") },
  { id: 'concluida', label: tr("Concluídas", "Terminadas") },
  { id: 'pausada', label: tr("Pausadas", "En pausa") },
  { id: 'favoritas', label: 'Favoritas' },
];

export const MyProjectsView: React.FC<MyProjectsViewProps> = ({
  projects,
  favoriteRecipes,
  favoriteIds,
  completedIds,
  recipeRows,
  recipeSteps,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  onOpenRecipe,
  onToggleFavorite,
  onGoToRecipes,
}) => {
  const [activeTab, setActiveTab] = useState<ProjectsTab>('em_andamento');
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteProject, setConfirmDeleteProject] = useState<UserProject | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [status, setStatus] = useState<UserProjectStatus>('em_andamento');
  const [material, setMaterial] = useState('');
  const [color, setColor] = useState('');
  const [targetRows, setTargetRows] = useState(20);
  const [currentRows, setCurrentRows] = useState(0);
  const [timeMinutes, setTimeMinutes] = useState(0);
  const [notes, setNotes] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const openCreateForm = () => {
    setEditingId(null);
    setName('');
    setStatus(activeTab === 'favoritas' ? 'em_andamento' : activeTab);
    setMaterial('');
    setColor('');
    setTargetRows(20);
    setCurrentRows(0);
    setTimeMinutes(0);
    setNotes('');
    setPhotoDataUrl(null);
    setPhotoError(null);
    setShowFormModal(true);
  };

  const openEditForm = (project: UserProject) => {
    setEditingId(project.id);
    setName(project.name);
    setStatus(project.status);
    setMaterial(project.material);
    setColor(project.color);
    setTargetRows(project.targetRows);
    setCurrentRows(project.currentRows);
    setTimeMinutes(Math.round(project.timeSpentSeconds / 60));
    setNotes(project.notes);
    setPhotoDataUrl(project.photoDataUrl);
    setPhotoError(null);
    setShowFormModal(true);
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, 720, 0.78);
      setPhotoDataUrl(compressed.dataUrl);
    } catch (err) {
      setPhotoError(tr(
        err instanceof Error ? err.message : 'Não foi possível carregar essa foto.',
        'No se pudo cargar esta foto.',
      ));
    }
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload = {
      name: name.trim(),
      status,
      material: material.trim(),
      color: color.trim(),
      notes: notes.trim(),
      photoDataUrl,
      currentRows: Math.max(0, Math.floor(currentRows)),
      targetRows: Math.max(1, Math.floor(targetRows)),
      timeSpentSeconds: Math.max(0, Math.round(timeMinutes * 60)),
      linkedRecipeId: null,
    };

    if (editingId) {
      onUpdateProject(editingId, payload);
    } else {
      onAddProject(payload);
    }
    setShowFormModal(false);
  };

  const visibleProjects =
    activeTab === 'favoritas' ? [] : projects.filter((p) => p.status === activeTab);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBDDE2] pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#78374F]">
            {tr("Minhas peças", "Mis piezas")}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-[#786B72]">
            {tr("Acompanhe seus projetos próprios com foto, fio, cor, tempo e anotações.", "Organiza tus proyectos con fotos, hilo, color, tiempo y notas.")}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="min-h-[48px] px-5 py-3 rounded-2xl bg-[#AD526F] text-white text-sm font-bold hover:bg-[#78374F] inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{tr("Criar nova peça", "Crear una pieza")}</span>
        </button>
      </div>

      {/* Abas */}
      <div
        role="tablist"
        aria-label={tr("Filtrar minhas peças", "Filtrar mis piezas")}
        className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-[#EBDDE2]"
      >
        {TABS.map((tab) => {
          const count =
            tab.id === 'favoritas'
              ? favoriteRecipes.length
              : projects.filter((p) => p.status === tab.id).length;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === tab.id ? 'bg-white text-[#78374F] shadow-xs' : 'text-[#786B72]'
              }`}
            >
              <span>{tab.label}</span>
              <span className="font-mono text-xs tabular-nums">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Aba Favoritas exibe receitas salvas */}
      {activeTab === 'favoritas' ? (
        favoriteRecipes.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EBDDE2] p-8 text-center max-w-xl mx-auto space-y-4">
            <Heart className="w-8 h-8 text-[#78374F] mx-auto" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-[#78374F]">
              {tr("Nenhuma receita favoritada ainda", "Todavía no tienes patrones favoritos")}
            </h2>
            <p className="text-sm sm:text-base text-[#786B72]">
              {tr("Toque no coração em qualquer receita da biblioteca para salvá-la aqui.", "Toca el corazón en cualquier patrón de la biblioteca para guardarlo aquí.")}
            </p>
            <button
              type="button"
              onClick={onGoToRecipes}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#AD526F] text-white text-sm font-bold hover:bg-[#78374F] cursor-pointer"
            >
              {tr("Ver receitas", "Ver patrones")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {favoriteRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                isFavorite={favoriteIds.includes(recipe.id)}
                isCompleted={completedIds.includes(recipe.id)}
                savedRows={recipeRows[recipe.id] ?? 0}
                savedStep={recipeSteps[recipe.id] ?? 0}
                onOpenRecipe={onOpenRecipe}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        )
      ) : visibleProjects.length === 0 ? (
        <div
          data-testid="my-projects-empty"
          className="bg-white rounded-3xl border border-[#EBDDE2] p-8 sm:p-10 text-center max-w-xl mx-auto space-y-4"
        >
          <h2 className="font-display text-2xl font-bold text-[#78374F]">
            {activeTab === 'em_andamento'
              ? tr("Você ainda não criou peças personalizadas", "Todavía no has creado ninguna pieza")
              : activeTab === 'concluida'
                ? tr("Nenhuma peça marcada como concluída", "No tienes piezas marcadas como terminadas")
                : tr("Nenhuma peça pausada", "No tienes piezas en pausa")}
          </h2>
          <p className="text-sm sm:text-base text-[#786B72]">
            {tr("Cadastre suas peças próprias com foto, nome do fio, cor, anotações e contador de carreiras — nada de projetos fictícios ocupando espaço.", "Registra tus piezas con foto, nombre del hilo, color, notas y contador de vueltas, sin proyectos ficticios.")}
          </p>
          <button
            type="button"
            onClick={openCreateForm}
            className="min-h-[48px] px-6 py-3 rounded-xl bg-[#AD526F] text-white text-sm font-bold hover:bg-[#78374F] cursor-pointer"
          >
            {tr("Criar minha primeira peça", "Crear mi primera pieza")}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleProjects.map((project) => {
            const pct = Math.min(
              100,
              Math.round((project.currentRows / Math.max(1, project.targetRows)) * 100)
            );
            return (
              <article
                key={project.id}
                className="bg-white rounded-3xl border border-[#EBDDE2] overflow-hidden flex flex-col justify-between"
              >
                {project.photoDataUrl && (
                  <div className="aspect-[16/9] bg-[#F7E4E9] border-b border-[#EBDDE2]">
                    <RecipeImage
                      src={project.photoDataUrl}
                      alt={tr(`Foto do projeto ${project.name}`, `Foto de la pieza ${project.name}`)}
                      title={project.name}
                      className="w-full h-full"
                    />
                  </div>
                )}

                <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#786B72]">
                          {project.material || tr("Fio não informado", "Hilo sin especificar")}
                          {project.color ? tr(` · Cor ${project.color}`, ` · Color ${project.color}`) : ''}
                        </p>
                        <h2 className="mt-0.5 font-display text-xl font-bold text-[#78374F]">
                          {project.name}
                        </h2>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditForm(project)}
                          aria-label={`Editar ${project.name}`}
                          className="min-h-[40px] min-w-[40px] rounded-xl text-[#786B72] hover:text-[#352A30] hover:bg-[#F7E4E9] flex items-center justify-center cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteProject(project)}
                          aria-label={tr(`Excluir ${project.name}`, `Eliminar ${project.name}`)}
                          className="min-h-[40px] min-w-[40px] rounded-xl text-[#991B1B] hover:bg-[#FEF2F2] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {project.notes && (
                      <p className="text-sm text-[#786B72] leading-relaxed">{project.notes}</p>
                    )}

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-[#786B72] tabular-nums">
                        <span>
                          {tr("Carreiras:", "Vueltas:")} <strong className="text-[#352A30]">{project.currentRows}</strong>{' '}
                          / {project.targetRows} ({pct}%)
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          {formatDuration(project.timeSpentSeconds)}
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-[#FFF9F3] overflow-hidden">
                        <div
                          className="h-full bg-[#71967C] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-2 border-t border-[#EBDDE2]">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateProject(project.id, {
                            currentRows: Math.max(0, project.currentRows - 1),
                          })
                        }
                        aria-label={tr(`Voltar carreira em ${project.name}`, `Restar una vuelta en ${project.name}`)}
                        className="min-h-[44px] min-w-[48px] px-3 rounded-xl border border-[#EBDDE2] bg-[#FFF9F3] text-[#352A30] flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateProject(project.id, { currentRows: project.currentRows + 1 })
                        }
                        className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#AD526F] text-white text-sm font-bold hover:bg-[#78374F] cursor-pointer"
                      >
                        {tr("+1 carreira", "+1 vuelta")}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {project.status !== 'concluida' && (
                        <button
                          type="button"
                          onClick={() => onUpdateProject(project.id, { status: 'concluida' })}
                          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#F7E4E9] text-[#78374F] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{tr("Concluir", "Marcar como terminada")}</span>
                        </button>
                      )}
                      {project.status !== 'pausada' && (
                        <button
                          type="button"
                          onClick={() => onUpdateProject(project.id, { status: 'pausada' })}
                          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#FFF9F3] border border-[#EBDDE2] text-[#786B72] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <PauseCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Pausar</span>
                        </button>
                      )}
                      {project.status !== 'em_andamento' && (
                        <button
                          type="button"
                          onClick={() => onUpdateProject(project.id, { status: 'em_andamento' })}
                          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#FFF9F3] border border-[#EBDDE2] text-[#352A30] text-xs font-semibold cursor-pointer"
                        >
                          Retomar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Criar/Editar peça */}
      {showFormModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? tr("Editar peça", "Editar pieza") : tr("Nova peça personalizada", "Nueva pieza personalizada")}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <form
            onSubmit={handleSaveForm}
            className="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-[#EBDDE2] p-5 sm:p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#EBDDE2] pb-3">
              <h2 className="font-display text-xl font-bold text-[#78374F]">
                {editingId ? tr("Editar minha peça", "Editar mi pieza") : tr("Nova peça personalizada", "Nueva pieza personalizada")}
              </h2>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                aria-label={tr("Fechar formulário", "Cerrar formulario")}
                className="min-h-[44px] min-w-[44px] rounded-xl text-[#786B72] hover:bg-[#F7E4E9] hover:text-[#352A30] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div>
              <label htmlFor="proj-name" className="block text-sm font-semibold mb-1">
                {tr("Nome da peça *", "Nombre de la pieza *")}
              </label>
              <input
                id="proj-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={tr("Ex: Tapete da sala da tia", "Ej.: Alfombra para la sala")}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#EBDDE2] bg-[#FFF9F3] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="proj-material" className="block text-sm font-semibold mb-1">
                  {tr("Material / Fio", "Material / Hilo")}
                </label>
                <input
                  id="proj-material"
                  type="text"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  placeholder={tr("Ex: Barbante nº 6", "Ej.: Cordón de algodón n.º 6")}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#EBDDE2] bg-[#FFF9F3] text-sm"
                />
              </div>
              <div>
                <label htmlFor="proj-color" className="block text-sm font-semibold mb-1">
                  {tr("Cor / Lote", "Color / Lote")}
                </label>
                <input
                  id="proj-color"
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder={tr("Ex: Cru 020", "Ej.: Crudo 020")}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#EBDDE2] bg-[#FFF9F3] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="proj-rows" className="block text-xs font-semibold mb-1">
                  {tr("Carreira atual", "Vuelta actual")}
                </label>
                <input
                  id="proj-rows"
                  type="number"
                  min={0}
                  value={currentRows}
                  onChange={(e) => setCurrentRows(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#EBDDE2] bg-[#FFF9F3] font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="proj-target" className="block text-xs font-semibold mb-1">
                  {tr("Meta carreiras", "Meta de vueltas")}
                </label>
                <input
                  id="proj-target"
                  type="number"
                  min={1}
                  value={targetRows}
                  onChange={(e) => setTargetRows(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#EBDDE2] bg-[#FFF9F3] font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="proj-time" className="block text-xs font-semibold mb-1">
                  {tr("Minutos feitos", "Minutos dedicados")}
                </label>
                <input
                  id="proj-time"
                  type="number"
                  min={0}
                  value={timeMinutes}
                  onChange={(e) => setTimeMinutes(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#EBDDE2] bg-[#FFF9F3] font-mono text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="proj-status" className="block text-sm font-semibold mb-1">
                {tr("Situação da peça", "Estado de la pieza")}
              </label>
              <select
                id="proj-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as UserProjectStatus)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#EBDDE2] bg-[#FFF9F3] text-sm"
              >
                <option value="em_andamento">{tr("Em andamento", "En curso")}</option>
                <option value="pausada">{tr("Pausada", "En pausa")}</option>
                <option value="concluida">{tr("Concluída", "Terminada")}</option>
              </select>
            </div>

            <div>
              <label htmlFor="proj-photo" className="block text-sm font-semibold mb-1">
                {tr("Foto da peça (opcional)", "Foto de la pieza (opcional)")}
              </label>
              <label
                htmlFor="proj-photo"
                className="min-h-[48px] px-4 py-2.5 rounded-xl border border-dashed border-[#AD526F]/50 bg-[#FFF9F3] text-sm font-semibold text-[#78374F] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
                <span>{photoDataUrl ? tr("Trocar foto selecionada", "Cambiar la foto seleccionada") : tr("Escolher foto da galeria", "Elegir una foto de la galería")}</span>
              </label>
              <input
                id="proj-photo"
                type="file"
                accept="image/*"
                onChange={(e) => void handlePhotoSelect(e)}
                className="sr-only"
              />
              {photoError && <p className="mt-1 text-xs text-[#991B1B]">{photoError}</p>}
              {photoDataUrl && (
                <div className="mt-2 flex items-center gap-3">
                  <img
                    src={photoDataUrl}
                    alt={tr("Prévia da peça", "Vista previa de la pieza")}
                    className="w-16 h-16 rounded-xl object-cover border border-[#EBDDE2]"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl(null)}
                    className="text-xs font-semibold text-[#991B1B] hover:underline cursor-pointer"
                  >
                    {tr("Remover foto", "Quitar foto")}
                  </button>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="proj-notes" className="block text-sm font-semibold mb-1">
                {tr("Observações e agulha usada", "Notas y gancho utilizado")}
              </label>
              <textarea
                id="proj-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={tr("Ex: Usando agulha 3,5 mm, aumentei 2 carreiras na borda...", "Ej.: Con un gancho de 3,5 mm, añadí 2 vueltas al borde…")}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EBDDE2] bg-[#FFF9F3] text-sm"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl border border-[#EBDDE2] text-sm font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#AD526F] text-white text-sm font-bold hover:bg-[#78374F] cursor-pointer"
              >
                {tr("Salvar peça", "Guardar pieza")}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirmação acessível de exclusão (sem window.confirm) */}
      {confirmDeleteProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tr("Confirmar exclusão da peça", "Confirmar que quieres eliminar la pieza")}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="bg-white w-full max-w-sm rounded-3xl border border-[#EBDDE2] p-6 space-y-4 shadow-xl">
            <h2 className="font-display text-xl font-bold text-[#78374F]">{tr("Excluir esta peça?", "¿Eliminar esta pieza?")}</h2>
            <p className="text-sm text-[#786B72]">
              {tr('Tem certeza que deseja excluir', '¿Seguro que quieres eliminar')}{' '}
              <strong className="text-[#352A30]">{confirmDeleteProject.name}</strong>{tr('? Essa ação não pode ser desfeita.', '? Esta acción no se puede deshacer.')}
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteProject(null)}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-[#EBDDE2] text-sm font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteProject(confirmDeleteProject.id);
                  setConfirmDeleteProject(null);
                }}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#B91C1C] text-white text-sm font-bold hover:bg-[#991B1B] cursor-pointer"
              >
                {tr("Sim, excluir", "Sí, eliminar")}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
