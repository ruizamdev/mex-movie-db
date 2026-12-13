// mediaView.mjs
// Plantilla HTML y estilos para la vista de detalle de película o serie.

import { escapeHtml } from '../../../constants.mjs';
import {
  formatDate,
  formatLanguage,
  formatMoney,
  formatRuntime,
  formatScore,
  formatYear,
  img,
  renderHorizontalRow,
  renderImage,
  uiStyles,
} from '../ui.mjs';

const STATUS_LABELS = {
  Released: 'Estrenada',
  Ended: 'Finalizada',
  'Returning Series': 'En emisión',
  'In Production': 'En producción',
  'Post Production': 'En posproducción',
  Planned: 'Planeada',
  Canceled: 'Cancelada',
  Pilot: 'Piloto',
  Rumored: 'En rumores',
};

const WRITER_JOBS = new Set(['Writer', 'Screenplay', 'Story']);

function translateStatus(status) {
  if (!status) return null;
  return STATUS_LABELS[status] ?? status;
}

function uniquePeople(list = [], limit = 6) {
  const seen = new Set();
  const result = [];
  for (const person of list) {
    if (!person?.name) continue;
    const key = person.id ?? person.name;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(person.name);
    if (result.length >= limit) break;
  }
  return result;
}

function getCertification(data, mediaType) {
  if (mediaType === 'tv') {
    const results = data.content_ratings?.results || [];
    const mx = results.find((r) => r.iso_3166_1 === 'MX' && r.rating?.trim());
    if (mx) return mx.rating.trim();
    const us = results.find((r) => r.iso_3166_1 === 'US' && r.rating?.trim());
    return us ? us.rating.trim() : null;
  }

  const countries = data.release_dates?.results || [];
  for (const code of ['MX', 'US']) {
    const country = countries.find((c) => c.iso_3166_1 === code);
    const cert = country?.release_dates?.find((r) => r.certification?.trim())?.certification?.trim();
    if (cert) return cert;
  }
  return null;
}

function pickTrailer(videos = []) {
  const candidates = videos.filter(
    (v) => v?.site === 'YouTube' && v.type === 'Trailer' && /^[A-Za-z0-9_-]{6,20}$/.test(v.key ?? '')
  );
  if (!candidates.length) return null;

  const langRank = (v) => {
    if (v.iso_639_1 === 'es' && v.iso_3166_1 === 'MX') return 0;
    if (v.iso_639_1 === 'es') return 1;
    if (v.iso_639_1 === 'en') return 2;
    return 3;
  };

  candidates.sort((a, b) => {
    const langDiff = langRank(a) - langRank(b);
    if (langDiff !== 0) return langDiff;
    return Number(Boolean(b.official)) - Number(Boolean(a.official));
  });

  return candidates[0];
}

function getProvidersMx(data) {
  const mx = data['watch/providers']?.results?.MX;
  if (!mx) return null;

  const dedupe = (items = []) => {
    const seen = new Set();
    return items.filter((item) => {
      if (!item?.provider_id || seen.has(item.provider_id)) return false;
      seen.add(item.provider_id);
      return true;
    });
  };

  const flatrate = dedupe(mx.flatrate);
  const rentBuy = dedupe([...(mx.rent || []), ...(mx.buy || [])]);

  if (!flatrate.length && !rentBuy.length) return null;
  return { flatrate, rentBuy };
}

