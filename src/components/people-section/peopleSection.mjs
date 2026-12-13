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
    morePath: 'personas/',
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
        class="media-card"
        type="button"
        aria-label="Ver detalles de ${name}"
      >
        <div class="media-card__media">
          ${renderImage(item.profile_path, {
            size: 'w342',
            alt: rawName,
            className: 'media-card__img',
            icon: 'person',
            lazy: true,
          })}
        </div>
        <div class="media-card__body">
          <span class="media-card__title">${name}</span>
          ${department ? `<span class="media-card__meta">${department}</span>` : ''}
          ${knownForText ? `<span class="media-card__extra">Conocido por: ${knownForText}</span>` : ''}
        </div>
      </button>
    `;

    card.querySelector('.media-card')
      .addEventListener('click', () => openDetails(item.id, this.config.mediaType));

    return card;
  }

  static extraStyles = /* css */ `
    /* Encuadrar retratos hacia la parte superior para no cortar rostros */
    .media-card__img {
      object-position: center 20%;
    }
  `;
}
