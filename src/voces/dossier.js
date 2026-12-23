// ===== Audiolibro con las voces de la biblioteca (Kitten TTS 2 Mini): Lucía, Carmen, Javier y Diego =====
var VPR = {
  lucia: ['Lucía', 'Mujer · voz clara', .59], carmen: ['Carmen', 'Mujer · voz más grave', 1.62], javier: ['Javier', 'Hombre · voz clara', .35], diego: ['Diego', 'Hombre · voz más grave', .73],
  serena: ['Serena', 'Mujer · muy aguda', .31], grace: ['Grace', 'Mujer · grave', .43], iris: ['Iris', 'Mujer · media', .39], edith: ['Edith', 'Mujer · grave', .61], eleanor: ['Eleanor', 'Mujer · media', .25], martha: ['Martha', 'Mujer · muy grave', .88], diana: ['Diana', 'Mujer · media', .78], otis: ['Otis', 'Hombre · muy grave', .42], vincent: ['Vincent', 'Hombre · media', .51]
};
var VPX = false; try { VPX = localStorage.getItem('autodidacta-voces-extra') === '1'; } catch (err) {}
function vpKeys() { return Object.keys(VPR).slice(0, VPX ? 13 : 4); }
var LEC = null, LECP = null, PV = { ctx: null, gan: null, src: null, raf: 0, cache: new Map(), res: null, prog: 0, etapa: '', falla: '' };
function vPropia() { return AU.propia === 'no' ? '' : VPR[AU.propia] ? AU.propia : 'lucia'; }
// un equipo muy lento no alcanza a hacer la voz a tiempo: se sigue con la del navegador, salvo que la persona insista
function vLenta() { if (AU.insiste) return false; var r = 0; try { r = JSON.parse(localStorage.getItem('autodidacta-voz-v1') || '{}').rtf || 0; } catch (err) {} return r > 1.3 && !!SS && VOCES.length > 0; }
function vLista() { return !!(vPropia() && LEC && LEC.estado().modo) && !vLenta(); }
function vGuardada() { try { return !!JSON.parse(localStorage.getItem('autodidacta-voz-v1') || '{}').listo; } catch (err) { return false; } }
function vCasa() { try { if (window.parent !== window && window.parent.__autodidactaMarco) return window.parent; } catch (err) {} return window; }
function vMotor() {
  if (LEC) return Promise.resolve(LEC); if (LECP) return LECP; var W = vCasa();
  LECP = new Promise(function (si, no) {
    if (W.__lector) { si(W.__lector); return; }
    var s = W.document.createElement('script'); s.src = new URL('voces/lector.js', location.href).href; s.onload = function () { si(W.__lector); }; s.onerror = function () { s.remove(); no(new Error('sin conexión')); }; W.document.head.appendChild(s);
  }).then(function (l) { LEC = l; return l; }); LECP.catch(function () { LECP = null; }); return LECP;
}
function vPreparar() {
  if (PV.etapa) return PV.prom; PV.etapa = vGuardada() ? 'preparar' : 'bajar'; PV.prog = 0; PV.falla = ''; PV.nueva = PV.etapa === 'bajar'; setTimeout(vPinta, 0);
  PV.prom = vMotor().then(function (l) { return l.preparar(function (x, e) { PV.prog = x; PV.etapa = e; vPinta(); }); }).then(function (r) { PV.etapa = ''; vPinta(); if (vLenta()) toast('Este equipo no alcanza a hacer la voz a tiempo. Sigo con la del navegador.'); else if (r.rtf > .95) toast('En este equipo la voz va justa: puede hacer alguna pausa.'); return r; });
  PV.prom.catch(function (e) { PV.etapa = ''; PV.falla = /descarga|conexi|fetch|network/i.test(e.message) ? 'No se pudo descargar la voz. Revisa tu conexión e inténtalo otra vez.' : 'Este equipo no pudo preparar la voz. Puedes usar la del navegador.'; console.warn('Voces:', e); vPinta(); });
  return PV.prom;
}
function vNombre() {
  var p = vPropia(); if (!p || (vLenta() && !PV.etapa)) return ''; var n = VPR[p][0]; if (PV.etapa === 'bajar') return n + ' viene en camino · ' + Math.round(PV.prog * 100) + ' %'; if (PV.etapa) return n + ' se está preparando…'; return vLista() || vGuardada() ? n : '';
}
function vPinta() { var e = auBar.querySelector('.au-v'); if (e) e.textContent = auVoz(); var c = $('vpPie'); if (c) c.innerHTML = vPie(); }
function auVoz() { var p = vNombre(); if (p) return p; var v = SLOTS[curK()]; return SLAB[curK()] + (v ? ' · ' + vName(v) : ''); }

