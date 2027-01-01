const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { ErrorJuego } = require('./base/util');
const { Sala } = require('./base/sala');
const { cargar, CARPETA } = require('./base/catalogo');

const sala = new Sala(cargar({ conPlantilla: process.argv.includes('--plantilla') }));
const PUBLICO = path.join(__dirname, 'public');
const TIPOS = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
let puerto = Number(process.env.PORT) || 3000;

// Primero las redes caseras típicas; al final los adaptadores virtuales.
function direcciones() {
  const virtual = /docker|veth|vethernet|br-|virtual|vmware|vbox|utun|tailscale|wsl|zt/i;
  const peso = ({ nombre, ip }) => (virtual.test(nombre) ? 10 : 0) + (ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : 2);
  return Object.entries(os.networkInterfaces())
    .flatMap(([nombre, xs]) => xs.filter((x) => x.family === 'IPv4' && !x.internal && !x.address.startsWith('169.254.')).map((x) => ({ nombre, ip: x.address })))
    .sort((a, b) => peso(a) - peso(b))
    .map(({ ip }) => `http://${ip}:${puerto}`);
}

const leer = (req) => new Promise((ok, mal) => {
  let s = '';
  req.setEncoding('utf8');
  req.on('data', (c) => { s += c; if (s.length > 10000) { mal(new ErrorJuego('Demasiado largo', 413)); req.destroy(); } });
  req.on('end', () => { try { ok(Object(JSON.parse(s || '{}'))); } catch { mal(new ErrorJuego('JSON inválido')); } });
  req.on('error', mal);
});

async function api(req, ruta) {
  const quien = () => sala.porToken(req.headers['x-token']);
  if (req.method === 'GET') {
    if (ruta === '/api/yo') return sala.vista(quien());
    if (ruta === '/api/pantalla') return { ...sala.vista(), urls: direcciones() };
  } else if (req.method === 'POST') {
    const b = await leer(req);
    if (ruta === '/api/entrar') return { token: sala.entrar(b.nombre, b.gato, b.soyYo).token };
    if (ruta === '/api/perfil') { sala.editar(quien(), b.nombre, b.gato); return {}; }
    if (ruta === '/api/accion') { sala.accion(b.sesion, quien(), b.tipo, b.datos); return {}; }
    if (ruta === '/api/pantalla/accion') { sala.accion(b.sesion, null, b.tipo, b.datos); return {}; }
    if (ruta === '/api/pantalla/elegir') { sala.elegir(b.id); return {}; }
    if (ruta === '/api/pantalla/menu') { sala.menu(); return {}; }
    if (ruta === '/api/pantalla/sacar') { sala.sacar(b.id); return {}; }
  }
  throw new ErrorJuego('No existe', 404);
}

// De cada juego solo se sirve su carpeta publico/: /juegos/<id>/x.js -> juegos/<id>/publico/x.js
function archivoDe(ruta) {
  const m = ruta.match(/^\/juegos\/(_?[a-z0-9-]+)\/(.+)$/);
  const raiz = m ? path.join(CARPETA, m[1], 'publico') : PUBLICO;
  const archivo = path.join(raiz, m ? m[2] : ruta === '/' ? 'celular.html' : ruta === '/pantalla' ? 'pantalla.html' : ruta);
  return archivo.startsWith(raiz + path.sep) ? archivo : null;
}

const server = http.createServer(async (req, res) => {
  const ruta = req.url.split('?')[0];
  if (ruta.startsWith('/api/')) {
    let codigo = 200, cuerpo;
    try { cuerpo = await api(req, ruta); } catch (e) {
      codigo = e.codigo || 500;
      cuerpo = { error: e instanceof ErrorJuego ? e.message : 'Algo falló' };
      if (codigo === 500) console.error(e);
    }
    res.writeHead(codigo, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    return res.end(JSON.stringify(cuerpo));
  }
  const archivo = archivoDe(ruta);
  if (!archivo) { res.writeHead(404); return res.end('No existe'); }
  fs.readFile(archivo, (err, datos) => {
    if (err) { res.writeHead(404); return res.end('No existe'); }
    const tipo = TIPOS[path.extname(archivo)] || 'application/octet-stream';
    res.writeHead(200, { 'content-type': tipo + (tipo.startsWith('text') ? '; charset=utf-8' : ''), 'cache-control': 'no-cache' });
    res.end(datos);
  });
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE' && !process.env.PORT && puerto < 3010) { puerto++; return server.listen(puerto, '0.0.0.0'); }
  console.error(e.code === 'EADDRINUSE' ? `El puerto ${puerto} está ocupado. Prueba con otro: PORT=4000` : e);
  process.exit(1);
});
server.on('listening', () => {
  const urls = direcciones();
  console.log(`\n  🐱 Gatoteca\n\n  Pantalla principal (esta compu):  http://localhost:${puerto}/pantalla`);
  console.log(`  Celulares (mismo wifi):           ${urls[0] || 'no encontré una red, ¿estás en el wifi?'}`);
  if (urls.length > 1) console.log(`  Si esa no abre, prueba:           ${urls.slice(1).join('  ')}`);
  console.log('\n  Para cerrar: Ctrl + C\n');
});
server.listen(puerto, '0.0.0.0');
