// movieDetailsWindow.mjs
// Ventana modal de detalles. La abre/cierra el router (src/router.mjs) según el hash.

import { api, escapeHtml } from '../../constants.mjs';
import { closeDetails } from '../../router.mjs';

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export class MovieDetailsWindow extends HTMLElement {

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.requestId = 0;
    this.onKeydown = this.onKeydown.bind(this);
  }

  static get observedAttributes() {
    return ['movie-id', 'media-type'];
  }

  attributeChangedCallback(name, oldVal, newVal) {
    // Los atributos se asignan antes de insertar el elemento en el DOM;
    // en ese caso connectedCallback se encarga de la carga inicial.
    if (oldVal !== newVal && this.isConnected) {
      this.loadMovieDetails();
    }
  }

  connectedCallback() {
    this.render();
    // Bloquear el scroll de la página sin moverla (conserva la posición al cerrar).
    document.documentElement.classList.add('modal-open');
    document.addEventListener('keydown', this.onKeydown);

    this.closeButton = this.shadowRoot.querySelector('.close-btn');
    this.closeButton.addEventListener('click', () => closeDetails());
    // Clic fuera del contenido (en el fondo) cierra la ventana.
    this.shadowRoot.querySelector('.backdrop').addEventListener('click', (e) => {
      if (e.target === e.currentTarget || e.target.classList.contains('panel')) closeDetails();
    });
    this.closeButton.focus();

    this.loadMovieDetails();
  }

  disconnectedCallback() {
    document.documentElement.classList.remove('modal-open');
    document.removeEventListener('keydown', this.onKeydown);
  }

  onKeydown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDetails();
      return;
    }
    if (e.key !== 'Tab') return;

    // Mantener el foco dentro de la ventana.
    const focusables = [...this.shadowRoot.querySelectorAll(FOCUSABLE)];
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables.at(-1);
    const active = this.shadowRoot.activeElement;

    if (e.shiftKey && (active === first || !active)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !active)) {
      e.preventDefault();
      first.focus();
    }
  }

  async loadMovieDetails() {
    const id = this.getAttribute('movie-id');
    const mediaType = this.getAttribute('media-type') ?? 'movie';
    if (!id) return;

    const requestId = ++this.requestId;
    this.renderLoading();

    try {
      const { data } = await api(`/${mediaType}/${id}`);
      if (requestId !== this.requestId) return; // llegó una respuesta más reciente
      this.renderMovieDetails(data, mediaType);
    } catch (error) {
      if (requestId !== this.requestId) return;
      console.error(`[detalles] No se pudo cargar ${mediaType} ${id}:`, error);
      this.renderError();
    }
  }

  renderLoading() {
    const dialog = this.shadowRoot.querySelector('.dialog');
    dialog.setAttribute('aria-busy', 'true');
    dialog.removeAttribute('aria-labelledby');
    this.shadowRoot.querySelector('.panel').innerHTML = /* html */ `
      <div class="state">
        <span class="spinner" aria-hidden="true"></span>
        <p>Cargando detalles…</p>
      </div>
    `;
  }

  renderError() {
    const dialog = this.shadowRoot.querySelector('.dialog');
    dialog.removeAttribute('aria-busy');
    const panel = this.shadowRoot.querySelector('.panel');
    panel.innerHTML = /* html */ `
      <div class="state" role="alert">
        <p>No se pudieron cargar los detalles. Revisa tu conexión e inténtalo de nuevo.</p>
        <button class="retry-btn" type="button">Reintentar</button>
      </div>
    `;
    panel.querySelector('.retry-btn').addEventListener('click', () => this.loadMovieDetails());
  }

  renderMovieDetails(data, mediaType = 'movie') {
    const isTv = mediaType === 'tv';
    const title = escapeHtml(data.title ?? data.name ?? '');
    const originalTitle = escapeHtml(data.original_title ?? data.original_name ?? '');
    const releaseDate = data.release_date ?? data.first_air_date;
    const runtime = data.runtime ?? data.episode_run_time?.[0];
    const genres = escapeHtml((data.genres || []).map(genre => genre.name).join(', '));
    const companies = escapeHtml((data.production_companies || []).map(company => company.name).join(', '));

    if (data.backdrop_path) {
      this.style.backgroundImage = `url(https://image.tmdb.org/t/p/original${data.backdrop_path})`;
    }

    const dialog = this.shadowRoot.querySelector('.dialog');
    dialog.removeAttribute('aria-busy');
    dialog.setAttribute('aria-labelledby', 'details-title');

    this.shadowRoot.querySelector('.panel').innerHTML = /* html */ `
      <div class="movie-poster-container">
        ${data.poster_path
          ? `<img class="movie-poster" src="https://image.tmdb.org/t/p/w500${data.poster_path}" alt="Póster de ${title}"/>`
          : ''}
      </div>
      <div class="movie-details">
        <h2 id="details-title" class="movie-details__title">${title}</h2>
        <div class="separator"></div>
        <p class="movie-details__original-title"><i>Título original: ${originalTitle}</i></p>
        <span>${isTv ? 'Primera emisión' : 'Fecha de estreno'}: ${this.dateFormat(releaseDate)}</span>
        <span>Calificación: ⭐ ${(data.vote_average ?? 0).toFixed(1)}</span>
        <span>Género: ${genres || '—'}</span>
        <span>${isTv ? 'Duración por episodio' : 'Duración'}: ${runtime ? `${runtime} min.` : 'No disponible'}</span>
        ${isTv && data.number_of_seasons ? `<span>Temporadas: ${data.number_of_seasons}</span>` : ''}
        <p class="movie-details__overview">${escapeHtml(data.overview ?? '')}</p>
        ${companies ? `<p class="movie-details__production"><span class="movie-details__production__title">Productoras:</span> ${companies}</p>` : ''}
      </div>
    `;
  }

  dateFormat(targetDate) {
    if (!targetDate) return '—';

    // "YYYY-MM-DD" se interpreta como UTC: formatear en UTC evita mostrar el día anterior.
    const date = new Date(targetDate);
    const options = {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    };
    return new Intl.DateTimeFormat('es-MX', options).format(date);
  }

  getTemplate() {
    const template = document.createElement('template');
    template.innerHTML = /* html */ `
      <div class="dialog" role="dialog" aria-modal="true" aria-label="Detalles">
        <button class="close-btn" type="button" aria-label="Cerrar detalles">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M8.00386 9.41816C7.61333 9.02763 7.61334 8.39447 8.00386 8.00395C8.39438 7.61342 9.02755 7.61342 9.41807 8.00395L12.0057 10.5916L14.5907 8.00657C14.9813 7.61605 15.6144 7.61605 16.0049 8.00657C16.3955 8.3971 16.3955 9.03026 16.0049 9.42079L13.4199 12.0058L16.0039 14.5897C16.3944 14.9803 16.3944 15.6134 16.0039 16.0039C15.6133 16.3945 14.9802 16.3945 14.5896 16.0039L12.0057 13.42L9.42097 16.0048C9.03045 16.3953 8.39728 16.3953 8.00676 16.0048C7.61624 15.6142 7.61624 14.9811 8.00676 14.5905L10.5915 12.0058L8.00386 9.41816Z" fill="currentColor"/>
            <path fill-rule="evenodd" clip-rule="evenodd" d="M23 12C23 18.0751 18.0751 23 12 23C5.92487 23 1 18.0751 1 12C1 5.92487 5.92487 1 12 1C18.0751 1 23 5.92487 23 12ZM3.00683 12C3.00683 16.9668 7.03321 20.9932 12 20.9932C16.9668 20.9932 20.9932 16.9668 20.9932 12C20.9932 7.03321 16.9668 3.00683 12 3.00683C7.03321 3.00683 3.00683 7.03321 3.00683 12Z" fill="currentColor"/>
          </svg>
        </button>
        <div class="backdrop">
          <section class="panel"></section>
        </div>
      </div>
      <style>${this.getStyles()}</style>
    `;
    return template;
  }

  getStyles() {
    return /* css */ `

      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      :host {
        position: fixed;
        inset: 0;
        z-index: 7;
        background-color: #000;
        background-size: cover;
        background-position: center;
        color: var(--white);
      }

      .backdrop {
        position: absolute;
        inset: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
        background-color: rgba(0,0,0,0.85);
        backdrop-filter: blur(5px);
      }

      .panel {
        display: flex;
        align-items: flex-start;
        justify-content: center;
        gap: 4rem;
        max-width: 1200px;
        min-height: 100%;
        margin-inline: auto;
        padding: 14vh 5vw 8vh;
      }

      .movie-poster-container {
        flex: 0 0 clamp(200px, 22vw, 340px);
      }

      .movie-poster {
        display: block;
        width: 100%;
        border-radius: 6px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.5);
      }

      .movie-details {
        display: flex;
        flex-direction: column;
        gap: 1.2rem;
        flex: 1;
        min-width: 0;
        font-size: 1.6rem;
        line-height: 1.45;
      }

      .movie-details__title {
        font-size: clamp(2.4rem, 3vw, 5rem);
        line-height: 1.1;
      }

      .separator {
        width: 100%;
        border-block-start: 1px solid pink;
      }

      .movie-details__overview {
        max-width: 70ch;
      }

      .close-btn {
        position: absolute;
        top: 2.4rem;
        right: 2.4rem;
        z-index: 1;
        display: grid;
        place-items: center;
        padding: 0.4rem;
        border: none;
        border-radius: 50%;
        color: var(--white);
        background: rgba(0,0,0,0.45);
        cursor: pointer;
        transition: transform 150ms ease-out;
      }

      .close-btn:focus-visible,
      .retry-btn:focus-visible {
        outline: 2px solid var(--secondary-light-color);
        outline-offset: 3px;
      }

      /* Estados de carga / error */
      .state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1.6rem;
        min-height: 50vh;
        font-size: 1.6rem;
        text-align: center;
      }

      .spinner {
        width: 4rem;
        height: 4rem;
        border: 4px solid rgba(255,255,255,0.2);
        border-top-color: var(--secondary-light-color);
        border-radius: 50%;
        animation: spin 800ms linear infinite;
      }

      @keyframes spin {
        to { transform: rotate(360deg); }
      }

      .retry-btn {
        padding: 0.8rem 2rem;
        border: none;
        border-radius: 5px;
        font: inherit;
        color: var(--primary-dark-color);
        background-color: var(--secondary-light-color);
        cursor: pointer;
      }

      @media (hover: hover) {
        .close-btn:hover {
          transform: scale(1.15);
        }
        .close-btn:active {
          transform: scale(1.05);
        }
      }

      @media (max-width: 768px) {
        .panel {
          flex-direction: column;
          align-items: center;
          gap: 2.4rem;
          padding: 8rem 2rem 4rem;
        }
        .movie-poster-container {
          flex-basis: auto;
          width: min(60vw, 260px);
        }
        .movie-details {
          width: 100%;
          font-size: 1.5rem;
        }
        .close-btn {
          top: 1.6rem;
          right: 1.6rem;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .spinner {
          animation-duration: 2s;
        }
      }
    `;
  }

  render() {
    this.shadowRoot.innerHTML = '';
    this.shadowRoot.appendChild(this.getTemplate().content.cloneNode(true));
  }
}