function renderScoreRing(voteAverage, voteCount) {
  const { percent, hasVotes, votesLabel } = formatScore(voteAverage, voteCount);
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = hasVotes ? circumference * (1 - percent / 100) : circumference;

  let strokeColor = 'rgba(184, 183, 248, 0.35)';
  if (hasVotes) {
    if (percent >= 70) strokeColor = 'var(--secondary-light-color)';
    else if (percent >= 45) strokeColor = 'var(--primary-light-color)';
    else strokeColor = '#a389b8';
  }

  return /* html */ `
    <div class="score-block" aria-label="Calificación ${hasVotes ? `${percent}% con ${votesLabel}` : 'sin votos'}">
      <div class="score-ring" aria-hidden="true">
        <svg viewBox="0 0 48 48">
          <circle class="score-ring__track" cx="24" cy="24" r="${radius}" />
          <circle
            class="score-ring__fill"
            cx="24"
            cy="24"
            r="${radius}"
            stroke="${strokeColor}"
            stroke-dasharray="${circumference.toFixed(2)}"
            stroke-dashoffset="${dashOffset.toFixed(2)}"
          />
        </svg>
        <span class="score-ring__value">${hasVotes ? `${percent}%` : '—'}</span>
      </div>
      <div class="score-meta">
        <span class="score-meta__label">Calificación</span>
        <span class="score-meta__votes">${escapeHtml(votesLabel)}</span>
      </div>
    </div>
  `;
}

function renderCrewSection(data, isTv) {
  if (isTv) {
    const creators = uniquePeople(data.created_by, 6);
    if (!creators.length) return '';
    return /* html */ `
      <section class="details-section" aria-labelledby="crew-heading">
        <h3 id="crew-heading" class="section-title">Equipo clave</h3>
        <dl class="crew-grid">
          <div class="crew-item">
            <dt>Creado por</dt>
            <dd>${creators.map(escapeHtml).join(', ')}</dd>
          </div>
        </dl>
      </section>
    `;
  }

  const crew = data.credits?.crew || [];
  const directors = uniquePeople(crew.filter((m) => m.job === 'Director'), 4);
  const writers = uniquePeople(crew.filter((m) => WRITER_JOBS.has(m.job)), 6);
  if (!directors.length && !writers.length) return '';

  return /* html */ `
    <section class="details-section" aria-labelledby="crew-heading">
      <h3 id="crew-heading" class="section-title">Equipo clave</h3>
      <dl class="crew-grid">
        ${directors.length ? /* html */ `
          <div class="crew-item">
            <dt>Dirección</dt>
            <dd>${directors.map(escapeHtml).join(', ')}</dd>
          </div>
        ` : ''}
        ${writers.length ? /* html */ `
          <div class="crew-item">
            <dt>Guion</dt>
            <dd>${writers.map(escapeHtml).join(', ')}</dd>
          </div>
        ` : ''}
      </dl>
    </section>
  `;
}

function renderProvidersSection(providers) {
  if (!providers) return '';

  const renderGroup = (label, list) => {
    if (!list.length) return '';
    return /* html */ `
      <div class="provider-group">
        <span class="provider-group__label">${label}</span>
        <ul class="provider-list">
          ${list.map((p) => {
            const name = escapeHtml(p.provider_name ?? '');
            return /* html */ `
              <li class="provider-item" title="${name}">
                ${renderImage(p.logo_path, {
                  size: 'w92',
                  alt: name,
                  className: 'provider-logo',
                  placeholderClass: 'provider-logo--empty',
                })}
              </li>
            `;
          }).join('')}
        </ul>
      </div>
    `;
  };

  return /* html */ `
    <section class="aside-block providers-block" aria-labelledby="providers-heading">
      <h3 id="providers-heading" class="aside-title">Dónde ver en México</h3>
      ${renderGroup('Streaming', providers.flatrate)}
      ${renderGroup('Renta o compra', providers.rentBuy)}
      <p class="providers-attribution">Datos de JustWatch</p>
    </section>
  `;
}

