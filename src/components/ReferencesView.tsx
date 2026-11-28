import React, { useState } from 'react';
import { AlertCircle, BookOpen, Ruler, Search, Square, Volume2, X } from 'lucide-react';
import {
  HOOK_YARN_TABLE,
  PIECE_MEASUREMENTS_TABLE,
  STITCH_DICTIONARY,
} from '../data/references';
import { normalizeText } from '../utils/crochetLogic';
import { useSpeechReader } from '../hooks/useSpeechReader';
import { StitchDiagram } from './StitchDiagram';

export const ReferencesView: React.FC = () => {
  const [stitchQuery, setStitchQuery] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'pontos' | 'medidas'>('pontos');
  const { speakingId, voiceUnavailableNotice, clearVoiceNotice, speak, stop } = useSpeechReader();

  const filteredStitches = STITCH_DICTIONARY.filter((st) => {
    const q = normalizeText(stitchQuery);
    if (!q) return true;
    return normalizeText(`${st.name} ${st.abbr} ${st.shortDesc}`).includes(q);
  });

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="space-y-2 border-b border-[#E5E2DC] pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2421]">
          Ferramentas de referência
        </h1>
        <p className="text-base text-[#575D59]">
          Consulte pontos de crochê com explicação em áudio e confira a tabela de medidas de agulhas
          e fios.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Referências"
        className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#EFECE6] max-w-lg"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'pontos'}
          onClick={() => setActiveSubTab('pontos')}
          className={`min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'pontos'
              ? 'bg-white text-[#1B5E4A] shadow-sm'
              : 'text-[#575D59] hover:text-[#1F2421]'
          }`}
        >
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <span>Dicionário de pontos</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSubTab === 'medidas'}
          onClick={() => setActiveSubTab('medidas')}
          className={`min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer ${
            activeSubTab === 'medidas'
              ? 'bg-white text-[#1B5E4A] shadow-sm'
              : 'text-[#575D59] hover:text-[#1F2421]'
          }`}
        >
          <Ruler className="w-4 h-4" aria-hidden="true" />
          <span>Tabela de medidas</span>
        </button>
      </div>

      {activeSubTab === 'pontos' ? (
        <div className="space-y-6">
          <div className="max-w-md">
            <label htmlFor="stitch-search" className="block text-sm font-semibold text-[#1F2421] mb-1.5">
              Buscar ponto ou abreviação
            </label>
            <div className="relative">
              <Search
                className="w-5 h-5 text-[#575D59] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="stitch-search"
                type="search"
                value={stitchQuery}
                onChange={(e) => setStitchQuery(e.target.value)}
                placeholder="Ex: Ponto Alto, pb, pipoca, anel mágico..."
                className="w-full min-h-[48px] pl-11 pr-4 py-2.5 rounded-xl border border-[#D8D4CC] bg-white text-base text-[#1F2421]"
              />
            </div>
          </div>

          {voiceUnavailableNotice && (
            <div
              role="status"
              className="rounded-2xl bg-[#FFF8EB] border border-[#E7C88B] px-4 py-3 flex items-start justify-between gap-3 text-xs sm:text-sm text-[#6B420B]"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{voiceUnavailableNotice}</span>
              </div>
              <button
                type="button"
                onClick={clearVoiceNotice}
                aria-label="Fechar aviso de voz"
                className="p-1 rounded-lg hover:bg-[#F5E7C6] shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredStitches.map((stitch) => {
              const audioId = `stitch-${stitch.id}`;
              const isSpeaking = speakingId === audioId;

              return (
                <article
                  key={stitch.id}
                  className="bg-white rounded-3xl border border-[#E5E2DC] p-6 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="p-2 rounded-2xl bg-[#FAFAF8] border border-[#EFECE6]">
                          <StitchDiagram symbolType={stitch.symbolType} name={stitch.name} />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-[#575D59]">
                            Abreviação: <strong className="font-mono text-[#1B5E4A]">{stitch.abbr}</strong> ·{' '}
                            {stitch.difficulty}
                          </p>
                          <h2 className="font-display text-xl font-bold text-[#1F2421]">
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
                              `${stitch.name}, abreviação ${stitch.abbr}. ${stitch.howTo} Dica: ${stitch.tip}`
                            );
                          }
                        }}
                        className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer ${
                          isSpeaking
                            ? 'bg-[#B45309] text-white'
                            : 'bg-[#F1EFEA] text-[#1F2421] hover:bg-[#1B5E4A] hover:text-white'
                        }`}
                      >
                        {isSpeaking ? (
                          <>
                            <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                            <span>Parar</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-4 h-4" aria-hidden="true" />
                            <span>Ouvir</span>
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-sm text-[#575D59]">{stitch.shortDesc}</p>
                    <p className="text-sm sm:text-base text-[#1F2421] leading-relaxed">
                      <strong className="font-semibold">Como fazer: </strong>
                      {stitch.howTo}
                    </p>
                  </div>

                  <p className="pt-3 border-t border-[#EFECE6] text-xs sm:text-sm text-[#1B5E4A]">
                    Dica prática: {stitch.tip}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="bg-white rounded-3xl border border-[#E5E2DC] p-6 sm:p-8 space-y-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1F2421]">
                Tabela de agulhas e fios brasileiros
              </h2>
              <p className="mt-1 text-sm text-[#575D59]">
                Guia rápido de equivalência entre milímetros da agulha, TEX e fios mais usados.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm sm:text-base">
                <thead>
                  <tr className="border-b border-[#E5E2DC] text-[#575D59] text-xs sm:text-sm">
                    <th className="py-3 pr-4 font-semibold">Agulha (mm)</th>
                    <th className="py-3 pr-4 font-semibold">Fios compatíveis</th>
                    <th className="py-3 pr-4 font-semibold">TEX aprox.</th>
                    <th className="py-3 pr-4 font-semibold">Amostra 10 cm</th>
                    <th className="py-3 font-semibold">Peças indicadas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6]">
                  {HOOK_YARN_TABLE.map((row) => (
                    <tr key={row.hookMm}>
                      <td className="py-3.5 pr-4 font-mono font-bold text-[#1B5E4A] tabular-nums whitespace-nowrap">
                        {row.hookMm}
                      </td>
                      <td className="py-3.5 pr-4 font-medium text-[#1F2421]">{row.brazilianYarns}</td>
                      <td className="py-3.5 pr-4 font-mono text-[#575D59] tabular-nums whitespace-nowrap">
                        {row.texRange}
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-[#575D59] tabular-nums whitespace-nowrap">
                        {row.tensionSample}
                      </td>
                      <td className="py-3.5 text-[#575D59]">{row.recommendedPieces}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#E5E2DC] p-6 sm:p-8 space-y-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1F2421]">
                Medidas padrão de peças prontas
              </h2>
              <p className="mt-1 text-sm text-[#575D59]">
                Referência rápida para conferir o tamanho antes de arrematar.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm sm:text-base">
                <thead>
                  <tr className="border-b border-[#E5E2DC] text-[#575D59] text-xs sm:text-sm">
                    <th className="py-3 pr-4 font-semibold">Peça</th>
                    <th className="py-3 pr-4 font-semibold">Tamanho</th>
                    <th className="py-3 pr-4 font-semibold">Medidas</th>
                    <th className="py-3 font-semibold">Observação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6]">
                  {PIECE_MEASUREMENTS_TABLE.map((item) => (
                    <tr key={item.piece}>
                      <td className="py-3.5 pr-4 font-semibold text-[#1F2421]">{item.piece}</td>
                      <td className="py-3.5 pr-4 text-[#575D59]">{item.sizeLabel}</td>
                      <td className="py-3.5 pr-4 font-mono font-semibold text-[#1B5E4A] tabular-nums">
                        {item.dimensions}
                      </td>
                      <td className="py-3.5 text-[#575D59]">{item.notes}</td>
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
