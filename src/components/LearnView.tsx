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
  { id: 'comecando', label: 'Estou começando' },
  { id: 'basicos', label: 'Pontos básicos' },
  { id: 'intermediarios', label: 'Pontos intermediários' },
  { id: 'avancadas', label: 'Técnicas avançadas' },
];


const VIDEO_LESSONS = [
  {
    "id": "corrente",
    "title": "Como fazer correntinhas",
    "description": "Comece pela base do crochê.",
    "author": "Bastique",
    "license": "by",
    "file": "c/c0/How_to_crochet_1_the_chain.webm",
    "duration": "1:07",
    "note": "Demonstração sem narração.",
    "music": ""
  },
  {
    "id": "baixo",
    "title": "Como fazer ponto baixo",
    "description": "Aprenda a virar a carreira e trabalhar pontos baixos.",
    "author": "Cary Bass-Deschênes",
    "license": "by",
    "file": "3/31/How_to_crochet_3_sc_into_ch.webm",
    "duration": "1:44",
    "note": "Demonstração com música.",
    "music": "Música: Imagefilm 048 — Sascha Ende (CC BY 4.0)."
  },
  {
    "id": "baixissimo",
    "title": "Como fazer ponto baixíssimo",
    "description": "Aprenda a virar a corrente e executar o ponto baixíssimo.",
    "author": "Bastique",
    "license": "by",
    "file": "9/92/How_to_crochet_sl_st_turning_into_ch.webm",
    "duration": "1:07",
    "note": "Demonstração visual.",
    "music": ""
  },
  {
    "id": "alto",
    "title": "Como fazer ponto alto",
    "description": "Aprenda a técnica do ponto alto.",
    "author": "Valki77",
    "license": "by-sa",
    "file": "b/b5/Szyde%C5%82kowanie_s%C5%82upka_-_instrukta%C5%BC_wideo._Wikiprojekt_%22Szyde%C5%82kowanie_w_Wikipedii%22.webm",
    "duration": "1:15",
    "note": "Vídeo original; sem tradução adicionada.",
    "music": ""
  },
  {
    "id": "quadrado",
    "title": "Quadrado da vovó e troca de cores",
    "description": "Veja como construir um quadrado e mudar a cor do fio.",
    "author": "Valki77",
    "license": "by-sa",
    "file": "9/97/Kwadrat_babuni_wideo_tutorial_1.webm",
    "duration": "9:22",
    "note": "Vídeo original; sem tradução adicionada.",
    "music": ""
  }
] as const;