// ---- qué se dice de cada frase (sin las citas) y de qué palabra del texto sale cada cosa ----
function vCitas(el) {
  var raw = rawOf(el), L = [];
  Array.prototype.forEach.call(el.querySelectorAll('.cita'), function (c) { var t = c.textContent, a = posOf(el, c, 0), z = a + t.length, i = t.indexOf('('); if (i >= 0) { a += i; if (raw[z] === ')') z++; } L.push([a, z, i >= 0]); });
  if (!L.length) return [];
  var out = L.filter(function (q) { return q[2]; }), re = /\(([^()]*)\)/g, m;
  while ((m = re.exec(raw))) {
    var a0 = m.index, z0 = a0 + m[0].length, den = L.filter(function (q) { return !q[2] && q[0] >= a0 && q[1] <= z0; }); if (!den.length) continue;
    var resto = '', p = a0 + 1; den.forEach(function (q) { resto += raw.slice(p, q[0]); p = q[1]; }); resto += raw.slice(p, z0 - 1);
    if (!resto.replace(/\b(?:ver|véase|vea|citad[oa] en|como se cita en|cf|p|pp|párr|cap|e|y|en|también)\b\.?|[\d\s,;.:–-]/gi, '')) out.push([a0, z0]); else den.forEach(function (q) { out.push(q); });
  }
  return out;
}
function vDecir(it) {
  if (it.d) return it.d;
  if (it.el.tagName === 'H2') it.d = VozES.decir(it.t).map(function (w) { w.x = 1; return w; });
  else { var raw = rawOf(it.el).slice(it.s, it.e), q = (it.el.__citas = it.el.__citas || vCitas(it.el)).map(function (c) { return [Math.max(0, c[0] - it.s), c[1] - it.s]; }).filter(function (c) { return c[1] > 0; }); it.d = VozES.decir(raw, q); }
  return it.d;
}
function hlPal(it, w) { if (!HASH || !w || w.x) return; var r = rangeOf(it.el, it.s + w.s, Math.min(it.e, it.s + w.e)); if (r) CSS.highlights.set('aud-word', new Highlight(r)); }
// lo que respira la voz antes de la frase que sigue, en segundos
function vPausa(a, b) {
  if (!a || !b) return 0; var x = a.el, y = b.el, H = /^H[1-4]$/; if (x === y) return .2;
  var s = y.tagName === 'H2' ? 1.4 : H.test(y.tagName) ? .95 : x.tagName === 'H2' ? .85 : H.test(x.tagName) ? .55 : /^T[DH]$/.test(y.tagName) ? .3 : y.tagName === 'LI' ? .4 : .62;
  return s / AU.vel;
}

