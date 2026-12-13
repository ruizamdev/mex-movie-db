// personView.mjs
// Plantilla HTML, estilos e interacciones para la vista de detalle de persona.

import { escapeHtml } from '../../../constants.mjs';
import {
  formatDate,
  formatYear,
  img,
  renderFactsBlock,
  renderHorizontalRow,
  renderImage,
  renderMediaCard,
  translateDepartment,
} from '../ui.mjs';

const EXCLUDED_GENRE_IDS = new Set([10767, 10763]); // Talk shows y noticias
const DOCUMENTARY_GENRE_ID = 99;
// Detecta créditos como sí mismo/a (inglés y español) o material de archivo sin personaje ficticio.
const SELF_ROLE_RE = /(?:^|[\s(/,;:])(?:self|himself|herself|themselves|[eé]l\s+mismo|ella\s+misma|s[ií]\s+mism[oa]|ellos\s+mismos)(?:$|[\s),/;:]|\s[-–—])|^\(?\s*(?:archive footage|material de archivo)\s*\)?(?:\s*\([^)]*\))?$/i;
const FILMOGRAPHY_PREVIEW_LIMIT = 15;
const numberFormatter = new Intl.NumberFormat('es-MX');

const EXTERNAL_PLATFORMS = [
  {
    key: 'imdb_id',
    label: 'IMDb',
    validate: (id) => /^nm\d{1,12}$/.test(id),
    buildUrl: (id) => `https://www.imdb.com/name/${encodeURIComponent(id)}`,
    icon: /* html */ `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5" stroke="currentColor" stroke-width="1.6"/><path d="M6.5 9.5v5M9.5 14.5v-5l1.75 2.75L13 9.5v5M16 9.5h1.5a1.5 1.5 0 0 1 0 3H16v-3Zm0 3h1.75a1.25 1.25 0 0 1 0 2H16v-2Z" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  {
    key: 'instagram_id',
    label: 'Instagram',
    validate: (id) => /^@?[A-Za-z0-9._]{1,60}$/.test(id),
    buildUrl: (id) => `https://www.instagram.com/${encodeURIComponent(id.replace(/^@/, ''))}`,
    icon: /* html */ `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.6"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor"/></svg>`,
  },
  {
    key: 'twitter_id',
    label: 'X',
    validate: (id) => /^@?[A-Za-z0-9_]{1,60}$/.test(id),
    buildUrl: (id) => `https://x.com/${encodeURIComponent(id.replace(/^@/, ''))}`,
    icon: /* html */ `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 4.5 19.5 19.5M19.5 4.5 4.5 19.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>`,
  },
  {
    key: 'facebook_id',
    label: 'Facebook',
    validate: (id) => /^[A-Za-z0-9.]{1,100}$/.test(id),
    buildUrl: (id) => `https://www.facebook.com/${encodeURIComponent(id)}`,
    icon: /* html */ `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 8H17V4.5h-2.5A4.5 4.5 0 0 0 10 9v2.5H7.5V15H10v5h3.5v-5H16l.75-3.5H13.5V9a1 1 0 0 1 1-1Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  },
  {
    key: 'tiktok_id',
    label: 'TikTok',
    validate: (id) => /^@?[A-Za-z0-9._]{1,60}$/.test(id),
    buildUrl: (id) => `https://www.tiktok.com/@${encodeURIComponent(id.replace(/^@/, ''))}`,
    icon: /* html */ `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 4.5v9.75a3.75 3.75 0 1 1-3-3.67M14.5 4.5a4.5 4.5 0 0 0 4.5 4.25" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
];

function parseIsoDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

function calculateAge(birthday, deathday) {
  const birth = parseIsoDate(birthday);
  if (!birth) return null;

  let end;
  if (deathday) {
    end = parseIsoDate(deathday);
    if (!end) return null;
  } else {
    const now = new Date();
    end = {
      year: now.getUTCFullYear(),
      month: now.getUTCMonth() + 1,
      day: now.getUTCDate(),
    };
  }

  let age = end.year - birth.year;
  if (end.month < birth.month || (end.month === birth.month && end.day < birth.day)) {
    age -= 1;
  }
  return age >= 0 && age <= 130 ? age : null;
}

function isMediaCredit(item) {
  return Boolean(item?.id && (item.media_type === 'movie' || item.media_type === 'tv'));
}

function isTalkOrNews(item) {
  return (item.genre_ids || []).some((gid) => EXCLUDED_GENRE_IDS.has(gid));
}

function isSelfAppearance(item) {
  if (isTalkOrNews(item)) return true;
  const character = (item.character || '').trim();
  // Documental sin personaje: casi siempre es una aparición como sí mismo/a.
  if (!character && (item.genre_ids || []).includes(DOCUMENTARY_GENRE_ID)) return true;
  return Boolean(character && SELF_ROLE_RE.test(character));
}

function pickHeroBackdrop(credits) {
  const all = [...(credits?.cast || []), ...(credits?.crew || [])].filter(
    (item) => isMediaCredit(item) && typeof item.backdrop_path === 'string' && item.backdrop_path.trim()
  );
  if (!all.length) return null;

  const filtered = all.filter((item) => !isTalkOrNews(item));
  const pool = filtered.length ? filtered : all;

  pool.sort(
    (a, b) => (b.vote_count ?? 0) - (a.vote_count ?? 0) || (b.popularity ?? 0) - (a.popularity ?? 0)
  );
  return img(pool[0].backdrop_path, 'w1280');
}

function getKnownForCredits(credits, knownForDept) {
  const cast = (credits?.cast || []).filter(isMediaCredit);
  const crew = (credits?.crew || []).filter(isMediaCredit);

  let pool;
  if (!knownForDept || knownForDept === 'Acting') {
    pool = cast.length ? cast : crew;
  } else {
    const deptCrew = crew.filter((c) => c.department === knownForDept);
    pool = deptCrew.length ? deptCrew : (crew.length ? crew : cast);
  }

  const withoutTalkNews = pool.filter((item) => !isTalkOrNews(item));
  const basePool = withoutTalkNews.length ? withoutTalkNews : pool;

  const withoutSelf = basePool.filter((item) => !SELF_ROLE_RE.test(item.character || ''));
  const finalPool = withoutSelf.length ? withoutSelf : basePool;

  const byWork = new Map();
  for (const item of finalPool) {
    const key = `${item.media_type}:${item.id}`;
    const existing = byWork.get(key);
    const role = (item.character || item.job || '').trim();
    if (!existing) {
      byWork.set(key, {
        ...item,
        _roles: role ? [role] : [],
      });
    } else {
      if (role && !existing._roles.includes(role)) {
        existing._roles.push(role);
      }
      if ((item.vote_count ?? 0) > (existing.vote_count ?? 0)) {
        existing.vote_count = item.vote_count;
        existing.popularity = item.popularity;
      }
    }
  }

  return [...byWork.values()]
    .sort(
      (a, b) => (b.vote_count ?? 0) - (a.vote_count ?? 0) || (b.popularity ?? 0) - (a.popularity ?? 0)
    )
    .slice(0, 12);
}

function getTotalUniqueCredits(credits) {
  const keys = new Set();
  for (const item of [...(credits?.cast || []), ...(credits?.crew || [])]) {
    if (isMediaCredit(item)) {
      keys.add(`${item.media_type}:${item.id}`);
    }
  }
  return keys.size;
}

function getExternalLinks(externalIds, rawName) {
  if (!externalIds) return [];
  const links = [];

  for (const platform of EXTERNAL_PLATFORMS) {
    const rawVal = typeof externalIds[platform.key] === 'string' ? externalIds[platform.key].trim() : '';
    if (!rawVal || !platform.validate(rawVal)) continue;

    links.push({
      label: platform.label,
      url: platform.buildUrl(rawVal),
      icon: platform.icon,
      ariaLabel: `${platform.label} de ${rawName} (se abre en una pestaña nueva)`,
    });
  }

  return links;
}

function sortAndGroupEntries(workMap) {
  const entries = [...workMap.values()].sort((a, b) => {
    const aUndated = !a.year;
    const bUndated = !b.year;
    if (aUndated !== bUndated) return aUndated ? -1 : 1;
    if (!aUndated && a.date !== b.date) return b.date.localeCompare(a.date);
    return a.title.localeCompare(b.title, 'es-MX');
  });

  const groups = [];
  for (const entry of entries) {
    const yearLabel = entry.year || 'Próximamente / Sin fecha';
    const lastGroup = groups.at(-1);
    if (!lastGroup || lastGroup.yearLabel !== yearLabel) {
      groups.push({ yearLabel, entries: [entry] });
    } else {
      lastGroup.entries.push(entry);
    }
  }

  return { count: entries.length, groups };
}

function buildFilmographyDepartments(credits, knownForDept) {
  const actingRealMap = new Map();
  const actingSelfMap = new Map();
  const crewMaps = new Map();

  const addToWorkMap = (workMap, item, roleText) => {
    const key = `${item.media_type}:${item.id}`;
    const date = item.release_date ?? item.first_air_date ?? '';
    const title = item.title ?? item.name ?? 'Sin título';
    const cleanRole = roleText?.trim() || '';

    let entry = workMap.get(key);
    if (!entry) {
      entry = {
        id: Number(item.id),
        mediaType: item.media_type,
        title,
        date,
        year: formatYear(date),
        roles: [],
      };
      workMap.set(key, entry);
    } else if (!entry.date && date) {
      entry.date = date;
      entry.year = formatYear(date);
    }

    if (cleanRole && !entry.roles.includes(cleanRole)) {
      entry.roles.push(cleanRole);
    }
  };

  for (const item of credits?.cast || []) {
    if (!isMediaCredit(item)) continue;
    const targetMap = isSelfAppearance(item) ? actingSelfMap : actingRealMap;
    addToWorkMap(targetMap, item, item.character);
  }

  for (const item of credits?.crew || []) {
    if (!isMediaCredit(item)) continue;
    const deptKey = item.department || 'Crew';
    if (!crewMaps.has(deptKey)) crewMaps.set(deptKey, new Map());
    addToWorkMap(crewMaps.get(deptKey), item, item.job);
  }

  const departments = [];

  if (actingRealMap.size > 0 || actingSelfMap.size > 0) {
    const real = sortAndGroupEntries(actingRealMap);
    const self = sortAndGroupEntries(actingSelfMap);
    const onlySelf = real.count === 0 && self.count > 0;

    departments.push({
      key: 'Acting',
      label: translateDepartment('Acting'),
      count: onlySelf ? self.count : real.count,
      secondaryCount: !onlySelf && self.count > 0 ? self.count : 0,
      realCount: real.count,
      groups: onlySelf ? self.groups : real.groups,
      selfCount: !onlySelf ? self.count : 0,
      selfGroups: !onlySelf ? self.groups : [],
    });
  }

  for (const [dept, workMap] of crewMaps.entries()) {
    const { count, groups } = sortAndGroupEntries(workMap);
    departments.push({
      key: dept,
      label: translateDepartment(dept),
      count,
      secondaryCount: 0,
      realCount: count,
      groups,
      selfCount: 0,
      selfGroups: [],
    });
  }

  // Si Actuación queda sin papeles reales y no es el departamento principal, pasa al final.
  const isTrailingSelfActing = (dept) =>
    dept.key === 'Acting' && dept.realCount === 0 && knownForDept !== 'Acting';

  departments.sort((a, b) => {
    const aTrailing = isTrailingSelfActing(a);
    const bTrailing = isTrailingSelfActing(b);
    if (aTrailing !== bTrailing) return aTrailing ? 1 : -1;

    if (knownForDept) {
      if (a.key === knownForDept && b.key !== knownForDept) return -1;
      if (b.key === knownForDept && a.key !== knownForDept) return 1;
    }

    return b.count - a.count || a.label.localeCompare(b.label, 'es-MX');
  });

  return departments;
}

function renderBiographySection(data, bioFallback) {
  const esBio = data.biography?.trim() || '';
  const enBio = !esBio ? (bioFallback?.trim() || '') : '';
  const rawBio = esBio || enBio;
  if (!rawBio) return '';

  const paragraphs = rawBio
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replaceAll('\n', '<br />')}</p>`)
    .join('');

  const isLong = rawBio.length > 420 || rawBio.split('\n').length > 6;

  return /* html */ `
    <section class="details-section" aria-labelledby="bio-heading">
      <h3 id="bio-heading" class="section-title">Biografía</h3>
      ${enBio ? '<p class="bio-lang-note">Biografía disponible solo en inglés</p>' : ''}
      <div id="person-bio-text" class="bio-text${isLong ? ' bio-text--clamped' : ''}">
        ${paragraphs}
      </div>
      ${isLong ? /* html */ `
        <button
          class="bio-toggle-btn"
          type="button"
          aria-expanded="false"
          aria-controls="person-bio-text"
        >
          Leer más
        </button>
      ` : ''}
    </section>
  `;
}

