import { tr } from '../i18n';
import { useState } from 'react';
import photos from '../data/realCrochetPhotos.json';

type Photo = (typeof photos)[number];

function RealPhoto({ photo }: { photo: Photo }) {
  const [failed, setFailed] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  return (
    <figure className="overflow-hidden rounded-2xl border border-[#E5E2DC] bg-white shadow-sm">
      <div className="aspect-square bg-[#F5F3EE] overflow-hidden">
        {unavailable ? (
          <p className="flex h-full items-center justify-center p-4 text-sm text-[#575D59] text-center">{tr("Fotografia temporariamente indisponível.", "Fotografía temporalmente no disponible.")}</p>
        ) : (
          <img src={failed ? photo.original : '/real-crochet/' + photo.id + '.webp'}
            alt={photo.title + tr(" — fotografia de uma peça artesanal", " — fotografía de una pieza artesanal")}
            loading="lazy" decoding="async" width={600} height={600}
            referrerPolicy="no-referrer"
            onError={() => { if (failed) setUnavailable(true); else setFailed(true); }}
            className="w-full h-full object-contain" />
        )}
      </div>
      <figcaption className="px-3 py-3">
        <p className="text-sm sm:text-base font-semibold text-[#1F2421]">{photo.title}</p>
      </figcaption>
    </figure>
  );
}

export function RealCrochetGallery() {
  return (
    <section id="inspiracao-croche-real" className="py-10 sm:py-14 bg-white border-b border-[#E5E2DC]" aria-labelledby="real-crochet-title">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <p className="text-xs font-bold tracking-wide text-[#1B5E4A]">{tr("INSPIRAÇÃO EM CROCHÊ", "INSPIRACIÓN EN CROCHET")}</p>
        <h2 id="real-crochet-title" className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#1F2421]">{tr("Inspiração: peças feitas à mão", "Inspiración: piezas hechas a mano")}</h2>
        <p className="mt-2 text-sm sm:text-base text-[#575D59] max-w-2xl">{tr("Referências de artesãos independentes para inspirar seus próprios projetos.", "Referencias de artesanos independientes para inspirar tus propios proyectos.")}</p>
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {photos.map(photo => <RealPhoto key={photo.id} photo={photo} />)}
        </div>

        <details className="mt-5 text-xs text-[#575D59]">
          <summary className="cursor-pointer w-fit font-medium">{tr("Créditos e licenças das fotografias", "Créditos y licencias de las fotografías")}</summary>
          <ul className="mt-3 space-y-2 leading-relaxed">
            {photos.map(photo => (
              <li key={photo.id} className="break-words">
                {photo.title} — <a href={photo.source} target="_blank" rel="noopener noreferrer" className="underline">{photo.author}</a> · <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">{photo.license}</a> · tamanho adaptado
              </li>
            ))}
          </ul>
        </details>

      </div>
    </section>
  );
}
