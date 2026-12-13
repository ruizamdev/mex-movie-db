/* Navbar component para Mex Movie DB Site */

export class HeaderNavbar extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode: 'open'});
    this.onKeydown = this.onKeydown.bind(this);
  };

  getTemplate(){
    const headerNavbar = document.createElement('template');
    headerNavbar.innerHTML = /* html */`
      <a class="header-logo" href="#" aria-label="Mex Movie DB, ir al inicio">
        <h1 class="header-title" aria-hidden="true"></h1>
      </a>

      <nav class="navbar-container" aria-label="Principal">
        <ul class="navbar">
          <li><a class="navbar-item" href="#peliculas">Películas</a></li>
          <li><a class="navbar-item" href="#series">Series</a></li>
          <li>
            <button class="navbar-item soon" type="button" aria-disabled="true" title="Próximamente">
              Personas
            </button>
          </li>
        </ul>
      </nav>

      <div class="user-assets">
        <button class="icon-btn soon" type="button" aria-disabled="true" aria-label="Buscar (próximamente)" title="Búsqueda: próximamente">
          <svg class="search-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 410.587 410.588" aria-hidden="true">
            <path d="M410.587,371.351l-50.044-50.044l-39.866-39.866c20.505-28.842,32.685-63.996,32.685-102.009c0-97.424-79.263-176.687-176.684-176.687C79.251,2.745,0,82.008,0,179.432c0,97.423,79.251,176.675,176.678,176.675
            c40.698,0,78.116-13.963,108.01-37.167l68.508,68.508c0.841,0.841,1.784,1.509,2.705,2.207l18.194,18.188L410.587,371.351z
            M176.689,314.548c-74.503-0.006-135.111-60.622-135.111-135.111c0-74.5,60.614-135.108,135.111-135.108
            c74.498,0,135.108,60.608,135.108,135.108c0,30.998-10.59,59.507-28.218,82.333c-5.833,7.537-12.374,14.49-19.642,20.654
            C240.374,302.409,209.94,314.548,176.689,314.548z" fill="currentColor"/>
          </svg>
        </button>
        <button class="icon-btn soon" type="button" aria-disabled="true" aria-label="Favoritos (próximamente)" title="Favoritos: próximamente">
          <svg class="favorites-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 33 33" fill="none" aria-hidden="true">
            <path d="M27.6819 33C27.4359 32.9987 27.1956 32.9259 26.9902 32.7906L16.5 25.9113L6.0098 32.7906C5.82192 32.9108 5.60567 32.9794 5.38285 32.9894C5.16003 32.9994 4.9385 32.9505 4.74057 32.8477C4.545 32.7348 4.38308 32.5718 4.27152 32.3755C4.15997 32.1791 4.10281 31.9566 4.10596 31.7308V1.26923C4.10596 0.93261 4.23968 0.609776 4.47771 0.371749C4.71573 0.133722 5.03857 0 5.37519 0L27.6819 0C28.0185 0 28.3414 0.133722 28.5794 0.371749C28.8174 0.609776 28.9511 0.93261 28.9511 1.26923V31.7308C28.9543 31.9566 28.8971 32.1791 28.7856 32.3755C28.674 32.5718 28.5121 32.7348 28.3165 32.8477C28.1219 32.9529 27.9031 33.0054 27.6819 33ZM16.5 23.1254C16.747 23.1271 16.9887 23.1974 17.1981 23.3285L26.4127 29.3827V2.53846H6.5873V29.3827L15.8019 23.3285C16.0113 23.1974 16.253 23.1271 16.5 23.1254Z" fill="currentColor"/>
          </svg>
        </button>
      </div>

      <button class="mobile-menu-btn" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="mobile-menu">
        <svg width="35" height="35" viewBox="0 0 18 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M0 12V10H18V12H0ZM0 7V5H18V7H0ZM0 2V0H18V2H0Z" fill="currentColor"/>
        </svg>
      </button>

      <nav id="mobile-menu" class="mobile-menu" aria-label="Menú" hidden>
        <a href="#peliculas">Películas</a>
        <a href="#series">Series</a>
        <span class="soon-label">Personas · Próximamente</span>
        <span class="soon-label">Búsqueda · Próximamente</span>
        <span class="soon-label">Favoritos · Próximamente</span>
      </nav>

    <style>
      ${this.getStyles()};
    </style>
    `;
    return headerNavbar;
  };

  getStyles (){
    return  /* css */ `
      :host {
        --primary-dark-color: #171934;
        --secondary-dark-color: #77767c;
        --tertiary-light-color: #b8b7f8;
        --secondary-light-color: #cb8dec;
        --primary-light-color: #e8ddff;
        --white: #e2e2e2;

        /* fuentes */
        --font: "Inter", sans-serif;
        --font-logo: "Righteous", sans-serif;

        font-size: 62.5%;

        position: fixed;
        top: 0px;
        left: 0px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        height: 120px;
        color: var(--white);
        background: linear-gradient(rgb(0, 0, 0), transparent);
        z-index: 5;
        transition: 600ms;
      }

      * {
        margin: 0;
        padding: 0;
      }

      a {
        color: inherit;
        text-decoration: none;
      }

      button {
        font: inherit;
        color: inherit;
        background: none;
        border: none;
        cursor: pointer;
      }

      :focus-visible {
        outline: 2px solid var(--secondary-light-color);
        outline-offset: 4px;
        border-radius: 4px;
      }

      .header-logo {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        padding-block-end: 10px;
      }

      .header-title {
        font-family: var(--font-logo);
        font-size: 4.8em;
        font-weight: 400;
        letter-spacing: 4px;
        color: var(--white);
        text-shadow: rgba(0, 0, 0, 0.35) 1px 1px 3px;
        transition: transform 300ms, color 300ms;
      }

      .navbar-container {
        color: var(--white);
        font-family: var(--font);
        font-size: 2em;
        letter-spacing: 2px;
      }

      .navbar {
        display: flex;
        justify-content: space-evenly;
        list-style: none;
      }

      .navbar-item {
        display: inline-block;
        letter-spacing: inherit;
        transition: transform 300ms, color 300ms;
      }

      /* Funciones aún no disponibles */
      .soon {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .user-assets {
        display: flex;
        align-items: center;
        gap: 20px;
      }

      .icon-btn {
        display: grid;
        place-items: center;
        width: 33px;
        height: 33px;
      }

      .icon-btn svg {
        width: 30px;
        height: 30px;
        transition: transform 300ms, color 300ms;
      }

      .mobile-menu-btn {
        display: none;
      }

      .mobile-menu {
        position: absolute;
        top: 100%;
        right: 30px;
        display: flex;
        flex-direction: column;
        min-width: 220px;
        padding: 8px 0;
        border-radius: 6px;
        background-color: rgba(23, 25, 52, 0.96);
        box-shadow: 0 10px 30px rgba(0,0,0,0.4);
        font-family: var(--font);
        font-size: 1.8rem;
      }

      .mobile-menu[hidden] {
        display: none;
      }

      .mobile-menu a,
      .mobile-menu .soon-label {
        padding: 12px 24px;
      }

      .mobile-menu .soon-label {
        font-size: 1.5rem;
        opacity: 0.5;
      }

      @media (min-width: 1441px){
        .navbar-container {
          width: 35%;
          max-width: 640px;
        }
      }
      @media (max-width: 1440px){
        .navbar-container {
          width: 45%;
        }
      }
      @media (max-width: 1280px){
        .navbar-container {
          width: 55%;
        }
      }
      @media (max-width: 768px){
        .navbar-container,
        .user-assets {
          display: none;
        }
        .mobile-menu-btn {
          display: block;
        }
      }
      @media (hover: hover) {
        .header-logo:hover .header-title {
          transform: scale(1.15);
          color: var(--secondary-light-color);
        }
        .header-logo:active .header-title {
          transform: scale(1.20);
          color: var(--primary-dark-color);
        }
        .navbar-item:not(.soon):hover {
          transform: scale(1.15);
          color: var(--secondary-light-color);
        }
        .navbar-item:not(.soon):active {
          transform: scale(1.20);
          color: var(--primary-dark-color);
        }
        .mobile-menu a:hover {
          color: var(--secondary-light-color);
        }
      }
    `;
  };

  render(){
    this.shadowRoot.innerHTML = '';
    this.shadowRoot.appendChild(this.getTemplate().content.cloneNode(true));
  };

  setResponsive(elementToChange){
    const element = this.shadowRoot.querySelector(elementToChange);
    element.textContent = window.innerWidth > 768 ? 'mex' : 'm';
  }

  changeResponsive(elementChangedSelector){
    window.addEventListener('resize', () => {
      this.setResponsive(elementChangedSelector);
      // Al pasar a escritorio el menú móvil deja de tener sentido.
      if (window.innerWidth > 768) this.toggleMobileMenu(false);
    });
  };

  toggleMobileMenu(open){
    const button = this.shadowRoot.querySelector('.mobile-menu-btn');
    const menu = this.shadowRoot.querySelector('.mobile-menu');
    const isOpen = open ?? menu.hidden;
    menu.hidden = !isOpen;
    button.setAttribute('aria-expanded', String(isOpen));
    button.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
  }

  onKeydown(e){
    const menu = this.shadowRoot.querySelector('.mobile-menu');
    if (e.key === 'Escape' && !menu.hidden) {
      this.toggleMobileMenu(false);
      this.shadowRoot.querySelector('.mobile-menu-btn').focus();
    }
  }

  interaction(){
    this.shadowRoot.querySelector('.mobile-menu-btn')
      .addEventListener('click', () => this.toggleMobileMenu());

    // Elegir una sección cierra el menú.
    this.shadowRoot.querySelectorAll('.mobile-menu a')
      .forEach(link => link.addEventListener('click', () => this.toggleMobileMenu(false)));

    // Clic fuera del header cierra el menú.
    document.addEventListener('click', (e) => {
      if (!e.composedPath().includes(this)) this.toggleMobileMenu(false);
    });

    document.addEventListener('keydown', this.onKeydown);
  }

  navbarScrollTransform () {
    window.addEventListener('scroll', () => {
      if (window.scrollY >= 50) {
        this.classList.add('header-container--scrolled');
        this.style.height = '90px';
      } else {
        this.classList.remove('header-container--scrolled');
        this.style.height = '120px';
      };
    }, { passive: true });
  };

  connectedCallback(){
    this.render();
    this.setResponsive('.header-title');
    this.changeResponsive('.header-title');
    this.interaction();
    this.navbarScrollTransform();
  };
};
