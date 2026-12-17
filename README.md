# Especialmente para ti, Sharon

Una sorpresa de cumpleaños de Sebastián hecha con Astro, TypeScript, GSAP y Lucide. Funciona como una sola página estática en español. Todas las fuentes, ilustraciones y pistas se sirven desde el mismo sitio. Sin cuenta, base de datos, rastreadores, cámara ni micrófono.

## Abrir la sorpresa en tu computadora

Usa Node.js 24.14.0 y npm 11.9.0, las versiones probadas en Ubuntu y Windows. El workflow lee la versión de Node de `.nvmrc`. En la terminal de VS Code, dentro de la carpeta Sharon, ejecuta lo siguiente la primera vez.

```powershell
npm ci
npm run dev
```

Abre [http://localhost:4321/](http://localhost:4321/) o la dirección que imprima Astro si el puerto está ocupado. Para apagar el servidor presiona Ctrl+C. En Windows puedes escribir `npm.cmd` en lugar de `npm` si PowerShell bloquea los scripts.

## Agregar fotos y música

1. Pon solo las fotos que quieras compartir en `public/fotos/`. Se aceptan JPG, JPEG, PNG, WebP, AVIF y GIF. Puedes usar subcarpetas, espacios, acentos y signos. Para definir el orden, usa prefijos como `01`, `02` y `10`. El orden se calcula sobre la ruta completa.
2. Si quieres, coloca música propia o con permiso de publicación en `public/musica/`. Se aceptan MP3, OGG, M4A y WAV. También se ordenan por ruta. Si no hay música, el reproductor se oculta. La primera reproducción se solicita al abrir el sobre. El botón de la nota musical permite pausar, ajustar el volumen y pasar de canción.
3. Reinicia `npm run dev` después de cambiar los medios. También puedes ejecutar `npm run medios` y recargar la página. Tanto `dev` como `build` y `check` regeneran las copias antes de empezar. Cuando no hay archivos locales en ninguna carpeta, se reutiliza la selección de `publicacion/` si existe. Para ensayar el álbum vacío sin cambiar la selección, usa `MEDIOS_PUBLICADOS=0` con entradas vacías. Se mostrarán dos postales ilustradas.

El script intenta leer archivos HEIC y HEIF con Sharp y, si hace falta, con libheif local. Si no puede decodificar uno, indica su ruta en la terminal. Exporta una copia en JPG o PNG y vuelve a procesarla. Los archivos dañados, extensiones no admitidas y códecs incompatibles se omiten con un aviso. Revisa el conteo antes de publicar.

## Personalizar

Edita [src/config/personalizacion.ts](src/config/personalizacion.ts). La [guía de personalización](docs/personalizacion.md) explica las opciones y el formato. La fecha quedó vacía. Las ilustraciones se guardan en `public/assets/` y se documentan en [Ilustraciones](docs/ilustraciones.md).

## Compilar y revisar

Para reproducir la compilación de GitHub Actions en PowerShell usa la selección de medios preparada.

```powershell
$env:MEDIOS_PUBLICADOS = '1'
npm run check
npm test
npm run build
npm run verificar:dist
Remove-Item Env:MEDIOS_PUBLICADOS
npm run preview
```

En Ubuntu usa `export MEDIOS_PUBLICADOS=1` y al terminar `unset MEDIOS_PUBLICADOS`. En ambas plataformas puedes instalar desde cero con `npm ci --include=dev --include=optional`.

Astro genera `dist/index.html` y `dist/medios/`. Abre [http://localhost:4321/Sharon/](http://localhost:4321/Sharon/) o el puerto que indique la terminal. La base de producción distingue mayúsculas y minúsculas. La ruta de desarrollo con `npm run dev` sigue siendo `/`. Para otro dominio o subruta, ajusta la variable `PAGES_URL` en el workflow y la configuración predeterminada de Astro y del verificador.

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
- `npm run preparar:publicacion` vuelve a procesar **todo** lo que haya en las carpetas de entrada y actualiza la selección en `publicacion/`. No hace commit ni sube nada. Confirma que esta selección contiene solo material autorizado. El despliegue depende de esa selección. Si falta el manifiesto o una de las copias, la compilación se detiene para evitar publicar por error un álbum incompleto.

## Publicar en SebasTMC/Sharon

En [Settings → Pages](https://github.com/SebasTMC/Sharon/settings/pages), comprueba que **Build and deployment → Source** esté en **GitHub Actions**. Consulta la [guía de GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-with-a-custom-github-actions-workflow).

1. Si cambiaste fotos o música, usa `npm run preparar:publicacion` **en el equipo con los originales**. Vaciar ambas entradas y ejecutar ese comando prepara una selección vacía. Para actualizar solamente el código, conserva la carpeta `publicacion/` versionada.
2. Ejecuta la comprobación local descrita arriba. Confirma que el conteo coincide con las fotografías que quieres publicar.
3. Cuando autorices la publicación, prepara y revisa los cambios desde la raíz de este proyecto.

```powershell
git status -sb
git add -- .github/workflows/pages.yml .gitignore .nvmrc astro.config.mjs package.json package-lock.json scripts/ tests/ README.md publicacion/
git diff --cached --name-only
```

Si hay otros cambios intencionales, como un texto de `src/config/personalizacion.ts`, inclúyelos también. Verifica que no se hayan agregado originales antes de continuar.

```powershell
git commit -m "Actualizar la sorpresa para Sharon"
git push origin main
```

El [workflow](.github/workflows/pages.yml) se ejecuta con cada envío a `main` y también desde [Actions](https://github.com/SebasTMC/Sharon/actions/workflows/pages.yml) con **Run workflow** en `main`. Reintentar un trabajo viejo ejecuta el código de aquel commit.

- **build** ejecuta `npm ci`, comprueba los tipos, ejecuta las pruebas y compila la web estática sin depender del estado de Pages. Revisa rutas, metadatos y contenido de `dist/` contra el manifiesto. Solo sube `dist/` como artefacto.
- **deploy** comprueba la configuración de Pages y publica el artefacto con permisos de escritura en Pages y de emisión del token de identidad.
- **verificar** consulta la URL desplegada, comprueba el HTML y el manifiesto, y compara las imágenes y miniaturas servidas con las copias del commit. Espera unos segundos entre intentos para dar tiempo a la propagación de Pages.

Puedes repetir la comprobación pública con `npm run verificar:produccion` y abrir [la página de Sharon](https://sebastmc.github.io/Sharon/).
