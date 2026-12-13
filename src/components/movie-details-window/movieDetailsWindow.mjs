// movieDetailsWindow.mjs
// Ventana modal de detalles. La abre/cierra el router (src/router.mjs) según el hash.

import { api, escapeHtml } from '../../constants.mjs';
import { closeDetails, openDetails } from '../../router.mjs';
import { bindHorizontalRows, uiStyles } from './ui.mjs';
import { mediaViewStyles, renderMediaSkeleton, renderMediaView } from './views/mediaView.mjs';
import {
  bindPersonView,
  personViewStyles,
  renderPersonSkeleton,
  renderPersonView,
} from './views/personView.mjs';

const FOCUSABLE = 'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

const APPEND_BY_TYPE = {
  movie: 'credits,videos,recommendations,watch/providers,release_dates',
  tv: 'aggregate_credits,videos,recommendations,watch/providers,content_ratings',
  person: 'combined_credits,external_ids,images',
};

export class MovieDetailsWindow extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.requestId = 0;
    this.pendingLoad = false;
    this.currentMediaType = 'movie';
    this.trailerTrigger = null;
    this.onKeydown = this.onKeydown.bind(this);
  }

  static get observedAttributes() {
    return ['movie-id', 'media-type'];
  }

  attributeChangedCallback(name, oldVal, newVal) {
    // Los atributos se asignan antes de insertar el elemento en el DOM;
    // en ese caso connectedCallback se encarga de la carga inicial.
    if (oldVal !== newVal && this.isConnected && !this.pendingLoad) {
      this.pendingLoad = true;
      queueMicrotask(() => {
        if (this.pendingLoad && this.isConnected) {
          this.loadMovieDetails();
        }
      });
    }
  }

  connectedCallback() {
    this.render();
    // Bloquear el scroll de la página sin moverla (conserva la posición al cerrar).
    document.documentElement.classList.add('modal-open');
    document.addEventListener('keydown', this.onKeydown);

    this.dialog = this.shadowRoot.querySelector('.dialog');
    this.scrollContainer = this.shadowRoot.querySelector('.backdrop');
    this.panel = this.shadowRoot.querySelector('.panel');
    this.closeButton = this.shadowRoot.querySelector('.close-btn');
    this.trailerOverlay = this.shadowRoot.querySelector('.trailer-overlay');
    this.trailerFrameWrap = this.shadowRoot.querySelector('.trailer-frame-wrap');
    this.trailerCloseBtn = this.shadowRoot.querySelector('.trailer-close-btn');

    this.closeButton.addEventListener('click', () => closeDetails());
    this.trailerCloseBtn.addEventListener('click', () => this.closeTrailer());

    // Clic fuera del contenido (en el fondo) cierra la ventana o el tráiler.
    this.scrollContainer.addEventListener('click', (e) => {
      if (
        e.target === e.currentTarget ||
        e.target.classList.contains('panel') ||
        e.target.classList.contains('media-view')
      ) {
        closeDetails();
      }
    });

    this.trailerOverlay.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) {
        this.closeTrailer();
      }
    });

    this.panel.addEventListener('click', (e) => {
      const trailerBtn = e.target.closest('.trailer-btn[data-trailer-key]');
      if (trailerBtn) {
        this.openTrailer(trailerBtn.dataset.trailerKey, trailerBtn.dataset.trailerTitle, trailerBtn);
        return;
      }

      const personBtn = e.target.closest('.cast-card[data-person-id]');
      if (personBtn) {
        openDetails(personBtn.dataset.personId, 'person');
        return;
      }

      const recBtn = e.target.closest('[data-rec-id]');
      if (recBtn) {
        const recId = recBtn.dataset.recId;
        const recType = recBtn.dataset.recType || this.currentMediaType;
        openDetails(recId, recType);
      }
    });

    this.closeButton.focus();
    this.loadMovieDetails();
  }

  disconnectedCallback() {
    this.closeTrailer({ restoreFocus: false });
    document.documentElement.classList.remove('modal-open');
    document.removeEventListener('keydown', this.onKeydown);
  }

  isTrailerOpen() {
    return Boolean(this.trailerOverlay && !this.trailerOverlay.hidden);
  }

  openTrailer(key, title, triggerEl) {
    if (!key || !/^[A-Za-z0-9_-]{6,20}$/.test(key)) return;

    this.trailerTrigger = triggerEl || null;
    const safeTitle = escapeHtml(title || 'Tráiler');
    this.trailerFrameWrap.innerHTML = /* html */ `
      <iframe
        src="https://www.youtube-nocookie.com/embed/${escapeHtml(key)}?autoplay=1"
        title="${safeTitle}"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowfullscreen
      ></iframe>
    `;
    this.trailerOverlay.hidden = false;
    this.trailerCloseBtn.focus();
  }

  closeTrailer({ restoreFocus = true } = {}) {
    if (!this.trailerOverlay || this.trailerOverlay.hidden) return;

    this.trailerFrameWrap.replaceChildren();
    this.trailerOverlay.hidden = true;

    if (restoreFocus && this.trailerTrigger?.isConnected) {
      this.trailerTrigger.focus();
    }
    this.trailerTrigger = null;
  }

  onKeydown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (this.isTrailerOpen()) {
        this.closeTrailer();
      } else {
        closeDetails();
      }
      return;
    }

    if (e.key !== 'Tab') return;

    // Mantener el foco dentro del overlay de tráiler o del diálogo principal.
    const scope = this.isTrailerOpen() ? this.trailerOverlay : this.dialog;
    const focusables = [...scope.querySelectorAll(FOCUSABLE)].filter((el) => !el.closest('[hidden]'));
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables.at(-1);
    const active = this.shadowRoot.activeElement;

    if (e.shiftKey && (active === first || !active || !scope.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !active || !scope.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  }

  async loadMovieDetails() {
    this.pendingLoad = false;
    const id = this.getAttribute('movie-id');
    const mediaType = this.getAttribute('media-type') ?? 'movie';
    if (!id) return;

    this.currentMediaType = mediaType;
    this.closeTrailer({ restoreFocus: false });

    if (this.scrollContainer) {
      this.scrollContainer.scrollTop = 0;
    }

    const requestId = ++this.requestId;
    this.renderLoading(mediaType);

    const appendToResponse = APPEND_BY_TYPE[mediaType] ?? APPEND_BY_TYPE.movie;
    const params = mediaType === 'person'
      ? { append_to_response: appendToResponse }
      : { append_to_response: appendToResponse, include_video_language: 'es,en,null' };

    try {
      const { data } = await api(`/${mediaType}/${id}`, { params });
      if (requestId !== this.requestId) return; // llegó una respuesta más reciente

      let bioFallback = null;
      if (mediaType === 'person' && !data.biography?.trim()) {
        try {
          const { data: enData } = await api(`/person/${id}`, {
            params: { language: 'en-US' },
          });
          if (requestId !== this.requestId) return;
          if (enData?.biography?.trim()) {
            bioFallback = enData.biography.trim();
          }
        } catch {
          // Si falla el respaldo en inglés, se muestra el perfil sin biografía.
        }
      }

      if (requestId !== this.requestId) return;
      this.renderMovieDetails(data, mediaType, bioFallback);
    } catch (error) {
      if (requestId !== this.requestId) return;
      console.error(`[detalles] No se pudo cargar ${mediaType} ${id}:`, error);
      this.renderError();
    }
  }

  renderLoading(mediaType = this.currentMediaType) {
    this.dialog.setAttribute('aria-busy', 'true');
    this.dialog.removeAttribute('aria-labelledby');
    this.panel.innerHTML = mediaType === 'person' ? renderPersonSkeleton() : renderMediaSkeleton();
  }

  renderError() {
    this.dialog.removeAttribute('aria-busy');
    this.dialog.removeAttribute('aria-labelledby');
    this.panel.innerHTML = /* html */ `
      <div class="state" role="alert">
        <p>No se pudieron cargar los detalles. Revisa tu conexión e inténtalo de nuevo.</p>
        <button class="retry-btn" type="button">Reintentar</button>
      </div>
    `;
    this.panel.querySelector('.retry-btn').addEventListener('click', () => this.loadMovieDetails());
  }

  renderMovieDetails(data, mediaType = 'movie', bioFallback = null) {
    const { html } = mediaType === 'person'
      ? renderPersonView(data, bioFallback)
      : renderMediaView(data, mediaType);

    this.dialog.removeAttribute('aria-busy');
    this.dialog.setAttribute('aria-labelledby', 'details-title');
    this.panel.innerHTML = html;

    if (mediaType === 'person') {
      bindPersonView(this.panel);
    }
    bindHorizontalRows(this.panel);
  }

  getTemplate() {
    const template = document.createElement('template');
    template.innerHTML = /* html */ `
      <div class="dialog" role="dialog" aria-modal="true" aria-label="Detalles">
        <button class="close-btn" type="button" aria-label="Cerrar detalles">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M6.75 6.75L17.25 17.25M17.25 6.75L6.75 17.25" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>

        <div class="backdrop">
          <section class="panel"></section>
        </div>

        <div class="trailer-overlay" role="dialog" aria-modal="true" aria-label="Reproductor de tráiler" hidden>
          <div class="trailer-stage">
            <button class="trailer-close-btn" type="button" aria-label="Cerrar tráiler">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M6.75 6.75L17.25 17.25M17.25 6.75L6.75 17.25" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
            <div class="trailer-frame-wrap"></div>
          </div>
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
        background-color: #090a16;
        color: var(--white);
      }

      .dialog {
        position: relative;
        width: 100%;
        height: 100%;
      }

      .backdrop {
        position: absolute;
        inset: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
        background-color: #090a16;
      }

      .panel {
        width: 100%;
        min-height: 100%;
      }

      .close-btn {
        position: absolute;
        top: 2rem;
        right: 2.8rem;
        z-index: 4;
        display: grid;
        place-items: center;
        width: 4.2rem;
        height: 4.2rem;
        border: 1px solid rgba(232, 221, 255, 0.22);
        border-radius: 50%;
        color: var(--white);
        background: rgba(9, 10, 22, 0.72);
        backdrop-filter: blur(8px);
        cursor: pointer;
        transition: transform 150ms ease-out, border-color 150ms ease, background-color 150ms ease;
      }

      .close-btn:focus-visible,
      .retry-btn:focus-visible,
      .trailer-close-btn:focus-visible {
        outline: 2px solid var(--secondary-light-color);
        outline-offset: 3px;
      }

      /* Estado de error */
      .state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1.8rem;
        min-height: 70vh;
        padding: 4rem 2rem;
        font-size: 1.6rem;
        text-align: center;
      }

      .retry-btn {
        padding: 0.9rem 2.2rem;
        border: none;
        border-radius: 999px;
        font: inherit;
        font-weight: 600;
        color: var(--primary-dark-color);
        background-color: var(--secondary-light-color);
        cursor: pointer;
      }

      /* Overlay de tráiler */
      .trailer-overlay[hidden] {
        display: none;
      }

      .trailer-overlay {
        position: fixed;
        inset: 0;
        z-index: 6;
        display: grid;
        place-items: center;
        padding: 2.4rem;
        background: rgba(5, 6, 14, 0.88);
        backdrop-filter: blur(8px);
      }

      .trailer-stage {
        position: relative;
        width: min(96rem, 100%);
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 1.2rem;
      }

      .trailer-close-btn {
        display: grid;
        place-items: center;
        width: 4rem;
        height: 4rem;
        border: 1px solid rgba(232, 221, 255, 0.26);
        border-radius: 50%;
        color: var(--white);
        background: rgba(23, 25, 52, 0.9);
        cursor: pointer;
      }

      .trailer-frame-wrap {
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 1rem;
        overflow: hidden;
        border: 1px solid rgba(184, 183, 248, 0.2);
        background: #000;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.8);
      }

      .trailer-frame-wrap iframe {
        display: block;
        width: 100%;
        height: 100%;
        border: 0;
      }

      @media (hover: hover) {
        .close-btn:hover,
        .trailer-close-btn:hover {
          border-color: var(--secondary-light-color);
          background: rgba(23, 25, 52, 0.92);
          transform: scale(1.06);
        }
        .retry-btn:hover {
          background-color: var(--tertiary-light-color);
        }
      }

      @media (max-width: 768px) {
        .close-btn {
          top: 1.2rem;
          right: 1.2rem;
          width: 3.8rem;
          height: 3.8rem;
        }

        .trailer-overlay {
          padding: 1.2rem;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .close-btn {
          transition: none;
        }
      }

      ${uiStyles}
      ${mediaViewStyles}
      ${personViewStyles}
    `;
  }

  render() {
    this.shadowRoot.innerHTML = '';
    this.shadowRoot.appendChild(this.getTemplate().content.cloneNode(true));
  }
}
