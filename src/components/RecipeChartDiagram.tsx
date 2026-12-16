import { tr } from '../i18n';
import React from 'react';
import { AlertCircle } from 'lucide-react';
import type { VerifiedChartType } from '../types/crochet';

interface RecipeChartDiagramProps {
  chartType?: VerifiedChartType;
  needsTechnicalReview?: boolean;
  reviewNote?: string;
}

export const RecipeChartDiagram: React.FC<RecipeChartDiagramProps> = ({
  chartType,
  needsTechnicalReview,
  reviewNote,
}) => {
  if (!chartType) {
    return (
      <div className="rounded-2xl border border-[#E5E2DC] bg-[#FAFAF8] p-4 space-y-1.5 text-sm text-[#575D59]">
        <p className="font-semibold text-[#1F2421]">
          {needsTechnicalReview
            ? tr("Receita marcada para revisão técnica de gráfico", "Patrón marcado para revisión técnica del gráfico")
            : tr("Siga o passo a passo por carreira abaixo", "Sigue las instrucciones por vuelta a continuación")}
        </p>
        <p className="text-xs leading-relaxed">
          {reviewNote ||
            tr("Esta modelagem varia conforme o tamanho ou tensão do ponto, por isso exibimos apenas instruções escritas verificadas sem gráfico genérico inventado.", "El diseño varía según el tamaño o la tensión. Por eso mostramos las instrucciones escritas sin añadir un gráfico genérico.")}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#E5E2DC] bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-[#1F2421]">{tr("Esquema estrutural de leitura (", "Esquema de referencia (")}{getChartTitle(chartType)})
          </h3>
          <p className="text-xs text-[#575D59]">{tr("Base verificada para orientar o início e a distribuição dos aumentos.", "Base de referencia para empezar y distribuir los aumentos.")}</p>
        </div>
      </div>

      {needsTechnicalReview && reviewNote && (
        <div className="rounded-xl bg-[#FFF8EB] border border-[#E7C88B] px-3.5 py-2.5 text-xs text-[#6B420B] flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{reviewNote}</span>
        </div>
      )}

      <div className="bg-[#FAFAF8] rounded-2xl border border-[#EFECE6] p-4 flex items-center justify-center">
        {chartType === 'circular_12pa' && <CircularChartSvg />}
        {chartType === 'granny_square' && <GrannySquareSvg />}
        {chartType === 'mesh_grid' && <MeshGridSvg />}
        {chartType === 'oval_base' && <OvalBaseSvg />}
      </div>

      <p className="text-xs text-[#575D59] leading-relaxed">
        {getChartLegend(chartType)}
      </p>
    </div>
  );
};

function getChartTitle(type: VerifiedChartType): string {
  switch (type) {
    case 'circular_12pa':
      return tr("Base circular 12 pa", "Base circular de 12 puntos altos");
    case 'granny_square':
      return tr("Quadrado da vovó (Granny)", "Cuadrado de la abuela (granny)");
    case 'mesh_grid':
      return tr("Rede filé / ponto tela", "Malla / punto de red");
    case 'oval_base':
      return tr("Base oval com leques nas pontas", "Base ovalada con abanicos en los extremos");
  }
}

function getChartLegend(type: VerifiedChartType): string {
  switch (type) {
    case 'circular_12pa':
      return tr("Legenda: anel central tracejado = Anel Mágico · traços verticais = Ponto Alto (12 na 1ª volta, 24 na 2ª) · ponto cheio = Ponto Baixíssimo de fechamento.", "Leyenda: anillo central punteado = anillo mágico · líneas verticales = punto alto (12 en la 1.ª vuelta y 24 en la 2.ª) · punto sólido = punto deslizado de cierre.");
    case 'granny_square':
      return tr("Legenda: centro circular = Anel Mágico · conjuntos de 3 barras = bloquinhos de 3 Pontos Altos · arcos nos cantos = 2 ou 3 correntinhas de quina.", "Leyenda: centro circular = anillo mágico · grupos de 3 barras = 3 puntos altos · arcos en las esquinas = 2 o 3 cadenetas.");
    case 'mesh_grid':
      return tr("Legenda: traços verticais = Pontos Altos formando colunas · óvalos horizontais = correntinhas de espaço entre colunas.", "Leyenda: líneas verticales = puntos altos que forman columnas · óvalos horizontales = cadenetas de separación.");
    case 'oval_base':
      return tr("Legenda: óvalos centrais = cordão de correntinhas iniciais · laterais retas sem aumento · pontas em leque com aumentos distribuídos nas curvas.", "Leyenda: óvalos centrales = cadenetas iniciales · lados rectos sin aumento · extremos en abanico con aumentos repartidos en las curvas.");
  }
}

const CircularChartSvg: React.FC = () => (
  <svg
    viewBox="0 0 240 240"
    className="w-48 h-48 text-[#1B5E4A]"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    aria-label={tr("Gráfico de base circular com 12 pontos altos", "Gráfico de base circular con 12 puntos altos")}
  >
    <circle cx="120" cy="120" r="18" strokeDasharray="4 4" />
    <circle cx="120" cy="120" r="50" strokeOpacity="0.22" />
    <circle cx="120" cy="120" r="88" strokeOpacity="0.22" />
    {Array.from({ length: 12 }).map((_, i) => {
      const angle = (i * Math.PI * 2) / 12 - Math.PI / 2;
      const x1 = 120 + Math.cos(angle) * 20;
      const y1 = 120 + Math.sin(angle) * 20;
      const x2 = 120 + Math.cos(angle) * 48;
      const y2 = 120 + Math.sin(angle) * 48;
      return <line key={`r1-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} strokeLinecap="round" />;
    })}
    {Array.from({ length: 24 }).map((_, i) => {
      const angle = (i * Math.PI * 2) / 24 - Math.PI / 2;
      const x1 = 120 + Math.cos(angle) * 53;
      const y1 = 120 + Math.sin(angle) * 53;
      const x2 = 120 + Math.cos(angle) * 85;
      const y2 = 120 + Math.sin(angle) * 85;
      return <line key={`r2-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} strokeLinecap="round" />;
    })}
    <circle cx="120" cy="70" r="3.5" fill="currentColor" />
    <circle cx="120" cy="33" r="3.5" fill="currentColor" />
  </svg>
);

const GrannySquareSvg: React.FC = () => (
  <svg
    viewBox="0 0 240 240"
    className="w-48 h-48 text-[#1B5E4A]"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    aria-label={tr("Gráfico de quadrado da vovó com bloquinhos de três pontos altos", "Gráfico de cuadrado de la abuela con grupos de tres puntos altos")}
  >
    <circle cx="120" cy="120" r="14" strokeDasharray="4 4" />
    <rect x="66" y="66" width="108" height="108" rx="12" strokeOpacity="0.22" />
    <rect x="30" y="30" width="180" height="180" rx="18" strokeOpacity="0.22" />
    {/* 4 blocos na volta 1 */}
    {[0, 90, 180, 270].map((deg) => (
      <g key={deg} transform={`rotate(${deg} 120 120)`}>
        <line x1="112" y1="102" x2="108" y2="74" strokeLinecap="round" />
        <line x1="120" y1="102" x2="120" y2="74" strokeLinecap="round" />
        <line x1="128" y1="102" x2="132" y2="74" strokeLinecap="round" />
        <ellipse cx="152" cy="72" rx="6" ry="3.5" transform="rotate(-45 152 72)" />
      </g>
    ))}
    {/* Cantos na volta 2 */}
    {[45, 135, 225, 315].map((deg) => (
      <g key={`c-${deg}`} transform={`rotate(${deg} 120 120)`}>
        <line x1="113" y1="62" x2="105" y2="38" strokeLinecap="round" />
        <line x1="120" y1="62" x2="120" y2="38" strokeLinecap="round" />
        <line x1="127" y1="62" x2="135" y2="38" strokeLinecap="round" />
      </g>
    ))}
  </svg>
);

const MeshGridSvg: React.FC = () => (
  <svg
    viewBox="0 0 260 150"
    className="w-56 h-36 text-[#1B5E4A]"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    aria-label={tr("Gráfico de ponto tela em malha aberta", "Gráfico de punto de red en malla abierta")}
  >
    {[24, 62, 100].map((y) => (
      <g key={y}>
        {[24, 72, 120, 168, 216].map((x) => (
          <g key={`${y}-${x}`}>
            <line x1={x} y1={y} x2={x} y2={y + 28} strokeLinecap="round" />
            <line x1={x - 6} y1={y} x2={x + 6} y2={y} strokeLinecap="round" />
            {x < 216 && (
              <>
                <ellipse cx={x + 17} cy={y + 2} rx="6" ry="3.5" />
                <ellipse cx={x + 31} cy={y + 2} rx="6" ry="3.5" />
              </>
            )}
          </g>
        ))}
      </g>
    ))}
  </svg>
);

const OvalBaseSvg: React.FC = () => (
  <svg
    viewBox="0 0 280 160"
    className="w-60 h-36 text-[#1B5E4A]"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    aria-label={tr("Gráfico de base oval com leques nas pontas", "Gráfico de base ovalada con abanicos en los extremos")}
  >
    <rect x="24" y="24" width="232" height="112" rx="56" strokeOpacity="0.22" />
    <rect x="46" y="46" width="188" height="68" rx="34" strokeOpacity="0.22" />
    {/* Correntinha central */}
    {[88, 108, 128, 148, 168, 188].map((x) => (
      <ellipse key={x} cx={x} cy="80" rx="7" ry="4" />
    ))}
    {/* Laterais retas */}
    {[88, 108, 128, 148, 168, 188].map((x) => (
      <g key={`side-${x}`}>
        <line x1={x} y1="73" x2={x} y2="50" strokeLinecap="round" />
        <line x1={x} y1="87" x2={x} y2="110" strokeLinecap="round" />
      </g>
    ))}
    {/* Curvas nas extremidades */}
    {[-60, -30, 0, 30, 60].map((deg) => (
      <g key={`left-${deg}`} transform={`rotate(${deg} 76 80)`}>
        <line x1="68" y1="80" x2="36" y2="80" strokeLinecap="round" />
      </g>
    ))}
    {[-60, -30, 0, 30, 60].map((deg) => (
      <g key={`right-${deg}`} transform={`rotate(${deg} 204 80)`}>
        <line x1="212" y1="80" x2="244" y2="80" strokeLinecap="round" />
      </g>
    ))}
  </svg>
);
