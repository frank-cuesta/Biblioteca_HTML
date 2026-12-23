// ----- Copia en Google Drive: la ventana del menú. El motor vive en el marco (src/drive/drive.js) -----
const DRV = (() => { try { return window.parent !== window && window.parent.__drive || null; } catch (e) { return null; } })();
const DRV_MAL = { negado: 'Falta aceptar el permiso para guardar en tu Drive.', permiso: 'Google no dejó guardar. Vuelve a conectar tu cuenta.', lleno: 'Tu Google Drive no tiene espacio. Libera un poco y la copia sigue sola.', red: 'No hay conexión. La copia sigue sola cuando vuelva.', servidor: 'Google no respondió. Lo intento de nuevo en unos minutos.', config: 'La conexión con Google todavía no está lista en esta app.', ventana: 'Tu navegador bloqueó la ventana de Google. Permite las ventanas emergentes de esta página e inténtalo otra vez.', cargando: 'Google todavía está cargando. Inténtalo en unos segundos.', otro: 'Algo falló al armar la copia. Lo intento de nuevo en unos minutos.' };
let DRVV = '', DRVL = [], DRVM = '';
function hace(t) { const m = Math.round((Date.now() - t) / 60000), d = new Date(t), h = d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }); if (m < 1) return 'hace un momento'; if (m < 60) return 'hace ' + pl(m, 'minuto', 'minutos'); const y = new Date(); if (d.toDateString() === y.toDateString()) return 'hoy, ' + h; y.setDate(y.getDate() - 1); return (d.toDateString() === y.toDateString() ? 'ayer' : d.toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })) + ', ' + h; }
function drvLuz(s) { return s.error && s.error !== 'red' ? 'mal' : (!s.permiso && s.pendiente) || s.error === 'red' ? 'pausa' : ''; }
function drvPintar(s) {
  s = s || DRV.estado(); const b = $('drvBtn'), p = b.querySelector('.pt'); b.hidden = !s.disponible; p.hidden = !s.on; p.className = 'pt ' + drvLuz(s);
  const pie = document.querySelector('.side-foot'); if (pie && s.disponible) pie.textContent = s.on ? 'Todo se queda en este navegador, con copia en tu Google Drive.' : 'Todo se queda en este navegador.';
  if (!$('drv').open) return; let h = '';
  $('drvS').textContent = DRVV === 'lista' ? 'Elige cuál quieres recuperar.' : s.on ? s.correo : 'Tu biblioteca, a salvo aunque cambies de computador.';
  if (!s.on) h = `<p>Tus dossiers, notas, cuadernos y progreso viven solo en este navegador. Si conectas tu Google Drive, la app guarda una copia sola mientras estudias.</p>${DRVM ? `<div class="drv-est mal"><i></i><div>${esc(DRVM)}</div></div>` : ''}<div class="drv-acc"><button class="btn pri" data-dr="conectar"${s.fase ? ' disabled' : ''}>${s.fase ? 'Conectando…' : 'Conectar con Google Drive'}</button></div><p class="drv-n">La app solo puede ver los archivos que ella misma crea, nada más de tu Drive. <a href="privacidad.html" target="_blank" rel="noopener">Privacidad</a></p>`;
  else if (DRVV === 'lista') h = `${DRVL.length ? `<ul class="drv-l">${DRVL.map((c, i) => `<li><div><b>${esc(hace(c.t).replace(/^./, x => x.toUpperCase()))}</b><small>${esc(c.equipo)} · ${pl(c.dossiers, 'dossier', 'dossiers')} · ${pl(c.marcas, 'resaltado', 'resaltados')}${c.paginas ? ' · ' + pl(c.paginas, 'página', 'páginas') : ''}${c.fija ? ' · conservada' : ''}</small></div><button class="btn" data-dr="traer" data-i="${i}">Recuperar</button></li>`).join('')}</ul>` : '<p>Todavía no hay copias en tu Drive.</p>'}<div class="drv-acc"><button class="lk" data-dr="volver">Volver</button></div><p class="drv-n">Se suma a lo que ya tienes aquí: no se borra ningún dossier, y de cada nota se queda la versión más reciente.</p>`;
  else if (DRVV === 'hallada') { const c = DRVL[0]; h = `<p>Ya había una copia de tu biblioteca en esta cuenta. ¿La traigo a este navegador?</p><div class="drv-est"><i></i><div><b>${esc(hace(c.t).replace(/^./, x => x.toUpperCase()))}</b><small>${esc(c.equipo)} · ${pl(c.dossiers, 'dossier', 'dossiers')} · ${pl(c.marcas, 'resaltado', 'resaltados')}</small></div></div><div class="drv-acc"><button class="btn pri" data-dr="traer" data-i="0">Traerla</button><button class="btn" data-dr="volver">Ahora no</button></div><p class="drv-n">Se suma a lo que ya tienes aquí. Nada se borra.</p>`; }
  else if (DRVV === 'trayendo') h = '<div class="drv-est va"><i></i><div><b>Trayendo tu biblioteca…</b><small>No cierres esta página.</small></div></div>';
  else {
    const l = drvLuz(s), va = !!s.fase, ult = s.ultimo ? 'Última copia: ' + hace(s.ultimo) : 'Tu primera copia sale en unos segundos';
    const t = va ? ['Guardando…', 'Puedes seguir en lo tuyo.'] : s.error ? ['La copia está detenida', DRV_MAL[s.error] || DRV_MAL.otro] : l === 'pausa' ? ['Hay cambios por guardar', 'Google pide renovar el permiso cada hora. Toca «Guardar ahora», o se renueva solo cuando abras un dossier.'] : ['Todo guardado', ult]; if (!va && !s.error && !l && s.pendiente) t[0] = 'Guardando tus cambios en breve';
    h = `<div class="drv-est ${va ? 'va' : l}"><i></i><div><b>${esc(t[0])}</b><small>${esc(DRVM || t[1])}${(s.error || l) && s.ultimo && !va ? '<br>' + esc(ult) : ''}</small></div></div><div class="drv-acc"><button class="btn pri" data-dr="guardar"${va ? ' disabled' : ''}>Guardar ahora</button><button class="btn" data-dr="lista">Recuperar una copia</button><button class="lk" data-dr="desconectar">Desconectar</button></div><p class="drv-n">Se guarda sola en la carpeta «${esc(s.carpeta)}» de tu Drive, un archivo por día, con los últimos diez.</p>`;
  }
  const f = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.dr; $('drvB').innerHTML = '<div class="drv-c">' + h + '</div>'; if (f) { const x = $('drvB').querySelector(`[data-dr="${f}"]`); if (x) x.focus(); }
}
function drvAbrir() { DRVV = ''; DRVM = ''; openSide(false); DRV.preparar().catch(() => { DRVM = DRV_MAL.red; drvPintar(); }); if (!$('drv').open) $('drv').showModal(); drvPintar(); }
const drvError = e => { if (e && e.cod === 'cerrada') DRVM = ''; else { DRVM = DRV_MAL[e && e.cod] || DRV_MAL.otro; if (!e || !e.cod) console.error(e); } drvPintar(); };
async function drvAccion(a, i) {
  DRVM = '';
  try {
    if (a === 'conectar') { const L = await DRV.conectar(); if (L.length) { DRVL = L; DRVV = 'hallada'; drvPintar(); return; } drvPintar(); await DRV.guardar(); }
    if (a === 'guardar') await DRV.guardar();
    if (a === 'volver') { DRVV = ''; drvPintar(); }
    if (a === 'lista') { await DRV.pase(); DRVL = await DRV.copias(); DRVV = 'lista'; drvPintar(); }
    if (a === 'traer') { const c = DRVL[i], de = DRVV; await DRV.pase(); DRVV = 'trayendo'; drvPintar(); try { const r = await restaurarRespaldo(await unzipEntries(await DRV.bajar(c.id))); DRVV = ''; $('drv').close(); toast('Listo: ' + pl(r.nD, 'dossier', 'dossiers') + ' en tu biblioteca.'); } catch (e) { DRVV = de; throw e; } }
    if (a === 'desconectar') { DRV.desconectar(); toast('Desconectado. Tus copias siguen en tu Drive.'); drvPintar(); }
  } catch (e) { drvError(e); }
}
if (DRV) {
  DRV.alCambiar(s => { if (!document.defaultView) throw 0; drvPintar(s); });
  $('drvBtn').addEventListener('click', drvAbrir); $('drvX').addEventListener('click', () => $('drv').close()); $('drv').addEventListener('click', e => { if (e.target === $('drv')) $('drv').close(); const b = e.target.closest('[data-dr]'); if (b && !b.disabled) drvAccion(b.dataset.dr, +b.dataset.i); });
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#bkDr')) drvAbrir(); if (e.target.closest && e.target.closest('#bkSg')) DRV.guardar().then(renderView, er => { drvAbrir(); drvError(er); }); });
  drvPintar(); try { if (sessionStorage.getItem('autodidacta-drive-ver')) { sessionStorage.removeItem('autodidacta-drive-ver'); setTimeout(drvAbrir, 900); } } catch (e) {}
}
// El aviso del inicio: sin conectar ofrece Drive; conectado, solo habla si la copia lleva más de un día detenida
function drvAviso() {
  const s = DRV && DRV.estado(); if (!s || !s.disponible || !s.on) return null;
  if (!s.pendiente && !s.error) return ''; if (Date.now() - Math.max(s.ultimo, s.ultimo ? 0 : Date.now()) < 864e5) return '';
  return `<p><strong>Tu copia en Google Drive está detenida.</strong> ${esc(s.error ? DRV_MAL[s.error] || DRV_MAL.otro : 'La última es de ' + hace(s.ultimo) + '.')}</p><div class="bk"><button class="btn pri" id="bkSg">Guardar ahora</button></div>`;
}