function renderCastRow(data, isTv) {
  const rawCast = isTv
    ? (data.aggregate_credits?.cast ?? data.credits?.cast ?? [])
    : (data.credits?.cast ?? []);
  const cast = rawCast.filter((p) => p?.name).slice(0, 12);
  if (!cast.length) return '';

  const itemsHtml = cast.map((person) => {
    const name = escapeHtml(person.name);
    const rawCharacter = isTv
      ? (person.roles || []).map((r) => r.character).filter(Boolean).slice(0, 2).join(' / ') || person.character || ''
      : (person.character || '');
    const character = escapeHtml(rawCharacter);
    const personId = Number.isFinite(Number(person.id)) ? Number(person.id) : '';

    return /* html */ `
      <li class="cast-card" data-person-id="${personId}">
        <div class="cast-card__media">
          ${renderImage(person.profile_path, {
            size: 'w185',
            alt: name,
            className: 'cast-card__img',
            icon: 'person',
            lazy: true,
          })}
        </div>
        <div class="cast-card__info">
          <span class="cast-card__name">${name}</span>
          ${character ? `<span class="cast-card__role">${character}</span>` : ''}
        </div>
      </li>
    `;
  }).join('');

  return renderHorizontalRow({
    id: 'cast',
    title: 'Reparto principal',
    itemsHtml,
    className: 'cast-section',
  });
}

function renderRecommendationsRow(data, mediaType) {
  const recs = (data.recommendations?.results || []).filter((item) => item?.id).slice(0, 12);
  if (!recs.length) return '';

  const itemsHtml = recs.map((item) => {
    const recTitle = escapeHtml(item.title ?? item.name ?? 'Sin título');
    const recType = item.media_type === 'tv' || item.media_type === 'movie' ? item.media_type : mediaType;
    const recYear = formatYear(item.release_date ?? item.first_air_date);

    return /* html */ `
      <li class="rec-item">
        <button
          class="rec-card"
          type="button"
          data-rec-id="${Number(item.id)}"
          data-rec-type="${escapeHtml(recType)}"
          aria-label="Ver detalles de ${recTitle}"
        >
          <div class="rec-card__media">
            ${renderImage(item.poster_path, {
              size: 'w342',
              alt: `Póster de ${recTitle}`,
              className: 'rec-card__img',
              icon: 'media',
              lazy: true,
            })}
          </div>
          <span class="rec-card__title">${recTitle}</span>
          ${recYear ? `<span class="rec-card__year">${escapeHtml(recYear)}</span>` : ''}
        </button>
      </li>
    `;
  }).join('');

  return renderHorizontalRow({
    id: 'recommendations',
    title: 'Recomendaciones',
    itemsHtml,
    className: 'recommendations-section',
  });
}

/**
 * Construye el HTML de la vista de película o serie a partir de la respuesta de TMDB.
 */
