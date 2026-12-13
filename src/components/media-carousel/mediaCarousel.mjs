// mediaCarousel.mjs
// Base común de los carruseles de tendencias (películas, series y personas).
// Cada subclase define `static config`:
//   { heading, mediaType, listPath, errorText, genresPath?, sortByPopularity? }

import { api, escapeHtml } from '../../constants.mjs';
import { openDetails } from '../../router.mjs';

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
    const title = escapeHtml(item.title ?? item.name ?? 'Sin título');
    const date = item.release_date ?? item.first_air_date;
    const year = date?.slice(0, 4) || '—';
    const genreNames = escapeHtml(
      (item.genre_ids || []).map(id => genreMap.get(id) || 'Desconocido').join(', ')
    );

    const mediaHtml = item.poster_path
      ? `<img class="card-img" src="https://image.tmdb.org/t/p/w500${escapeHtml(item.poster_path)}" alt="${title}" loading="lazy" decoding="async" />`
      : /* html */ `
        <div class="card-img card-img--empty" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <rect x="3.5" y="4.5" width="17" height="15" rx="2" stroke="currentColor" stroke-width="1.5"/>
            <path d="M3.5 15.5l4.2-4.2a1 1 0 0 1 1.4 0l3.4 3.4m-1.5-1.5 2.4-2.4a1 1 0 0 1 1.4 0l5.7 5.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="9" cy="9" r="1.25" fill="currentColor"/>
          </svg>
        </div>
      `;

    const card = document.createElement('li');
    card.className = 'card';
    card.innerHTML = /* html */ `
      ${mediaHtml}
      <div class="card-details">
        <span class="top-number"><strong>#${rank}</strong></span>
        <span><strong>Título</strong>: ${title}</span>
        <span><strong>Año</strong>: ${year}</span>
        <span><strong>Calificación</strong>: ${(item.vote_average ?? 0).toFixed(1)}</span>
        <span><strong>Género</strong>: ${genreNames}</span>
        <button class="details-button" type="button" aria-label="Ver detalles de ${title}">Ver detalles</button>
      </div>
    `;

    card.querySelector('.details-button')
      .addEventListener('click', () => openDetails(item.id, this.config.mediaType));

    return card;
  }

  bindScrollButtons() {
    this.shadowRoot.querySelector('.scroll-btn.next')
      .addEventListener('click', () => this.list.scrollBy({ left: this.list.clientWidth, behavior: 'smooth' }));
    this.shadowRoot.querySelector('.scroll-btn.prev')
      .addEventListener('click', () => this.list.scrollBy({ left: -this.list.clientWidth, behavior: 'smooth' }));
  }

  render() {
    this.shadowRoot.innerHTML = '';
    this.shadowRoot.appendChild(this.getTemplate().content.cloneNode(true));
  }

  getTemplate() {
    const tpl = document.createElement('template');
    tpl.innerHTML = /* html */ `
      <section class="carousel-section" data-state="loading" aria-busy="true" aria-labelledby="carousel-heading">
        <h2 id="carousel-heading">${this.config.heading}</h2>
        <div class="carousel">
          <button class="scroll-btn prev" type="button" aria-label="Anterior">❮</button>
          <ul class="card-list"></ul>
          <button class="scroll-btn next" type="button" aria-label="Siguiente">❯</button>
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

    .carousel-section h2 {
      margin: 0;
      padding-block: 25px;
      padding-inline-start: 5px;
      font-size: clamp(1.6rem, 2vw, 2.4rem);
    }

    .carousel {
      position: relative;
    }

    .scroll-btn {
      position: absolute;
      top: 50%;
      width: 4rem;
      height: 4rem;
      transform: translateY(-50%);
      background: rgba(0,0,0,0.5);
      border: none;
      border-radius: 50%;
      color: var(--white);
      font-size: 2rem;
      cursor: pointer;
      z-index: 1;
    }

    .scroll-btn.prev { left: 0.5rem; }
    .scroll-btn.next { right: 0.5rem; }

    .card-list {
      display: flex;
      margin: 10px 0 0;
      padding: 0;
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

    .card-img {
      display: block;
      width: 100%;
      aspect-ratio: 2 / 3;
      object-fit: cover;
      background-color: #111;
    }

    .card-img--empty {
      display: grid;
      place-items: center;
      color: rgba(184, 183, 248, 0.45);
      background: linear-gradient(160deg, #14162d 0%, #0b0c1a 100%);
    }

    .card-img--empty svg {
      width: 34%;
      max-width: 5.2rem;
      height: auto;
    }

    .card-details {
      box-sizing: border-box;
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      /* "safe" evita que el contenido se corte arriba cuando no cabe */
      justify-content: safe center;
      gap: 0.8rem;
      padding: clamp(1rem, 1.4vw, 2rem);
      color: var(--white);
      background: rgba(0,0,0,0.85);
      outline: clamp(0.15rem, 0.3vw, 0.3rem) solid var(--secondary-light-color);
      outline-offset: -5px;
      font-size: clamp(1.3rem, 1.1vw, 1.7rem);
      line-height: 1.3;
      overflow-y: auto;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.3s ease-in-out;
    }

    /* Visible con mouse/toque o al llegar con el teclado al botón */
    .card:hover .card-details,
    .card:has(:focus-visible) .card-details {
      opacity: 1;
      pointer-events: auto;
    }

    .card-details span {
      word-wrap: break-word;
    }

    .card-details span strong {
      color: var(--secondary-light-color);
    }

    .card-details .top-number {
      font-size: 1.2em;
    }

    .details-button,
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

    .details-button:hover,
    .retry-btn:hover {
      background-color: var(--tertiary-light-color);
    }

    button:focus-visible {
      outline: 2px solid var(--secondary-light-color);
      outline-offset: 3px;
    }

    /* Estado: cargando */
    .skeleton {
      aspect-ratio: 2 / 3;
      border-radius: 4px;
      background: linear-gradient(90deg, #16161c 25%, #262633 50%, #16161c 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s linear infinite;
    }

    @keyframes shimmer {
      from { background-position: 200% 0; }
      to { background-position: -200% 0; }
    }

    [data-state="loading"] .scroll-btn,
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
      .skeleton { animation: none; }
      .card-list { scroll-behavior: auto; }
    }

    @media (width <= 480px) {
      .carousel-section h2 {
        padding-inline: 20px;
      }
    }
  `;
}