function renderExternalLinksBlock(links) {
  if (!links.length) return '';

  return /* html */ `
    <section class="aside-block external-links-block" aria-labelledby="links-heading">
      <h3 id="links-heading" class="aside-title">Enlaces externos</h3>
      <ul class="external-links-list">
        ${links.map((link) => /* html */ `
          <li>
            <a
              class="external-link"
              href="${escapeHtml(link.url)}"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="${escapeHtml(link.ariaLabel)}"
            >
              ${link.icon}
              <span>${escapeHtml(link.label)}</span>
            </a>
          </li>
        `).join('')}
      </ul>
    </section>
  `;
}

function renderKnownForSection(credits, knownForDept) {
  const items = getKnownForCredits(credits, knownForDept);
  if (!items.length) return '';

  const itemsHtml = items
    .map((item) =>
      renderMediaCard({
        id: item.id,
        mediaType: item.media_type,
        title: item.title ?? item.name ?? 'Sin título',
        posterPath: item.poster_path,
        subtitle: item._roles.slice(0, 2).join(' / '),
      })
    )
    .join('');

  return renderHorizontalRow({
    id: 'known-for',
    title: 'Conocido por',
    itemsHtml,
    className: 'known-for-section',
  });
}

function renderFilmographyGroups(
  groups,
  { isActing = false, previewLimit = Infinity, headingTag = 'h4' } = {}
) {
  let rowIndex = 0;

  const groupsHtml = groups
    .map((group) => {
      const groupHidden = rowIndex >= previewLimit;
      const rowsHtml = group.entries
        .map((entry, entryIdx) => {
          const isExtraRow = rowIndex >= previewLimit && !groupHidden;
          rowIndex += 1;

          const rolesText = entry.roles.join(', ');
          let roleHtml = '';
          if (rolesText) {
            const needsPrefix = isActing && !rolesText.startsWith('(');
            roleHtml = needsPrefix
              ? `<span class="filmo-role"><span class="filmo-role__prefix">como</span> ${escapeHtml(rolesText)}</span>`
              : `<span class="filmo-role">${escapeHtml(rolesText)}</span>`;
          }

          const typeLabel = entry.mediaType === 'tv' ? 'Serie' : 'Película';

          return /* html */ `
            <li class="filmo-row"${isExtraRow ? ' data-filmo-extra hidden' : ''}>
              ${entryIdx === 0
                ? `<span class="filmo-year" title="${escapeHtml(group.yearLabel)}">${escapeHtml(entry.year || '—')}</span>`
                : '<span class="filmo-year" aria-hidden="true"></span>'}
              <div class="filmo-main">
                <button
                  class="filmo-title-btn"
                  type="button"
                  data-rec-id="${entry.id}"
                  data-rec-type="${escapeHtml(entry.mediaType)}"
                >
                  ${escapeHtml(entry.title)}
                </button>
                ${roleHtml}
              </div>
              <span class="filmo-type">${typeLabel}</span>
            </li>
          `;
        })
        .join('');

      return /* html */ `
        <div class="filmo-year-group"${groupHidden ? ' data-filmo-extra hidden' : ''}>
          <${headingTag} class="filmo-year-heading">${escapeHtml(group.yearLabel)}</${headingTag}>
          <ul class="filmo-list">
            ${rowsHtml}
          </ul>
        </div>
      `;
    })
    .join('');

  return /* html */ `
    <div class="filmo-groups">
      ${groupsHtml}
    </div>
  `;
}

