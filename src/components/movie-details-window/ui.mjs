// ui.mjs
// Helpers compartidos para las vistas de la ventana de detalles (película/serie y persona).

import { escapeHtml } from '../../constants.mjs';

const TMDB_IMG_BASE = 'https://image.tmdb.org/t/p/';

const dateFormatter = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const moneyFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const integerFormatter = new Intl.NumberFormat('es-MX');

const languageNames = typeof Intl.DisplayNames === 'function'
  ? new Intl.DisplayNames(['es-MX'], { type: 'language' })
  : null;

/**
 * Devuelve la URL de TMDB para `path` y `size`, o `null` si no hay imagen.
 */
export function img(path, size = 'w500') {
  if (!path || typeof path !== 'string') return null;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${TMDB_IMG_BASE}${size}${cleanPath}`;
}

function getPlaceholderSvg(icon = 'media') {
  if (icon === 'person') {
    return /* html */ `
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="8.5" r="3.75" stroke="currentColor" stroke-width="1.5"/>
        <path d="M5 19.5c0-3.4 3.1-5.5 7-5.5s7 2.1 7 5.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
    `;
  }

  return /* html */ `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" stroke="currentColor" stroke-width="1.5"/>
      <path d="M3.5 15.5l4.2-4.2a1 1 0 0 1 1.4 0l3.4 3.4m-1.5-1.5 2.4-2.4a1 1 0 0 1 1.4 0l5.7 5.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="9" cy="9" r="1.25" fill="currentColor"/>
    </svg>
  `;
}

/**
 * Renderiza una etiqueta `<img>` válida o un placeholder visual si falta la imagen.
 */
export function renderImage(
  path,
  { size = 'w500', alt = '', className = '', placeholderClass = '', icon = 'media', lazy = true } = {}
) {
  const url = img(path, size);
  if (!url) {
    return `<div class="img-placeholder ${escapeHtml(placeholderClass)}" aria-hidden="true">${getPlaceholderSvg(icon)}</div>`;
  }

  const loadingAttr = lazy ? ' loading="lazy"' : '';
  return `<img class="${escapeHtml(className)}" src="${escapeHtml(url)}" alt="${escapeHtml(alt)}"${loadingAttr} decoding="async" />`;
}

/**
 * Formatea una fecha YYYY-MM-DD en es-MX usando UTC para evitar desfases de zona horaria.
 */
export function formatDate(targetDate) {
  if (!targetDate) return '—';
  const date = new Date(targetDate);
  if (Number.isNaN(date.getTime())) return '—';
  return dateFormatter.format(date);
}

/**
 * Extrae el año (4 dígitos) de una fecha ISO, o cadena vacía.
 */
export function formatYear(targetDate) {
  if (!targetDate || typeof targetDate !== 'string') return '';
  const match = targetDate.match(/^(\d{4})/);
  return match ? match[1] : '';
}

/**
 * Formatea minutos a "2 h 15 min" (o "45 min" / "2 h"). Devuelve null si no hay dato válido.
 */
export function formatRuntime(minutes) {
  if (!Number.isFinite(minutes) || minutes <= 0) return null;
  const total = Math.round(minutes);
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  if (hours > 0 && mins > 0) return `${hours} h ${mins} min`;
  if (hours > 0) return `${hours} h`;
  return `${mins} min`;
}

/**
 * Formatea una cantidad en dólares estadounidenses (USD). Devuelve null si es <= 0.
 */
export function formatMoney(amount) {
  if (!Number.isFinite(amount) || amount <= 0) return null;
  return moneyFormatter.format(amount);
}

/**
 * Calcula el porcentaje de calificación y el texto de votos.
 */
export function formatScore(voteAverage, voteCount = 0) {
  const hasVotes = Number.isFinite(voteAverage) && voteAverage > 0 && Number.isFinite(voteCount) && voteCount > 0;
  const percent = hasVotes ? Math.min(100, Math.max(0, Math.round(voteAverage * 10))) : null;
  const formattedVotes = Number.isFinite(voteCount) && voteCount > 0
    ? `${integerFormatter.format(voteCount)} ${voteCount === 1 ? 'voto' : 'votos'}`
    : 'Sin votos';

  return { percent, hasVotes, votesLabel: formattedVotes };
}

const DEPARTMENT_LABELS = {
  Acting: 'Actuación',
  Directing: 'Dirección',
  Writing: 'Guion',
  Production: 'Producción',
  Sound: 'Sonido',
  Camera: 'Fotografía',
  Editing: 'Edición',
  Art: 'Arte',
  Crew: 'Equipo',
  'Visual Effects': 'Efectos visuales',
  'Costume & Make-Up': 'Vestuario y maquillaje',
  Lighting: 'Iluminación',
};

/**
 * Traduce un nombre de departamento de TMDB al español.
 */
export function translateDepartment(department) {
  if (!department) return '';
  return DEPARTMENT_LABELS[department] ?? department;
}

/**
 * Traduce un código de idioma ISO a español (es-MX) con la primera letra en mayúscula.
 */
export function formatLanguage(code) {
  if (!code) return null;
  try {
    const label = languageNames?.of(code) || code;
    return label.charAt(0).toUpperCase() + label.slice(1);
  } catch {
    return code.toUpperCase();
  }
}

/**
 * Renderiza una tarjeta clicable para filas horizontales (recomendaciones o créditos).
 */
export function renderMediaCard({ id, mediaType, title, posterPath, subtitle = '' }) {
  const rawTitle = title || 'Sin título';
  const safeTitle = escapeHtml(rawTitle);
  const safeSubtitle = subtitle ? escapeHtml(subtitle) : '';

  return /* html */ `
    <li class="rec-item">
      <button
        class="rec-card"
        type="button"
        data-rec-id="${Number(id)}"
        data-rec-type="${escapeHtml(mediaType)}"
        aria-label="Ver detalles de ${safeTitle}"
      >
        <div class="rec-card__media">
          ${renderImage(posterPath, {
            size: 'w342',
            alt: `Póster de ${rawTitle}`,
            className: 'rec-card__img',
            icon: 'media',
            lazy: true,
          })}
        </div>
        <span class="rec-card__title">${safeTitle}</span>
        ${safeSubtitle ? `<span class="rec-card__year">${safeSubtitle}</span>` : ''}
      </button>
    </li>
  `;
}

/**
 * Renderiza un bloque lateral de datos clave (ficha técnica o datos personales).
 */
export function renderFactsBlock({ title, headingId, facts }) {
  if (!facts?.length) return '';
  const safeId = escapeHtml(headingId);
  const safeTitle = escapeHtml(title);

  return /* html */ `
    <section class="aside-block" aria-labelledby="${safeId}">
      <h3 id="${safeId}" class="aside-title">${safeTitle}</h3>
      <dl class="facts-list">
        ${facts.map((f) => /* html */ `
          <div class="fact-item">
            <dt>${escapeHtml(f.label)}</dt>
            <dd>${escapeHtml(f.value)}</dd>
          </div>
        `).join('')}
      </dl>
    </section>
  `;
}

/**
 * Genera el markup de una fila horizontal con scroll-snap y botones accesibles.
 */
export function renderHorizontalRow({ id, title, itemsHtml, listLabel = '', className = '' }) {
  if (!itemsHtml) return '';
  const safeId = escapeHtml(id);
  const safeTitle = escapeHtml(title);
  const safeListLabel = escapeHtml(listLabel || title);

  return /* html */ `
    <section class="details-section h-scroll-section ${escapeHtml(className)}" aria-labelledby="${safeId}-heading">
      <div class="section-header">
        <h3 id="${safeId}-heading" class="section-title">${safeTitle}</h3>
        <div class="row-controls">
          <button class="row-btn prev" type="button" aria-label="Anterior en ${safeTitle}">❮</button>
          <button class="row-btn next" type="button" aria-label="Siguiente en ${safeTitle}">❯</button>
        </div>
      </div>
      <ul class="h-scroll-list" aria-label="${safeListLabel}">
        ${itemsHtml}
      </ul>
    </section>
  `;
}

/**
 * Conecta los botones ❮ ❯ de todas las filas horizontales dentro de `root`.
 */
export function bindHorizontalRows(root) {
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const behavior = reducedMotion ? 'auto' : 'smooth';

  root.querySelectorAll('.h-scroll-section').forEach((section) => {
    const list = section.querySelector('.h-scroll-list');
    const prevBtn = section.querySelector('.row-btn.prev');
    const nextBtn = section.querySelector('.row-btn.next');
    if (!list || !prevBtn || !nextBtn) return;

    const scrollStep = () => Math.max(240, Math.round(list.clientWidth * 0.85));

    prevBtn.addEventListener('click', () => {
      list.scrollBy({ left: -scrollStep(), behavior });
    });

    nextBtn.addEventListener('click', () => {
      list.scrollBy({ left: scrollStep(), behavior });
    });
  });
}

export const rowButtonStyles = /* css */ `
  .row-btn {
    display: grid;
    place-items: center;
    width: 3.4rem;
    height: 3.4rem;
    border: 1px solid rgba(184, 183, 248, 0.22);
    border-radius: 50%;
    background: rgba(23, 25, 52, 0.7);
    color: var(--white);
    font-size: 1.4rem;
    line-height: 1;
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
  }

  .row-btn:focus-visible {
    outline: 2px solid var(--secondary-light-color);
    outline-offset: 2px;
  }

  @media (hover: hover) {
    .row-btn:hover {
      background: var(--secondary-light-color);
      border-color: var(--secondary-light-color);
      color: var(--primary-dark-color);
    }
  }

  @media (max-width: 768px) {
    .row-btn {
      width: 3rem;
      height: 3rem;
      font-size: 1.2rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .row-btn {
      transition: none;
    }
  }
`;

export const uiStyles = /* css */ `
  .img-placeholder {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    color: rgba(184, 183, 248, 0.45);
    background: linear-gradient(160deg, #14162d 0%, #0b0c1a 100%);
  }

  .img-placeholder svg {
    width: 34%;
    max-width: 5.2rem;
    height: auto;
  }

  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.6rem;
    margin-bottom: 1.6rem;
  }

  .section-title {
    position: relative;
    padding-left: 1.2rem;
    font-size: 1.9rem;
    font-weight: 600;
    letter-spacing: -0.01em;
    color: var(--white);
    line-height: 1.25;
  }

  .section-title::before {
    content: "";
    position: absolute;
    left: 0;
    top: 0.15em;
    bottom: 0.15em;
    width: 3px;
    border-radius: 2px;
    background: linear-gradient(180deg, var(--secondary-light-color), var(--tertiary-light-color));
  }

  .row-controls {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    flex-shrink: 0;
  }

  ${rowButtonStyles}

  .h-scroll-list {
    display: flex;
    gap: 1.4rem;
    list-style: none;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    -webkit-overflow-scrolling: touch;
    padding-bottom: 0.4rem;
    scrollbar-width: none;
  }

  .h-scroll-list::-webkit-scrollbar {
    display: none;
  }

  .h-scroll-list > li {
    scroll-snap-align: start;
    flex-shrink: 0;
  }

  .media-view,
  .skeleton-view {
    width: 100%;
    padding-bottom: 6.4rem;
    color: var(--white);
  }

  /* Cabecera con backdrop visible */
  .hero {
    position: relative;
    width: 100%;
  }

  .hero-backdrop {
    position: relative;
    width: 100%;
    height: clamp(340px, 55vh, 560px);
    overflow: hidden;
    background: #090a16;
  }

  .hero-backdrop--empty {
    height: clamp(190px, 24vh, 250px);
    background:
      radial-gradient(ellipse 80% 90% at 65% 20%, rgba(184, 183, 248, 0.2), transparent 65%),
      radial-gradient(ellipse 60% 70% at 25% 40%, rgba(203, 141, 236, 0.14), transparent 70%),
      #090a16;
  }

  .hero-backdrop__img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 22%;
  }

  .hero-backdrop__scrim {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(
        to bottom,
        rgba(9, 10, 22, 0.42) 0%,
        rgba(9, 10, 22, 0.06) 35%,
        rgba(9, 10, 22, 0.52) 72%,
        #090a16 100%
      ),
      linear-gradient(
        to right,
        rgba(9, 10, 22, 0.55) 0%,
        rgba(9, 10, 22, 0.12) 45%,
        transparent 75%
      );
  }

  .hero-inner {
    position: relative;
    z-index: 1;
    max-width: 118rem;
    margin: -17rem auto 0;
    padding: 0 3.2rem;
  }

  .hero-grid {
    display: grid;
    grid-template-columns: clamp(18.5rem, 20vw, 25.5rem) 1fr;
    gap: 3.2rem;
    align-items: end;
  }

  .poster-frame {
    width: 100%;
    aspect-ratio: 2 / 3;
    border-radius: 1rem;
    overflow: hidden;
    border: 1px solid rgba(232, 221, 255, 0.16);
    background: #101226;
    box-shadow: 0 20px 44px rgba(0, 0, 0, 0.7);
  }

  .poster-img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .hero-text {
    display: flex;
    flex-direction: column;
    gap: 1.6rem;
    min-width: 0;
    padding-bottom: 0.4rem;
  }

  .media-title {
    font-size: clamp(2.4rem, 3.2vw, 4.4rem);
    font-weight: 700;
    line-height: 1.08;
    letter-spacing: -0.02em;
    color: var(--white);
    text-wrap: balance;
  }

  .hero-extra {
    display: flex;
    flex-direction: column;
    gap: 1.6rem;
  }

  .meta-line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.8rem 1.2rem;
    font-size: 1.4rem;
    color: #d0cee6;
  }

  .cert-badge {
    display: inline-flex;
    align-items: center;
    padding: 0.25rem 0.75rem;
    border: 1px solid rgba(232, 221, 255, 0.36);
    border-radius: 0.4rem;
    background: rgba(23, 25, 52, 0.78);
    color: var(--primary-light-color);
    font-size: 1.25rem;
    font-weight: 600;
    letter-spacing: 0.02em;
  }

  /* Contenedor principal */
  .details-container {
    display: flex;
    flex-direction: column;
    gap: 4.4rem;
    max-width: 118rem;
    margin: 4rem auto 0;
    padding: 0 3.2rem;
  }

  .dossier-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 31rem;
    gap: 4rem;
    align-items: start;
  }

  .dossier-grid--single {
    grid-template-columns: minmax(0, 1fr);
  }

  .dossier-main {
    display: flex;
    flex-direction: column;
    gap: 3.2rem;
    min-width: 0;
  }

  .details-section {
    min-width: 0;
  }

  .details-section > .section-title {
    margin-bottom: 1.4rem;
  }

  .overview-text {
    max-width: 65ch;
    font-size: 1.6rem;
    line-height: 1.65;
    color: #deddf0;
  }

  /* Lateral de datos */
  .dossier-aside {
    display: flex;
    flex-direction: column;
    gap: 2.4rem;
    padding: 2.2rem;
    border-radius: 1.2rem;
    border: 1px solid rgba(184, 183, 248, 0.14);
    background: rgba(23, 25, 52, 0.56);
  }

  .aside-block {
    display: flex;
    flex-direction: column;
    gap: 1.4rem;
  }

  .aside-title {
    font-size: 1.65rem;
    font-weight: 600;
    color: var(--primary-light-color);
  }

  .facts-list {
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
  }

  .fact-item dt {
    font-size: 1.28rem;
    color: #a9a8c4;
    margin-bottom: 0.25rem;
  }

  .fact-item dd {
    font-size: 1.45rem;
    color: var(--white);
    line-height: 1.4;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }

  /* Tarjetas clicables en filas horizontales (recomendaciones / conocido por) */
  .rec-item {
    width: 16.5rem;
  }

  .rec-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.7rem;
    width: 100%;
    padding: 0;
    border: none;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .rec-card__media {
    width: 100%;
    aspect-ratio: 2 / 3;
    border-radius: 0.8rem;
    overflow: hidden;
    border: 1px solid rgba(184, 183, 248, 0.14);
    background: #101226;
    transition: border-color 160ms ease, transform 160ms ease;
  }

  .rec-card__img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .rec-card__title {
    font-size: 1.4rem;
    font-weight: 500;
    color: var(--white);
    line-height: 1.3;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .rec-card__year {
    font-size: 1.25rem;
    color: #a9a8c4;
    line-height: 1.3;
    font-variant-numeric: tabular-nums;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .rec-card:focus-visible {
    outline: 2px solid var(--secondary-light-color);
    outline-offset: 4px;
    border-radius: 0.8rem;
  }

  @media (hover: hover) {
    .rec-card:hover .rec-card__media {
      border-color: var(--secondary-light-color);
      transform: translateY(-2px);
    }
    .rec-card:hover .rec-card__title {
      color: var(--secondary-light-color);
    }
  }

  /* Skeleton compartido */
  .sk-box {
    border-radius: 0.6rem;
    background: linear-gradient(90deg, #111326 25%, #1d203d 50%, #111326 75%);
    background-size: 200% 100%;
    animation: media-shimmer 1.4s linear infinite;
  }

  @keyframes media-shimmer {
    from { background-position: 200% 0; }
    to { background-position: -200% 0; }
  }

  .sk-backdrop {
    width: 100%;
    height: clamp(340px, 55vh, 560px);
    border-radius: 0;
  }

  .sk-poster {
    width: 100%;
    aspect-ratio: 2 / 3;
    border-radius: 1rem;
  }

  .sk-title {
    height: 4rem;
    width: min(44rem, 85%);
  }

  .sk-chips {
    display: flex;
    gap: 0.8rem;
  }

  .sk-chip {
    width: 8rem;
    height: 2.6rem;
    border-radius: 999px;
  }

  .sk-actions {
    display: flex;
    align-items: center;
    gap: 1.8rem;
  }

  .sk-ring {
    width: 5.2rem;
    height: 5.2rem;
    border-radius: 50%;
  }

  .sk-btn {
    width: 14rem;
    height: 4rem;
    border-radius: 999px;
  }

  .sk-heading {
    width: 14rem;
    height: 2.2rem;
    margin-bottom: 1.2rem;
  }

  .sk-line {
    width: 100%;
    height: 1.5rem;
    margin-bottom: 1rem;
  }

  .sk-line--md {
    width: 72%;
  }

  .sk-line--sm {
    width: 56%;
  }

  .sk-line--xs {
    width: 38%;
  }

  .sk-aside {
    min-height: 22rem;
  }

  .sk-cast-row {
    display: flex;
    gap: 1.4rem;
    overflow: hidden;
  }

  .sk-cast-card {
    width: 14.5rem;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
  }

  .sk-cast-img {
    width: 100%;
    aspect-ratio: 2 / 3;
    border-radius: 0.8rem;
  }

  @media (max-width: 960px) {
    .dossier-grid {
      grid-template-columns: minmax(0, 1fr) 26rem;
      gap: 2.8rem;
    }
  }

  @media (max-width: 768px) {
    .media-view,
    .skeleton-view {
      padding-bottom: 4.8rem;
    }

    .hero-backdrop,
    .sk-backdrop {
      height: clamp(145px, 21vh, 200px);
    }

    .hero-backdrop--empty {
      height: 11rem;
    }

    .hero-inner {
      margin-top: -5.4rem;
      padding: 0 1.6rem;
    }

    .hero-grid {
      grid-template-columns: 9.2rem 1fr;
      column-gap: 1.4rem;
      row-gap: 1.4rem;
      align-items: end;
    }

    .poster-frame {
      border-radius: 0.7rem;
    }

    .hero-text {
      display: contents;
    }

    .hero-heading {
      grid-column: 2;
      align-self: end;
      min-width: 0;
    }

    .media-title {
      font-size: clamp(2rem, 5.5vw, 2.6rem);
    }

    .hero-extra {
      grid-column: 1 / -1;
      gap: 1.4rem;
    }

    .details-container {
      gap: 3.2rem;
      margin-top: 2.8rem;
      padding: 0 1.6rem;
    }

    .dossier-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 2.8rem;
    }

    .dossier-aside {
      padding: 1.8rem;
    }

    .rec-item {
      width: 13.2rem;
    }

    .sk-cast-card {
      width: 12rem;
    }

    .section-title {
      font-size: 1.7rem;
    }

    .h-scroll-list {
      gap: 1.2rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .h-scroll-list {
      scroll-behavior: auto;
    }
    .rec-card__media {
      transition: none;
    }
    .sk-box {
      animation: none;
    }
  }
`;
