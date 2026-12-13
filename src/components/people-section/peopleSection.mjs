// peopleSection.mjs
// Carrusel de personas en tendencia para la página de inicio.

import { escapeHtml } from '../../constants.mjs';
import { openDetails } from '../../router.mjs';
import { renderImage, translateDepartment } from '../movie-details-window/ui.mjs';
import { MediaCarousel } from '../media-carousel/mediaCarousel.mjs';

export class PeopleSection extends MediaCarousel {
  static config = {
    heading: 'Personas en Tendencia',
    mediaType: 'person',
    listPath: '/trending/person/week',
    errorText: 'No se pudieron cargar las personas en tendencia.',
    sortByPopularity: false,
  };

  createCard(item) {
    const rawName = item.name ?? 'Sin nombre';
    const name = escapeHtml(rawName);
    const department = escapeHtml(translateDepartment(item.known_for_department));
    const knownForTitles = (item.known_for || [])
      .map((work) => work?.title ?? work?.name)
      .filter(Boolean)
      .slice(0, 3);
    const knownForText = knownForTitles.length ? escapeHtml(knownForTitles.join(', ')) : '';

    const card = document.createElement('li');
    card.className = 'card';
    card.innerHTML = /* html */ `
      <button
        class="person-card"
        type="button"
        aria-label="Ver detalles de ${name}"
      >
        <div class="person-card__media">
          ${renderImage(item.profile_path, {
            size: 'w342',
            alt: rawName,
            className: 'person-card__img',
            icon: 'person',
            lazy: true,
          })}
        </div>
        <div class="person-card__body">
          <span class="person-card__name">${name}</span>
          ${department ? `<span class="person-card__dept">${department}</span>` : ''}
          ${knownForText ? `<span class="person-card__known">Conocido por: ${knownForText}</span>` : ''}
        </div>
      </button>
    `;

    card.querySelector('.person-card')
      .addEventListener('click', () => openDetails(item.id, this.config.mediaType));

    return card;
  }

  static extraStyles = /* css */ `
    .card-list {
      align-items: stretch;
    }

    .person-card {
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

    .person-card:focus-visible {
      outline: 2px solid var(--secondary-light-color);
      outline-offset: 2px;
    }

    .person-card__media {
      width: 100%;
      aspect-ratio: 2 / 3;
      overflow: hidden;
      background: #101226;
      flex-shrink: 0;
    }

    .person-card__img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 20%;
      transition: transform 220ms ease;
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

    .person-card__body {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      flex: 1;
      padding: 1.1rem 1.2rem 1.3rem;
    }

    .person-card__name {
      font-size: clamp(1.35rem, 1.15vw, 1.6rem);
      font-weight: 600;
      line-height: 1.25;
      color: var(--white);
      transition: color 160ms ease;
    }

    .person-card__dept {
      font-size: clamp(1.15rem, 0.95vw, 1.3rem);
      font-weight: 500;
      color: var(--secondary-light-color);
      line-height: 1.25;
    }

    .person-card__known {
      margin-top: 0.15rem;
      font-size: clamp(1.15rem, 0.95vw, 1.28rem);
      line-height: 1.35;
      color: #b4b3cc;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    @media (hover: hover) {
      .person-card:hover {
        border-color: var(--secondary-light-color);
        background: rgba(23, 25, 52, 0.92);
      }

      .person-card:hover .person-card__name {
        color: var(--secondary-light-color);
      }

      .person-card:hover .person-card__img {
        transform: scale(1.03);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .person-card,
      .person-card__img,
      .person-card__name {
        transition: none;
      }

      .person-card:hover .person-card__img {
        transform: none;
      }
    }
  `;
}
