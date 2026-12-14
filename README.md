# Mex Movie DB

¡Bienvenido a **Mex Movie DB**!  
Un sitio para descubrir las películas, series y personas en tendencia, con datos de la API de [The Movie Database (TMDB)](https://www.themoviedb.org/). Hecho con JavaScript puro y Web Components, sin frameworks.

---

## 🚀 Demo

[Demo en vivo: mexmdb.ruizam.dev 🚀](https://mexmdb.ruizam.dev)

Espejo en GitHub Pages: [ruizamdev.github.io/mex-movie-db](https://ruizamdev.github.io/mex-movie-db/)

---

## 📸 Captura de pantalla

![Página principal de Mex Movie DB](./assets/home.webp)

---

## 📚 Tecnologías utilizadas

- **JavaScript, HTML y CSS** sin frameworks
- **Web Components** con Shadow DOM (`customElements`)
- **Vite 6** (build multipágina)
- **Axios** para consumir la **API de TMDB**
- **Docker + nginx** en un VPS detrás de Traefik para producción, con CI/CD en GitHub Actions
- **GitHub Pages** como espejo (`gh-pages`)
- **Docker Compose + Traefik** para el entorno de desarrollo (opcional)

---

## 🔥 Funcionalidades principales

- 🎬 **Hero** con el Top 3 de películas y el Top 3 de series: logos oficiales, tráiler, pausa, flechas, miniaturas con progreso, gesto de deslizar y teclado.
- 🎞️ **Carruseles** de películas, series y personas en tendencia, con enlace "Ver todo".
- 📄 **Páginas por sección**: `/peliculas/`, `/series/` y `/personas/`, en cuadrícula con "Cargar más".
- 🪟 **Ventana de detalles** (película o serie): calificación, clasificación, tráiler, reparto, recomendaciones y dónde verla en México.
- 👤 **Ficha de persona**: biografía, datos personales, "Conocido por" y filmografía por año con filtros por departamento.
- 🔗 **Enlaces directos**: cada ficha tiene su URL (`#movie-550`, `#tv-1399`, `#person-525`) y el botón Atrás del navegador funciona ficha por ficha.
- ♿ **Accesibilidad**: navegación por teclado, foco visible, etiquetas ARIA y respeto a `prefers-reduced-motion`.
- 📱 **Responsive** en escritorio, tableta y móvil.

---

## 📦 Instalación y uso

1. Clona este repositorio:

```bash
git clone https://github.com/ruizamdev/mex-movie-db.git
cd mex-movie-db
```

2. Instala las dependencias:

```bash
pnpm install
```

3. Corre la aplicación en modo desarrollo:

```bash
pnpm dev
```

4. Abre tu navegador en [http://localhost:5173](http://localhost:5173)

> **API key de TMDB:** el proyecto ya incluye una clave pública de solo lectura en `src/constants.mjs`. En un sitio estático la clave siempre llega al navegador, así que no se trata como secreto. Para usar la tuya, cámbiala en ese archivo.

### Scripts

| Comando | Descripción |
|---|---|
| `pnpm dev` | Servidor de desarrollo (sitio en `/`) |
| `pnpm build` | Build de producción en `dist/` (sitio en `/`) |
| `pnpm preview` | Sirve el build localmente |
| `pnpm run deploy` | Compila con la base `/mex-movie-db/` y publica el espejo en la rama `gh-pages` |

### 🐳 Desarrollo con Docker (Traefik global)

El proyecto sigue el patrón de `infra-docker`: un contenedor con el dev server de Vite detrás del Traefik global, sin puertos publicados.

Requisitos (una vez por máquina): red externa `proxy` y Traefik global levantado.

```bash
pnpm install                              # en el host; el contenedor usa estos node_modules
docker compose -f compose.dev.yml up -d
```

Abre [http://mex-movie-db.localhost](http://mex-movie-db.localhost). El hot reload funciona a través de Traefik (HMR por el puerto 80).

- `DEV_HOST` (opcional, en `.env`) cambia el hostname, p. ej. `mex-movie-db.lan` para compartirlo en la LAN.
- El sitio se sirve en `/` en dev y en producción; solo el espejo de GitHub Pages usa la base `/mex-movie-db/`.
- Tras cambiar labels o variables de entorno: `docker compose -f compose.dev.yml up -d --force-recreate web`.

---

## 🛠️ Estructura de carpetas

```bash
root/
├── index.html              # Página principal
├── peliculas/index.html    # Página de películas
├── series/index.html       # Página de series
├── personas/index.html     # Página de personas
├── public/                 # Archivos estáticos (logo de TMDB, imágenes)
├── assets/                 # Capturas para el README
└── src/
    ├── main.mjs            # Registra los componentes e inicia el router
    ├── router.mjs          # Abre/cierra la ventana de detalles según el hash
    ├── constants.mjs       # Cliente de la API de TMDB y helpers
    ├── styles/style.css    # Estilos globales y paleta (:root)
    └── components/
        ├── header-navbar/        # Navbar
        ├── the-hero/             # Hero (source="home" | "movie" | "tv")
        ├── media-carousel/       # Base de carruseles y cuadrículas (layout="grid")
        ├── trending-section/     # Películas en tendencia
        ├── series-section/       # Series en tendencia
        ├── people-section/       # Personas en tendencia
        ├── movie-details-window/ # Ventana de detalles + vistas (media / persona)
        └── site-footer/          # Footer
```

---

## 📈 Mejoras futuras (roadmap)

- ✅ Paginación para explorar más títulos ("Cargar más").
- ✅ Manejo de errores de red.
- ✅ Mejoras de UI/UX.
- ✅ Despliegue en producción (VPS propio con Docker y CI/CD; espejo en GitHub Pages).
- ✅ Sección de personas.
- 🔢 Búsqueda por nombre.
- 🔢 Favoritos usando `localStorage`.

---

## 🧠 Aprendizajes

- Consumo de APIs REST (`append_to_response` para reducir peticiones).
- Web Components con Shadow DOM y estilos compartidos.
- Enrutamiento por hash sin frameworks e historial del navegador.
- Accesibilidad en carruseles y ventanas modales.
- Builds multipágina con Vite, imágenes Docker sin root y despliegue continuo con GitHub Actions.

---

## 🙏 Créditos

- Datos e imágenes: [The Movie Database (TMDB)](https://www.themoviedb.org/). Este producto utiliza la API de TMDB, pero no está respaldado ni certificado por TMDB.
- Disponibilidad en plataformas de streaming: [JustWatch](https://www.justwatch.com/).

---

## 🤝 Contribuciones

¡Pull requests y sugerencias son bienvenidas! 👌

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.  
Consulta el archivo [LICENSE](LICENSE) para más información.

---

### 🎮 Hecho con amor cinéfilo por [@ruizamdev](https://github.com/ruizamdev)
