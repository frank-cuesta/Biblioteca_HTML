// ===== Cómo se dice un texto en español: de lo escrito a lo hablado, y de ahí a los sonidos que entiende la voz =====
// VozES.decir(raw, quitar)  -> [{ t: palabra hablada, s, e: de dónde salió en el texto, p: signo que la sigue }]
// VozES.fonemas(palabras)   -> { ps: cadena de sonidos, fin: [dónde termina cada palabra en esa cadena] }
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
  var ABR = { 'p. ej.': 'por ejemplo', 'ee. uu.': 'Estados Unidos', 'et al.': 'y colaboradores', 'etc.': 'etcétera', 'dr.': 'doctor', 'dra.': 'doctora', 'sr.': 'señor', 'sra.': 'señora', 'pág.': 'página', 'págs.': 'páginas', 'pp.': 'páginas', 'p.': 'página', 'cap.': 'capítulo', 'vol.': 'volumen', 'núm.': 'número', 'n.º': 'número', 'n.°': 'número', 'aprox.': 'aproximadamente', 'fig.': 'figura', 'vs.': 'contra', 'vs': 'contra', 'cf.': 'compárese', 'a. c.': 'antes de Cristo', 'd. c.': 'después de Cristo', 'a.c.': 'antes de Cristo', 'd.c.': 'después de Cristo', 'min': 'minutos', 'km': 'kilómetros', 'kg': 'kilogramos', 'cm': 'centímetros', 'mb': 'megabytes', 'vi.': '' };
  var SIM = { '%': 'por ciento', '&': 'y', '=': 'igual a', '+': 'más', '×': 'por', '÷': 'entre', '→': ',', '≈': 'aproximadamente', '<': 'menor que', '>': 'mayor que', '≥': 'mayor o igual que', '≤': 'menor o igual que', '°': 'grados', '€': 'euros', '$': 'pesos', '@': 'arroba', '/': '' };
  var LET = { A: 'á', B: 'bé', C: 'cé', D: 'dé', E: 'é', F: 'efe', G: 'gé', H: 'hache', I: 'í', J: 'jota', K: 'cá', L: 'ele', M: 'eme', N: 'ene', 'Ñ': 'eñe', O: 'ó', P: 'pé', Q: 'cú', R: 'erre', S: 'ese', T: 'té', U: 'ú', V: 'uve', W: 'doble uve', X: 'equis', Y: 'yé', Z: 'zeta' };
  // palabras de otros idiomas, escritas como se dicen
  var OTRAS = { burnout: 'bérnaut', feedback: 'fídbac', mindfulness: 'máinfulnes', software: 'sófguer', hardware: 'járguer', online: 'onláin', offline: 'ofláin', marketing: 'márquetin', coaching: 'cóuchin', coach: 'cóuch', design: 'disáin', designs: 'disáins', dossier: 'dosié', dossiers: 'dosiés', app: 'ap', apps: 'aps', web: 'güeb', email: 'iméil', ranking: 'ránquin', stress: 'estrés', test: 'test', tests: 'tests', insight: 'ínsait', insights: 'ínsaits', self: 'self', flashcards: 'fláshcards', podcast: 'pódcast', streaming: 'estrímin', startup: 'estártap', startups: 'estártaps', business: 'bísnes', lean: 'lin', canvas: 'cánvas', deep: 'dip', work: 'guérk', learning: 'lérnin', machine: 'mashín', google: 'gúguel', youtube: 'iutúb', facebook: 'féisbuc', chatgpt: 'chat ge pe te', claude: 'clod', freud: 'fróid', piaget: 'piayé', vygotsky: 'vigotsqui', rousseau: 'rusó', foucault: 'fucó', nietzsche: 'níche', jung: 'yung', bowlby: 'bóulbi', ainsworth: 'éinsuorz', gottman: 'gótman', ebbinghaus: 'ébingaus', clausewitz: 'cláusevits', blitzkrieg: 'blitscrig', roosevelt: 'rúsvelt', churchill: 'chérchil', washington: 'guáshinton', harvard: 'járvard', stanford: 'estánford', york: 'yorc', beck: 'bec', skinner: 'esquíner', rogers: 'róyers', maslow: 'máslou', pomodoro: 'pomodoro', lofi: 'lófai', whisky: 'güisqui', jazz: 'yas', rock: 'roc', ballet: 'balé', hobby: 'jobi', show: 'shou', stock: 'estoc', status: 'estatus', smartphone: 'esmárfoun', wifi: 'güifi' };
  function sigla(w) { return /^[A-ZÑ]{2,6}$/.test(w) && !(/^(?:[BCDFGHJKLMNÑPQRSTVWXYZ]?[AEIOU])(?:[BCDFGLMNPRSTZ]?[AEIOU]|[LNRS][BCDFGLMNPRSTZ][AEIOU])*[LNRSD]?$/.test(w) && w.length > 2); }

  function decir(raw, quitar) {
    // lo que nadie diría en voz alta (las citas entre paréntesis) se salta
    var tx = raw.split(''); (quitar || []).forEach(function (q) { for (var i = q[0]; i < q[1] && i < tx.length; i++) tx[i] = ' '; });
    var s = tx.join('').replace(/[\u00ad\u200b]/g, ' ').replace(/[\u00a0\u202f\u2009]/g, ' '), out = [], m, ant = '', plata = '';
    function pon(t, a, b, o) { t.split(/\s+/).forEach(function (w) { if (w && w !== ',') out.push(o ? { t: w, s: a, e: b, p: '', o: o } : { t: w, s: a, e: b, p: '' }); else if (w === ',' && out.length) out[out.length - 1].p = ','; }); }
    var RE = /(https?:\/\/\S+|www\.\S+)|((?:p\. ?ej|EE\. ?UU|et al|[ad]\. ?C|etc|[Dd]ra?|[Ss]ra?|[Pp]ágs?|pp?|[Cc]ap|[Vv]ol|[Nn]úm|aprox|[Ff]ig|vs|cf)\.|[Nn]\.[º°])|(\d{1,3}(?:[.  ]\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?)(\.?[ºª°])?|([A-Za-zÀ-ÖØ-öø-ÿ]+(?:['’][A-Za-zÀ-ÖØ-öø-ÿ]+)*)|(\.{3}|…)|([.,;:!?])|([—–(\[)\]])|([%&=+×÷→≈<>≥≤€$@])|(\S)/g;
    while ((m = RE.exec(s))) {
      var a = m.index, b = a + m[0].length, L = out[out.length - 1];
      if (m[1]) { pon('enlace', a, b); ant = ''; continue; }
      if (m[2]) { var k = m[2].toLowerCase().replace(/p\. ?ej/, 'p. ej').replace(/ee\. ?uu/, 'ee. uu').replace(/^([ad])\. ?c/, '$1. c'); if (/^pp?\.$/.test(k) && !/^\s*\d/.test(s.slice(b))) { ant = ''; continue; } pon(ABR[k] || m[2], a, b); if (/^\s*(?:$|[A-ZÁÉÍÓÚ¿¡])/.test(s.slice(b)) && /etc|uu|al|c\.$/.test(k) && (/^\s*$/.test(s.slice(b)))) out[out.length - 1].p = '.'; ant = ''; continue; }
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
        else if (OTRAS[lo]) pon(OTRAS[lo], a, b, / /.test(OTRAS[lo]) ? '' : w);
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

  // ---- de letras a sonidos (acento latino: con seseo y yeísmo) ----
  var ATONAS = {}; 'el la los las de del a al y e o u en con por que se me te le les lo nos su sus mi mis tu tus si sin quien como cuando para pero porque aunque donde desde hasta entre sobre mientras hacia ante bajo quienes'.split(' ').forEach(function (w) { ATONAS[w] = 1; });
  // las que la voz aprendió con acento suave
  var SUAVES = { sobre: 1, como: 1, cuando: 1, para: 1, pero: 1, porque: 1, aunque: 1, donde: 1, desde: 1, hasta: 1, entre: 1, mientras: 1, hacia: 1, ante: 1, bajo: 1, quienes: 1 };
  var AC = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u' };
  function crudo(w) { // -> lista de sonidos; las vocales llevan v:1 y, si traen tilde, ac:1
    var s = w.toLowerCase().normalize('NFC').replace(/à/g, 'a').replace(/è/g, 'e').replace(/ò/g, 'o').replace(/[âãåä]/g, 'a').replace(/[êë]/g, 'e').replace(/[îï]/g, 'i').replace(/[ôõøö]/g, 'o').replace(/[ûù]/g, 'u').replace(/ç/g, 's').replace(/ß/g, 'ss').replace(/ÿ/g, 'y'), o = [], i = 0;
    s = s.replace(/^ps(?=[aeiouáéíóú])/, 's').replace(/^gn/, 'n').replace(/^pt/, 't').replace(/^x/, 's').replace(/^s(?=[bcdfgkmnpqt])/, 'es').replace(/^méxi/, 'méji').replace(/^mexi/, 'meji').replace(/^texas$/, 'tejas').replace(/^oaxaca/, 'oajaca').replace(/ing(s?)$/, 'in$1').replace(/ph/g, 'f').replace(/th/g, 't').replace(/sch/g, 'sh').replace(/ck/g, 'k').replace(/([bdfgkmpstz])\1+/g, '$1');
    function c(x) { o.push({ f: x }); }
    while (i < s.length) {
      var h = s[i], n = s[i + 1] || '', n2 = s[i + 2] || '';
      if (/[aeouáéíóúiü]/.test(h)) { o.push({ f: h === 'ü' ? 'u' : AC[h] || h, v: 1, ac: AC[h] ? 1 : 0, di: h === 'ü' ? 1 : 0 }); i++; continue; }
      if (h === 'c') { if (n === 'h') { c('ʧ'); i += 2; } else if (/[eiéí]/.test(n)) { c('s'); i++; } else { c('k'); i++; } continue; }
      if (h === 'g') { if (/[eiéí]/.test(n)) { c('x'); i++; } else if (n === 'u' && /[eiéí]/.test(n2)) { c('g'); i += 2; } else { c('g'); i++; } continue; }
      if (h === 'q') { c('k'); i += n === 'u' ? 2 : 1; continue; }
      if (h === 'h') { if (o.length === 0 && n === 'i' && /[eé]/.test(n2)) { c('ʝ'); i += 2; } else i++; continue; }
      if (h === 'j') { c('x'); i++; continue; }
      if (h === 'l' && n === 'l') { c('ʝ'); i += 2; continue; }
      if (h === 'ñ') { c('ɲ'); i++; continue; }
      if (h === 'r') { if (n === 'r') { c('r'); i += 2; } else { c(o.length === 0 || /[nls]/.test(s[i - 1] || '') ? 'r' : 'ɾ'); i++; } continue; }
      if (h === 's' && n === 'h') { c('ʃ'); i += 2; continue; }
      if (h === 'v' || h === 'b') { c('b'); i++; continue; }
      if (h === 'x') { c('k'); c('s'); if (n === 'c' && /[eiéí]/.test(n2)) i++; i++; continue; }
      if (h === 'y') { if (!n || !/[aeouáéíóú]/.test(n)) o.push({ f: 'i', v: 1, ac: 0, y: 1 }); else c('ʝ'); i++; continue; }
      if (h === 'z') { c('s'); i++; continue; }
      if (h === 'w') { o.push({ f: 'u', v: 1, ac: 0 }); i++; continue; }
      if (/[dfkmnplt]/.test(h) || h === 's') c(h); i++;
    }
    return o;
  }
  function silabas(o, w) { // marca qué vocales son núcleo de sílaba
    var nuc = [], uir = /[^gq]uir(?:se|lo|la)?$|[^gq]uid[oa]s?$/i.test(w);
    for (var i = 0; i < o.length; i++) {
      if (!o[i].v) continue; var x = o[i], p = o[i - 1], q = o[i + 1], deb = /[iu]/.test(x.f) && !x.ac && !x.di;
      if (deb) {
        if (q && q.v && !(q.f === x.f) && !(x.f === 'u' && q.f === 'i' && uir && !q.ac && /uir/i.test(w)) ) { x.g = 1; continue; } // sube: ia, ue, ui
        if (p && p.v && !p.g && p.f !== x.f) { x.c = 1; continue; } // baja: ai, eu
      }
      nuc.push(i);
    }
    return nuc;
  }
  function palabra(w) {
    var pre = '', m = w.match(/^(.{3,})mente$/i);
    if (m && !/^(?:cle|vehe|inhe)$/i.test(m[1])) { var base = palabra(m[1]); return base.concat(palabra('ménte')); }
    var o = crudo(w), nuc = silabas(o, w); if (!nuc.length) return o;
    var t = -1; nuc.forEach(function (i, k) { if (o[i].ac) t = k; });
    if (t < 0) t = nuc.length === 1 ? 0 : /[aeiouáéíóúns]$/i.test(w) ? nuc.length - 2 : nuc.length - 1;
    o[nuc[t]].a = 1; for (var k = 0; k <= t - 2; k += 2) o[nuc[k]].a = 2;
    return o;
  }
  var ESQ = { a: 1, e: 1, i: 1, o: 1, u: 1 };
  function fonemas(P) {
    var ps = '', fin = [], prev = null; // prev: último sonido de la palabra anterior (null tras una pausa)
    P.forEach(function (it, x) {
      var w = it.t, lo = w.toLowerCase(), o = palabra(w), at = ATONAS[lo] && !(P.length === 1), sig = P[x + 1];
      if (at) o.forEach(function (z) { if (z.a) z.a = SUAVES[lo] ? 2 : 0; });
      if (lo === 'muy') o = [{ f: 'm' }, { f: 'u', v: 1, a: 1 }, { f: 'i', v: 1, c: 1 }];
      if (lo === 'y') o = [{ f: 'i', v: 1 }];
      var r = '';
      for (var i = 0; i < o.length; i++) {
        var z = o[i], ant = i ? o[i - 1] : prev, q = o[i + 1] || (it.p || !sig ? null : { f: crudo(sig.t)[0] ? crudo(sig.t)[0].f : '', fuera: 1 }), f = z.f, qf = q ? q.f : '';
        if (z.v) {
          var ac = z.a === 1 ? 'ˈ' : z.a === 2 ? 'ˌ' : '', nx = o[i + 1];
          if (z.g) { r += (ant && (ant.f === 'r' || (ant.f === 'ɾ' && i > 1 && !o[i - 2].v)) && nx && nx.a === 1) ? f : f === 'i' ? 'j' : 'w'; continue; }
          if (z.c) continue;
          var dip = nx && nx.c ? nx.f : '';
          if (dip) f = { ai: 'I', ei: 'A', au: 'W', eu: 'eʊ', oi: 'oɪ', ou: 'ow', ui: 'uj', iu: 'iw' }[f + dip] || f;
          if (f === 'e' && z.a === 1 && qf === 'n' && o[i + 2] && /[tsd]/.test(o[i + 2].f) && lo.slice(-5) !== 'mente' && lo !== 'ménte') f = 'ɛ';
          r += ac + f; continue;
        }
        var vAnt = ant && (ant.v || ant === 1), nas = ant && /[mnɲ]/.test(ant.f || '');
        if (/[bdg]/.test(f)) {
          var sua = { b: 'β', d: 'ð', g: 'ɣ' }[f], dur = f === 'g' ? 'ɡ' : f, fuerte = !ant || nas;
          var coda = !(o[i + 1] && (o[i + 1].v || /[ɾl]/.test(o[i + 1].f)));
          if (coda) fuerte = !o[i + 1] || !(f === 'b' ? /[slɾrʝx]/ : f === 'd' ? /[bxʝ]/ : /[^\s\S]/).test(o[i + 1].f);
          r += fuerte ? dur : sua;
        } else if (f === 'n') r += /[bp]/.test(qf) ? 'm' : /[gx]/.test(qf) || (q && q.g && qf === 'u' && 0) ? 'ŋ' : qf === 'ʝ' && !(q && q.fuera) ? 'ɲ' : 'n';
        else if (f === 'ʝ' && ant && ant.f === 'n' && i) r += '';
        else if (f === 'p' && o[i + 1] && o[i + 1].f === 't') r += 'pː';
        else r += f;
      }
      if (r) { ps += (ps ? ' ' : '') + r; }
      prev = it.p ? null : o[o.length - 1] || prev;
      if (it.p) ps += it.p;
      fin.push(ps.length);
    });
    if (ps && !/[.!?…]$/.test(ps)) ps = ps.replace(/[,;:]$/, '') + '.';
    return { ps: ps, fin: fin };
  }
  return { decir: decir, fonemas: fonemas, numero: num };
})();
if (typeof module !== 'undefined') module.exports = VozES;
