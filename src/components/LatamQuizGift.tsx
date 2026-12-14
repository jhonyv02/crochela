import { useRef, useState } from 'react';
import { Download, Gift, Volume2, VolumeX } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { language } from '../i18n';
import { countryMarket, detectedPaymentCountry, paymentMarket } from '../paymentMarket';

export const latamQuizGifts = {
  hilo: { file: 'hilo-correcto', title: 'Hilo Correcto, Patrón Sin Misterio' },
  vueltas: { file: 'nunca-pierdas-la-vuelta', title: 'Nunca Pierdas la Vuelta' },
  patrones: { file: 'mis-patrones-en-orden', title: 'Mis Patrones en Orden' },
  precios: { file: 'cuanto-cobrar', title: '¿Cuánto Cobrar por Mi Crochet?' },
};

const latamCountries = new Set('AR BO CL CO CR CU DO EC GT HN MX NI PA PE PR PY SV UY VE'.split(' '));

export function isSpanishLatamQuiz(
  params = new URLSearchParams(window.location.search),
  locales = navigator.languages?.length ? navigator.languages : [navigator.language],
) {
  if (language !== 'es') return false;
  const campaignCountry = params.get('country')?.trim().toUpperCase();
  if (campaignCountry && countryMarket(campaignCountry)) return latamCountries.has(campaignCountry);
  if (params.get('region') === 'latam') return true;
  if (paymentMarket !== 'international') return false;
  if (detectedPaymentCountry) return latamCountries.has(detectedPaymentCountry);
  const spanishLocale = locales.find(locale => /^es(?:-|$)/i.test(locale));
  const region = spanishLocale?.split('-').at(-1)?.toUpperCase();
  return region === '419' || latamCountries.has(region ?? '');
}

const colors = ['#a71951', '#ee8199', '#efb449', '#7d9c55', '#bd6046'];

function playConfettiPop() {
  if (!window.AudioContext) return;
  const context = new AudioContext();
  const buffer = context.createBuffer(1, Math.floor(context.sampleRate * .24), context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    const t = i / context.sampleRate;
    samples[i] = (Math.random() * 2 - 1) * Math.exp(-t * 32) * .26
      + Math.sin(2 * Math.PI * (155 * t - 230 * t * t)) * Math.exp(-t * 55) * .28;
  }
  const pop = context.createBufferSource();
  pop.buffer = buffer;
  pop.connect(context.destination);
  const close = () => { void context.close().catch(() => {}); };
  pop.onended = close;
  pop.start();
  void context.resume().catch(close);
}

export function LatamQuizGift({ gift, initialSound }: {
  gift: (typeof latamQuizGifts)[keyof typeof latamQuizGifts];
  initialSound: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(initialSound);
  const reduceMotion = useReducedMotion();
  const download = useRef<HTMLAnchorElement>(null);
  const asset = '/quiz-regalos/' + gift.file;

  function reveal() {
    if (sound) {
      try { playConfettiPop(); } catch { /* Audio is optional. */ }
    }
    setOpen(true);
    requestAnimationFrame(() => download.current?.focus({ preventScroll: true }));
  }

  return (
    <section className="relative mt-5 rounded-2xl border border-[#edd0dc] bg-[#fff5f8] p-5 text-center" aria-labelledby="quiz-gift-title">
      <div role="status">
        <h2 id="quiz-gift-title" className="font-display text-2xl font-bold text-[#78163e]">
          {open ? '¡Felicidades! Este regalo es tuyo' : '¡Tienes un regalo!'}
        </h2>
      </div>
      {open ? (
        <>
          {!reduceMotion && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
              {Array.from({ length: 30 }, (_, index) => (
                <motion.span key={index}
                  className="absolute left-1/2 top-16 h-2 w-1.5 rounded-sm"
                  style={{ backgroundColor: colors[index % colors.length] }}
                  initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
                  animate={{ x: [0, (index % 2 ? 1 : -1) * (28 + index * 5), (index % 2 ? 1 : -1) * (38 + index * 6)], y: [0, -45 - index % 6 * 10, 130 + index % 7 * 12], rotate: 150 + index * 26, opacity: [1, 1, 0] }}
                  transition={{ duration: .85 + index % 5 * .08 }}
                />
              ))}
            </div>
          )}
          <img src={asset + '.webp'} alt="" width={640} height={640} decoding="async" className="mx-auto mt-4 w-full max-w-52 rounded-xl" />
          <p className="mt-3 font-bold">{gift.title}</p>
          <a ref={download} href={asset + '.pdf'} download
            className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#a71951] px-5 py-2 font-bold text-white hover:bg-[#861340]">
            <Download size={18} aria-hidden="true" /> Descargar mi regalo gratis
          </a>
        </>
      ) : (
        <>
          <p className="mt-2 text-sm text-[#604858]">Elegimos una guía para ayudarte con tu próximo proyecto.</p>
          <button type="button" onClick={reveal}
            className="mt-4 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#a71951] px-5 py-2 font-bold text-white hover:bg-[#861340]">
            <Gift size={18} aria-hidden="true" /> Abrir mi regalo
          </button>
          <button type="button" onClick={() => setSound(!sound)} aria-pressed={sound}
            className="mx-auto mt-2 flex min-h-11 cursor-pointer items-center gap-2 px-2 text-sm text-[#604858]">
            {sound ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
            {sound ? 'Sonido activado' : 'Sonido desactivado'}
          </button>
        </>
      )}
    </section>
  );
}
