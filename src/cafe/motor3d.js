// ===== Cafetería en 3D: el cuarto se recorre de verdad; la luz viene calculada desde Blender (ver src/cafe/blender/) =====
(function () {
  var $ = function (i) { return document.getElementById(i); }, B = 'cafe/', QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 1920, H = 1080, modo = 'calle', T0 = performance.now();
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function pon(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var KC = 'autodidacta-cafe-v1', M = ls(KC, {}), antes = M.ult || 0; M.tazas = M.tazas || {}; M.visitas = (M.visitas || 0) + 1; M.ult = Date.now(); pon(KC, M);
  var demoL = ''; try { demoL = sessionStorage.getItem('autodidacta-cafe-demo') || ''; sessionStorage.removeItem('autodidacta-cafe-demo'); } catch (e) {}
  var NOMBRE = (ls('autodidacta-perfil-v1', {}).nombre || '').trim().split(/\s+/)[0] || '';

  // ---- El cuarto en 3D: geometría con la luz ya calculada (dos juegos: A = lo que entra de afuera, B = las lámparas) ----
  var T = window.TRES, E3 = null, gesto = '', listo3 = false, lienzo = $('lienzo');
  var VIEJO = !T; try { if (T) { var pr0 = document.createElement('canvas').getContext('webgl2'); if (!pr0) VIEJO = true; } } catch (e) { VIEJO = true; }
  if (VIEJO) { location.replace('cafeteria2d.html'); return; }
  var X0 = -3.5, X1 = 3.5, Y0 = -1.5, Y1 = 6.6;
  var U = { uA: { value: new T.Vector3(1, 1, 1) }, uB: { value: new T.Vector3(1, 1, 1) }, uRuido: { value: null }, uT: { value: 0 }, uNoche: { value: 0 }, uDor: { value: 0 } };
  // El lugar se parte en cuatro zonas, cada una con su geometría, sus mapas de luz y su reflejo: s = salón y calle, a = altillo, j = juegos, p = patio
  function uni0(c) { return { uLA: { value: null }, uLB: { value: null }, uEnv: { value: null }, uEnvS: { value: 0 }, uB0: { value: new T.Vector3().fromArray(c[0]) }, uB1: { value: new T.Vector3().fromArray(c[1]) }, uBC: { value: new T.Vector3().fromArray(c[2]) } }; }
  var ZN = { s: { u: uni0([[-3.5, -1.5, 0], [3.5, 6.6, 4.3], [-.2, 2.2, 1.5]]) }, a: { u: uni0([[3.5, -1.5, 2.75], [9.2, 6.6, 5.15], [6.3, 1.2, 4.15]]) }, j: { u: uni0([[3.7, -1.5, 0], [9.2, 6.6, 2.6], [6.7, 1.7, 1.35]]) }, p: { u: uni0([[-9.6, -1.5, 0], [-3.62, 6.6, 9], [-5.6, .8, 1.6]]) } }, UY = uni0([[-3.5, -1.5, 0], [3.5, 6.6, 4.3], [-.2, 2.2, 1.5]]);
  // Calidad: nitidez máxima, tamaño de los mapas de luz y adornos que se dibujan
  var CALI = { alta: { nit: matchMedia('(pointer:coarse)').matches ? 1.75 : 1.5, luz: 2048, pol: 1 }, media: { nit: 1.15, luz: 2048, pol: .5 }, ligera: { nit: .8, luz: 1024, pol: 0 } }, cal = CALI[M.cal] ? M.cal : 'alta';
  // Cada momento: tinte de la luz de afuera, tinte de las lámparas, cuánto de noche y cuánto de dorado
  var CLI = { '': [[1, 1, 1], [1, 1, 1], 0, 0], noche: [[.05, .085, .21], [.74, .68, .66], 1, 0], dorado: [[1.75, 1.28, .72], [.8, .8, .8], 0, 1] };

  function ruidoTex() {
    var n = 256, d = new Uint8Array(n * n * 4), sem = 7; function az() { sem = (sem * 16807) % 2147483647; return sem / 2147483647; }
    function capa(f) { var g = new Float32Array(f * f); for (var i = 0; i < g.length; i++) g[i] = az(); return function (x, y) { x *= f; y *= f; var a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); var q = function (i, j) { return g[(j % f) * f + (i % f)]; }; return (q(a, b) * (1 - u) + q(a + 1, b) * u) * (1 - v) + (q(a, b + 1) * (1 - u) + q(a + 1, b + 1) * u) * v; }; }
    for (var c = 0; c < 2; c++) { var L = [8, 16, 32, 64, 128].map(capa); for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { var s = 0, p = .5; for (var k = 0; k < 5; k++) { s += L[k](x / n, y / n) * p; p *= .55; } d[(y * n + x) * 4 + c] = Math.max(0, Math.min(255, (s / 1.055 - .5) * 1.7 * 255 + 128)); d[(y * n + x) * 4 + 3] = 255; } }
    var t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }

  var VS = [
    'attribute vec4 aT; varying vec3 vP, vN, vL, vW; varying vec4 vT; uniform vec3 uA, uB;',
    '#ifdef MAPA\n attribute vec2 aU; varying vec2 vU;\n#endif',
    '#ifdef VERT\n attribute vec4 aA, aB; varying vec3 vA, vB;\n#endif',
    '#ifdef GENTE\n attribute float aO; varying float vO;\n#endif',
    'void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vP = position * ESC; vN = normalize(mat3(modelMatrix) * normal); vL = normal; vT = vec4(pow(aT.rgb, vec3(2.2)), aT.a);',
    '#ifdef MAPA\n vU = aU;\n#endif',
    '#ifdef VERT\n vA = pow(aA.rgb, vec3(2.2)) * MAXL; vB = pow(aB.rgb, vec3(2.2)) * MAXL;\n#endif',
    '#ifdef GENTE\n vO = aO;\n#endif',
    'gl_Position = projectionMatrix * viewMatrix * w; }'].join('\n');
  var FS = [
    'varying vec3 vP, vN, vL, vW; varying vec4 vT; uniform vec3 uA, uB; uniform sampler2D uRuido, uLA, uLB; uniform samplerCube uEnv; uniform float uEnvS, uFu; uniform vec3 uB0, uB1, uBC;',
    '#ifdef MAPA\n varying vec2 vU;\n#endif', '#ifdef VERT\n varying vec3 vA, vB;\n#endif', '#ifdef GENTE\n varying float vO; uniform vec3 uS[4];\n#endif',
    'vec2 plano(vec3 p, vec3 n){ vec3 a = abs(n); return a.x > a.y && a.x > a.z ? p.yz : a.y > a.z ? p.xz : p.xy; }',
    'float ru(vec3 p, vec3 n, vec3 s){\n#if TIPO==4\n float of = 0.;\n#else\n float of = vT.a;\n#endif\n vec2 q = plano(p * s, n); float d = texture2D(uRuido, q * .031 + of * 3.7).g - .5; float a = texture2D(uRuido, q * .125 + d * .22 + of * 7.).r; return smoothstep(.18, .82, a); }',
    'void main(){ vec3 N = normalize(vN), G = normalize(vL); if (!gl_FrontFacing) { N = -N; } vec3 V = normalize(cameraPosition - vW); vec3 c = vT.rgb; float r = RUG;',
    '#if TIPO==1\n float q = ru(vP, G, vec3(30., 3.4, 30.)); c *= mix(.45, 1.44, q); r += (q - .5) * .22;\n#elif TIPO==2\n float q = ru(vP, G, vec3(30., 30., 3.)); c *= mix(.62, 1.3, q); r += (q - .5) * .22;\n#elif TIPO==3\n float q = ru(vP, G, vec3(3.4, 30., 30.)); c *= mix(.45, 1.44, q); r += (q - .5) * .22;\n#elif TIPO==4\n float q = ru(vP, G, vec3(1.3)); c *= mix(.8, 1.16, q);\n#elif TIPO==5\n float q = ru(vP, G, vec3(4.5)); c *= mix(.6, 1.2, q);\n#elif TIPO==8\n { vec2 g = plano(vP, G) / vec2(.034, .017); float fi = floor(g.y); vec2 k = vec2(fract(g.x + .5 * mod(fi, 2.)), fract(g.y)); float t = pow(sin(3.1416 * k.x), .45) * pow(sin(3.1416 * k.y), .6); vec2 w = fwidth(plano(vP, G) / vec2(.034, .017)); t = mix(t, .72, smoothstep(.25, .8, max(w.x, w.y))); c *= mix(.38, 1.32, t); }\n#elif TIPO==6\n float q = texture2D(uRuido, plano(vP, G) * 7.).r;\n#ifdef GENTE\n c *= mix(.86, 1.12, q);\n#else\n c *= mix(.72, 1.24, q);\n#endif\n#endif',
    '#ifdef MAPA\n vec3 L = (pow(texture2D(uLA, vU).rgb, vec3(2.2)) * uA + pow(texture2D(uLB, vU).rgb, vec3(2.2)) * uB) * MAXL;\n#elif defined(VERT)\n vec3 L = vA * uA + vB * uB;\n#elif defined(GENTE)\n vec3 L = max(uS[0] + uS[1] * N.x + uS[2] * N.y + uS[3] * N.z, uS[0] * .22) * mix(.35, 1., vO); L += uS[0] * pow(1. - max(dot(N, V), 0.), 3.) * .5 * vO;\n#else\n vec3 L = uFu * uA + .035 * uB;\n#endif',
    'L += vec3(.03, .024, .024) * (.4 + .6 * (uA + uB) * .5); vec3 F0 = mix(vec3(.04), c, MET); { vec3 gx = dFdx(N), gy = dFdy(N); r = sqrt(clamp(r * r + min(.35, 1.5 * (dot(gx, gx) + dot(gy, gy))), .0025, 1.)); } vec3 R = reflect(-V, N);',
    'vec3 bm = (uB1 - vW) / R, bn = (uB0 - vW) / R, fm = max(bm, bn); float df = min(min(fm.x, fm.y), fm.z); vec3 Rc = vW + R * df - uBC;',
    'float lz = dot(L, vec3(.3, .55, .15)), oc = clamp(lz * 2.2 + .04, 0., 1.); vec3 e = textureLod(uEnv, Rc, r * 6.2).rgb * uEnvS * oc; float nv = max(dot(N, V), 0.);',
    'vec4 k = r * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float a4 = min(k.x * k.x, exp2(-9.28 * nv)) * k.x + k.y; vec2 ab = vec2(-1.04, 1.04) * a4 + k.zw;',
    'vec3 o = c * L * mix(1., .42, MET) + e * (F0 * ab.x + ab.y)\n#ifdef GENTE\n * .4\n#endif\n ;',
    '#if CAPA==1\n { float f = .04 + .96 * pow(1. - nv, 5.); o += textureLod(uEnv, Rc, .8).rgb * uEnvS * oc * f * .3; }\n#endif',
    '#if TIPO==7\n { vec3 t = textureLod(uEnv, refract(-V, N, .8), 2.).rgb * uEnvS; o = c * (L * .55 + t * .9) + e * (F0 * ab.x + ab.y); }\n#endif',
    '#ifdef EMIS\n o = vT.rgb * EMIS * EMC;\n#endif',
    'float al = 1.;\n#if TIPO==9\n al = .05 + .5 * pow(1. - nv, 3.); o = mix(vec3(.75, .85, .8) * lz, textureLod(uEnv, Rc, 1.).rgb * uEnvS, .75);\n#endif\n gl_FragColor = vec4(o, al);', '#include <tonemapping_fragment>', '#include <colorspace_fragment>', '}'].join('\n');
  function fl(x) { x = String(+(+x).toFixed(5)); return x.indexOf('.') < 0 ? x + '.' : x; }
  function material(d, tipo, uni, zu) {
    var u = { uFu: { value: .3 } }; Object.keys(U).forEach(function (k) { u[k] = U[k]; }); Object.keys(zu).forEach(function (k) { u[k] = zu[k]; }); if (uni) u.uS = uni;
    var df = { ESC: fl(d.s), MAXL: '4.', RUG: fl(d.r), MET: fl(d.m), TIPO: d.k, CAPA: d.c }; df[tipo] = 1; if (d.e) { df.EMIS = fl(d.e); df.EMC = d.g === 'fuera' ? 'mix(uA, vec3(1.), .8)' : d.e < 1 ? 'uA' : 'uB'; }
    return new T.ShaderMaterial({ transparent: d.k === 9, depthWrite: d.k !== 9, uniforms: u, defines: df, vertexShader: VS, fragmentShader: FS, side: d.k === 7 || d.k === 9 || tipo === 'VERT' && d.g !== 'gato' ? T.DoubleSide : T.FrontSide });
  }
  var DT = null;
  function geo(d, z) {
    var g = new T.BufferGeometry(), at = function (n, C, q, s, no) { g.setAttribute(n, new T.BufferAttribute(new C(z.bf, q[0] + z.dt.base, q[1]), s, no)); };
    at('position', Int16Array, d.p, 3, true); at('normal', Int8Array, d.n, 3, true); at('aT', Uint8Array, d.t, 4, true); if (d.u) at('aU', Uint16Array, d.u, 2, true); if (d.a) { at('aA', Uint8Array, d.a, 4, true); at('aB', Uint8Array, d.b, 4, true); } if (d.o) at('aO', Uint8Array, d.o, 1, true);
    g.setIndex(new T.BufferAttribute(new (d.i32 ? Uint32Array : Uint16Array)(z.bf, d.i[0] + z.dt.base, d.i[1]), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(), 2); g.boundingBox = null; g.computeBoundingSphere(); return g;
  }
  function pieza(d, tipo, uni, z, zu) { var m = new T.Mesh(geo(d, z), material(d, tipo, uni, zu || z.u)); m.scale.setScalar(d.s); return m; }

/*__LUGARES__*/
  var LUG = [
    { id: 'barra', x: 1.6, y: 3.85, r: 1.1, a: [1.72, 5.42, 2.05], t: 'Hablar' }, { id: 'gato', x: -1.62, y: 3.7, r: .6, a: [-2.5, 3.8, 1.12], t: 'Acariciar al gato' }, { id: 'discos', x: 2.45, y: 3.85, r: .55, a: [3.2, 3.8, 1.5], t: 'Cambiar el disco' },
    { id: 'llaveros', x: 2.45, y: 2.95, r: .5, a: [3.4, 3.2, 2.6], t: 'Mirar tus llaveros' }, { id: 'libros', x: 2.6, y: .85, r: .7, a: [3.2, .5, 1.7], t: 'Mirar los libros' }, { id: 'sillon', x: -1.75, y: 4.68, r: .5, a: [-2.4, 4.6, 1.15], t: 'Sentarse un rato' }, { id: 'sillon2', x: -1.8, y: .85, r: .55, a: [-2.5, .8, 1.15], t: 'Sentarse un rato' },
    { id: 'piano', x: -1.7, y: 5.3, r: .55, a: [-2.35, 6, 1.6], t: 'Tocar el piano' }, { id: 'puerta', x: -.05, y: -.95, r: .55, a: [-.05, -1.45, 1.45], t: 'Salir' },
    { id: 'cartas', n: 1, x: 6.72, y: 1.42, r: .75, a: [6.1, 2.3, 3.4], t: 'Jugar cartas' }, { id: 'estante', n: 1, x: 8.45, y: 2.5, r: .95, a: [9, 2.5, 4.3], t: 'Ver lo que terminaste' }, { id: 'balcon', n: 1, x: 4.5, y: 3.55, r: .65, a: [3.75, 3.4, 3.95], t: 'Mirar desde el balcón' }, { id: 'banca', n: 1, x: 6.4, y: -.5, r: .7, a: [6.4, -1.2, 3.4], t: 'Sentarse un rato' },
    { id: 'fuente', x: -5.4, y: 2.2, r: .7, a: [-6.6, 2.5, 1.2], t: 'Lanzar una moneda' }, { id: 'hamaca', x: -7.0, y: 5.15, r: .75, a: [-7.1, 5.9, 1.15], t: 'Acostarse en la hamaca' }, { id: 'rana', x: -5.95, y: -.5, r: .8, a: [-8.6, -.5, 1.35], t: 'Jugar rana' },
    { id: 'arc1', x: 7.6, y: -.12, r: .5, a: [7.25, -1, 1.55], t: 'Jugar Torre de tazas' }, { id: 'arc2', x: 8.25, y: -.12, r: .5, a: [8.2, -1, 1.55], t: 'Jugar Lluvia de granos' }, { id: 'sofa', x: 6.2, y: 2.45, r: .85, a: [5.5, 3.6, 1.05], t: 'Sentarse a jugar' }];
  LUG.forEach(function (o) { o.n = o.n || 0; o.z = o.n ? 'a' : o.x > 3.56 ? 'j' : o.x < -3.56 ? 'p' : 's'; });
  var ASI = { ventana: { p: [-2.3, 4.52, 1.24], m: [-3.5, 3.3, 1.3] }, entrada: { p: [-2.36, .72, 1.24], m: [.9, 3.2, 1.28] }, balcon: { p: [3.78, 3.3, 4.5], m: [-2.2, 2.3, .9] }, banca: { p: [6.4, -1.02, 3.95], m: [5.2, 5, 3.7] }, hamaca: { p: [-7.35, 5.72, 1.16], m: [-6.7, 1.6, 2.35], mece: 1 } }, asiento = null, deriva = 0;
  var P = { n: 0, z: 0, zona: 's', x: -.05, y: -3.05, th: Math.PI, an: 0, vx: 0, vy: 0, va: 0 }, tec = {}, meta = null, cerca = null;

  // ---- Cámara: detrás del personaje; se gira arrastrando y se acerca con la rueda ----
  var cam = { yaw: 0, pit: innerWidth < innerHeight ? .19 : .13, dis: 2.35, d: 2.35, toco: 0 }, camara = new T.PerspectiveCamera(58, 1, .05, 60); camara.up.set(0, 0, 1);
  var cP = new T.Vector3(.1, -6.3, 1.5), cM = new T.Vector3(-.05, -1.5, 1.72), qP = new T.Vector3(), qM = new T.Vector3(), v3 = new T.Vector3();
  function orbita(dt, ya) {
    var cp = Math.cos(cam.pit), dx = -Math.sin(cam.yaw) * cp, dy = -Math.cos(cam.yaw) * cp, dz = Math.sin(cam.pit), hx = P.x, hy = P.y, hz = P.z + 1.42, md = P.n === 2 ? Math.min(cam.dis, 1.7) : cam.dis, l = md, n = 26;
    for (var i = 1; i <= n; i++) { var t = md * i / n; if (tapa(hx + dx * t, hy + dy * t, hz + dz * t)) { l = Math.max(.02, md * (i - 1) / n - .04); break; } }
    cam.d += (l - cam.d) * (l < cam.d ? Math.min(1, dt * 14) : Math.min(1, dt * 3)); if (ya) cam.d = l;
    var pp = cam.d < .85, ez = pp ? P.z + 1.52 : hz; qP.set(hx + dx * (pp ? .0 : cam.d), hy + dy * (pp ? 0 : cam.d), ez + (pp ? 0 : dz * cam.d)); if (!pp) { var hb = .3 * Math.min(1, cam.d / 1.6), rx = Math.cos(cam.yaw) * hb, ry = -Math.sin(cam.yaw) * hb; if (!tapa(qP.x + rx, qP.y + ry, qP.z)) cam.hb = (cam.hb || 0) + (1 - (cam.hb || 0)) * Math.min(1, dt * 4); else cam.hb = (cam.hb || 0) * (1 - Math.min(1, dt * 8)); qP.x += rx * cam.hb; qP.y += ry * cam.hb; } qM.set(qP.x - dx, qP.y - dy, qP.z - dz); return pp;
  }
  function altura(solo) { var a = innerWidth / innerHeight; camara.aspect = a; camara.fov = (a > 1.5 ? 54 : a > 1 ? 60 : 72) * (cam.fm || 1); camara.updateProjectionMatrix(); if (!solo) E3.setSize(innerWidth, innerHeight, false); }

  // ---- Carga ----
  function baja(u) { return fetch(B + '3d/' + u + '?v=__V3D__').then(function (r) { if (!r.ok) throw 0; return r; }); }
  function textura(u, luz) { return new Promise(function (ok, no) { new T.TextureLoader().load(u, function (t) {
    if (luz && CALI[cal].luz < t.image.width) { var c = document.createElement('canvas'), n = c.width = c.height = CALI[cal].luz; c.getContext('2d').drawImage(t.image, 0, 0, n, n); t.dispose(); t = new T.CanvasTexture(c); }
    if (luz) { t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; } else { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; } ok(t); }, null, no); }); }
  function mapas(k) { return Promise.all(['a', 'b'].map(function (g) { return textura(B + '3d/luz_' + k + '_' + g + '.webp?v=__V3D__', 1); })).then(function (q) { var u = ZN[k].u; [u.uLA, u.uLB].forEach(function (o, i) { if (o.value) o.value.dispose(); o.value = q[i]; }); ZN[k].luz = CALI[cal].luz; }); }
  function bajaZona(k) { var z = ZN[k]; return Promise.all([baja(k + '.dat').then(function (r) { return r.arrayBuffer(); }).then(function (a) { var q = new Uint8Array(a, 0, 2); return q[0] === 31 && q[1] === 139 ? new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : a; }), mapas(k)]).then(function (q) { z.bf = q[0]; var n = new Uint32Array(z.bf, 0, 1)[0]; z.dt = JSON.parse(new TextDecoder().decode(new Uint8Array(z.bf, 4, n))); z.dt.base = 4 + n; }); }
  var hojaP = null, giroP = 0, metaP = 0, esc3 = new T.Scene(), yo = {}, jo = {}, gatoM = [], SHy = [0, 1, 2, 3].map(function () { return new T.Vector3(); }), SHj = [0, 1, 2, 3].map(function () { return new T.Vector3(); }), halos = [], cuadros = [], sombra, haz, polvo, vapor = [], lluviaM, bola, cubo;
  var LAM = { s: [[.3, 4.73, 2.14, .6], [1.73, 4.73, 2.14, .6], [3, 4.73, 2.14, .6], [-2.35, .4, 2.34, .85], [-2.35, 3.6, 2.34, .85], [-.05, .75, 2.34, .85], [-.05, 2.9, 2.34, .85], [1.95, 1.5, 2.34, .85], [1.95, 3.35, 2.34, .85], [-1.85, 6.22, 1.48, .6], [-.73, -1.79, 1.92, .7], [.63, -1.79, 1.92, .7]],
    a: [[6.1, 2.3, 4.22, 1.1], [4.6, 4.6, 4.52, .85], [7.6, .2, 4.52, .85], [7.6, 4.6, 4.52, .85], [8.9, -1.22, 4.28, .8]], j: [[9.05, 1.15, 1.72, 1.9, 'rosa'], [5, 1.2, 2.54, .5], [7.2, 1, 2.54, .5], [6.9, 3.85, 2.54, .5], [4.4, 4.9, 2.54, .5]], p: [[-3.95, .75, .16, .7], [-9.1, 4.75, .16, .7], [-5, -1.2, .16, .7]] };
  // primero el salón y el altillo (se ven desde la calle); el patio y la sala de juegos bajan mientras la persona ya está adentro
  var listo = Promise.all([bajaZona('s'), bajaZona('a')]).then(function () {
    DT = ZN.s.dt; U.uRuido.value = ruidoTex(); E3 = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' }); E3.toneMapping = T.AgXToneMapping; E3.toneMappingExposure = 1.35; E3.setPixelRatio(nit); altura(); arma(); armaZona('a'); return E3.compileAsync ? E3.compileAsync(esc3, camara) : 0;
  }).then(function () { reflejos('s'); reflejos('a'); ponZona(); dibuja(performance.now(), .016); listo3 = true; document.body.classList.add('lista'); var b = $('entrar'); b.disabled = false; b.lastChild.textContent = 'Entrar'; b.focus({ preventScroll: true }); if (demoL) document.body.classList.add('adentro'); insiste('p', 0).then(function () { return insiste('j', 0); }).then(function () { if (demoL) llega(demoL); }); });
  function insiste(k, n) { return otraZona(k).catch(function (e) { console.warn('cafetería', k, e); if (n > 4) return; return new Promise(function (r) { setTimeout(r, 2500 * (n + 1)); }).then(function () { return insiste(k, n + 1); }); }); } // si falla la conexión, lo intenta otra vez

  // modo administrador: aparecer directamente en un lugar o en un juego
  function llega(id) { var o = LUG.filter(function (q) { return q.id === id; })[0]; if (!o || modo !== 'calle') return; $('entrar').style.opacity = 0; $('entrar').style.pointerEvents = 'none'; modo = 'andar'; window.__cafe.ir(o.x, o.y, o.n); cam.yaw = Math.atan2(o.a[0] - o.x, o.a[1] - o.y); cP.set(o.x, o.y, P.z + 1.6); cM.set(o.a[0], o.a[1], o.a[2]); P.th = Math.atan2(o.a[0] - o.x, -(o.a[1] - o.y)); if (id !== 'fuente') usar(id); }
  function otraZona(k) { return bajaZona(k).then(function () { var g = armaZona(k, 1); return (E3.compileAsync ? E3.compileAsync(g, camara, esc3) : Promise.resolve()).then(function () { esc3.add(g); ZN[k].listo = true; reflejos(k); CEL = null; }); }); }
  listo.catch(function (e) { console.warn('cafetería', e); $('entrar').lastChild.textContent = 'No se pudo cargar. Revisa tu conexión.'; });

  function redondo(a, b) { var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, a); r.addColorStop(.35, b); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); var t = new T.CanvasTexture(c); return t; }
  // junta las piezas de una zona; las que se mueven (puerta, gato, controles) quedan sueltas
  function armaZona(k, aparte) {
    var z = ZN[k], G = z.grupo = new T.Group(); z.dt.partes.forEach(function (d) {
      var m = pieza(d, d.u ? 'MAPA' : d.a ? 'VERT' : 'FUERA', null, z); if (d.g === 'puerta' || /^mando/.test(d.g)) { var gr, pv; if (d.g === 'puerta') { pv = DT.puerta; if (!hojaP) { hojaP = new T.Group(); G.add(hojaP); } gr = hojaP; } else { var i = +d.g.slice(5) - 1; pv = i ? [6.72, 4.12, .43] : [6.7, 3.58, .43]; if (!MAN[i]) { MAN[i] = new T.Group(); MAN[i].userData.p = pv; G.add(MAN[i]); } gr = MAN[i]; } gr.position.fromArray(pv); m.position.set(-pv[0], -pv[1], -pv[2]); gr.add(m); return; }
      m.matrixAutoUpdate = d.g === 'gato'; m.updateMatrix(); if (d.g === 'gato') { m.userData.s = d.s; gatoM.push(m); } G.add(m); });
    var hal = redondo('rgba(255,196,112,.75)', 'rgba(255,150,66,.16)'), ros = null; (LAM[k] || []).forEach(function (l) { var s = new T.Sprite(new T.SpriteMaterial({ map: l[4] ? ros || (ros = redondo('rgba(255,90,150,.34)', 'rgba(255,60,140,.13)')) : hal, blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false, opacity: .5 })); s.position.set(l[0], l[1], l[2]); s.scale.setScalar(l[3]); s.userData.i = halos.length; halos.push(s); G.add(s); });
    detalles(k, G); if (k === 'j') pantallas(k, G); if (!aparte) { esc3.add(G); z.listo = true; } return G;
  }
  function arma() {
    var GS = armaZona('s');
    // cielo
    bola = new T.Mesh(new T.SphereGeometry(40, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { uNoche: U.uNoche, uDor: U.uDor }, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 d; uniform float uNoche, uDor; vec3 h(float r, float g, float b){ return pow(vec3(r, g, b) / 255., vec3(2.2)); } void main(){ float t = (d.z / max(.2, length(d.xy)) * 16. + 8.5) / 18.; vec3 c = mix(h(255., 178., 90.), h(255., 138., 74.), smoothstep(.33, .44, t)); c = mix(c, h(205., 98., 112.), smoothstep(.44, .58, t)); c = mix(c, h(92., 74., 134.), smoothstep(.58, .85, t)); vec3 g = mix(h(255., 214., 120.), h(236., 160., 120.), smoothstep(.4, .85, t)); c = mix(c, g, uDor * .75) * 1.35; vec3 n = mix(h(52., 60., 104.), h(12., 16., 40.), smoothstep(.4, .8, t)) * .6; gl_FragColor = vec4(mix(c, n, uNoche), 1.); #include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'.replace('; #include', ';\n#include') })); bola.position.set(-3, 2.5, 1.5); esc3.add(bola);
    // personajes
    function cuerpo(claves, uni, raiz, dic, zu) { claves.forEach(function (k) { var g = DT.gente[k], o = new T.Group(); dic[k] = o; o.name = k; (g.pz || []).forEach(function (d) { o.add(pieza(d, 'GENTE', uni, ZN.s, zu)); }); var pa = g.padre ? DT.gente[g.padre].piv : [0, 0, 0]; o.position.set(g.piv[0] - pa[0], g.piv[1] - pa[1], g.piv[2] - pa[2]); (g.padre ? dic[g.padre] : raiz).add(o); }); }
    yo.raiz = new T.Group(); jo.raiz = new T.Group(); cuerpo(['cadera', 'musloD', 'musloI', 'piernaD', 'piernaI', 'pieD', 'pieI', 'torso', 'brazoD', 'brazoI', 'anteD', 'anteI', 'cabeza', 'llavero'], { value: SHy }, yo.raiz, yo, UY); cuerpo(['jcuerpo', 'jcabeza', 'jfijo', 'jojos', 'jboca', 'jparp', 'jhabla'], { value: SHj }, jo.raiz, jo, ZN.s.u);
    yo.z0 = yo.cadera.position.z; jo.raiz.position.set(1.72, 5.42, .12); jo.raiz.rotation.z = .14; esc3.add(yo.raiz, jo.raiz);
    // llaveros: los ganados primero; si faltan, de muestra
    var mios = Object.keys(ls('autodidacta-llaveros-v1', {}).own || {}), pared = mios.concat(mios.length ? [] : ["32_taza_de_tinto", "33_sombrero_vueltiao", "17_taza_de_te", "31_monte_fuji", "66_gato_bibliotecario", "03_libro_orejitas", "68_buho_medianoche", "58_mutis", "39_ajolote", "70_zorro_preguntas", "55_galileo", "41_mola", "06_plantita"]).slice(0, DT.llaveros.length);
    function llav(id, w) { var m = new T.Mesh(new T.PlaneGeometry(w, w), new T.MeshBasicMaterial({ transparent: true, alphaTest: .35, side: T.DoubleSide, color: 0x000000, opacity: 0 })); textura('llaveros/' + encodeURIComponent(id) + '.webp').then(function (t) { var c = document.createElement('canvas'), n = 224; c.width = c.height = n; c.getContext('2d').drawImage(t.image, 0, 0, n, n); var q = new T.CanvasTexture(c); q.colorSpace = T.SRGBColorSpace; q.anisotropy = 4; t.dispose(); m.material.map = q; m.material.opacity = 1; m.material.needsUpdate = true; }).catch(function () { m.visible = false; }); cuadros.push(m); return m; }
    pared.forEach(function (id, i) { var a = DT.llaveros[i], m = llav(id, .33); m.position.set(a[0], a[1], a[2]); m.rotation.set(Math.PI / 2, -Math.PI / 2, 0); GS.add(m); });
    var ll = llav(mios[mios.length - 1] || "39_ajolote", .14); ll.rotation.x = Math.PI / 2; ll.position.z = -.06; yo.llavero.add(ll);
    // sombra suave a los pies
    sombra = new T.Mesh(new T.PlaneGeometry(.95, .8), new T.MeshBasicMaterial({ map: redondo('rgba(12,4,2,.85)', 'rgba(12,4,2,.42)'), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); sombra.position.z = .024; esc3.add(sombra);
    var sj = sombra.clone(); sj.position.set(1.72, 5.42, .015); GS.add(sj);
    // haces de luz de la ventana
    var hp = [], ha = [], D = [1, .1, -.5], lon = 3.1; for (var k = 0; k < 4; k++) for (var c = 0; c < 4; c++) { var y = 2.58 + k * .75 + (c + .5) * .155, z0 = .98, z1 = 2.72, x = X0 + .06, a = [x, y, z0], b = [x, y, z1], e = [x + D[0] * lon, y + D[1] * lon, z1 + D[2] * lon], f = [x + D[0] * lon, y + D[1] * lon, z0 + D[2] * lon]; [[a, 0], [b, 0], [e, 1], [a, 0], [e, 1], [f, 1]].forEach(function (q) { hp.push(q[0][0], q[0][1], q[0][2]); ha.push(q[1]); }); }
    var hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(hp, 3)); hg.setAttribute('k', new T.Float32BufferAttribute(ha, 1)); haz = new T.Mesh(hg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { f: { value: 1 }, c: { value: new T.Vector3(1, .62, .34) } }, vertexShader: 'attribute float k; varying float q; varying vec3 w; void main(){ q = k; w = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float q; varying vec3 w; uniform float f; uniform vec3 c; void main(){ float a = pow(1. - q, 1.6) * smoothstep(0., .05, q) * smoothstep(0., .5, w.z) * smoothstep(.2, 1.4, distance(w, cameraPosition)); gl_FragColor = vec4(c * a * .022 * f, 1.); }' })); haz.frustumCulled = false; GS.add(haz);
    // polvo
    var pp = [], pf = []; for (k = 0; k < 130; k++) { var u = Math.random(); pp.push(X0 + .2 + u * 3, 2.6 + Math.random() * 3, 1.1 + Math.random() * 1.6 - u * 1.3); pf.push(Math.random()); }
    var pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(pp, 3)); pg.setAttribute('s', new T.Float32BufferAttribute(pf, 1)); polvo = new T.Points(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: U.uT, f: { value: 1 }, h: { value: 1 } }, vertexShader: 'attribute float s; uniform float t, h; varying float a; void main(){ vec3 p = position + vec3(sin(t * .13 + s * 40.) * .25, cos(t * .1 + s * 70.) * .25, sin(t * .17 + s * 90.) * .2); a = .4 + .6 * abs(sin(t * .5 + s * 30.)); vec4 m = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = clamp((.004 + s * .006) * h / -m.z, 1., 7.); }', fragmentShader: 'varying float a; uniform float f; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(1., .8, .5) * a * f * .45 * smoothstep(1., .2, d), 1.); }' })); polvo.frustumCulled = false; GS.add(polvo);
    // vapor de las tazas
    var va = redondo('rgba(255,240,224,.5)', 'rgba(255,240,224,.16)'); [[1.42, 4.65, 1.15], [-2.21, 3.51, .82], [-2.42, -.15, .82]].forEach(function (o) { for (var j = 0; j < 4; j++) { var s = new T.Sprite(new T.SpriteMaterial({ map: va, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { o: o, j: j / 4 }; vapor.push(s); GS.add(s); } });
    // lluvia tras la ventana
    var rp = [], rk = []; for (k = 0; k < 900; k++) { var rx = X0 - .5 - Math.random() * 6.4, ry = -2 + Math.random() * 9.5, rz = Math.random(); rp.push(rx, ry, 0, rx, ry - .02, .16); rk.push(rz, rz); }
    var rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(rp, 3)); rg.setAttribute('s', new T.Float32BufferAttribute(rk, 1)); lluviaM = new T.LineSegments(rg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.uT, f: U.uNoche }, vertexShader: 'attribute float s; uniform float t; void main(){ vec3 p = position; p.z += fract(s - t * (1.1 + fract(s * 7.) * .5)) * 4.6 - .6; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }', fragmentShader: 'uniform float f; void main(){ gl_FragColor = vec4(.62, .72, .95, .34 * f); }' })); lluviaM.frustumCulled = false; esc3.add(lluviaM);
  }
  // reflejos: una foto en redondo del cuarto (se repite al cambiar el ambiente)
  function reflejos(k) {
    var z = ZN[k]; if (!z.grupo) return; if (!z.cubo) { z.cubo = new T.WebGLCubeRenderTarget(k === 's' ? 256 : 128, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, type: T.HalfFloatType }); z.ojo = new T.CubeCamera(.05, 60, z.cubo); z.ojo.position.copy(z.u.uBC.value); esc3.add(z.ojo); }
    var ve = [yo.raiz, sombra, haz, polvo, lluviaM, luci, bombP].concat(halos, vapor, tapas).filter(Boolean), va = ve.map(function (o) { return o.visible; }), gz = Object.keys(ZN).filter(function (q) { return ZN[q].grupo; }), gv = gz.map(function (q) { return ZN[q].grupo.visible; }), tm = E3.toneMapping; ve.forEach(function (o) { o.visible = false; }); gz.forEach(function (q) { ZN[q].grupo.visible = true; }); z.u.uEnvS.value = 0; z.u.uEnv.value = null; UY.uEnvS.value = 0; UY.uEnv.value = null; E3.toneMapping = T.NoToneMapping; z.ojo.update(E3, esc3); E3.toneMapping = tm; ve.forEach(function (o, i) { o.visible = va[i]; }); gz.forEach(function (q, i) { ZN[q].grupo.visible = gv[i]; }); z.u.uEnv.value = z.cubo.texture; z.u.uEnvS.value = 1; z.sucio = false; ponZona();
  }
  function ponZona() { var u = ZN[P.zona].u; ['uEnv', 'uEnvS', 'uB0', 'uB1', 'uBC'].forEach(function (k) { UY[k].value = u[k].value; }); if (P.zona === 'p') UY.uEnvS.value *= .35; }
  var mezcla = [[1, 1, 1], [1, 1, 1], 0, 0], cambia = 0, tRef = 0;
  function ambiente(dt) {
    var q = CLI[document.body.dataset.clima || ''] || CLI[''], e = 1 - Math.exp(-dt * 1.7), d = 0; [0, 1].forEach(function (i) { for (var k = 0; k < 3; k++) { var x = q[i][k] - mezcla[i][k]; d += Math.abs(x); mezcla[i][k] += x * e; } }); [2, 3].forEach(function (i) { var x = q[i] - mezcla[i]; d += Math.abs(x); mezcla[i] += x * e; });
    if (E3) { var exq = P.zona === 'p' && modo !== 'calle' ? 1.24 - .34 * mezcla[3] + .36 * mezcla[2] : 1.35; E3.toneMappingExposure += (exq - E3.toneMappingExposure) * (1 - Math.exp(-dt * 2)); } // como el ojo: afuera se cierra un poco
    U.uA.value.fromArray(mezcla[0]); U.uB.value.fromArray(mezcla[1]); U.uNoche.value = mezcla[2]; U.uDor.value = mezcla[3]; haz.material.uniforms.f.value = (1 - mezcla[2] * .93) * (1 + mezcla[3] * 1.1); haz.material.uniforms.c.value.set(1 - mezcla[2] * .6, .62 + mezcla[3] * .1 - mezcla[2] * .1, .34 + mezcla[2] * .5); polvo.material.uniforms.f.value = 1 - mezcla[2] * .85; lluviaM.visible = mezcla[2] > .03 && P.n !== 1 && P.zona !== 'j' || modo === 'calle'; lluviaM.visible = lluviaM.visible && mezcla[2] > .03;
    if (d > .02) { cambia += dt; tRef += dt; if (tRef > .5) { tRef = 0; reflejos(P.zona); } } else if (cambia) { cambia = 0; reflejos(P.zona); Object.keys(ZN).forEach(function (k) { if (k !== P.zona) ZN[k].sucio = true; }); } else for (var kz in ZN) if (ZN[kz].sucio && ZN[kz].listo) { reflejos(kz); break; }
  }
  // luz que recibe un personaje según dónde está parado
  function sonda(k, x, y, S, dt) { // k: zona, 'e' escalera o 'b' barista
    var z = k === 'e' || k === 'b' ? ZN.s : ZN[k]; if (!z.dt) return; var s = k === 'e' ? z.dt.sonE : k === 'b' ? { x: [0, 1, 1], y: [0, 1, 1], v: z.dt.sonB } : z.dt.son, V = z['V' + k] || (z['V' + k] = new Float32Array(z.bf, s.v[0] + z.dt.base, s.v[1])), nx = s.x[2], ny = s.y[2], N = nx * ny, w; if (N === 1) w = [[0, 1]]; else { var u = Math.max(0, Math.min(nx - 1.001, (x - s.x[0]) / (s.x[1] - s.x[0]) * (nx - 1))), v = ny > 1 ? Math.max(0, Math.min(ny - 1.001, (y - s.y[0]) / (s.y[1] - s.y[0]) * (ny - 1))) : 0, a = Math.floor(u), b = Math.floor(v); u -= a; v -= b; var i = b * nx + a; w = [[i, (1 - u) * (1 - v)], [i + 1, u * (1 - v)]]; if (ny > 1) w.push([i + nx, (1 - u) * v], [i + nx + 1, u * v]); }
    var O = []; for (var c = 0; c < 4; c++) { var o = [0, 0, 0]; for (var q = 0; q < 3; q++) for (var j = 0; j < w.length; j++) o[q] += w[j][1] * (V[(w[j][0] * 4 + c) * 3 + q] * mezcla[0][q] + V[((N + w[j][0]) * 4 + c) * 3 + q] * mezcla[1][q]); O.push(o); }
    var lu = O[0][0] * .3 + O[0][1] * .55 + O[0][2] * .15, fa = 1.25 / (1 + lu * 1.5), e = dt ? 1 - Math.exp(-dt * 7) : 1; for (c = 0; c < 4; c++) { var t = S[c]; t.x += (O[c][0] * fa - t.x) * e; t.y += (O[c][1] * fa - t.y) * e; t.z += (O[c][2] * fa - t.z) * e; }
  }

  // ---- Movimiento de los personajes ----
  var LT = .348, LS = .333, mov = 0, giroJ = 0;
  function anima(t, dt) {
    var a = P.an, m = mov, s = t / 1000; function pierna(l, f) { var p = a + f, th = .42 * Math.sin(p) * m + (l === 'D' ? -.03 : .03) * (1 - m), kn = (.1 + .85 * Math.pow(Math.max(0, Math.cos(p)), 1.3)) * m + .05 * (1 - m), q = th - kn; yo['muslo' + l].rotation.x = -th; yo['pierna' + l].rotation.x = kn; yo['pie' + l].rotation.x = q * .45; return LT * Math.cos(th) + LS * Math.cos(q) + (q < 0 ? Math.sin(-q * .5) * .06 : 0); }
    var h = Math.max(pierna('D', 0), pierna('I', Math.PI)); yo.cadera.position.z = yo.z0 + h - (LT + LS) + .004; yo.torso.rotation.x = .055 * m; yo.torso.rotation.z = Math.sin(a) * .07 * m; yo.cadera.rotation.z = -Math.sin(a) * .06 * m; yo.cabeza.rotation.z = -Math.sin(a) * .05 * m + (1 - m) * Math.sin(s * .37) * .16; yo.cabeza.rotation.x = -.05 * m;
    yo.brazoD.rotation.x = Math.sin(a) * .42 * m; yo.brazoI.rotation.x = -Math.sin(a) * .42 * m; yo.anteD.rotation.x = yo.anteI.rotation.x = -.2 * m; var re = QUIETO ? 0 : Math.sin(s * 1.7) * .006 * (1 - m); yo.torso.scale.set(1 + re, 1 + re * 1.6, 1 + re); yo.llavero.rotation.x = Math.sin(a * 2) * .2 * m; yo.llavero.rotation.y = Math.sin(s * 1.3) * .08 + Math.sin(a) * .2 * m;
    yo.raiz.position.set(P.x, P.y, P.z); yo.raiz.rotation.z = P.th; sombra.position.x = P.x; sombra.position.y = P.y; sombra.position.z = P.z + .024;
    // bartender: respira, parpadea, habla y sigue con la mirada
    var dx = (modo === 'charla' ? camara.position.x : P.x) - 1.72, dy = (modo === 'charla' ? camara.position.y : P.y) - 5.42, g = Math.max(-.75, Math.min(.75, Math.atan2(dx, -dy) - .14)); giroJ += (g - giroJ) * Math.min(1, dt * 3.5); jo.jcabeza.rotation.z = giroJ; jo.jcabeza.rotation.y = gesto === 'sorpresa' ? .1 : Math.sin(s * .6) * .02; jo.jcabeza.rotation.x = Math.sin(s * .45) * .02 + (gesto === 'habla' ? .03 : 0); var rj = QUIETO ? 0 : Math.sin(s * 1.5) * .005; jo.jcuerpo.scale.set(1 + rj, 1 + rj, 1 + rj * .6); jo.jcuerpo.rotation.z = Math.sin(s * .4) * .03;
    var pa = gesto === 'parpadeo' || modo !== 'charla' && (s % 3.7 < .13); jo.jojos.visible = !pa; jo.jparp.visible = pa; jo.jhabla.visible = gesto === 'habla'; jo.jboca.visible = gesto !== 'habla'; jo.jojos.scale.setScalar(1);
    var ga = QUIETO ? 0 : Math.sin(s * 1.75); gatoM.forEach(function (o) { var k = 1 + ga * .022; o.scale.set(o.userData.s, o.userData.s, o.userData.s * k); o.position.z = .725 * (1 - k); });
  }

  // ---- Bucle ----
  var tA = performance.now(), nit = Math.min(devicePixelRatio || 1, CALI[cal].nit), cu = 0, cuT = 0, charlaK = 0, sig = 0;
  function dibuja(t, dt) {
    U.uT.value = t / 1000 % 1000; ambiente(dt); sonda(P.n === 2 ? 'e' : P.zona, P.x, P.y, SHy, dt); sonda('b', 0, 0, SHj); if (t - (FOC.t || -999) > (cambia ? 60 : 700)) { FOC.t = t; FOC.forEach(function (o) { sonda(o[1], o[2], o[3], o[0]); }); } anima(t, dt); quienSeVe(); detallesCuadro(t, dt); panCuadro(t, dt); ranaCuadro(t, dt); cartasCuadro(dt); ambienteSonoro(t);
    var s = t / 1000; halos.forEach(function (h) { var i = h.userData.i; h.material.opacity = (.42 + .05 * Math.sin(s * 1.3 + i * 2.1) + .03 * Math.sin(s * 5.1 + i)) * (1 + mezcla[2] * .35); var d = camara.position.distanceTo(h.position); if (d < 1.4 && i < 999) h.material.opacity *= Math.max(0, (d - .4)); });
    var luz = .62 + mezcla[2] * -.16; cuadros.forEach(function (m) { if (m.material.map) m.material.color.setRGB(luz * 1.15, luz, luz * .84); });
    vapor.forEach(function (v) { var o = v.userData.o, k = (s * .22 + v.userData.j) % 1; v.position.set(o[0] + Math.sin(s * .9 + k * 5) * .02 * k * 2, o[1], o[2] + k * .24); v.scale.setScalar(.035 + k * .09); v.material.opacity = Math.sin(k * Math.PI) * .2; });
    polvo.material.uniforms.h.value = innerHeight * nit * .95; E3.render(esc3, camara);
  }
  function ang(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
  function paso(t) {
    requestAnimationFrame(paso); if (document.hidden || !listo3 || modo === 'salir') return; var dt = Math.min(.05, (t - tA) / 1000), dr = t - tA; tA = t;
    // si el equipo va lento se baja la nitidez, nunca el movimiento
    if (dr < 400) { cu++; cuT += dr; if (cu >= 45) { var me = cuT / cu; if (me > 25 && nit > .5) { nit = Math.max(.5, nit * .82); E3.setPixelRatio(nit); } cu = 0; cuT = 0; } }
    var l = 0; if (modo === 'andar' || modo === 'entrando') {
      var vx = 0, vy = 0, f, d;
      if (modo === 'entrando') { vy = t - tEnt > 520 ? 1 : 0; if (P.y > 1.3) { modo = 'andar'; P.n = 0; cam.yaw = 0; cam.d = cam.dis; cam.hb = 0; sig = 0; if (M.visitas < 6) $('ayuda').classList.add('ver'); } }
      else { d = (tec.d ? 1 : 0) - (tec.a ? 1 : 0); f = (tec.w ? 1 : 0) - (tec.s ? 1 : 0); if (d || f) { meta = null; $('ayuda').classList.remove('ver'); vx = Math.cos(cam.yaw) * d + Math.sin(cam.yaw) * f; vy = -Math.sin(cam.yaw) * d + Math.cos(cam.yaw) * f; if (d && t - cam.toco > 1200) cam.yaw += d * dt * .55; } else if (meta) { var w0 = meta.c[0]; vx = w0[0] - P.x; vy = w0[1] - P.y; if (Math.hypot(vx, vy) < (meta.c.length > 1 ? .13 : .07)) { meta.c.shift(); meta.t = t; if (!meta.c.length) { vx = vy = 0; meta = null; } } else if (t - cam.toco > 900 && P.va > .5) cam.yaw += ang(Math.atan2(vx, vy) - cam.yaw) * Math.min(1, dt * .9); } }
      l = Math.hypot(vx, vy); var v = tec.corre ? 2.9 : meta && meta.largo ? 2.5 : 1.75; if (l) { vx = vx / l * v; vy = vy / l * v; }
      P.vx += (vx - P.vx) * Math.min(1, dt * 11); P.vy += (vy - P.vy) * Math.min(1, dt * 11); if (Math.hypot(P.vx, P.vy) < .05) P.vx = P.vy = 0;
      var nx = P.x + P.vx * dt, ny = P.y + P.vy * dt, x0 = P.x, y0 = P.y; if (modo === 'entrando') { P.x = nx; P.y = ny; } else {
        var pn = pasa(P.n, x0, nx, ny); if (pn < 0 && !libre(x0, y0, P.n) && P.n !== 2) pn = P.n; if (pn >= 0) { P.x = nx; P.y = ny; } else { // si choca, resbala por el borde del mueble
          var giros = [.5, -.5, 1, -1, 1.35, -1.35], gi_ = 0; for (pn = -1; gi_ < 6 && pn < 0; gi_++) { var cg = Math.cos(giros[gi_]), sg = Math.sin(giros[gi_]), dx_ = (P.vx * cg - P.vy * sg) * dt * cg, dy_ = (P.vx * sg + P.vy * cg) * dt * cg; if ((pn = pasa(P.n, x0, x0 + dx_, y0 + dy_)) >= 0) { P.x = x0 + dx_; P.y = y0 + dy_; } } if (pn < 0) pn = P.n; }
        P.n = pn; if (P.n === 2) P.y += (ESY - P.y) * Math.min(1, dt * 5);
      } var az = altoDe(P.n, P.x); P.z += (az - P.z) * (P.n === 2 ? Math.min(1, dt * 14) : 1); var zo = zonaDe(P.x, P.y, P.n, P.z); if (zo !== P.zona && ZN[zo].listo) { P.zona = zo; ponZona(); }
      P.va = Math.hypot(P.x - x0, P.y - y0) / Math.max(dt, .001); if (l) P.th += ang(Math.atan2(vx, -vy) - P.th) * Math.min(1, dt * 11); if (meta && P.va < .12 && t - meta.t > 600) { var fi = meta.c[meta.c.length - 1], ot = meta.re ? null : camino(fi[0], fi[1], fi[2]); meta = ot ? { c: ot, t: t, largo: meta.largo, re: 1 } : null; }
      var m = null, bd = 9; if (modo === 'andar') LUG.forEach(function (o) { var e = Math.hypot(P.x - o.x, P.y - o.y); if (P.n === o.n && P.zona === o.z && e < o.r && e / o.r < bd) { bd = e / o.r; m = o; } }); if (m !== cerca) { cerca = m; $('pis').classList.toggle('ver', !!m); if (m) $('pis').lastChild.textContent = m.t; }
    } else P.va = 0;
    mov += ((P.va > .15 ? Math.min(1, P.va / 1.5) : 0) - mov) * Math.min(1, dt * 10); if (P.va > .15) { var pa = P.an; P.an += dt * P.va / 1.75 * 8.6; if (Math.floor(pa / Math.PI) !== Math.floor(P.an / Math.PI)) pisada(); }
    // cámara
    var e = 1, oculto = false, fovM = 1;
    var av = innerWidth < innerHeight;
    if (modo === 'calle') { qP.set(.1 + (QUIETO ? 0 : Math.sin(t / 3600) * .16), av ? -7.2 : -6.3, 1.5); qM.set(-.05, -1.5, av ? 1.78 : 1.72); e = 1 - Math.exp(-dt * 1.5); }
    else if (modo === 'entrando') {
      // un solo recorrido: de la calle hasta quedar detrás de la persona, pasando por la puerta
      var k = Math.max(0, Math.min(1, (t - tEnt - 250) / 2700)); k = k * k * (3 - 2 * k); var cp = Math.cos(cam.pit), yf = P.y - cp * cam.dis, zf = 1.42 + Math.sin(cam.pit) * cam.dis, bajo = Math.max(0, 1 - Math.abs(yf + 1.55) / 1.1);
      qP.set(enP.x + (P.x - enP.x) * Math.min(1, k * 1.6), enP.y + (yf - enP.y) * k, enP.z + (zf - enP.z) * k); qP.z = Math.min(qP.z, 1.95 - .1 * bajo); qM.set(enM.x + (P.x - enM.x) * k, enM.y + (yf + cp * 4.8 - enM.y) * k, enM.z + (zf - Math.sin(cam.pit) * 4.8 - enM.z) * k); cP.copy(qP); cM.copy(qM);
    }
    else if (modo === 'charla') { var an = innerWidth / innerHeight < 1.1; qP.set(an ? 1.75 : 2.05, an ? 3.5 : 3.8, 1.38); qM.set(an ? 1.75 : 2.2, 5.42, an ? 1.28 : 1.4); qP.x += Math.sin(t / 4200) * .012; e = 1 - Math.exp(-dt * 4.2); oculto = cP.y > P.y - .35 || cP.distanceTo(qP) < .9; }
    else if (modo === 'quieto' || modo === 'respirar') { if (modo === 'respirar') { qP.set(1.2, 3.1, 1.5); qM.set(-3.5, 4, 1.7); } else { deriva += dt; var as = asiento; qP.fromArray(as.p); if (as.mece && !QUIETO) { qP.x += Math.sin(deriva * .9) * .03; qP.y += Math.sin(deriva * .9) * .16; qP.z += Math.cos(deriva * 1.8) * .02; } v3.fromArray(as.m).sub(qP); var gi = -cam.sy + (QUIETO ? 0 : Math.sin(deriva / 9) * .12), co = Math.cos(gi), si = Math.sin(gi); qM.set(qP.x + v3.x * co - v3.y * si, qP.y + v3.x * si + v3.y * co, qP.z + v3.z - cam.sp * 2); } e = 1 - Math.exp(-dt * 2.2); oculto = modo === 'quieto' || cP.distanceTo(qP) < 1.2; }
    else if (modo === 'cartas') { qP.set(6.1, av ? .92 : .98, av ? 4.5 : 4.22); qM.set(6.1, 2.2, av ? 3.05 : 3.12); e = 1 - Math.exp(-dt * 3.4); oculto = true; }
    else if (modo === 'rana') { qP.set(av ? -4.85 : -5.02, -.5, av ? 1.86 : 1.74); qM.set(-8.75, -.5, av ? .74 : .96); fovM = av ? .86 : .74; e = 1 - Math.exp(-dt * 3.2); oculto = true; }
    else if (modo === 'arcade' || modo === 'consola') { camPantalla(MQ.k); e = 1 - Math.exp(-dt * 3.6); oculto = true; }
    else if (modo === 'hoja' && hojaK === 'estante') { qP.set(7.35, 2.5, 4.15); qM.set(9.1, 2.5, 3.8); e = 1 - Math.exp(-dt * 3); oculto = true; }
    else if (modo === 'hoja' && hojaK === 'llaveros') { qP.set(1.75, 3.55, 1.8); qM.set(3.5, 3.6, 1.9); e = 1 - Math.exp(-dt * 3); oculto = true; }
    else { oculto = orbita(dt); sig += (1 - sig) * Math.min(1, dt * 1.6); e = 1 - Math.exp(-dt * (4 + 16 * sig)); }
    if (modo !== 'andar' && modo !== 'hoja') sig = 0;
    cP.lerp(qP, e); cM.lerp(qM, e); camara.position.copy(cP); camara.lookAt(cM); if (Math.abs(fovM - (cam.fm || 1)) > .001) { cam.fm = (cam.fm || 1) + (fovM - (cam.fm || 1)) * (1 - Math.exp(-dt * 4)); if (Math.abs(fovM - cam.fm) <= .001) cam.fm = fovM; altura(1); } if (cP.distanceTo(v3.set(P.x, P.y, P.z + 1.42)) < .78) oculto = true; yo.raiz.visible = !oculto; sombra.visible = !oculto;
    if (hojaP) { if (metaP && cP.y > -1.2) { metaP = 0; ruido(.22, .3, 190, .25); ruido(.05, .14, 1300, .3, 2); } giroP += (metaP - giroP) * (1 - Math.exp(-dt * (metaP ? 5.5 : 7))); hojaP.rotation.z = giroP; }
    if (cerca && modo === 'andar') { v3.fromArray(cerca.a).project(camara); var pi = $('pis'), w = pi.offsetWidth, de = v3.z < 1, X = de ? (v3.x * .5 + .5) * innerWidth - w / 2 : innerWidth / 2 - w / 2, Y = de ? (-v3.y * .5 + .5) * innerHeight - 22 : innerHeight - 120; pi.style.transform = 'translate(' + Math.min(innerWidth - w - 14, Math.max(14, X)) + 'px,' + Math.min(innerHeight - 110, Math.max(84, Y)) + 'px)'; }
    dibuja(t, dt);
  }
  requestAnimationFrame(paso); var hojaK = '';

  // ---- Sonido: la música es la de toda la app; los ruiditos se sintetizan ----
  function MM() { try { return window.parent !== window ? window.parent.__MUS || (window.parent.__MUS = {}) : (window.__M = window.__M || {}); } catch (e) { return {}; } }
  function vol() { var v = ls('autodidacta-ajustes-v1', {}).musica; return (v && v.vol != null ? v.vol : 45) / 100 * .9; }
  var teniaMusica = !!(MM().on);
  function ctx() { var m = MM(), Q = window.parent.AudioContext || window.parent.webkitAudioContext; if (!m.ctx) m.ctx = new Q(); if (!m.gain) { m.gain = m.ctx.createGain(); m.gain.gain.value = 0; m.gain.connect(m.ctx.destination); } return m; }
  function rampa(m, a, s) { var q = m.gain.gain, t = m.ctx.currentTime; q.cancelScheduledValues(t); q.setValueAtTime(q.value, t); q.linearRampToValueAtTime(a, t + s); }
  function pista(id, v, s) {
    var m = ctx(); if (modo !== 'salir') sonidos(); m.ctx.resume(); if (m.on) rampa(m, 0, .5); M.pista = id; pon(KC, M);
    return fetch(id === 'lofi' ? 'musica/lofi.flac' : 'musica/' + id + '.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (a) { return m.ctx.decodeAudioData(a); }).then(function (b) { if (modo === 'salir') return; if (m.src) try { m.src.stop(); } catch (e) {} m.src = m.ctx.createBufferSource(); m.src.buffer = b; m.src.loop = true; m.src.connect(m.gain); m.src.start(); m.buf = b; m.fuente = 'cafe:' + id; m.on = true; m.blocked = false; rampa(m, vol() * (v == null ? 1 : v), s || 1.2); pintaMus(); }).catch(function () {});
  }
  function pintaMus() { var m = MM(); $('bMus').classList.toggle('on', !!m.on); $('bMus').setAttribute('aria-pressed', !!m.on); }
  $('bMus').onclick = function () { var m = ctx(); if (m.on) { rampa(m, 0, .4); m.on = false; } else if (m.src && /^cafe:/.test(m.fuente || '')) { m.ctx.resume(); m.on = true; rampa(m, vol(), .6); } else pista(M.pista || 'cafe'); pintaMus(); this.blur(); };
  function nota(f, d, v, tipo, cu) { try { var m = ctx(), a = m.ctx, t = a.currentTime + (cu || 0), o = a.createOscillator(), q = a.createGain(); o.type = tipo || 'sine'; o.frequency.value = f; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(v, t + .008); q.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(q); q.connect(a.destination); o.start(t); o.stop(t + d + .05); } catch (e) {} }
  function ruido(d, v, fr, cu, q) { try { var a = ctx().ctx, t = a.currentTime + (cu || 0), b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), x = b.getChannelData(0); for (var i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 2.2); var s = a.createBufferSource(), f = a.createBiquadFilter(), k = a.createGain(); s.buffer = b; f.type = q ? 'bandpass' : 'lowpass'; f.frequency.value = fr; f.Q.value = q || .7; k.gain.value = v; s.connect(f); f.connect(k); k.connect(a.destination); s.start(t); } catch (e) {} }
  function pisada() { var f = P.n === 2 ? [.1, .09, 210] : { s: [.09, .05, 260], a: [.1, .07, 170], j: [.08, .03, 130], p: [.07, .045, 480] }[P.zona]; ruido(f[0], f[1], f[2] * (1 + Math.random() * .35)); }
  function campanita() { [1568, 2093, 2637].forEach(function (f, i) { nota(f, 1.1, .028, 'sine', i * .09); }); }
  function ronroneo() { try { var a = ctx().ctx, t = a.currentTime, o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), k = a.createGain(), f = a.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 52; l.frequency.value = 23; lg.gain.value = .05; f.type = 'lowpass'; f.frequency.value = 210; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(.09, t + .4); k.gain.setValueAtTime(.09, t + 2.2); k.gain.linearRampToValueAtTime(0, t + 3); l.connect(lg); lg.connect(k.gain); o.connect(f); f.connect(k); k.connect(a.destination); o.start(); l.start(); o.stop(t + 3.1); l.stop(t + 3.1); } catch (e) {} }
  var lluvia = null; function llover(si) { try { if (lluvia) { var L = lluvia; lluvia = null; L.k.gain.linearRampToValueAtTime(0, L.a.currentTime + 1.5); setTimeout(function () { L.s.stop(); }, 1700); } if (!si) return; var a = ctx().ctx, b = a.createBuffer(1, a.sampleRate * 3, a.sampleRate), x = b.getChannelData(0), z = 0; for (var i = 0; i < x.length; i++) { z = z * .96 + (Math.random() * 2 - 1) * .04; x[i] = z * 2 + (Math.random() < .0006 ? (Math.random() - .5) * .7 : 0); } var s = a.createBufferSource(), k = a.createGain(); s.buffer = b; s.loop = true; k.gain.value = 0; k.gain.linearRampToValueAtTime(.32, a.currentTime + 2); s.connect(k); k.connect(a.destination); s.start(); lluvia = { s: s, k: k, a: a }; } catch (e) {} }