function renderFilmographySection(credits, knownForDept) {
  const departments = buildFilmographyDepartments(credits, knownForDept);
  if (!departments.length) return '';

  const tabsHtml = departments
    .map((dept, idx) => {
      const hasSecondary = dept.secondaryCount > 0;
      const tabAriaLabel = hasSecondary
        ? `${dept.label}: ${dept.count} papeles y ${dept.secondaryCount} apariciones como sí mismo/a`
        : `${dept.label}: ${dept.count}`;

      return /* html */ `
        <button
          class="filmo-filter-btn"
          type="button"
          data-dept="${escapeHtml(dept.key)}"
          aria-pressed="${idx === 0 ? 'true' : 'false'}"
          aria-label="${escapeHtml(tabAriaLabel)}"
          ${hasSecondary ? `title="${escapeHtml(`${dept.count} papeles y ${dept.secondaryCount} apariciones como sí mismo/a`)}"` : ''}
        >
          <span>${escapeHtml(dept.label)}</span>
          <span class="filmo-filter-count">${dept.count}</span>
          ${hasSecondary ? `<span class="filmo-filter-subcount">+${dept.secondaryCount}</span>` : ''}
        </button>
      `;
    })
    .join('');

  const panelsHtml = departments
    .map((dept, idx) => {
      const isActing = dept.key === 'Acting';
      const mainGroupsHtml = renderFilmographyGroups(dept.groups, {
        isActing,
        previewLimit: FILMOGRAPHY_PREVIEW_LIMIT,
        headingTag: 'h4',
      });

      const selfBlockHtml = dept.selfCount > 0
        ? /* html */ `
          <div class="filmo-self-block">
            <h4 class="filmo-self-heading">
              <button
                class="filmo-self-toggle"
                type="button"
                aria-expanded="false"
                aria-controls="filmo-self-panel"
              >
                <span class="filmo-self-toggle__label">Apariciones como sí mismo/a (${dept.selfCount})</span>
                <svg class="filmo-self-toggle__chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M6 9.5 12 15.5 18 9.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </h4>
            <div id="filmo-self-panel" class="filmo-self-content" hidden>
              ${renderFilmographyGroups(dept.selfGroups, {
                isActing: true,
                previewLimit: Infinity,
                headingTag: 'h5',
              })}
            </div>
          </div>
        `
        : '';

      return /* html */ `
        <div class="filmo-panel" data-dept-panel="${escapeHtml(dept.key)}"${idx === 0 ? '' : ' hidden'}>
          ${mainGroupsHtml}
          ${dept.count > FILMOGRAPHY_PREVIEW_LIMIT ? /* html */ `
            <button
              class="filmo-more-btn"
              type="button"
              aria-expanded="false"
            >
              Ver toda la filmografía (${dept.count})
            </button>
          ` : ''}
          ${selfBlockHtml}
        </div>
      `;
    })
    .join('');

  return /* html */ `
    <section class="details-section filmo-section" aria-labelledby="filmography-heading">
      <div class="filmo-header">
        <h3 id="filmography-heading" class="section-title">Filmografía</h3>
        <div class="filmo-filters" role="group" aria-label="Filtrar filmografía por departamento">
          ${tabsHtml}
        </div>
      </div>
      ${panelsHtml}
    </section>
  `;
}

