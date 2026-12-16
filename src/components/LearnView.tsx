import { language, tr } from '../i18n';
import { localizeDifficulty } from '../data/localizeRecipe';
import React, { useEffect, useState } from 'react';
import { BookOpen, Ruler, Square, Volume2 } from 'lucide-react';
import {
  HOOK_YARN_TABLE,
  LEARN_MODULES,
  PIECE_MEASUREMENTS_TABLE,
  STITCH_DICTIONARY,
} from '../data/references';
import { useSpeechReader } from '../hooks/useSpeechReader';
import type { LearnLevel } from '../types/crochet';
import { StitchDiagram } from './StitchDiagram';

interface LearnViewProps {
  embedded?: boolean;
}

const LEVEL_TABS: { id: LearnLevel; label: string }[] = [
  { id: 'comecando', label: tr("Estou começando", "Estoy empezando") },
  { id: 'basicos', label: tr("Pontos básicos", "Puntos básicos") },
  { id: 'intermediarios', label: tr("Pontos intermediários", "Puntos intermedios") },
  { id: 'avancadas', label: tr("Técnicas avançadas", "Técnicas avanzadas") },
];


const VIDEO_LESSONS = [
  {
    "id": "corrente",
    "title": tr("Como fazer correntinhas", "Cómo hacer cadenetas"),
    "description": tr("Comece pela base do crochê.", "Empieza por la base del crochet."),
    "author": "Bastique",
    "license": "by",
    "file": "c/c0/How_to_crochet_1_the_chain.webm",
    "duration": "1:07",
    "note": tr("Demonstração sem narração.", "Demostración sin narración."),
    "music": ""
  },
  {
    "id": "baixo",
    "title": tr("Como fazer ponto baixo", "Cómo hacer punto bajo"),
    "description": tr("Aprenda a virar a carreira e trabalhar pontos baixos.", "Aprende a girar el tejido y hacer puntos bajos."),
    "author": "Cary Bass-Deschênes",
    "license": "by",
    "file": "3/31/How_to_crochet_3_sc_into_ch.webm",
    "duration": "1:44",
    "note": tr("Demonstração com música.", "Demostración con música."),
    "music": "Música: Imagefilm 048 — Sascha Ende (CC BY 4.0)."
  },
  {
    "id": "baixissimo",
    "title": tr("Como fazer ponto baixíssimo", "Cómo hacer punto deslizado"),
    "description": tr("Aprenda a virar a corrente e executar o ponto baixíssimo.", "Aprende a girar la cadena y tejer el punto deslizado."),
    "author": "Bastique",
    "license": "by",
    "file": "9/92/How_to_crochet_sl_st_turning_into_ch.webm",
    "duration": "1:07",
    "note": tr("Demonstração visual.", "Demostración visual."),
    "music": ""
  },
  {
    "id": "alto",
    "title": tr("Como fazer ponto alto", "Cómo hacer punto alto"),
    "description": tr("Aprenda a técnica do ponto alto.", "Aprende la técnica del punto alto."),
    "author": "Valki77",
    "license": "by-sa",
    "file": "b/b5/Szyde%C5%82kowanie_s%C5%82upka_-_instrukta%C5%BC_wideo._Wikiprojekt_%22Szyde%C5%82kowanie_w_Wikipedii%22.webm",
    "duration": "1:15",
    "note": tr("Vídeo original; sem tradução adicionada.", "Video original, sin traducción añadida."),
    "music": ""
  },
  {
    "id": "quadrado",
    "title": tr("Quadrado da vovó e troca de cores", "Cuadrado de la abuela y cambio de color"),
    "description": tr("Veja como construir um quadrado e mudar a cor do fio.", "Descubre cómo tejer un cuadrado y cambiar el color del hilo."),
    "author": "Valki77",
    "license": "by-sa",
    "file": "9/97/Kwadrat_babuni_wideo_tutorial_1.webm",
    "duration": "9:22",
    "note": tr("Vídeo original; sem tradução adicionada.", "Video original, sin traducción añadida."),
    "music": ""
  }
] as const;

