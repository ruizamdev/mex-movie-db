# Mex Movie DB

¡Bienvenido a **Mex Movie DB**!  
Una aplicación web para explorar películas populares usando la API de [The Movie Database (TMDB)](https://www.themoviedb.org/).

---

## 🚀 Demo

[Demo en vivo aquí 🚀](https://ruizamdev.github.io/the-movie-db-ruizam/)

---

## 📸 Captura de pantalla

![Captura de pantalla de la aplicación](./assets/full-page.png)

---

## 📚 Tecnologías utilizadas

- **Vanilla (html, css & js)** (Vite)
- **React Router DOM** (manejo de rutas)
- **API de TheMovieDB**
- **Web Components**

---

## 🔥 Funcionalidades principales

- 🔎 Buscar y explorar películas populares.
- 🎮 Ver detalles de cada película.
- ⚡ Navegación fluida entre vistas.
- 🎨 Interfaz responsive.

---

## 📦 Instalación y uso

1. Clona este repositorio:

```bash
git clone https://github.com/ruizamdev/the-movie-db-ruizam.git
cd the-movie-db-ruizam
```

2. Instala las dependencias:

```bash
npm install
```

3. Crea un archivo `.env` en la raíz del proyecto y agrega tu API Key de TMDB:

```env
VITE_API_KEY=tu_api_key_aqui
```

4. Corre la aplicación en modo desarrollo:

```bash
npm run dev
```

5. Abre tu navegador en [http://localhost:5173](http://localhost:5173)

### 🐳 Desarrollo con Docker (Traefik global)

El proyecto sigue el patrón de `infra-docker`: un contenedor con el dev server de Vite detrás del Traefik global, sin puertos publicados.

Requisitos (una vez por máquina): red externa `proxy` y Traefik global levantado.

```bash
pnpm install                              # en el host; el contenedor usa estos node_modules
docker compose -f compose.dev.yml up -d
```

Abre [http://mex-movie-db.localhost](http://mex-movie-db.localhost). El hot reload funciona a través de Traefik (HMR por el puerto 80).

- `DEV_HOST` (opcional, en `.env`) cambia el hostname, p. ej. `mex-movie-db.lan` para compartirlo en la LAN.
- En dev el sitio se sirve en `/`; el build (`pnpm build`) conserva la base `/mex-movie-db/` para GitHub Pages.
- Tras cambiar labels o variables de entorno: `docker compose -f compose.dev.yml up -d --force-recreate web`.

---

## 🛠️ Estructura de carpetas

```bash
root/
├── assets/             # Assets
├── dist/               # Dir dist/ para deploy en gh-pages
├── public/             # Archivos públicos  
├── src/                # Código fuente
     ├── components/    # Componentes reutilizables
     ├── styles/        # Estilos
```

---

## 📈 Mejoras futuras (roadmap)

- ✅ Paginación para explorar más películas.
- ✅ Manejo de errores de red.
- 🔢 Búsqueda de películas por nombre.
- 🔢 Favoritos usando `localStorage`.
- 🔢 Mejoras de UI/UX.
- 🔢 Despliegue en producción.

---

## 🧠 Aprendizajes

- Consumo de APIs REST.
- Rutas dinámicas en React.
- Organización de proyectos frontend.
- Manejo de estados de carga y errores.

---

## 🤝 Contribuciones

¡Pull requests y sugerencias son bienvenidas! 👌

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.  
Consulta el archivo [LICENSE](LICENSE) para más información.

---

### 🎮 Hecho con amor cinéfilo por [@ruizamdev](https://github.com/ruizamdev)