/**
 * Construye el HTML de la vista de persona a partir de la respuesta de TMDB.
 */
export function renderPersonView(data, bioFallback = null) {
  const rawName = data.name ?? 'Sin nombre';
  const name = escapeHtml(rawName);
  const deptLabel = translateDepartment(data.known_for_department);
  const age = calculateAge(data.birthday, data.deathday);
  const ageLabel = age !== null
    ? (data.deathday ? `${age} años al morir` : `${age} años`)
    : '';
  const birthplace = data.place_of_birth?.trim() || '';

  const backdropUrl = pickHeroBackdrop(data.combined_credits);
  const bioHtml = renderBiographySection(data, bioFallback);

  const formattedBirth = data.birthday ? formatDate(data.birthday) : '';
  const birthValue = formattedBirth && formattedBirth !== '—'
    ? (age !== null && !data.deathday ? `${formattedBirth} (${age} años)` : formattedBirth)
    : '';

  const formattedDeath = data.deathday ? formatDate(data.deathday) : '';
  const deathValue = formattedDeath && formattedDeath !== '—'
    ? (age !== null ? `${formattedDeath} (${age} años al morir)` : formattedDeath)
    : '';

  const aliases = (data.also_known_as || [])
    .map((alias) => (typeof alias === 'string' ? alias.trim() : ''))
    .filter(Boolean)
    .slice(0, 3);

  const totalCredits = getTotalUniqueCredits(data.combined_credits);

  const facts = [
    deptLabel ? { label: 'Conocido por', value: deptLabel } : null,
    birthValue ? { label: 'Nacimiento', value: birthValue } : null,
    deathValue ? { label: 'Fallecimiento', value: deathValue } : null,
    birthplace ? { label: 'Lugar de nacimiento', value: birthplace } : null,
    aliases.length ? { label: 'También conocido como', value: aliases.join(', ') } : null,
    totalCredits > 0 ? { label: 'Créditos totales', value: numberFormatter.format(totalCredits) } : null,
  ].filter(Boolean);

  const externalLinksHtml = renderExternalLinksBlock(getExternalLinks(data.external_ids, rawName));
  const knownForHtml = renderKnownForSection(data.combined_credits, data.known_for_department);
  const filmographyHtml = renderFilmographySection(data.combined_credits, data.known_for_department);

  const hasSidebar = facts.length > 0 || Boolean(externalLinksHtml);
  const hasMain = Boolean(bioHtml || knownForHtml);
  const isSplit = hasMain && hasSidebar;
  const hasTwoLeftRows = Boolean(bioHtml && knownForHtml && isSplit);

  return {
    titleText: rawName,
    html: /* html */ `
      <article class="media-view person-view">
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
                ${renderImage(data.profile_path, {
                  size: 'h632',
                  alt: `Foto de ${rawName}`,
                  className: 'poster-img person-portrait',
                  icon: 'person',
                  lazy: false,
                })}
              </div>

              <div class="hero-text">
                <div class="hero-heading">
                  <h2 id="details-title" class="media-title">${name}</h2>
                </div>

                ${(deptLabel || ageLabel || birthplace) ? /* html */ `
                  <div class="hero-extra">
                    <div class="meta-line">
                      ${deptLabel ? `<span class="cert-badge">${escapeHtml(deptLabel)}</span>` : ''}
                      ${ageLabel ? `<span class="person-meta-item">${escapeHtml(ageLabel)}</span>` : ''}
                      ${birthplace ? `<span class="person-meta-item">${escapeHtml(birthplace)}</span>` : ''}
                    </div>
                  </div>
                ` : ''}
              </div>
            </div>
          </div>
        </header>

        <div class="details-container">
          ${(hasMain || hasSidebar) ? /* html */ `
            <div class="dossier-grid person-dossier-grid${isSplit ? ' person-dossier-grid--split' : ' dossier-grid--single'}${hasTwoLeftRows ? ' person-dossier-grid--two-rows' : ''}">
              ${bioHtml ? /* html */ `
                <div class="person-bio-slot">
                  ${bioHtml}
                </div>
              ` : ''}

              ${hasSidebar ? /* html */ `
                <aside class="dossier-aside" aria-label="Datos personales">
                  ${renderFactsBlock({ title: 'Datos personales', headingId: 'personal-facts-heading', facts })}
                  ${externalLinksHtml}
                </aside>
              ` : ''}

              ${knownForHtml ? /* html */ `
                <div class="person-known-slot">
                  ${knownForHtml}
                </div>
              ` : ''}
            </div>
          ` : ''}

          ${filmographyHtml}
        </div>
      </article>
    `,
  };
}