function VideoLessons() {
  const [selected, setSelected] = useState<string | null>(null);
  const [completed, setCompleted] = useState<string[]>([]);
  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-[#F7E4E9] border border-[#EBDDE2] p-5 space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#78374F]">{tr("Videoaulas de crochê", "Videos para aprender crochet")}</h2>
        <p className="text-base text-[#786B72]">{tr("Aprenda os pontos assistindo a demonstrações reais. Escolha uma aula e acompanhe com sua agulha e seu fio.", "Aprende los puntos con demostraciones reales. Elige una lección y sigue el video con tu aguja e hilo.")}</p>
        <p className="text-sm font-semibold text-[#78374F]" role="status">{completed.length} de {VIDEO_LESSONS.length}{tr(" aulas concluídas nesta sessão", " lecciones completadas en esta sesión")}</p>
        <progress className="w-full accent-[#71967C]" max={VIDEO_LESSONS.length} value={completed.length} aria-label={tr("Progresso das videoaulas", "Progreso de las lecciones en video")} />
        <p className="text-xs text-[#786B72]">{tr("Vídeos de terceiros com licença aberta, disponibilizados sem alterações. A conexão com a internet é necessária.", "Videos de terceros con licencia abierta, sin modificaciones. Se requiere conexión a internet.")}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {VIDEO_LESSONS.map((lesson, index) => {
          const source = 'https://commons.wikimedia.org/wiki/File:' + lesson.file.split('/').pop();
          const media = 'https://upload.wikimedia.org/wikipedia/commons/' + lesson.file;
          const license = 'https://creativecommons.org/licenses/' + lesson.license + '/4.0/';
          const done = completed.includes(lesson.id);
          return (
            <article key={lesson.id} className="bg-white border border-[#EBDDE2] rounded-3xl p-5 space-y-3">
              <p className="text-sm font-semibold text-[#78374F]">{tr("Aula ", "Lección ")}{index + 1} · {lesson.duration}{done ? tr(" · Concluída", " · Completada") : ''}</p>
              <h3 className="font-display font-bold text-xl text-[#78374F]">{lesson.title}</h3>
              <p className="text-sm text-[#786B72]">{lesson.description}</p>
              {selected === lesson.id ? (
                <video key={lesson.id} controls playsInline preload="metadata" src={media} className="w-full aspect-video bg-black rounded-xl" aria-label={lesson.title} onEnded={() => setCompleted(prev => prev.includes(lesson.id) ? prev : [...prev, lesson.id])}>{tr("Seu navegador não consegue reproduzir este vídeo. Abra a fonte original abaixo.", "Tu navegador no puede reproducir este video. Abre la fuente original a continuación.")}</video>
              ) : (
                <button type="button" onClick={() => setSelected(lesson.id)} className="w-full min-h-[56px] rounded-xl bg-[#AD526F] text-white font-bold text-base px-4 py-3 cursor-pointer">{tr("▶ Assistir aula", "▶ Ver lección")}</button>
              )}
              <p className="text-sm text-[#786B72]">{lesson.note}</p>
              <button type="button" aria-pressed={done} onClick={() => setCompleted(prev => prev.includes(lesson.id) ? prev.filter(id => id !== lesson.id) : [...prev, lesson.id])} className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#F7E4E9] text-[#352A30] font-semibold cursor-pointer">
                {done ? tr("Desmarcar conclusão", "Marcar como pendiente") : tr("Marcar como concluída", "Marcar como completada")}
              </button>
              <div className="text-xs text-[#786B72] leading-relaxed border-t border-[#EBDDE2] pt-3 space-y-1">
                <p>{tr("Autoria: ", "Autoría: ")}{lesson.author} · <a className="underline" href={license} target="_blank" rel="noopener noreferrer">{lesson.license === 'by' ? 'CC BY 4.0' : 'CC BY-SA 4.0'}</a>{tr(" · Sem alterações.", " · Sin cambios.")}</p>
                {lesson.music && <p>{lesson.music} <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline">{tr("Licença da música", "Licencia de la música")}</a></p>}
                <a href={source} target="_blank" rel="noopener noreferrer" className="inline-block py-2 text-[#78374F] font-semibold underline">{tr("Fonte original e alternativa de reprodução (Wikimedia Commons)", "Fuente original y opción de reproducción (Wikimedia Commons)")}</a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export const LearnView: React.FC<LearnViewProps> = ({ embedded = false }) => {
  const [activeSection, setActiveSection] = useState<'aulas' | 'dicionario' | 'medidas' | 'videos'>('aulas');
  const [selectedLevel, setSelectedLevel] = useState<LearnLevel>('comecando');
  const { speakingId, voiceUnavailableNotice, clearVoiceNotice, speak, stop } =
    useSpeechReader(false, language);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  const lessons = LEARN_MODULES.filter((l) => l.level === selectedLevel);

  return (
    <section
      className={
        embedded
          ? 'space-y-6'
          : 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8'
      }
    >
      {!embedded && (
        <div className="space-y-2 border-b border-[#EBDDE2] pb-5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#78374F]">{tr("Aprenda Crochê", "Aprende crochet")}</h1>
          <p className="text-sm sm:text-base text-[#786B72] max-w-3xl">{tr("Videoaulas, guias práticos organizados por nível, dicionário ilustrado de pontos com áudio e tabelas de agulhas e medidas.", "Lecciones en video, guías por nivel, diccionario ilustrado de puntos con audio y tablas de agujas y medidas.")}</p>
        </div>
      )}

      {/* Abas principais: Aulas por nível · Dicionário de pontos · Tabelas */}
      <div
        role="tablist"
        aria-label={tr("Seções de aprendizado", "Secciones de aprendizaje")}
        className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-[#EBDDE2]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'aulas'}
          onClick={() => setActiveSection('aulas')}
          className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSection === 'aulas' ? 'bg-white text-[#78374F] shadow-xs' : 'text-[#786B72]'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{tr("Guias por nível", "Guías por nivel")}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'dicionario'}
          onClick={() => setActiveSection('dicionario')}
          className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSection === 'dicionario' ? 'bg-white text-[#78374F] shadow-xs' : 'text-[#786B72]'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{tr("Pontos e abreviações", "Puntos y abreviaturas")}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'medidas'}
          onClick={() => setActiveSection('medidas')}
          className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSection === 'medidas' ? 'bg-white text-[#78374F] shadow-xs' : 'text-[#786B72]'
          }`}
        >
          <Ruler className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{tr("Agulhas e medidas", "Agujas y medidas")}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'videos'}
          onClick={() => { stop(); setActiveSection('videos'); }}
          className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${activeSection === 'videos' ? 'bg-white text-[#78374F] shadow-xs' : 'text-[#786B72]'}`}
        >
          <span aria-hidden="true">▶</span>
          <span>{tr("Videoaulas", "Videos")}</span>
        </button>
      </div>

      {activeSection === 'videos' && <VideoLessons />}

      {voiceUnavailableNotice && (
        <div
          role="status"
          className="rounded-2xl bg-[#FFF8EB] border border-[#E7C88B] px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm text-[#6B420B]"
        >
          <span>{voiceUnavailableNotice}</span>
          <button
            type="button"
            onClick={clearVoiceNotice}
            className="text-xs font-bold underline cursor-pointer shrink-0"
          >{tr("Fechar", "Cerrar")}</button>
        </div>
      )}

      {activeSection === 'aulas' && (
        <div className="space-y-5">
          {/* Filtro por 4 níveis de dificuldade */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {LEVEL_TABS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setSelectedLevel(lvl.id)}
                aria-pressed={selectedLevel === lvl.id}
                className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  selectedLevel === lvl.id
                    ? 'bg-[#AD526F] text-white border-[#AD526F]'
                    : 'bg-white text-[#352A30] border-[#EBDDE2] hover:bg-[#F7E4E9]'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {lessons.map((lesson) => {
              const linkedStitch = lesson.stitchId
                ? STITCH_DICTIONARY.find((s) => s.id === lesson.stitchId)
                : undefined;
              const audioId = `lesson-${lesson.id}`;
              const isSpeaking = speakingId === audioId;

              return (
                <article
                  key={lesson.id}
                  className="bg-white rounded-3xl border border-[#EBDDE2] p-5 sm:p-6 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        {linkedStitch && (
                          <div className="p-2 rounded-2xl bg-[#FFF9F3] border border-[#EBDDE2] shrink-0">
                            <StitchDiagram
                              symbolType={linkedStitch.symbolType}
                              name={linkedStitch.name}
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h2 className="font-display text-lg sm:text-xl font-bold text-[#78374F] leading-snug">
                            {lesson.title}
                          </h2>
                          <p className="mt-1 text-sm text-[#786B72]">{lesson.summary}</p>
                        </div>
                      </div>
                    </div>

                    <ol className="space-y-2 text-sm text-[#352A30] list-decimal list-inside pt-1">
                      {lesson.steps.map((step, i) => (
                        <li key={i} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>

                    <p className="text-xs sm:text-sm text-[#78374F] bg-[#F7E4E9] rounded-xl px-3.5 py-2.5 leading-relaxed">
                      <strong>{tr("Dica prática:", "Consejo práctico:")}</strong> {lesson.tip}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (isSpeaking) {
                        stop();
                      } else {
                        speak(
                          audioId,
                          `${lesson.title}. ${lesson.summary}. ${lesson.steps.join(' ')}. ${tr("Dica prática:", "Consejo práctico:")} ${lesson.tip}`
                        );
                      }
                    }}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ${
                      isSpeaking
                        ? 'bg-[#B45309] text-white'
                        : 'bg-[#F7E4E9] text-[#352A30] hover:bg-[#EBDDE2]'
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                        <span>{tr("Parar explicação", "Detener explicación")}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                        <span>{tr("Ouvir passo a passo", "Escuchar paso a paso")}</span>
                      </>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {activeSection === 'dicionario' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {STITCH_DICTIONARY.map((stitch) => {
            const audioId = `stitch-${stitch.id}`;
            const isSpeaking = speakingId === audioId;
            return (
              <article
                key={stitch.id}
                className="bg-white rounded-3xl border border-[#EBDDE2] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-2xl bg-[#FFF9F3] border border-[#EBDDE2]">
                        <StitchDiagram symbolType={stitch.symbolType} name={stitch.name} />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-[#786B72]">
                          {localizeDifficulty(stitch.difficulty)} · <span className="font-mono font-bold text-[#78374F]">{stitch.abbr}</span>
                        </p>
                        <h2 className="font-display text-lg font-bold text-[#78374F]">
                          {stitch.name}
                        </h2>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (isSpeaking) {
                          stop();
                        } else {
                          speak(
                            audioId,
                            `${stitch.name}, ${tr("abreviação", "abreviatura")} ${stitch.abbr}. ${stitch.shortDesc}. ${tr("Como fazer:", "Cómo hacerlo:")} ${stitch.howTo}. ${tr("Dica:", "Consejo:")} ${stitch.tip}`
                          );
                        }
                      }}
                      aria-label={isSpeaking ? tr(`Parar leitura de ${stitch.name}`, `Detener lectura de ${stitch.name}`) : tr(`Ouvir ${stitch.name}`, `Escuchar ${stitch.name}`)}
                      className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center cursor-pointer ${
                        isSpeaking
                          ? 'bg-[#B45309] text-white'
                          : 'bg-[#F7E4E9] text-[#352A30] hover:bg-[#78374F] hover:text-white'
                      }`}
                    >
                      {isSpeaking ? (
                        <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <p className="text-sm font-medium text-[#352A30]">{stitch.shortDesc}</p>
                  <p className="text-sm text-[#786B72] leading-relaxed">{stitch.howTo}</p>
                </div>

                <p className="pt-3 border-t border-[#EBDDE2] text-xs text-[#78374F]">
                  <strong>{tr("Dica:", "Consejo:")}</strong> {stitch.tip}
                </p>
              </article>
            );
          })}
        </div>
      )}

      {activeSection === 'medidas' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#EBDDE2] p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#78374F]">{tr("Relação entre agulha e fios brasileiros", "Agujas recomendadas para hilos brasileños")}</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EBDDE2] text-[#786B72]">
                    <th className="py-2.5 pr-4 font-semibold">{tr("Agulha", "Aguja")}</th>
                    <th className="py-2.5 pr-4 font-semibold">{tr("Fios mais comuns", "Hilos más comunes")}</th>
                    <th className="py-2.5 pr-4 font-semibold">TEX</th>
                    <th className="py-2.5 font-semibold">{tr("Onde usar", "Dónde usar")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBDDE2]">
                  {HOOK_YARN_TABLE.map((row) => (
                    <tr key={row.hookMm}>
                      <td className="py-3 pr-4 font-mono font-bold text-[#78374F] whitespace-nowrap tabular-nums">
                        {row.hookMm}
                      </td>
                      <td className="py-3 pr-4 font-medium text-[#352A30]">{row.brazilianYarns}</td>
                      <td className="py-3 pr-4 font-mono text-[#786B72] whitespace-nowrap tabular-nums">
                        {row.texRange}
                      </td>
                      <td className="py-3 text-[#786B72]">{row.recommendedPieces}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#EBDDE2] p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#78374F]">{tr("Medidas padrão de peças prontas", "Medidas de referencia de piezas terminadas")}</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EBDDE2] text-[#786B72]">
                    <th className="py-2.5 pr-4 font-semibold">{tr("Peça", "Pieza")}</th>
                    <th className="py-2.5 pr-4 font-semibold">{tr("Tamanho", "Tamaño")}</th>
                    <th className="py-2.5 pr-4 font-semibold">{tr("Medida média", "Medida promedio")}</th>
                    <th className="py-2.5 font-semibold">{tr("Observação", "Nota")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBDDE2]">
                  {PIECE_MEASUREMENTS_TABLE.map((item) => (
                    <tr key={item.piece}>
                      <td className="py-3 pr-4 font-bold text-[#352A30]">{item.piece}</td>
                      <td className="py-3 pr-4 text-[#78374F] font-medium">{item.sizeLabel}</td>
                      <td className="py-3 pr-4 font-mono font-semibold text-[#352A30] whitespace-nowrap tabular-nums">
                        {item.dimensions}
                      </td>
                      <td className="py-3 text-[#786B72]">{item.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
