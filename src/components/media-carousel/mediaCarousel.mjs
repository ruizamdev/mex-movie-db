// mediaCarousel.mjs
// Base común de los carruseles y cuadrículas de tendencias (películas, series y personas).
// Cada subclase define `static config`:
//   { heading, mediaType, listPath, errorText, morePath?, genresPath?, sortByPopularity? }

import { api, escapeHtml } from '../../constants.mjs';
import { openDetails } from '../../router.mjs';
import { formatYear, renderImage, rowButtonStyles } from '../movie-details-window/ui.mjs';

const SKELETON_COUNT_CAROUSEL = 6;
const SKELETON_COUNT_GRID = 18;
const SKELETON_COUNT_LOAD_MORE = 6;
const MAX_GRID_PAGES = 5;
const BASE_URL = import.meta.env.BASE_URL || '/';

function resolveMoreHref(rawHref, morePath) {
  const normalizedBase = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`;
  if (rawHref !== null) {
    const trimmed = rawHref.trim();
    if (!trimmed) return null;
    if (/^(?:https?:)?\/\/|^\/|^#/.test(trimmed)) return trimmed;
    return `${normalizedBase}${trimmed.replace(/^\.?\//, '')}`;
  }
  if (!morePath) return null;
  return `${normalizedBase}${morePath.replace(/^\//, '')}`;
}

export class MediaCarousel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.requestId = 0;
    this.currentPage = 1;
    this.totalPages = 1;
    this.nextRank = 1;
    this.isLoadingMore = false;
    this.seenIds = new Set();
    this.genreMap = new Map();
    this.resizeObserver = null;
  }

  get config() {
    return this.constructor.config;
  }

  get isGrid() {
    return this.getAttribute('layout') === 'grid';
  }

  get headingText() {
    return this.getAttribute('heading')?.trim() || this.config.heading;
  }

  get headingTag() {
    return this.getAttribute('heading-level') === '1' ? 'h1' : 'h2';
  }

  get moreHref() {
    if (this.isGrid) return null;
    const rawAttr = this.hasAttribute('more-href') ? this.getAttribute('more-href') : null;
    return resolveMoreHref(rawAttr, this.config.morePath);
  }

  connectedCallback() {
    this.render();
    this.section = this.shadowRoot.querySelector('.carousel-section');
    this.list = this.shadowRoot.querySelector('.card-list');
    this.status = this.shadowRoot.querySelector('.status');
    this.loadMoreBtn = this.shadowRoot.querySelector('.load-more-btn');
    this.loadMoreError = this.shadowRoot.querySelector('.load-more-error');
    this.gridLive = this.shadowRoot.querySelector('.grid-live');

    if (this.isGrid) {
      this.loadMoreBtn?.addEventListener('click', () => this.loadMore());
    } else {
      this.bindScrollButtons();
    }
    this.load();
  }

  disconnectedCallback() {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }

  createSkeletonItem(extraClass = '') {
    const li = document.createElement('li');
    li.className = extraClass ? `card skeleton ${extraClass}` : 'card skeleton';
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
  }

  sortItems(results = []) {
    return this.config.sortByPopularity === false
      ? [...results]
      : [...results].sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
  }

  buildCards(results = []) {
    const sorted = this.sortItems(results);
    const cards = [];

    for (const item of sorted) {
      if (item?.id != null && this.seenIds.has(item.id)) continue;
      if (item?.id != null) this.seenIds.add(item.id);
      cards.push(this.createCard(item, this.nextRank++, this.genreMap));
    }

    return cards;
  }

  syncLoadMoreVisibility() {
    if (!this.loadMoreBtn) return;
    const hasMore = this.isGrid
      && this.section?.dataset.state === 'ready'
      && this.currentPage < this.totalPages;
    this.loadMoreBtn.hidden = !hasMore;
  }

  async load() {
    const reqId = ++this.requestId;
    this.currentPage = 1;
    this.totalPages = 1;
    this.nextRank = 1;
    this.isLoadingMore = false;
    this.seenIds.clear();
    this.showLoading();

    try {
      const listPromise = api(
        this.config.listPath,
        this.isGrid ? { params: { page: 1 } } : undefined
      );
      const genresPromise = this.config.genresPath
        ? api(this.config.genresPath)
        : Promise.resolve(null);
      const [genresRes, { data }] = await Promise.all([genresPromise, listPromise]);
      if (!this.isConnected || reqId !== this.requestId) return;

      this.genreMap = new Map(
        (genresRes?.data?.genres || []).map((genre) => [genre.id, genre.name])
      );
      this.currentPage = data?.page || 1;
      this.totalPages = Math.min(data?.total_pages || 1, MAX_GRID_PAGES);

      const cards = this.buildCards(data?.results || []);
      this.list.replaceChildren(...cards);
      if (!cards.length) {
        this.currentPage = this.totalPages;
      }

      this.setState('ready');
      this.syncLoadMoreVisibility();
      if (!this.isGrid) {
        this.list.scrollLeft = 0;
        this.updateScrollButtons();
      }
    } catch (error) {
      if (!this.isConnected || reqId !== this.requestId) return;
      console.error(`[${this.localName}] ${this.config.errorText}`, error);
      this.showError();
    }
  }

  async loadMore() {
    if (!this.isGrid || this.isLoadingMore || this.currentPage >= this.totalPages) return;

    const reqId = this.requestId;
    const nextPage = this.currentPage + 1;
    this.isLoadingMore = true;

    if (this.loadMoreBtn) {
      this.loadMoreBtn.disabled = true;
      this.loadMoreBtn.textContent = 'Cargando…';
    }
    if (this.loadMoreError) {
      this.loadMoreError.hidden = true;
      this.loadMoreError.textContent = '';
    }

    // Mostrar skeletons al final de la cuadrícula mientras llegan los nuevos resultados.
    const skeletons = Array.from({ length: SKELETON_COUNT_LOAD_MORE }, () =>
      this.createSkeletonItem('skeleton--more')
    );
    this.list.append(...skeletons);

    try {
      const { data } = await api(this.config.listPath, { params: { page: nextPage } });
      if (!this.isConnected || reqId !== this.requestId) return;

      skeletons.forEach((el) => el.remove());

      const cards = this.buildCards(data?.results || []);
      this.list.append(...cards);

      this.currentPage = nextPage;
      this.totalPages = Math.min(data?.total_pages || nextPage, MAX_GRID_PAGES);
      if (!cards.length) {
        this.currentPage = this.totalPages;
      }

      if (this.gridLive) {
        const noun = this.config.mediaType === 'person' ? 'personas' : 'títulos';
        this.gridLive.textContent = cards.length > 0
          ? `Se cargaron ${cards.length} ${noun} más.`
          : 'No hay más resultados disponibles.';
      }
    } catch (error) {
      if (!this.isConnected || reqId !== this.requestId) return;
      skeletons.forEach((el) => el.remove());
      console.error(`[${this.localName}] Error al cargar más resultados:`, error);
      if (this.loadMoreError) {
        this.loadMoreError.textContent = 'No se pudieron cargar más resultados. Intenta de nuevo.';
        this.loadMoreError.hidden = false;
      }
    } finally {
      if (this.isConnected && reqId === this.requestId) {
        this.isLoadingMore = false;
        if (this.loadMoreBtn) {
          this.loadMoreBtn.disabled = false;
          this.loadMoreBtn.textContent = 'Cargar más';
        }
        this.syncLoadMoreVisibility();
      }
    }
  }

  setState(state) {
    this.section.dataset.state = state;
    this.section.setAttribute('aria-busy', String(state === 'loading'));
  }

  showLoading() {
    this.status.replaceChildren();
    if (this.loadMoreBtn) this.loadMoreBtn.hidden = true;
    if (this.loadMoreError) {
      this.loadMoreError.hidden = true;
      this.loadMoreError.textContent = '';
    }
    if (this.gridLive) this.gridLive.textContent = '';

    const count = this.isGrid ? SKELETON_COUNT_GRID : SKELETON_COUNT_CAROUSEL;
    const skeletons = Array.from({ length: count }, () => this.createSkeletonItem());
    this.list.replaceChildren(...skeletons);
    this.setState('loading');
  }

  showError() {
    this.list.replaceChildren();
    if (this.loadMoreBtn) this.loadMoreBtn.hidden = true;
    this.status.innerHTML = /* html */ `
      <div class="error" role="alert">
        <p>${escapeHtml(this.config.errorText)}</p>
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
    if (!this.prevBtn || !this.nextBtn) return;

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
    this.resizeObserver = new ResizeObserver(this.updateScrollButtons);
    this.resizeObserver.observe(this.list);
  }

  render() {
    this.shadowRoot.innerHTML = '';
    this.shadowRoot.appendChild(this.getTemplate().content.cloneNode(true));
  }

  getTemplate() {
    const safeHeading = escapeHtml(this.headingText);
    const headingTag = this.headingTag;
    const headingClass = headingTag === 'h1' ? 'carousel-heading carousel-heading--page' : 'carousel-heading';
    const moreHref = this.moreHref;

    const moreLinkHtml = moreHref
      ? `<a class="more-link" href="${escapeHtml(moreHref)}" aria-label="Ver todo en ${safeHeading}">Ver todo</a>`
      : '';

    const controlsHtml = this.isGrid
      ? ''
      : /* html */ `
          <div class="header-actions">
            ${moreLinkHtml}
            <!-- Mismos controles que el hero y las filas de la ventana de detalles -->
            <div class="row-controls">
              <button class="row-btn prev" type="button" aria-label="Anterior en ${safeHeading}">❮</button>
              <button class="row-btn next" type="button" aria-label="Siguiente en ${safeHeading}">❯</button>
            </div>
          </div>
        `;

    const gridFooterHtml = this.isGrid
      ? /* html */ `
          <div class="grid-footer">
            <p class="load-more-error" role="alert" hidden></p>
            <button class="load-more-btn" type="button" hidden>Cargar más</button>
            <div class="grid-live sr-only" aria-live="polite" aria-atomic="true"></div>
          </div>
        `
      : '';

    const tpl = document.createElement('template');
    tpl.innerHTML = /* html */ `
      <section class="carousel-section ${this.isGrid ? 'carousel-section--grid' : ''}" data-state="loading" aria-busy="true" aria-labelledby="carousel-heading">
        <div class="carousel-header">
          <${headingTag} id="carousel-heading" class="${headingClass}">${safeHeading}</${headingTag}>
          ${controlsHtml}
        </div>
        <div class="carousel">
          <ul class="card-list"></ul>
        </div>
        <div class="status"></div>
        ${gridFooterHtml}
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

    .carousel-heading {
      margin: 0;
      font-size: clamp(1.6rem, 2vw, 2.4rem);
    }

    .carousel-heading--page {
      position: relative;
      padding-left: 1.4rem;
      font-size: clamp(2.4rem, 3vw, 3.6rem);
      font-weight: 700;
      letter-spacing: -0.02em;
      line-height: 1.15;
    }

    .carousel-heading--page::before {
      content: "";
      position: absolute;
      left: 0;
      top: 0.14em;
      bottom: 0.14em;
      width: 4px;
      border-radius: 2px;
      background: linear-gradient(180deg, var(--secondary-light-color), var(--tertiary-light-color));
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 1.4rem;
      flex-shrink: 0;
    }

    .more-link {
      display: inline-flex;
      align-items: center;
      padding: 0.45rem 1.1rem;
      border: 1px solid rgba(184, 183, 248, 0.24);
      border-radius: 999px;
      color: var(--primary-light-color);
      font-size: clamp(1.25rem, 1vw, 1.4rem);
      font-weight: 500;
      text-decoration: none;
      white-space: nowrap;
      transition: border-color 150ms ease, color 150ms ease, background-color 150ms ease;
    }

    .more-link:focus-visible {
      outline: 2px solid var(--secondary-light-color);
      outline-offset: 3px;
    }

    @media (hover: hover) {
      .more-link:hover {
        border-color: var(--secondary-light-color);
        background: rgba(184, 183, 248, 0.12);
        color: var(--secondary-light-color);
      }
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

    /* Modo cuadrícula (páginas por sección) */
    .carousel-section--grid .carousel-header {
      padding-block: 2.8rem 1.2rem;
    }

    .carousel-section--grid .card-list {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 1.6rem 1.2rem;
      overflow-x: visible;
      scroll-snap-type: none;
      margin-top: 0;
    }

    .carousel-section--grid .card {
      flex: none;
      width: auto;
      scroll-snap-align: unset;
    }

    @media (max-width: 1440px) {
      .carousel-section--grid .card-list {
        grid-template-columns: repeat(5, minmax(0, 1fr));
      }
    }

    @media (max-width: 1200px) {
      .carousel-section--grid .card-list {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
    }

    @media (max-width: 900px) {
      .carousel-section--grid .card-list {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    @media (max-width: 600px) {
      .carousel-section--grid .card-list {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1.2rem 1rem;
      }
    }

    .grid-footer {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.2rem;
      padding-block: 2.8rem 4.8rem;
    }

    .load-more-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 4.2rem;
      padding: 0 2.6rem;
      border: 1px solid var(--secondary-light-color);
      border-radius: 0.6rem;
      background-color: var(--secondary-light-color);
      color: var(--primary-dark-color);
      font: inherit;
      font-size: 1.5rem;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 160ms ease, border-color 160ms ease, transform 160ms ease;
    }

    .load-more-btn[hidden],
    .load-more-error[hidden] {
      display: none;
    }

    .load-more-btn:disabled {
      opacity: 0.65;
      cursor: wait;
    }

    .load-more-btn:focus-visible {
      outline: 2px solid var(--primary-light-color);
      outline-offset: 3px;
    }

    @media (hover: hover) {
      .load-more-btn:not(:disabled):hover {
        background-color: var(--tertiary-light-color);
        border-color: var(--tertiary-light-color);
        transform: translateY(-1px);
      }
    }

    .load-more-error {
      margin: 0;
      font-size: 1.4rem;
      color: var(--primary-light-color);
      text-align: center;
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
      .media-card__title,
      .more-link,
      .load-more-btn {
        transition: none;
      }

      .media-card:hover .media-card__img,
      .load-more-btn:not(:disabled):hover {
        transform: none;
      }
    }

    @media (width <= 480px) {
      .carousel-section:not(.carousel-section--grid) .carousel-header {
        padding-inline: 20px;
      }

      .header-actions {
        gap: 0.8rem;
      }
    }
  `;
}