/**
 * Conecta las interacciones de la vista de persona (biografía, filtros y expansión).
 */
export function bindPersonView(root) {
  const bioBtn = root.querySelector('.bio-toggle-btn');
  const bioText = root.querySelector('#person-bio-text');
  if (bioBtn && bioText) {
    bioBtn.addEventListener('click', () => {
      const expanded = bioBtn.getAttribute('aria-expanded') === 'true';
      const next = !expanded;
      bioBtn.setAttribute('aria-expanded', String(next));
      bioBtn.textContent = next ? 'Leer menos' : 'Leer más';
      bioText.classList.toggle('bio-text--clamped', !next);
    });
  }

  const filterBtns = [...root.querySelectorAll('.filmo-filter-btn[data-dept]')];
  const panels = [...root.querySelectorAll('.filmo-panel[data-dept-panel]')];
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetDept = btn.dataset.dept;
      filterBtns.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.dept === targetDept));
      });
      panels.forEach((panel) => {
        panel.hidden = panel.dataset.deptPanel !== targetDept;
      });
    });
  });

  panels.forEach((panel) => {
    const moreBtn = panel.querySelector('.filmo-more-btn');
    if (!moreBtn) return;

    const totalMatch = moreBtn.textContent.match(/\((\d+)\)/);
    const totalCount = totalMatch ? totalMatch[1] : '';

    moreBtn.addEventListener('click', () => {
      const expanded = moreBtn.getAttribute('aria-expanded') === 'true';
      const next = !expanded;
      moreBtn.setAttribute('aria-expanded', String(next));
      moreBtn.textContent = next
        ? 'Mostrar menos'
        : `Ver toda la filmografía${totalCount ? ` (${totalCount})` : ''}`;

      panel.querySelectorAll('[data-filmo-extra]').forEach((el) => {
        el.hidden = !next;
      });
    });
  });

  const selfToggle = root.querySelector('.filmo-self-toggle');
  const selfPanel = root.querySelector('#filmo-self-panel');
  if (selfToggle && selfPanel) {
    selfToggle.addEventListener('click', () => {
      const expanded = selfToggle.getAttribute('aria-expanded') === 'true';
      const next = !expanded;
      selfToggle.setAttribute('aria-expanded', String(next));
      selfPanel.hidden = !next;
    });
  }
}

