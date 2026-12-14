import { BookOpen, Calculator, Layers, UserRound } from 'lucide-react';

const previews = {
  'passo-a-passo': {
    heading: 'Patrón paso a paso',
    label: 'Paso 1 de 4',
    value: 'Anillo mágico',
    caption: 'Comienza con 6 puntos bajos en el anillo.',
    items: [['Materiales', 'Hilo y aguja'], ['Siguiente paso', 'Aumentos']],
  },
  contador: {
    heading: 'Contador de vueltas',
    label: 'Vueltas completadas',
    value: '08 / 24',
    caption: 'Retoma tu pieza desde la última vuelta registrada.',
    items: [['Proyecto', 'Bolso de crochet'], ['Próxima vuelta', '09']],
  },
  calculadora: {
    heading: 'Calculadora de precios',
    label: 'Precio de venta sugerido',
    value: '130,00',
    caption: 'Ejemplo en tu moneda.',
    items: [['Materiales y extras', '40,00'], ['Mano de obra (3 h)', '60,00'], ['Costo base', '100,00'], ['Recargo (30 %)', '30,00']],
  },
};

const tabs = [[BookOpen, 'Patrones'], [Calculator, 'Herramientas'], [Layers, 'Mis piezas'], [UserRound, 'Perfil']] as const;

export type QuizPreviewName = keyof typeof previews;

export function QuizResultPreview({ name, className }: { name: QuizPreviewName; className: string }) {
  const preview = previews[name];
  return (
    <figure className={className}>
      <div className="overflow-hidden rounded-2xl border border-[#edd0dc] bg-[#f8f6ee] text-[#334b36]">
        <div className="border-b border-[#dfe4d8] bg-white px-4 py-3 font-display text-base font-bold">Crochela</div>
        <div className="space-y-3 p-3">
          <p className="text-sm font-bold">{preview.heading}</p>
          <div className="rounded-xl border border-[#dfe4d8] bg-white p-3">
            <p className="text-xs font-semibold">{preview.label}</p>
            <p className="my-2 font-display text-xl font-bold leading-tight">{preview.value}</p>
            <p className="text-xs leading-relaxed">{preview.caption}</p>
          </div>
          <dl className="divide-y divide-[#e4e8df] rounded-xl bg-[#edf1e8] px-3 text-xs">
            {preview.items.map(([label, value]) => (
              <div key={label} className="flex flex-wrap justify-between gap-x-2 gap-y-1 py-2">
                <dt>{label}</dt><dd className="font-bold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="grid grid-cols-4 gap-1 bg-white px-2 py-3 text-center text-[9px]" aria-hidden="true">
          {tabs.map(([Icon, label]) => (
            <span key={label} className="flex flex-col items-center gap-1"><Icon size={13} />{label}</span>
          ))}
        </div>
      </div>
      <figcaption className="mt-2 text-center text-xs text-[#604858]">Vista ilustrativa de la aplicación</figcaption>
    </figure>
  );
}
