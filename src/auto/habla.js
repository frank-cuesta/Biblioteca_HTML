// ===== Lo que dice el audiolibro: de lo escrito a lo hablado (sin descargas, sirve para cualquier voz del navegador) =====
// VozES.decir(texto, quitar) -> [{ t: palabra hablada, s, e: de dónde salió en el texto, p: signo que la sigue }]
var VozES = (function () {
  var UN = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
  var DE = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'], CE = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
  function apoc(s) { return s.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un'); }
  function num(n) {
    if (n < 30) return UN[n];
    if (n < 100) return DE[n / 10 | 0] + (n % 10 ? ' y ' + UN[n % 10] : '');
    if (n === 100) return 'cien';
    if (n < 1000) return CE[n / 100 | 0] + (n % 100 ? ' ' + num(n % 100) : '');
    if (n < 1e6) { var m = Math.floor(n / 1000), r = n % 1000; return (m === 1 ? 'mil' : apoc(num(m)) + ' mil') + (r ? ' ' + num(r) : ''); }
    if (n < 1e12) { var M = Math.floor(n / 1e6), q = n % 1e6; return (M === 1 ? 'un millón' : apoc(num(M)) + ' millones') + (q ? ' ' + num(q) : ''); }
    return String(n).split('').map(function (d) { return UN[+d]; }).join(' ');
  }
  function fem(s) { return s.replace(/cientos\b/g, 'cientas').replace(/quinientos/g, 'quinientas').replace(/uno$/, 'una'); }
  function romano(r) { var V = { I: 1, V: 5, X: 10, L: 50, C: 100 }, n = 0; for (var i = 0; i < r.length; i++) { var a = V[r[i]], b = V[r[i + 1]] || 0; n += a < b ? -a : a; } return n; }
  var ROM = /^(?=[IVXLC])(?:C{0,3})(?:XC|XL|L?X{0,3})(?:IX|IV|V?I{0,3})$/;
  var ROMCTX = /^(?:partes?|siglos?|cap[ií]tulos?|dossiers?|vol[uú]men(?:es)?|tomos?|fases?|figuras?|tablas?|anexos?|libros?|cuadrantes?|secci[oó]n(?:es)?|unidad(?:es)?|guerra|mundial|nivel(?:es)?|etapas?|eje|tipo|reich)$/i;
  var REYES = { 1: 'primero', 2: 'segundo', 3: 'tercero', 4: 'cuarto', 5: 'quinto', 6: 'sexto', 7: 'séptimo', 8: 'octavo', 9: 'noveno', 10: 'décimo' };
  var ABR = { 'a. m.': 'a eme', 'p. m.': 'pe eme', 'p. ej.': 'por ejemplo', 'ee. uu.': 'Estados Unidos', 'et al.': 'y colaboradores', 'etc.': 'etcétera', 'dr.': 'doctor', 'dra.': 'doctora', 'sr.': 'señor', 'sra.': 'señora', 'pág.': 'página', 'págs.': 'páginas', 'pp.': 'páginas', 'p.': 'página', 'cap.': 'capítulo', 'vol.': 'volumen', 'núm.': 'número', 'n.º': 'número', 'n.°': 'número', 'aprox.': 'aproximadamente', 'fig.': 'figura', 'vs.': 'contra', 'vs': 'contra', 'cf.': 'compárese', 'a. c.': 'antes de Cristo', 'd. c.': 'después de Cristo', 'a.c.': 'antes de Cristo', 'd.c.': 'después de Cristo', 'min': 'minutos', 'km': 'kilómetros', 'kg': 'kilogramos', 'cm': 'centímetros', 'mb': 'megabytes', 'vi.': '' };
  var SIM = { '%': 'por ciento', '&': 'y', '=': 'igual a', '+': 'más', '×': 'por', '÷': 'entre', '→': ',', '≈': 'aproximadamente', '<': 'menor que', '>': 'mayor que', '≥': 'mayor o igual que', '≤': 'menor o igual que', '°': 'grados', '€': 'euros', '$': 'pesos', '@': 'arroba', '/': '' };
  var LET = { A: 'á', B: 'bé', C: 'cé', D: 'dé', E: 'é', F: 'efe', G: 'gé', H: 'hache', I: 'í', J: 'jota', K: 'cá', L: 'ele', M: 'eme', N: 'ene', 'Ñ': 'eñe', O: 'ó', P: 'pé', Q: 'cú', R: 'erre', S: 'ese', T: 'té', U: 'ú', V: 'uve', W: 'doble uve', X: 'equis', Y: 'yé', Z: 'zeta' };
  function sigla(w) { return /^[A-ZÑ]{2,6}$/.test(w) && !(/^(?:[BCDFGHJKLMNÑPQRSTVWXYZ]?[AEIOU])(?:[BCDFGLMNPRSTZ]?[AEIOU]|[LNRS][BCDFGLMNPRSTZ][AEIOU])*[LNRSD]?$/.test(w) && w.length > 2); }

  function decir(raw, quitar) {
    // lo que nadie diría en voz alta (las citas entre paréntesis) se salta
    var tx = raw.split(''); (quitar || []).forEach(function (q) { for (var i = q[0]; i < q[1] && i < tx.length; i++) tx[i] = ' '; });
    var s = tx.join('').replace(/[\u00ad\u200b]/g, ' ').replace(/[\u00a0\u202f\u2009]/g, ' '), out = [], m, ant = '', plata = '';
    function pon(t, a, b) { t.split(/\s+/).forEach(function (w) { if (w && w !== ',') out.push({ t: w, s: a, e: b, p: '' }); else if (w === ',' && out.length) out[out.length - 1].p = ','; }); }
    var RE = /(https?:\/\/\S+|www\.\S+)|((?:[ap]\. ?m|p\. ?ej|EE\. ?UU|et al|[ad]\. ?C|etc|[Dd]ra?|[Ss]ra?|[Pp]ágs?|pp?|[Cc]ap|[Vv]ol|[Nn]úm|aprox|[Ff]ig|vs|cf)\.|[Nn]\.[º°])|(\d{1,3}(?:[.  ]\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?)(\.?[ºª°])?|([A-Za-zÀ-ÖØ-öø-ÿ]+(?:['’][A-Za-zÀ-ÖØ-öø-ÿ]+)*)|(\.{3}|…)|([.,;:!?])|([—–(\[)\]])|([%&=+×÷→≈<>≥≤€$@])|(\S)/g;
    while ((m = RE.exec(s))) {
      var a = m.index, b = a + m[0].length, L = out[out.length - 1];
      if (m[1]) { pon('enlace', a, b); ant = ''; continue; }
      if (m[2]) { var k = m[2].toLowerCase().replace(/^([ap])\. ?m/, '$1. m').replace(/p\. ?ej/, 'p. ej').replace(/ee\. ?uu/, 'ee. uu').replace(/^([ad])\. ?c/, '$1. c'); if (/^pp?\.$/.test(k) && !/^\s*\d/.test(s.slice(b))) { ant = ''; continue; } pon(ABR[k] || m[2], a, b); if (/^\s*(?:$|[A-ZÁÉÍÓÚ¿¡])/.test(s.slice(b)) && /etc|uu|al|c\.$/.test(k) && (/^\s*$/.test(s.slice(b)))) out[out.length - 1].p = '.'; ant = ''; continue; }
      if (m[3]) {
        var n = m[3], sig = s.slice(b), abr = n;
        if (/^\d{1,3}([. ]\d{3})+/.test(n)) n = n.replace(/[. ](?=\d{3})/g, '');
        var pz = n.split(/[.,]/), t;
        if (m[4]) { t = REYES[+pz[0]] || num(+pz[0]); if (/ª/.test(m[4])) t = t.replace(/o$/, 'a'); if (m[4] === '°') t = num(+pz[0]) + ' grados'; }
        else if (pz.length > 1) { var d = pz[1]; t = num(+pz[0]) + (/,/.test(n) || pz[1].length < 3 ? ' coma ' : ' punto ') + (/^0/.test(d) || d.length > 3 ? d.split('').map(function (x) { return UN[+x]; }).join(' ') : num(+d)); }
        else if (/^0\d/.test(n)) t = n.split('').map(function (x) { return UN[+x]; }).join(' ');
        else { t = num(+n); if (/^\s+(?:p[aá]ginas|horas|semanas|personas|parejas|palabras|veces|partes|mujeres|preguntas|sesiones|ideas|fases|cartas|escalas|condiciones|fuerzas|tareas|formas|claves|etapas)\b/i.test(sig)) t = fem(t); else if (/^\s+[a-záéíóúñ]/.test(sig) && /uno$/.test(t) && !/^\s+(?:de|y|o|a|en|por|que|es|con|al|del|se)\b/.test(sig)) t = apoc(t); }
        // un rango («1939-1945», «3–5») se dice con «a»
        if (/[-–—]$/.test(s.slice(0, a)) && /\d\s?[-–—]$/.test(s.slice(0, a))) { if (L) L.p = ''; pon('a', a, a); }
        if (L && L.p === ':' && /\d:$/.test(s.slice(0, a))) L.p = '';
        pon(t, a, b); ant = ''; if (plata && !/^\s?(?:mil|millones|millón)\b/.test(sig)) { pon(plata, a, b); plata = ''; } continue;
      }
      if (m[5]) {
        var w = m[5], lo = w.toLowerCase();
        if (plata && /^(?:mil|millones|millón)$/.test(lo)) { pon(w + (lo === 'mil' ? ' ' : ' de ') + plata, a, b); plata = ''; ant = ''; continue; }
        if (w === 'US' && s[b] === '$') { plata = 'dólares'; continue; }
        if (ROM.test(w) && (w.length > 1 || ROMCTX.test(ant)) && !(w === 'I' && !ROMCTX.test(ant)) && (ROMCTX.test(ant) || /^[A-ZÁÉÍÓÚ][a-záéíóúñ]+$/.test(ant) || /^(?:II|III|IV|VI|VII|VIII|IX|XI|XII|XIII|XIV|XV|XVI|XVII|XVIII|XIX|XX|XXI)$/.test(w))) { var v = romano(w); pon(/^[A-ZÁÉÍÓÚ][a-záéíóúñ]+$/.test(ant) && !ROMCTX.test(ant) && REYES[v] && !/^(?:XX|XXI)$/.test(w) ? REYES[v] : num(v), a, b); }
        else if (/^(?:min|km|kg|cm|MB)$/.test(w) && /\d\s*$/.test(s.slice(0, a))) pon(ABR[lo], a, b);
        else if (lo === 'vs') pon('contra', a, b);
        else if (w.length === 1 && !/[aeouyAEOUYÁÉÓ]/.test(w)) pon(LET[w.toUpperCase()] || w, a, b);
        else if (sigla(w)) pon(w.split('').map(function (c) { return LET[c]; }).join(' '), a, b);
        else pon(w.replace(/['’]/g, ''), a, b);
        ant = w; continue;
      }
      ant = m[7] && m[7] !== ',' ? '' : ant;
      if (m[6]) { if (L) L.p = '…'; continue; }
      if (m[7]) { if (L && (!L.p || L.p === ',')) L.p = m[7]; continue; }
      if (m[8]) { if (L && !L.p && /[—–(\[)\]]/.test(m[8]) && !(/[–—]/.test(m[8]) && /\d$/.test(s.slice(0, a)) && /^\d/.test(s.slice(b)))) L.p = ','; continue; }
      if (m[9]) { if (m[9] === '$') { var nx = s.slice(b).match(/^\s?[\d.,]+(?:\s?(?:mil|millones))?/); if (nx) { plata = plata || 'pesos'; continue; } } var q = SIM[m[9]]; if (q === ',') { if (L && !L.p) L.p = ','; } else if (q) pon(q, a, b); }
    }
    return out;
  }
  return { decir: decir };
})();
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
