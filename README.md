# 🐱 Gatoteca

Juegos familiares para jugar en el mismo wifi, cada quien desde su celular. Te registras una vez (nombre y gatito) y desde la pantalla principal se elige el juego.

## Juegos

**Gato encerrado.** Cada quien contesta 10 preguntas en su celular y luego todos adivinan: ¿quién es más fan de…?, ¿quién dijo…? Al final, cada persona recibe su Wrapped.

**El mejor fan.** Cada quien elige a su artista favorito de la lista y contesta 5 preguntas sobre él. Gana quien acierte más. Hay 13 artistas con 25 preguntas cada uno, en `juegos/mejor-fan/artistas.js`.

**Gato DJ.** Cada quien busca a cualquier artista, suenan fragmentos de sus canciones en la pantalla principal y hay que reconocerlas, además de preguntas sobre sus discos. La compu necesita internet: usa Deezer y MusicBrainz, sin clave.

**Cocina de gatos.** Dos equipos compiten por sacar sus pedidos. El pedido sale en tu celular, pero el botón lo tiene alguien de tu equipo: hay que gritarlo. Desde 4 personas; si son impares, cada ronda una persona distinta les hace travesuras a las dos cocinas.

**Gato señalado.** Salen situaciones absurdas, incómodas o de miedo y todos votan quién de la familia haría eso. Gana a quien más señalen. Para mayores de 12 años; hay 300 situaciones en `juegos/gato-senalado/situaciones.js` (unas 25 partidas sin repetir). Recuerda las que ya salieron en `usadas.json`, dentro de esa carpeta; bórralo para empezar de cero.

**Subasta a ciegas.** Salen cajas misteriosas y todos pujan en secreto. Cada vez, una persona sabe qué trae la caja y puede mentir. Gana la puja más alta que nadie repita. Desde 3 personas.

**Olimpiadas gatunas.** Diez minijuegos de reflejos, memoria y puntería que corren en cada celular, iguales para todos, con medallero. Desde 2 personas.

**¿Quién se comió el atún?** Un misterio para interrogarse en voz alta: cada celular trae pistas distintas y una persona miente. Cada caso se arma al azar y siempre se puede resolver. Desde 4 personas.

## Jugar

1. Instala [Node.js](https://nodejs.org) 18 o más nuevo.
2. En esta carpeta corre `node server.js`. No hay que instalar nada más.
3. Abre `http://localhost:3000/pantalla` en la compu (de preferencia conectada a la tele).
4. Cada quien escanea el QR con su celular. Ya que estén todos, elijan el juego en la pantalla.

Si el firewall pregunta, permite el acceso en **redes privadas**.

## Si los celulares no abren la página

- Revisa que estén en el mismo wifi que la compu, no en datos ni en la red de invitados.
- En la pantalla principal, usa "Probar otra dirección" si aparece. Apaga la VPN si tienes una.
- Algunos routers aíslan los dispositivos entre sí. Comparte internet desde un celular y conecta ahí a todos, compu incluida.

## Puntos de Gato encerrado

- 100 por adivinar.
- 25 por cada persona que no descubre que la respuesta era tuya.

Todo vive en memoria: si cierras el servidor, se borran la sala y la partida. Las preguntas se editan en `juegos/gato-encerrado/preguntas.js`.

## Agregar otro juego

Cada juego es una carpeta dentro de `juegos/`. Las instrucciones están en `CLAUDE.md` y hay un ejemplo en `juegos/_plantilla`.
