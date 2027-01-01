# Gatoteca

Juegos familiares en el mismo wifi: una compu sirve todo, cada quien juega desde su celular y la pantalla principal (`/pantalla`) va en la tele. Node puro, sin dependencias ni paso de build. Textos en español de México, con tema de gatitos.

## Estructura

- `server.js`: HTTP, archivos estáticos y API.
- `base/`: `sala.js` (registro, jugadores, juego activo), `catalogo.js` (detecta juegos), `util.js` (`ErrorJuego`, `revolver`, `normal`).
- `public/`: registro, menú y utilidades compartidas (`comun.js`, `gatos.js`, `estilo.css`).
- `juegos/<id>/`: un juego por carpeta. Se detecta solo; no hay que registrarlo en ningún lado.

## Agregar un juego

1. Copia `juegos/_plantilla` a `juegos/<id>` (minúsculas, números y guiones).
2. Trabaja **solo dentro de esa carpeta**. Otra sesión puede estar haciendo otro juego: si necesitas cambiar `base/`, `public/` o `server.js`, que sea mínimo y compatible con los demás juegos.
3. Pon pruebas en `juegos/<id>/*.test.js`.

### `juego.js` (servidor)

Exporta `{ nombre, descripcion, minimo, gato, crear }`. `gato` es el índice 0 a 11 de `public/gatos.js` para el menú. `crear()` regresa una partida con:

| Método | Cuándo |
|---|---|
| `entra(jugador)` | Por cada jugador al empezar y por quien llegue tarde, a media partida |
| `accion(jugador, tipo, datos)` | Un celular llamó `enviar(tipo, datos)` |
| `accionPantalla(tipo, datos)` | La pantalla llamó `enviar(tipo, datos)` |
| `vistaCelular(jugador)` / `vistaPantalla()` | Cada segundo por cliente; JSON, sin efectos secundarios |
| `termina()` | Opcional, al volver al menú. Limpia aquí tus timers |

- `jugador` es `{ id, token, nombre, gato }`. Guarda tus datos por `id`, no dentro del objeto, y nunca mandes `token` en una vista.
- Nadie sale a media partida, pero sí puede dejar de responder: que la pantalla siempre pueda avanzar.
- Valida `datos`: viene del celular. Usa `throw new ErrorJuego('mensaje')` para errores que la persona debe leer.
- No mandes en la vista respuestas que todavía son secretas.

### `publico/celular.js` y `publico/pantalla.js` (cliente, módulos ES)

`export default function crear(ctx)` regresa `{ pintar(vista), termina() }`. `termina` es opcional y se llama al salir del juego (para audio o timers). Se crea de nuevo en cada partida, así que el estado local va dentro de la función. Se sirven en `/juegos/<id>/`.

- Celular: `ctx = { app, pintar(html, color), aviso(msg), enviar, actualizar }`. `pintar(vista)` se llama cada segundo: no repintes si nada cambió, o borras lo que alguien escribe.
- Pantalla: `ctx = { app, pie, boton, aviso, enviar, actualizar, animar(clave) }`. `pintar(vista)` se llama solo cuando algo cambió.
- Importa de `/comun.js` y `/gatos.js`. Pasa por `esc()` todo texto escrito por personas.
- `publico/estilo.css` es opcional; empieza cada selector con `body[data-juego="<id>"]`.

## Comandos

- `npm start`: servidor. `npm run dev`: reinicia al guardar (borra la sala) y muestra la plantilla en el menú.
- `npm test`: incluye una prueba de que cada juego cumple el contrato.
