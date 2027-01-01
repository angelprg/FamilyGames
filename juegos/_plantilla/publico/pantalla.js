import { color } from '/comun.js';

export default function crear({ app, pie, boton, aviso, enviar, actualizar, animar }) {
  let vista;
  boton.onclick = async () => {
    try { await enviar(vista.cerrado ? 'otra' : 'cerrar'); aviso(''); } catch (e) { aviso(e.message); }
    actualizar();
  };
  return {
    pintar(v) {
      vista = v;
      color(v.cerrado ? 'lila' : 'azul');
      app.innerHTML = v.cerrado ? `<h1>Gatos ${v.gatos}, perros ${v.perros}</h1>` : '<h1>¿Gatos o perros?</h1><h2>Voten en su celular</h2>';
      pie.textContent = v.cerrado ? '' : `Faltan ${v.faltan}`;
      boton.textContent = v.cerrado ? 'Otra vez' : 'Ver resultado';
      animar(String(v.cerrado));
    },
  };
}
