// Nombre: theHero.mjs

import { api, escapeHtml } from '../../constants.mjs';
import { openDetails } from '../../router.mjs';

export class TheHero extends HTMLElement {

  constructor(){
    super();
    this.attachShadow({mode: 'open'});

    // Propiedades internas
    this.sliderContainer = null;
    this.currentIndex = 0;
    this.slideInterval = null;
    this.isPaused = false;

    // 🔒 Enlazar métodos a la instancia
    this.pauseSlider = this.pauseSlider.bind(this);
    this.resumeSlider = this.resumeSlider.bind(this);
  }

  connectedCallback(){
    this.render();
    this.sliderContainer = this.shadowRoot.getElementById('heroSlider');
    this.sliderContainer.addEventListener('mouseenter', this.pauseSlider);
    this.sliderContainer.addEventListener('mouseleave', this.resumeSlider);
    this.sliderContainer.addEventListener('touchstart', this.pauseSlider, { passive: true });
    this.sliderContainer.addEventListener('touchend', this.resumeSlider);
    // Con teclado: no cambiar de slide mientras el foco está dentro.
    this.sliderContainer.addEventListener('focusin', this.pauseSlider);
    this.sliderContainer.addEventListener('focusout', this.resumeSlider);
    this.populateSlider();
  }

  disconnectedCallback(){
    clearInterval(this.slideInterval);
  }

  createSlide(movie, counter) {
    const slide = document.createElement('div');
    slide.classList.add('hero-slide');

    // obtener generos de la pelicula
    const genreNames = escapeHtml(
      (movie.genre_ids || []).map(id => this.genreMap.get(id) || 'Desconocido').join(', ')
    );
    const title = escapeHtml(movie.title);

    // El degradado inferior va en el fondo de la slide, detrás del texto,
    // para fundir con la página sin oscurecer el contenido.
    slide.style.backgroundImage =
      `linear-gradient(to top, #000 0%, transparent 45%), url(https://image.tmdb.org/t/p/original${movie.backdrop_path})`;

    slide.innerHTML = /* html */ `
      <div class="hero-info-container">
        <span class="hero-info__rank"><strong>#${counter}</strong> en tendencias</span>
        <h2 class="hero-info__title">${title}</h2>
        <div class="movie-yearRate">
          <span class="hero-info__year">${movie.release_date ? new Date(movie.release_date).getFullYear() : '—'}</span>
          <span class="hero-info__rate">⭐ ${(movie.vote_average ?? 0).toFixed(1)}</span>
          <span class="hero-info__seasons">${movie.media_type === 'tv' ? movie.number_of_seasons + ' temporadas' : ''}</span>
          <span class="hero-info__genres">${genreNames}</span>
        </div>
        <p class="hero-info__synopsis">${escapeHtml(movie.overview ?? '')}</p>
        <button class="hero-info__movie-btn details-button" type="button" aria-label="Ver detalles de ${title}">Ver detalles</button>
      </div>
    `;

    slide.querySelector('.hero-info__movie-btn')
      .addEventListener('click', () => openDetails(movie.id, 'movie'));

    return slide;
  }

  async populateSlider() {
    this.showLoading();
    try {
      const [{ data: genresData }, { data }] = await Promise.all([
        api('/genre/movie/list'),
        api('/trending/movie/day'),
      ]);
      this.genreMap = new Map(genresData.genres.map(genre => [genre.id, genre.name]));

      const moviesSorted = [...data.results].sort((a, b) => b.popularity - a.popularity);
      const top5 = moviesSorted.slice(0, 5);

      this.sliderContainer.replaceChildren(
        ...top5.map((movie, index) => this.createSlide(movie, index + 1))
      );
      this.currentIndex = 0;
      this.showSlide(0);
      this.sliderContainer.removeAttribute('aria-busy');
      this.startAutoSlide();
    } catch (error) {
      console.error('[hero] No se pudo cargar el slider de tendencias:', error);
      this.showError();
    }
  }

  showLoading() {
    this.sliderContainer.setAttribute('aria-busy', 'true');
    this.sliderContainer.innerHTML = /* html */ `
      <div class="hero-placeholder" aria-hidden="true">
        <span class="ph ph-rank"></span>
        <span class="ph ph-title"></span>
        <span class="ph ph-line"></span>
        <span class="ph ph-line ph-short"></span>
        <span class="ph ph-btn"></span>
      </div>
    `;
  }

  showError() {
    this.sliderContainer.removeAttribute('aria-busy');
    this.sliderContainer.innerHTML = /* html */ `
      <div class="hero-error" role="alert">
        <p>No se pudieron cargar las películas en tendencia.</p>
        <button class="hero-info__movie-btn retry-btn" type="button">Reintentar</button>
      </div>
    `;
    this.sliderContainer.querySelector('.retry-btn')
      .addEventListener('click', () => this.populateSlider());
  }

  showSlide(index) {
    const slides = this.shadowRoot.querySelectorAll('.hero-slide');
    slides.forEach((slide, i) => {
      const isActive = i === index;
      slide.classList.toggle('active', isActive);
      // Las slides ocultas no deben recibir foco ni leerse con lector de pantalla.
      slide.inert = !isActive;
    });
  }

  startAutoSlide() {
    clearInterval(this.slideInterval);
    this.slideInterval = setInterval(() => {
      if (!this.isPaused) {
        const totalSlides = this.shadowRoot.querySelectorAll('.hero-slide').length;
        if (!totalSlides) return;
        this.currentIndex = (this.currentIndex + 1) % totalSlides;
        this.showSlide(this.currentIndex);
      }
    }, 5000);
  }

