  // ===== Los lugares: por dónde se camina, por dónde pasa la cámara y qué se ve desde cada parte =====
  // Medidas en metros. Deben coincidir con los muebles de src/cafe/blender/cafeteria/ (lugar.py, altillo.py, juegos.py, patio.py).
  var ALT = 2.75, ESX0 = 4.64, ESX1 = 8.0, ESY = 6.13; // altillo y escalera (sube de x = 8 hacia x = 4,64)
  function techo(x) { return 3.6 + (Math.min(x, 3.5) + 3.5) * 1.6 / 7; }
  // obstáculos redondos y cuadrados de cada piso
  var CIR = [[-2.45, 3.75, .62], [-2.43, 4.6, .4], [-2.47, 2.9, .4], [-2.5, 0, .62], [-2.5, .8, .38], [-2.48, -.82, .38], [1.35, 1.6, .6], [1.35, 2.45, .38], [1.32, .75, .38], [-.76, 4.55, .34], [-2.35, 5.25, .5], [2.78, .35, .4], [-.82, -1.2, .28],
    [7.25, 0, .3], [5.05, .15, .6], [5.05, -.62, .33], [4.32, .4, .32], [5.8, .5, .33], [8.2, 1.2, .33], [4.15, 5.6, .42], [9.0, 5.18, .36],
    [-6.75, 2.55, 1.22], [-8.75, 5.75, .45], [-4.55, 5.55, .52], [-4.62, 4.78, .38], [-4.45, 6.2, .4], [-4.05, 3, .36], [-4, -1.15, .42], [-9.2, -1.2, .4], [-5.45, -1.18, .36], [-7.6, -1.2, .2], [-3.95, .75, .2], [-5, -1.2, .2]];
  var REC = [[4.3, 6.7, -1.5, -.95], [6.68, 8.76, -1.5, -.42], [4.8, 6.1, 2.58, 5.12], [6.34, 7.36, 3.1, 4.6], [8.48, 9.3, 2.7, 4.98], [8.28, 9.3, .5, 1.92], [4.45, 7.98, 5.42, 6.7], [-9.7, -8.62, .1, 4.35], [-8.7, -5.4, 5.4, 6.7], [-9.7, -8.2, -1.2, .2]];
  var CIR1 = [[4.12, 1.7, .32], [4.12, 2.95, .32], [4.12, 4.2, .32], [6.1, 2.3, .8], [6.1, 1.26, .36], [6.1, 3.34, .36], [5.06, 2.3, .36], [7.14, 2.3, .36], [4.3, -.85, .36], [8.42, -.55, .56], [8, -1.12, .3], [3.98, 5.95, .28], [8.85, 5.05, .36], [4.45, -1.18, .34]];
  var REC1 = [[4.85, 8.15, -1.6, -.68], [8.66, 9.3, .3, 4.7], [4.62, 8.2, 5.42, 6.7]];
  function choca(x, y, C, R) { for (var i = 0; i < C.length; i++) if (Math.hypot(x - C[i][0], y - C[i][1]) < C[i][2]) return true; for (i = 0; i < R.length; i++) { var r = R[i]; if (x > r[0] && x < r[1] && y > r[2] && y < r[3]) return true; } return false; }
  function hay(z) { return !!(ZN[z] && ZN[z].listo); }
  // n: 0 = primer piso, 1 = altillo
  function libre(x, y, n) {
    if (n === 1) return x > 3.98 && x < 8.95 && y > -1.15 && y < 6.32 && !choca(x, y, CIR1, REC1);
    if (x > -3.1 && x < 3.12) { // salón
      if (y > 5.35 || y < -1.05 || x > 2.86 && y < 1.5 || x > 2.72 && y > 2.34 || x > -.68 && y > 4.12 || x < -.62 && x > -1.5 && y > 5.2 || x < -2.95 && y > 2.2) return false; return !choca(x, y, CIR, REC);
    }
    if (x >= 3.12 && x < 3.98) return hay('j') && y > 1.66 && y < 2.18; // arco
    if (x <= -3.1 && x > -3.96) return hay('p') && y > 1.6 && y < 2.0; // puerta al patio
    if (x >= 3.98) return x < 8.95 && y > -1.2 && y < 6.34 && !choca(x, y, CIR, REC);
    return x > -9.25 && y > -1.15 && y < 6.35 && !choca(x, y, CIR, REC);
  }
  // un paso: dice en qué piso queda (0, 1 o 2 = escalera) o -1 si no se puede
  function pasa(n, x0, x, y) {
    if (n === 2) return x > ESX1 + .04 ? 0 : x < ESX0 - .04 ? 1 : 2;
    if (n === 0 && x0 >= ESX1 - .02 && x < ESX1 && y > 5.82 && y < 6.5 && hay('a')) return 2;
    if (n === 1 && x0 <= ESX0 + .02 && x > ESX0 - .02 && x < ESX0 + .4 && y > 5.82 && y < 6.5) return 2;
    return libre(x, y, n) ? n : -1;
  }
  function altoDe(n, x) { return n === 1 ? ALT : n === 2 ? Math.max(0, Math.min(1, (ESX1 - x) / (ESX1 - ESX0))) * ALT : 0; }
  function zonaDe(x, y, n, z) { return n === 1 ? 'a' : n === 2 ? (z > 1.5 ? 'a' : 'j') : x > 3.56 && y > -1.5 ? 'j' : x < -3.56 && y > -1.7 ? 'p' : 's'; }
  // ---- Camino: al tocar un sitio, la persona rodea los muebles y usa la escalera si hace falta ----
  var GP = .13, GX = -9.4, GY = -1.3, GW = Math.ceil(18.5 / GP), GH = Math.ceil(7.8 / GP), CEL = null;
  function celdas() { CEL = new Uint8Array(GW * GH * 2); for (var n = 0; n < 2; n++) for (var j = 0; j < GH; j++) for (var i = 0; i < GW; i++) CEL[n * GW * GH + j * GW + i] = holgado(GX + i * GP, GY + j * GP, n) ? 1 : 0; }
  function holgado(x, y, n) { return libre(x, y, n) && libre(x + .07, y, n) && libre(x - .07, y, n) && libre(x, y + .07, n) && libre(x, y - .07, n); }
  function celda(x, y, n) { var i = Math.round((x - GX) / GP), j = Math.round((y - GY) / GP), b = -1, bd = 1e9; for (var r = 0; r < 14 && b < 0; r++) for (var a = -r; a <= r; a++) for (var c = -r; c <= r; c++) { if (Math.max(Math.abs(a), Math.abs(c)) !== r) continue; var u = i + a, v = j + c; if (u < 0 || v < 0 || u >= GW || v >= GH) continue; var k = n * GW * GH + v * GW + u, d = a * a + c * c; if (CEL[k] && d < bd) { bd = d; b = k; } } return b; }
  function punto(k) { var n = k >= GW * GH ? 1 : 0; k -= n * GW * GH; return [GX + (k % GW) * GP, GY + Math.floor(k / GW) * GP, n]; }
  function recto(a, b) { if (a[2] !== b[2]) return false; var d = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.ceil(d / .06); ux = -(b[1] - a[1]) / (d || 1) * .06, uy = (b[0] - a[0]) / (d || 1) * .06; for (var i = 1; i < m; i++) { var x = a[0] + (b[0] - a[0]) * i / m, y = a[1] + (b[1] - a[1]) * i / m; if (!libre(x + ux, y + uy, a[2]) || !libre(x - ux, y - uy, a[2])) return false; } return true; }
  function camino(x, y, n) {
    if (!CEL) celdas(); var NN = GW * GH, n0 = P.n === 2 ? (P.z > ALT / 2 ? 1 : 0) : P.n, A = P.n === 2 ? celda(n0 ? 4.35 : 8.35, ESY, n0) : celda(P.x, P.y, n0), Bk = celda(x, y, n); if (A < 0 || Bk < 0) return null;
    var e0 = celda(8.35, ESY, 0), e1 = celda(4.35, ESY, 1), dist = new Float32Array(NN * 2).fill(1e9), pre = new Int32Array(NN * 2).fill(-1), col = [[A]], V8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]]; dist[A] = 0;
    for (var q = 0; q < col.length; q++) { var L = col[q]; if (!L) continue; for (var t = 0; t < L.length; t++) { var k = L[t]; if (Math.floor(dist[k]) !== q) continue; if (k === Bk) { q = 1e9; break; } var b = k >= NN ? NN : 0, r = k - b, i = r % GW, j = (r / GW) | 0; for (var c = 0; c < 8; c++) { var u = i + V8[c][0], v = j + V8[c][1]; if (u < 0 || v < 0 || u >= GW || v >= GH) continue; var w = b + v * GW + u; if (!CEL[w] || c > 3 && (!CEL[b + j * GW + u] || !CEL[b + v * GW + i])) continue; echa(w, dist[k] + V8[c][2], k); } if (k === e0 && hay('a')) echa(e1, dist[k] + 32, k); if (k === e1) echa(e0, dist[k] + 32, k); } }
    function echa(w, d, k) { if (d < dist[w] - 1e-4) { dist[w] = d; pre[w] = k; var f = Math.floor(d); (col[f] || (col[f] = [])).push(w); } }
    if (dist[Bk] > 1e8) return null; var R = [], z = Bk; while (z >= 0) { R.push(punto(z)); z = pre[z]; } R.reverse(); if (libre(x, y, n)) R.push([x, y, n]);
    // se alisa: del punto actual al más lejano que se alcance en línea recta
    var S = [], a = P.n === 2 ? R[0] : [P.x, P.y, P.n]; if (P.n === 2) S.push([n0 ? 4.4 : 8.3, ESY, n0]); for (i = 0; i < R.length;) { if (R[i][2] !== a[2]) { S.push([a[2] ? 4.4 : 8.3, ESY, a[2]], [R[i][2] ? 4.4 : 8.3, ESY, R[i][2]]); a = R[i]; i++; continue; } var m = i; while (m + 1 < R.length && recto(a, R[m + 1])) m++; a = R[m]; S.push(a); i = m + 1; } return S;
  }
  // ---- Cámara: los espacios abiertos por donde puede pasar (x0,x1,y0,y1,z0,z1) ----
  var ESP = [[3.34, 9.04, -1.34, 6.44, 2.88, 5.02], [3.2, 3.6, -1.2, 6.3, 2.98, 4.9], [3.2, 4.0, 1.56, 2.28, .12, 2.1], [3.86, 9.04, -1.34, 6.44, .12, 2.48], [4.78, 7.9, 5.76, 6.44, .12, 4.9], [-9.5, -3.78, -1.34, 6.46, .12, 4.6], [-3.9, -3.2, 1.5, 2.1, .12, 2.15]];
  var CAJ = [[-.4, 1, 4.42, 5.1, 0, 1.4], [.95, 2.55, 4.42, 5.15, 0, 1.1], [2.5, 3.5, 4.42, 5.1, 0, 1.8], [0, 3.5, 6.15, 6.6, 0, 2.5], [-3.5, 3.5, 6.1, 6.6, 2.68, 3.5], [3.05, 3.5, -1.5, 1.42, 0, 2.45], [2.98, 3.5, 2.5, 4.35, 0, 1.25], [3.24, 3.5, 2.46, 4.66, 0, 2.7], [-3.15, -1.55, 5.75, 6.6, 0, 1.3], [-2.85, -2.1, 2.55, 3.2, 0, 1], [-2.8, -2, 4.3, 4.95, 0, 1], [-2.85, -2.1, .45, 1.1, 0, 1], [-2.85, -2.1, -1.15, -.5, 0, 1], [1, 1.7, 2.1, 2.8, 0, 1], [.95, 1.7, .4, 1.1, 0, 1],
    [5, 5.95, 2.76, 4.94, 0, .95], [8.7, 9.2, 2.8, 4.9, 0, 1.85], [6.86, 8.6, -1.5, -.7, 0, 1.85], [8.85, 9.2, .5, 4.5, 2.75, 5], [5.7, 6.5, 1.9, 2.7, 4.05, 4.55], [3.45, 3.95, .95, 4.95, 3.72, 3.84], [8, 8.85, -1, -.1, 2.75, 3.75], [-7.3, -6.2, 2, 3.1, 0, 1.2], [-9, -8.5, 5.5, 6, 0, 2.6], [-10, -7.4, 4.6, 6.6, 2.7, 4.7], [-5, -4.2, 4.5, 5.1, 0, 1], [-9.4, -8.45, -.95, -.05, 0, 1.6]];
  function tapa(x, y, z) {
    var d = z < .12 || !(x > X0 + .16 && x < X1 - .16 && y > Y0 + .14 && y < Y1 - .16 && z < techo(x) - .26); if (d) for (var i = 0; i < ESP.length; i++) { var e = ESP[i]; if (x > e[0] && x < e[1] && y > e[2] && y < e[3] && z > e[4] && z < e[5]) { d = false; break; } } if (d) return true;
    for (i = 0; i < CAJ.length; i++) { var c = CAJ[i]; if (x > c[0] - .08 && x < c[1] + .08 && y > c[2] - .08 && y < c[3] + .08 && z > c[4] - .06 && z < c[5] + .06) return true; }
    if (P.n !== 2 && z < 2.9 && y > 5.5 && x > 4.5 && x < 8.15) return true; return y > 5.68 && x > ESX0 - .1 && x < ESX1 + .1 && Math.abs(z - altoDe(2, x) + .06) < .2;
  }
  // desde la cámara hacia un punto: true si no hay nada que lo tape
  function despejado(a, b) { var m = 26; for (var i = 1; i < m - 2; i++) { var t = i / m; if (tapa(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t)) return false; } return true; }
  // toca el piso: se avanza por el rayo hasta dar con el suelo de algún nivel
  function pisoEn(ray) { var o = ray.origin, d = ray.direction, pz = o.z; for (var t = .05; t < 16; t += .05) { var x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (pz > ALT + .02 && z <= ALT + .02 && x > 3.5 && !(y > 5.68 && x > ESX0 && x < ESX1)) return [x, y, 1]; if (z <= .02) return [x, y, 0]; if (y > 5.7 && x > ESX0 && x < ESX1 && x < 9 && z < altoDe(2, x)) return P.z > 1.4 ? [8.35, ESY, 0] : [4.35, ESY, 1]; if ((x > 9.2 || y > 6.6 || x > 3.7 && y < -1.5 || x < -9.6) && z < 3) return null; pz = z; } return null; }
  // ---- Qué lugares se dibujan: se mira si el arco, la ventana, la puerta o el hueco de la escalera están en pantalla ----
  var VAN = { arco: [[3.5, 1.4, 0], [3.5, 2.45, 0], [3.5, 1.4, 2.3], [3.5, 2.45, 2.3]], patio: [[-3.5, 1.3, 0], [-3.5, 5.5, 0], [-3.5, 1.3, 2.8], [-3.5, 5.5, 2.8]], hueco: [[4.6, 5.7, 2.7], [8, 5.7, 2.7], [4.6, 6.6, 2.7], [8, 6.6, 2.7]], balcon: [[3.5, -1.5, 2.75], [3.5, 6.6, 2.75], [3.5, -1.5, 5], [3.5, 6.6, 5]] }, vq = null, vw = null;
  function enPantalla(k) { vq = vq || new T.Vector3(); vw = vw || new T.Vector3(); var L = VAN[k], x0 = 9, x1 = -9, y0 = 9, y1 = -9, det = 0; camara.getWorldDirection(vw); for (var i = 0; i < 4; i++) { vq.fromArray(L[i]).sub(camara.position); if (vq.dot(vw) < .02) { det++; continue; } vq.fromArray(L[i]).project(camara); x0 = Math.min(x0, vq.x); x1 = Math.max(x1, vq.x); y0 = Math.min(y0, vq.y); y1 = Math.max(y1, vq.y); } if (det === 4) return false; if (det) return true; return x1 > -1.02 && x0 < 1.02 && y1 > -1.02 && y0 < 1.02; }
  function quienSeVe() {
    var c = camara.position, z = c.y < -1.62 ? 'calle' : c.x < -3.5 ? 'p' : c.x > 3.55 ? (c.z > 2.7 ? 'a' : 'j') : 's', v = { s: true, a: true, j: true, p: true };
    if (z === 'calle') v.j = false; else if (z === 's') { v.j = enPantalla('arco'); v.p = enPantalla('patio'); v.a = enPantalla('balcon'); } else if (z === 'j') { var hu = enPantalla('hueco'); v.p = enPantalla('arco'); v.s = v.a = v.p || hu; } else if (z === 'a') { v.j = enPantalla('hueco') || enPantalla('balcon'); v.p = enPantalla('patio'); } else { v.a = v.j = enPantalla('patio'); }
    for (var k in ZN) if (ZN[k].grupo) ZN[k].grupo.visible = v[k]; if (jo.raiz) jo.raiz.visible = v.s; return z;
  }
