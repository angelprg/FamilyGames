export default function crear({ pintar, aviso, enviar, actualizar }) {
  let antes = '';
  return {
    // Se llama cada segundo: repinta solo si cambió algo.
    pintar(vista) {
      const clave = JSON.stringify(vista);
      if (clave === antes) return;
      antes = clave;
      if (vista.cerrado) return pintar('<h1>Mira la pantalla</h1>', 'lila');
      pintar(`<h1>¿Gatos o perros?</h1><div class="ops">${['gatos', 'perros'].map((x) => `<button data-x="${x}" class="${x === vista.miVoto ? 'si' : ''}">${x}</button>`).join('')}</div>`, 'azul');
      document.querySelectorAll('.ops button').forEach((b) => b.onclick = async () => {
        try { await enviar('votar', { por: b.dataset.x }); aviso(''); } catch (e) { aviso(e.message); }
        actualizar();
      });
    },
  };
}