  pauseSlider() {
    this.isPaused = true;
  }

  resumeSlider(e) {
    // focusout hacia otro elemento de la misma slide: seguir en pausa.
    if (e?.type === 'focusout' && this.sliderContainer.contains(e.relatedTarget)) return;
    this.isPaused = false;
  }

  render(){
    this.shadowRoot.innerHTML = '';
    this.shadowRoot.appendChild(this.getTemplate().content.cloneNode(true));
  }

  getTemplate(){
    const theHero = document.createElement('template');
    theHero.innerHTML = /* html */`
      <slot name="header"></slot>
      <div class="hero-slider" id="heroSlider" aria-roledescription="carrusel" aria-label="Películas en tendencia">

      </div>
      <style>
        ${this.getStyles()}
      </style>
    `;
    return theHero;
  }

  getStyles(){
    return /* css */ `
        :host {
          --primary-dark-color: #171934;
          --secondary-dark-color: #77767c;
          --tertiary-light-color: #b8b7f8;
          --secondary-light-color: #cb8dec;
          --primary-light-color: #e8ddff;
          --white: #e2e2e2;
          display: flex;
          flex-direction: column;
          width: 100%;
          background-color: #000;
        }
        .hero-slider {
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          gap: 6px;
          height: 92vh;
          padding: 0 50px;
          background: linear-gradient(
            to top,
            #000,
            #101018
          );
          text-shadow: 1px 1px 3px rgb(0,0,0,0.35);
        }

        .hero-slide.active {
          left: 0;
          opacity: 1;
        }

        .hero-info-container {
          display: flex;
          flex-direction: column;
          gap: 6px;
          justify-content: flex-end;
          height: fit-content;
          padding: 45px 60px;
          background: linear-gradient(
            to right,
            rgba(0,0,0,0.68),
            transparent
          );
          text-shadow: 1px 1px 3px rgb(0,0,0,0.35);
        }

        .hero-slide {
          position: absolute;
          width: 100%;
          height: 100%;
          top: 0;
          left: 100%;
          opacity: 0;
          transition: opacity 1s, left 1s;
          background-size: cover;
          background-position: center;
          display: flex;
          align-items: flex-end;
        }

        .hero-info__rank {
          width: fit-content;
          font-size: clamp(1.3rem, 1.2vw, 1.5rem);
          font-weight: 700;
          border: 1px solid var(--tertiary-light-color);
          border-radius: 5px;
          padding: 5px 10px;
        }

        .hero-info__rank strong {
          color: var(--tertiary-light-color);
        }

        .hero-info__title {
          font-size: clamp(4rem, 5vw, 8rem);
          max-width: 920px;
          font-weight: 900;
          margin: 0;
        }

        .movie-yearRate {
          display: flex;
          flex-wrap: wrap;
          gap: 2%;
          margin: 5px 0;
        }

        .movie-yearRate span {
          font-size: clamp(1.4rem, 1vw, 1.6rem);
          font-weight: 700;
        }

        .hero-info__synopsis {
          font-size: clamp(1.4rem, 1.5vw, 1.8rem);
          max-width: 520px;
        }

        .hero-info__movie-btn {
          margin: 20px 0;
          width: 150px;
          max-width: 400px;
          height: 42px;
          border-radius: 5px;
          border: none;
          color: var(--primary-dark-color);
          font-size: clamp(1.7rem, 1.5vw, 1.9rem);
          background-color: var(--tertiary-light-color);
          cursor: pointer;
          box-shadow: 0px 10px 20px -18px rgb(0,0,0,0.35);
          transition: background 300ms, transform 300ms;
        }

        .hero-info__movie-btn:focus-visible {
          outline: 2px solid var(--white);
          outline-offset: 3px;
        }

        @media (hover: hover) {
          .hero-info__movie-btn:hover {
            transform: scale(1.03);
            background-color: var(--secondary-light-color);
          }
          .hero-info__movie-btn:active {
            transform: scale(1.08);
            color: var(--white);
            background-color: var(--primary-dark-color);
          }
        }

        /* Estado: cargando */
        .hero-placeholder {
          position: absolute;
          left: 110px;
          bottom: 45px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          width: min(520px, 70%);
        }

        .ph {
          display: block;
          height: 1.6rem;
          border-radius: 5px;
          background: linear-gradient(90deg, #1a1a22 25%, #2a2a36 50%, #1a1a22 75%);
          background-size: 200% 100%;
          animation: shimmer 1.4s linear infinite;
        }
        .ph-rank  { width: 130px; height: 2.6rem; }
        .ph-title { width: 90%; height: clamp(4rem, 5vw, 7rem); }
        .ph-short { width: 60%; }
        .ph-btn   { width: 150px; height: 42px; margin-block: 20px; }

        @keyframes shimmer {
          from { background-position: 200% 0; }
          to { background-position: -200% 0; }
        }

        /* Estado: error */
        .hero-error {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          height: 100%;
          font-size: 1.8rem;
          text-align: center;
        }

        /* Media Queries */

        @media (width <= 768px) {
          .hero-info-container {
            width: 100%;
            padding: 30px 35px;
            background: rgba(0,0,0,0.40);
          }
          .hero-info__movie-btn {
            align-self: center;
            width: 100%;
          }
          .hero-placeholder {
            left: 35px;
            right: 35px;
            bottom: 30px;
            width: auto;
          }
          .ph-btn { width: 100%; }
        }
        @media (width <= 601px) {
          .hero-info-container {
            padding: 20px 25px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .ph { animation: none; }
        }
    `;
  }
}