// ---- preparar por adelantado ----
function vTrozos(it) { // una frase larga se parte donde haya un signo
  if (it.tz && it.tzm === LEC.estado().modo) return it.tz; var max = LEC.estado().rtf > .5 ? 110 : 300, d = vDecir(it), out = [], ini = 0;
  function mete(a, z) {
    var P = d.slice(a, z), F = VozES.fonemas(P); if (F.ps.length <= max * 1.25 || z - a < 4) { out.push({ P: P, F: F }); return; }
    var mej = -1, med = (a + z) / 2, k; for (k = a + 2; k < z - 2; k++) if (d[k].p && (mej < 0 || Math.abs(k - med) < Math.abs(mej - med))) mej = k;
    if (mej < 0) { if (F.ps.length < 340) { out.push({ P: P, F: F }); return; } mej = Math.floor(med); } mete(a, mej + 1); mete(mej + 1, z);
  }
  if (d.length) mete(ini, d.length); it.tz = out; it.tzm = LEC.estado().modo; return out;
}
function vAudio(c) {
  var k = vPropia() + '|' + AU.vel + '|' + c.F.ps, h = PV.cache.get(k); if (h) { PV.cache.delete(k); PV.cache.set(k, h); return h; }
  var p = LEC.decir(c.F.ps, vPropia(), AU.vel).then(function (r) { p.s = r.s; return r; }); p.s = c.F.ps.length / 15 / AU.vel; p.catch(function () { if (PV.cache.get(k) === p) PV.cache.delete(k); }); PV.cache.set(k, p);
  var tot = 0; Array.from(PV.cache.keys()).reverse().forEach(function (q) { tot += PV.cache.get(q).s; if (tot > 260) PV.cache.delete(q); }); return p;
}
function vAdelanta(i, seg) { var s = 0; for (var j = i; j < AQ.seq.length && s < seg && j < i + 14; j++) vTrozos(AQ.seq[j]).forEach(function (c) { s += vAudio(c).s; }); }
function vCtx() {
  if (PV.ctx) return PV.ctx; var C = (window.__AC && window.__AC()) || window.AudioContext || window.webkitAudioContext, W = vCasa(); PV.ctx = W.__vozCtx && W.__vozCtx.state !== 'closed' ? W.__vozCtx : (W.__vozCtx = new C());
  PV.gan = PV.ctx.createGain(); PV.gan.connect(PV.ctx.destination); return PV.ctx;
}
function vCalla() { cancelAnimationFrame(PV.raf); clearTimeout(PV.esp); if (PV.src) { var s = PV.src; PV.src = null; s.onended = null; try { PV.gan.gain.setTargetAtTime(0, PV.ctx.currentTime, .012); s.stop(PV.ctx.currentTime + .06); } catch (err) {} } }
function vHabla(ant) {
  var it = AQ.seq[AQ.i], tok = ++AQ.tok; if (!it) { auStop(true); return; }
  var tz = vTrozos(it); if (!tz.length) { AQ.i++; if (AQ.i >= AQ.seq.length) auStop(true); else vHabla(ant); return; }
  var ctx = vCtx(), res = PV.res && PV.res.it === it && PV.res.k === vPropia() + AU.vel ? PV.res : null, desde = ctx.currentTime + (res ? 0 : vPausa(ant, it)); PV.res = null;
  if (ctx.state === 'suspended') ctx.resume();
  vAdelanta(AQ.i, 32);
  function trozo(n, off) {
    var c = tz[n], tarda = setTimeout(function () { if (tok === AQ.tok) auBar.classList.add('espera'); }, 700);
    vAudio(c).then(function (r) {
      clearTimeout(tarda); if (tok !== AQ.tok || !AQ.on) return; auBar.classList.remove('espera');
      var falta = desde - ctx.currentTime; PV.esp = setTimeout(function () {
        if (tok !== AQ.tok || !AQ.on) return;
        if (n === 0 || off) { hlSent(it); follow(it); paintProg(); }
        var b = ctx.createBuffer(1, r.w.length, LEC.HZ), s = ctx.createBufferSource(); b.getChannelData(0).set(r.w); s.buffer = b; s.connect(PV.gan);
        PV.gan.gain.cancelScheduledValues(0); PV.gan.gain.setValueAtTime(VPR[vPropia()][2] * 1.15, ctx.currentTime); s.start(0, off || 0); PV.src = s; var t0 = ctx.currentTime - (off || 0), kk = -1, fin = c.F.fin.map(function (f) { return r.t[Math.min(f, r.t.length) - 1] || 0; });
        PV.pos = function () { return { it: it, n: n, off: Math.max(0, ctx.currentTime - t0), c: c, fin: fin }; };
        s.onended = function () { if (tok !== AQ.tok) return; cancelAnimationFrame(PV.raf); PV.src = null; desde = ctx.currentTime + .1; if (n + 1 < tz.length) { trozo(n + 1); return; } AQ.i++; if (AQ.i >= AQ.seq.length) { auStop(true); return; } vHabla(it); };
        (function pinta() { if (tok !== AQ.tok) return; var t = ctx.currentTime - t0 + .03, k = 0; while (k < fin.length - 1 && fin[k] < t) k++; if (k !== kk) { kk = k; hlPal(it, c.P[k]); } PV.raf = requestAnimationFrame(pinta); })();
      }, Math.max(0, falta * 1000));
    }, function (e) {
      clearTimeout(tarda); if (tok !== AQ.tok || !AQ.on) return; if (/cancelado/.test(e.message)) { trozo(n, off); return; }
      console.warn('Voces:', e); PV.fallas = (PV.fallas || 0) + 1; if (PV.fallas > 2 && SS) { PV.fallas = 0; AU.propia = 'no'; toast('La voz se detuvo. Sigo con la del navegador.'); paintBar(); speak(); return; } AQ.i++; vHabla(it);
    });
  }
  if (res) trozo(res.n, res.off); else trozo(0, 0);
}
function vGuardaPos() { // al pausar se recuerda la palabra, para seguir desde ahí
  if (!PV.src || !PV.pos) return; var p = PV.pos(), k = 0; while (k < p.fin.length - 1 && p.fin[k] < p.off) k++; PV.res = { it: p.it, n: p.n, off: Math.max(0, (k ? p.fin[k - 1] : 0) - .02), k: vPropia() + AU.vel };
}

