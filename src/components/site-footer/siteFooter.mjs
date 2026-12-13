// siteFooter.mjs
// Pie de página global con navegación, enlaces del autor, créditos de TMDB/JustWatch y botón volver arriba.

import { rowButtonStyles } from '../movie-details-window/ui.mjs';

const rawBase = import.meta.env.BASE_URL || '/';
const BASE_URL = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

const REPOSITORY_URL = 'https://github.com/ruizamdev/mex-movie-db';
const PORTFOLIO_URL = 'https://ruizamdev.github.io/ruizam';

const NAV_ITEMS = [
  { key: 'home', label: 'Inicio', path: '' },
  { key: 'peliculas', label: 'Películas', path: 'peliculas/' },
  { key: 'series', label: 'Series', path: 'series/' },
  { key: 'personas', label: 'Personas', path: 'personas/' },
];

const GITHUB_ICON = /* html */ `
  <svg class="link-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/>
  </svg>
`;

const AUTHOR_LINKS = [
  { href: 'https://github.com/ruizamdev', label: '@ruizamdev', iconHtml: GITHUB_ICON },
  { href: PORTFOLIO_URL, label: 'Portafolio' },
  { href: REPOSITORY_URL, label: 'Código fuente del sitio' },
];

function resolveCurrentPage(pathname = window.location.pathname) {
  const baseNoSlash = BASE_URL.slice(0, -1);
  let relative = '';

  if (pathname.startsWith(BASE_URL)) {
    relative = pathname.slice(BASE_URL.length);
  } else if (baseNoSlash && pathname === baseNoSlash) {
    relative = '';
  } else {
    relative = pathname.replace(/^\//, '');
  }

  relative = relative
    .replace(/\/index\.html$/, '')
    .replace(/^index\.html$/, '')
    .replace(/\/+$/, '');

  if (relative === 'peliculas') return 'peliculas';
  if (relative === 'series') return 'series';
  if (relative === 'personas') return 'personas';
  return 'home';
}

function renderExternalLink({ href, label, className = 'footer-link', iconHtml = '' }) {
  return /* html */ `
    <a class="${className}" href="${href}" target="_blank" rel="noopener noreferrer">
      ${iconHtml}<span>${label}</span><span class="sr-only"> (abre en una pestaña nueva)</span>
    </a>
  `;
}

export class SiteFooter extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.onBackToTop = this.onBackToTop.bind(this);
  }

  getTemplate() {
    const currentPage = resolveCurrentPage();
    const currentYear = new Date().getFullYear();

    const navMarkup = NAV_ITEMS.map(({ key, label, path }) => {
      const currentAttr = currentPage === key ? ' aria-current="page"' : '';
      return `<li><a class="footer-link" href="${BASE_URL}${path}"${currentAttr}>${label}</a></li>`;
    }).join('');

    const authorMarkup = AUTHOR_LINKS.map((item) => `<li>${renderExternalLink(item)}</li>`).join('');

    const tmdbLink = renderExternalLink({
      href: 'https://www.themoviedb.org',
      label: 'The Movie Database (TMDB)',
      className: 'inline-link',
    });

    const justWatchLink = renderExternalLink({
      href: 'https://www.justwatch.com',
      label: 'JustWatch',
      className: 'inline-link',
    });

    const authorCreditLink = renderExternalLink({
      href: PORTFOLIO_URL,
      label: '@ruizamdev',
      className: 'inline-link inline-link--strong',
    });

    const mitLink = renderExternalLink({
      href: `${REPOSITORY_URL}/blob/master/LICENSE`,
      label: 'MIT',
      className: 'inline-link',
    });

    const template = document.createElement('template');
    template.innerHTML = /* html */ `
      <style>
        ${this.getStyles()}
      </style>

      <div class="footer-shell">
        <div class="footer-grid">
          <div class="footer-brand">
            <a class="footer-logo" href="${BASE_URL}" aria-label="Mex Movie DB, ir al inicio">
              <span class="footer-logo__mark" aria-hidden="true">mex</span>
            </a>
            <p class="footer-tagline">Descubre las películas, series y personas en tendencia.</p>
          </div>

          <nav class="footer-col" aria-labelledby="footer-explore-title">
            <h2 id="footer-explore-title" class="footer-heading">Explorar</h2>
            <ul class="footer-list">
              ${navMarkup}
            </ul>
          </nav>

          <div class="footer-col" aria-labelledby="footer-author-title">
            <h2 id="footer-author-title" class="footer-heading">Autor</h2>
            <ul class="footer-list">
              ${authorMarkup}
            </ul>
          </div>

          <section class="footer-col footer-credits" aria-labelledby="footer-credits-title">
            <h2 id="footer-credits-title" class="footer-heading">Créditos de datos</h2>
            <div class="credits-box">
              <!-- Logo oficial de TMDB (atribución requerida); archivo en public/images -->
              <a
                class="credits-logo"
                href="https://www.themoviedb.org"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src="${BASE_URL}images/tmdb-logo.svg"
                  alt="The Movie Database (TMDB) (abre en una pestaña nueva)"
                  width="164"
                  height="21"
                  loading="lazy"
                  decoding="async"
                />
              </a>
              <p class="credits-text">
                Datos de películas, series y personas obtenidos de la API de ${tmdbLink}.
              </p>
              <p class="credits-notice">
                Este sitio utiliza la API de TMDB, pero no está respaldado ni certificado por TMDB.
              </p>
              <p class="credits-streaming">
                Disponibilidad en plataformas de streaming: ${justWatchLink}
              </p>
            </div>
          </section>
        </div>

        <div class="footer-bottom">
          <p class="footer-made">
            Made with <span role="img" aria-label="amor">❤️</span> from <span role="img" aria-label="México">🇲🇽</span> by <strong>${authorCreditLink}</strong>
          </p>

          <div class="footer-meta">
            <p class="footer-copy">© ${currentYear} Mex Movie DB · Licencia ${mitLink}</p>
            <button
              class="row-btn back-to-top"
              type="button"
              aria-label="Volver arriba"
              title="Volver arriba"
            >
              <span aria-hidden="true">↑</span>
            </button>
          </div>
        </div>
      </div>
    `;

    return template;
  }

  getStyles() {
    return /* css */ `
      *,
      *::before,
      *::after {
        box-sizing: border-box;
      }

      :host {
        display: block;
        width: 100%;
        color: var(--white);
        font-family: var(--font);
        border-top: 1px solid rgba(184, 183, 248, 0.15);
        background: linear-gradient(180deg, var(--primary-dark-color) 0%, #101228 100%);
      }

      h2,
      p,
      ul {
        margin: 0;
        padding: 0;
      }

      ul {
        list-style: none;
      }

      a {
        color: inherit;
        text-decoration: none;
      }

      :focus-visible {
        outline: 2px solid var(--secondary-light-color);
        outline-offset: 3px;
        border-radius: 4px;
      }

      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }

      .footer-shell {
        width: 100%;
        padding: 5.2rem 50px 2.8rem;
      }

      .footer-grid {
        display: grid;
        grid-template-columns: minmax(22rem, 1.3fr) minmax(13rem, 0.7fr) minmax(17rem, 0.85fr) minmax(26rem, 1.35fr);
        gap: 3.6rem 4.8rem;
        align-items: start;
      }

      /* Marca */
      .footer-brand {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 1.4rem;
      }

      .footer-logo {
        display: inline-flex;
        align-items: center;
      }

      .footer-logo__mark {
        font-family: var(--font-logo);
        font-size: 4.4rem;
        font-weight: 400;
        line-height: 1;
        letter-spacing: 4px;
        color: var(--white);
        text-shadow: rgba(0, 0, 0, 0.35) 1px 1px 3px;
        transition: color 200ms ease, transform 200ms ease;
      }

      .footer-tagline {
        max-width: 34ch;
        font-size: 1.5rem;
        line-height: 1.6;
        color: #c2c1dc;
      }

      /* Columnas */
      .footer-col {
        display: flex;
        flex-direction: column;
        gap: 1.4rem;
        min-width: 0;
      }

      .footer-heading {
        font-size: 1.2rem;
        font-weight: 600;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--primary-light-color);
      }

      .footer-list {
        display: flex;
        flex-direction: column;
        gap: 0.9rem;
      }

      .footer-link {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 0.8rem;
        padding-block: 0.2rem;
        font-size: 1.5rem;
        line-height: 1.45;
        color: var(--white);
        transition: color 160ms ease;
      }

      .footer-link[aria-current="page"] {
        color: var(--secondary-light-color);
        font-weight: 600;
      }

      .footer-link[aria-current="page"]::before {
        content: "";
        width: 0.6rem;
        height: 0.6rem;
        border-radius: 50%;
        background-color: var(--secondary-light-color);
        flex-shrink: 0;
      }

      .link-icon {
        width: 1.7rem;
        height: 1.7rem;
        flex-shrink: 0;
        color: #c2c1dc;
        transition: color 160ms ease;
      }

      /* Créditos de datos (TMDB / JustWatch) */
      .credits-box {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 1rem;
        padding: 1.6rem 1.8rem;
        border-radius: 0.8rem;
        border: 1px solid rgba(184, 183, 248, 0.16);
        background: rgba(11, 13, 31, 0.45);
      }

      .credits-box::before {
        content: "";
        position: absolute;
        left: 0;
        top: 1.4rem;
        bottom: 1.4rem;
        width: 3px;
        border-radius: 2px;
        background: linear-gradient(180deg, var(--secondary-light-color), var(--tertiary-light-color));
      }

      .credits-logo {
        display: inline-flex;
        width: fit-content;
        border-radius: 0.4rem;
      }

      .credits-logo img {
        display: block;
        width: 16.4rem;
        max-width: 100%;
        height: auto;
      }

      .credits-logo:focus-visible {
        outline: 2px solid var(--secondary-light-color);
        outline-offset: 4px;
      }

      .credits-text {
        font-size: 1.4rem;
        line-height: 1.55;
        color: var(--white);
      }

      .credits-notice {
        font-size: 1.25rem;
        line-height: 1.5;
        color: #b6b5d4;
      }

      .credits-streaming {
        font-size: 1.35rem;
        line-height: 1.5;
        color: #d2d1ea;
      }

      .inline-link {
        color: var(--primary-light-color);
        text-decoration: underline;
        text-decoration-color: rgba(184, 183, 248, 0.45);
        text-underline-offset: 0.25em;
        transition: color 160ms ease, text-decoration-color 160ms ease;
      }

      .inline-link--strong {
        font-weight: 700;
      }

      /* Barra inferior */
      .footer-bottom {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 1.6rem 2.4rem;
        margin-top: 4rem;
        padding-top: 2.2rem;
        border-top: 1px solid rgba(184, 183, 248, 0.15);
      }

      .footer-made {
        font-size: 1.45rem;
        line-height: 1.5;
        color: var(--white);
      }

      .footer-meta {
        display: flex;
        align-items: center;
        gap: 1.6rem;
      }

      .footer-copy {
        font-size: 1.35rem;
        line-height: 1.5;
        color: #b6b5d4;
      }

      ${rowButtonStyles}

      .back-to-top {
        flex-shrink: 0;
        font-size: 1.6rem;
      }

      @media (hover: hover) {
        .footer-logo:hover .footer-logo__mark {
          color: var(--secondary-light-color);
          transform: scale(1.04);
        }

        .footer-link:hover,
        .footer-link:hover .link-icon,
        .inline-link:hover {
          color: var(--secondary-light-color);
        }

        .inline-link:hover {
          text-decoration-color: var(--secondary-light-color);
        }
      }

      @media (max-width: 1080px) {
        .footer-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 3.2rem 4rem;
        }
      }

      @media (max-width: 768px) {
        .footer-shell {
          padding: 4rem 30px 2.4rem;
        }

        .footer-grid {
          grid-template-columns: 1fr;
          gap: 2.8rem;
        }

        .footer-bottom {
          flex-direction: column;
          align-items: flex-start;
          margin-top: 3.2rem;
          padding-top: 2rem;
        }

        .footer-meta {
          width: 100%;
          justify-content: space-between;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .footer-logo__mark,
        .footer-link,
        .link-icon,
        .inline-link {
          transition: none;
        }
      }
    `;
  }

  onBackToTop() {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });

    // Mover el foco al inicio de la página para navegación por teclado
    const navLogo = document.querySelector('header-navbar')?.shadowRoot?.querySelector('.header-logo');
    if (navLogo && typeof navLogo.focus === 'function') {
      navLogo.focus({ preventScroll: true });
      return;
    }

    const main = document.querySelector('main');
    if (main) {
      if (!main.hasAttribute('tabindex')) {
        main.setAttribute('tabindex', '-1');
      }
      main.focus({ preventScroll: true });
    }
  }

  render() {
    this.shadowRoot.replaceChildren(this.getTemplate().content.cloneNode(true));
  }

  connectedCallback() {
    this.render();
    this.backToTopBtn = this.shadowRoot.querySelector('.back-to-top');
    this.backToTopBtn?.addEventListener('click', this.onBackToTop);
  }

  disconnectedCallback() {
    this.backToTopBtn?.removeEventListener('click', this.onBackToTop);
  }
}