export function renderMediaView(data, mediaType = 'movie') {
  const isTv = mediaType === 'tv';
  const rawTitle = data.title ?? data.name ?? 'Sin título';
  const rawOriginalTitle = data.original_title ?? data.original_name ?? '';
  const title = escapeHtml(rawTitle);
  const showOriginalTitle = Boolean(rawOriginalTitle && rawOriginalTitle.trim() !== rawTitle.trim());

  const releaseDate = data.release_date ?? data.first_air_date;
  const year = formatYear(releaseDate);
  const formattedDate = releaseDate ? formatDate(releaseDate) : null;

  const certification = getCertification(data, mediaType);
  const runtimeMinutes = isTv
    ? (data.episode_run_time?.[0] ?? data.last_episode_to_air?.runtime)
    : data.runtime;
  const runtimeText = formatRuntime(runtimeMinutes);
  const genres = (data.genres || []).filter((g) => g?.name);

  const tagline = data.tagline?.trim() ? escapeHtml(data.tagline.trim()) : '';
  const overview = data.overview?.trim() ? escapeHtml(data.overview.trim()) : '';
  const trailer = pickTrailer(data.videos?.results);

  const backdropUrl = img(data.backdrop_path, 'w1280');
  const statusText = translateStatus(data.status);
  const originalLanguage = formatLanguage(data.original_language);
  const budget = !isTv ? formatMoney(data.budget) : null;
  const revenue = !isTv ? formatMoney(data.revenue) : null;
  const companies = (data.production_companies || []).map((c) => c?.name).filter(Boolean);
  const providers = getProvidersMx(data);

  const facts = [
    showOriginalTitle ? { label: 'Título original', value: escapeHtml(rawOriginalTitle) } : null,
    formattedDate ? { label: isTv ? 'Primera emisión' : 'Estreno', value: escapeHtml(formattedDate) } : null,
    statusText ? { label: 'Estado', value: escapeHtml(statusText) } : null,
    originalLanguage ? { label: 'Idioma original', value: escapeHtml(originalLanguage) } : null,
    isTv && data.number_of_seasons ? { label: 'Temporadas', value: String(data.number_of_seasons) } : null,
    isTv && data.number_of_episodes ? { label: 'Episodios', value: String(data.number_of_episodes) } : null,
    budget ? { label: 'Presupuesto', value: escapeHtml(budget) } : null,
    revenue ? { label: 'Recaudación', value: escapeHtml(revenue) } : null,
    companies.length ? { label: 'Productoras', value: companies.map(escapeHtml).join(', ') } : null,
  ].filter(Boolean);

  const crewHtml = renderCrewSection(data, isTv);
  const providersHtml = renderProvidersSection(providers);
  const hasSidebar = facts.length > 0 || Boolean(providersHtml);
  const hasMain = Boolean(overview) || Boolean(crewHtml);
  const castHtml = renderCastRow(data, isTv);
  const recsHtml = renderRecommendationsRow(data, mediaType);

  return {
    titleText: rawTitle,
    trailerKey: trailer?.key ?? null,
    trailerTitle: trailer?.name ? `${rawTitle} — ${trailer.name}` : `Tráiler de ${rawTitle}`,
    html: /* html */ `
      <article class="media-view">
        <header class="hero">
          <div class="hero-backdrop${backdropUrl ? '' : ' hero-backdrop--empty'}">
            ${backdropUrl
              ? `<img class="hero-backdrop__img" src="${escapeHtml(backdropUrl)}" alt="" decoding="async" />`
              : ''}
            <div class="hero-backdrop__scrim" aria-hidden="true"></div>
          </div>

          <div class="hero-inner">
            <div class="hero-grid">
              <div class="poster-frame">
                ${renderImage(data.poster_path, {
                  size: 'w500',
                  alt: `Póster de ${title}`,
                  className: 'poster-img',
                  icon: 'media',
                  lazy: false,
                })}
              </div>

              <div class="hero-text">
                <div class="hero-heading">
                  <h2 id="details-title" class="media-title">
                    ${title}${year ? ` <span class="media-year">(${escapeHtml(year)})</span>` : ''}
                  </h2>
                </div>

                <div class="hero-extra">
                  ${(certification || runtimeText || genres.length) ? /* html */ `
                    <div class="meta-line">
                      ${certification ? `<span class="cert-badge">${escapeHtml(certification)}</span>` : ''}
                      ${runtimeText ? `<span class="meta-runtime">${escapeHtml(runtimeText)}</span>` : ''}
                      ${genres.length ? /* html */ `
                        <ul class="genre-list" aria-label="Géneros">
                          ${genres.map((g) => `<li class="genre-chip">${escapeHtml(g.name)}</li>`).join('')}
                        </ul>
                      ` : ''}
                    </div>
                  ` : ''}

                  <div class="hero-actions">
                    ${renderScoreRing(data.vote_average, data.vote_count)}
                    ${trailer ? /* html */ `
                      <button
                        class="trailer-btn"
                        type="button"
                        data-trailer-key="${escapeHtml(trailer.key)}"
                        data-trailer-title="${escapeHtml(trailer.name || rawTitle)}"
                      >
                        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M8 5.5v13l11-6.5-11-6.5z"/>
                        </svg>
                        <span>Ver tráiler</span>
                      </button>
                    ` : ''}
                  </div>

                  ${tagline ? `<p class="media-tagline">“${tagline}”</p>` : ''}
                </div>
              </div>
            </div>
          </div>
        </header>

        <div class="details-container">
          ${(hasMain || hasSidebar) ? /* html */ `
            <div class="dossier-grid${hasMain && hasSidebar ? '' : ' dossier-grid--single'}">
              ${hasMain ? /* html */ `
                <div class="dossier-main">
                  ${overview ? /* html */ `
                    <section class="details-section" aria-labelledby="overview-heading">
                      <h3 id="overview-heading" class="section-title">Sinopsis</h3>
                      <p class="overview-text">${overview}</p>
                    </section>
                  ` : ''}
                  ${crewHtml}
                </div>
              ` : ''}

              ${hasSidebar ? /* html */ `
                <aside class="dossier-aside" aria-label="Información adicional">
                  ${facts.length ? /* html */ `
                    <section class="aside-block" aria-labelledby="facts-heading">
                      <h3 id="facts-heading" class="aside-title">Ficha técnica</h3>
                      <dl class="facts-list">
                        ${facts.map((f) => /* html */ `
                          <div class="fact-item">
                            <dt>${f.label}</dt>
                            <dd>${f.value}</dd>
                          </div>
                        `).join('')}
                      </dl>
                    </section>
                  ` : ''}
                  ${providersHtml}
                </aside>
              ` : ''}
            </div>
          ` : ''}

          ${castHtml}
          ${recsHtml}
        </div>
      </article>
    `,
  };
}

