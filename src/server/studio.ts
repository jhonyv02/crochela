export const STUDIO_ID = 'crochela-studio' as const;
export const STUDIO_PRICE_CENTS = 1990;

export interface StudioInput {
  width: number; height: number; stitches: number; rows: number;
  sampleGrams: number; materials: number; hours: number; hourly: number;
}
export function calculateStudio(raw: unknown) {
  if (!raw || typeof raw !== 'object') throw new Error('Informe as medidas.');
  const body = raw as Record<string, unknown>;
  const limits: Record<keyof StudioInput, [number, number]> = {
    width:[0.1,10000], height:[0.1,10000], stitches:[0.1,1000], rows:[0.1,1000],
    sampleGrams:[0.01,10000], materials:[0,1000000], hours:[0,100000], hourly:[0,1000000],
  };
  const n = {} as StudioInput;
  for (const key of Object.keys(limits) as (keyof StudioInput)[]) {
    const value = body[key];
    const [min,max] = limits[key];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
      throw new Error('Confira as medidas e os valores informados.');
    }
    n[key] = value;
  }
  return {
    stitches: Math.max(1,Math.round(n.width*n.stitches/10)),
    rows: Math.max(1,Math.round(n.height*n.rows/10)),
    yarnGrams: Math.ceil(n.width*n.height*n.sampleGrams/100*1.1),
    costCents: Math.round((n.materials+n.hours*n.hourly)*100),
  };
}
