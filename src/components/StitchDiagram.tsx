import React from 'react';
import type { StitchEntry } from '../types/crochet';

interface StitchDiagramProps {
  symbolType: StitchEntry['symbolType'];
  name: string;
}

export const StitchDiagram: React.FC<StitchDiagramProps> = ({ symbolType, name }) => {
  return (
    <svg
      viewBox="0 0 64 64"
      className="w-12 h-12 shrink-0 text-[#1B5E4A]"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label={`Símbolo gráfico de ${name}`}
    >
      {symbolType === 'chain' && <ellipse cx="32" cy="32" rx="18" ry="9" />}
      {symbolType === 'slip' && <circle cx="32" cy="32" r="8" fill="currentColor" />}
      {symbolType === 'single' && (
        <>
          <line x1="32" y1="16" x2="32" y2="48" />
          <line x1="16" y1="32" x2="48" y2="32" />
        </>
      )}
      {symbolType === 'half-double' && (
        <>
          <line x1="18" y1="16" x2="46" y2="16" />
          <line x1="32" y1="16" x2="32" y2="50" />
        </>
      )}
      {symbolType === 'double' && (
        <>
          <line x1="18" y1="14" x2="46" y2="14" />
          <line x1="32" y1="14" x2="32" y2="52" />
          <line x1="23" y1="36" x2="41" y2="28" />
        </>
      )}
      {symbolType === 'treble' && (
        <>
          <line x1="18" y1="12" x2="46" y2="12" />
          <line x1="32" y1="12" x2="32" y2="54" />
          <line x1="23" y1="31" x2="41" y2="24" />
          <line x1="23" y1="41" x2="41" y2="34" />
        </>
      )}
      {symbolType === 'magic-ring' && (
        <>
          <circle cx="32" cy="32" r="16" strokeDasharray="5 4" />
          <circle cx="32" cy="32" r="4" fill="currentColor" />
        </>
      )}
      {symbolType === 'increase' && (
        <>
          <line x1="18" y1="14" x2="30" y2="14" />
          <line x1="34" y1="14" x2="46" y2="14" />
          <line x1="24" y1="14" x2="32" y2="50" />
          <line x1="40" y1="14" x2="32" y2="50" />
        </>
      )}
      {symbolType === 'decrease' && (
        <>
          <line x1="22" y1="14" x2="42" y2="14" />
          <line x1="32" y1="14" x2="20" y2="50" />
          <line x1="32" y1="14" x2="44" y2="50" />
        </>
      )}
      {symbolType === 'popcorn' && (
        <>
          <path d="M22 48 C18 22, 46 22, 42 48" />
          <line x1="32" y1="18" x2="32" y2="48" />
          <ellipse cx="32" cy="18" rx="12" ry="5" />
        </>
      )}
      {symbolType === 'puff' && (
        <>
          <ellipse cx="32" cy="32" rx="14" ry="18" />
          <line x1="32" y1="14" x2="32" y2="50" />
          <path d="M23 18 C20 32, 20 32, 23 46" />
          <path d="M41 18 C44 32, 44 32, 41 46" />
        </>
      )}
      {symbolType === 'v-stitch' && (
        <>
          <line x1="14" y1="14" x2="26" y2="14" />
          <line x1="38" y1="14" x2="50" y2="14" />
          <line x1="20" y1="14" x2="32" y2="52" />
          <line x1="44" y1="14" x2="32" y2="52" />
          <circle cx="32" cy="14" r="2.5" fill="currentColor" />
        </>
      )}
    </svg>
  );
};
