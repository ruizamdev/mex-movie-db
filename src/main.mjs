import { TheHero } from './components/the-hero/theHero.mjs';
import { HeaderNavbar } from './components/header-navbar/headerNavbar.mjs';
import { TrendingSection } from './components/trending-section/trendingSectionV2.mjs';
import { SeriesSection } from './components/series-section/seriesSection.mjs';
import { PeopleSection } from './components/people-section/peopleSection.mjs';
import { MovieDetailsWindow } from './components/movie-details-window/movieDetailsWindow.mjs';
import { SiteFooter } from './components/site-footer/siteFooter.mjs';
import { initRouter } from './router.mjs';

customElements.define('the-hero', TheHero);
customElements.define('header-navbar', HeaderNavbar);
customElements.define('trending-section', TrendingSection);
customElements.define('series-section', SeriesSection);
customElements.define('people-section', PeopleSection);
customElements.define('movie-details-window', MovieDetailsWindow);
customElements.define('site-footer', SiteFooter);

// Abre la ventana de detalles si la URL trae #movie-<id> / #tv-<id> / #person-<id>.
initRouter();
