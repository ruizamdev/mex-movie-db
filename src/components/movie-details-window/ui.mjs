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

  @media (max-width: 768px) {
    .section-title {
      font-size: 1.7rem;
    }

    .row-btn {
      width: 3rem;
      height: 3rem;
      font-size: 1.2rem;
    }

    .h-scroll-list {
      gap: 1.2rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .h-scroll-list {
      scroll-behavior: auto;
    }
    .row-btn {
      transition: none;
    }
  }
`;
