# Personalización de la sorpresa

Abre [personalizacion.ts](../src/config/personalizacion.ts) y guarda el archivo en UTF-8. Los acentos y la ñ funcionan directamente. Conserva las comillas, comas y llaves de TypeScript.

| Campo | Qué cambia |
| --- | --- |
| `destinataria`, `remitente` | Aparecen en la portada, el saludo, la carta, el cielo, las dedicatorias y la firma. |
| `fecha` | Si está vacía aparece «Hoy es tu día». Puedes escribir la fecha tal y como quieras mostrarla. |
| `titulos`, `secciones` | Los títulos se usan también en el menú. Cambia una sección a `false` para ocultarla. Deja al menos un capítulo activo además de la portada. |
| `colores` | Usa valores hexadecimales de seis cifras. Revisa el contraste de las letras y botones después de un cambio. |
| `animaciones` | Permite desactivar todo el movimiento, las partículas o el confeti. `velocidad` modifica los tiempos de las entradas, del sobre y de la formación de estrellas. 1 es el ritmo original y 2 duplica esa velocidad. El ajuste de movimiento reducido del dispositivo tiene prioridad. |
| `musica` | `activa` muestra los controles si hay pistas. `iniciarAlAbrir` pide la reproducción al abrir el sobre. `volumen` va de 0 a 1. `repetir` reinicia la lista al llegar al final. Si quitas la portada, el primer inicio es manual. |
| `introduccion`, `felicitacion`, `velas` | Textos de la portada, el cumpleaños y el deseo que aparece al apagar las velas. |
| `recuerdos` | Frases del álbum. Mantén las cuatro entradas para la variante sin fotos. |
| `carta` | Separa párrafos con una línea vacía. El primero es el saludo manuscrito y el último es la firma interactiva. |
| `sobres` | Edita los seis títulos, mensajes y colores. Cada dibujo se elige por posición en `Cartas.astro`. |
| `deseos`, `estrellas` | Diez flores y siete estrellas. La primera estrella es la principal. Para cambiar las cantidades, ajusta también la distribución en `Paisajes.astro` y `paisajes.css`. |
| `despedida`, `firma`, `pie`, `secretos` | Textos finales y pequeñas dedicatorias al tocar los detalles. |

Los textos entre acentos graves admiten referencias como `${destinataria}`. Si quieres que cambien al editar el nombre, conserva esas referencias. Los archivos `.astro` están en [componentes](../src/components/) y el comportamiento está en [scripts](../src/scripts/). Ejecuta `npm run check` después de editar y recorre las secciones en una pantalla angosta antes de compartirlas.
