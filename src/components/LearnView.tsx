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

export const LearnView: React.FC<LearnViewProps> = ({ embedded = false }) => {
  const [activeSection, setActiveSection] = useState<'aulas' | 'dicionario' | 'medidas'>('aulas');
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
            Guias práticos organizados por nível, dicionário ilustrado de pontos com áudio e
            tabelas de agulhas e medidas.
          </p>
        </div>
      )}

      {/* Abas principais: Aulas por nível · Dicionário de pontos · Tabelas */}
      <div
        role="tablist"
        aria-label="Seções de aprendizado"
        className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[#EFECE6]"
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
      </div>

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
