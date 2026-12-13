// router.mjs
// El hash es la fuente de verdad de la ventana de detalles:
//   #movie-<id> / #tv-<id>  → ventana abierta con ese título
//   cualquier otro hash     → ventana cerrada
// Así funcionan los enlaces directos, el botón Atrás del navegador y recargar la página.

const DETAILS_HASH = /^#(movie|tv)-(\d+)$/;

// true si la ventana se abrió desde la app: cerrar = history.back(),
// para no dejar entradas extra en el historial.
let openedFromApp = false;
let returnFocus = null;

function deepActiveElement() {
  let el = document.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  return el;
}

export function openDetails(id, mediaType = 'movie') {
  returnFocus = deepActiveElement();
  openedFromApp = true;
  location.hash = `#${mediaType}-${id}`;
}

export function closeDetails() {
  if (openedFromApp) {
    openedFromApp = false;
    history.back();
  } else {
    // Llegó por enlace directo: no hay a dónde regresar dentro de la app.
    history.replaceState(null, '', location.pathname + location.search);
    route();
  }
}

function route() {
  const match = location.hash.match(DETAILS_HASH);
  let detailsWindow = document.querySelector('movie-details-window');

  if (match) {
    const [, mediaType, id] = match;
    if (!detailsWindow) {
      detailsWindow = document.createElement('movie-details-window');
      detailsWindow.setAttribute('media-type', mediaType);
      detailsWindow.setAttribute('movie-id', id);
      document.body.append(detailsWindow);
    } else {
      detailsWindow.setAttribute('media-type', mediaType);
      detailsWindow.setAttribute('movie-id', id);
    }
    return;
  }

  if (detailsWindow) {
    detailsWindow.remove();
    openedFromApp = false;
    returnFocus?.focus({ preventScroll: true });
    returnFocus = null;
  }
}

export function initRouter() {
  window.addEventListener('hashchange', route);
  route();
}