/**
 * Skeleton con la estructura del layout final mientras cargan los datos.
 */
export function renderMediaSkeleton() {
  const castSkeletons = Array.from({ length: 6 }, () => /* html */ `
    <div class="sk-cast-card">
      <div class="sk-box sk-cast-img"></div>
      <div class="sk-box sk-line sk-line--sm"></div>
      <div class="sk-box sk-line sk-line--xs"></div>
    </div>
  `).join('');

  return /* html */ `
    <div class="skeleton-view" aria-hidden="true">
      <div class="sk-box sk-backdrop"></div>
      <div class="hero-inner">
        <div class="hero-grid">
          <div class="sk-box sk-poster"></div>
          <div class="hero-text">
            <div class="hero-heading">
              <div class="sk-box sk-title"></div>
            </div>
            <div class="hero-extra">
              <div class="sk-chips">
                <span class="sk-box sk-chip"></span>
                <span class="sk-box sk-chip"></span>
                <span class="sk-box sk-chip"></span>
              </div>
              <div class="sk-actions">
                <span class="sk-box sk-ring"></span>
                <span class="sk-box sk-btn"></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="details-container">
        <div class="dossier-grid">
          <div class="dossier-main">
            <div class="sk-box sk-heading"></div>
            <div class="sk-box sk-line"></div>
            <div class="sk-box sk-line"></div>
            <div class="sk-box sk-line sk-line--md"></div>
          </div>
          <div class="dossier-aside sk-aside">
            <div class="sk-box sk-heading"></div>
            <div class="sk-box sk-line sk-line--md"></div>
            <div class="sk-box sk-line sk-line--sm"></div>
            <div class="sk-box sk-line sk-line--md"></div>
          </div>
        </div>
        <div class="sk-cast-row">${castSkeletons}</div>
      </div>
    </div>
  `;
}

