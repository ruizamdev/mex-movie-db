// Nombre: theHero.mjs
// Carrusel hero reutilizable de tendencias (inicio, películas o series) con tráiler y controles accesibles.

import { api, escapeHtml } from '../../constants.mjs';
import { openDetails } from '../../router.mjs';
import {
  formatRuntime,
  formatScore,
  formatYear,
  img,
  rowButtonStyles,
} from '../movie-details-window/ui.mjs';

const SLIDE_DURATION_MS = 7000;
const SWIPE_THRESHOLD_PX = 50;
const YOUTUBE_KEY_RE = /^[A-Za-z0-9_-]{6,20}$/;
const FOCUSABLE = 'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

const SOURCE_CONFIGS = {
  home: {
    carouselLabel: 'Top películas y series',
    pageHeading: null,
    groupedThumbs: true,
    sources: [
      { mediaType: 'movie', listPath: '/trending/movie/day', groupLabel: 'Top Películas', limit: 3 },
      { mediaType: 'tv', listPath: '/trending/tv/day', groupLabel: 'Top Series', limit: 3 },
    ],
  },
  movie: {
    carouselLabel: 'Top películas',
    pageHeading: 'Películas en tendencia',
    groupedThumbs: false,
    sources: [
      { mediaType: 'movie', listPath: '/trending/movie/day', groupLabel: 'Top Películas', limit: 5 },
    ],
  },
  tv: {
    carouselLabel: 'Top series',
    pageHeading: 'Series en tendencia',
    groupedThumbs: false,
    sources: [
      { mediaType: 'tv', listPath: '/trending/tv/day', groupLabel: 'Top Series', limit: 5 },
    ],
  },
};

const PAUSE_ICON = /* html */ `
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <rect x="6.5" y="5" width="3.8" height="14" rx="1"/>
    <rect x="13.7" y="5" width="3.8" height="14" rx="1"/>
  </svg>
`;

const PLAY_ICON = /* html */ `
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 5.5v13l11-6.5-11-6.5z"/>
  </svg>
`;

const MOVIE_BADGE_ICON = /* html */ `
  <svg class="hero-info__badge-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" stroke-width="1.8"/>
    <path d="M7.5 5v14M16.5 5v14M3 9.5h4.5M3 14.5h4.5M16.5 9.5H21M16.5 14.5H21" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
  </svg>
`;

const TV_BADGE_ICON = /* html */ `
  <svg class="hero-info__badge-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="6.5" width="18" height="12.5" rx="2.5" stroke="currentColor" stroke-width="1.8"/>
    <path d="M8.5 3.5 12 6.5l3.5-3M9 21h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
`;

function getLangRank(item) {
  if (item.iso_639_1 === 'es' && item.iso_3166_1 === 'MX') return 0;
  if (item.iso_639_1 === 'es') return 1;
  if (item.iso_639_1 === 'en') return 2;
  if (!item.iso_639_1) return 3;
  return 4;
}

function pickLogo(logos = []) {
  const candidates = logos.filter((logo) => typeof logo?.file_path === 'string' && logo.file_path.trim());
  if (!candidates.length) return null;

  const formatRank = (logo) => (/\.(svg|png)$/i.test(logo.file_path) ? 0 : 1);

  candidates.sort((a, b) => {
    const langDiff = getLangRank(a) - getLangRank(b);
    if (langDiff !== 0) return langDiff;
    const fmtDiff = formatRank(a) - formatRank(b);
    if (fmtDiff !== 0) return fmtDiff;
    return (b.vote_average ?? 0) - (a.vote_average ?? 0);
  });

  return img(candidates[0].file_path, 'w500');
}

function pickTrailer(videos = []) {
  const candidates = videos.filter(
    (v) => v?.site === 'YouTube' && v.type === 'Trailer' && YOUTUBE_KEY_RE.test(v.key ?? '')
  );
  if (!candidates.length) return null;

  candidates.sort((a, b) => {
    const officialDiff = Number(Boolean(b.official)) - Number(Boolean(a.official));
    if (officialDiff !== 0) return officialDiff;
    return getLangRank(a) - getLangRank(b);
  });

  return candidates[0];
}

function buildSlideModel(
  item,
  detail,
  { mediaType, rank, groupLabel, groupIndex, groupTotal }
) {
  const title = detail?.title ?? detail?.name ?? item.title ?? item.name ?? 'Sin título';
  const overview = (detail?.overview ?? item.overview ?? '').trim();
  const backdropPath = detail?.backdrop_path || item.backdrop_path;
  const year = formatYear(
    detail?.release_date ?? detail?.first_air_date ?? item.release_date ?? item.first_air_date
  );

  const voteAverage = detail?.vote_average ?? item.vote_average;
  const voteCount = detail?.vote_count ?? item.vote_count;
  const { hasVotes } = formatScore(voteAverage, voteCount);
  const scoreText = hasVotes ? voteAverage.toFixed(1) : null;

  let durationText = null;
  if (mediaType === 'movie') {
    durationText = formatRuntime(detail?.runtime);
  } else if (Number.isFinite(detail?.number_of_seasons) && detail.number_of_seasons > 0) {
    const seasons = detail.number_of_seasons;
    durationText = `${seasons} ${seasons === 1 ? 'temporada' : 'temporadas'}`;
  }

  const genres = (detail?.genres || [])
    .map((g) => g?.name)
    .filter(Boolean)
    .slice(0, 3);

  return {
    id: item.id,
    mediaType,
    rank,
    groupLabel,
    groupIndex,
    groupTotal,
    title,
    overview,
    backdropPath,
    year,
    scoreText,
    durationText,
    genres,
    logoUrl: pickLogo(detail?.images?.logos),
    trailer: pickTrailer(detail?.videos?.results),
  };
}

function pickTopEntries(results, src) {
  // Ordenar por popularidad descendente igual que MediaCarousel para conservar el mismo #1.
  const sorted = [...(results || [])].sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
  const picked = sorted
    .map((item, idx) => ({ item, rank: idx + 1, src }))
    .filter(({ item }) => typeof item?.backdrop_path === 'string' && item.backdrop_path.trim())
    .slice(0, src.limit);

  return picked.map((entry, groupIndex) => ({
    ...entry,
    groupIndex,
    groupTotal: picked.length,
  }));
}

