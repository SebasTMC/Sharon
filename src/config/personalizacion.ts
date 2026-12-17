// Solo tienes que cambiar estos dos nombres una vez.
const destinataria = 'Sharon';
const remitente = 'Sebastián';

export const regalo = {
  destinataria,
  remitente,
  fecha: '', // Opcional. Se muestra tal como la escribas.
  titulos: {
    portada: 'Especialmente para ti',
    bienvenida: `¡Feliz cumpleaños, ${destinataria}!`,
    album: 'Pequeños recuerdos',
    carta: 'Una carta para ti',
    sobres: 'Ábreme cuando…',
    jardin: 'Un jardín de buenos deseos',
    cielo: 'Un cielo para ti',
    final: `Gracias por existir, ${destinataria}.`,
  },
  secciones: {
    portada: true,
    bienvenida: true,
    album: true,
    carta: true,
    sobres: true,
    jardin: true,
    cielo: true,
    final: true,
  },
  colores: {
    rosa: '#E8B4C4',
    lavanda: '#C7B9E2',
    crema: '#FFF7EF',
    vino: '#A85D78',
    oro: '#D8B77A',
    noche: '#241B35',
    tinta: '#4D3243',
    acento: '#923F5E',
  },
  animaciones: { activas: true, particulas: true, confeti: true, velocidad: 1 },
  musica: { activa: true, iniciarAlAbrir: true, volumen: 0.35, repetir: true },
  introduccion: [
    `Hay personas que merecen algo más que un simple mensaje de feliz cumpleaños...`,
    `Y tú, ${destinataria}, eres una de esas personas.`,
    `Preparé algo especialmente para ti.`,
  ],
  felicitacion: `Espero que hoy sea uno de esos días que recuerdes con una sonrisa. Que recibas muchísimo cariño, que te consientan, que te rías hasta que te duela el estómago y que, por un momento, puedas olvidarte de todo aquello que te preocupa. Hoy simplemente quiero que seas feliz y que disfrutes lo bonito que es celebrar un año más de tu vida.`,
  velas: `Espero que todos esos deseos que guardas en tu corazón encuentren la manera de hacerse realidad.`,
  recuerdos: [
    `Hay momentos que vale la pena guardar.`,
    `Pequeños recuerdos que tienen un lugar especial.`,
    `Hay fotografías que guardan mucho más que una imagen.`,
    `Qué bonito haber coincidido contigo.`,
  ],
  carta: `Querida ${destinataria}:

Antes que cualquier otra cosa, quiero desearte un muy feliz cumpleaños. Espero de todo corazón que hoy tengas un día increíble, que estés rodeada de personas que te quieren y que encuentres muchísimas razones para sonreír.

Quería hacer algo diferente para ti. Algo que no fuera simplemente un mensaje que pudieras leer en unos segundos y después olvidar. Quería regalarte un pequeño espacio en el que pudieras encontrar un poquito de todo el cariño que te tengo.

Y también quiero aprovechar para decirte algo que considero importante.

Independientemente de lo que llegue a pasar entre nosotros, de si las cosas funcionan o no de la manera en la que alguna vez pudimos imaginarlas, quiero que sepas que eso no cambia el cariño que te tengo ni lo especial que eres para mí.

No necesito que exista algo más entre nosotros para desearte cosas bonitas, para alegrarme por tus logros o para querer verte feliz.

Siempre voy a valorar haber coincidido contigo y haber tenido la oportunidad de conocerte. Y mientras tú también quieras tenerme en tu vida, aquí tendrás a un amigo con quien podrás contar.

Si algún día tienes un mal día, necesitas hablar con alguien, quieres distraerte un rato o simplemente necesitas que alguien te escuche, quiero que sepas que puedes buscarme.

No tienes que estar bien todo el tiempo. No tienes que tener todas las respuestas ni resolver todo de inmediato. También mereces descansar, equivocarte, comenzar de nuevo y tomarte tu tiempo.

Deseo que este nuevo año de tu vida esté lleno de experiencias bonitas, de personas que sepan valorarte, de oportunidades que te hagan crecer y de momentos que te recuerden lo mucho que vale la pena sonreír.

Ojalá consigas todo aquello por lo que estás trabajando. Ojalá la vida te sorprenda de maneras bonitas y, sobre todo, ojalá nunca olvides lo mucho que mereces ser feliz.

Gracias por ser tú, ${destinataria}.

Hoy solamente quiero celebrar tu existencia y desearte lo mejor del mundo.

Feliz cumpleaños, ${destinataria}.

Con muchísimo cariño,

${remitente}.`,
  sobres: [
    {
      titulo: 'Ábreme cuando tengas un mal día',
      texto: `Espero que recuerdes que un mal día no significa una mala vida. Date permiso de descansar, de sentir y de volver a intentarlo mañana. Y si necesitas compañía, sabes que puedes contar conmigo.`,
      color: '#deb3c3',
    },
    {
      titulo: 'Ábreme cuando dudes de ti',
      texto: `Tal vez no siempre puedas ver todas las cosas bonitas que hay en ti, pero eso no significa que no existan. Confía un poquito más en ti y recuerda todo lo que has conseguido hasta hoy.`,
      color: '#c7bee4',
    },
    {
      titulo: 'Ábreme cuando necesites sonreír',
      texto: `Espero que hoy encuentres alguna razón para reírte, aunque sea por una tontería. Y si no encuentras ninguna, podemos intentar inventar una juntos.`,
      color: '#f2cd9a',
    },
    {
      titulo: 'Ábreme cuando necesites hablar',
      texto: `No siempre tendré las palabras perfectas ni todas las soluciones, pero puedo escucharte, acompañarte y hacerte compañía cuando lo necesites.`,
      color: '#adcfc9',
    },
    {
      titulo: 'Ábreme cuando consigas algo importante',
      texto: `Espero que estés muy orgullosa de ti. Celebra tus logros, incluso aquellos que los demás no entiendan. Me dará muchísimo gusto saber que estás cumpliendo tus sueños.`,
      color: '#edb39f',
    },
    {
      titulo: 'Ábreme cuando quieras recordar cuánto te quiero',
      texto: `El cariño que te tengo no depende de que las cosas sean de una manera determinada entre nosotros. Simplemente eres alguien a quien quiero mucho y a quien deseo ver feliz.`,
      color: '#e0a4b0',
    },
  ],
  deseos: [
    `Que nunca te falten motivos para sonreír.`,
    `Que encuentres tranquilidad en los días difíciles.`,
    `Que consigas aquello que tanto deseas.`,
    `Que nunca tengas miedo de comenzar de nuevo.`,
    `Que te rodees de personas que te quieran bonito.`,
    `Que tengas salud, paz y muchísimas alegrías.`,
    `Que aprendas a reconocer todo lo que vales.`,
    `Que vivas momentos que quieras recordar para siempre.`,
    `Que nunca pierdas tu esencia.`,
    `Que seas inmensamente feliz.`,
  ],
  estrellas: [
    `No sé exactamente qué caminos tomaremos en el futuro, pero sí sé que siempre voy a desear que el tuyo esté lleno de cosas bonitas.`,
    `Que siempre tengas a quién contarle las buenas noticias.`,
    `Ojalá te des tiempo para eso que te hace tan feliz.`,
    `Qué suerte la mía haber coincidido contigo.`,
    `Que te sigan sorprendiendo las cosas chiquitas.`,
    `También se vale ir a tu ritmo.`,
    `Que hoy te toque la rebanada con más fresas.`,
  ],
  despedida: [
    `Si llegaste hasta aquí, espero haberte regalado al menos una sonrisa.`,
    `No sé si esta página sea suficiente para expresar todo el cariño que te tengo, pero cada pequeño detalle fue preparado pensando en ti.`,
    `Feliz cumpleaños, hoy y siempre te deseo lo más bonito de la vida.`,
  ],
  firma: `Con muchísimo cariño, ${remitente}.`,
  pie: `Hecho especialmente para ${destinataria}, con tiempo, cariño y un pedacito de mi corazón.`,
  secretos: {
    portada: 'Te mando un abrazo de esos que duran un ratito más.',
    corazon: 'Me da mucho gusto que estés en este mundo.',
    album: `De todos los recuerdos que caben aquí, también me quedo con los que no alcanzamos a fotografiar. Con cariño, ${remitente}.`,
    flor: 'Ésta es para ti. Te la guardé entre las demás.',
    firma: `¿Encontraste mi último mensajito? Ojalá hoy te hayas sentido tan querida como lo eres. Un abrazo, ${remitente}.`,
  },
};
