// createMovieDetailsWindow.mjs
// Se mantiene en un módulo independiente para evitar la dependencia circular
// entre main.mjs y los componentes que lo importaban.

export function createMovieDetailsWindow(movieId, mediaType = 'movie') {
  const body = document.body;
  body.style.position = 'fixed';
  body.style.top = '0';
  body.style.left = '0';
  body.style.bottom = '0';
  body.style.right = '0';

  const movieDetailsWindow = document.createElement('movie-details-window');
  movieDetailsWindow.setAttribute('movie-id', movieId);
  movieDetailsWindow.setAttribute('media-type', mediaType);
  body.prepend(movieDetailsWindow);
}