// ---- elegir quién lee ----
function vPie() {
  if (PV.etapa === 'bajar') return '<div class="vp-bar"><i style="width:' + (PV.prog * 100).toFixed(1) + '%"></i></div><p>Las voces vienen en camino: ' + Math.round(PV.prog * 100) + ' %. ' + (SS && VOCES.length ? 'Mientras tanto te lee la del navegador, y el cambio se hace solo.' : 'Empiezan apenas lleguen.') + '</p>';
  if (PV.etapa) return '<p>Preparando la voz…</p>';
  if (PV.falla) return '<p>' + PV.falla + '</p><button type="button" class="vp-baja" data-a="vp-bajar">Intentar otra vez</button>';
  if (!vGuardada()) return '<button type="button" class="vp-baja" data-a="vp-bajar">Traer las cuatro voces</button><p>Se descargan una sola vez (unos 90 MB) y hablan en tu equipo, también sin internet.</p>';
  if (vLenta()) return '<p>Este equipo no alcanza a hacer estas voces a tiempo, así que te lee la del navegador. Si tocas una, la uso igual, con pausas.</p>';
  return '';
}
function vPanel() {
  var p = vPropia(), ks = KEYS();
  return '<p class="au-ph">¿Quién te lee?</p>' + vpKeys().map(function (k) { return '<div class="vp-f' + (p === k ? ' on' : '') + '"><button type="button" class="vp-oir" data-hola="' + k + '" aria-label="Oír a ' + VPR[k][0] + '">' + I.play + '</button><button type="button" class="vp-n" data-p="' + k + '" aria-pressed="' + (p === k) + '"><b>' + VPR[k][0] + '</b><span>' + VPR[k][1] + '</span></button></div>'; }).join('') + '<div class="vp-pie" id="vpPie">' + vPie() + '</div>' +
    '<details class="vp-nav"' + (p ? '' : ' open') + '><summary>Voces de este navegador</summary>' + ks.map(function (k) { var v = SLOTS[k]; return '<button class="au-opt' + (!p && curK() === k ? ' on' : '') + '" data-v="' + k + '"><b>' + SLAB[k] + '</b><span>' + vName(v) + ' · ' + (LOC[v.lang] || v.lang) + (/natural|online|neural/i.test(v.name) ? ' · natural' : '') + '</span></button>'; }).join('') + (ks.length ? '' : '<p>Este navegador no trae voces en español.</p>') +
    (VOCES.length > 4 ? '<label class="au-more">Cambiar la voz de «' + SLAB[curK()] + '»<select id="auAll">' + VOCES.map(function (v) { return '<option' + (SLOTS[curK()] === v ? ' selected' : '') + '>' + v.name.replace(/"/g, '') + '</option>'; }).join('') + '</select></label>' : '') + '</details>';
}
function vHola(k) { if (PV.hola) PV.hola.pause(); if (AQ.on) auPause(); PV.hola = new Audio(new URL('voces/hola-' + k + '.mp3', location.href).href); PV.hola.play().catch(function () {}); }
function vTraer() { // baja o prepara; al terminar, si está leyendo, cambia entre dos párrafos
  vPreparar().then(function () { if (AQ.on && PV.enEspera) { PV.enEspera = false; speak(); } }, function () { if (AQ.on && PV.enEspera) { PV.enEspera = false; if (SS) speak(); else auPause(); } });
}
function vClic(b) {
  var d = b.dataset; if (d.hola) { vHola(d.hola); return true; }
  if (d.p) { var was = AQ.on; if (was) auPause(); if (PV.hola) PV.hola.pause(); AU.propia = d.p; if (vLenta()) AU.insiste = 1; auSave(); if (LEC) LEC.vaciar(); PV.cache.clear(); var baja = !vLista() && !vGuardada(); paintBar(); if (was) auPlay(); if (baja && !PV.etapa) auPopShow({ k: 'voz', h: vPanel() }); else if (!was && !baja) vHola(d.p); return true; }
  if (d.a === 'vp-bajar') { vTraer(); return true; }
  return false;
}