export const mediaViewStyles = /* css */ `
  ${uiStyles}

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

  .media-year {
    font-weight: 400;
    color: rgba(232, 221, 255, 0.72);
    font-variant-numeric: tabular-nums;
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

  .meta-runtime {
    color: #d6d4ec;
    font-variant-numeric: tabular-nums;
  }

  .genre-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    list-style: none;
  }

  .genre-chip {
    padding: 0.35rem 1rem;
    border-radius: 999px;
    border: 1px solid rgba(184, 183, 248, 0.22);
    background: rgba(184, 183, 248, 0.1);
    color: var(--primary-light-color);
    font-size: 1.3rem;
    line-height: 1.2;
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2rem;
  }

  .score-block {
    display: inline-flex;
    align-items: center;
    gap: 1.1rem;
  }

  .score-ring {
    position: relative;
    width: 5.2rem;
    height: 5.2rem;
    flex-shrink: 0;
  }

  .score-ring svg {
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }

  .score-ring__track {
    fill: rgba(13, 15, 34, 0.85);
    stroke: rgba(184, 183, 248, 0.18);
    stroke-width: 3.5;
  }

  .score-ring__fill {
    fill: none;
    stroke-width: 3.5;
    stroke-linecap: round;
  }

  .score-ring__value {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: 1.35rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--white);
  }

  .score-meta {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .score-meta__label {
    font-size: 1.35rem;
    font-weight: 600;
    color: var(--white);
  }

  .score-meta__votes {
    font-size: 1.25rem;
    color: #b4b3cc;
    font-variant-numeric: tabular-nums;
  }

  .trailer-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.8rem;
    padding: 1.05rem 2rem;
    border: none;
    border-radius: 999px;
    background: var(--secondary-light-color);
    color: var(--primary-dark-color);
    font: inherit;
    font-size: 1.45rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 150ms ease, transform 150ms ease;
  }

  .trailer-btn svg {
    width: 1.8rem;
    height: 1.8rem;
  }

  .trailer-btn:focus-visible {
    outline: 2px solid var(--primary-light-color);
    outline-offset: 3px;
  }

  @media (hover: hover) {
    .trailer-btn:hover {
      background: var(--tertiary-light-color);
      transform: translateY(-1px);
    }
  }

  .media-tagline {
    font-size: 1.55rem;
    font-style: italic;
    line-height: 1.45;
    color: rgba(232, 221, 255, 0.8);
    max-width: 65ch;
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

  .crew-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(22rem, 1fr));
    gap: 1.6rem 2.8rem;
  }

  .crew-item dt {
    font-size: 1.3rem;
    font-weight: 500;
    color: #a9a8c4;
    margin-bottom: 0.35rem;
  }

  .crew-item dd {
    font-size: 1.55rem;
    font-weight: 500;
    color: var(--white);
    line-height: 1.4;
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

  .providers-block {
    padding-top: 1.8rem;
    border-top: 1px solid rgba(184, 183, 248, 0.12);
  }

  .provider-group {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
  }

  .provider-group__label {
    font-size: 1.28rem;
    color: #a9a8c4;
  }

  .provider-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.9rem;
    list-style: none;
  }

  .provider-item {
    width: 4.2rem;
    height: 4.2rem;
    border-radius: 0.8rem;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: #101226;
  }

  .provider-logo {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .providers-attribution {
    font-size: 1.2rem;
    color: #9e9dba;
  }

  /* Reparto principal (sin clic en Fase 1) */
  .cast-card {
    width: 14.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    cursor: default;
  }

  .cast-card__media {
    width: 100%;
    aspect-ratio: 2 / 3;
    border-radius: 0.8rem;
    overflow: hidden;
    border: 1px solid rgba(184, 183, 248, 0.12);
    background: #101226;
  }

  .cast-card__img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
  }

  .cast-card__info {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .cast-card__name {
    font-size: 1.4rem;
    font-weight: 600;
    color: var(--white);
    line-height: 1.3;
  }

  .cast-card__role {
    font-size: 1.28rem;
    color: #b4b3cc;
    line-height: 1.3;
  }

  /* Recomendaciones */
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
    font-variant-numeric: tabular-nums;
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

  /* Skeleton de carga */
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

  /* Responsive tablet / móvil */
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

    .hero-actions {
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

    .cast-card {
      width: 12rem;
    }

    .rec-item {
      width: 13.2rem;
    }

    .sk-cast-card {
      width: 12rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .sk-box {
      animation: none;
    }
    .trailer-btn,
    .rec-card__media {
      transition: none;
    }
  }
`;