export class TheHero extends HTMLElement {
  static get observedAttributes() {
    return ['source'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    this.slidesData = [];
    this.currentIndex = 0;
    this.requestId = 0;

    // Estado de reproducción y pausas (dura vs. blandas)
    this.motionQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    this.isUserPaused = Boolean(this.motionQuery?.matches);
    this.isHovered = false;
    this.isFocused = false;
    this.isTabHidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
    this.isOffscreen = false;

    this.slideTimer = null;
    this.timerStartedAt = 0;
    this.remainingMs = SLIDE_DURATION_MS;
    this.trailerTrigger = null;
    this.swipeState = { id: null, x: 0, y: 0 };

    // Referencias a listeners enlazados para limpiar en disconnectedCallback
    this.onVisibilityChange = this.onVisibilityChange.bind(this);
    this.onDocumentKeydown = this.onDocumentKeydown.bind(this);
    this.onSliderKeydown = this.onSliderKeydown.bind(this);
    this.onMotionChange = this.onMotionChange.bind(this);
    this.onPointerEnter = this.onPointerEnter.bind(this);
    this.onPointerLeave = this.onPointerLeave.bind(this);
    this.onFocusIn = this.onFocusIn.bind(this);
    this.onFocusOut = this.onFocusOut.bind(this);
    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerUp = this.onPointerUp.bind(this);
    this.onPointerCancel = this.onPointerCancel.bind(this);
  }

  get sourceKey() {
    const attr = this.getAttribute('source');
    return Object.hasOwn(SOURCE_CONFIGS, attr) ? attr : 'home';
  }

  get sourceConfig() {
    return SOURCE_CONFIGS[this.sourceKey];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    // Al actualizar un elemento ya presente en el HTML, este callback llega ANTES que
    // connectedCallback: la carga inicial la hace connectedCallback cuando ya hay estructura.
    if (name !== 'source' || oldValue === newValue || !this.isReady) return;
    this.syncSourceUi();
    this.populateSlider();
  }

  connectedCallback() {
    this.render();
    this.cacheElements();
    this.bindEvents();
    this.syncSourceUi();
    this.updatePauseButton();
    this.isReady = true;
    this.populateSlider();
  }

  disconnectedCallback() {
    this.isReady = false;
    this.clearAutoTimer();
    this.closeTrailer({ restoreFocus: false });

    this.intersectionObserver?.disconnect();
    this.intersectionObserver = null;

    this.motionQuery?.removeEventListener('change', this.onMotionChange);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    document.removeEventListener('keydown', this.onDocumentKeydown);

    if (this.sliderContainer) {
      this.sliderContainer.removeEventListener('pointerenter', this.onPointerEnter);
      this.sliderContainer.removeEventListener('pointerleave', this.onPointerLeave);
      this.sliderContainer.removeEventListener('focusin', this.onFocusIn);
      this.sliderContainer.removeEventListener('focusout', this.onFocusOut);
      this.sliderContainer.removeEventListener('keydown', this.onSliderKeydown);
    }

    if (this.slidesContainer) {
      this.slidesContainer.removeEventListener('pointerdown', this.onPointerDown);
      this.slidesContainer.removeEventListener('pointerup', this.onPointerUp);
      this.slidesContainer.removeEventListener('pointercancel', this.onPointerCancel);
    }
  }

  cacheElements() {
    this.sliderContainer = this.shadowRoot.getElementById('heroSlider');
    this.pageHeadingEl = this.shadowRoot.querySelector('.hero-page-heading');
    this.slidesContainer = this.shadowRoot.querySelector('.hero-slides');
    this.dockEl = this.shadowRoot.querySelector('.hero-dock');
    this.thumbsContainer = this.shadowRoot.querySelector('.hero-thumbs');
    this.prevBtn = this.shadowRoot.querySelector('.row-btn.prev');
    this.nextBtn = this.shadowRoot.querySelector('.row-btn.next');
    this.pauseBtn = this.shadowRoot.querySelector('.row-btn.pause-btn');
    this.liveRegion = this.shadowRoot.querySelector('.hero-live');

    this.trailerOverlay = this.shadowRoot.querySelector('.trailer-overlay');
    this.trailerFrameWrap = this.shadowRoot.querySelector('.trailer-frame-wrap');
    this.trailerCloseBtn = this.shadowRoot.querySelector('.trailer-close-btn');
  }

  syncSourceUi() {
    if (!this.sliderContainer) return;
    const cfg = this.sourceConfig;
    this.sliderContainer.setAttribute('aria-label', cfg.carouselLabel);

    if (cfg.pageHeading) {
      if (!this.pageHeadingEl) {
        this.pageHeadingEl = document.createElement('h1');
        this.pageHeadingEl.className = 'hero-page-heading sr-only';
        this.sliderContainer.prepend(this.pageHeadingEl);
      }
      this.pageHeadingEl.textContent = cfg.pageHeading;
    } else if (this.pageHeadingEl) {
      this.pageHeadingEl.remove();
      this.pageHeadingEl = null;
    }
  }

  bindEvents() {
    this.sliderContainer.addEventListener('pointerenter', this.onPointerEnter);
    this.sliderContainer.addEventListener('pointerleave', this.onPointerLeave);
    this.sliderContainer.addEventListener('focusin', this.onFocusIn);
    this.sliderContainer.addEventListener('focusout', this.onFocusOut);
    this.sliderContainer.addEventListener('keydown', this.onSliderKeydown);

    this.slidesContainer.addEventListener('pointerdown', this.onPointerDown);
    this.slidesContainer.addEventListener('pointerup', this.onPointerUp);
    this.slidesContainer.addEventListener('pointercancel', this.onPointerCancel);

    this.prevBtn.addEventListener('click', () => this.stepSlide(-1, { announce: true }));
    this.nextBtn.addEventListener('click', () => this.stepSlide(1, { announce: true }));
    this.pauseBtn.addEventListener('click', () => this.toggleUserPause());

    this.trailerCloseBtn.addEventListener('click', () => this.closeTrailer());
    this.trailerOverlay.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.closeTrailer();
    });

    document.addEventListener('visibilitychange', this.onVisibilityChange);
    document.addEventListener('keydown', this.onDocumentKeydown);
    this.motionQuery?.addEventListener('change', this.onMotionChange);

