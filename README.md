# Especialmente para ti, Sharon

Una sorpresa de cumpleaños de Sebastián hecha con Astro, TypeScript, GSAP y Lucide. Funciona como una sola página estática en español. Todas las fuentes, ilustraciones y pistas se sirven desde el mismo sitio. Sin cuenta, base de datos, rastreadores, cámara ni micrófono.

## Abrir la sorpresa en tu computadora

Usa Node.js 24 con npm. En la terminal de VS Code, dentro de la carpeta Sharon, ejecuta lo siguiente la primera vez.

```powershell
npm ci
npm run dev
```

Abre [http://localhost:4321/](http://localhost:4321/) o la dirección que imprima Astro si el puerto está ocupado. Para apagar el servidor presiona Ctrl+C. En Windows puedes escribir `npm.cmd` en lugar de `npm` si PowerShell bloquea los scripts.

## Agregar fotos y música

1. Pon solo las fotos que quieras compartir en `public/fotos/`. Se aceptan JPG, JPEG, PNG, WebP, AVIF y GIF. Puedes usar subcarpetas, espacios, acentos y signos. Para definir el orden, usa prefijos como `01`, `02` y `10`. El orden se calcula sobre la ruta completa.
2. Si quieres, coloca música propia o con permiso de publicación en `public/musica/`. Se aceptan MP3, OGG, M4A y WAV. También se ordenan por ruta. Si no hay música, el reproductor se oculta. La primera reproducción se solicita al abrir el sobre. El botón de la nota musical permite pausar, ajustar el volumen y pasar de canción.
3. Reinicia `npm run dev` después de cambiar los medios. También puedes ejecutar `npm run medios` y recargar la página. Tanto `dev` como `build` y `check` regeneran las copias antes de empezar. Si no hay fotografías, se muestran dos postales ilustradas.

El script intenta leer archivos HEIC y HEIF con Sharp y, si hace falta, con libheif local. Si no puede decodificar uno, indica su ruta en la terminal. Exporta una copia en JPG o PNG y vuelve a procesarla. Los archivos dañados, extensiones no admitidas y códecs incompatibles se omiten con un aviso. Revisa el conteo antes de publicar.

## Personalizar

Edita [src/config/personalizacion.ts](src/config/personalizacion.ts). La [guía de personalización](docs/personalizacion.md) explica las opciones y el formato. La fecha quedó vacía. Las ilustraciones se guardan en `public/assets/` y se documentan en [Ilustraciones](docs/ilustraciones.md).

## Compilar y revisar

```powershell
npm run check
npm test
npm run build
npm run preview
```

Astro genera `dist/`. Abre la dirección local indicada por `preview`. Usa el servidor de vista previa para que el navegador resuelva las rutas del sitio. Para ensayar la subruta de un repositorio llamado Sharon en PowerShell, detén el servidor y ejecuta lo siguiente.

```powershell
$env:BASE_PATH = '/Sharon/'
npm run build
npm run preview
```

Visita la ruta `/Sharon/` del servidor, por ejemplo [http://localhost:4321/Sharon/](http://localhost:4321/Sharon/). Tras detenerlo, restaura la configuración con `Remove-Item Env:BASE_PATH`. En Actions se usa la URL real de Pages, incluso cuando es la raíz de un dominio.

Las pruebas de navegador crean dos compilaciones en `.pruebas/`, una sin medios y otra con figuras de color y tonos de prueba generados en esa carpeta. No leen las fotos ni la música personal. Requieren una instalación de los navegadores de Playwright.

```powershell
npx playwright install chromium --only-shell
npx playwright install firefox webkit
npm run test:e2e
```

## Privacidad y autorización

**Trata GitHub Pages como un sitio público.** Cualquier persona con acceso puede guardar el texto, las fotos, el audio y las dedicatorias escondidas. Un repositorio privado no garantiza una página privada. El aviso para buscadores y la animación del sobre tampoco restringen el acceso. Evita publicar cualquier material que no deba circular. Una vez subido, puede seguir en el historial Git aunque lo retires de la web.

- Las carpetas de originales están ignoradas por Git. Astro publica únicamente `public/assets/` y los recursos de la compilación. Deja los originales fuera de `public/assets/`, `src/` y `publicacion/`.
- Las imágenes se vuelven a codificar localmente en WebP, sin EXIF, GPS, IPTC o XMP, hasta 2048 px. Las miniaturas usan hasta 760 px. La música se codifica como MP3 sin etiquetas ni carátulas mediante FFmpeg. El nombre de cada copia es un identificador y el manifiesto se escribe en `public/assets/medios/manifiesto.json`. Las copias de trabajo también se ignoran en Git.
- La transformación no oculta caras, placas, ubicaciones visibles, voces ni texto impreso. Revisa cada archivo y pide el permiso que corresponda. Evita `git add -f`.
- `npm run preparar:publicacion` vuelve a procesar **todo** lo que haya en las carpetas de entrada y actualiza la selección en `publicacion/`. No hace commit ni sube nada. Confirma que esta selección contiene solo material autorizado. Sin ese paso el despliegue usa la última selección guardada en Git o, si no existe, las postales sin música.

## Publicar solo cuando lo autorices

1. Crea un repositorio vacío en GitHub, sin README inicial. Elige el nombre que prefieras. La carpeta local de Sharon ya tiene su propio repositorio Git. Si trabajas con una copia sin `.git`, ejecuta primero `git init -b main` dentro de Sharon.
2. En el repositorio de GitHub, entra a **Settings → Pages → Build and deployment → Source** y selecciona **GitHub Actions**. Consulta la [guía de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
3. En la terminal local prepara la selección y revisa los archivos. Comprueba que la raíz que imprime Git sea la carpeta Sharon.

```powershell
git rev-parse --show-toplevel
npm run preparar:publicacion
npm run check
npm test
npm run build
git add .
git diff --cached --name-only
```

4. Cuando hayas revisado la lista y autorizado que el contenido sea público, sustituye `TU_USUARIO` y `TU_REPOSITORIO`. Ejecuta estas instrucciones solo en la primera publicación.

```powershell
git commit -m "Sorpresa de cumpleaños para Sharon"
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
git push -u origin main
```

5. En **Actions → Publicar en GitHub Pages**, espera a que terminen `build` y `deploy`. Abre el enlace que muestra el despliegue. Si activaste Pages después del primer envío, usa **Run workflow** en la rama `main`.

El [flujo de publicación](.github/workflows/pages.yml) compila con Node 24 y usa el valor `base_url` de GitHub Pages. El entorno `MEDIOS_PUBLICADOS=1` toma la selección de `publicacion/`. Solo se entrega `dist/` como artefacto a Pages. Las nuevas subidas a `main` vuelven a publicar automáticamente.

## Actualizar después de publicar

Revisa la experiencia en local. Si modificaste los medios, ejecuta otra vez `npm run preparar:publicacion`. Si vacías las carpetas y ejecutas ese comando, la selección también quedará vacía. Para conservar los medios aprobados al editar solo el texto desde otro equipo, omite el paso de preparación. Puedes simular el sitio con los medios aprobados ejecutando `$env:MEDIOS_PUBLICADOS='1'` antes de compilar y `Remove-Item Env:MEDIOS_PUBLICADOS` al terminar.

```powershell
npm run check
npm run build
git add .
git diff --cached --name-only
git commit -m "Actualizar la sorpresa"
git push
```
