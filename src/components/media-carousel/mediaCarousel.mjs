// mediaCarousel.mjs
// Base común de los carruseles de tendencias (películas, series y personas).
// Cada subclase define `static config`:
//   { heading, mediaType, listPath, errorText, genresPath?, sortByPopularity? }

import { api, escapeHtml } from '../../constants.mjs';
import { openDetails } from '../../router.mjs';
import { formatYear, renderImage, rowButtonStyles } from '../movie-details-window/ui.mjs';

const SKELETON_COUNT = 6;

export class MediaCarousel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  get config() {
    return this.constructor.config;
  }

  connectedCallback() {
    this.render();
    this.section = this.shadowRoot.querySelector('.carousel-section');
    this.list = this.shadowRoot.querySelector('.card-list');
    this.status = this.shadowRoot.querySelector('.status');
    this.bindScrollButtons();
    this.load();
  }

  async load() {
    this.showLoading();
    try {
      const listPromise = api(this.config.listPath);
      const genresPromise = this.config.genresPath
        ? api(this.config.genresPath)
        : Promise.resolve(null);
      const [genresRes, { data }] = await Promise.all([genresPromise, listPromise]);

      const genreMap = new Map(
        (genresRes?.data?.genres || []).map(genre => [genre.id, genre.name])
      );
      const results = data.results || [];
      const items = this.config.sortByPopularity === false
        ? [...results]
        : [...results].sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));

      this.list.replaceChildren(...items.map((item, idx) => this.createCard(item, idx + 1, genreMap)));
      this.list.scrollLeft = 0;
      this.setState('ready');
      this.updateScrollButtons();
    } catch (error) {
      console.error(`[${this.localName}] ${this.config.errorText}`, error);
      this.showError();
    }
  }

  setState(state) {
    this.section.dataset.state = state;
    this.section.setAttribute('aria-busy', String(state === 'loading'));
  }

  showLoading() {
    this.status.replaceChildren();
    const skeletons = Array.from({ length: SKELETON_COUNT }, () => {
      const li = document.createElement('li');
      li.className = 'card skeleton';
      li.setAttribute('aria-hidden', 'true');
      li.innerHTML = /* html */ `
        <div class="skeleton-card">
          <div class="skeleton-card__media"></div>
          <div class="skeleton-card__body">
            <span class="skeleton-card__line skeleton-card__line--title"></span>
            <span class="skeleton-card__line skeleton-card__line--meta"></span>
            <span class="skeleton-card__line skeleton-card__line--extra"></span>
          </div>
        </div>
      `;
      return li;
    });
    this.list.replaceChildren(...skeletons);
    this.setState('loading');
  }

  showError() {
    this.list.replaceChildren();
    this.status.innerHTML = /* html */ `
      <div class="error" role="alert">
        <p>${this.config.errorText}</p>
        <button class="retry-btn" type="button">Reintentar</button>
      </div>
    `;
    this.status.querySelector('.retry-btn').addEventListener('click', () => this.load());
    this.setState('error');
  }

  createCard(item, rank, genreMap) {
    const rawTitle = item.title ?? item.name ?? 'Sin título';
    const title = escapeHtml(rawTitle);
    const year = formatYear(item.release_date ?? item.first_air_date);

    // Mostrar calificación solo si existen votos reales
    const hasVotes = Number.isFinite(item.vote_average)
      && item.vote_average > 0
      && (item.vote_count === undefined || item.vote_count > 0);
    const ratingHtml = hasVotes
      ? `<span class="media-card__rating"><span aria-hidden="true">★</span><span class="sr-only">Calificación</span> ${item.vote_average.toFixed(1)}</span>`
      : 'Sin votos';
    const metaHtml = year ? `${escapeHtml(year)} · ${ratingHtml}` : ratingHtml;

    const genres = (item.genre_ids || [])
      .map((id) => genreMap.get(id))
      .filter(Boolean)
      .slice(0, 3);
    const genresText = genres.length ? escapeHtml(genres.join(', ')) : '';

    const card = document.createElement('li');
    card.className = 'card';
    card.innerHTML = /* html */ `
      <button
        class="media-card"
        type="button"
        aria-label="Ver detalles de ${title}, número ${Number(rank)}"
      >
        <div class="media-card__media">
          ${renderImage(item.poster_path, {
            size: 'w342',
            alt: rawTitle,
            className: 'media-card__img',
            icon: 'media',
            lazy: true,
          })}
          <span class="media-card__rank" aria-hidden="true">#${Number(rank)}</span>
        </div>
        <div class="media-card__body">
          <span class="media-card__title">${title}</span>
          <span class="media-card__meta">${metaHtml}</span>
          ${genresText ? `<span class="media-card__extra">${genresText}</span>` : ''}
        </div>
      </button>
    `;

    card.querySelector('.media-card')
      .addEventListener('click', () => openDetails(item.id, this.config.mediaType));

    return card;
  }

  bindScrollButtons() {
    this.prevBtn = this.shadowRoot.querySelector('.row-btn.prev');
    this.nextBtn = this.shadowRoot.querySelector('.row-btn.next');
    this.nextBtn.addEventListener('click', () => this.list.scrollBy({ left: this.list.clientWidth, behavior: 'smooth' }));
    this.prevBtn.addEventListener('click', () => this.list.scrollBy({ left: -this.list.clientWidth, behavior: 'smooth' }));

    // Deshabilitar la flecha que ya no lleva a ningún lado (inicio / final de la fila).
    this.updateScrollButtons = () => {
      // Tolerancia: scroll-snap + el relleno de la lista dejan unos px de holgura en los extremos.
      const EDGE = 8;
      const maxScroll = this.list.scrollWidth - this.list.clientWidth;
      this.prevBtn.disabled = this.list.scrollLeft <= EDGE;
      this.nextBtn.disabled = this.list.scrollLeft >= maxScroll - EDGE;
    };
    this.list.addEventListener('scroll', this.updateScrollButtons, { passive: true });
    new ResizeObserver(this.updateScrollButtons).observe(this.list);
  }

  render() {
    this.shadowRoot.innerHTML = '';
    this.shadowRoot.appendChild(this.getTemplate().content.cloneNode(true));
  }

  getTemplate() {
    const tpl = document.createElement('template');
    tpl.innerHTML = /* html */ `
      <section class="carousel-section" data-state="loading" aria-busy="true" aria-labelledby="carousel-heading">
        <div class="carousel-header">
          <h2 id="carousel-heading">${this.config.heading}</h2>
          <!-- Mismos controles que el hero y las filas de la ventana de detalles -->
          <div class="row-controls">
            <button class="row-btn prev" type="button" aria-label="Anterior en ${this.config.heading}">❮</button>
            <button class="row-btn next" type="button" aria-label="Siguiente en ${this.config.heading}">❯</button>
          </div>
        </div>
        <div class="carousel">
          <ul class="card-list"></ul>
        </div>
        <div class="status"></div>
      </section>
      <style>${MediaCarousel.styles}${this.constructor.extraStyles || ''}</style>
    `;
    return tpl;
  }

  static styles = /* css */ `
    :host {
      display: flex;
      justify-content: center;
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    .carousel-section {
      width: 98%;
    }

    .carousel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.6rem;
      padding-block: 25px 4px;
      padding-inline: 5px;
    }

    .carousel-section h2 {
      margin: 0;
      font-size: clamp(1.6rem, 2vw, 2.4rem);
    }

    .row-controls {
      display: flex;
      align-items: center;
      gap: 0.8rem;
      flex-shrink: 0;
    }

    ${rowButtonStyles}

    .row-btn:disabled {
      opacity: 0.35;
      cursor: default;
      pointer-events: none;
    }

    .carousel {
      position: relative;
    }

    .card-list {
      display: flex;
      align-items: stretch;
      /* Espacio mínimo para no recortar el anillo de foco en los bordes */
      margin: 6px 0 0;
      padding: 4px 3px;
      gap: 1rem;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      scroll-behavior: smooth;
      list-style: none;

      /* Ocultar la barra de scroll */
      scrollbar-width: none;
    }

    .card-list::-webkit-scrollbar {
      display: none;
    }

    /* Default: 5 items */
    .card {
      position: relative;
      flex: 0 0 calc((100% - 4 * 1rem) / 5);
      box-sizing: border-box;
      scroll-snap-align: start;
    }

    /* ≤1200px: 3 items */
    @media (max-width: 1200px) {
      .card { flex-basis: calc((100% - 2 * 1rem) / 3); }
    }

    /* ≤768px: 2 items */
    @media (max-width: 768px) {
      .card { flex-basis: calc((100% - 1 * 1rem) / 2); }
    }

    /* Tarjeta unificada de carrusel */
    .media-card {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      padding: 0;
      border: 1px solid rgba(184, 183, 248, 0.16);
      border-radius: 0.8rem;
      overflow: hidden;
      background: rgba(16, 18, 38, 0.88);
      color: var(--white);
      font: inherit;
      text-align: left;
      cursor: pointer;
      transition: border-color 160ms ease, background-color 160ms ease, transform 160ms ease;
    }

    button:focus-visible {
      outline: 2px solid var(--secondary-light-color);
      outline-offset: 3px;
    }

    .media-card:focus-visible {
      outline: 2px solid var(--secondary-light-color);
      outline-offset: 2px;
    }

    .media-card__media {
      position: relative;
      width: 100%;
      aspect-ratio: 2 / 3;
      overflow: hidden;
      background: #101226;
      flex-shrink: 0;
    }

    .media-card__img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 220ms ease;
    }

    .media-card__rank {
      position: absolute;
      top: 0.8rem;
      left: 0.8rem;
      padding: 0.35rem 0.85rem;
      border: 1px solid rgba(184, 183, 248, 0.35);
      border-radius: 0.6rem;
      background: rgba(11, 12, 26, 0.88);
      color: var(--primary-light-color);
      font-size: clamp(1.3rem, 1.1vw, 1.6rem);
      font-weight: 700;
      line-height: 1.2;
      font-variant-numeric: tabular-nums;
      pointer-events: none;
    }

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

    .media-card__body {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      flex: 1;
      padding: 1.1rem 1.2rem 1.3rem;
    }

    .media-card__title {
      font-size: clamp(1.35rem, 1.15vw, 1.6rem);
      font-weight: 600;
      line-height: 1.25;
      color: var(--white);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      transition: color 160ms ease;
    }

    .media-card__meta {
      font-size: clamp(1.15rem, 0.95vw, 1.3rem);
      font-weight: 500;
      color: var(--secondary-light-color);
      line-height: 1.25;
      font-variant-numeric: tabular-nums;
    }

    .media-card__extra {
      margin-top: 0.15rem;
      font-size: clamp(1.15rem, 0.95vw, 1.28rem);
      line-height: 1.35;
      color: #b4b3cc;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
    }

    @media (hover: hover) {
      .media-card:hover {
        border-color: var(--secondary-light-color);
        background: rgba(23, 25, 52, 0.92);
      }

      .media-card:hover .media-card__title {
        color: var(--secondary-light-color);
      }

      .media-card:hover .media-card__img {
        transform: scale(1.03);
      }
    }

    .retry-btn {
      align-self: center;
      margin-block-start: 0.6em;
      padding: 0.5em 1.2em;
      border: none;
      border-radius: 0.4em;
      color: var(--primary-dark-color);
      background-color: var(--secondary-light-color);
      font: inherit;
      white-space: nowrap;
      cursor: pointer;
    }

    .retry-btn:hover {
      background-color: var(--tertiary-light-color);
    }

    /* Estado: cargando */
    .skeleton-card {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      border: 1px solid rgba(184, 183, 248, 0.12);
      border-radius: 0.8rem;
      overflow: hidden;
      background: rgba(16, 18, 38, 0.88);
    }

    .skeleton-card__media,
    .skeleton-card__line {
      background: linear-gradient(90deg, #16161c 25%, #262633 50%, #16161c 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s linear infinite;
    }

    .skeleton-card__media {
      width: 100%;
      aspect-ratio: 2 / 3;
      flex-shrink: 0;
    }

    .skeleton-card__body {
      display: flex;
      flex-direction: column;
      gap: 0.7rem;
      flex: 1;
      padding: 1.1rem 1.2rem 1.3rem;
    }

    .skeleton-card__line {
      display: block;
      border-radius: 0.4rem;
    }

    .skeleton-card__line--title {
      height: 1.8rem;
      width: 82%;
    }

    .skeleton-card__line--meta {
      height: 1.4rem;
      width: 52%;
    }

    .skeleton-card__line--extra {
      height: 1.4rem;
      width: 90%;
      margin-top: 0.15rem;
    }

    @keyframes shimmer {
      from { background-position: 200% 0; }
      to { background-position: -200% 0; }
    }

    /* Mientras carga, los controles ocupan su lugar (sin salto de layout) */
    [data-state="loading"] .row-controls {
      visibility: hidden;
    }

    [data-state="error"] .row-controls,
    [data-state="error"] .carousel {
      display: none;
    }

    /* Estado: error */
    .status:empty {
      display: none;
    }

    .error {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.2rem;
      padding: 4rem 2rem;
      font-size: 1.6rem;
      text-align: center;
    }

    @media (prefers-reduced-motion: reduce) {
      .skeleton-card__media,
      .skeleton-card__line {
        animation: none;
      }

      .card-list {
        scroll-behavior: auto;
      }

      .media-card,
      .media-card__img,
      .media-card__title {
        transition: none;
      }

      .media-card:hover .media-card__img {
        transform: none;
      }
    }

    @media (width <= 480px) {
      .carousel-header {
        padding-inline: 20px;
      }
    }
  `;
}
