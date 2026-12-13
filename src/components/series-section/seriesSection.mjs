import { MediaCarousel } from '../media-carousel/mediaCarousel.mjs';

export class SeriesSection extends MediaCarousel {
  static config = {
    heading: 'Top 20 Series en Tendencias',
    mediaType: 'tv',
    morePath: 'series/',
    genresPath: '/genre/tv/list',
    listPath: '/trending/tv/day',
    errorText: 'No se pudieron cargar las series en tendencia.',
  };
}