/*__SONIDO__*/
  // ---- La puerta ----
  // La fachada es parte del mismo mundo 3D: la persona espera afuera, la puerta se abre hacia la calle y la cámara entra detrás de ella.
  var tEnt = 0, enP = new T.Vector3(), enM = new T.Vector3();
  function entrar() {
    if (modo !== 'calle' || $('entrar').disabled) return; modo = 'entrando'; tEnt = performance.now(); enP.copy(cP); enM.copy(cM); metaP = -1.75; $('entrar').style.opacity = 0; $('entrar').style.pointerEvents = 'none'; $('entrar').blur(); document.body.classList.add('adentro');
    ruido(.06, .22, 1500, 0, 2); ruido(.5, .03, 420, .12, 5); campanita(); pista(M.pista || 'cafe', .35, 1.5); setTimeout(function () { var m = MM(); if (m.on) rampa(m, vol(), 1.6); }, 1700);
  }
  $('entrar').onclick = entrar;
  function salir() {
    if (modo === 'salir') return; modo = 'salir'; callaLugares(); campanita(); ruido(.22, .25, 190, .3); llover(false); var m = MM(); if (!teniaMusica && m.on) { rampa(m, 0, .5); m.on = false; try { m.src.stop(m.ctx.currentTime + .55); } catch (e) {} m.src = null; }
    var ic = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v2.5M12 3v2.5"/></svg>';
    try { if (window.parent.__zoomV) { window.parent.__zoomV('#/home', { boton: 'irCafe', titulo: 'Cafetería', icono: ic, acento: '#5b6b4a', papel: '#1a100c', tinta: '#fbf1df' }); return; } } catch (e) {} location.href = 'index.html';
  }
  $('bCasa').onclick = salir;

  if (matchMedia('(pointer:coarse)').matches) $('ayuda').textContent = 'Toca el piso para caminar · arrastra para mirar';
  // ---- Bartender ----
  var tEsc = 0, tPar = 0, opA = [], sel = 0, escribiendo = null;
  function cara(e) { gesto = e; }
  function parpadear() { clearTimeout(tPar); tPar = setTimeout(function () { if (!escribiendo && $('charla').classList.contains('ver')) { cara('parpadeo'); setTimeout(function () { if (!escribiendo) cara(''); }, 130); } parpadear(); }, 2200 + Math.random() * 2800); }
  function hablar(txt, ops, gesto) {
    clearInterval(tEsc); $('ops').innerHTML = ''; opA = []; var i = 0, p = $('frase'); p.textContent = ''; if (gesto) cara(gesto);
    function fin() { clearInterval(tEsc); escribiendo = null; p.textContent = txt; cara(''); opciones(ops || [{ t: 'Gracias', f: menu }]); }
    escribiendo = fin; if (QUIETO) { fin(); return; }
    setTimeout(function () { tEsc = setInterval(function () { i++; p.textContent = txt.slice(0, i); var c = txt[i - 1]; if (i % 5 === 1) cara(/[a-záéíóúñ]/i.test(c) ? 'habla' : ''); if (i % 5 === 3) cara(''); if (i % 3 === 1 && /[a-záéíóú]/i.test(c)) nota(190 + Math.random() * 60, .05, .012, 'triangle'); if (i >= txt.length) fin(); }, 24); }, gesto ? 260 : 0);
  }
  function opciones(L) { opA = L; sel = 0; $('ops').innerHTML = L.map(function (o, i) { return '<button style="animation-delay:' + i * 45 + 'ms" data-i="' + i + '"><kbd>' + (i + 1) + '</kbd><span>' + o.t + (o.s ? '<small>' + o.s + '</small>' : '') + '</span></button>'; }).join(''); marca(); }
  function marca() { document.querySelectorAll('#ops button').forEach(function (b, i) { b.classList.toggle('sel', i === sel); }); }
  function elegir(i) { var o = opA[i]; if (!o) return; nota(520, .08, .03); opA = []; o.f(); }
  $('ops').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) elegir(+b.dataset.i); }); $('ops').addEventListener('mousemove', function (e) { var b = e.target.closest('button'); if (b && +b.dataset.i !== sel) { sel = +b.dataset.i; marca(); } }); $('dice').addEventListener('click', function () { if (escribiendo) escribiendo(); });
  function saludo() {
    var h = new Date().getHours(), n = NOMBRE ? ', ' + NOMBRE : '', dias = antes ? (Date.now() - antes) / 864e5 : 0;
    if (!M.saludo) { M.saludo = 1; pon(KC, M); return 'Bienvenido al café' + n + '. Aquí nadie te apura. ¿Qué te sirvo hoy?'; }
    if (dias > 5) return 'Te extrañamos' + n + '. El gato preguntó por ti. ¿Lo de siempre?';
    return [h < 12 ? 'Buenos días' + n + '. ¿Qué te sirvo hoy?' : h < 19 ? 'Buenas tardes' + n + '. Llegas en la mejor hora de luz.' : 'Buenas noches' + n + '. ¿Día largo?', 'Volviste' + n + '. Tu banca sigue tibia.', 'Pasa' + n + '. Acabo de moler café.'][M.visitas % 3];
  }
  function abrirCharla() { modo = 'charla'; cerca = null; $('pis').classList.remove('ver'); $('ayuda').classList.remove('ver'); P.th = Math.PI; $('charla').classList.add('ver'); $('izq').style.opacity = 0; parpadear(); hablar(saludo(), MENU); }
  function cerrarCharla(m) { clearInterval(tEsc); clearTimeout(tPar); escribiendo = null; opA = []; $('charla').classList.remove('ver'); $('izq').style.opacity = ''; modo = m || 'andar'; }
  function menu() { hablar(['¿Algo más?', '¿Qué más te provoca?', 'Dime.'][Math.floor(Math.random() * 3)], MENU); }
  var MENU = [
    { t: 'Un tinto cortico', s: 'Una ronda de tres cartas', f: function () { hablar('Sale un tinto. Las cartas están arriba, en la mesa redonda del altillo. Sube, que ya te lo llevo.', [{ t: 'Vamos', f: function () { cerrarCharla(); irA('cartas'); } }, { t: 'Ahora no', f: menu }]); } },
    { t: 'Un café especial', s: 'Cambia el ambiente del lugar', f: cafes },
    { t: 'Algo para despejarme', s: 'Un minuto para respirar', f: respirar },
    { t: '¿Qué me recomiendas?', f: recomendar },
    { t: '¿Qué hay para hacer?', s: 'El patio, los juegos y el altillo', f: plan },
    { t: 'Cuéntame algo', f: contar },
    { t: 'Solo quiero estar aquí', s: 'La música, y nadie te pide nada', f: function () { hablar('Entonces quédate. Yo no digo nada.', [{ t: 'Gracias', f: function () { cerrarCharla(); quedarse(); } }]); } },
    { t: 'Por ahora no, gracias', f: function () { cerrarCharla(); } }];
  var CAF = { noche: ['Café de medianoche', 'Afuera empieza a llover', 'Oscuro, con un toque de cacao. Mira la ventana.'], dorado: ['Capuchino dorado', 'El sol entra más bajo', 'Leche tibia, panela y canela. Se siente como un domingo.'] };
  function cafes() { var L = Object.keys(CAF).map(function (k) { return { t: CAF[k][0], s: CAF[k][1], f: function () { M.tazas[k] = M.tazas[k] || Date.now(); pon(KC, M); clima(k); var n = Object.keys(M.tazas).length; hablar(CAF[k][2] + ' Llevas ' + n + ' de 2 tazas probadas.', [{ t: 'Ver cómo quedó el lugar', f: function () { cerrarCharla(); } }, { t: 'Pedir otra cosa', f: menu }]); } }; }); if (document.body.dataset.clima) L.push({ t: 'Déjalo como estaba', f: function () { clima(''); hablar('Listo. Atardecer otra vez.', MENU); } }); L.push({ t: 'Volver', f: menu }); hablar('Estos no los sirvo en cualquier parte. ¿Cuál?', L); }
  function clima(k) { document.body.dataset.clima = k; llover(k === 'noche'); }
  function respirar() {
    hablar('Mira la luz. Cuando sube, tomas aire. Cuando baja, lo sueltas.', [{ t: 'Empezar', f: function () {
      cerrarCharla('respirar'); document.body.classList.add('quieto'); var n = 0, s = $('soplo'), a = $('ayuda'); a.style.cssText = 'opacity:1!important;font-size:22px;padding:14px 28px';
      (function ciclo() { if (modo !== 'respirar') return; if (n++ >= 6) { finR(); hablarFin(); return; } a.textContent = 'Toma aire'; s.style.transition = 'opacity 4s ease-in-out'; s.style.opacity = 1; tR = setTimeout(function () { if (modo !== 'respirar') return; a.textContent = 'Suelta despacio'; s.style.transition = 'opacity 6s ease-in-out'; s.style.opacity = 0; tR = setTimeout(ciclo, 6000); }, 4000); })();
    } }, { t: 'Mejor otra cosa', f: menu }]);
  }
  var tR = 0; function finR() { clearTimeout(tR); document.body.classList.remove('quieto'); $('soplo').style.transition = 'opacity .8s'; $('soplo').style.opacity = 0; $('ayuda').style.cssText = ''; $('ayuda').classList.remove('ver'); modo = 'andar'; } function hablarFin() { abrirCharla(); hablar('Mejor, ¿no? Ese lo invita la casa.', MENU); }
  function recomendar() {
    var m = null; ls('autodidacta-indice-v1', []).forEach(function (d) { if (!d || !d.dossier) return; var s = ls(d.key, null), u = s && +new Date(s.updated || 0) || 0; if (u && (!m || u > m.u)) m = { u: u, d: d }; });
    if (!m) { hablar('Todavía no te conozco ninguna lectura. Cuando empieces un dossier, vuelve y me cuentas.', [{ t: 'Trato hecho', f: menu }]); return; }
    hablar('La última vez ibas en «' + (m.d.title || 'tu dossier').replace(/^Dossier [IVX\d]+\s*·\s*/, '') + '». Yo descansaría un rato y volvería a ese.', [{ t: 'Volver a leerlo', f: function () { try { modo = 'salir'; callaLugares(); llover(false); window.parent.location.hash = '#/dossier/' + encodeURIComponent(m.d.path); } catch (e) {} } }, { t: 'Mejor me quedo un rato', f: menu }]);
  }
  function plan() { hablar('Saliendo por la puerta de vidrio está el patio, con la rana y la hamaca. Por el arco, los juegos. Y subiendo la escalera, la mesa de cartas.', [{ t: 'Llévame al patio', f: function () { cerrarCharla(); irA('rana'); } }, { t: 'A los juegos', f: function () { cerrarCharla(); irA('sofa'); } }, { t: 'Al altillo', f: function () { cerrarCharla(); irA('cartas'); } }, { t: 'Aquí estoy bien', f: menu }]); }
  var HIS = ['Dicen que el café lo descubrió un pastor de Etiopía, Kaldi, porque sus cabras no paraban de saltar. Es leyenda, pero las cabras me caen bien.', 'Tratar de recordar algo sin mirar enseña más que volver a leerlo. Por eso mis cartas no traen la respuesta por delante.', 'Aquí pides un tinto y te traigo café. En España te traen vino. No digo cuál es mejor.', 'El gato llegó un martes de lluvia y nunca pagó la cuenta. Ahora técnicamente es el dueño.'];
  function contar() { var i = M.his || 0; M.his = (i + 1) % HIS.length; pon(KC, M); hablar(HIS[i], [{ t: 'Cuéntame otra', f: contar }, { t: 'Volver', f: menu }], i === 3 ? 'sorpresa' : ''); }

