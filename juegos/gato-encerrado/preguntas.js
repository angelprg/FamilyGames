// Banco de preguntas. Agrega, borra o cambia lo que quieras: con guardar y reiniciar basta.
//
// ESCALAS: cada cosa se califica de 0 a 100. Ronda: "¿Quién es más fan de…?" o "¿Quién soporta menos…?"
// OPCIONES: se elige una. Ronda: "¿Quién contestó…?"
// ABIERTAS: respuesta libre y corta. Ronda: "¿Quién dijo…?"

const escalas = [
  'Radiohead', 'el reguetón viejito', 'los boleros', 'el jazz', 'la ópera', 'el K-pop',
  'la música electrónica', 'los corridos tumbados', 'ABBA', 'el karaoke',
  'bailar en las fiestas', 'las películas de terror', 'los musicales', 'el anime',
  'los documentales de crímenes', 'los reality shows', 'las películas en blanco y negro',
  'la piña en la pizza', 'el cilantro', 'las aceitunas', 'el queso apestoso', 'el sushi',
  'el chocolate amargo', 'el picante que hace llorar', 'el café sin azúcar', 'las pasas en la comida',
  'madrugar', 'acampar', 'los días lluviosos', 'el frío', 'las montañas rusas',
  'los museos', 'los juegos de mesa largos', 'los videojuegos', 'el horóscopo',
  'mandar notas de voz', 'hacer listas de todo', 'los videos de gatitos', 'dormir la siesta', 'las fiestas sorpresa', 'platicar con desconocidos',
  'cantar en la regadera', 'las manualidades', 'los rompecabezas', 'leer antes de dormir',
];

const opciones = [
  ['Si fueras gato, ¿qué harías todo el día?', ['Dormir al sol', 'Tirar vasos de la mesa', 'Vigilar la ventana', 'Correr a las 3 a. m.']],
  ['¿Qué superpoder inútil elegirías?', ['Saber siempre la hora exacta', 'Encontrar siempre estacionamiento', 'Nunca perder un calcetín', 'Hablar con las palomas']],
  ['Te ganas un viaje mañana. ¿A dónde?', ['Islandia', 'Japón', 'Egipto', 'Argentina']],
  ['¿En qué década te habría gustado ser joven?', ['Los 20', 'Los 60', 'Los 80', 'Los 90']],
  ['Solo puedes escuchar un instrumento por el resto de tu vida:', ['Piano', 'Guitarra', 'Violín', 'Batería']],
  ['¿Qué haces primero en un hotel?', ['Aventarme a la cama', 'Revisar el baño', 'Ver la vista', 'Buscar la clave del wifi']],
  ['¿Cuál es tu papel en una película de zombis?', ['El que lidera', 'El primero en caer', 'El que esconde la mordida', 'El que sobrevive de milagro']],
  ['¿Qué sonido te da más paz?', ['La lluvia', 'El mar', 'Un ventilador', 'El silencio total']],
  ['Te invitan a un concierto y no conoces a la banda:', ['Voy sin dudarlo', 'Me estudio el disco antes', 'Solo si hay asientos', 'Invento un compromiso']],
  ['¿Qué clase extra tomarías?', ['Cerámica', 'Boxeo', 'Astronomía', 'Actuación']],
  ['¿Qué serías en una banda?', ['Vocalista', 'Bajista misterioso', 'Baterista', 'Mánager']],
  ['¿Qué comida desaparecerías del mundo?', ['El hígado', 'La coliflor', 'Los mariscos', 'La gelatina']],
  ['¿Qué haces con un domingo sin planes?', ['Dormir', 'Cocinar algo elaborado', 'Salir a donde sea', 'Maratón de series']],
  ['¿Qué tienda te quita más tiempo?', ['La ferretería', 'La librería', 'La papelería', 'La de electrónica']],
  ['¿Dónde vivirías un año?', ['Una cabaña en el bosque', 'Un departamento en Nueva York', 'Un barco', 'Un pueblito de playa']],
  ['¿Qué te roba la atención en una película?', ['La música', 'La fotografía', 'Los diálogos', 'Encontrar los errores']],
  ['¿Qué animal te representa en lunes?', ['Oso perezoso', 'Gato enojado', 'Colibrí', 'Búho']],
  ['¿Qué botana eliges para una función doble?', ['Palomitas con mantequilla', 'Papas con salsa', 'Gomitas', 'Nachos']],
  ['¿Qué época visitarías por un día?', ['Los dinosaurios', 'El antiguo Egipto', 'El Renacimiento', 'El año 2500']],
];

const abiertas = [
  '¿Qué nombre le pondrías a un gato muy elegante?',
  '¿Qué canción te da pena admitir que te encanta?',
  '¿Qué película puedes ver mil veces?',
  '¿Qué canción pondrías en tu entrada triunfal?',
  '¿Qué combinación rara de comida te encanta?',
  '¿Cuál es tu olor favorito?',
  '¿Qué personaje de ficción te cae mal aunque a todos les guste?',
  '¿De qué tema podrías hablar 20 minutos sin prepararte?',
  '¿Qué famoso invitarías a cenar hoy?',
  '¿Qué palabra te parece bonita?',
  '¿Qué palabra te molesta?',
  '¿Qué canción te arruinaron por ponerla tanto?',
  '¿En qué te gastarías 500 pesos ahorita, sin culpa?',
  '¿Qué nombre le pondrías a un perico?',
  '¿Qué moda debería regresar?',
  '¿Qué cosa sin importancia te pone de buenas?',
  '¿Qué serie dejaste a la mitad sin remordimiento?',
  '¿Qué caricatura o programa te marcó en la infancia?',
  '¿Qué habilidad te gustaría tener mañana al despertar?',
];

module.exports = [
  ...escalas.map((cosa) => ({ tipo: 'escala', texto: cosa })),
  ...opciones.map(([texto, ops]) => ({ tipo: 'opcion', texto, ops })),
  ...abiertas.map((texto) => ({ tipo: 'abierta', texto })),
];
