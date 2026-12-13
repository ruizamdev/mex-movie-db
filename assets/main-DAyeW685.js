var He=Object.defineProperty;var qe=(t,e,r)=>e in t?He(t,e,{enumerable:!0,configurable:!0,writable:!0,value:r}):t[e]=r;var E=(t,e,r)=>qe(t,typeof e!="symbol"?e+"":e,r);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))i(o);new MutationObserver(o=>{for(const s of o)if(s.type==="childList")for(const a of s.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function r(o){const s={};return o.integrity&&(s.integrity=o.integrity),o.referrerPolicy&&(s.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?s.credentials="include":o.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function i(o){if(o.ep)return;o.ep=!0;const s=r(o);fetch(o.href,s)}})();const T=axios.create({baseURL:"https://api.themoviedb.org/3",headers:{"Content-Type":"application/json;charset=utf-8"},params:{api_key:"bbda25d057b9c8c6bbf7f6966d3f9f1b",language:"es-MX"}});function h(t=""){return String(t).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}const Ne=/^#(movie|tv|person)-(\d+)$/,$e=new Set(["movie","tv","person"]);let $=0,L=!1,re=!1,k=null;function Oe(){var e;let t=document.activeElement;for(;(e=t==null?void 0:t.shadowRoot)!=null&&e.activeElement;)t=t.shadowRoot.activeElement;return t}function N(t,e="movie"){if(!$e.has(e))return;const r=`#${e}-${t}`;if(location.hash===r)return;!!document.querySelector("movie-details-window")||(k=Oe(),L=!1),$+=1,location.hash=r,history.replaceState({appModalDepth:$},"")}function Y(){if($>0){const t=$;$=0,L&&(re=!0),history.go(-t);return}L=!1,history.replaceState(null,"",location.pathname+location.search),ie()}function ie(){var r;let t=document.querySelector("movie-details-window");if(re){re=!1,L=!1,history.replaceState(null,"",location.pathname+location.search),t&&(t.remove(),k==null||k.focus({preventScroll:!0}),k=null);return}const e=location.hash.match(Ne);if(e&&$e.has(e[1])){const[,i,o]=e;typeof((r=history.state)==null?void 0:r.appModalDepth)=="number"?$=history.state.appModalDepth:($=0,t||(L=!0)),t?(t.setAttribute("media-type",i),t.setAttribute("movie-id",o)):(t=document.createElement("movie-details-window"),t.setAttribute("media-type",i),t.setAttribute("movie-id",o),document.body.append(t));return}t&&(t.remove(),$=0,L=!1,k==null||k.focus({preventScroll:!0}),k=null)}function je(){window.addEventListener("hashchange",ie),ie()}const De="https://image.tmdb.org/t/p/",Ue=new Intl.DateTimeFormat("es-MX",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}),Fe=new Intl.NumberFormat("es-MX",{style:"currency",currency:"USD",maximumFractionDigits:0}),Ve=new Intl.NumberFormat("es-MX"),X=typeof Intl.DisplayNames=="function"?new Intl.DisplayNames(["es-MX"],{type:"language"}):null;function _(t,e="w500"){if(!t||typeof t!="string")return null;const r=t.startsWith("/")?t:`/${t}`;return`${De}${e}${r}`}function Ke(t="media"){return t==="person"?`
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="8.5" r="3.75" stroke="currentColor" stroke-width="1.5"/>
        <path d="M5 19.5c0-3.4 3.1-5.5 7-5.5s7 2.1 7 5.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
    `:`
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" stroke="currentColor" stroke-width="1.5"/>
      <path d="M3.5 15.5l4.2-4.2a1 1 0 0 1 1.4 0l3.4 3.4m-1.5-1.5 2.4-2.4a1 1 0 0 1 1.4 0l5.7 5.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="9" cy="9" r="1.25" fill="currentColor"/>
    </svg>
  `}function S(t,{size:e="w500",alt:r="",className:i="",placeholderClass:o="",icon:s="media",lazy:a=!0}={}){const l=_(t,e);if(!l)return`<div class="img-placeholder ${h(o)}" aria-hidden="true">${Ke(s)}</div>`;const n=a?' loading="lazy"':"";return`<img class="${h(i)}" src="${h(l)}" alt="${h(r)}"${n} decoding="async" />`}function oe(t){if(!t)return"—";const e=new Date(t);return Number.isNaN(e.getTime())?"—":Ue.format(e)}function B(t){if(!t||typeof t!="string")return"";const e=t.match(/^(\d{4})/);return e?e[1]:""}function Te(t){if(!Number.isFinite(t)||t<=0)return null;const e=Math.round(t),r=Math.floor(e/60),i=e%60;return r>0&&i>0?`${r} h ${i} min`:r>0?`${r} h`:`${i} min`}function ue(t){return!Number.isFinite(t)||t<=0?null:Fe.format(t)}function Se(t,e=0){const r=Number.isFinite(t)&&t>0&&Number.isFinite(e)&&e>0,i=r?Math.min(100,Math.max(0,Math.round(t*10))):null,o=Number.isFinite(e)&&e>0?`${Ve.format(e)} ${e===1?"voto":"votos"}`:"Sin votos";return{percent:i,hasVotes:r,votesLabel:o}}const Ge={Acting:"Actuación",Directing:"Dirección",Writing:"Guion",Production:"Producción",Sound:"Sonido",Camera:"Fotografía",Editing:"Edición",Art:"Arte",Crew:"Equipo","Visual Effects":"Efectos visuales","Costume & Make-Up":"Vestuario y maquillaje",Lighting:"Iluminación"};function D(t){return t?Ge[t]??t:""}function We(t){if(!t)return null;try{const e=(X==null?void 0:X.of(t))||t;return e.charAt(0).toUpperCase()+e.slice(1)}catch{return t.toUpperCase()}}function Ce({id:t,mediaType:e,title:r,posterPath:i,subtitle:o=""}){const s=r||"Sin título",a=h(s),l=o?h(o):"";return`
    <li class="rec-item">
      <button
        class="rec-card"
        type="button"
        data-rec-id="${Number(t)}"
        data-rec-type="${h(e)}"
        aria-label="Ver detalles de ${a}"
      >
        <div class="rec-card__media">
          ${S(i,{size:"w342",alt:`Póster de ${s}`,className:"rec-card__img",icon:"media",lazy:!0})}
        </div>
        <span class="rec-card__title">${a}</span>
        ${l?`<span class="rec-card__year">${l}</span>`:""}
      </button>
    </li>
  `}function Ee({title:t,headingId:e,facts:r}){if(!(r!=null&&r.length))return"";const i=h(e),o=h(t);return`
    <section class="aside-block" aria-labelledby="${i}">
      <h3 id="${i}" class="aside-title">${o}</h3>
      <dl class="facts-list">
        ${r.map(s=>`
          <div class="fact-item">
            <dt>${h(s.label)}</dt>
            <dd>${h(s.value)}</dd>
          </div>
        `).join("")}
      </dl>
    </section>
  `}function ae({id:t,title:e,itemsHtml:r,listLabel:i="",className:o=""}){if(!r)return"";const s=h(t),a=h(e),l=h(i||e);return`
    <section class="details-section h-scroll-section ${h(o)}" aria-labelledby="${s}-heading">
      <div class="section-header">
        <h3 id="${s}-heading" class="section-title">${a}</h3>
        <div class="row-controls">
          <button class="row-btn prev" type="button" aria-label="Anterior en ${a}">❮</button>
          <button class="row-btn next" type="button" aria-label="Siguiente en ${a}">❯</button>
        </div>
      </div>
      <ul class="h-scroll-list" aria-label="${l}">
        ${r}
      </ul>
    </section>
  `}function Ye(t){var i;const r=((i=window.matchMedia)==null?void 0:i.call(window,"(prefers-reduced-motion: reduce)").matches)?"auto":"smooth";t.querySelectorAll(".h-scroll-section").forEach(o=>{const s=o.querySelector(".h-scroll-list"),a=o.querySelector(".row-btn.prev"),l=o.querySelector(".row-btn.next");if(!s||!a||!l)return;const n=()=>Math.max(240,Math.round(s.clientWidth*.85));a.addEventListener("click",()=>{s.scrollBy({left:-n(),behavior:r})}),l.addEventListener("click",()=>{s.scrollBy({left:n(),behavior:r})})})}const V=`
  .row-btn {
    display: grid;
    place-items: center;
    width: 3.4rem;
    height: 3.4rem;
    border: 1px solid rgba(184, 183, 248, 0.22);
    border-radius: 50%;
    background: rgba(23, 25, 52, 0.7);
    color: var(--white);
    font-size: 1.4rem;
    line-height: 1;
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
  }

  .row-btn:focus-visible {
    outline: 2px solid var(--secondary-light-color);
    outline-offset: 2px;
  }

  @media (hover: hover) {
    .row-btn:hover {
      background: var(--secondary-light-color);
      border-color: var(--secondary-light-color);
      color: var(--primary-dark-color);
    }
  }

  @media (max-width: 768px) {
    .row-btn {
      width: 3rem;
      height: 3rem;
      font-size: 1.2rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .row-btn {
      transition: none;
    }
  }
`,Xe=`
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

  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.6rem;
    margin-bottom: 1.6rem;
  }

  .section-title {
    position: relative;
    padding-left: 1.2rem;
    font-size: 1.9rem;
    font-weight: 600;
    letter-spacing: -0.01em;
    color: var(--white);
    line-height: 1.25;
  }

  .section-title::before {
    content: "";
    position: absolute;
    left: 0;
    top: 0.15em;
    bottom: 0.15em;
    width: 3px;
    border-radius: 2px;
    background: linear-gradient(180deg, var(--secondary-light-color), var(--tertiary-light-color));
  }

  .row-controls {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    flex-shrink: 0;
  }

  ${V}

  .h-scroll-list {
    display: flex;
    gap: 1.4rem;
    list-style: none;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    -webkit-overflow-scrolling: touch;
    padding-bottom: 0.4rem;
    scrollbar-width: none;
  }

  .h-scroll-list::-webkit-scrollbar {
    display: none;
  }

  .h-scroll-list > li {
    scroll-snap-align: start;
    flex-shrink: 0;
  }

  .media-view,
  .skeleton-view {
    width: 100%;
    padding-bottom: 6.4rem;
    color: var(--white);
  }

  /* Cabecera con backdrop visible */
  .hero {
    position: relative;
    width: 100%;
  }

  .hero-backdrop {
    position: relative;
    width: 100%;
    height: clamp(340px, 55vh, 560px);
    overflow: hidden;
    background: #090a16;
  }

  .hero-backdrop--empty {
    height: clamp(190px, 24vh, 250px);
    background:
      radial-gradient(ellipse 80% 90% at 65% 20%, rgba(184, 183, 248, 0.2), transparent 65%),
      radial-gradient(ellipse 60% 70% at 25% 40%, rgba(203, 141, 236, 0.14), transparent 70%),
      #090a16;
  }

  .hero-backdrop__img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 22%;
  }

  .hero-backdrop__scrim {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(
        to bottom,
        rgba(9, 10, 22, 0.42) 0%,
        rgba(9, 10, 22, 0.06) 35%,
        rgba(9, 10, 22, 0.52) 72%,
        #090a16 100%
      ),
      linear-gradient(
        to right,
        rgba(9, 10, 22, 0.55) 0%,
        rgba(9, 10, 22, 0.12) 45%,
        transparent 75%
      );
  }

  .hero-inner {
    position: relative;
    z-index: 1;
    max-width: 118rem;
    margin: -17rem auto 0;
    padding: 0 3.2rem;
  }

  .hero-grid {
    display: grid;
    grid-template-columns: clamp(18.5rem, 20vw, 25.5rem) 1fr;
    gap: 3.2rem;
    align-items: end;
  }

  .poster-frame {
    width: 100%;
    aspect-ratio: 2 / 3;
    border-radius: 1rem;
    overflow: hidden;
    border: 1px solid rgba(232, 221, 255, 0.16);
    background: #101226;
    box-shadow: 0 20px 44px rgba(0, 0, 0, 0.7);
  }

  .poster-img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .hero-text {
    display: flex;
    flex-direction: column;
    gap: 1.6rem;
    min-width: 0;
    padding-bottom: 0.4rem;
  }

  .media-title {
    font-size: clamp(2.4rem, 3.2vw, 4.4rem);
    font-weight: 700;
    line-height: 1.08;
    letter-spacing: -0.02em;
    color: var(--white);
    text-wrap: balance;
  }

  .hero-extra {
    display: flex;
    flex-direction: column;
    gap: 1.6rem;
  }

  .meta-line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.8rem 1.2rem;
    font-size: 1.4rem;
    color: #d0cee6;
  }

  .cert-badge {
    display: inline-flex;
    align-items: center;
    padding: 0.25rem 0.75rem;
    border: 1px solid rgba(232, 221, 255, 0.36);
    border-radius: 0.4rem;
    background: rgba(23, 25, 52, 0.78);
    color: var(--primary-light-color);
    font-size: 1.25rem;
    font-weight: 600;
    letter-spacing: 0.02em;
  }

  /* Contenedor principal */
  .details-container {
    display: flex;
    flex-direction: column;
    gap: 4.4rem;
    max-width: 118rem;
    margin: 4rem auto 0;
    padding: 0 3.2rem;
  }

  .dossier-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 31rem;
    gap: 4rem;
    align-items: start;
  }

  .dossier-grid--single {
    grid-template-columns: minmax(0, 1fr);
  }

  .dossier-main {
    display: flex;
    flex-direction: column;
    gap: 3.2rem;
    min-width: 0;
  }

  .details-section {
    min-width: 0;
  }

  .details-section > .section-title {
    margin-bottom: 1.4rem;
  }

  .overview-text {
    max-width: 65ch;
    font-size: 1.6rem;
    line-height: 1.65;
    color: #deddf0;
  }

  /* Lateral de datos */
  .dossier-aside {
    display: flex;
    flex-direction: column;
    gap: 2.4rem;
    padding: 2.2rem;
    border-radius: 1.2rem;
    border: 1px solid rgba(184, 183, 248, 0.14);
    background: rgba(23, 25, 52, 0.56);
  }

  .aside-block {
    display: flex;
    flex-direction: column;
    gap: 1.4rem;
  }

  .aside-title {
    font-size: 1.65rem;
    font-weight: 600;
    color: var(--primary-light-color);
  }

  .facts-list {
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
  }

  .fact-item dt {
    font-size: 1.28rem;
    color: #a9a8c4;
    margin-bottom: 0.25rem;
  }

  .fact-item dd {
    font-size: 1.45rem;
    color: var(--white);
    line-height: 1.4;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }

  /* Tarjetas clicables en filas horizontales (recomendaciones / conocido por) */
  .rec-item {
    width: 16.5rem;
  }

  .rec-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.7rem;
    width: 100%;
    padding: 0;
    border: none;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .rec-card__media {
    width: 100%;
    aspect-ratio: 2 / 3;
    border-radius: 0.8rem;
    overflow: hidden;
    border: 1px solid rgba(184, 183, 248, 0.14);
    background: #101226;
    transition: border-color 160ms ease, transform 160ms ease;
  }

  .rec-card__img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .rec-card__title {
    font-size: 1.4rem;
    font-weight: 500;
    color: var(--white);
    line-height: 1.3;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .rec-card__year {
    font-size: 1.25rem;
    color: #a9a8c4;
    line-height: 1.3;
    font-variant-numeric: tabular-nums;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .rec-card:focus-visible {
    outline: 2px solid var(--secondary-light-color);
    outline-offset: 4px;
    border-radius: 0.8rem;
  }

  @media (hover: hover) {
    .rec-card:hover .rec-card__media {
      border-color: var(--secondary-light-color);
      transform: translateY(-2px);
    }
    .rec-card:hover .rec-card__title {
      color: var(--secondary-light-color);
    }
  }

  /* Skeleton compartido */
  .sk-box {
    border-radius: 0.6rem;
    background: linear-gradient(90deg, #111326 25%, #1d203d 50%, #111326 75%);
    background-size: 200% 100%;
    animation: media-shimmer 1.4s linear infinite;
  }

  @keyframes media-shimmer {
    from { background-position: 200% 0; }
    to { background-position: -200% 0; }
  }

  .sk-backdrop {
    width: 100%;
    height: clamp(340px, 55vh, 560px);
    border-radius: 0;
  }

  .sk-poster {
    width: 100%;
    aspect-ratio: 2 / 3;
    border-radius: 1rem;
  }

  .sk-title {
    height: 4rem;
    width: min(44rem, 85%);
  }

  .sk-chips {
    display: flex;
    gap: 0.8rem;
  }

  .sk-chip {
    width: 8rem;
    height: 2.6rem;
    border-radius: 999px;
  }

  .sk-actions {
    display: flex;
    align-items: center;
    gap: 1.8rem;
  }

  .sk-ring {
    width: 5.2rem;
    height: 5.2rem;
    border-radius: 50%;
  }

  .sk-btn {
    width: 14rem;
    height: 4rem;
    border-radius: 999px;
  }

  .sk-heading {
    width: 14rem;
    height: 2.2rem;
    margin-bottom: 1.2rem;
  }

  .sk-line {
    width: 100%;
    height: 1.5rem;
    margin-bottom: 1rem;
  }

  .sk-line--md {
    width: 72%;
  }

  .sk-line--sm {
    width: 56%;
  }

  .sk-line--xs {
    width: 38%;
  }

  .sk-aside {
    min-height: 22rem;
  }

  .sk-cast-row {
    display: flex;
    gap: 1.4rem;
    overflow: hidden;
  }

  .sk-cast-card {
    width: 14.5rem;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
  }

  .sk-cast-img {
    width: 100%;
    aspect-ratio: 2 / 3;
    border-radius: 0.8rem;
  }

  @media (max-width: 960px) {
    .dossier-grid {
      grid-template-columns: minmax(0, 1fr) 26rem;
      gap: 2.8rem;
    }
  }

  @media (max-width: 768px) {
    .media-view,
    .skeleton-view {
      padding-bottom: 4.8rem;
    }

    .hero-backdrop,
    .sk-backdrop {
      height: clamp(145px, 21vh, 200px);
    }

    .hero-backdrop--empty {
      height: 11rem;
    }

    .hero-inner {
      margin-top: -5.4rem;
      padding: 0 1.6rem;
    }

    .hero-grid {
      grid-template-columns: 9.2rem 1fr;
      column-gap: 1.4rem;
      row-gap: 1.4rem;
      align-items: end;
    }

    .poster-frame {
      border-radius: 0.7rem;
    }

    .hero-text {
      display: contents;
    }

    .hero-heading {
      grid-column: 2;
      align-self: end;
      min-width: 0;
    }

    .media-title {
      font-size: clamp(2rem, 5.5vw, 2.6rem);
    }

    .hero-extra {
      grid-column: 1 / -1;
      gap: 1.4rem;
    }

    .details-container {
      gap: 3.2rem;
      margin-top: 2.8rem;
      padding: 0 1.6rem;
    }

    .dossier-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 2.8rem;
    }

    .dossier-aside {
      padding: 1.8rem;
    }

    .rec-item {
      width: 13.2rem;
    }

    .sk-cast-card {
      width: 12rem;
    }

    .section-title {
      font-size: 1.7rem;
    }

    .h-scroll-list {
      gap: 1.2rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .h-scroll-list {
      scroll-behavior: auto;
    }
    .rec-card__media {
      transition: none;
    }
    .sk-box {
      animation: none;
    }
  }
`,j=7e3,Ze=50,Le=/^[A-Za-z0-9_-]{6,20}$/,Je='a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])',ge={home:{carouselLabel:"Top películas y series",pageHeading:null,groupedThumbs:!0,sources:[{mediaType:"movie",listPath:"/trending/movie/day",groupLabel:"Top Películas",limit:3},{mediaType:"tv",listPath:"/trending/tv/day",groupLabel:"Top Series",limit:3}]},movie:{carouselLabel:"Top películas",pageHeading:"Películas en tendencia",groupedThumbs:!1,sources:[{mediaType:"movie",listPath:"/trending/movie/day",groupLabel:"Top Películas",limit:5}]},tv:{carouselLabel:"Top series",pageHeading:"Series en tendencia",groupedThumbs:!1,sources:[{mediaType:"tv",listPath:"/trending/tv/day",groupLabel:"Top Series",limit:5}]}},fe=`
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <rect x="6.5" y="5" width="3.8" height="14" rx="1"/>
    <rect x="13.7" y="5" width="3.8" height="14" rx="1"/>
  </svg>
`,be=`
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 5.5v13l11-6.5-11-6.5z"/>
  </svg>
`,Qe=`
  <svg class="hero-info__badge-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" stroke-width="1.8"/>
    <path d="M7.5 5v14M16.5 5v14M3 9.5h4.5M3 14.5h4.5M16.5 9.5H21M16.5 14.5H21" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
  </svg>
`,et=`
  <svg class="hero-info__badge-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="6.5" width="18" height="12.5" rx="2.5" stroke="currentColor" stroke-width="1.8"/>
    <path d="M8.5 3.5 12 6.5l3.5-3M9 21h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
`;function U(t){return t.iso_639_1==="es"&&t.iso_3166_1==="MX"?0:t.iso_639_1==="es"?1:t.iso_639_1==="en"?2:t.iso_639_1?4:3}function tt(t=[]){const e=t.filter(i=>typeof(i==null?void 0:i.file_path)=="string"&&i.file_path.trim());if(!e.length)return null;const r=i=>/\.(svg|png)$/i.test(i.file_path)?0:1;return e.sort((i,o)=>{const s=U(i)-U(o);if(s!==0)return s;const a=r(i)-r(o);return a!==0?a:(o.vote_average??0)-(i.vote_average??0)}),_(e[0].file_path,"w500")}function rt(t=[]){const e=t.filter(r=>(r==null?void 0:r.site)==="YouTube"&&r.type==="Trailer"&&Le.test(r.key??""));return e.length?(e.sort((r,i)=>{const o=+!!i.official-+!!r.official;return o!==0?o:U(r)-U(i)}),e[0]):null}function it(t,e,{mediaType:r,rank:i,groupLabel:o,groupIndex:s,groupTotal:a}){var y,v;const l=(e==null?void 0:e.title)??(e==null?void 0:e.name)??t.title??t.name??"Sin título",n=((e==null?void 0:e.overview)??t.overview??"").trim(),c=(e==null?void 0:e.backdrop_path)||t.backdrop_path,d=B((e==null?void 0:e.release_date)??(e==null?void 0:e.first_air_date)??t.release_date??t.first_air_date),p=(e==null?void 0:e.vote_average)??t.vote_average,m=(e==null?void 0:e.vote_count)??t.vote_count,{hasVotes:u}=Se(p,m),b=u?p.toFixed(1):null;let g=null;if(r==="movie")g=Te(e==null?void 0:e.runtime);else if(Number.isFinite(e==null?void 0:e.number_of_seasons)&&e.number_of_seasons>0){const w=e.number_of_seasons;g=`${w} ${w===1?"temporada":"temporadas"}`}const f=((e==null?void 0:e.genres)||[]).map(w=>w==null?void 0:w.name).filter(Boolean).slice(0,3);return{id:t.id,mediaType:r,rank:i,groupLabel:o,groupIndex:s,groupTotal:a,title:l,overview:n,backdropPath:c,year:d,scoreText:b,durationText:g,genres:f,logoUrl:tt((y=e==null?void 0:e.images)==null?void 0:y.logos),trailer:rt((v=e==null?void 0:e.videos)==null?void 0:v.results)}}function ot(t,e){const i=[...t||[]].sort((o,s)=>(s.popularity??0)-(o.popularity??0)).map((o,s)=>({item:o,rank:s+1,src:e})).filter(({item:o})=>typeof(o==null?void 0:o.backdrop_path)=="string"&&o.backdrop_path.trim()).slice(0,e.limit);return i.map((o,s)=>({...o,groupIndex:s,groupTotal:i.length}))}class st extends HTMLElement{static get observedAttributes(){return["source"]}constructor(){var e;super(),this.attachShadow({mode:"open"}),this.slidesData=[],this.currentIndex=0,this.requestId=0,this.motionQuery=typeof window.matchMedia=="function"?window.matchMedia("(prefers-reduced-motion: reduce)"):null,this.isUserPaused=!!((e=this.motionQuery)!=null&&e.matches),this.isHovered=!1,this.isFocused=!1,this.isTabHidden=typeof document<"u"&&document.visibilityState==="hidden",this.isOffscreen=!1,this.slideTimer=null,this.timerStartedAt=0,this.remainingMs=j,this.trailerTrigger=null,this.swipeState={id:null,x:0,y:0},this.onVisibilityChange=this.onVisibilityChange.bind(this),this.onDocumentKeydown=this.onDocumentKeydown.bind(this),this.onSliderKeydown=this.onSliderKeydown.bind(this),this.onMotionChange=this.onMotionChange.bind(this),this.onPointerEnter=this.onPointerEnter.bind(this),this.onPointerLeave=this.onPointerLeave.bind(this),this.onFocusIn=this.onFocusIn.bind(this),this.onFocusOut=this.onFocusOut.bind(this),this.onPointerDown=this.onPointerDown.bind(this),this.onPointerUp=this.onPointerUp.bind(this),this.onPointerCancel=this.onPointerCancel.bind(this)}get sourceKey(){const e=this.getAttribute("source");return Object.hasOwn(ge,e)?e:"home"}get sourceConfig(){return ge[this.sourceKey]}attributeChangedCallback(e,r,i){e!=="source"||r===i||!this.isReady||(this.syncSourceUi(),this.populateSlider())}connectedCallback(){this.render(),this.cacheElements(),this.bindEvents(),this.syncSourceUi(),this.updatePauseButton(),this.isReady=!0,this.populateSlider()}disconnectedCallback(){var e,r;this.isReady=!1,this.clearAutoTimer(),this.closeTrailer({restoreFocus:!1}),(e=this.intersectionObserver)==null||e.disconnect(),this.intersectionObserver=null,(r=this.motionQuery)==null||r.removeEventListener("change",this.onMotionChange),document.removeEventListener("visibilitychange",this.onVisibilityChange),document.removeEventListener("keydown",this.onDocumentKeydown),this.sliderContainer&&(this.sliderContainer.removeEventListener("pointerenter",this.onPointerEnter),this.sliderContainer.removeEventListener("pointerleave",this.onPointerLeave),this.sliderContainer.removeEventListener("focusin",this.onFocusIn),this.sliderContainer.removeEventListener("focusout",this.onFocusOut),this.sliderContainer.removeEventListener("keydown",this.onSliderKeydown)),this.slidesContainer&&(this.slidesContainer.removeEventListener("pointerdown",this.onPointerDown),this.slidesContainer.removeEventListener("pointerup",this.onPointerUp),this.slidesContainer.removeEventListener("pointercancel",this.onPointerCancel))}cacheElements(){this.sliderContainer=this.shadowRoot.getElementById("heroSlider"),this.pageHeadingEl=this.shadowRoot.querySelector(".hero-page-heading"),this.slidesContainer=this.shadowRoot.querySelector(".hero-slides"),this.dockEl=this.shadowRoot.querySelector(".hero-dock"),this.thumbsContainer=this.shadowRoot.querySelector(".hero-thumbs"),this.prevBtn=this.shadowRoot.querySelector(".row-btn.prev"),this.nextBtn=this.shadowRoot.querySelector(".row-btn.next"),this.pauseBtn=this.shadowRoot.querySelector(".row-btn.pause-btn"),this.liveRegion=this.shadowRoot.querySelector(".hero-live"),this.trailerOverlay=this.shadowRoot.querySelector(".trailer-overlay"),this.trailerFrameWrap=this.shadowRoot.querySelector(".trailer-frame-wrap"),this.trailerCloseBtn=this.shadowRoot.querySelector(".trailer-close-btn")}syncSourceUi(){if(!this.sliderContainer)return;const e=this.sourceConfig;this.sliderContainer.setAttribute("aria-label",e.carouselLabel),e.pageHeading?(this.pageHeadingEl||(this.pageHeadingEl=document.createElement("h1"),this.pageHeadingEl.className="hero-page-heading sr-only",this.sliderContainer.prepend(this.pageHeadingEl)),this.pageHeadingEl.textContent=e.pageHeading):this.pageHeadingEl&&(this.pageHeadingEl.remove(),this.pageHeadingEl=null)}bindEvents(){var e;this.sliderContainer.addEventListener("pointerenter",this.onPointerEnter),this.sliderContainer.addEventListener("pointerleave",this.onPointerLeave),this.sliderContainer.addEventListener("focusin",this.onFocusIn),this.sliderContainer.addEventListener("focusout",this.onFocusOut),this.sliderContainer.addEventListener("keydown",this.onSliderKeydown),this.slidesContainer.addEventListener("pointerdown",this.onPointerDown),this.slidesContainer.addEventListener("pointerup",this.onPointerUp),this.slidesContainer.addEventListener("pointercancel",this.onPointerCancel),this.prevBtn.addEventListener("click",()=>this.stepSlide(-1,{announce:!0})),this.nextBtn.addEventListener("click",()=>this.stepSlide(1,{announce:!0})),this.pauseBtn.addEventListener("click",()=>this.toggleUserPause()),this.trailerCloseBtn.addEventListener("click",()=>this.closeTrailer()),this.trailerOverlay.addEventListener("click",r=>{r.target===r.currentTarget&&this.closeTrailer()}),document.addEventListener("visibilitychange",this.onVisibilityChange),document.addEventListener("keydown",this.onDocumentKeydown),(e=this.motionQuery)==null||e.addEventListener("change",this.onMotionChange),typeof IntersectionObserver=="function"&&(this.intersectionObserver=new IntersectionObserver(r=>{const i=r[0];i&&(this.isOffscreen=!i.isIntersecting,this.syncAutoplay())},{threshold:.1}),this.intersectionObserver.observe(this.sliderContainer))}onMotionChange(e){e.matches&&(this.isUserPaused=!0,this.updatePauseButton(),this.syncAutoplay())}onPointerEnter(e){e.pointerType==="mouse"&&(this.isHovered=!0,this.syncAutoplay())}onPointerLeave(e){e.pointerType==="mouse"&&(this.isHovered=!1,this.syncAutoplay())}onFocusIn(){this.isFocused=!0,this.syncAutoplay()}onFocusOut(e){e.relatedTarget&&this.sliderContainer.contains(e.relatedTarget)||(this.isFocused=!1,this.syncAutoplay())}onVisibilityChange(){this.isTabHidden=document.visibilityState==="hidden",this.syncAutoplay()}onPointerDown(e){e.pointerType==="mouse"||!e.isPrimary||e.target.closest("button, a")||(this.swipeState={id:e.pointerId,x:e.clientX,y:e.clientY})}onPointerUp(e){if(this.swipeState.id!==e.pointerId)return;const r=e.clientX-this.swipeState.x,i=e.clientY-this.swipeState.y;this.swipeState.id=null,Math.abs(r)>=Ze&&Math.abs(r)>Math.abs(i)&&this.stepSlide(r<0?1:-1,{announce:!0})}onPointerCancel(e){this.swipeState.id===e.pointerId&&(this.swipeState.id=null)}onSliderKeydown(e){this.isTrailerOpen()||e.altKey||e.ctrlKey||e.metaKey||this.slidesData.length&&(e.key==="ArrowLeft"?(e.preventDefault(),this.stepSlide(-1,{announce:!0})):e.key==="ArrowRight"&&(e.preventDefault(),this.stepSlide(1,{announce:!0})))}onDocumentKeydown(e){if(!this.isTrailerOpen()||document.querySelector("movie-details-window"))return;if(e.key==="Escape"){e.preventDefault(),this.closeTrailer();return}if(e.key!=="Tab")return;const r=[...this.trailerOverlay.querySelectorAll(Je)].filter(a=>!a.closest("[hidden]"));if(!r.length)return;const i=r[0],o=r.at(-1),s=this.shadowRoot.activeElement;e.shiftKey&&(s===i||!s||!this.trailerOverlay.contains(s))?(e.preventDefault(),o.focus()):!e.shiftKey&&(s===o||!s||!this.trailerOverlay.contains(s))&&(e.preventDefault(),i.focus())}isTrailerOpen(){return!!(this.trailerOverlay&&!this.trailerOverlay.hidden)}openTrailer(e,r,i){if(!e||!Le.test(e))return;this.trailerTrigger=i||null;const o=h(r||"Tráiler");this.trailerFrameWrap.innerHTML=`
      <iframe
        src="https://www.youtube-nocookie.com/embed/${h(e)}?autoplay=1"
        title="${o}"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowfullscreen
      ></iframe>
    `,this.trailerOverlay.hidden=!1,document.documentElement.classList.add("modal-open"),this.syncAutoplay(),this.trailerCloseBtn.focus()}closeTrailer({restoreFocus:e=!0}={}){var r;!this.trailerOverlay||this.trailerOverlay.hidden||(this.trailerFrameWrap.replaceChildren(),this.trailerOverlay.hidden=!0,document.querySelector("movie-details-window")||document.documentElement.classList.remove("modal-open"),e&&((r=this.trailerTrigger)!=null&&r.isConnected)&&this.trailerTrigger.focus(),this.trailerTrigger=null,this.syncAutoplay())}async populateSlider(){const e=++this.requestId,{sources:r}=this.sourceConfig;this.showLoading();try{const i=await Promise.allSettled(r.map(a=>T(a.listPath)));if(!this.isConnected||e!==this.requestId)return;const o=[];if(i.forEach((a,l)=>{var c,d;if(a.status!=="fulfilled")return;const n=ot((d=(c=a.value)==null?void 0:c.data)==null?void 0:d.results,r[l]);o.push(...n)}),!o.length)throw new Error("Sin resultados válidos en tendencias.");const s=await Promise.allSettled(o.map(({item:a,src:l})=>T(`/${l.mediaType}/${a.id}`,{params:{append_to_response:"images,videos",include_image_language:"es,en,null",include_video_language:"es,en,null"}})));if(!this.isConnected||e!==this.requestId)return;this.slidesData=o.map((a,l)=>{var d;const n=s[l],c=n.status==="fulfilled"?(d=n.value)==null?void 0:d.data:null;return it(a.item,c,{mediaType:a.src.mediaType,rank:a.rank,groupLabel:a.src.groupLabel,groupIndex:a.groupIndex,groupTotal:a.groupTotal})}),this.slidesContainer.replaceChildren(...this.slidesData.map((a,l)=>this.createSlide(a,l))),this.renderThumbnails(),this.dockEl.hidden=this.slidesData.length<=1,this.sliderContainer.dataset.state="ready",this.sliderContainer.removeAttribute("aria-busy"),this.currentIndex=0,this.showSlide(0,{announce:!1})}catch(i){if(!this.isConnected||e!==this.requestId)return;console.error("[hero] No se pudo cargar el carrusel de destacados:",i),this.showError()}}createSlide(e,r){const i=document.createElement("article");i.className="hero-slide",i.setAttribute("role","group"),i.setAttribute("aria-roledescription","diapositiva"),i.setAttribute("aria-label",`${e.groupLabel}, ${e.groupIndex+1} de ${e.groupTotal}: ${e.title}`);const o=h(e.title),s=_(e.backdropPath,"w780"),a=_(e.backdropPath,"w1280"),l=_(e.backdropPath,"original"),n=`${s} 780w, ${a} 1280w, ${l} 2000w`,c=r===0?`src="${h(a)}" srcset="${h(n)}" fetchpriority="high"`:`data-src="${h(a)}" data-srcset="${h(n)}"`,d=[];e.year&&d.push(`<span class="hero-meta__item">${h(e.year)}</span>`),e.scoreText&&d.push(`<span class="hero-meta__item hero-meta__rating"><span class="hero-meta__star" aria-hidden="true">★</span><span class="sr-only">Calificación</span> ${h(e.scoreText)}</span>`),e.durationText&&d.push(`<span class="hero-meta__item">${h(e.durationText)}</span>`),e.genres.length&&d.push(`<span class="hero-meta__item hero-meta__genres">${h(e.genres.join(", "))}</span>`);const p=d.join('<span class="hero-meta__sep" aria-hidden="true">·</span>'),m=e.logoUrl?`
          <img
            class="hero-info__logo"
            src="${h(e.logoUrl)}"
            alt="${o}"
            decoding="async"
          />
          <h2 class="hero-info__title sr-only">${o}</h2>
        `:`<h2 class="hero-info__title">${o}</h2>`,u=e.trailer?`
          <button
            class="hero-cta hero-cta--secondary trailer-btn"
            type="button"
            aria-label="Ver tráiler de ${o}"
          >
            ${be}
            <span>Ver tráiler</span>
          </button>
        `:"",b=e.mediaType==="tv"?et:Qe,g=e.overview?`<p class="hero-info__synopsis">${h(e.overview)}</p>`:"";i.innerHTML=`
      <div class="hero-slide__media" aria-hidden="true">
        <img
          class="hero-slide__bg"
          ${c}
          sizes="100vw"
          alt=""
          decoding="async"
        />
        <div class="hero-slide__scrim"></div>
      </div>
      <div class="hero-slide__content">
        <div class="hero-info">
          <span class="hero-info__badge hero-info__badge--${h(e.mediaType)}">
            ${b}
            <span>${h(e.groupLabel)}</span>
            <span class="hero-info__badge-sep" aria-hidden="true">·</span>
            <strong>#${Number(e.rank)}</strong>
          </span>
          ${m}
          ${p?`<div class="hero-meta">${p}</div>`:""}
          ${g}
          <div class="hero-actions">
            <button
              class="hero-cta hero-cta--primary details-button"
              type="button"
              aria-label="Ver detalles de ${o}"
            >
              Ver detalles
            </button>
            ${u}
          </div>
        </div>
      </div>
    `;const f=i.querySelector(".hero-info__logo");f&&f.addEventListener("error",()=>{var v;f.remove(),(v=i.querySelector(".hero-info__title"))==null||v.classList.remove("sr-only")},{once:!0}),i.querySelector(".details-button").addEventListener("click",()=>{N(e.id,e.mediaType)});const y=i.querySelector(".trailer-btn");if(y&&e.trailer){const v=e.trailer.name?`${e.title} — ${e.trailer.name}`:`Tráiler de ${e.title}`;y.addEventListener("click",()=>{this.openTrailer(e.trailer.key,v,y)})}return i}createThumbButton(e,r){const i=document.createElement("button");i.type="button",i.className=`hero-thumb hero-thumb--${e.mediaType}`,i.setAttribute("aria-label",`Ir a ${e.groupLabel}, ${e.groupIndex+1} de ${e.groupTotal}: ${e.title}`),i.title=e.title;const o=_(e.backdropPath,"w300"),s=h(e.title);return i.innerHTML=`
      <span class="hero-thumb__frame">
        <img class="hero-thumb__img" src="${h(o)}" alt="" decoding="async" />
        <span class="hero-thumb__title">${s}</span>
        <span class="hero-thumb__track" aria-hidden="true">
          <span class="hero-thumb__fill"></span>
        </span>
      </span>
    `,i.addEventListener("click",()=>this.goToSlide(r,{announce:!0})),i.addEventListener("pointerenter",()=>this.hydrateSlideImage(r)),i.addEventListener("focus",()=>this.hydrateSlideImage(r)),i}renderThumbnails(){const{groupedThumbs:e}=this.sourceConfig;if(this.thumbsContainer.classList.toggle("hero-thumbs--grouped",e),!e){const o=this.slidesData.map((s,a)=>this.createThumbButton(s,a));this.thumbsContainer.replaceChildren(...o);return}const r=[];this.slidesData.forEach((o,s)=>{let a=r.find(l=>l.mediaType===o.mediaType);a||(a={mediaType:o.mediaType,label:o.groupLabel,buttons:[]},r.push(a)),a.buttons.push(this.createThumbButton(o,s))});const i=r.map(o=>{const s=document.createElement("div");s.className=`hero-thumb-group hero-thumb-group--${o.mediaType}`,s.setAttribute("role","group"),s.setAttribute("aria-label",o.label);const a=document.createElement("span");a.className="hero-thumb-group__label",a.setAttribute("aria-hidden","true"),a.textContent=o.label;const l=document.createElement("div");return l.className="hero-thumb-group__items",l.append(...o.buttons),s.append(a,l),s});this.thumbsContainer.replaceChildren(...i)}hydrateSlideImage(e){var a,l;const r=this.slidesContainer.querySelectorAll(".hero-slide"),i=r.length;if(!i)return;const o=(e%i+i)%i,s=(a=r[o])==null?void 0:a.querySelector(".hero-slide__bg");(l=s==null?void 0:s.dataset)!=null&&l.src&&(s.dataset.srcset&&(s.srcset=s.dataset.srcset,delete s.dataset.srcset),s.src=s.dataset.src,delete s.dataset.src)}stepSlide(e,{announce:r=!1}={}){if(!this.slidesData.length)return;const i=this.slidesData.length,o=((this.currentIndex+e)%i+i)%i;this.goToSlide(o,{announce:r})}goToSlide(e,{announce:r=!1}={}){if(!this.slidesData.length)return;const i=this.slidesData.length,o=(e%i+i)%i;this.showSlide(o,{announce:r})}showSlide(e,{announce:r=!1}={}){const i=this.slidesContainer.querySelectorAll(".hero-slide"),o=this.thumbsContainer.querySelectorAll(".hero-thumb"),s=i.length;if(s){if(this.currentIndex=e,this.hydrateSlideImage(e),s>1&&this.hydrateSlideImage((e+1)%s),i.forEach((a,l)=>{const n=l===e;a.classList.toggle("active",n),a.inert=!n,a.setAttribute("aria-hidden",String(!n)),n&&this.restartAnimation(a.querySelector(".hero-slide__bg"))}),o.forEach((a,l)=>{const n=l===e;a.classList.toggle("is-active",n),n?(a.setAttribute("aria-current","true"),this.restartAnimation(a.querySelector(".hero-thumb__fill"))):a.removeAttribute("aria-current")}),r&&this.liveRegion){const a=this.slidesData[e];this.liveRegion.textContent=`${a.groupLabel}, ${a.groupIndex+1} de ${a.groupTotal}: ${a.title}`}this.remainingMs=j,this.clearAutoTimer(),this.syncAutoplay()}}restartAnimation(e){e&&(e.style.animationName="none",e.offsetWidth,e.style.animationName="")}toggleUserPause(){this.isUserPaused=!this.isUserPaused,this.updatePauseButton(),this.syncAutoplay()}updatePauseButton(){if(!this.pauseBtn)return;const e=this.isUserPaused?"Reanudar carrusel":"Pausar carrusel";this.pauseBtn.innerHTML=this.isUserPaused?be:fe,this.pauseBtn.setAttribute("aria-label",e),this.pauseBtn.setAttribute("aria-pressed",String(this.isUserPaused)),this.pauseBtn.title=e}shouldPauseAutoplay(){return this.slidesData.length<=1||this.isUserPaused||this.isHovered||this.isFocused||this.isTabHidden||this.isOffscreen||this.isTrailerOpen()}clearAutoTimer(){this.slideTimer!==null&&(clearTimeout(this.slideTimer),this.slideTimer=null)}syncAutoplay(){if(!this.sliderContainer)return;const e=this.shouldPauseAutoplay();if(this.sliderContainer.dataset.paused=String(e),e){if(this.slideTimer!==null){const r=Date.now()-this.timerStartedAt;this.remainingMs=Math.max(0,this.remainingMs-r),this.clearAutoTimer()}return}if(this.slideTimer===null&&this.slidesData.length>1){const r=Math.max(0,this.remainingMs);this.timerStartedAt=Date.now(),this.slideTimer=setTimeout(()=>{this.slideTimer=null,this.stepSlide(1,{announce:!1})},r)}}showLoading(){this.clearAutoTimer(),this.slidesData=[],this.dockEl.hidden=!0,this.thumbsContainer.replaceChildren(),this.sliderContainer.dataset.state="loading",this.sliderContainer.setAttribute("aria-busy","true"),this.liveRegion&&(this.liveRegion.textContent="");const{groupedThumbs:e,sources:r}=this.sourceConfig,i=e?r.map(o=>`
              <div class="ph-thumb-group">
                <span class="ph ph-group-label"></span>
                <div class="ph-thumb-items">
                  ${Array.from({length:o.limit},()=>'<span class="ph ph-thumb"></span>').join("")}
                </div>
              </div>
            `).join(""):Array.from({length:r[0].limit},()=>'<span class="ph ph-thumb"></span>').join("");this.slidesContainer.innerHTML=`
      <div class="hero-placeholder" aria-hidden="true">
        <div class="hero-placeholder__info">
          <span class="ph ph-badge"></span>
          <span class="ph ph-title"></span>
          <span class="ph ph-meta"></span>
          <span class="ph ph-line"></span>
          <span class="ph ph-line ph-short"></span>
          <div class="ph-actions">
            <span class="ph ph-btn"></span>
            <span class="ph ph-btn ph-btn--sec"></span>
          </div>
        </div>
        <div class="hero-placeholder__dock">
          <div class="ph-controls">
            <span class="ph ph-circle"></span>
            <span class="ph ph-circle"></span>
            <span class="ph ph-circle"></span>
          </div>
          <div class="ph-thumbs ${e?"ph-thumbs--grouped":""}">
            ${i}
          </div>
        </div>
      </div>
    `}showError(){this.clearAutoTimer(),this.slidesData=[],this.dockEl.hidden=!0,this.thumbsContainer.replaceChildren(),this.sliderContainer.dataset.state="error",this.sliderContainer.removeAttribute("aria-busy"),this.slidesContainer.innerHTML=`
      <div class="hero-error" role="alert">
        <p>No se pudieron cargar los títulos destacados.</p>
        <button class="hero-cta hero-cta--primary retry-btn" type="button">Reintentar</button>
      </div>
    `,this.slidesContainer.querySelector(".retry-btn").addEventListener("click",()=>this.populateSlider())}render(){this.shadowRoot.innerHTML="",this.shadowRoot.appendChild(this.getTemplate().content.cloneNode(!0))}getTemplate(){const e=this.sourceConfig,r=e.pageHeading?`<h1 class="hero-page-heading sr-only">${h(e.pageHeading)}</h1>`:"",i=document.createElement("template");return i.innerHTML=`
      <slot name="header"></slot>
      <section
        class="hero-slider"
        id="heroSlider"
        aria-roledescription="carrusel"
        aria-label="${h(e.carouselLabel)}"
        data-state="loading"
        data-paused="false"
        aria-busy="true"
      >
        ${r}
        <div class="hero-slides"></div>

        <div class="hero-dock" hidden>
          <div class="hero-controls">
            <button class="row-btn prev" type="button" aria-label="Diapositiva anterior">❮</button>
            <button class="row-btn pause-btn" type="button" aria-label="Pausar carrusel" aria-pressed="false">${fe}</button>
            <button class="row-btn next" type="button" aria-label="Siguiente diapositiva">❯</button>
          </div>
          <div class="hero-thumbs" role="group" aria-label="Seleccionar diapositiva"></div>
        </div>

        <div class="hero-live sr-only" aria-live="polite" aria-atomic="true"></div>
      </section>

      <div class="trailer-overlay" role="dialog" aria-modal="true" aria-label="Reproductor de tráiler" hidden>
        <div class="trailer-stage">
          <button class="trailer-close-btn" type="button" aria-label="Cerrar tráiler">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6.75 6.75L17.25 17.25M17.25 6.75L6.75 17.25" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
          <div class="trailer-frame-wrap"></div>
        </div>
      </div>

      <style>${this.getStyles()}</style>
    `,i}getStyles(){return`
      *,
      *::before,
      *::after {
        box-sizing: border-box;
      }

      :host {
        display: flex;
        flex-direction: column;
        width: 100%;
        background-color: #000;
        color: var(--white);
        --hero-pad-x: clamp(2rem, 5vw, 6.4rem);
        --hero-pad-bottom: clamp(2.4rem, 4.5vh, 4.4rem);
      }

      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
        border: 0;
      }

      .hero-slider {
        position: relative;
        width: 100%;
        min-height: 560px;
        min-height: 92vh;
        min-height: max(560px, 92svh);
        overflow: hidden;
        background: linear-gradient(to top, #000, #0c0d1c);
        touch-action: pan-y;
      }

      .hero-slides {
        position: relative;
        width: 100%;
        min-height: inherit;
        touch-action: pan-y;
      }

      /* Slides superpuestas con crossfade de opacidad */
      .hero-slide {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: flex-end;
        opacity: 0;
        z-index: 0;
        pointer-events: none;
        transition: opacity 700ms ease;
      }

      .hero-slide.active {
        opacity: 1;
        z-index: 1;
        pointer-events: auto;
      }

      .hero-slide__media {
        position: absolute;
        inset: 0;
        overflow: hidden;
        background: #070812;
      }

      .hero-slide__bg {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 24%;
        transform: scale(1);
        transform-origin: center center;
        will-change: transform;
      }

      .hero-slide.active .hero-slide__bg {
        animation: hero-ken-burns ${j}ms linear forwards;
      }

      .hero-slider[data-paused="true"] .hero-slide.active .hero-slide__bg {
        animation-play-state: paused;
      }

      @keyframes hero-ken-burns {
        from { transform: scale(1); }
        to { transform: scale(1.06); }
      }

      /* Degradado lateral izquierdo y degradado inferior hacia #000 */
      .hero-slide__scrim {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(
            to top,
            #000 0%,
            rgba(0, 0, 0, 0.78) 22%,
            rgba(0, 0, 0, 0.22) 56%,
            rgba(0, 0, 0, 0.42) 100%
          ),
          linear-gradient(
            90deg,
            rgba(0, 0, 0, 0.88) 0%,
            rgba(0, 0, 0, 0.62) 36%,
            rgba(0, 0, 0, 0.16) 66%,
            transparent 100%
          );
      }

      .hero-slide__content {
        position: relative;
        z-index: 2;
        width: 100%;
        padding: 13.6rem var(--hero-pad-x) var(--hero-pad-bottom);
        padding-right: min(50rem, 48vw);
      }

      .hero-info {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 1.3rem;
        max-width: 56rem;
        text-shadow: 0 2px 12px rgba(0, 0, 0, 0.65);
      }

      .hero-info__badge {
        display: inline-flex;
        align-items: center;
        /* Funciona como título de la slide: distingue Top Películas / Top Series */
        gap: 0.8rem;
        width: fit-content;
        padding: 0.65rem 1.5rem 0.65rem 1.25rem;
        border: 1px solid rgba(184, 183, 248, 0.35);
        border-radius: 999px;
        background: rgba(23, 25, 52, 0.72);
        backdrop-filter: blur(8px);
        font-size: clamp(1.4rem, 1.15vw, 1.8rem);
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--primary-light-color);
        font-variant-numeric: tabular-nums;
      }

      .hero-info__badge strong {
        font-size: 1.25em;
        letter-spacing: 0.02em;
      }

      .hero-info__badge-icon {
        width: 1.15em;
        height: 1.15em;
        flex-shrink: 0;
      }

      .hero-info__badge-sep {
        opacity: 0.55;
      }

      .hero-info__badge--movie {
        border-color: rgba(184, 183, 248, 0.44);
        background: rgba(23, 25, 52, 0.74);
      }

      .hero-info__badge--movie .hero-info__badge-icon,
      .hero-info__badge--movie strong {
        color: var(--secondary-light-color);
        font-weight: 700;
      }

      .hero-info__badge--tv {
        border-color: rgba(203, 141, 236, 0.48);
        background: rgba(34, 18, 48, 0.74);
      }

      .hero-info__badge--tv .hero-info__badge-icon,
      .hero-info__badge--tv strong {
        color: var(--tertiary-light-color);
        font-weight: 700;
      }

      .hero-info__logo {
        display: block;
        width: auto;
        height: auto;
        max-width: min(46rem, 100%);
        max-height: clamp(7rem, 16vh, 14.5rem);
        object-fit: contain;
        object-position: left bottom;
        filter: drop-shadow(0 6px 18px rgba(0, 0, 0, 0.65));
      }

      .hero-info__title {
        margin: 0;
        font-size: clamp(2.8rem, 4.4vw, 5.4rem);
        font-weight: 800;
        line-height: 1.06;
        letter-spacing: -0.025em;
        color: var(--white);
        text-wrap: balance;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .hero-meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.4rem 0.9rem;
        font-size: clamp(1.3rem, 1.05vw, 1.5rem);
        font-weight: 500;
        color: var(--primary-light-color);
        font-variant-numeric: tabular-nums;
      }

      .hero-meta__sep {
        color: rgba(232, 221, 255, 0.45);
      }

      .hero-meta__rating {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        font-weight: 600;
        color: var(--white);
      }

      .hero-meta__star {
        color: var(--secondary-light-color);
      }

      .hero-meta__genres {
        color: #d6d4ec;
      }

      .hero-info__synopsis {
        margin: 0;
        max-width: 54ch;
        font-size: clamp(1.4rem, 1.15vw, 1.65rem);
        line-height: 1.55;
        color: rgba(226, 226, 226, 0.92);
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .hero-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 1.2rem;
        margin-top: 0.6rem;
      }

      .hero-cta {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.8rem;
        min-height: 4.2rem;
        padding: 0 2.2rem;
        border-radius: 0.6rem;
        font: inherit;
        font-size: 1.5rem;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease, transform 160ms ease;
      }

      .hero-cta--primary {
        border: 1px solid var(--secondary-light-color);
        background-color: var(--secondary-light-color);
        color: var(--primary-dark-color);
      }

      .hero-cta--secondary {
        border: 1px solid rgba(232, 221, 255, 0.34);
        background: rgba(23, 25, 52, 0.6);
        backdrop-filter: blur(8px);
        color: var(--white);
      }

      .hero-cta svg {
        width: 1.7rem;
        height: 1.7rem;
        flex-shrink: 0;
      }

      .hero-cta:focus-visible {
        outline: 2px solid var(--primary-light-color);
        outline-offset: 3px;
      }

      @media (hover: hover) {
        .hero-cta--primary:hover {
          background-color: var(--tertiary-light-color);
          border-color: var(--tertiary-light-color);
          transform: translateY(-1px);
        }

        .hero-cta--secondary:hover {
          background: rgba(23, 25, 52, 0.88);
          border-color: var(--secondary-light-color);
          color: var(--secondary-light-color);
          transform: translateY(-1px);
        }
      }

      /* Dock inferior derecho: controles + miniaturas */
      .hero-dock[hidden] {
        display: none;
      }

      .hero-dock {
        position: absolute;
        right: var(--hero-pad-x);
        bottom: var(--hero-pad-bottom);
        z-index: 3;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 1.2rem;
      }

      .hero-controls {
        display: flex;
        align-items: center;
        gap: 0.8rem;
      }

      ${V}

      .row-btn svg {
        width: 1.4rem;
        height: 1.4rem;
      }

      .hero-thumbs {
        display: flex;
        align-items: flex-end;
        gap: 0.8rem;
      }

      .hero-thumbs--grouped {
        gap: 1.6rem;
      }

      .hero-thumb-group {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .hero-thumb-group__label {
        font-size: 1.15rem;
        font-weight: 600;
        line-height: 1.2;
        color: var(--primary-light-color);
        text-shadow: 0 1px 6px rgba(0, 0, 0, 0.75);
      }

      .hero-thumb-group--movie .hero-thumb-group__label {
        color: var(--secondary-light-color);
      }

      .hero-thumb-group--tv .hero-thumb-group__label {
        color: var(--tertiary-light-color);
      }

      .hero-thumb-group__items {
        display: flex;
        align-items: stretch;
        gap: 0.8rem;
      }

      .hero-thumb {
        --thumb-accent: var(--secondary-light-color);
        padding: 0;
        border: none;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }

      .hero-thumb--tv {
        --thumb-accent: var(--tertiary-light-color);
      }

      .hero-thumb__frame {
        position: relative;
        display: block;
        width: clamp(6.6rem, 6.8vw, 10.4rem);
        aspect-ratio: 16 / 9;
        border-radius: 0.6rem;
        overflow: hidden;
        border: 1.5px solid rgba(184, 183, 248, 0.24);
        background: #101226;
        opacity: 0.64;
        transition: opacity 160ms ease, border-color 160ms ease, transform 160ms ease;
      }

      .hero-thumbs--grouped .hero-thumb__frame {
        width: clamp(5.8rem, 5.8vw, 9.4rem);
      }

      .hero-thumb.is-active .hero-thumb__frame {
        opacity: 1;
        border-color: var(--thumb-accent);
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.65);
      }

      .hero-thumb__img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .hero-thumb__title {
        position: absolute;
        inset-inline: 0;
        bottom: 0;
        padding: 1.2rem 0.5rem 0.5rem;
        background: linear-gradient(to top, rgba(0, 0, 0, 0.88), transparent);
        font-size: 1.05rem;
        font-weight: 500;
        line-height: 1.2;
        color: var(--white);
        text-align: left;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .hero-thumb__track {
        position: absolute;
        inset-inline: 0;
        bottom: 0;
        height: 3px;
        background: rgba(232, 221, 255, 0.18);
      }

      .hero-thumb__fill {
        display: block;
        width: 100%;
        height: 100%;
        background: var(--thumb-accent);
        transform-origin: left center;
        transform: scaleX(0);
      }

      .hero-thumb.is-active .hero-thumb__fill {
        animation: hero-progress ${j}ms linear forwards;
      }

      .hero-slider[data-paused="true"] .hero-thumb.is-active .hero-thumb__fill {
        animation-play-state: paused;
      }

      @keyframes hero-progress {
        from { transform: scaleX(0); }
        to { transform: scaleX(1); }
      }

      .hero-thumb:focus-visible {
        outline: 2px solid var(--thumb-accent);
        outline-offset: 3px;
        border-radius: 0.6rem;
      }

      @media (hover: hover) {
        .hero-thumb:hover .hero-thumb__frame {
          opacity: 1;
          border-color: rgba(184, 183, 248, 0.65);
          transform: translateY(-2px);
        }
        .hero-thumb.is-active:hover .hero-thumb__frame {
          border-color: var(--thumb-accent);
        }
      }

      /* Overlay de tráiler propio del hero */
      .trailer-overlay[hidden] {
        display: none;
      }

      .trailer-overlay {
        position: fixed;
        inset: 0;
        z-index: 6;
        display: grid;
        place-items: center;
        padding: 2.4rem;
        background: rgba(5, 6, 14, 0.88);
        backdrop-filter: blur(8px);
      }

      .trailer-stage {
        position: relative;
        width: min(96rem, 100%);
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 1.2rem;
      }

      .trailer-close-btn {
        display: grid;
        place-items: center;
        width: 4rem;
        height: 4rem;
        border: 1px solid rgba(232, 221, 255, 0.26);
        border-radius: 50%;
        color: var(--white);
        background: rgba(23, 25, 52, 0.9);
        cursor: pointer;
        transition: border-color 150ms ease, transform 150ms ease, background-color 150ms ease;
      }

      .trailer-close-btn:focus-visible {
        outline: 2px solid var(--secondary-light-color);
        outline-offset: 3px;
      }

      @media (hover: hover) {
        .trailer-close-btn:hover {
          border-color: var(--secondary-light-color);
          background: rgba(23, 25, 52, 0.96);
          transform: scale(1.06);
        }
      }

      .trailer-frame-wrap {
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 1rem;
        overflow: hidden;
        border: 1px solid rgba(184, 183, 248, 0.2);
        background: #000;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.8);
      }

      .trailer-frame-wrap iframe {
        display: block;
        width: 100%;
        height: 100%;
        border: 0;
      }

      /* Estado: cargando */
      .hero-placeholder {
        position: relative;
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 3.2rem;
        width: 100%;
        min-height: inherit;
        padding: 13.6rem var(--hero-pad-x) var(--hero-pad-bottom);
      }

      .hero-placeholder__info {
        display: flex;
        flex-direction: column;
        gap: 1.4rem;
        width: min(52rem, 100%);
      }

      .hero-placeholder__dock {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 1.2rem;
        flex-shrink: 0;
      }

      .ph-controls {
        display: flex;
        gap: 0.8rem;
      }

      .ph-thumbs {
        display: flex;
        gap: 0.8rem;
      }

      .ph-thumbs--grouped {
        gap: 1.6rem;
      }

      .ph-thumb-group {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .ph-group-label {
        width: 7.4rem;
        height: 1.3rem;
      }

      .ph-thumb-items {
        display: flex;
        gap: 0.8rem;
      }

      .ph {
        display: block;
        border-radius: 0.6rem;
        background: linear-gradient(90deg, #14162b 25%, #232645 50%, #14162b 75%);
        background-size: 200% 100%;
        animation: shimmer 1.4s linear infinite;
      }

      .ph-badge { width: 13rem; height: 2.8rem; border-radius: 999px; }
      .ph-title { width: min(38rem, 88%); height: clamp(5rem, 10vh, 9rem); }
      .ph-meta { width: min(30rem, 75%); height: 1.8rem; }
      .ph-line { width: 100%; height: 1.6rem; }
      .ph-short { width: 68%; }

      .ph-actions {
        display: flex;
        gap: 1.2rem;
        margin-top: 0.6rem;
      }

      .ph-btn { width: 14.5rem; height: 4.2rem; }
      .ph-btn--sec { width: 13.5rem; }
      .ph-circle { width: 3.4rem; height: 3.4rem; border-radius: 50%; }
      .ph-thumb { width: clamp(6.6rem, 6.8vw, 10.4rem); aspect-ratio: 16 / 9; }

      @keyframes shimmer {
        from { background-position: 200% 0; }
        to { background-position: -200% 0; }
      }

      /* Estado: error */
      .hero-error {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1.6rem;
        min-height: inherit;
        padding: 12rem var(--hero-pad-x) 4rem;
        font-size: 1.8rem;
        text-align: center;
      }

      .hero-error p {
        margin: 0;
        max-width: 44ch;
        color: var(--primary-light-color);
      }

      /* Móvil (≤768px) */
      @media (max-width: 768px) {
        :host {
          --hero-pad-x: 2rem;
          --hero-pad-bottom: 2rem;
        }

        .hero-slide__scrim {
          background:
            linear-gradient(
              to top,
              #000 0%,
              rgba(0, 0, 0, 0.86) 34%,
              rgba(0, 0, 0, 0.36) 66%,
              rgba(0, 0, 0, 0.5) 100%
            );
        }

        .hero-slide__content {
          padding: 12.8rem var(--hero-pad-x) 8.4rem;
        }

        .hero-info {
          gap: 1rem;
          max-width: 100%;
        }

        .hero-info__logo {
          max-width: min(32rem, 82vw);
          max-height: clamp(5.2rem, 11vh, 9.2rem);
        }

        .hero-info__title {
          font-size: clamp(2.4rem, 7.5vw, 3.4rem);
        }

        .hero-info__synopsis {
          -webkit-line-clamp: 2;
        }

        .hero-actions {
          width: 100%;
          gap: 1rem;
        }

        .hero-cta {
          flex: 1 1 auto;
          min-height: 4rem;
          padding: 0 1.6rem;
          font-size: 1.4rem;
        }

        .hero-dock {
          inset-inline: var(--hero-pad-x);
          bottom: var(--hero-pad-bottom);
          flex-direction: row-reverse;
          align-items: center;
          justify-content: space-between;
          gap: 1.2rem;
        }

        .hero-controls {
          gap: 0.6rem;
          flex-shrink: 0;
        }

        .row-btn svg {
          width: 1.2rem;
          height: 1.2rem;
        }

        .hero-thumbs {
          gap: 0.6rem;
          align-items: center;
        }

        .hero-thumbs--grouped {
          gap: 1.4rem;
        }

        .hero-thumb-group__label,
        .ph-group-label {
          display: none;
        }

        .hero-thumb-group__items,
        .ph-thumb-items {
          display: flex;
          gap: 0.6rem;
          align-items: center;
        }

        .hero-thumb {
          display: flex;
          align-items: center;
          padding-block: 1rem;
        }

        .hero-thumb__img,
        .hero-thumb__title {
          display: none;
        }

        .hero-thumb__frame,
        .hero-thumbs--grouped .hero-thumb__frame {
          width: 2rem;
          height: 0.5rem;
          aspect-ratio: auto;
          border: none;
          border-radius: 999px;
          background: rgba(232, 221, 255, 0.28);
          opacity: 1;
          box-shadow: none;
          transition: width 200ms ease, background-color 200ms ease;
        }

        .hero-thumb.is-active .hero-thumb__frame {
          width: 3.8rem;
          border: none;
          background: rgba(232, 221, 255, 0.24);
          box-shadow: none;
        }

        .hero-thumb__track {
          inset: 0;
          height: 100%;
          background: transparent;
        }

        .hero-placeholder {
          flex-direction: column;
          justify-content: flex-end;
          align-items: stretch;
          gap: 2.2rem;
          padding: 12.8rem var(--hero-pad-x) var(--hero-pad-bottom);
        }

        .hero-placeholder__dock {
          flex-direction: row-reverse;
          align-items: center;
          justify-content: space-between;
        }

        .ph-thumbs--grouped {
          gap: 1.4rem;
        }

        .ph-circle { width: 3rem; height: 3rem; }
        .ph-thumb { width: 2.4rem; height: 0.5rem; aspect-ratio: auto; border-radius: 999px; }

        .trailer-overlay {
          padding: 1.2rem;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .hero-slide,
        .hero-cta,
        .hero-thumb__frame,
        .trailer-close-btn {
          transition: none;
        }

        .hero-slide.active .hero-slide__bg,
        .ph {
          animation: none;
        }
      }
    `}}const Z="/mex-movie-db/",M=Z.endsWith("/")?Z:`${Z}/`,ve=[{key:"peliculas",label:"Películas",path:"peliculas/"},{key:"series",label:"Series",path:"series/"},{key:"personas",label:"Personas",path:"personas/"}];function at(t=window.location.pathname){const e=M.slice(0,-1);let r="";return t.startsWith(M)?r=t.slice(M.length):e&&t===e?r="":r=t.replace(/^\//,""),r=r.replace(/\/index\.html$/,"").replace(/^index\.html$/,"").replace(/\/+$/,""),r==="peliculas"?"peliculas":r==="series"?"series":r==="personas"?"personas":"home"}class nt extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.onKeydown=this.onKeydown.bind(this),this.onDocumentClick=this.onDocumentClick.bind(this),this.onResize=this.onResize.bind(this),this.onScroll=this.onScroll.bind(this)}getTemplate(){const e=at(),r=e==="home"?"h1":"span",i=ve.map(({key:a,label:l,path:n})=>`<li><a class="navbar-item" href="${M}${n}"${e===a?' aria-current="page"':""}>${l}</a></li>`).join(""),o=ve.map(({key:a,label:l,path:n})=>`<a href="${M}${n}"${e===a?' aria-current="page"':""}>${l}</a>`).join(""),s=document.createElement("template");return s.innerHTML=`
      <a class="header-logo" href="${M}" aria-label="Mex Movie DB, ir al inicio">
        <${r} class="header-title" aria-hidden="true"></${r}>
      </a>

      <nav class="navbar-container" aria-label="Principal">
        <ul class="navbar">
          ${i}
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
        ${o}
        <span class="soon-label">Búsqueda · Próximamente</span>
        <span class="soon-label">Favoritos · Próximamente</span>
      </nav>

    <style>
      ${this.getStyles()};
    </style>
    `,s}getStyles(){return`
      :host {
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
        position: relative;
        display: inline-block;
        padding-block: 4px;
        letter-spacing: inherit;
        transition: transform 300ms, color 300ms;
      }

      .navbar-item[aria-current="page"] {
        color: var(--secondary-light-color);
      }

      .navbar-item[aria-current="page"]::after {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        bottom: -2px;
        height: 2px;
        border-radius: 999px;
        background-color: var(--secondary-light-color);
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

      .mobile-menu a[aria-current="page"] {
        color: var(--secondary-light-color);
        font-weight: 600;
        background: rgba(184, 183, 248, 0.1);
        box-shadow: inset 3px 0 0 var(--secondary-light-color);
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
        .navbar-item:hover {
          transform: scale(1.15);
          color: var(--secondary-light-color);
        }
        .navbar-item:active {
          transform: scale(1.20);
          color: var(--primary-dark-color);
        }
        .mobile-menu a:hover {
          color: var(--secondary-light-color);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        :host,
        .header-title,
        .navbar-item,
        .icon-btn svg {
          transition: none;
        }
      }
    `}render(){this.shadowRoot.innerHTML="",this.shadowRoot.appendChild(this.getTemplate().content.cloneNode(!0))}setResponsive(e){const r=this.shadowRoot.querySelector(e);r&&(r.textContent=window.innerWidth>768?"mex":"m")}onResize(){this.setResponsive(".header-title"),window.innerWidth>768&&this.toggleMobileMenu(!1)}onDocumentClick(e){e.composedPath().includes(this)||this.toggleMobileMenu(!1)}onScroll(){window.scrollY>=50?(this.classList.add("header-container--scrolled"),this.style.height="90px"):(this.classList.remove("header-container--scrolled"),this.style.height="120px")}toggleMobileMenu(e){const r=this.shadowRoot.querySelector(".mobile-menu-btn"),i=this.shadowRoot.querySelector(".mobile-menu"),o=e??i.hidden;i.hidden=!o,r.setAttribute("aria-expanded",String(o)),r.setAttribute("aria-label",o?"Cerrar menú":"Abrir menú")}onKeydown(e){const r=this.shadowRoot.querySelector(".mobile-menu");e.key==="Escape"&&!r.hidden&&(this.toggleMobileMenu(!1),this.shadowRoot.querySelector(".mobile-menu-btn").focus())}interaction(){this.shadowRoot.querySelector(".mobile-menu-btn").addEventListener("click",()=>this.toggleMobileMenu()),this.shadowRoot.querySelectorAll(".mobile-menu a").forEach(e=>e.addEventListener("click",()=>this.toggleMobileMenu(!1))),window.addEventListener("resize",this.onResize),window.addEventListener("scroll",this.onScroll,{passive:!0}),document.addEventListener("click",this.onDocumentClick),document.addEventListener("keydown",this.onKeydown)}connectedCallback(){this.render(),this.setResponsive(".header-title"),this.onScroll(),this.interaction()}disconnectedCallback(){window.removeEventListener("resize",this.onResize),window.removeEventListener("scroll",this.onScroll),document.removeEventListener("click",this.onDocumentClick),document.removeEventListener("keydown",this.onKeydown)}}const lt=6,ct=18,dt=6,ye=5,J="/mex-movie-db/";function ht(t,e){const r=J.endsWith("/")?J:`${J}/`;if(t!==null){const i=t.trim();return i?/^(?:https?:)?\/\/|^\/|^#/.test(i)?i:`${r}${i.replace(/^\.?\//,"")}`:null}return e?`${r}${e.replace(/^\//,"")}`:null}const F=class F extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.requestId=0,this.currentPage=1,this.totalPages=1,this.nextRank=1,this.isLoadingMore=!1,this.seenIds=new Set,this.genreMap=new Map,this.resizeObserver=null}get config(){return this.constructor.config}get isGrid(){return this.getAttribute("layout")==="grid"}get headingText(){var e;return((e=this.getAttribute("heading"))==null?void 0:e.trim())||this.config.heading}get headingTag(){return this.getAttribute("heading-level")==="1"?"h1":"h2"}get moreHref(){if(this.isGrid)return null;const e=this.hasAttribute("more-href")?this.getAttribute("more-href"):null;return ht(e,this.config.morePath)}connectedCallback(){var e;this.render(),this.section=this.shadowRoot.querySelector(".carousel-section"),this.list=this.shadowRoot.querySelector(".card-list"),this.status=this.shadowRoot.querySelector(".status"),this.loadMoreBtn=this.shadowRoot.querySelector(".load-more-btn"),this.loadMoreError=this.shadowRoot.querySelector(".load-more-error"),this.gridLive=this.shadowRoot.querySelector(".grid-live"),this.isGrid?(e=this.loadMoreBtn)==null||e.addEventListener("click",()=>this.loadMore()):this.bindScrollButtons(),this.load()}disconnectedCallback(){var e;(e=this.resizeObserver)==null||e.disconnect(),this.resizeObserver=null}createSkeletonItem(e=""){const r=document.createElement("li");return r.className=e?`card skeleton ${e}`:"card skeleton",r.setAttribute("aria-hidden","true"),r.innerHTML=`
      <div class="skeleton-card">
        <div class="skeleton-card__media"></div>
        <div class="skeleton-card__body">
          <span class="skeleton-card__line skeleton-card__line--title"></span>
          <span class="skeleton-card__line skeleton-card__line--meta"></span>
          <span class="skeleton-card__line skeleton-card__line--extra"></span>
        </div>
      </div>
    `,r}sortItems(e=[]){return this.config.sortByPopularity===!1?[...e]:[...e].sort((r,i)=>(i.popularity??0)-(r.popularity??0))}buildCards(e=[]){const r=this.sortItems(e),i=[];for(const o of r)(o==null?void 0:o.id)!=null&&this.seenIds.has(o.id)||((o==null?void 0:o.id)!=null&&this.seenIds.add(o.id),i.push(this.createCard(o,this.nextRank++,this.genreMap)));return i}syncLoadMoreVisibility(){var r;if(!this.loadMoreBtn)return;const e=this.isGrid&&((r=this.section)==null?void 0:r.dataset.state)==="ready"&&this.currentPage<this.totalPages;this.loadMoreBtn.hidden=!e}async load(){var r;const e=++this.requestId;this.currentPage=1,this.totalPages=1,this.nextRank=1,this.isLoadingMore=!1,this.seenIds.clear(),this.showLoading();try{const i=T(this.config.listPath,this.isGrid?{params:{page:1}}:void 0),o=this.config.genresPath?T(this.config.genresPath):Promise.resolve(null),[s,{data:a}]=await Promise.all([o,i]);if(!this.isConnected||e!==this.requestId)return;this.genreMap=new Map((((r=s==null?void 0:s.data)==null?void 0:r.genres)||[]).map(n=>[n.id,n.name])),this.currentPage=(a==null?void 0:a.page)||1,this.totalPages=Math.min((a==null?void 0:a.total_pages)||1,ye);const l=this.buildCards((a==null?void 0:a.results)||[]);this.list.replaceChildren(...l),l.length||(this.currentPage=this.totalPages),this.setState("ready"),this.syncLoadMoreVisibility(),this.isGrid||(this.list.scrollLeft=0,this.updateScrollButtons())}catch(i){if(!this.isConnected||e!==this.requestId)return;console.error(`[${this.localName}] ${this.config.errorText}`,i),this.showError()}}async loadMore(){if(!this.isGrid||this.isLoadingMore||this.currentPage>=this.totalPages)return;const e=this.requestId,r=this.currentPage+1;this.isLoadingMore=!0,this.loadMoreBtn&&(this.loadMoreBtn.disabled=!0,this.loadMoreBtn.textContent="Cargando…"),this.loadMoreError&&(this.loadMoreError.hidden=!0,this.loadMoreError.textContent="");const i=Array.from({length:dt},()=>this.createSkeletonItem("skeleton--more"));this.list.append(...i);try{const{data:o}=await T(this.config.listPath,{params:{page:r}});if(!this.isConnected||e!==this.requestId)return;i.forEach(a=>a.remove());const s=this.buildCards((o==null?void 0:o.results)||[]);if(this.list.append(...s),this.currentPage=r,this.totalPages=Math.min((o==null?void 0:o.total_pages)||r,ye),s.length||(this.currentPage=this.totalPages),this.gridLive){const a=this.config.mediaType==="person"?"personas":"títulos";this.gridLive.textContent=s.length>0?`Se cargaron ${s.length} ${a} más.`:"No hay más resultados disponibles."}}catch(o){if(!this.isConnected||e!==this.requestId)return;i.forEach(s=>s.remove()),console.error(`[${this.localName}] Error al cargar más resultados:`,o),this.loadMoreError&&(this.loadMoreError.textContent="No se pudieron cargar más resultados. Intenta de nuevo.",this.loadMoreError.hidden=!1)}finally{this.isConnected&&e===this.requestId&&(this.isLoadingMore=!1,this.loadMoreBtn&&(this.loadMoreBtn.disabled=!1,this.loadMoreBtn.textContent="Cargar más"),this.syncLoadMoreVisibility())}}setState(e){this.section.dataset.state=e,this.section.setAttribute("aria-busy",String(e==="loading"))}showLoading(){this.status.replaceChildren(),this.loadMoreBtn&&(this.loadMoreBtn.hidden=!0),this.loadMoreError&&(this.loadMoreError.hidden=!0,this.loadMoreError.textContent=""),this.gridLive&&(this.gridLive.textContent="");const e=this.isGrid?ct:lt,r=Array.from({length:e},()=>this.createSkeletonItem());this.list.replaceChildren(...r),this.setState("loading")}showError(){this.list.replaceChildren(),this.loadMoreBtn&&(this.loadMoreBtn.hidden=!0),this.status.innerHTML=`
      <div class="error" role="alert">
        <p>${h(this.config.errorText)}</p>
        <button class="retry-btn" type="button">Reintentar</button>
      </div>
    `,this.status.querySelector(".retry-btn").addEventListener("click",()=>this.load()),this.setState("error")}createCard(e,r,i){const o=e.title??e.name??"Sin título",s=h(o),a=B(e.release_date??e.first_air_date),n=Number.isFinite(e.vote_average)&&e.vote_average>0&&(e.vote_count===void 0||e.vote_count>0)?`<span class="media-card__rating"><span aria-hidden="true">★</span><span class="sr-only">Calificación</span> ${e.vote_average.toFixed(1)}</span>`:"Sin votos",c=a?`${h(a)} · ${n}`:n,d=(e.genre_ids||[]).map(u=>i.get(u)).filter(Boolean).slice(0,3),p=d.length?h(d.join(", ")):"",m=document.createElement("li");return m.className="card",m.innerHTML=`
      <button
        class="media-card"
        type="button"
        aria-label="Ver detalles de ${s}, número ${Number(r)}"
      >
        <div class="media-card__media">
          ${S(e.poster_path,{size:"w342",alt:o,className:"media-card__img",icon:"media",lazy:!0})}
          <span class="media-card__rank" aria-hidden="true">#${Number(r)}</span>
        </div>
        <div class="media-card__body">
          <span class="media-card__title">${s}</span>
          <span class="media-card__meta">${c}</span>
          ${p?`<span class="media-card__extra">${p}</span>`:""}
        </div>
      </button>
    `,m.querySelector(".media-card").addEventListener("click",()=>N(e.id,this.config.mediaType)),m}bindScrollButtons(){this.prevBtn=this.shadowRoot.querySelector(".row-btn.prev"),this.nextBtn=this.shadowRoot.querySelector(".row-btn.next"),!(!this.prevBtn||!this.nextBtn)&&(this.nextBtn.addEventListener("click",()=>this.list.scrollBy({left:this.list.clientWidth,behavior:"smooth"})),this.prevBtn.addEventListener("click",()=>this.list.scrollBy({left:-this.list.clientWidth,behavior:"smooth"})),this.updateScrollButtons=()=>{const r=this.list.scrollWidth-this.list.clientWidth;this.prevBtn.disabled=this.list.scrollLeft<=8,this.nextBtn.disabled=this.list.scrollLeft>=r-8},this.list.addEventListener("scroll",this.updateScrollButtons,{passive:!0}),this.resizeObserver=new ResizeObserver(this.updateScrollButtons),this.resizeObserver.observe(this.list))}render(){this.shadowRoot.innerHTML="",this.shadowRoot.appendChild(this.getTemplate().content.cloneNode(!0))}getTemplate(){const e=h(this.headingText),r=this.headingTag,i=r==="h1"?"carousel-heading carousel-heading--page":"carousel-heading",o=this.moreHref,s=o?`<a class="more-link" href="${h(o)}" aria-label="Ver todo en ${e}">Ver todo</a>`:"",a=this.isGrid?"":`
          <div class="header-actions">
            ${s}
            <!-- Mismos controles que el hero y las filas de la ventana de detalles -->
            <div class="row-controls">
              <button class="row-btn prev" type="button" aria-label="Anterior en ${e}">❮</button>
              <button class="row-btn next" type="button" aria-label="Siguiente en ${e}">❯</button>
            </div>
          </div>
        `,l=this.isGrid?`
          <div class="grid-footer">
            <p class="load-more-error" role="alert" hidden></p>
            <button class="load-more-btn" type="button" hidden>Cargar más</button>
            <div class="grid-live sr-only" aria-live="polite" aria-atomic="true"></div>
          </div>
        `:"",n=document.createElement("template");return n.innerHTML=`
      <section class="carousel-section ${this.isGrid?"carousel-section--grid":""}" data-state="loading" aria-busy="true" aria-labelledby="carousel-heading">
        <div class="carousel-header">
          <${r} id="carousel-heading" class="${i}">${e}</${r}>
          ${a}
        </div>
        <div class="carousel">
          <ul class="card-list"></ul>
        </div>
        <div class="status"></div>
        ${l}
      </section>
      <style>${F.styles}${this.constructor.extraStyles||""}</style>
    `,n}};E(F,"styles",`
    :host {
      display: flex;
      justify-content: center;
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    .carousel-section {
      width: 98%;
    }

    .carousel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.6rem;
      padding-block: 25px 4px;
      padding-inline: 5px;
    }

    .carousel-heading {
      margin: 0;
      font-size: clamp(1.6rem, 2vw, 2.4rem);
    }

    .carousel-heading--page {
      position: relative;
      padding-left: 1.4rem;
      font-size: clamp(2.4rem, 3vw, 3.6rem);
      font-weight: 700;
      letter-spacing: -0.02em;
      line-height: 1.15;
    }

    .carousel-heading--page::before {
      content: "";
      position: absolute;
      left: 0;
      top: 0.14em;
      bottom: 0.14em;
      width: 4px;
      border-radius: 2px;
      background: linear-gradient(180deg, var(--secondary-light-color), var(--tertiary-light-color));
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 1.4rem;
      flex-shrink: 0;
    }

    .more-link {
      display: inline-flex;
      align-items: center;
      padding: 0.45rem 1.1rem;
      border: 1px solid rgba(184, 183, 248, 0.24);
      border-radius: 999px;
      color: var(--primary-light-color);
      font-size: clamp(1.25rem, 1vw, 1.4rem);
      font-weight: 500;
      text-decoration: none;
      white-space: nowrap;
      transition: border-color 150ms ease, color 150ms ease, background-color 150ms ease;
    }

    .more-link:focus-visible {
      outline: 2px solid var(--secondary-light-color);
      outline-offset: 3px;
    }

    @media (hover: hover) {
      .more-link:hover {
        border-color: var(--secondary-light-color);
        background: rgba(184, 183, 248, 0.12);
        color: var(--secondary-light-color);
      }
    }

    .row-controls {
      display: flex;
      align-items: center;
      gap: 0.8rem;
      flex-shrink: 0;
    }

    ${V}

    .row-btn:disabled {
      opacity: 0.35;
      cursor: default;
      pointer-events: none;
    }

    .carousel {
      position: relative;
    }

    .card-list {
      display: flex;
      align-items: stretch;
      /* Espacio mínimo para no recortar el anillo de foco en los bordes */
      margin: 6px 0 0;
      padding: 4px 3px;
      gap: 1rem;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      scroll-behavior: smooth;
      list-style: none;

      /* Ocultar la barra de scroll */
      scrollbar-width: none;
    }

    .card-list::-webkit-scrollbar {
      display: none;
    }

    /* Default: 5 items */
    .card {
      position: relative;
      flex: 0 0 calc((100% - 4 * 1rem) / 5);
      box-sizing: border-box;
      scroll-snap-align: start;
    }

    /* ≤1200px: 3 items */
    @media (max-width: 1200px) {
      .card { flex-basis: calc((100% - 2 * 1rem) / 3); }
    }

    /* ≤768px: 2 items */
    @media (max-width: 768px) {
      .card { flex-basis: calc((100% - 1 * 1rem) / 2); }
    }

    /* Modo cuadrícula (páginas por sección) */
    .carousel-section--grid .carousel-header {
      padding-block: 2.8rem 1.2rem;
    }

    .carousel-section--grid .card-list {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 1.6rem 1.2rem;
      overflow-x: visible;
      scroll-snap-type: none;
      margin-top: 0;
    }

    .carousel-section--grid .card {
      flex: none;
      width: auto;
      scroll-snap-align: unset;
    }

    @media (max-width: 1440px) {
      .carousel-section--grid .card-list {
        grid-template-columns: repeat(5, minmax(0, 1fr));
      }
    }

    @media (max-width: 1200px) {
      .carousel-section--grid .card-list {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
    }

    @media (max-width: 900px) {
      .carousel-section--grid .card-list {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    @media (max-width: 600px) {
      .carousel-section--grid .card-list {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1.2rem 1rem;
      }
    }

    .grid-footer {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.2rem;
      padding-block: 2.8rem 4.8rem;
    }

    .load-more-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 4.2rem;
      padding: 0 2.6rem;
      border: 1px solid var(--secondary-light-color);
      border-radius: 0.6rem;
      background-color: var(--secondary-light-color);
      color: var(--primary-dark-color);
      font: inherit;
      font-size: 1.5rem;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 160ms ease, border-color 160ms ease, transform 160ms ease;
    }

    .load-more-btn[hidden],
    .load-more-error[hidden] {
      display: none;
    }

    .load-more-btn:disabled {
      opacity: 0.65;
      cursor: wait;
    }

    .load-more-btn:focus-visible {
      outline: 2px solid var(--primary-light-color);
      outline-offset: 3px;
    }

    @media (hover: hover) {
      .load-more-btn:not(:disabled):hover {
        background-color: var(--tertiary-light-color);
        border-color: var(--tertiary-light-color);
        transform: translateY(-1px);
      }
    }

    .load-more-error {
      margin: 0;
      font-size: 1.4rem;
      color: var(--primary-light-color);
      text-align: center;
    }

    /* Tarjeta unificada de carrusel */
    .media-card {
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

    button:focus-visible {
      outline: 2px solid var(--secondary-light-color);
      outline-offset: 3px;
    }

    .media-card:focus-visible {
      outline: 2px solid var(--secondary-light-color);
      outline-offset: 2px;
    }

    .media-card__media {
      position: relative;
      width: 100%;
      aspect-ratio: 2 / 3;
      overflow: hidden;
      background: #101226;
      flex-shrink: 0;
    }

    .media-card__img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 220ms ease;
    }

    .media-card__rank {
      position: absolute;
      top: 0.8rem;
      left: 0.8rem;
      padding: 0.35rem 0.85rem;
      border: 1px solid rgba(184, 183, 248, 0.35);
      border-radius: 0.6rem;
      background: rgba(11, 12, 26, 0.88);
      color: var(--primary-light-color);
      font-size: clamp(1.3rem, 1.1vw, 1.6rem);
      font-weight: 700;
      line-height: 1.2;
      font-variant-numeric: tabular-nums;
      pointer-events: none;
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

    .media-card__body {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      flex: 1;
      padding: 1.1rem 1.2rem 1.3rem;
    }

    .media-card__title {
      font-size: clamp(1.35rem, 1.15vw, 1.6rem);
      font-weight: 600;
      line-height: 1.25;
      color: var(--white);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      transition: color 160ms ease;
    }

    .media-card__meta {
      font-size: clamp(1.15rem, 0.95vw, 1.3rem);
      font-weight: 500;
      color: var(--secondary-light-color);
      line-height: 1.25;
      font-variant-numeric: tabular-nums;
    }

    .media-card__extra {
      margin-top: 0.15rem;
      font-size: clamp(1.15rem, 0.95vw, 1.28rem);
      line-height: 1.35;
      color: #b4b3cc;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
    }

    @media (hover: hover) {
      .media-card:hover {
        border-color: var(--secondary-light-color);
        background: rgba(23, 25, 52, 0.92);
      }

      .media-card:hover .media-card__title {
        color: var(--secondary-light-color);
      }

      .media-card:hover .media-card__img {
        transform: scale(1.03);
      }
    }

    .retry-btn {
      align-self: center;
      margin-block-start: 0.6em;
      padding: 0.5em 1.2em;
      border: none;
      border-radius: 0.4em;
      color: var(--primary-dark-color);
      background-color: var(--secondary-light-color);
      font: inherit;
      white-space: nowrap;
      cursor: pointer;
    }

    .retry-btn:hover {
      background-color: var(--tertiary-light-color);
    }

    /* Estado: cargando */
    .skeleton-card {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      border: 1px solid rgba(184, 183, 248, 0.12);
      border-radius: 0.8rem;
      overflow: hidden;
      background: rgba(16, 18, 38, 0.88);
    }

    .skeleton-card__media,
    .skeleton-card__line {
      background: linear-gradient(90deg, #16161c 25%, #262633 50%, #16161c 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s linear infinite;
    }

    .skeleton-card__media {
      width: 100%;
      aspect-ratio: 2 / 3;
      flex-shrink: 0;
    }

    .skeleton-card__body {
      display: flex;
      flex-direction: column;
      gap: 0.7rem;
      flex: 1;
      padding: 1.1rem 1.2rem 1.3rem;
    }

    .skeleton-card__line {
      display: block;
      border-radius: 0.4rem;
    }

    .skeleton-card__line--title {
      height: 1.8rem;
      width: 82%;
    }

    .skeleton-card__line--meta {
      height: 1.4rem;
      width: 52%;
    }

    .skeleton-card__line--extra {
      height: 1.4rem;
      width: 90%;
      margin-top: 0.15rem;
    }

    @keyframes shimmer {
      from { background-position: 200% 0; }
      to { background-position: -200% 0; }
    }

    /* Mientras carga, los controles ocupan su lugar (sin salto de layout) */
    [data-state="loading"] .row-controls {
      visibility: hidden;
    }

    [data-state="error"] .row-controls,
    [data-state="error"] .carousel {
      display: none;
    }

    /* Estado: error */
    .status:empty {
      display: none;
    }

    .error {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.2rem;
      padding: 4rem 2rem;
      font-size: 1.6rem;
      text-align: center;
    }

    @media (prefers-reduced-motion: reduce) {
      .skeleton-card__media,
      .skeleton-card__line {
        animation: none;
      }

      .card-list {
        scroll-behavior: auto;
      }

      .media-card,
      .media-card__img,
      .media-card__title,
      .more-link,
      .load-more-btn {
        transition: none;
      }

      .media-card:hover .media-card__img,
      .load-more-btn:not(:disabled):hover {
        transform: none;
      }
    }

    @media (width <= 480px) {
      .carousel-section:not(.carousel-section--grid) .carousel-header {
        padding-inline: 20px;
      }

      .header-actions {
        gap: 0.8rem;
      }
    }
  `);let O=F;class Me extends O{}E(Me,"config",{heading:"Top 20 Películas en Tendencias",mediaType:"movie",morePath:"peliculas/",genresPath:"/genre/movie/list",listPath:"/trending/movie/day",errorText:"No se pudieron cargar las películas en tendencia."});class Ae extends O{}E(Ae,"config",{heading:"Top 20 Series en Tendencias",mediaType:"tv",morePath:"series/",genresPath:"/genre/tv/list",listPath:"/trending/tv/day",errorText:"No se pudieron cargar las series en tendencia."});class se extends O{createCard(e){const r=e.name??"Sin nombre",i=h(r),o=h(D(e.known_for_department)),s=(e.known_for||[]).map(n=>(n==null?void 0:n.title)??(n==null?void 0:n.name)).filter(Boolean).slice(0,3),a=s.length?h(s.join(", ")):"",l=document.createElement("li");return l.className="card",l.innerHTML=`
      <button
        class="media-card"
        type="button"
        aria-label="Ver detalles de ${i}"
      >
        <div class="media-card__media">
          ${S(e.profile_path,{size:"w342",alt:r,className:"media-card__img",icon:"person",lazy:!0})}
        </div>
        <div class="media-card__body">
          <span class="media-card__title">${i}</span>
          ${o?`<span class="media-card__meta">${o}</span>`:""}
          ${a?`<span class="media-card__extra">Conocido por: ${a}</span>`:""}
        </div>
      </button>
    `,l.querySelector(".media-card").addEventListener("click",()=>N(e.id,this.config.mediaType)),l}}E(se,"config",{heading:"Personas en Tendencia",mediaType:"person",morePath:"personas/",listPath:"/trending/person/week",errorText:"No se pudieron cargar las personas en tendencia.",sortByPopularity:!1}),E(se,"extraStyles",`
    /* Encuadrar retratos hacia la parte superior para no cortar rostros */
    .media-card__img {
      object-position: center 20%;
    }
  `);const mt={Released:"Estrenada",Ended:"Finalizada","Returning Series":"En emisión","In Production":"En producción","Post Production":"En posproducción",Planned:"Planeada",Canceled:"Cancelada",Pilot:"Piloto",Rumored:"En rumores"},pt=new Set(["Writer","Screenplay","Story"]);function ut(t){return t?mt[t]??t:null}function Q(t=[],e=6){const r=new Set,i=[];for(const o of t){if(!(o!=null&&o.name))continue;const s=o.id??o.name;if(!r.has(s)&&(r.add(s),i.push(o.name),i.length>=e))break}return i}function gt(t,e){var i,o,s,a,l;if(e==="tv"){const n=((i=t.content_ratings)==null?void 0:i.results)||[],c=n.find(p=>{var m;return p.iso_3166_1==="MX"&&((m=p.rating)==null?void 0:m.trim())});if(c)return c.rating.trim();const d=n.find(p=>{var m;return p.iso_3166_1==="US"&&((m=p.rating)==null?void 0:m.trim())});return d?d.rating.trim():null}const r=((o=t.release_dates)==null?void 0:o.results)||[];for(const n of["MX","US"]){const c=r.find(p=>p.iso_3166_1===n),d=(l=(a=(s=c==null?void 0:c.release_dates)==null?void 0:s.find(p=>{var m;return(m=p.certification)==null?void 0:m.trim()}))==null?void 0:a.certification)==null?void 0:l.trim();if(d)return d}return null}function ft(t=[]){const e=t.filter(i=>(i==null?void 0:i.site)==="YouTube"&&i.type==="Trailer"&&/^[A-Za-z0-9_-]{6,20}$/.test(i.key??""));if(!e.length)return null;const r=i=>i.iso_639_1==="es"&&i.iso_3166_1==="MX"?0:i.iso_639_1==="es"?1:i.iso_639_1==="en"?2:3;return e.sort((i,o)=>{const s=r(i)-r(o);return s!==0?s:+!!o.official-+!!i.official}),e[0]}function bt(t){var s,a;const e=(a=(s=t["watch/providers"])==null?void 0:s.results)==null?void 0:a.MX;if(!e)return null;const r=(l=[])=>{const n=new Set;return l.filter(c=>!(c!=null&&c.provider_id)||n.has(c.provider_id)?!1:(n.add(c.provider_id),!0))},i=r(e.flatrate),o=r([...e.rent||[],...e.buy||[]]);return!i.length&&!o.length?null:{flatrate:i,rentBuy:o}}function vt(t,e){const{percent:r,hasVotes:i,votesLabel:o}=Se(t,e),s=20,a=2*Math.PI*s,l=i?a*(1-r/100):a;let n="rgba(184, 183, 248, 0.35)";return i&&(r>=70?n="var(--secondary-light-color)":r>=45?n="var(--primary-light-color)":n="#a389b8"),`
    <div class="score-block" aria-label="Calificación ${i?`${r}% con ${o}`:"sin votos"}">
      <div class="score-ring" aria-hidden="true">
        <svg viewBox="0 0 48 48">
          <circle class="score-ring__track" cx="24" cy="24" r="${s}" />
          <circle
            class="score-ring__fill"
            cx="24"
            cy="24"
            r="${s}"
            stroke="${n}"
            stroke-dasharray="${a.toFixed(2)}"
            stroke-dashoffset="${l.toFixed(2)}"
          />
        </svg>
        <span class="score-ring__value">${i?`${r}%`:"—"}</span>
      </div>
      <div class="score-meta">
        <span class="score-meta__label">Calificación</span>
        <span class="score-meta__votes">${h(o)}</span>
      </div>
    </div>
  `}function yt(t,e){var s;if(e){const a=Q(t.created_by,6);return a.length?`
      <section class="details-section" aria-labelledby="crew-heading">
        <h3 id="crew-heading" class="section-title">Equipo clave</h3>
        <dl class="crew-grid">
          <div class="crew-item">
            <dt>Creado por</dt>
            <dd>${a.map(h).join(", ")}</dd>
          </div>
        </dl>
      </section>
    `:""}const r=((s=t.credits)==null?void 0:s.crew)||[],i=Q(r.filter(a=>a.job==="Director"),4),o=Q(r.filter(a=>pt.has(a.job)),6);return!i.length&&!o.length?"":`
    <section class="details-section" aria-labelledby="crew-heading">
      <h3 id="crew-heading" class="section-title">Equipo clave</h3>
      <dl class="crew-grid">
        ${i.length?`
          <div class="crew-item">
            <dt>Dirección</dt>
            <dd>${i.map(h).join(", ")}</dd>
          </div>
        `:""}
        ${o.length?`
          <div class="crew-item">
            <dt>Guion</dt>
            <dd>${o.map(h).join(", ")}</dd>
          </div>
        `:""}
      </dl>
    </section>
  `}function wt(t){if(!t)return"";const e=(r,i)=>i.length?`
      <div class="provider-group">
        <span class="provider-group__label">${r}</span>
        <ul class="provider-list">
          ${i.map(o=>{const s=h(o.provider_name??"");return`
              <li class="provider-item" title="${s}">
                ${S(o.logo_path,{size:"w92",alt:s,className:"provider-logo",placeholderClass:"provider-logo--empty"})}
              </li>
            `}).join("")}
        </ul>
      </div>
    `:"";return`
    <section class="aside-block providers-block" aria-labelledby="providers-heading">
      <h3 id="providers-heading" class="aside-title">Dónde ver en México</h3>
      ${e("Streaming",t.flatrate)}
      ${e("Renta o compra",t.rentBuy)}
      <p class="providers-attribution">Datos de JustWatch</p>
    </section>
  `}function xt(t,e){var s,a,l;const i=(e?((s=t.aggregate_credits)==null?void 0:s.cast)??((a=t.credits)==null?void 0:a.cast)??[]:((l=t.credits)==null?void 0:l.cast)??[]).filter(n=>(n==null?void 0:n.name)&&Number.isFinite(Number(n.id))).slice(0,12);if(!i.length)return"";const o=i.map(n=>{const c=n.name,d=h(c),p=e?(n.roles||[]).map(b=>b.character).filter(Boolean).slice(0,2).join(" / ")||n.character||"":n.character||"",m=h(p);return`
      <li class="cast-item">
        <button
          class="cast-card"
          type="button"
          data-person-id="${Number(n.id)}"
          aria-label="Ver detalles de ${d}"
        >
          <div class="cast-card__media">
            ${S(n.profile_path,{size:"w185",alt:c,className:"cast-card__img",icon:"person",lazy:!0})}
          </div>
          <div class="cast-card__info">
            <span class="cast-card__name">${d}</span>
            ${m?`<span class="cast-card__role">${m}</span>`:""}
          </div>
        </button>
      </li>
    `}).join("");return ae({id:"cast",title:"Reparto principal",itemsHtml:o,className:"cast-section"})}function kt(t,e){var o;const r=(((o=t.recommendations)==null?void 0:o.results)||[]).filter(s=>s==null?void 0:s.id).slice(0,12);if(!r.length)return"";const i=r.map(s=>{const a=s.media_type==="tv"||s.media_type==="movie"?s.media_type:e;return Ce({id:s.id,mediaType:a,title:s.title??s.name??"Sin título",posterPath:s.poster_path,subtitle:B(s.release_date??s.first_air_date)})}).join("");return ae({id:"recommendations",title:"Recomendaciones",itemsHtml:i,className:"recommendations-section"})}function _t(t,e="movie"){var ce,de,he,me,pe;const r=e==="tv",i=t.title??t.name??"Sin título",o=t.original_title??t.original_name??"",s=h(i),a=!!(o&&o.trim()!==i.trim()),l=t.release_date??t.first_air_date,n=B(l),c=l?oe(l):null,d=gt(t,e),p=r?((ce=t.episode_run_time)==null?void 0:ce[0])??((de=t.last_episode_to_air)==null?void 0:de.runtime):t.runtime,m=Te(p),u=(t.genres||[]).filter(x=>x==null?void 0:x.name),b=(he=t.tagline)!=null&&he.trim()?h(t.tagline.trim()):"",g=(me=t.overview)!=null&&me.trim()?h(t.overview.trim()):"",f=ft((pe=t.videos)==null?void 0:pe.results),y=_(t.backdrop_path,"w1280"),v=ut(t.status),w=We(t.original_language),C=r?null:ue(t.budget),z=r?null:ue(t.revenue),R=(t.production_companies||[]).map(x=>x==null?void 0:x.name).filter(Boolean),K=bt(t),I=[a?{label:"Título original",value:o}:null,c?{label:r?"Primera emisión":"Estreno",value:c}:null,v?{label:"Estado",value:v}:null,w?{label:"Idioma original",value:w}:null,r&&t.number_of_seasons?{label:"Temporadas",value:String(t.number_of_seasons)}:null,r&&t.number_of_episodes?{label:"Episodios",value:String(t.number_of_episodes)}:null,C?{label:"Presupuesto",value:C}:null,z?{label:"Recaudación",value:z}:null,R.length?{label:"Productoras",value:R.join(", ")}:null].filter(Boolean),H=yt(t,r),le=wt(K),G=I.length>0||!!le,W=!!g||!!H,Re=xt(t,r),Ie=kt(t,e);return{titleText:i,trailerKey:(f==null?void 0:f.key)??null,trailerTitle:f!=null&&f.name?`${i} — ${f.name}`:`Tráiler de ${i}`,html:`
      <article class="media-view">
        <header class="hero">
          <div class="hero-backdrop${y?"":" hero-backdrop--empty"}">
            ${y?`<img class="hero-backdrop__img" src="${h(y)}" alt="" decoding="async" />`:""}
            <div class="hero-backdrop__scrim" aria-hidden="true"></div>
          </div>

          <div class="hero-inner">
            <div class="hero-grid">
              <div class="poster-frame">
                ${S(t.poster_path,{size:"w500",alt:`Póster de ${i}`,className:"poster-img",icon:"media",lazy:!1})}
              </div>

              <div class="hero-text">
                <div class="hero-heading">
                  <h2 id="details-title" class="media-title">
                    ${s}${n?` <span class="media-year">(${h(n)})</span>`:""}
                  </h2>
                </div>

                <div class="hero-extra">
                  ${d||m||u.length?`
                    <div class="meta-line">
                      ${d?`<span class="cert-badge">${h(d)}</span>`:""}
                      ${m?`<span class="meta-runtime">${h(m)}</span>`:""}
                      ${u.length?`
                        <ul class="genre-list" aria-label="Géneros">
                          ${u.map(x=>`<li class="genre-chip">${h(x.name)}</li>`).join("")}
                        </ul>
                      `:""}
                    </div>
                  `:""}

                  <div class="hero-actions">
                    ${vt(t.vote_average,t.vote_count)}
                    ${f?`
                      <button
                        class="trailer-btn"
                        type="button"
                        data-trailer-key="${h(f.key)}"
                        data-trailer-title="${h(f.name||i)}"
                      >
                        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M8 5.5v13l11-6.5-11-6.5z"/>
                        </svg>
                        <span>Ver tráiler</span>
                      </button>
                    `:""}
                  </div>

                  ${b?`<p class="media-tagline">“${b}”</p>`:""}
                </div>
              </div>
            </div>
          </div>
        </header>

        <div class="details-container">
          ${W||G?`
            <div class="dossier-grid${W&&G?"":" dossier-grid--single"}">
              ${W?`
                <div class="dossier-main">
                  ${g?`
                    <section class="details-section" aria-labelledby="overview-heading">
                      <h3 id="overview-heading" class="section-title">Sinopsis</h3>
                      <p class="overview-text">${g}</p>
                    </section>
                  `:""}
                  ${H}
                </div>
              `:""}

              ${G?`
                <aside class="dossier-aside" aria-label="Información adicional">
                  ${Ee({title:"Ficha técnica",headingId:"facts-heading",facts:I})}
                  ${le}
                </aside>
              `:""}
            </div>
          `:""}

          ${Re}
          ${Ie}
        </div>
      </article>
    `}}function $t(){return`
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
                <span class="sk-box sk-chip"></span>
              </div>
              <div class="sk-actions">
                <span class="sk-box sk-ring"></span>
                <span class="sk-box sk-btn"></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="details-container">
        <div class="dossier-grid">
          <div class="dossier-main">
            <div class="sk-box sk-heading"></div>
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
        </div>
        <div class="sk-cast-row">${Array.from({length:6},()=>`
    <div class="sk-cast-card">
      <div class="sk-box sk-cast-img"></div>
      <div class="sk-box sk-line sk-line--sm"></div>
      <div class="sk-box sk-line sk-line--xs"></div>
    </div>
  `).join("")}</div>
      </div>
    </div>
  `}const Tt=`
  .media-year {
    font-weight: 400;
    color: rgba(232, 221, 255, 0.72);
    font-variant-numeric: tabular-nums;
  }

  .meta-runtime {
    color: #d6d4ec;
    font-variant-numeric: tabular-nums;
  }

  .genre-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    list-style: none;
  }

  .genre-chip {
    padding: 0.35rem 1rem;
    border-radius: 999px;
    border: 1px solid rgba(184, 183, 248, 0.22);
    background: rgba(184, 183, 248, 0.1);
    color: var(--primary-light-color);
    font-size: 1.3rem;
    line-height: 1.2;
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2rem;
  }

  .score-block {
    display: inline-flex;
    align-items: center;
    gap: 1.1rem;
  }

  .score-ring {
    position: relative;
    width: 5.2rem;
    height: 5.2rem;
    flex-shrink: 0;
  }

  .score-ring svg {
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }

  .score-ring__track {
    fill: rgba(13, 15, 34, 0.85);
    stroke: rgba(184, 183, 248, 0.18);
    stroke-width: 3.5;
  }

  .score-ring__fill {
    fill: none;
    stroke-width: 3.5;
    stroke-linecap: round;
  }

  .score-ring__value {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-size: 1.35rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--white);
  }

  .score-meta {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }

  .score-meta__label {
    font-size: 1.35rem;
    font-weight: 600;
    color: var(--white);
  }

  .score-meta__votes {
    font-size: 1.25rem;
    color: #b4b3cc;
    font-variant-numeric: tabular-nums;
  }

  .trailer-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.8rem;
    padding: 1.05rem 2rem;
    border: none;
    border-radius: 999px;
    background: var(--secondary-light-color);
    color: var(--primary-dark-color);
    font: inherit;
    font-size: 1.45rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 150ms ease, transform 150ms ease;
  }

  .trailer-btn svg {
    width: 1.8rem;
    height: 1.8rem;
  }

  .trailer-btn:focus-visible {
    outline: 2px solid var(--primary-light-color);
    outline-offset: 3px;
  }

  @media (hover: hover) {
    .trailer-btn:hover {
      background: var(--tertiary-light-color);
      transform: translateY(-1px);
    }
  }

  .media-tagline {
    font-size: 1.55rem;
    font-style: italic;
    line-height: 1.45;
    color: rgba(232, 221, 255, 0.8);
    max-width: 65ch;
  }

  .crew-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(22rem, 1fr));
    gap: 1.6rem 2.8rem;
  }

  .crew-item dt {
    font-size: 1.3rem;
    font-weight: 500;
    color: #a9a8c4;
    margin-bottom: 0.35rem;
  }

  .crew-item dd {
    font-size: 1.55rem;
    font-weight: 500;
    color: var(--white);
    line-height: 1.4;
  }

  .providers-block {
    padding-top: 1.8rem;
    border-top: 1px solid rgba(184, 183, 248, 0.12);
  }

  .provider-group {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
  }

  .provider-group__label {
    font-size: 1.28rem;
    color: #a9a8c4;
  }

  .provider-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.9rem;
    list-style: none;
  }

  .provider-item {
    width: 4.2rem;
    height: 4.2rem;
    border-radius: 0.8rem;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: #101226;
  }

  .provider-logo {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .providers-attribution {
    font-size: 1.2rem;
    color: #9e9dba;
  }

  /* Reparto principal clicable */
  .cast-item {
    width: 14.5rem;
  }

  .cast-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.85rem;
    width: 100%;
    padding: 0;
    border: none;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .cast-card__media {
    width: 100%;
    aspect-ratio: 2 / 3;
    border-radius: 0.8rem;
    overflow: hidden;
    border: 1px solid rgba(184, 183, 248, 0.12);
    background: #101226;
    transition: border-color 160ms ease, transform 160ms ease;
  }

  .cast-card__img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
  }

  .cast-card__info {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .cast-card__name {
    font-size: 1.4rem;
    font-weight: 600;
    color: var(--white);
    line-height: 1.3;
    transition: color 160ms ease;
  }

  .cast-card__role {
    font-size: 1.28rem;
    color: #b4b3cc;
    line-height: 1.3;
  }

  .cast-card:focus-visible {
    outline: 2px solid var(--secondary-light-color);
    outline-offset: 4px;
    border-radius: 0.8rem;
  }

  @media (hover: hover) {
    .cast-card:hover .cast-card__media {
      border-color: var(--secondary-light-color);
      transform: translateY(-2px);
    }
    .cast-card:hover .cast-card__name {
      color: var(--secondary-light-color);
    }
  }

  @media (max-width: 768px) {
    .hero-actions {
      gap: 1.4rem;
    }

    .cast-item {
      width: 12rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .trailer-btn,
    .cast-card__media,
    .cast-card__name {
      transition: none;
    }
  }
`,St=new Set([10767,10763]),Ct=99,Be=/(?:^|[\s(/,;:])(?:self|himself|herself|themselves|[eé]l\s+mismo|ella\s+misma|s[ií]\s+mism[oa]|ellos\s+mismos)(?:$|[\s),/;:]|\s[-–—])|^\(?\s*(?:archive footage|material de archivo)\s*\)?(?:\s*\([^)]*\))?$/i,we=15,Et=new Intl.NumberFormat("es-MX"),Lt=[{key:"imdb_id",label:"IMDb",validate:t=>/^nm\d{1,12}$/.test(t),buildUrl:t=>`https://www.imdb.com/name/${encodeURIComponent(t)}`,icon:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5" stroke="currentColor" stroke-width="1.6"/><path d="M6.5 9.5v5M9.5 14.5v-5l1.75 2.75L13 9.5v5M16 9.5h1.5a1.5 1.5 0 0 1 0 3H16v-3Zm0 3h1.75a1.25 1.25 0 0 1 0 2H16v-2Z" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>'},{key:"instagram_id",label:"Instagram",validate:t=>/^@?[A-Za-z0-9._]{1,60}$/.test(t),buildUrl:t=>`https://www.instagram.com/${encodeURIComponent(t.replace(/^@/,""))}`,icon:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.6"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor"/></svg>'},{key:"twitter_id",label:"X",validate:t=>/^@?[A-Za-z0-9_]{1,60}$/.test(t),buildUrl:t=>`https://x.com/${encodeURIComponent(t.replace(/^@/,""))}`,icon:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 4.5 19.5 19.5M19.5 4.5 4.5 19.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>'},{key:"facebook_id",label:"Facebook",validate:t=>/^[A-Za-z0-9.]{1,100}$/.test(t),buildUrl:t=>`https://www.facebook.com/${encodeURIComponent(t)}`,icon:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 8H17V4.5h-2.5A4.5 4.5 0 0 0 10 9v2.5H7.5V15H10v5h3.5v-5H16l.75-3.5H13.5V9a1 1 0 0 1 1-1Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>'},{key:"tiktok_id",label:"TikTok",validate:t=>/^@?[A-Za-z0-9._]{1,60}$/.test(t),buildUrl:t=>`https://www.tiktok.com/@${encodeURIComponent(t.replace(/^@/,""))}`,icon:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 4.5v9.75a3.75 3.75 0 1 1-3-3.67M14.5 4.5a4.5 4.5 0 0 0 4.5 4.25" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'}];function xe(t){if(!t||typeof t!="string")return null;const e=t.match(/^(\d{4})-(\d{2})-(\d{2})$/);return e?{year:Number(e[1]),month:Number(e[2]),day:Number(e[3])}:null}function Mt(t,e){const r=xe(t);if(!r)return null;let i;if(e){if(i=xe(e),!i)return null}else{const s=new Date;i={year:s.getUTCFullYear(),month:s.getUTCMonth()+1,day:s.getUTCDate()}}let o=i.year-r.year;return(i.month<r.month||i.month===r.month&&i.day<r.day)&&(o-=1),o>=0&&o<=130?o:null}function P(t){return!!(t!=null&&t.id&&(t.media_type==="movie"||t.media_type==="tv"))}function ne(t){return(t.genre_ids||[]).some(e=>St.has(e))}function At(t){if(ne(t))return!0;const e=(t.character||"").trim();return!e&&(t.genre_ids||[]).includes(Ct)?!0:!!(e&&Be.test(e))}function Bt(t){const e=[...(t==null?void 0:t.cast)||[],...(t==null?void 0:t.crew)||[]].filter(o=>P(o)&&typeof o.backdrop_path=="string"&&o.backdrop_path.trim());if(!e.length)return null;const r=e.filter(o=>!ne(o)),i=r.length?r:e;return i.sort((o,s)=>(s.vote_count??0)-(o.vote_count??0)||(s.popularity??0)-(o.popularity??0)),_(i[0].backdrop_path,"w1280")}function Pt(t,e){const r=((t==null?void 0:t.cast)||[]).filter(P),i=((t==null?void 0:t.crew)||[]).filter(P);let o;if(!e||e==="Acting")o=r.length?r:i;else{const d=i.filter(p=>p.department===e);o=d.length?d:i.length?i:r}const s=o.filter(d=>!ne(d)),a=s.length?s:o,l=a.filter(d=>!Be.test(d.character||"")),n=l.length?l:a,c=new Map;for(const d of n){const p=`${d.media_type}:${d.id}`,m=c.get(p),u=(d.character||d.job||"").trim();m?(u&&!m._roles.includes(u)&&m._roles.push(u),(d.vote_count??0)>(m.vote_count??0)&&(m.vote_count=d.vote_count,m.popularity=d.popularity)):c.set(p,{...d,_roles:u?[u]:[]})}return[...c.values()].sort((d,p)=>(p.vote_count??0)-(d.vote_count??0)||(p.popularity??0)-(d.popularity??0)).slice(0,12)}function zt(t){const e=new Set;for(const r of[...(t==null?void 0:t.cast)||[],...(t==null?void 0:t.crew)||[]])P(r)&&e.add(`${r.media_type}:${r.id}`);return e.size}function Rt(t,e){if(!t)return[];const r=[];for(const i of Lt){const o=typeof t[i.key]=="string"?t[i.key].trim():"";!o||!i.validate(o)||r.push({label:i.label,url:i.buildUrl(o),icon:i.icon,ariaLabel:`${i.label} de ${e} (se abre en una pestaña nueva)`})}return r}function ee(t){const e=[...t.values()].sort((i,o)=>{const s=!i.year,a=!o.year;return s!==a?s?-1:1:!s&&i.date!==o.date?o.date.localeCompare(i.date):i.title.localeCompare(o.title,"es-MX")}),r=[];for(const i of e){const o=i.year||"Próximamente / Sin fecha",s=r.at(-1);!s||s.yearLabel!==o?r.push({yearLabel:o,entries:[i]}):s.entries.push(i)}return{count:e.length,groups:r}}function It(t,e){const r=new Map,i=new Map,o=new Map,s=(n,c,d)=>{const p=`${c.media_type}:${c.id}`,m=c.release_date??c.first_air_date??"",u=c.title??c.name??"Sin título",b=(d==null?void 0:d.trim())||"";let g=n.get(p);g?!g.date&&m&&(g.date=m,g.year=B(m)):(g={id:Number(c.id),mediaType:c.media_type,title:u,date:m,year:B(m),roles:[]},n.set(p,g)),b&&!g.roles.includes(b)&&g.roles.push(b)};for(const n of(t==null?void 0:t.cast)||[]){if(!P(n))continue;const c=At(n)?i:r;s(c,n,n.character)}for(const n of(t==null?void 0:t.crew)||[]){if(!P(n))continue;const c=n.department||"Crew";o.has(c)||o.set(c,new Map),s(o.get(c),n,n.job)}const a=[];if(r.size>0||i.size>0){const n=ee(r),c=ee(i),d=n.count===0&&c.count>0;a.push({key:"Acting",label:D("Acting"),count:d?c.count:n.count,secondaryCount:!d&&c.count>0?c.count:0,realCount:n.count,groups:d?c.groups:n.groups,selfCount:d?0:c.count,selfGroups:d?[]:c.groups})}for(const[n,c]of o.entries()){const{count:d,groups:p}=ee(c);a.push({key:n,label:D(n),count:d,secondaryCount:0,realCount:d,groups:p,selfCount:0,selfGroups:[]})}const l=n=>n.key==="Acting"&&n.realCount===0&&e!=="Acting";return a.sort((n,c)=>{const d=l(n),p=l(c);if(d!==p)return d?1:-1;if(e){if(n.key===e&&c.key!==e)return-1;if(c.key===e&&n.key!==e)return 1}return c.count-n.count||n.label.localeCompare(c.label,"es-MX")}),a}function Ht(t,e){var l;const r=((l=t.biography)==null?void 0:l.trim())||"",i=r?"":(e==null?void 0:e.trim())||"",o=r||i;if(!o)return"";const s=o.split(/\n{2,}/).map(n=>n.trim()).filter(Boolean).map(n=>`<p>${h(n).replaceAll(`
`,"<br />")}</p>`).join(""),a=o.length>420||o.split(`
`).length>6;return`
    <section class="details-section" aria-labelledby="bio-heading">
      <h3 id="bio-heading" class="section-title">Biografía</h3>
      ${i?'<p class="bio-lang-note">Biografía disponible solo en inglés</p>':""}
      <div id="person-bio-text" class="bio-text${a?" bio-text--clamped":""}">
        ${s}
      </div>
      ${a?`
        <button
          class="bio-toggle-btn"
          type="button"
          aria-expanded="false"
          aria-controls="person-bio-text"
        >
          Leer más
        </button>
      `:""}
    </section>
  `}function qt(t){return t.length?`
    <section class="aside-block external-links-block" aria-labelledby="links-heading">
      <h3 id="links-heading" class="aside-title">Enlaces externos</h3>
      <ul class="external-links-list">
        ${t.map(e=>`
          <li>
            <a
              class="external-link"
              href="${h(e.url)}"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="${h(e.ariaLabel)}"
            >
              ${e.icon}
              <span>${h(e.label)}</span>
            </a>
          </li>
        `).join("")}
      </ul>
    </section>
  `:""}function Nt(t,e){const r=Pt(t,e);if(!r.length)return"";const i=r.map(o=>Ce({id:o.id,mediaType:o.media_type,title:o.title??o.name??"Sin título",posterPath:o.poster_path,subtitle:o._roles.slice(0,2).join(" / ")})).join("");return ae({id:"known-for",title:"Conocido por",itemsHtml:i,className:"known-for-section"})}function ke(t,{isActing:e=!1,previewLimit:r=1/0,headingTag:i="h4"}={}){let o=0;return`
    <div class="filmo-groups">
      ${t.map(a=>{const l=o>=r,n=a.entries.map((c,d)=>{const p=o>=r&&!l;o+=1;const m=c.roles.join(", ");let u="";m&&(u=e&&!m.startsWith("(")?`<span class="filmo-role"><span class="filmo-role__prefix">como</span> ${h(m)}</span>`:`<span class="filmo-role">${h(m)}</span>`);const b=c.mediaType==="tv"?"Serie":"Película";return`
            <li class="filmo-row"${p?" data-filmo-extra hidden":""}>
              ${d===0?`<span class="filmo-year" title="${h(a.yearLabel)}">${h(c.year||"—")}</span>`:'<span class="filmo-year" aria-hidden="true"></span>'}
              <div class="filmo-main">
                <button
                  class="filmo-title-btn"
                  type="button"
                  data-rec-id="${c.id}"
                  data-rec-type="${h(c.mediaType)}"
                >
                  ${h(c.title)}
                </button>
                ${u}
              </div>
              <span class="filmo-type">${b}</span>
            </li>
          `}).join("");return`
        <div class="filmo-year-group"${l?" data-filmo-extra hidden":""}>
          <${i} class="filmo-year-heading">${h(a.yearLabel)}</${i}>
          <ul class="filmo-list">
            ${n}
          </ul>
        </div>
      `}).join("")}
    </div>
  `}function Ot(t,e){const r=It(t,e);if(!r.length)return"";const i=r.map((s,a)=>{const l=s.secondaryCount>0,n=l?`${s.label}: ${s.count} papeles y ${s.secondaryCount} apariciones como sí mismo/a`:`${s.label}: ${s.count}`;return`
        <button
          class="filmo-filter-btn"
          type="button"
          data-dept="${h(s.key)}"
          aria-pressed="${a===0?"true":"false"}"
          aria-label="${h(n)}"
          ${l?`title="${h(`${s.count} papeles y ${s.secondaryCount} apariciones como sí mismo/a`)}"`:""}
        >
          <span>${h(s.label)}</span>
          <span class="filmo-filter-count">${s.count}</span>
          ${l?`<span class="filmo-filter-subcount">+${s.secondaryCount}</span>`:""}
        </button>
      `}).join(""),o=r.map((s,a)=>{const l=s.key==="Acting",n=ke(s.groups,{isActing:l,previewLimit:we,headingTag:"h4"}),c=s.selfCount>0?`
          <div class="filmo-self-block">
            <h4 class="filmo-self-heading">
              <button
                class="filmo-self-toggle"
                type="button"
                aria-expanded="false"
                aria-controls="filmo-self-panel"
              >
                <span class="filmo-self-toggle__label">Apariciones como sí mismo/a (${s.selfCount})</span>
                <svg class="filmo-self-toggle__chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M6 9.5 12 15.5 18 9.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </h4>
            <div id="filmo-self-panel" class="filmo-self-content" hidden>
              ${ke(s.selfGroups,{isActing:!0,previewLimit:1/0,headingTag:"h5"})}
            </div>
          </div>
        `:"";return`
        <div class="filmo-panel" data-dept-panel="${h(s.key)}"${a===0?"":" hidden"}>
          ${n}
          ${s.count>we?`
            <button
              class="filmo-more-btn"
              type="button"
              aria-expanded="false"
            >
              Ver toda la filmografía (${s.count})
            </button>
          `:""}
          ${c}
        </div>
      `}).join("");return`
    <section class="details-section filmo-section" aria-labelledby="filmography-heading">
      <div class="filmo-header">
        <h3 id="filmography-heading" class="section-title">Filmografía</h3>
        <div class="filmo-filters" role="group" aria-label="Filtrar filmografía por departamento">
          ${i}
        </div>
      </div>
      ${o}
    </section>
  `}function jt(t,e=null){var I;const r=t.name??"Sin nombre",i=h(r),o=D(t.known_for_department),s=Mt(t.birthday,t.deathday),a=s!==null?t.deathday?`${s} años al morir`:`${s} años`:"",l=((I=t.place_of_birth)==null?void 0:I.trim())||"",n=Bt(t.combined_credits),c=Ht(t,e),d=t.birthday?oe(t.birthday):"",p=d&&d!=="—"?s!==null&&!t.deathday?`${d} (${s} años)`:d:"",m=t.deathday?oe(t.deathday):"",u=m&&m!=="—"?s!==null?`${m} (${s} años al morir)`:m:"",b=(t.also_known_as||[]).map(H=>typeof H=="string"?H.trim():"").filter(Boolean).slice(0,3),g=zt(t.combined_credits),f=[o?{label:"Conocido por",value:o}:null,p?{label:"Nacimiento",value:p}:null,u?{label:"Fallecimiento",value:u}:null,l?{label:"Lugar de nacimiento",value:l}:null,b.length?{label:"También conocido como",value:b.join(", ")}:null,g>0?{label:"Créditos totales",value:Et.format(g)}:null].filter(Boolean),y=qt(Rt(t.external_ids,r)),v=Nt(t.combined_credits,t.known_for_department),w=Ot(t.combined_credits,t.known_for_department),C=f.length>0||!!y,z=!!(c||v),R=z&&C,K=!!(c&&v&&R);return{titleText:r,html:`
      <article class="media-view person-view">
        <header class="hero">
          <div class="hero-backdrop${n?"":" hero-backdrop--empty"}">
            ${n?`<img class="hero-backdrop__img" src="${h(n)}" alt="" decoding="async" />`:""}
            <div class="hero-backdrop__scrim" aria-hidden="true"></div>
          </div>

          <div class="hero-inner">
            <div class="hero-grid">
              <div class="poster-frame">
                ${S(t.profile_path,{size:"h632",alt:`Foto de ${r}`,className:"poster-img person-portrait",icon:"person",lazy:!1})}
              </div>

              <div class="hero-text">
                <div class="hero-heading">
                  <h2 id="details-title" class="media-title">${i}</h2>
                </div>

                ${o||a||l?`
                  <div class="hero-extra">
                    <div class="meta-line">
                      ${o?`<span class="cert-badge">${h(o)}</span>`:""}
                      ${a?`<span class="person-meta-item">${h(a)}</span>`:""}
                      ${l?`<span class="person-meta-item">${h(l)}</span>`:""}
                    </div>
                  </div>
                `:""}
              </div>
            </div>
          </div>
        </header>

        <div class="details-container">
          ${z||C?`
            <div class="dossier-grid person-dossier-grid${R?" person-dossier-grid--split":" dossier-grid--single"}${K?" person-dossier-grid--two-rows":""}">
              ${c?`
                <div class="person-bio-slot">
                  ${c}
                </div>
              `:""}

              ${C?`
                <aside class="dossier-aside" aria-label="Datos personales">
                  ${Ee({title:"Datos personales",headingId:"personal-facts-heading",facts:f})}
                  ${y}
                </aside>
              `:""}

              ${v?`
                <div class="person-known-slot">
                  ${v}
                </div>
              `:""}
            </div>
          `:""}

          ${w}
        </div>
      </article>
    `}}function Dt(t){const e=t.querySelector(".bio-toggle-btn"),r=t.querySelector("#person-bio-text");e&&r&&e.addEventListener("click",()=>{const n=!(e.getAttribute("aria-expanded")==="true");e.setAttribute("aria-expanded",String(n)),e.textContent=n?"Leer menos":"Leer más",r.classList.toggle("bio-text--clamped",!n)});const i=[...t.querySelectorAll(".filmo-filter-btn[data-dept]")],o=[...t.querySelectorAll(".filmo-panel[data-dept-panel]")];i.forEach(l=>{l.addEventListener("click",()=>{const n=l.dataset.dept;i.forEach(c=>{c.setAttribute("aria-pressed",String(c.dataset.dept===n))}),o.forEach(c=>{c.hidden=c.dataset.deptPanel!==n})})}),o.forEach(l=>{const n=l.querySelector(".filmo-more-btn");if(!n)return;const c=n.textContent.match(/\((\d+)\)/),d=c?c[1]:"";n.addEventListener("click",()=>{const m=!(n.getAttribute("aria-expanded")==="true");n.setAttribute("aria-expanded",String(m)),n.textContent=m?"Mostrar menos":`Ver toda la filmografía${d?` (${d})`:""}`,l.querySelectorAll("[data-filmo-extra]").forEach(u=>{u.hidden=!m})})});const s=t.querySelector(".filmo-self-toggle"),a=t.querySelector("#filmo-self-panel");s&&a&&s.addEventListener("click",()=>{const n=!(s.getAttribute("aria-expanded")==="true");s.setAttribute("aria-expanded",String(n)),a.hidden=!n})}function Ut(){return`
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
            <div class="sk-cast-row">${Array.from({length:6},()=>`
    <div class="sk-cast-card">
      <div class="sk-box sk-cast-img"></div>
      <div class="sk-box sk-line sk-line--sm"></div>
      <div class="sk-box sk-line sk-line--xs"></div>
    </div>
  `).join("")}</div>
          </div>
        </div>
      </div>
    </div>
  `}const Ft=`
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
`,Vt='a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])',_e={movie:"credits,videos,recommendations,watch/providers,release_dates",tv:"aggregate_credits,videos,recommendations,watch/providers,content_ratings",person:"combined_credits,external_ids,images"};class Kt extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.requestId=0,this.pendingLoad=!1,this.currentMediaType="movie",this.trailerTrigger=null,this.onKeydown=this.onKeydown.bind(this)}static get observedAttributes(){return["movie-id","media-type"]}attributeChangedCallback(e,r,i){r!==i&&this.isConnected&&!this.pendingLoad&&(this.pendingLoad=!0,queueMicrotask(()=>{this.pendingLoad&&this.isConnected&&this.loadMovieDetails()}))}connectedCallback(){this.render(),document.documentElement.classList.add("modal-open"),document.addEventListener("keydown",this.onKeydown),this.dialog=this.shadowRoot.querySelector(".dialog"),this.scrollContainer=this.shadowRoot.querySelector(".backdrop"),this.panel=this.shadowRoot.querySelector(".panel"),this.closeButton=this.shadowRoot.querySelector(".close-btn"),this.trailerOverlay=this.shadowRoot.querySelector(".trailer-overlay"),this.trailerFrameWrap=this.shadowRoot.querySelector(".trailer-frame-wrap"),this.trailerCloseBtn=this.shadowRoot.querySelector(".trailer-close-btn"),this.closeButton.addEventListener("click",()=>Y()),this.trailerCloseBtn.addEventListener("click",()=>this.closeTrailer()),this.scrollContainer.addEventListener("click",e=>{(e.target===e.currentTarget||e.target.classList.contains("panel")||e.target.classList.contains("media-view"))&&Y()}),this.trailerOverlay.addEventListener("click",e=>{e.target===e.currentTarget&&this.closeTrailer()}),this.panel.addEventListener("click",e=>{const r=e.target.closest(".trailer-btn[data-trailer-key]");if(r){this.openTrailer(r.dataset.trailerKey,r.dataset.trailerTitle,r);return}const i=e.target.closest(".cast-card[data-person-id]");if(i){N(i.dataset.personId,"person");return}const o=e.target.closest("[data-rec-id]");if(o){const s=o.dataset.recId,a=o.dataset.recType||this.currentMediaType;N(s,a)}}),this.closeButton.focus(),this.loadMovieDetails()}disconnectedCallback(){this.closeTrailer({restoreFocus:!1}),document.documentElement.classList.remove("modal-open"),document.removeEventListener("keydown",this.onKeydown)}isTrailerOpen(){return!!(this.trailerOverlay&&!this.trailerOverlay.hidden)}openTrailer(e,r,i){if(!e||!/^[A-Za-z0-9_-]{6,20}$/.test(e))return;this.trailerTrigger=i||null;const o=h(r||"Tráiler");this.trailerFrameWrap.innerHTML=`
      <iframe
        src="https://www.youtube-nocookie.com/embed/${h(e)}?autoplay=1"
        title="${o}"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowfullscreen
      ></iframe>
    `,this.trailerOverlay.hidden=!1,this.trailerCloseBtn.focus()}closeTrailer({restoreFocus:e=!0}={}){var r;!this.trailerOverlay||this.trailerOverlay.hidden||(this.trailerFrameWrap.replaceChildren(),this.trailerOverlay.hidden=!0,e&&((r=this.trailerTrigger)!=null&&r.isConnected)&&this.trailerTrigger.focus(),this.trailerTrigger=null)}onKeydown(e){if(e.key==="Escape"){e.preventDefault(),this.isTrailerOpen()?this.closeTrailer():Y();return}if(e.key!=="Tab")return;const r=this.isTrailerOpen()?this.trailerOverlay:this.dialog,i=[...r.querySelectorAll(Vt)].filter(l=>!l.closest("[hidden]"));if(!i.length)return;const o=i[0],s=i.at(-1),a=this.shadowRoot.activeElement;e.shiftKey&&(a===o||!a||!r.contains(a))?(e.preventDefault(),s.focus()):!e.shiftKey&&(a===s||!a||!r.contains(a))&&(e.preventDefault(),o.focus())}async loadMovieDetails(){var a,l;this.pendingLoad=!1;const e=this.getAttribute("movie-id"),r=this.getAttribute("media-type")??"movie";if(!e)return;this.currentMediaType=r,this.closeTrailer({restoreFocus:!1}),this.scrollContainer&&(this.scrollContainer.scrollTop=0);const i=++this.requestId;this.renderLoading(r);const o=_e[r]??_e.movie,s=r==="person"?{append_to_response:o}:{append_to_response:o,include_video_language:"es,en,null"};try{const{data:n}=await T(`/${r}/${e}`,{params:s});if(i!==this.requestId)return;let c=null;if(r==="person"&&!((a=n.biography)!=null&&a.trim()))try{const{data:d}=await T(`/person/${e}`,{params:{language:"en-US"}});if(i!==this.requestId)return;(l=d==null?void 0:d.biography)!=null&&l.trim()&&(c=d.biography.trim())}catch{}if(i!==this.requestId)return;this.renderMovieDetails(n,r,c)}catch(n){if(i!==this.requestId)return;console.error(`[detalles] No se pudo cargar ${r} ${e}:`,n),this.renderError()}}renderLoading(e=this.currentMediaType){this.dialog.setAttribute("aria-busy","true"),this.dialog.removeAttribute("aria-labelledby"),this.panel.innerHTML=e==="person"?Ut():$t()}renderError(){this.dialog.removeAttribute("aria-busy"),this.dialog.removeAttribute("aria-labelledby"),this.panel.innerHTML=`
      <div class="state" role="alert">
        <p>No se pudieron cargar los detalles. Revisa tu conexión e inténtalo de nuevo.</p>
        <button class="retry-btn" type="button">Reintentar</button>
      </div>
    `,this.panel.querySelector(".retry-btn").addEventListener("click",()=>this.loadMovieDetails())}renderMovieDetails(e,r="movie",i=null){const{html:o}=r==="person"?jt(e,i):_t(e,r);this.dialog.removeAttribute("aria-busy"),this.dialog.setAttribute("aria-labelledby","details-title"),this.panel.innerHTML=o,r==="person"&&Dt(this.panel),Ye(this.panel)}getTemplate(){const e=document.createElement("template");return e.innerHTML=`
      <div class="dialog" role="dialog" aria-modal="true" aria-label="Detalles">
        <button class="close-btn" type="button" aria-label="Cerrar detalles">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M6.75 6.75L17.25 17.25M17.25 6.75L6.75 17.25" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>

        <div class="backdrop">
          <section class="panel"></section>
        </div>

        <div class="trailer-overlay" role="dialog" aria-modal="true" aria-label="Reproductor de tráiler" hidden>
          <div class="trailer-stage">
            <button class="trailer-close-btn" type="button" aria-label="Cerrar tráiler">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M6.75 6.75L17.25 17.25M17.25 6.75L6.75 17.25" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
            <div class="trailer-frame-wrap"></div>
          </div>
        </div>
      </div>
      <style>${this.getStyles()}</style>
    `,e}getStyles(){return`
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      :host {
        position: fixed;
        inset: 0;
        z-index: 7;
        background-color: #090a16;
        color: var(--white);
      }

      .dialog {
        position: relative;
        width: 100%;
        height: 100%;
      }

      .backdrop {
        position: absolute;
        inset: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
        background-color: #090a16;
      }

      .panel {
        width: 100%;
        min-height: 100%;
      }

      .close-btn {
        position: absolute;
        top: 2rem;
        right: 2.8rem;
        z-index: 4;
        display: grid;
        place-items: center;
        width: 4.2rem;
        height: 4.2rem;
        border: 1px solid rgba(232, 221, 255, 0.22);
        border-radius: 50%;
        color: var(--white);
        background: rgba(9, 10, 22, 0.72);
        backdrop-filter: blur(8px);
        cursor: pointer;
        transition: transform 150ms ease-out, border-color 150ms ease, background-color 150ms ease;
      }

      .close-btn:focus-visible,
      .retry-btn:focus-visible,
      .trailer-close-btn:focus-visible {
        outline: 2px solid var(--secondary-light-color);
        outline-offset: 3px;
      }

      /* Estado de error */
      .state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1.8rem;
        min-height: 70vh;
        padding: 4rem 2rem;
        font-size: 1.6rem;
        text-align: center;
      }

      .retry-btn {
        padding: 0.9rem 2.2rem;
        border: none;
        border-radius: 999px;
        font: inherit;
        font-weight: 600;
        color: var(--primary-dark-color);
        background-color: var(--secondary-light-color);
        cursor: pointer;
      }

      /* Overlay de tráiler */
      .trailer-overlay[hidden] {
        display: none;
      }

      .trailer-overlay {
        position: fixed;
        inset: 0;
        z-index: 6;
        display: grid;
        place-items: center;
        padding: 2.4rem;
        background: rgba(5, 6, 14, 0.88);
        backdrop-filter: blur(8px);
      }

      .trailer-stage {
        position: relative;
        width: min(96rem, 100%);
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 1.2rem;
      }

      .trailer-close-btn {
        display: grid;
        place-items: center;
        width: 4rem;
        height: 4rem;
        border: 1px solid rgba(232, 221, 255, 0.26);
        border-radius: 50%;
        color: var(--white);
        background: rgba(23, 25, 52, 0.9);
        cursor: pointer;
      }

      .trailer-frame-wrap {
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 1rem;
        overflow: hidden;
        border: 1px solid rgba(184, 183, 248, 0.2);
        background: #000;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.8);
      }

      .trailer-frame-wrap iframe {
        display: block;
        width: 100%;
        height: 100%;
        border: 0;
      }

      @media (hover: hover) {
        .close-btn:hover,
        .trailer-close-btn:hover {
          border-color: var(--secondary-light-color);
          background: rgba(23, 25, 52, 0.92);
          transform: scale(1.06);
        }
        .retry-btn:hover {
          background-color: var(--tertiary-light-color);
        }
      }

      @media (max-width: 768px) {
        .close-btn {
          top: 1.2rem;
          right: 1.2rem;
          width: 3.8rem;
          height: 3.8rem;
        }

        .trailer-overlay {
          padding: 1.2rem;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .close-btn {
          transition: none;
        }
      }

      ${Xe}
      ${Tt}
      ${Ft}
    `}render(){this.shadowRoot.innerHTML="",this.shadowRoot.appendChild(this.getTemplate().content.cloneNode(!0))}}const te="/mex-movie-db/",A=te.endsWith("/")?te:`${te}/`,Pe="https://github.com/ruizamdev/mex-movie-db",ze="https://ruizamdev.github.io/ruizam",Gt=[{key:"home",label:"Inicio",path:""},{key:"peliculas",label:"Películas",path:"peliculas/"},{key:"series",label:"Series",path:"series/"},{key:"personas",label:"Personas",path:"personas/"}],Wt=`
  <svg class="link-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/>
  </svg>
`,Yt=[{href:"https://github.com/ruizamdev",label:"@ruizamdev",iconHtml:Wt},{href:ze,label:"Portafolio"},{href:Pe,label:"Código fuente del sitio"}];function Xt(t=window.location.pathname){const e=A.slice(0,-1);let r="";return t.startsWith(A)?r=t.slice(A.length):e&&t===e?r="":r=t.replace(/^\//,""),r=r.replace(/\/index\.html$/,"").replace(/^index\.html$/,"").replace(/\/+$/,""),r==="peliculas"?"peliculas":r==="series"?"series":r==="personas"?"personas":"home"}function q({href:t,label:e,className:r="footer-link",iconHtml:i=""}){return`
    <a class="${r}" href="${t}" target="_blank" rel="noopener noreferrer">
      ${i}<span>${e}</span><span class="sr-only"> (abre en una pestaña nueva)</span>
    </a>
  `}class Zt extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.onBackToTop=this.onBackToTop.bind(this)}getTemplate(){const e=Xt(),r=new Date().getFullYear(),i=Gt.map(({key:d,label:p,path:m})=>`<li><a class="footer-link" href="${A}${m}"${e===d?' aria-current="page"':""}>${p}</a></li>`).join(""),o=Yt.map(d=>`<li>${q(d)}</li>`).join(""),s=q({href:"https://www.themoviedb.org",label:"The Movie Database (TMDB)",className:"inline-link"}),a=q({href:"https://www.justwatch.com",label:"JustWatch",className:"inline-link"}),l=q({href:ze,label:"@ruizamdev",className:"inline-link inline-link--strong"}),n=q({href:`${Pe}/blob/master/LICENSE`,label:"MIT",className:"inline-link"}),c=document.createElement("template");return c.innerHTML=`
      <style>
        ${this.getStyles()}
      </style>

      <div class="footer-shell">
        <div class="footer-grid">
          <div class="footer-brand">
            <a class="footer-logo" href="${A}" aria-label="Mex Movie DB, ir al inicio">
              <span class="footer-logo__mark" aria-hidden="true">mex</span>
            </a>
            <p class="footer-tagline">Descubre las películas, series y personas en tendencia.</p>
          </div>

          <nav class="footer-col" aria-labelledby="footer-explore-title">
            <h2 id="footer-explore-title" class="footer-heading">Explorar</h2>
            <ul class="footer-list">
              ${i}
            </ul>
          </nav>

          <div class="footer-col" aria-labelledby="footer-author-title">
            <h2 id="footer-author-title" class="footer-heading">Autor</h2>
            <ul class="footer-list">
              ${o}
            </ul>
          </div>

          <section class="footer-col footer-credits" aria-labelledby="footer-credits-title">
            <h2 id="footer-credits-title" class="footer-heading">Créditos de datos</h2>
            <div class="credits-box">
              <!-- Logo oficial de TMDB (atribución requerida); archivo en public/images -->
              <a
                class="credits-logo"
                href="https://www.themoviedb.org"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src="${A}images/tmdb-logo.svg"
                  alt="The Movie Database (TMDB) (abre en una pestaña nueva)"
                  width="164"
                  height="21"
                  loading="lazy"
                  decoding="async"
                />
              </a>
              <p class="credits-text">
                Datos de películas, series y personas obtenidos de la API de ${s}.
              </p>
              <p class="credits-notice">
                Este sitio utiliza la API de TMDB, pero no está respaldado ni certificado por TMDB.
              </p>
              <p class="credits-streaming">
                Disponibilidad en plataformas de streaming: ${a}
              </p>
            </div>
          </section>
        </div>

        <div class="footer-bottom">
          <p class="footer-made">
            Made with <span role="img" aria-label="amor">❤️</span> from <span role="img" aria-label="México">🇲🇽</span> by <strong>${l}</strong>
          </p>

          <div class="footer-meta">
            <p class="footer-copy">© ${r} Mex Movie DB · Licencia ${n}</p>
            <button
              class="row-btn back-to-top"
              type="button"
              aria-label="Volver arriba"
              title="Volver arriba"
            >
              <span aria-hidden="true">↑</span>
            </button>
          </div>
        </div>
      </div>
    `,c}getStyles(){return`
      *,
      *::before,
      *::after {
        box-sizing: border-box;
      }

      :host {
        display: block;
        width: 100%;
        color: var(--white);
        font-family: var(--font);
        border-top: 1px solid rgba(184, 183, 248, 0.15);
        background: linear-gradient(180deg, var(--primary-dark-color) 0%, #101228 100%);
      }

      h2,
      p,
      ul {
        margin: 0;
        padding: 0;
      }

      ul {
        list-style: none;
      }

      a {
        color: inherit;
        text-decoration: none;
      }

      :focus-visible {
        outline: 2px solid var(--secondary-light-color);
        outline-offset: 3px;
        border-radius: 4px;
      }

      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }

      .footer-shell {
        width: 100%;
        padding: 5.2rem 50px 2.8rem;
      }

      .footer-grid {
        display: grid;
        grid-template-columns: minmax(22rem, 1.3fr) minmax(13rem, 0.7fr) minmax(17rem, 0.85fr) minmax(26rem, 1.35fr);
        gap: 3.6rem 4.8rem;
        align-items: start;
      }

      /* Marca */
      .footer-brand {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 1.4rem;
      }

      .footer-logo {
        display: inline-flex;
        align-items: center;
      }

      .footer-logo__mark {
        font-family: var(--font-logo);
        font-size: 4.4rem;
        font-weight: 400;
        line-height: 1;
        letter-spacing: 4px;
        color: var(--white);
        text-shadow: rgba(0, 0, 0, 0.35) 1px 1px 3px;
        transition: color 200ms ease, transform 200ms ease;
      }

      .footer-tagline {
        max-width: 34ch;
        font-size: 1.5rem;
        line-height: 1.6;
        color: #c2c1dc;
      }

      /* Columnas */
      .footer-col {
        display: flex;
        flex-direction: column;
        gap: 1.4rem;
        min-width: 0;
      }

      .footer-heading {
        font-size: 1.2rem;
        font-weight: 600;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--primary-light-color);
      }

      .footer-list {
        display: flex;
        flex-direction: column;
        gap: 0.9rem;
      }

      .footer-link {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 0.8rem;
        padding-block: 0.2rem;
        font-size: 1.5rem;
        line-height: 1.45;
        color: var(--white);
        transition: color 160ms ease;
      }

      .footer-link[aria-current="page"] {
        color: var(--secondary-light-color);
        font-weight: 600;
      }

      .footer-link[aria-current="page"]::before {
        content: "";
        width: 0.6rem;
        height: 0.6rem;
        border-radius: 50%;
        background-color: var(--secondary-light-color);
        flex-shrink: 0;
      }

      .link-icon {
        width: 1.7rem;
        height: 1.7rem;
        flex-shrink: 0;
        color: #c2c1dc;
        transition: color 160ms ease;
      }

      /* Créditos de datos (TMDB / JustWatch) */
      .credits-box {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 1rem;
        padding: 1.6rem 1.8rem;
        border-radius: 0.8rem;
        border: 1px solid rgba(184, 183, 248, 0.16);
        background: rgba(11, 13, 31, 0.45);
      }

      .credits-box::before {
        content: "";
        position: absolute;
        left: 0;
        top: 1.4rem;
        bottom: 1.4rem;
        width: 3px;
        border-radius: 2px;
        background: linear-gradient(180deg, var(--secondary-light-color), var(--tertiary-light-color));
      }

      .credits-logo {
        display: inline-flex;
        width: fit-content;
        border-radius: 0.4rem;
      }

      .credits-logo img {
        display: block;
        width: 16.4rem;
        max-width: 100%;
        height: auto;
      }

      .credits-logo:focus-visible {
        outline: 2px solid var(--secondary-light-color);
        outline-offset: 4px;
      }

      .credits-text {
        font-size: 1.4rem;
        line-height: 1.55;
        color: var(--white);
      }

      .credits-notice {
        font-size: 1.25rem;
        line-height: 1.5;
        color: #b6b5d4;
      }

      .credits-streaming {
        font-size: 1.35rem;
        line-height: 1.5;
        color: #d2d1ea;
      }

      .inline-link {
        color: var(--primary-light-color);
        text-decoration: underline;
        text-decoration-color: rgba(184, 183, 248, 0.45);
        text-underline-offset: 0.25em;
        transition: color 160ms ease, text-decoration-color 160ms ease;
      }

      .inline-link--strong {
        font-weight: 700;
      }

      /* Barra inferior */
      .footer-bottom {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 1.6rem 2.4rem;
        margin-top: 4rem;
        padding-top: 2.2rem;
        border-top: 1px solid rgba(184, 183, 248, 0.15);
      }

      .footer-made {
        font-size: 1.45rem;
        line-height: 1.5;
        color: var(--white);
      }

      .footer-meta {
        display: flex;
        align-items: center;
        gap: 1.6rem;
      }

      .footer-copy {
        font-size: 1.35rem;
        line-height: 1.5;
        color: #b6b5d4;
      }

      ${V}

      .back-to-top {
        flex-shrink: 0;
        font-size: 1.6rem;
      }

      @media (hover: hover) {
        .footer-logo:hover .footer-logo__mark {
          color: var(--secondary-light-color);
          transform: scale(1.04);
        }

        .footer-link:hover,
        .footer-link:hover .link-icon,
        .inline-link:hover {
          color: var(--secondary-light-color);
        }

        .inline-link:hover {
          text-decoration-color: var(--secondary-light-color);
        }
      }

      @media (max-width: 1080px) {
        .footer-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 3.2rem 4rem;
        }
      }

      @media (max-width: 768px) {
        .footer-shell {
          padding: 4rem 30px 2.4rem;
        }

        .footer-grid {
          grid-template-columns: 1fr;
          gap: 2.8rem;
        }

        .footer-bottom {
          flex-direction: column;
          align-items: flex-start;
          margin-top: 3.2rem;
          padding-top: 2rem;
        }

        .footer-meta {
          width: 100%;
          justify-content: space-between;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .footer-logo__mark,
        .footer-link,
        .link-icon,
        .inline-link {
          transition: none;
        }
      }
    `}onBackToTop(){var o,s,a;const e=(o=window.matchMedia)==null?void 0:o.call(window,"(prefers-reduced-motion: reduce)").matches;window.scrollTo({top:0,behavior:e?"auto":"smooth"});const r=(a=(s=document.querySelector("header-navbar"))==null?void 0:s.shadowRoot)==null?void 0:a.querySelector(".header-logo");if(r&&typeof r.focus=="function"){r.focus({preventScroll:!0});return}const i=document.querySelector("main");i&&(i.hasAttribute("tabindex")||i.setAttribute("tabindex","-1"),i.focus({preventScroll:!0}))}render(){this.shadowRoot.replaceChildren(this.getTemplate().content.cloneNode(!0))}connectedCallback(){var e;this.render(),this.backToTopBtn=this.shadowRoot.querySelector(".back-to-top"),(e=this.backToTopBtn)==null||e.addEventListener("click",this.onBackToTop)}disconnectedCallback(){var e;(e=this.backToTopBtn)==null||e.removeEventListener("click",this.onBackToTop)}}customElements.define("the-hero",st);customElements.define("header-navbar",nt);customElements.define("trending-section",Me);customElements.define("series-section",Ae);customElements.define("people-section",se);customElements.define("movie-details-window",Kt);customElements.define("site-footer",Zt);je();