/*__DETALLES__*/
  // ---- Los demás rincones ----
  function quedarse(a) { asiento = ASI[a || 'ventana']; modo = 'quieto'; deriva = 0; document.body.classList.add('quieto'); $('pis').classList.remove('ver'); cerca = null; }
  function libros() {
    var L = []; ls('autodidacta-indice-v1', []).forEach(function (d) { if (d && d.dossier) { var s = ls(d.key, null); L.push({ d: d, u: s && +new Date(s.updated || 0) || 0 }); } }); L.sort(function (a, b) { return b.u - a.u; });
    hoja('<h2>Tus dossiers</h2>' + (L.length ? '<p>Los últimos que has leído van primero.</p>' + L.slice(0, 7).map(function (o) { var b = document.createElement('b'); b.textContent = (o.d.title || 'Dossier').replace(/^Dossier [IVX\d]+\s*·\s*/, ''); return '<button class="pst" data-l="' + encodeURIComponent(o.d.path) + '"><i></i><span>' + b.outerHTML + '</span></button>'; }).join('') : '<p>Todavía no tienes dossiers propios. Cuando armes el primero, aparecerá en este estante.</p>'));
  }
  function usar(id) {
    hojaK = id;
    if (id === 'barra') abrirCharla(); if (id === 'puerta') salir(); if (id === 'sillon') quedarse('ventana'); if (id === 'sillon2') quedarse('entrada'); if (id === 'libros') libros(); if (id === 'balcon' || id === 'banca' || id === 'hamaca') quedarse(id); if (id === 'cartas') jugarCartas(); if (id === 'rana') jugarRana(); if (id === 'arc1' || id === 'arc2') jugarArc(id); if (id === 'sofa') jugarArc('tv'); if (id === 'fuente') tirarMoneda(); if (id === 'estante') verEstante();
    if (id === 'gato') { ronroneo(); P.th = -Math.PI / 2; burbuja('Prrr…'); }
    if (id === 'piano') { var E = [262, 294, 330, 392, 440, 523, 587, 659], k = Math.floor(Math.random() * 4); [0, 2, 4, 3, 1].forEach(function (d, i) { var f = E[(k + d) % 8]; nota(f, 1.5, .06, 'triangle', i * .24); nota(f * 2, .7, .014, 'sine', i * .24); }); P.th = Math.PI; }
    if (id === 'discos') hoja('<h2>Tocadiscos</h2><p>Escoge qué suena en la cafetería.</p>' + [['cafe', 'Café lleno de vida', 'Guitarra bossa'], ['ciudad', 'Ciudad despierta', 'Jazz alegre'], ['lluvia', 'Lluvia de tarde', 'Kalimba y calma'], ['lampara', 'Lámpara de escritorio', 'Kalimba suave'], ['lofi', 'Lofi original', 'El de siempre']].map(function (p) { return '<button class="pst' + (MM().on && (M.pista || 'cafe') === p[0] ? ' on' : '') + '" data-p="' + p[0] + '"><i></i><span><b>' + p[1] + '</b><small>' + p[2] + '</small></span></button>'; }).join(''));
    if (id === 'llaveros') { var o = Object.keys(ls('autodidacta-llaveros-v1', {}).own || {}); hoja('<h2>Tus llaveros</h2>' + (o.length ? '<p>Los que te has ganado leyendo.</p><div class="lls">' + o.map(function (i) { return '<img src="llaveros/' + encodeURIComponent(i) + '.webp" alt="" loading="lazy">'; }).join('') + '</div>' : '<p>Esta pared es para lo que te ganes leyendo. Los que ves colgados son de muestra.</p>')); }
  }
  // botón de salida de los juegos, marcador de arriba y aviso grande
  function boton(t, f) { var b = $('bSal'); b.classList.toggle('ver', !!t); if (t) { b.textContent = t; b.onclick = function () { this.blur(); f(); }; } }
  function marcador(h) { var m = $('marc'); m.innerHTML = h; m.classList.toggle('ver', !!h); }
  var tAv = 0; function avisoJ(t, ms, grande) { var a = $('avisoJ'); clearTimeout(tAv); if (t) a.textContent = t; a.classList.toggle('gr', !!grande); a.classList.toggle('ver', !!t); if (t) tAv = setTimeout(function () { a.classList.remove('ver'); }, ms || 2000); }
  function irA(id) { var o = LUG.filter(function (q) { return q.id === id; })[0], c = o && camino(o.x, o.y, o.n); if (c) marcha(c); else burbuja('Todavía se está abriendo. Un segundo.'); }
  function marcha(c) { var d = 0, a = [P.x, P.y]; c.forEach(function (q) { d += Math.hypot(q[0] - a[0], q[1] - a[1]); a = q; }); meta = { c: c, t: performance.now(), largo: d > 4.5 }; }
  // calidad de la imagen: tres niveles; se recuerda
  var CALT = [['alta', 'Alta', 'Más nítida, con todos los detalles'], ['media', 'Media', 'Un poco menos nítida, más suave de mover'], ['ligera', 'Ligera', 'Para equipos sencillos o para ahorrar batería']];
  function verCalidad() { if (modo !== 'andar') return; hojaK = 'calidad'; hoja('<h2>Calidad de la imagen</h2><p>Escoge según cómo se mueva en tu equipo.</p>' + CALT.map(function (p) { return '<button class="pst' + (cal === p[0] ? ' on' : '') + '" data-c="' + p[0] + '"><i></i><span><b>' + p[1] + '</b><small>' + p[2] + '</small></span></button>'; }).join('')); }
  function ponCalidad(c) { cal = c; M.cal = c; pon(KC, M); nit = Math.min(devicePixelRatio || 1, CALI[c].nit); cu = cuT = 0; E3.setPixelRatio(nit); altura(); polvo.visible = CALI[c].pol > 0; polvo.geometry.setDrawRange(0, Math.round(130 * CALI[c].pol)); lluviaM.geometry.setDrawRange(0, Math.round(1800 * (CALI[c].pol || .35))); Object.keys(ZN).forEach(function (k) { if (ZN[k].listo && ZN[k].luz !== CALI[c].luz) mapas(k); }); }
  $('bCal').onclick = function () { this.blur(); verCalidad(); };
  var tB = 0; function burbuja(t) { var a = $('ayuda'); a.textContent = t; a.classList.add('ver'); clearTimeout(tB); tB = setTimeout(function () { a.classList.remove('ver'); }, 2600); }
  function hoja(h) { modo = 'hoja'; $('hojC').innerHTML = h + '<button class="cie">Cerrar</button>'; $('hoj').classList.add('ver'); $('pis').classList.remove('ver'); cerca = null; $('hojC').querySelector('.cie').focus(); }
  function cierraHoja() { $('hoj').classList.remove('ver'); modo = 'andar'; hojaK = ''; }
  $('hoj').addEventListener('click', function (e) { var b = e.target.closest('.pst'); if (b && b.dataset.c) { ponCalidad(b.dataset.c); document.querySelectorAll('.pst').forEach(function (x) { x.classList.toggle('on', x === b); }); return; } if (b && b.dataset.l) { modo = 'salir'; callaLugares(); llover(false); try { window.parent.location.hash = '#/dossier/' + b.dataset.l; } catch (x) {} return; } if (b) { ruido(.5, .05, 2600, 0, 1); pista(b.dataset.p); document.querySelectorAll('.pst').forEach(function (x) { x.classList.toggle('on', x === b); }); return; } if (e.target === $('hoj') || e.target.closest('.cie')) cierraHoja(); });
  $('pis').onclick = function () { if (cerca) usar(cerca.id); this.blur(); };

