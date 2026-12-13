// router.mjs
// El hash es la fuente de verdad de la ventana de detalles:
//   #movie-<id> / #tv-<id> / #person-<id>  → ventana abierta con ese contenido
//   cualquier otro hash     → ventana cerrada
// Así funcionan los enlaces directos, el botón Atrás del navegador y recargar la página.

const DETAILS_HASH = /^#(movie|tv|person)-(\d+)$/;
const SUPPORTED_MEDIA_TYPES = new Set(['movie', 'tv', 'person']);

// Cuántas fichas se han abierto desde la app dentro de la ventana actual.
let appHistoryDepth = 0;
let openedDirectly = false;
let closingAll = false;
let returnFocus = null;

function deepActiveElement() {
  let el = document.activeElement;
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  return el;
}

export function openDetails(id, mediaType = 'movie') {
  if (!SUPPORTED_MEDIA_TYPES.has(mediaType)) return;

  const nextHash = `#${mediaType}-${id}`;
  if (location.hash === nextHash) return;

  const isOpen = Boolean(document.querySelector('movie-details-window'));
  if (!isOpen) {
    returnFocus = deepActiveElement();
    openedDirectly = false;
  }

  appHistoryDepth += 1;
  location.hash = nextHash;
  // Guardar la profundidad en el estado de esta entrada para distinguir Atrás/Adelante.
  history.replaceState({ appModalDepth: appHistoryDepth }, '');
}

export function closeDetails() {
  if (appHistoryDepth > 0) {
    const steps = appHistoryDepth;
    appHistoryDepth = 0;
    if (openedDirectly) closingAll = true;
    history.go(-steps);
    return;
  }

  // Llegó por enlace directo: no hay a dónde regresar dentro de la app.
  openedDirectly = false;
  history.replaceState(null, '', location.pathname + location.search);
  route();
}

function route() {
  let detailsWindow = document.querySelector('movie-details-window');

  if (closingAll) {
    closingAll = false;
    openedDirectly = false;
    history.replaceState(null, '', location.pathname + location.search);
    if (detailsWindow) {
      detailsWindow.remove();
      returnFocus?.focus({ preventScroll: true });
      returnFocus = null;
    }
    return;
  }

  const match = location.hash.match(DETAILS_HASH);

  if (match && SUPPORTED_MEDIA_TYPES.has(match[1])) {
    const [, mediaType, id] = match;

    if (typeof history.state?.appModalDepth === 'number') {
      appHistoryDepth = history.state.appModalDepth;
    } else {
      // Entrada sin estado: enlace directo o hash escrito a mano (siempre profundidad 0).
      appHistoryDepth = 0;
      if (!detailsWindow) openedDirectly = true;
    }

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
    appHistoryDepth = 0;
    openedDirectly = false;
    returnFocus?.focus({ preventScroll: true });
    returnFocus = null;
  }
}

export function initRouter() {
  window.addEventListener('hashchange', route);
  route();
}
