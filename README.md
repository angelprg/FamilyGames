# 🐱 Gato encerrado

Juego familiar de gustos, para jugar en el mismo wifi. Cada quien elige su gatito, contesta 10 preguntas en su celular y luego todos adivinan: ¿quién es más fan de…?, ¿quién dijo…? Al final, cada persona recibe su Wrapped.

## Jugar

1. Instala [Node.js](https://nodejs.org) 18 o más nuevo.
2. En esta carpeta corre `node server.js`. No hay que instalar nada más.
3. Abre `http://localhost:3000/pantalla` en la compu (de preferencia conectada a la tele).
4. Cada quien escanea el QR con su celular. Se necesitan 3 personas o más.

Si el firewall pregunta, permite el acceso en **redes privadas**.

## Si los celulares no abren la página

- Revisa que estén en el mismo wifi que la compu, no en datos ni en la red de invitados.
- En la pantalla principal, usa "Probar otra dirección" si aparece. Apaga la VPN si tienes una.
- Algunos routers aíslan los dispositivos entre sí. Comparte internet desde un celular y conecta ahí a todos, compu incluida.

## Puntos

- 100 por adivinar.
- 25 por cada persona que no descubre que la respuesta era tuya.

Todo vive en memoria: si cierras el servidor, se borra la partida. Las preguntas se editan en `preguntas.js`.