/*__CARTAS__*//*__RANA__*//*__MAQUINAS__*/
  // ---- Teclado y mouse ----
  var TK = { w: 'w', a: 'a', s: 's', d: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
  function suelta() { if (modo === 'quieto') { modo = 'andar'; document.body.classList.remove('quieto'); return true; } if (modo === 'respirar') { finR(); return true; } }
  addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key.length === 1 ? e.key.toLowerCase() : e.key, d = TK[k];
    if (suelta()) { e.preventDefault(); return; }
    if (modo === 'calle') { if (k === 'e' || k === 'Enter' || d === 'w') { e.preventDefault(); entrar(); } return; }
    if (modo === 'hoja') { if (k === 'Escape') cierraHoja(); return; }
    if (modo === 'arcade' || modo === 'consola') { if (k === 'Escape') { salirArc(); return; } var ju = MQ.j; if (k === ' ' || k === 'Enter' || k === 'e' || d) e.preventDefault(); if (ju.tecla) { if (d === 'a' || d === 'd') ju.tecla(d === 'a' ? -1 : 1); else if (!e.repeat && (k === ' ' || k === 'Enter' || k === 'e')) ju.toca(true); } else if (!e.repeat && (k === ' ' || k === 'Enter' || k === 'e' || d === 'w')) ju.toca(true, 0, k === 'ArrowUp'); return; }
    if (modo === 'rana') { if (k === 'Escape') { salirRana(); return; } if (opA.length) { if (d === 'w' || d === 's') { e.preventDefault(); sel = (sel + 1) % opA.length; marca(); } else if (k === 'Enter' || k === 'e' || k === ' ') { e.preventDefault(); if (!e.repeat) elegir(sel); } else if (/^[1-9]$/.test(k)) elegir(+k - 1); return; } if (d === 'a' || d === 'd') { e.preventDefault(); RA.ap = d === 'a' ? 1 : -1; if (RA.tiro) RA.tiro.x += (d === 'a' ? 1 : -1) * innerWidth * .012; } else if (k === ' ') { e.preventDefault(); if (!e.repeat && !RA.tiro) RA.tiro = { x: (RA.mx || 0) * Math.min(innerWidth, 620) / 1.6, y: 0, te: .001 }; } return; }
    if (modo === 'cartas' && k === 'Escape') { salirCartas(); return; }
    if (modo === 'cartas' && CA.fase === 'escoge') { if (/^[1-3]$/.test(k)) voltea(CA.L[+k - 1]); else if (k === 'e' || k === 'Enter') { e.preventDefault(); if (!e.repeat) voltea(CA.L.filter(function (q) { return !q.fin; })[0]); } return; }
    if (modo === 'charla' || modo === 'cartas') {
      if (escribiendo && (k === 'Enter' || k === ' ' || k === 'e')) { e.preventDefault(); escribiendo(); return; } if (k === 'Escape' && modo === 'charla') { cerrarCharla(); return; } if (!opA.length) return;
      if (d === 'w' || d === 's') { e.preventDefault(); sel = (sel + (d === 's' ? 1 : opA.length - 1)) % opA.length; marca(); } else if (k === 'Enter' || k === 'e' || k === ' ') { e.preventDefault(); elegir(sel); } else if (/^[1-9]$/.test(k)) elegir(+k - 1); return;
    }
    if (d) { tec[d] = 1; e.preventDefault(); } else if (k === 'Shift') tec.corre = 1; else if ((k === 'e' || k === 'Enter') && cerca && !e.repeat && !(k === 'Enter' && document.activeElement && document.activeElement.tagName === 'BUTTON' && document.activeElement.id !== 'pis')) { e.preventDefault(); usar(cerca.id); }
  });
  addEventListener('keyup', function (e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key, d = TK[k]; if (d) tec[d] = 0; if (k === 'Shift') tec.corre = 0; if (MQ) { if (MQ.j.tecla) { if (d === 'a' || d === 'd') MQ.j.tecla(0); } else if (k === ' ' || k === 'Enter' || k === 'e' || d === 'w') MQ.j.toca(false, 0, k === 'ArrowUp'); } if (modo === 'rana') { if (d) RA.ap = 0; if (k === ' ' && RA.tiro && RA.tiro.te) lanza(); } }); addEventListener('blur', function () { tec = {}; });
  // arrastrar gira la cámara; un toque en el piso camina hasta allá; la rueda acerca y aleja
  var ar = null, ray = new T.Raycaster(); cam.sy = 0; cam.sp = 0;
  function apunta(e) { ray.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, camara); }
  var dedos = {};
  lienzo.addEventListener('pointerdown', function (e) { if (e.button > 2) return; if (MQ) { dedos[e.pointerId] = e.clientX / innerWidth; try { lienzo.setPointerCapture(e.pointerId); } catch (x) {} var uu = e.clientX / innerWidth, dos = false; if (MQ.k === 'tv' && Object.keys(dedos).length > 1) dos = true; MQ.j.x(uPan(uu)); MQ.j.toca(true, uu, dos); return; } if (modo === 'rana') { if (!RA.tiro && !opA.length) RA.tiro = { x: 0, y: 0, ox: e.clientX, oy: e.clientY }; try { lienzo.setPointerCapture(e.pointerId); } catch (x) {} return; } if (modo === 'cartas') { toqueCartas(e); return; } ar = { x: e.clientX, y: e.clientY, m: 0, b: e.button }; try { lienzo.setPointerCapture(e.pointerId); } catch (x) {} });
  lienzo.addEventListener('pointermove', function (e) { if (MQ) { if (e.pointerType === 'mouse' || dedos[e.pointerId] != null) MQ.j.x(uPan(e.clientX / innerWidth)); return; } if (modo === 'rana') { if (RA.tiro && !RA.tiro.te) { RA.tiro.x = e.clientX - RA.tiro.ox; RA.tiro.y = Math.max(0, e.clientY - RA.tiro.oy); } return; } if (!ar) return; var dx = e.clientX - ar.x, dy = e.clientY - ar.y; ar.x = e.clientX; ar.y = e.clientY; ar.m += Math.abs(dx) + Math.abs(dy); if (ar.m < 5) return; document.body.classList.add('gira'); if (modo === 'andar') { cam.yaw += dx * .0052; cam.pit = Math.max(-.5, Math.min(1.05, cam.pit + dy * .0042)); cam.toco = performance.now(); if (!giro) { giro = 1; $('ayuda').classList.remove('ver'); } } else if (modo === 'quieto') { cam.sy = Math.max(-1.5, Math.min(1.5, cam.sy + dx * .003)); cam.sp = Math.max(-.6, Math.min(.5, cam.sp - dy * .0025)); } }); var giro = 0;
  function uPan(u) { return Math.max(0, Math.min(1, .5 + (u - .5) * Math.max(1.25, innerWidth / innerHeight * .95))); } // del ancho de la ventana al de la pantalla del arcade
  function sueltaP(e) {
    if (MQ) { var du = dedos[e.pointerId]; delete dedos[e.pointerId]; if (du != null) { var otro = Object.keys(dedos).length, es = MQ.j.est(); if (MQ.k === 'tv' && es && es.p2) MQ.j.toca(false, du, du > .5); else if (!otro) MQ.j.toca(false, 0); } return; }
    if (modo === 'rana') { if (RA.tiro && !RA.tiro.te) { if (e.type === 'pointercancel') RA.tiro = null; else lanza(); } return; }
    if (!ar) return; var q = ar; ar = null; if (modo === 'calle') { document.body.classList.remove('gira'); entrar(); return; } document.body.classList.remove('gira'); if (q.m >= 5 || e.type === 'pointercancel' || q.b) return; if (suelta() || modo !== 'andar') return; apunta(e);
    var mejor = null, md = 62; LUG.forEach(function (o) { if (!hay(o.z)) return; v3a.fromArray(o.a); v3b.copy(v3a); v3a.project(camara); if (v3a.z >= 1) return; var d = Math.hypot((v3a.x * .5 + .5) * innerWidth - e.clientX, (.5 - v3a.y * .5) * innerHeight - e.clientY); if (d < md && despejado(camara.position, v3b)) { md = d; mejor = o; } });
    var p = mejor ? [mejor.x, mejor.y, mejor.n] : pisoEn(ray.ray); if (!p) return; var c = camino(p[0], p[1], p[2]); if (c) { marcha(c); $('ayuda').classList.remove('ver'); }
  }
  lienzo.addEventListener('pointerup', sueltaP); lienzo.addEventListener('pointercancel', sueltaP); lienzo.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  lienzo.addEventListener('wheel', function (e) { e.preventDefault(); if (modo === 'andar') cam.dis = Math.max(.3, Math.min(4.2, cam.dis * Math.exp(e.deltaY * .0011))); }, { passive: false });
  addEventListener('resize', function () { if (E3) altura(); });

  addEventListener('pagehide', function () { callaLugares(); llover(false); });
  window.__cafe = { P: P, cam: cam, ZN: ZN, RA: RA, CA: CA, PAN: PAN, LUG: LUG, camino: camino, irA: irA, pasa: pasa, lanza: lanza, voltea: voltea, clima: clima, SO: function () { return SO && SOV; }, calidad: ponCalidad, ir: function (x, y, n) { P.x = x; P.y = y; P.n = n || 0; P.z = altoDe(P.n, x); P.zona = zonaDe(x, y, P.n, P.z); ponZona(); }, usar: usar, modo: function () { return modo; }, libre: libre, e3: function () { return E3; } };
  pintaMus();
})();
