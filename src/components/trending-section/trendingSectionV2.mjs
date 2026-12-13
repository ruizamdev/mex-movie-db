import { MediaCarousel } from '../media-carousel/mediaCarousel.mjs';

export class TrendingSection extends MediaCarousel {
  static config = {
    heading: 'Top 20 Películas en Tendencias',
    mediaType: 'movie',
    morePath: 'peliculas/',
    genresPath: '/genre/movie/list',
    listPath: '/trending/movie/day',
    errorText: 'No se pudieron cargar las películas en tendencia.',
  };
}
