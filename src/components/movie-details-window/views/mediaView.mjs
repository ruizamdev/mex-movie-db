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
  renderFactsBlock,
  renderHorizontalRow,
  renderImage,
  renderMediaCard,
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
  const cast = rawCast.filter((p) => p?.name && Number.isFinite(Number(p.id))).slice(0, 12);
  if (!cast.length) return '';

  const itemsHtml = cast.map((person) => {
    const rawName = person.name;
    const name = escapeHtml(rawName);
    const rawCharacter = isTv
      ? (person.roles || []).map((r) => r.character).filter(Boolean).slice(0, 2).join(' / ') || person.character || ''
      : (person.character || '');
    const character = escapeHtml(rawCharacter);
    const personId = Number(person.id);

    return /* html */ `
      <li class="cast-item">
        <button
          class="cast-card"
          type="button"
          data-person-id="${personId}"
          aria-label="Ver detalles de ${name}"
        >
          <div class="cast-card__media">
            ${renderImage(person.profile_path, {
              size: 'w185',
              alt: rawName,
              className: 'cast-card__img',
              icon: 'person',
              lazy: true,
            })}
          </div>
          <div class="cast-card__info">
            <span class="cast-card__name">${name}</span>
            ${character ? `<span class="cast-card__role">${character}</span>` : ''}
          </div>
        </button>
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
    const recType = item.media_type === 'tv' || item.media_type === 'movie' ? item.media_type : mediaType;
    return renderMediaCard({
      id: item.id,
      mediaType: recType,
      title: item.title ?? item.name ?? 'Sin título',
      posterPath: item.poster_path,
      subtitle: formatYear(item.release_date ?? item.first_air_date),
    });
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
    showOriginalTitle ? { label: 'Título original', value: rawOriginalTitle } : null,
    formattedDate ? { label: isTv ? 'Primera emisión' : 'Estreno', value: formattedDate } : null,
    statusText ? { label: 'Estado', value: statusText } : null,
    originalLanguage ? { label: 'Idioma original', value: originalLanguage } : null,
    isTv && data.number_of_seasons ? { label: 'Temporadas', value: String(data.number_of_seasons) } : null,
    isTv && data.number_of_episodes ? { label: 'Episodios', value: String(data.number_of_episodes) } : null,
    budget ? { label: 'Presupuesto', value: budget } : null,
    revenue ? { label: 'Recaudación', value: revenue } : null,
    companies.length ? { label: 'Productoras', value: companies.join(', ') } : null,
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
                  alt: `Póster de ${rawTitle}`,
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
                  ${renderFactsBlock({ title: 'Ficha técnica', headingId: 'facts-heading', facts })}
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
  .media-year {
    font-weight: 400;
    color: rgba(232, 221, 255, 0.72);
    font-variant-numeric: tabular-nums;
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

  /* Reparto principal clicable */
  .cast-item {
    width: 14.5rem;
  }

  .cast-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.85rem;
    width: 100%;
    padding: 0;
    border: none;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .cast-card__media {
    width: 100%;
    aspect-ratio: 2 / 3;
    border-radius: 0.8rem;
    overflow: hidden;
    border: 1px solid rgba(184, 183, 248, 0.12);
    background: #101226;
    transition: border-color 160ms ease, transform 160ms ease;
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
    transition: color 160ms ease;
  }

  .cast-card__role {
    font-size: 1.28rem;
    color: #b4b3cc;
    line-height: 1.3;
  }

  .cast-card:focus-visible {
    outline: 2px solid var(--secondary-light-color);
    outline-offset: 4px;
    border-radius: 0.8rem;
  }

  @media (hover: hover) {
    .cast-card:hover .cast-card__media {
      border-color: var(--secondary-light-color);
      transform: translateY(-2px);
    }
    .cast-card:hover .cast-card__name {
      color: var(--secondary-light-color);
    }
  }

  @media (max-width: 768px) {
    .hero-actions {
      gap: 1.4rem;
    }

    .cast-item {
      width: 12rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .trailer-btn,
    .cast-card__media,
    .cast-card__name {
      transition: none;
    }
  }
`;