    if (typeof IntersectionObserver === 'function') {
      this.intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          this.isOffscreen = !entry.isIntersecting;
          this.syncAutoplay();
        },
        { threshold: 0.1 }
      );
      this.intersectionObserver.observe(this.sliderContainer);
    }
  }

  onMotionChange(e) {
    if (e.matches) {
      this.isUserPaused = true;
      this.updatePauseButton();
      this.syncAutoplay();
    }
  }

  onPointerEnter(e) {
    if (e.pointerType !== 'mouse') return;
    this.isHovered = true;
    this.syncAutoplay();
  }

  onPointerLeave(e) {
    if (e.pointerType !== 'mouse') return;
    this.isHovered = false;
    this.syncAutoplay();
  }

  onFocusIn() {
    this.isFocused = true;
    this.syncAutoplay();
  }

  onFocusOut(e) {
    if (e.relatedTarget && this.sliderContainer.contains(e.relatedTarget)) return;
    this.isFocused = false;
    this.syncAutoplay();
  }

  onVisibilityChange() {
    this.isTabHidden = document.visibilityState === 'hidden';
    this.syncAutoplay();
  }

  onPointerDown(e) {
    if (e.pointerType === 'mouse' || !e.isPrimary) return;
    if (e.target.closest('button, a')) return;
    this.swipeState = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }

  onPointerUp(e) {
    if (this.swipeState.id !== e.pointerId) return;
    const dx = e.clientX - this.swipeState.x;
    const dy = e.clientY - this.swipeState.y;
    this.swipeState.id = null;

    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
      this.stepSlide(dx < 0 ? 1 : -1, { announce: true });
    }
  }

  onPointerCancel(e) {
    if (this.swipeState.id === e.pointerId) {
      this.swipeState.id = null;
    }
  }

  onSliderKeydown(e) {
    if (this.isTrailerOpen() || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!this.slidesData.length) return;

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.stepSlide(-1, { announce: true });
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      this.stepSlide(1, { announce: true });
    }
  }

  onDocumentKeydown(e) {
    if (!this.isTrailerOpen()) return;
    // No interferir si la ventana de detalles está montada.
    if (document.querySelector('movie-details-window')) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      this.closeTrailer();
      return;
    }

    if (e.key !== 'Tab') return;

    const focusables = [...this.trailerOverlay.querySelectorAll(FOCUSABLE)].filter(
      (el) => !el.closest('[hidden]')
    );
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables.at(-1);
    const active = this.shadowRoot.activeElement;

    if (e.shiftKey && (active === first || !active || !this.trailerOverlay.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !active || !this.trailerOverlay.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  }

  isTrailerOpen() {
    return Boolean(this.trailerOverlay && !this.trailerOverlay.hidden);
  }

  openTrailer(key, title, triggerEl) {
    if (!key || !YOUTUBE_KEY_RE.test(key)) return;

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
    document.documentElement.classList.add('modal-open');
    this.syncAutoplay();
    this.trailerCloseBtn.focus();
  }

  closeTrailer({ restoreFocus = true } = {}) {
    if (!this.trailerOverlay || this.trailerOverlay.hidden) return;

    this.trailerFrameWrap.replaceChildren();
    this.trailerOverlay.hidden = true;

    if (!document.querySelector('movie-details-window')) {
      document.documentElement.classList.remove('modal-open');
    }

    if (restoreFocus && this.trailerTrigger?.isConnected) {
      this.trailerTrigger.focus();
    }
    this.trailerTrigger = null;
    this.syncAutoplay();
  }

  async populateSlider() {
    const reqId = ++this.requestId;
    const { sources } = this.sourceConfig;
    this.showLoading();

    try {
      const listResponses = await Promise.allSettled(
        sources.map((src) => api(src.listPath))
      );
      if (!this.isConnected || reqId !== this.requestId) return;

      const baseEntries = [];
      listResponses.forEach((res, idx) => {
        if (res.status !== 'fulfilled') return;
        const picked = pickTopEntries(res.value?.data?.results, sources[idx]);
        baseEntries.push(...picked);
      });

      if (!baseEntries.length) {
        throw new Error('Sin resultados válidos en tendencias.');
      }

      const detailResults = await Promise.allSettled(
        baseEntries.map(({ item, src }) =>
          api(`/${src.mediaType}/${item.id}`, {
            params: {
              append_to_response: 'images,videos',
              include_image_language: 'es,en,null',
              include_video_language: 'es,en,null',
            },
          })
        )
      );

      if (!this.isConnected || reqId !== this.requestId) return;

      this.slidesData = baseEntries.map((entry, idx) => {
        const result = detailResults[idx];
        const detail = result.status === 'fulfilled' ? result.value?.data : null;
        return buildSlideModel(entry.item, detail, {
          mediaType: entry.src.mediaType,
          rank: entry.rank,
          groupLabel: entry.src.groupLabel,
          groupIndex: entry.groupIndex,
          groupTotal: entry.groupTotal,
        });
      });

      this.slidesContainer.replaceChildren(
        ...this.slidesData.map((slideData, index) =>
          this.createSlide(slideData, index)
        )
      );
      this.renderThumbnails();

      this.dockEl.hidden = this.slidesData.length <= 1;
      this.sliderContainer.dataset.state = 'ready';
      this.sliderContainer.removeAttribute('aria-busy');

      this.currentIndex = 0;
      this.showSlide(0, { announce: false });
    } catch (error) {
      if (!this.isConnected || reqId !== this.requestId) return;
      console.error('[hero] No se pudo cargar el carrusel de destacados:', error);
      this.showError();
    }
  }

  createSlide(slideData, index) {
    const slide = document.createElement('article');
    slide.className = 'hero-slide';
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'diapositiva');
    slide.setAttribute(
      'aria-label',
      `${slideData.groupLabel}, ${slideData.groupIndex + 1} de ${slideData.groupTotal}: ${slideData.title}`
    );

    const safeTitle = escapeHtml(slideData.title);
    const w780 = img(slideData.backdropPath, 'w780');
    const w1280 = img(slideData.backdropPath, 'w1280');
    const original = img(slideData.backdropPath, 'original');
    const srcset = `${w780} 780w, ${w1280} 1280w, ${original} 2000w`;

    const bgAttrs = index === 0
      ? `src="${escapeHtml(w1280)}" srcset="${escapeHtml(srcset)}" fetchpriority="high"`
      : `data-src="${escapeHtml(w1280)}" data-srcset="${escapeHtml(srcset)}"`;

    const metaParts = [];
    if (slideData.year) {
      metaParts.push(`<span class="hero-meta__item">${escapeHtml(slideData.year)}</span>`);
    }
    if (slideData.scoreText) {
      metaParts.push(
        `<span class="hero-meta__item hero-meta__rating"><span class="hero-meta__star" aria-hidden="true">★</span><span class="sr-only">Calificación</span> ${escapeHtml(slideData.scoreText)}</span>`
      );
    }
    if (slideData.durationText) {
      metaParts.push(`<span class="hero-meta__item">${escapeHtml(slideData.durationText)}</span>`);
    }
    if (slideData.genres.length) {
      metaParts.push(
        `<span class="hero-meta__item hero-meta__genres">${escapeHtml(slideData.genres.join(', '))}</span>`
      );
    }

    const metaHtml = metaParts.join('<span class="hero-meta__sep" aria-hidden="true">·</span>');

    const titleMarkup = slideData.logoUrl
      ? /* html */ `
          <img
            class="hero-info__logo"
            src="${escapeHtml(slideData.logoUrl)}"
            alt="${safeTitle}"
            decoding="async"
          />
          <h2 class="hero-info__title sr-only">${safeTitle}</h2>
        `
      : `<h2 class="hero-info__title">${safeTitle}</h2>`;

    const trailerBtnHtml = slideData.trailer
      ? /* html */ `
          <button
            class="hero-cta hero-cta--secondary trailer-btn"
            type="button"
            aria-label="Ver tráiler de ${safeTitle}"
          >
            ${PLAY_ICON}
            <span>Ver tráiler</span>
          </button>
        `
      : '';

    const badgeIcon = slideData.mediaType === 'tv' ? TV_BADGE_ICON : MOVIE_BADGE_ICON;
    const synopsisHtml = slideData.overview
      ? `<p class="hero-info__synopsis">${escapeHtml(slideData.overview)}</p>`
      : '';

    slide.innerHTML = /* html */ `
      <div class="hero-slide__media" aria-hidden="true">
        <img
          class="hero-slide__bg"
          ${bgAttrs}
          sizes="100vw"
          alt=""
          decoding="async"
        />
        <div class="hero-slide__scrim"></div>
      </div>
      <div class="hero-slide__content">
        <div class="hero-info">
          <span class="hero-info__badge hero-info__badge--${escapeHtml(slideData.mediaType)}">
            ${badgeIcon}
            <span>${escapeHtml(slideData.groupLabel)}</span>
            <span class="hero-info__badge-sep" aria-hidden="true">·</span>
            <strong>#${Number(slideData.rank)}</strong>
          </span>
          ${titleMarkup}
          ${metaHtml ? `<div class="hero-meta">${metaHtml}</div>` : ''}
          ${synopsisHtml}
          <div class="hero-actions">
            <button
              class="hero-cta hero-cta--primary details-button"
              type="button"
              aria-label="Ver detalles de ${safeTitle}"
            >
              Ver detalles
            </button>
            ${trailerBtnHtml}
          </div>
        </div>
      </div>
    `;

    // Si falla la carga del logo, mostrar el título en texto como respaldo.
    const logoImg = slide.querySelector('.hero-info__logo');
    if (logoImg) {
      logoImg.addEventListener(
        'error',
        () => {
          logoImg.remove();
          slide.querySelector('.hero-info__title')?.classList.remove('sr-only');
        },
        { once: true }
      );
    }

    slide.querySelector('.details-button').addEventListener('click', () => {
      openDetails(slideData.id, slideData.mediaType);
    });

    const trailerBtn = slide.querySelector('.trailer-btn');
    if (trailerBtn && slideData.trailer) {
      const trailerTitle = slideData.trailer.name
        ? `${slideData.title} — ${slideData.trailer.name}`
        : `Tráiler de ${slideData.title}`;
      trailerBtn.addEventListener('click', () => {
        this.openTrailer(slideData.trailer.key, trailerTitle, trailerBtn);
      });
    }

    return slide;
  }

  createThumbButton(slideData, index) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `hero-thumb hero-thumb--${slideData.mediaType}`;
    btn.setAttribute(
      'aria-label',
      `Ir a ${slideData.groupLabel}, ${slideData.groupIndex + 1} de ${slideData.groupTotal}: ${slideData.title}`
    );
    btn.title = slideData.title;

    const thumbUrl = img(slideData.backdropPath, 'w300');
    const safeTitle = escapeHtml(slideData.title);

    btn.innerHTML = /* html */ `
      <span class="hero-thumb__frame">
        <img class="hero-thumb__img" src="${escapeHtml(thumbUrl)}" alt="" decoding="async" />
        <span class="hero-thumb__title">${safeTitle}</span>
        <span class="hero-thumb__track" aria-hidden="true">
          <span class="hero-thumb__fill"></span>
        </span>
      </span>
    `;

    btn.addEventListener('click', () => this.goToSlide(index, { announce: true }));
    btn.addEventListener('pointerenter', () => this.hydrateSlideImage(index));
    btn.addEventListener('focus', () => this.hydrateSlideImage(index));

    return btn;
  }

  renderThumbnails() {
    const { groupedThumbs } = this.sourceConfig;
    this.thumbsContainer.classList.toggle('hero-thumbs--grouped', groupedThumbs);

    if (!groupedThumbs) {
      const buttons = this.slidesData.map((slideData, index) =>
        this.createThumbButton(slideData, index)
      );
      this.thumbsContainer.replaceChildren(...buttons);
      return;
    }

    // Agrupar miniaturas y barras móviles por tipo (Top Películas / Top Series).
    const groups = [];
    this.slidesData.forEach((slideData, index) => {
      let group = groups.find((g) => g.mediaType === slideData.mediaType);
      if (!group) {
        group = {
          mediaType: slideData.mediaType,
          label: slideData.groupLabel,
          buttons: [],
        };
        groups.push(group);
      }
      group.buttons.push(this.createThumbButton(slideData, index));
    });

    const groupEls = groups.map((group) => {
      const wrap = document.createElement('div');
      wrap.className = `hero-thumb-group hero-thumb-group--${group.mediaType}`;
      wrap.setAttribute('role', 'group');
      wrap.setAttribute('aria-label', group.label);

      const label = document.createElement('span');
      label.className = 'hero-thumb-group__label';
      label.setAttribute('aria-hidden', 'true');
      label.textContent = group.label;

      const items = document.createElement('div');
      items.className = 'hero-thumb-group__items';
      items.append(...group.buttons);

      wrap.append(label, items);
      return wrap;
    });

    this.thumbsContainer.replaceChildren(...groupEls);
  }

  hydrateSlideImage(index) {
    const slides = this.slidesContainer.querySelectorAll('.hero-slide');
    const total = slides.length;
    if (!total) return;

    const normalized = ((index % total) + total) % total;
    const bg = slides[normalized]?.querySelector('.hero-slide__bg');
    if (!bg?.dataset?.src) return;

    if (bg.dataset.srcset) {
      bg.srcset = bg.dataset.srcset;
      delete bg.dataset.srcset;
    }
    bg.src = bg.dataset.src;
    delete bg.dataset.src;
  }

  stepSlide(delta, { announce = false } = {}) {
    if (!this.slidesData.length) return;
    const total = this.slidesData.length;
    const target = (((this.currentIndex + delta) % total) + total) % total;
    this.goToSlide(target, { announce });
  }

  goToSlide(index, { announce = false } = {}) {
    if (!this.slidesData.length) return;
    const total = this.slidesData.length;
    const normalized = ((index % total) + total) % total;
    this.showSlide(normalized, { announce });
  }

  showSlide(index, { announce = false } = {}) {
    const slides = this.slidesContainer.querySelectorAll('.hero-slide');
    const thumbs = this.thumbsContainer.querySelectorAll('.hero-thumb');
    const total = slides.length;
    if (!total) return;

    this.currentIndex = index;

    // Cargar la imagen actual y precargar únicamente la siguiente.
    this.hydrateSlideImage(index);
    if (total > 1) {
      this.hydrateSlideImage((index + 1) % total);
    }

    slides.forEach((slide, i) => {
      const isActive = i === index;
      slide.classList.toggle('active', isActive);
      slide.inert = !isActive;
      slide.setAttribute('aria-hidden', String(!isActive));
      if (isActive) {
        this.restartAnimation(slide.querySelector('.hero-slide__bg'));
      }
    });

    thumbs.forEach((thumb, i) => {
      const isActive = i === index;
      thumb.classList.toggle('is-active', isActive);
      if (isActive) {
        thumb.setAttribute('aria-current', 'true');
        this.restartAnimation(thumb.querySelector('.hero-thumb__fill'));
      } else {
        thumb.removeAttribute('aria-current');
      }
    });

    if (announce && this.liveRegion) {
      const activeData = this.slidesData[index];
      this.liveRegion.textContent = `${activeData.groupLabel}, ${activeData.groupIndex + 1} de ${activeData.groupTotal}: ${activeData.title}`;
    }

    this.remainingMs = SLIDE_DURATION_MS;
    this.clearAutoTimer();
    this.syncAutoplay();
  }

  restartAnimation(el) {
    if (!el) return;
    el.style.animationName = 'none';
    void el.offsetWidth;
    el.style.animationName = '';
  }

  toggleUserPause() {
    this.isUserPaused = !this.isUserPaused;
    this.updatePauseButton();
    this.syncAutoplay();
  }

  updatePauseButton() {
    if (!this.pauseBtn) return;
    const label = this.isUserPaused ? 'Reanudar carrusel' : 'Pausar carrusel';
    this.pauseBtn.innerHTML = this.isUserPaused ? PLAY_ICON : PAUSE_ICON;
    this.pauseBtn.setAttribute('aria-label', label);
    this.pauseBtn.setAttribute('aria-pressed', String(this.isUserPaused));
    this.pauseBtn.title = label;
  }

  shouldPauseAutoplay() {
    return (
      this.slidesData.length <= 1 ||
      this.isUserPaused ||
      this.isHovered ||
      this.isFocused ||
      this.isTabHidden ||
      this.isOffscreen ||
      this.isTrailerOpen()
    );
  }

  clearAutoTimer() {
    if (this.slideTimer !== null) {
      clearTimeout(this.slideTimer);
      this.slideTimer = null;
    }
  }

  syncAutoplay() {
    if (!this.sliderContainer) return;

    const paused = this.shouldPauseAutoplay();
    this.sliderContainer.dataset.paused = String(paused);

    if (paused) {
      if (this.slideTimer !== null) {
        const elapsed = Date.now() - this.timerStartedAt;
        this.remainingMs = Math.max(0, this.remainingMs - elapsed);
        this.clearAutoTimer();
      }
      return;
    }

    if (this.slideTimer === null && this.slidesData.length > 1) {
      const delay = Math.max(0, this.remainingMs);
      this.timerStartedAt = Date.now();
      this.slideTimer = setTimeout(() => {
        this.slideTimer = null;
        this.stepSlide(1, { announce: false });
      }, delay);
    }
  }

  showLoading() {
    this.clearAutoTimer();
    this.slidesData = [];
    this.dockEl.hidden = true;
    this.thumbsContainer.replaceChildren();
    this.sliderContainer.dataset.state = 'loading';
    this.sliderContainer.setAttribute('aria-busy', 'true');
    if (this.liveRegion) this.liveRegion.textContent = '';

    const { groupedThumbs, sources } = this.sourceConfig;
    const phThumbsHtml = groupedThumbs
      ? sources
          .map(
            (src) => /* html */ `
              <div class="ph-thumb-group">
                <span class="ph ph-group-label"></span>
                <div class="ph-thumb-items">
                  ${Array.from({ length: src.limit }, () => '<span class="ph ph-thumb"></span>').join('')}
                </div>
              </div>
            `
          )
          .join('')
      : Array.from({ length: sources[0].limit }, () => '<span class="ph ph-thumb"></span>').join('');

    this.slidesContainer.innerHTML = /* html */ `
      <div class="hero-placeholder" aria-hidden="true">
        <div class="hero-placeholder__info">
          <span class="ph ph-badge"></span>
          <span class="ph ph-title"></span>
          <span class="ph ph-meta"></span>
          <span class="ph ph-line"></span>
          <span class="ph ph-line ph-short"></span>
          <div class="ph-actions">
            <span class="ph ph-btn"></span>
            <span class="ph ph-btn ph-btn--sec"></span>
          </div>
        </div>
        <div class="hero-placeholder__dock">
          <div class="ph-controls">
            <span class="ph ph-circle"></span>
            <span class="ph ph-circle"></span>
            <span class="ph ph-circle"></span>
          </div>
          <div class="ph-thumbs ${groupedThumbs ? 'ph-thumbs--grouped' : ''}">
            ${phThumbsHtml}
          </div>
        </div>
      </div>
    `;
  }

  showError() {
    this.clearAutoTimer();
    this.slidesData = [];
    this.dockEl.hidden = true;
    this.thumbsContainer.replaceChildren();
    this.sliderContainer.dataset.state = 'error';
    this.sliderContainer.removeAttribute('aria-busy');

    this.slidesContainer.innerHTML = /* html */ `
      <div class="hero-error" role="alert">
        <p>No se pudieron cargar los títulos destacados.</p>
        <button class="hero-cta hero-cta--primary retry-btn" type="button">Reintentar</button>
      </div>
    `;

    this.slidesContainer.querySelector('.retry-btn')
      .addEventListener('click', () => this.populateSlider());
  }

  render() {
    this.shadowRoot.innerHTML = '';
    this.shadowRoot.appendChild(this.getTemplate().content.cloneNode(true));
  }

  getTemplate() {
    const cfg = this.sourceConfig;
    const pageHeadingHtml = cfg.pageHeading
      ? `<h1 class="hero-page-heading sr-only">${escapeHtml(cfg.pageHeading)}</h1>`
      : '';
    const tpl = document.createElement('template');
    tpl.innerHTML = /* html */ `
      <slot name="header"></slot>
      <section
        class="hero-slider"
        id="heroSlider"
        aria-roledescription="carrusel"
        aria-label="${escapeHtml(cfg.carouselLabel)}"
        data-state="loading"
        data-paused="false"
        aria-busy="true"
      >
        ${pageHeadingHtml}
        <div class="hero-slides"></div>

        <div class="hero-dock" hidden>
          <div class="hero-controls">
            <button class="row-btn prev" type="button" aria-label="Diapositiva anterior">❮</button>
            <button class="row-btn pause-btn" type="button" aria-label="Pausar carrusel" aria-pressed="false">${PAUSE_ICON}</button>
            <button class="row-btn next" type="button" aria-label="Siguiente diapositiva">❯</button>
          </div>
          <div class="hero-thumbs" role="group" aria-label="Seleccionar diapositiva"></div>
        </div>

        <div class="hero-live sr-only" aria-live="polite" aria-atomic="true"></div>
      </section>

      <div class="trailer-overlay" role="dialog" aria-modal="true" aria-label="Reproductor de tráiler" hidden>
        <div class="trailer-stage">
          <button class="trailer-close-btn" type="button" aria-label="Cerrar tráiler">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6.75 6.75L17.25 17.25M17.25 6.75L6.75 17.25" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
          <div class="trailer-frame-wrap"></div>
        </div>
      </div>

      <style>${this.getStyles()}</style>
    `;
    return tpl;
  }

  getStyles() {
    return /* css */ `
      *,
      *::before,
      *::after {
        box-sizing: border-box;
      }

      :host {
        display: flex;
        flex-direction: column;
        width: 100%;
        background-color: #000;
        color: var(--white);
        --hero-pad-x: clamp(2rem, 5vw, 6.4rem);
        --hero-pad-bottom: clamp(2.4rem, 4.5vh, 4.4rem);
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

      .hero-slider {
        position: relative;
        width: 100%;
        min-height: 560px;
        min-height: 92vh;
        min-height: max(560px, 92svh);
        overflow: hidden;
        background: linear-gradient(to top, #000, #0c0d1c);
        touch-action: pan-y;
      }

      .hero-slides {
        position: relative;
        width: 100%;
        min-height: inherit;
        touch-action: pan-y;
      }

      /* Slides superpuestas con crossfade de opacidad */
      .hero-slide {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: flex-end;
        opacity: 0;
        z-index: 0;
        pointer-events: none;
        transition: opacity 700ms ease;
      }

      .hero-slide.active {
        opacity: 1;
        z-index: 1;
        pointer-events: auto;
      }

      .hero-slide__media {
        position: absolute;
        inset: 0;
        overflow: hidden;
        background: #070812;
      }

      .hero-slide__bg {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 24%;
        transform: scale(1);
        transform-origin: center center;
        will-change: transform;
      }

      .hero-slide.active .hero-slide__bg {
        animation: hero-ken-burns ${SLIDE_DURATION_MS}ms linear forwards;
      }

      .hero-slider[data-paused="true"] .hero-slide.active .hero-slide__bg {
        animation-play-state: paused;
      }

      @keyframes hero-ken-burns {
        from { transform: scale(1); }
        to { transform: scale(1.06); }
      }

      /* Degradado lateral izquierdo y degradado inferior hacia #000 */
      .hero-slide__scrim {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(
            to top,
            #000 0%,
            rgba(0, 0, 0, 0.78) 22%,
            rgba(0, 0, 0, 0.22) 56%,
            rgba(0, 0, 0, 0.42) 100%
          ),
          linear-gradient(
            90deg,
            rgba(0, 0, 0, 0.88) 0%,
            rgba(0, 0, 0, 0.62) 36%,
            rgba(0, 0, 0, 0.16) 66%,
            transparent 100%
          );
      }

      .hero-slide__content {
        position: relative;
        z-index: 2;
        width: 100%;
        padding: 13.6rem var(--hero-pad-x) var(--hero-pad-bottom);
        padding-right: min(50rem, 48vw);
      }

      .hero-info {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 1.3rem;
        max-width: 56rem;
        text-shadow: 0 2px 12px rgba(0, 0, 0, 0.65);
      }

      .hero-info__badge {
        display: inline-flex;
        align-items: center;
        /* Funciona como título de la slide: distingue Top Películas / Top Series */
        gap: 0.8rem;
        width: fit-content;
        padding: 0.65rem 1.5rem 0.65rem 1.25rem;
        border: 1px solid rgba(184, 183, 248, 0.35);
        border-radius: 999px;
        background: rgba(23, 25, 52, 0.72);
        backdrop-filter: blur(8px);
        font-size: clamp(1.4rem, 1.15vw, 1.8rem);
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--primary-light-color);
        font-variant-numeric: tabular-nums;
      }

      .hero-info__badge strong {
        font-size: 1.25em;
        letter-spacing: 0.02em;
      }

      .hero-info__badge-icon {
        width: 1.15em;
        height: 1.15em;
        flex-shrink: 0;
      }

      .hero-info__badge-sep {
        opacity: 0.55;
      }

      .hero-info__badge--movie {
        border-color: rgba(184, 183, 248, 0.44);
        background: rgba(23, 25, 52, 0.74);
      }

      .hero-info__badge--movie .hero-info__badge-icon,
      .hero-info__badge--movie strong {
        color: var(--secondary-light-color);
        font-weight: 700;
      }

      .hero-info__badge--tv {
        border-color: rgba(203, 141, 236, 0.48);
        background: rgba(34, 18, 48, 0.74);
      }

      .hero-info__badge--tv .hero-info__badge-icon,
      .hero-info__badge--tv strong {
        color: var(--tertiary-light-color);
        font-weight: 700;
      }

      .hero-info__logo {
        display: block;
        width: auto;
        height: auto;
        max-width: min(46rem, 100%);
        max-height: clamp(7rem, 16vh, 14.5rem);
        object-fit: contain;
        object-position: left bottom;
        filter: drop-shadow(0 6px 18px rgba(0, 0, 0, 0.65));
      }

      .hero-info__title {
        margin: 0;
        font-size: clamp(2.8rem, 4.4vw, 5.4rem);
        font-weight: 800;
        line-height: 1.06;
        letter-spacing: -0.025em;
        color: var(--white);
        text-wrap: balance;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .hero-meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.4rem 0.9rem;
        font-size: clamp(1.3rem, 1.05vw, 1.5rem);
        font-weight: 500;
        color: var(--primary-light-color);
        font-variant-numeric: tabular-nums;
      }

      .hero-meta__sep {
        color: rgba(232, 221, 255, 0.45);
      }

      .hero-meta__rating {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        font-weight: 600;
        color: var(--white);
      }

      .hero-meta__star {
        color: var(--secondary-light-color);
      }

      .hero-meta__genres {
        color: #d6d4ec;
      }

      .hero-info__synopsis {
        margin: 0;
        max-width: 54ch;
        font-size: clamp(1.4rem, 1.15vw, 1.65rem);
        line-height: 1.55;
        color: rgba(226, 226, 226, 0.92);
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .hero-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 1.2rem;
        margin-top: 0.6rem;
      }

      .hero-cta {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.8rem;
        min-height: 4.2rem;
        padding: 0 2.2rem;
        border-radius: 0.6rem;
        font: inherit;
        font-size: 1.5rem;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease, transform 160ms ease;
      }

      .hero-cta--primary {
        border: 1px solid var(--secondary-light-color);
        background-color: var(--secondary-light-color);
        color: var(--primary-dark-color);
      }

      .hero-cta--secondary {
        border: 1px solid rgba(232, 221, 255, 0.34);
        background: rgba(23, 25, 52, 0.6);
        backdrop-filter: blur(8px);
        color: var(--white);
      }

      .hero-cta svg {
        width: 1.7rem;
        height: 1.7rem;
        flex-shrink: 0;
      }

      .hero-cta:focus-visible {
        outline: 2px solid var(--primary-light-color);
        outline-offset: 3px;
      }

      @media (hover: hover) {
        .hero-cta--primary:hover {
          background-color: var(--tertiary-light-color);
          border-color: var(--tertiary-light-color);
          transform: translateY(-1px);
        }

        .hero-cta--secondary:hover {
          background: rgba(23, 25, 52, 0.88);
          border-color: var(--secondary-light-color);
          color: var(--secondary-light-color);
          transform: translateY(-1px);
        }
      }

      /* Dock inferior derecho: controles + miniaturas */
      .hero-dock[hidden] {
        display: none;
      }

      .hero-dock {
        position: absolute;
        right: var(--hero-pad-x);
        bottom: var(--hero-pad-bottom);
        z-index: 3;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 1.2rem;
      }

      .hero-controls {
        display: flex;
        align-items: center;
        gap: 0.8rem;
      }

      ${rowButtonStyles}

      .row-btn svg {
        width: 1.4rem;
        height: 1.4rem;
      }

      .hero-thumbs {
        display: flex;
        align-items: flex-end;
        gap: 0.8rem;
      }

      .hero-thumbs--grouped {
        gap: 1.6rem;
      }

      .hero-thumb-group {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .hero-thumb-group__label {
        font-size: 1.15rem;
        font-weight: 600;
        line-height: 1.2;
        color: var(--primary-light-color);
        text-shadow: 0 1px 6px rgba(0, 0, 0, 0.75);
      }

      .hero-thumb-group--movie .hero-thumb-group__label {
        color: var(--secondary-light-color);
      }

      .hero-thumb-group--tv .hero-thumb-group__label {
        color: var(--tertiary-light-color);
      }

      .hero-thumb-group__items {
        display: flex;
        align-items: stretch;
        gap: 0.8rem;
      }

      .hero-thumb {
        --thumb-accent: var(--secondary-light-color);
        padding: 0;
        border: none;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }

      .hero-thumb--tv {
        --thumb-accent: var(--tertiary-light-color);
      }

      .hero-thumb__frame {
        position: relative;
        display: block;
        width: clamp(6.6rem, 6.8vw, 10.4rem);
        aspect-ratio: 16 / 9;
        border-radius: 0.6rem;
        overflow: hidden;
        border: 1.5px solid rgba(184, 183, 248, 0.24);
        background: #101226;
        opacity: 0.64;
        transition: opacity 160ms ease, border-color 160ms ease, transform 160ms ease;
      }

      .hero-thumbs--grouped .hero-thumb__frame {
        width: clamp(5.8rem, 5.8vw, 9.4rem);
      }

      .hero-thumb.is-active .hero-thumb__frame {
        opacity: 1;
        border-color: var(--thumb-accent);
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.65);
      }

      .hero-thumb__img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .hero-thumb__title {
        position: absolute;
        inset-inline: 0;
        bottom: 0;
        padding: 1.2rem 0.5rem 0.5rem;
        background: linear-gradient(to top, rgba(0, 0, 0, 0.88), transparent);
        font-size: 1.05rem;
        font-weight: 500;
        line-height: 1.2;
        color: var(--white);
        text-align: left;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .hero-thumb__track {
        position: absolute;
        inset-inline: 0;
        bottom: 0;
        height: 3px;
        background: rgba(232, 221, 255, 0.18);
      }

      .hero-thumb__fill {
        display: block;
        width: 100%;
        height: 100%;
        background: var(--thumb-accent);
        transform-origin: left center;
        transform: scaleX(0);
      }

      .hero-thumb.is-active .hero-thumb__fill {
        animation: hero-progress ${SLIDE_DURATION_MS}ms linear forwards;
      }

      .hero-slider[data-paused="true"] .hero-thumb.is-active .hero-thumb__fill {
        animation-play-state: paused;
      }

      @keyframes hero-progress {
        from { transform: scaleX(0); }
        to { transform: scaleX(1); }
      }

      .hero-thumb:focus-visible {
        outline: 2px solid var(--thumb-accent);
        outline-offset: 3px;
        border-radius: 0.6rem;
      }

      @media (hover: hover) {
        .hero-thumb:hover .hero-thumb__frame {
          opacity: 1;
          border-color: rgba(184, 183, 248, 0.65);
          transform: translateY(-2px);
        }
        .hero-thumb.is-active:hover .hero-thumb__frame {
          border-color: var(--thumb-accent);
        }
      }

      /* Overlay de tráiler propio del hero */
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
        transition: border-color 150ms ease, transform 150ms ease, background-color 150ms ease;
      }

      .trailer-close-btn:focus-visible {
        outline: 2px solid var(--secondary-light-color);
        outline-offset: 3px;
      }

      @media (hover: hover) {
        .trailer-close-btn:hover {
          border-color: var(--secondary-light-color);
          background: rgba(23, 25, 52, 0.96);
          transform: scale(1.06);
        }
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

      /* Estado: cargando */
      .hero-placeholder {
        position: relative;
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 3.2rem;
        width: 100%;
        min-height: inherit;
        padding: 13.6rem var(--hero-pad-x) var(--hero-pad-bottom);
      }

      .hero-placeholder__info {
        display: flex;
        flex-direction: column;
        gap: 1.4rem;
        width: min(52rem, 100%);
      }

      .hero-placeholder__dock {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 1.2rem;
        flex-shrink: 0;
      }

      .ph-controls {
        display: flex;
        gap: 0.8rem;
      }

      .ph-thumbs {
        display: flex;
        gap: 0.8rem;
      }

      .ph-thumbs--grouped {
        gap: 1.6rem;
      }

      .ph-thumb-group {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .ph-group-label {
        width: 7.4rem;
        height: 1.3rem;
      }

      .ph-thumb-items {
        display: flex;
        gap: 0.8rem;
      }

      .ph {
        display: block;
        border-radius: 0.6rem;
        background: linear-gradient(90deg, #14162b 25%, #232645 50%, #14162b 75%);
        background-size: 200% 100%;
        animation: shimmer 1.4s linear infinite;
      }

      .ph-badge { width: 13rem; height: 2.8rem; border-radius: 999px; }
      .ph-title { width: min(38rem, 88%); height: clamp(5rem, 10vh, 9rem); }
      .ph-meta { width: min(30rem, 75%); height: 1.8rem; }
      .ph-line { width: 100%; height: 1.6rem; }
      .ph-short { width: 68%; }

      .ph-actions {
        display: flex;
        gap: 1.2rem;
        margin-top: 0.6rem;
      }

      .ph-btn { width: 14.5rem; height: 4.2rem; }
      .ph-btn--sec { width: 13.5rem; }
      .ph-circle { width: 3.4rem; height: 3.4rem; border-radius: 50%; }
      .ph-thumb { width: clamp(6.6rem, 6.8vw, 10.4rem); aspect-ratio: 16 / 9; }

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
        gap: 1.6rem;
        min-height: inherit;
        padding: 12rem var(--hero-pad-x) 4rem;
        font-size: 1.8rem;
        text-align: center;
      }

      .hero-error p {
        margin: 0;
        max-width: 44ch;
        color: var(--primary-light-color);
      }

      /* Móvil (≤768px) */
      @media (max-width: 768px) {
        :host {
          --hero-pad-x: 2rem;
          --hero-pad-bottom: 2rem;
        }

        .hero-slide__scrim {
          background:
            linear-gradient(
              to top,
              #000 0%,
              rgba(0, 0, 0, 0.86) 34%,
              rgba(0, 0, 0, 0.36) 66%,
              rgba(0, 0, 0, 0.5) 100%
            );
        }

        .hero-slide__content {
          padding: 12.8rem var(--hero-pad-x) 8.4rem;
        }

        .hero-info {
          gap: 1rem;
          max-width: 100%;
        }

        .hero-info__logo {
          max-width: min(32rem, 82vw);
          max-height: clamp(5.2rem, 11vh, 9.2rem);
        }

        .hero-info__title {
          font-size: clamp(2.4rem, 7.5vw, 3.4rem);
        }

        .hero-info__synopsis {
          -webkit-line-clamp: 2;
        }

        .hero-actions {
          width: 100%;
          gap: 1rem;
        }

        .hero-cta {
          flex: 1 1 auto;
          min-height: 4rem;
          padding: 0 1.6rem;
          font-size: 1.4rem;
        }

        .hero-dock {
          inset-inline: var(--hero-pad-x);
          bottom: var(--hero-pad-bottom);
          flex-direction: row-reverse;
          align-items: center;
          justify-content: space-between;
          gap: 1.2rem;
        }

        .hero-controls {
          gap: 0.6rem;
          flex-shrink: 0;
        }

        .row-btn svg {
          width: 1.2rem;
          height: 1.2rem;
        }

        .hero-thumbs {
          gap: 0.6rem;
          align-items: center;
        }

        .hero-thumbs--grouped {
          gap: 1.4rem;
        }

        .hero-thumb-group__label,
        .ph-group-label {
          display: none;
        }

        .hero-thumb-group__items,
        .ph-thumb-items {
          display: flex;
          gap: 0.6rem;
          align-items: center;
        }

        .hero-thumb {
          display: flex;
          align-items: center;
          padding-block: 1rem;
        }

        .hero-thumb__img,
        .hero-thumb__title {
          display: none;
        }

        .hero-thumb__frame,
        .hero-thumbs--grouped .hero-thumb__frame {
          width: 2rem;
          height: 0.5rem;
          aspect-ratio: auto;
          border: none;
          border-radius: 999px;
          background: rgba(232, 221, 255, 0.28);
          opacity: 1;
          box-shadow: none;
          transition: width 200ms ease, background-color 200ms ease;
        }

        .hero-thumb.is-active .hero-thumb__frame {
          width: 3.8rem;
          border: none;
          background: rgba(232, 221, 255, 0.24);
          box-shadow: none;
        }

        .hero-thumb__track {
          inset: 0;
          height: 100%;
          background: transparent;
        }

        .hero-placeholder {
          flex-direction: column;
          justify-content: flex-end;
          align-items: stretch;
          gap: 2.2rem;
          padding: 12.8rem var(--hero-pad-x) var(--hero-pad-bottom);
        }

        .hero-placeholder__dock {
          flex-direction: row-reverse;
          align-items: center;
          justify-content: space-between;
        }

        .ph-thumbs--grouped {
          gap: 1.4rem;
        }

        .ph-circle { width: 3rem; height: 3rem; }
        .ph-thumb { width: 2.4rem; height: 0.5rem; aspect-ratio: auto; border-radius: 999px; }

        .trailer-overlay {
          padding: 1.2rem;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .hero-slide,
        .hero-cta,
        .hero-thumb__frame,
        .trailer-close-btn {
          transition: none;
        }

        .hero-slide.active .hero-slide__bg,
        .ph {
          animation: none;
        }
      }
    `;
  }
}