/**
 * Skeleton con la estructura del layout de persona mientras cargan los datos.
 */
export function renderPersonSkeleton() {
  const knownForSkeletons = Array.from({ length: 6 }, () => /* html */ `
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
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="details-container">
        <div class="dossier-grid person-dossier-grid person-dossier-grid--split person-dossier-grid--two-rows">
          <div class="person-bio-slot">
            <div class="sk-box sk-heading"></div>
            <div class="sk-box sk-line"></div>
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
          <div class="person-known-slot">
            <div class="sk-cast-row">${knownForSkeletons}</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export const personViewStyles = /* css */ `
  .person-portrait {
    object-position: center 20%;
  }

  .person-meta-item {
    color: #d6d4ec;
    font-variant-numeric: tabular-nums;
  }

  /* Rejilla de persona: llena la columna principal con Biografía + Conocido por junto al panel lateral */
  .person-dossier-grid {
    row-gap: 3.2rem;
  }

  .person-bio-slot,
  .person-known-slot {
    min-width: 0;
  }

  @media (min-width: 769px) {
    .person-dossier-grid--split .person-bio-slot {
      grid-column: 1;
      grid-row: 1;
    }

    .person-dossier-grid--split .person-known-slot {
      grid-column: 1;
      grid-row: 1;
    }

    .person-dossier-grid--two-rows .person-known-slot {
      grid-row: 2;
    }

    .person-dossier-grid--split .dossier-aside {
      grid-column: 2;
      grid-row: 1;
      position: sticky;
      top: 2.4rem;
    }

    .person-dossier-grid--two-rows .dossier-aside {
      grid-row: 1 / 3;
    }
  }

  /* Biografía */
  .bio-lang-note {
    margin-bottom: 1rem;
    font-size: 1.3rem;
    color: var(--secondary-light-color);
  }

  .bio-text {
    max-width: 68ch;
    font-size: 1.58rem;
    line-height: 1.65;
    color: #deddf0;
  }

  .bio-text p + p {
    margin-top: 1.2rem;
  }

  .bio-text--clamped {
    display: -webkit-box;
    -webkit-line-clamp: 6;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .bio-toggle-btn {
    margin-top: 1.2rem;
    padding: 0.45rem 1.2rem;
    border: 1px solid rgba(184, 183, 248, 0.28);
    border-radius: 999px;
    background: rgba(23, 25, 52, 0.72);
    color: var(--secondary-light-color);
    font: inherit;
    font-size: 1.35rem;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
  }

  .bio-toggle-btn:focus-visible {
    outline: 2px solid var(--secondary-light-color);
    outline-offset: 2px;
  }

  /* Enlaces externos */
  .external-links-block {
    padding-top: 1.8rem;
    border-top: 1px solid rgba(184, 183, 248, 0.12);
  }

  .external-links-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.8rem;
    list-style: none;
  }

  .external-link {
    display: inline-flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0.55rem 1.1rem;
    border: 1px solid rgba(184, 183, 248, 0.2);
    border-radius: 999px;
    background: rgba(16, 18, 38, 0.85);
    color: var(--white);
    font-size: 1.3rem;
    font-weight: 500;
    text-decoration: none;
    transition: border-color 150ms ease, color 150ms ease, background-color 150ms ease;
  }

  .external-link svg {
    width: 1.55rem;
    height: 1.55rem;
    flex-shrink: 0;
  }

  .external-link:focus-visible {
    outline: 2px solid var(--secondary-light-color);
    outline-offset: 2px;
  }

  /* Filmografía */
  .filmo-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1.4rem 2rem;
    margin-bottom: 2rem;
  }

  .filmo-filters {
    display: flex;
    flex-wrap: wrap;
    gap: 0.8rem;
  }

  .filmo-filter-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.55rem 1.25rem;
    border: 1px solid rgba(184, 183, 248, 0.22);
    border-radius: 999px;
    background: rgba(23, 25, 52, 0.56);
    color: #d0cee6;
    font: inherit;
    font-size: 1.35rem;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
  }

  .filmo-filter-count {
    font-size: 1.2rem;
    opacity: 0.78;
    font-variant-numeric: tabular-nums;
  }

  .filmo-filter-subcount {
    font-size: 1.15rem;
    opacity: 0.58;
    font-variant-numeric: tabular-nums;
  }

  .filmo-filter-btn[aria-pressed="true"] {
    border-color: var(--secondary-light-color);
    background: var(--secondary-light-color);
    color: var(--primary-dark-color);
    font-weight: 600;
  }

  .filmo-filter-btn:focus-visible,
  .filmo-title-btn:focus-visible,
  .filmo-more-btn:focus-visible,
  .filmo-self-toggle:focus-visible {
    outline: 2px solid var(--secondary-light-color);
    outline-offset: 2px;
  }

  .filmo-panel[hidden] {
    display: none;
  }

  /* Una sola lista continua: el año aparece solo en la primera fila de cada grupo. */
  .filmo-groups {
    border: 1px solid rgba(184, 183, 248, 0.14);
    border-radius: 1rem;
    background: rgba(23, 25, 52, 0.36);
    overflow: hidden;
  }

  .filmo-year-group[hidden] {
    display: none;
  }

  .filmo-year-group + .filmo-year-group {
    border-top: 1px solid rgba(184, 183, 248, 0.16);
  }

  /* El encabezado de año queda solo para lectores de pantalla. */
  .filmo-year-heading {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .filmo-list {
    list-style: none;
  }

  .filmo-row[hidden] {
    display: none;
  }

  .filmo-row {
    display: grid;
    grid-template-columns: 5.5rem minmax(0, 1fr) auto;
    align-items: baseline;
    gap: 0.8rem 1.6rem;
    padding: 0.9rem 1.6rem;
  }

  .filmo-year {
    font-size: 1.4rem;
    font-weight: 600;
    color: var(--primary-light-color);
    font-variant-numeric: tabular-nums;
  }

  .filmo-main {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.35rem 0.9rem;
    min-width: 0;
  }

  .filmo-title-btn {
    padding: 0;
    border: none;
    border-radius: 0.3rem;
    background: transparent;
    color: var(--white);
    font: inherit;
    font-size: 1.5rem;
    font-weight: 600;
    text-align: left;
    cursor: pointer;
    transition: color 150ms ease;
  }

  .filmo-role {
    font-size: 1.38rem;
    color: #b4b3cc;
    line-height: 1.4;
  }

  .filmo-role__prefix {
    color: #8f8ea8;
  }

  .filmo-type {
    padding: 0.2rem 0.75rem;
    border: 1px solid rgba(184, 183, 248, 0.2);
    border-radius: 999px;
    font-size: 1.2rem;
    color: #c8c6e2;
    white-space: nowrap;
  }

  .filmo-more-btn {
    margin-top: 1.8rem;
    padding: 0.85rem 1.8rem;
    border: 1px solid rgba(184, 183, 248, 0.28);
    border-radius: 999px;
    background: rgba(23, 25, 52, 0.65);
    color: var(--primary-light-color);
    font: inherit;
    font-size: 1.4rem;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
  }

  /* Bloque colapsable de apariciones como sí mismo/a */
  .filmo-self-block {
    margin-top: 2.2rem;
  }

  .filmo-self-heading {
    font-size: inherit;
    font-weight: inherit;
  }

  .filmo-self-toggle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.2rem;
    width: 100%;
    padding: 1.15rem 1.6rem;
    border: 1px solid rgba(184, 183, 248, 0.16);
    border-radius: 1rem;
    background: rgba(23, 25, 52, 0.28);
    color: #d0cee6;
    font: inherit;
    font-size: 1.45rem;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
  }

  .filmo-self-toggle__label {
    font-variant-numeric: tabular-nums;
  }

  .filmo-self-toggle__chevron {
    width: 1.8rem;
    height: 1.8rem;
    flex-shrink: 0;
    color: var(--primary-light-color);
    transition: transform 180ms ease;
  }

  .filmo-self-toggle[aria-expanded="true"] {
    border-color: rgba(184, 183, 248, 0.28);
    background: rgba(23, 25, 52, 0.48);
    color: var(--white);
  }

  .filmo-self-toggle[aria-expanded="true"] .filmo-self-toggle__chevron {
    transform: rotate(180deg);
  }

  .filmo-self-content[hidden] {
    display: none;
  }

  .filmo-self-content {
    margin-top: 1rem;
  }

  @media (hover: hover) {
    .bio-toggle-btn:hover,
    .filmo-more-btn:hover {
      border-color: var(--secondary-light-color);
      background: rgba(184, 183, 248, 0.16);
      color: var(--white);
    }

    .filmo-self-toggle:hover {
      border-color: rgba(184, 183, 248, 0.34);
      background: rgba(23, 25, 52, 0.45);
      color: var(--white);
    }

    .external-link:hover {
      border-color: var(--secondary-light-color);
      color: var(--secondary-light-color);
      background: rgba(23, 25, 52, 0.9);
    }

    .filmo-filter-btn[aria-pressed="false"]:hover {
      border-color: rgba(184, 183, 248, 0.45);
      color: var(--white);
    }

    .filmo-title-btn:hover {
      color: var(--secondary-light-color);
      text-decoration: underline;
      text-underline-offset: 3px;
    }
  }

  @media (max-width: 768px) {
    .person-dossier-grid {
      row-gap: 2.8rem;
    }

    .filmo-row {
      grid-template-columns: 4.4rem minmax(0, 1fr);
      gap: 0.4rem 1rem;
      padding: 1rem 1.2rem;
    }

    .filmo-type {
      grid-column: 2;
      justify-self: start;
      margin-top: 0.2rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .bio-toggle-btn,
    .external-link,
    .filmo-filter-btn,
    .filmo-title-btn,
    .filmo-more-btn,
    .filmo-self-toggle,
    .filmo-self-toggle__chevron {
      transition: none;
    }
  }
`;