function VideoLessons() {
  const [selected, setSelected] = useState<string | null>(null);
  const [completed, setCompleted] = useState<string[]>([]);
  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-[#F0F7F4] border border-[#E5E2DC] p-5 space-y-2">
        <h2 className="font-display text-2xl font-bold text-[#1F2421]">Videoaulas de crochê</h2>
        <p className="text-base text-[#575D59]">Aprenda os pontos assistindo a demonstrações reais. Escolha uma aula e acompanhe com sua agulha e seu fio.</p>
        <p className="text-sm font-semibold text-[#1B5E4A]" role="status">{completed.length} de {VIDEO_LESSONS.length} aulas concluídas nesta sessão</p>
        <progress className="w-full accent-[#1B5E4A]" max={VIDEO_LESSONS.length} value={completed.length} aria-label="Progresso das videoaulas" />
        <p className="text-xs text-[#575D59]">Vídeos de terceiros com licença aberta, disponibilizados sem alterações. A conexão com a internet é necessária.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {VIDEO_LESSONS.map((lesson, index) => {
          const source = 'https://commons.wikimedia.org/wiki/File:' + lesson.file.split('/').pop();
          const media = 'https://upload.wikimedia.org/wikipedia/commons/' + lesson.file;
          const license = 'https://creativecommons.org/licenses/' + lesson.license + '/4.0/';
          const done = completed.includes(lesson.id);
          return (
            <article key={lesson.id} className="bg-white border border-[#E5E2DC] rounded-3xl p-5 space-y-3">
              <p className="text-sm font-semibold text-[#1B5E4A]">Aula {index + 1} · {lesson.duration}{done ? ' · Concluída' : ''}</p>
              <h3 className="font-display font-bold text-xl text-[#1F2421]">{lesson.title}</h3>
              <p className="text-sm text-[#575D59]">{lesson.description}</p>
              {selected === lesson.id ? (
                <video key={lesson.id} controls playsInline preload="metadata" src={media} className="w-full aspect-video bg-black rounded-xl" aria-label={lesson.title} onEnded={() => setCompleted(prev => prev.includes(lesson.id) ? prev : [...prev, lesson.id])}>
                  Seu navegador não consegue reproduzir este vídeo. Abra a fonte original abaixo.
                </video>
              ) : (
                <button type="button" onClick={() => setSelected(lesson.id)} className="w-full min-h-[56px] rounded-xl bg-[#1B5E4A] text-white font-bold text-base px-4 py-3 cursor-pointer">
                  ▶ Assistir aula
                </button>
              )}
              <p className="text-sm text-[#575D59]">{lesson.note}</p>
              <button type="button" aria-pressed={done} onClick={() => setCompleted(prev => prev.includes(lesson.id) ? prev.filter(id => id !== lesson.id) : [...prev, lesson.id])} className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#F1EFEA] text-[#1F2421] font-semibold cursor-pointer">
                {done ? 'Desmarcar conclusão' : 'Marcar como concluída'}
              </button>
              <div className="text-xs text-[#575D59] leading-relaxed border-t border-[#EFECE6] pt-3 space-y-1">
                <p>Autoria: {lesson.author} · <a className="underline" href={license} target="_blank" rel="noopener noreferrer">{lesson.license === 'by' ? 'CC BY 4.0' : 'CC BY-SA 4.0'}</a> · Sem alterações.</p>
                {lesson.music && <p>{lesson.music} <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline">Licença da música</a></p>}
                <a href={source} target="_blank" rel="noopener noreferrer" className="inline-block py-2 text-[#1B5E4A] font-semibold underline">Fonte original e alternativa de reprodução (Wikimedia Commons)</a>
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
    useSpeechReader();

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
        <div className="space-y-2 border-b border-[#E5E2DC] pb-5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2421]">
            Aprenda Crochê
          </h1>
          <p className="text-sm sm:text-base text-[#575D59] max-w-3xl">
            Videoaulas, guias práticos organizados por nível, dicionário ilustrado de pontos com áudio e
            tabelas de agulhas e medidas.
          </p>
        </div>
      )}

      {/* Abas principais: Aulas por nível · Dicionário de pontos · Tabelas */}
      <div
        role="tablist"
        aria-label="Seções de aprendizado"
        className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-[#EFECE6]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'aulas'}
          onClick={() => setActiveSection('aulas')}
          className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSection === 'aulas' ? 'bg-white text-[#1B5E4A] shadow-xs' : 'text-[#575D59]'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Guias por nível</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'dicionario'}
          onClick={() => setActiveSection('dicionario')}
          className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSection === 'dicionario' ? 'bg-white text-[#1B5E4A] shadow-xs' : 'text-[#575D59]'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Pontos e abreviações</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'medidas'}
          onClick={() => setActiveSection('medidas')}
          className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            activeSection === 'medidas' ? 'bg-white text-[#1B5E4A] shadow-xs' : 'text-[#575D59]'
          }`}
        >
          <Ruler className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Agulhas e medidas</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'videos'}
          onClick={() => { stop(); setActiveSection('videos'); }}
          className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${activeSection === 'videos' ? 'bg-white text-[#1B5E4A] shadow-xs' : 'text-[#575D59]'}`}
        >
          <span aria-hidden="true">▶</span>
          <span>Videoaulas</span>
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
          >
            Fechar
          </button>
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
                    ? 'bg-[#1B5E4A] text-white border-[#1B5E4A]'
                    : 'bg-white text-[#1F2421] border-[#E5E2DC] hover:bg-[#F1EFEA]'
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
                  className="bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-6 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        {linkedStitch && (
                          <div className="p-2 rounded-2xl bg-[#FAFAF8] border border-[#EFECE6] shrink-0">
                            <StitchDiagram
                              symbolType={linkedStitch.symbolType}
                              name={linkedStitch.name}
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h2 className="font-display text-lg sm:text-xl font-bold text-[#1F2421] leading-snug">
                            {lesson.title}
                          </h2>
                          <p className="mt-1 text-sm text-[#575D59]">{lesson.summary}</p>
                        </div>
                      </div>
                    </div>

                    <ol className="space-y-2 text-sm text-[#1F2421] list-decimal list-inside pt-1">
                      {lesson.steps.map((step, i) => (
                        <li key={i} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>

                    <p className="text-xs sm:text-sm text-[#1B5E4A] bg-[#F0F7F4] rounded-xl px-3.5 py-2.5 leading-relaxed">
                      <strong>Dica prática:</strong> {lesson.tip}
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
                          `${lesson.title}. ${lesson.summary}. ${lesson.steps.join(' ')}. Dica prática: ${lesson.tip}`
                        );
                      }
                    }}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer ${
                      isSpeaking
                        ? 'bg-[#B45309] text-white'
                        : 'bg-[#F1EFEA] text-[#1F2421] hover:bg-[#E5E2DC]'
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                        <span>Parar explicação</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                        <span>Ouvir passo a passo</span>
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
                className="bg-white rounded-3xl border border-[#E5E2DC] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-2xl bg-[#FAFAF8] border border-[#EFECE6]">
                        <StitchDiagram symbolType={stitch.symbolType} name={stitch.name} />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-[#575D59]">
                          {stitch.difficulty} · <span className="font-mono font-bold text-[#1B5E4A]">{stitch.abbr}</span>
                        </p>
                        <h2 className="font-display text-lg font-bold text-[#1F2421]">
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
                            `${stitch.name}, abreviação ${stitch.abbr}. ${stitch.shortDesc}. Como fazer: ${stitch.howTo}. Dica: ${stitch.tip}`
                          );
                        }
                      }}
                      aria-label={isSpeaking ? `Parar leitura de ${stitch.name}` : `Ouvir ${stitch.name}`}
                      className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center cursor-pointer ${
                        isSpeaking
                          ? 'bg-[#B45309] text-white'
                          : 'bg-[#F1EFEA] text-[#1F2421] hover:bg-[#1B5E4A] hover:text-white'
                      }`}
                    >
                      {isSpeaking ? (
                        <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <p className="text-sm font-medium text-[#1F2421]">{stitch.shortDesc}</p>
                  <p className="text-sm text-[#575D59] leading-relaxed">{stitch.howTo}</p>
                </div>

                <p className="pt-3 border-t border-[#EFECE6] text-xs text-[#1B5E4A]">
                  <strong>Dica:</strong> {stitch.tip}
                </p>
              </article>
            );
          })}
        </div>
      )}

      {activeSection === 'medidas' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1F2421]">
              Relação entre agulha e fios brasileiros
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5E2DC] text-[#575D59]">
                    <th className="py-2.5 pr-4 font-semibold">Agulha</th>
                    <th className="py-2.5 pr-4 font-semibold">Fios mais comuns</th>
                    <th className="py-2.5 pr-4 font-semibold">TEX</th>
                    <th className="py-2.5 font-semibold">Onde usar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6]">
                  {HOOK_YARN_TABLE.map((row) => (
                    <tr key={row.hookMm}>
                      <td className="py-3 pr-4 font-mono font-bold text-[#1B5E4A] whitespace-nowrap tabular-nums">
                        {row.hookMm}
                      </td>
                      <td className="py-3 pr-4 font-medium text-[#1F2421]">{row.brazilianYarns}</td>
                      <td className="py-3 pr-4 font-mono text-[#575D59] whitespace-nowrap tabular-nums">
                        {row.texRange}
                      </td>
                      <td className="py-3 text-[#575D59]">{row.recommendedPieces}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#E5E2DC] p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1F2421]">
              Medidas padrão de peças prontas
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5E2DC] text-[#575D59]">
                    <th className="py-2.5 pr-4 font-semibold">Peça</th>
                    <th className="py-2.5 pr-4 font-semibold">Tamanho</th>
                    <th className="py-2.5 pr-4 font-semibold">Medida média</th>
                    <th className="py-2.5 font-semibold">Observação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6]">
                  {PIECE_MEASUREMENTS_TABLE.map((item) => (
                    <tr key={item.piece}>
                      <td className="py-3 pr-4 font-bold text-[#1F2421]">{item.piece}</td>
                      <td className="py-3 pr-4 text-[#1B5E4A] font-medium">{item.sizeLabel}</td>
                      <td className="py-3 pr-4 font-mono font-semibold text-[#1F2421] whitespace-nowrap tabular-nums">
                        {item.dimensions}
                      </td>
                      <td className="py-3 text-[#575D59]">{item.notes}</td>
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
