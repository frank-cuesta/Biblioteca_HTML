// La última etapa de la voz (dibujar la onda), escrita a la medida para la tarjeta gráfica.
// Es la misma cuenta del modelo (Kitten TTS 2 Mini), pero con los pasos pequeños fusionados: en un portátil con gráfica integrada
// la librería tardaba más de lo que dura el audio. Los pesos salen del archivo original; «onda.json» dice dónde está cada uno.
const PAD = 32, LK1 = .1, LK2 = .01, EPS = 1e-5, FILAS = 128;

const COMUN = `struct U{T:u32,C4:u32,I4:u32,K:u32,D:u32,P:u32,S:u32,N:u32,a:f32,b:f32,X:u32,Y:u32}; @group(0) @binding(0) var<uniform> u:U;`;
const SH = {
  // suma y suma de cuadrados por canal, de a FILAS filas
  suma: COMUN + `@group(0) @binding(1) var<storage,read> x:array<vec4f>; @group(0) @binding(2) var<storage,read_write> s:array<vec4f>;
@compute @workgroup_size(32) fn main(@builtin(global_invocation_id) g:vec3u){ if(g.x>=u.C4){return;} var a=vec4f(0);var q=vec4f(0);let t1=min(u.T,(g.y+1)*${FILAS}u);for(var t=g.y*${FILAS}u;t<t1;t++){let v=x[t*u.C4+g.x];a+=v;q+=v*v;} let i=(g.y*u.C4+g.x)*2;s[i]=a;s[i+1]=q; }`,
  // de ahí, la escala y el desplazamiento de cada canal, con el estilo de la voz
  escala: COMUN + `@group(0) @binding(1) var<storage,read> s:array<vec4f>; @group(0) @binding(2) var<storage,read> e:array<vec4f>; @group(0) @binding(3) var<storage,read_write> r:array<vec4f>;
@compute @workgroup_size(32) fn main(@builtin(global_invocation_id) g:vec3u){ if(g.x>=u.C4){return;} var a=vec4f(0);var q=vec4f(0);for(var i=0u;i<u.N;i++){let j=(i*u.C4+g.x)*2;a+=s[j];q+=s[j+1];} let m=a/f32(u.T);let v=max(q/f32(u.T)-m*m,vec4f(0));let k=(1.0+e[u.X+g.x])/sqrt(v+${EPS});r[g.x*2]=k;r[g.x*2+1]=e[u.X+u.C4+g.x]-m*k; }`,
  // normaliza y activa (x + sen²(αx)/α)
  activa: COMUN + `@group(0) @binding(1) var<storage,read> x:array<vec4f>; @group(0) @binding(2) var<storage,read> r:array<vec4f>; @group(0) @binding(3) var<storage,read> e:array<vec4f>; @group(0) @binding(4) var<storage,read_write> h:array<vec4f>;
@compute @workgroup_size(32,2) fn main(@builtin(global_invocation_id) g:vec3u){ if(g.x>=u.C4||g.y>=u.T){return;} let v=x[g.y*u.C4+g.x]*r[g.x*2]+r[g.x*2+1];let a=e[u.X+2*u.C4+g.x];let s=sin(a*v);h[(g.y+${PAD}u)*u.C4+g.x]=v+s*s/a; }`,
  // convolución: cada proceso calcula 2 instantes × 16 canales, y todo el grupo lee los mismos pesos (es lo que mejor aprovecha una gráfica integrada)
  conv: COMUN + `@group(0) @binding(1) var<storage,read> h:array<vec4f>; @group(0) @binding(2) var<storage,read> w:array<vec4f>; @group(0) @binding(3) var<storage,read> c:array<vec4f>; @group(0) @binding(4) var<storage,read_write> y:array<vec4f>; @group(0) @binding(5) var<storage,read> x:array<vec4f>;
@compute @workgroup_size(1,64) fn main(@builtin(global_invocation_id) g:vec3u){ let o=g.x*4u;let t=g.y*2u;let n=u.C4;if(o>=n||t>=u.T){return;}
${[0, 1, 2, 3].map(a => `var a${a}=c[o+${a}u];var b${a}=a${a};`).join('')}var p=g.x*u.K*n*16u;var i=(t+${PAD}u-u.P)*n;
for(var k=0u;k<u.K;k++){ for(var j=0u;j<n;j++){ let v=h[i+j];let z=h[i+n+j];
${Array.from({ length: 16 }, (_, q) => `let w${q}=w[p+${q}u];`).join('')}
${[0, 1, 2, 3].map(a => ['a', 'b'].map(l => `${l}${a}=` + [0, 1, 2, 3].reduce((e, q) => `fma(w${a * 4 + q},vec4f(${l === 'a' ? 'v' : 'z'}[${q}]),${e})`, l + a) + ';').join('')).join('')}
p+=16u; } i+=u.D*n; }
let q=t*n+o;${[0, 1, 2, 3].map(a => `y[q+${a}u]=a${a}+u.a*x[q+${a}u];`).join('')}if(t+1u<u.T){${[0, 1, 2, 3].map(a => `y[q+n+${a}u]=b${a}+u.a*x[q+n+${a}u];`).join('')}} }`,
  // convolución de entrada o salida (canales distintos, con salto)
  convg: COMUN + `@group(0) @binding(1) var<storage,read> h:array<vec4f>; @group(0) @binding(2) var<storage,read> w:array<mat4x4f>; @group(0) @binding(3) var<storage,read> c:array<vec4f>; @group(0) @binding(4) var<storage,read_write> y:array<vec4f>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) g:vec3u){ if(g.x>=u.C4||g.y>=u.T){return;} var a=c[g.x];for(var k=0u;k<u.K;k++){let t=i32(g.y*u.S+k)-i32(u.P);if(t<0||t>=i32(u.N)){continue;}for(var j=0u;j<u.I4;j++){a+=w[(g.x*u.K+k)*u.I4+j]*h[u32(t)*u.I4+j];}} y[g.y*u.C4+g.x]=a; }`,
  // sube la resolución y suma la parte de ruido
  sube: COMUN + `@group(0) @binding(1) var<storage,read> h:array<vec4f>; @group(0) @binding(2) var<storage,read> w:array<mat4x4f>; @group(0) @binding(3) var<storage,read> c:array<vec4f>; @group(0) @binding(4) var<storage,read_write> y:array<vec4f>; @group(0) @binding(5) var<storage,read> x:array<vec4f>;
@compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) g:vec3u){ if(g.x>=u.C4||g.y>=u.T){return;} let z=g.y*u.C4+g.x;var a=c[g.x]+x[z];let q=u.P+select(g.y,select(g.y-1u,1u,g.y==0u),u.Y>0u);let t1=q/u.S;for(var d=0u;d<2u;d++){if(t1<d){break;}let t=t1-d;let k=q-t*u.S;if(k>=u.K||t>=u.N){continue;}for(var j=0u;j<u.I4;j++){a+=w[(g.x*u.K+k)*u.I4+j]*h[t*u.I4+j];}} y[z]=a; }`,
  // promedio de los tres bloques, con su activación
  media: COMUN + `@group(0) @binding(1) var<storage,read> x:array<vec4f>; @group(0) @binding(2) var<storage,read_write> y:array<vec4f>;
@compute @workgroup_size(32,2) fn main(@builtin(global_invocation_id) g:vec3u){ if(g.x>=u.C4||g.y>=u.T){return;} let z=g.y*u.C4+g.x;var v=x[z];if(u.X>0){v+=y[z];}if(u.X==2){v=v/3.0;v=select(v*u.a,v,v>=vec4f(0));}y[z]=v; }`
};

export async function crearOnda(modelo, tabla) {
  const ad = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); if (!ad) throw new Error('sin tarjeta gráfica');
  const L = ad.limits, dev = await ad.requestDevice({ requiredLimits: { maxStorageBufferBindingSize: Math.min(L.maxStorageBufferBindingSize, 1 << 30), maxBufferSize: Math.min(L.maxBufferSize, 1 << 30) } });
  let caida = ''; dev.lost.then(i => { caida = i.message || 'se perdió la tarjeta gráfica'; });
  const f32 = p => new Float32Array(modelo.slice(p[0], p[0] + p[1]).buffer), STO = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC;
  function peso(n) { const m = tabla[n]; if (m.f) return f32(m.f); const q = new Int8Array(modelo.buffer, modelo.byteOffset + m.q[0], m.q[1]), s = f32(m.s), o = new Float32Array(q.length), [A, B] = m.d, K = m.d[2] || 1; let i = 0; for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) { const e = s[m.n === 1 ? 0 : m.ax ? b : a]; for (let k = 0; k < K; k++, i++) o[i] = q[i] * e; } return o; }
  const c4 = n => Math.ceil(n / 4);
  function sube(a, rel) { const n = Math.max(16, rel || 0, Math.ceil(a.byteLength / 16) * 16), b = dev.createBuffer({ size: n, usage: STO }); dev.queue.writeBuffer(b, 0, a); return b; }
  // pesos ordenados como los lee la tarjeta: [salida/4][k][entrada/4] de matrices 4×4 (columna = entrada)
  function matriz(n, tr) { const m = tabla[n], w = peso(n), O = tr ? m.d[1] : m.d[0], I = tr ? m.d[0] : m.d[1], K = m.d[2], O4 = c4(O), I4 = c4(I), r = new Float32Array(O4 * K * I4 * 16); for (let o = 0; o < O; o++) for (let i = 0; i < I; i++) { const f = tr ? (i * O + o) * K : (o * I + i) * K, b = ((o >> 2) * K); for (let k = 0; k < K; k++) r[((b + k) * I4 + (i >> 2)) * 16 + (i & 3) * 4 + (o & 3)] = w[f + k]; } return { w: sube(r), c: sube(f32(m.b), O4 * 16), K, O4, I4 }; }
  // los de los bloques van de a 16 canales de salida: [salida/16][k][entrada/4][16 vectores]
  function franjas(n) { const m = tabla[n], w = peso(n), [O, I, K] = m.d, I4 = I / 4, r = new Float32Array(O * I * K); for (let o = 0; o < O; o++) for (let i = 0; i < I; i++) { const f = (o * I + i) * K, g = (o >> 4) * K; for (let k = 0; k < K; k++) r[(((g + k) * I4 + (i >> 2)) * 16 + ((o & 15) >> 2) * 4 + (i & 3)) * 4 + (o & 3)] = w[f + k]; } return { w: sube(r), c: sube(f32(m.b), O * 4), K, O4: O / 4, I4 }; }
  const M = {}; for (const n in tabla) if (/convs|conv_post|ups/.test(n)) M[n] = /convs[12]/.test(n) ? franjas(n) : matriz(n, /ups/.test(n));
  const FC = {}, AL = {}; for (const n in tabla) { if (/adain/.test(n)) FC[n] = { w: peso(n), b: f32(tabla[n].b), d: tabla[n].d }; if (/alpha/.test(n)) AL[n] = peso(n); }
  const INV = peso('stft.w_inv'), ENV = peso('stft.w_env');
  const PI = {}; for (const k in SH) PI[k] = dev.createComputePipeline({ layout: 'auto', compute: { module: dev.createShaderModule({ code: SH[k] }), entryPoint: 'main' } });

  // memoria de trabajo: se reutiliza y crece si hace falta
  const mem = {}; function buf(k, n) { n = Math.ceil(n / 65536) * 65536; if (!mem[k] || mem[k].size < n) { if (mem[k]) mem[k].destroy(); mem[k] = dev.createBuffer({ size: n, usage: STO }); } return mem[k]; }
  const ORD = ['noise_res.0', 'resblocks.0', 'resblocks.1', 'resblocks.2', 'noise_res.1', 'resblocks.3', 'resblocks.4', 'resblocks.5'], DIL = [1, 3, 5];

  return async function (x0, T0, har, T2, estilo) { // x0: [512,T0], har: [22,T2]
    if (caida) throw new Error(caida);
    const T1 = T0 * 10; if (T2 !== T1 * 6 + 1) throw new Error('tamaños ' + T0 + ' ' + T2);
    // estilo de cada bloque (escala, desplazamiento, α), todo junto en un solo espacio
    const off = {}, E = []; for (const r of ORD) for (let j = 0; j < 3; j++) for (let q = 1; q < 3; q++) { const f = FC[`${r}.adain${q}.${j}.fc`], C = f.d[0] / 2; off[`${r}.${j}.${q}`] = E.length / 4; for (let o = 0; o < 2 * C; o++) { let s = f.b[o]; for (let i = 0; i < 128; i++) s += f.w[o * 128 + i] * estilo[i]; E.push(s); } for (const a of AL[`${r}.alpha${q}.${j}`]) E.push(a); }
    const eb = buf('e', E.length * 4); dev.queue.writeBuffer(eb, 0, new Float32Array(E));
    const filas = (a, C, T, C4) => { const r = new Float32Array(T * C4 * 4); for (let c = 0; c < C; c++) for (let t = 0; t < T; t++) r[t * C4 * 4 + c] = a[c * T + t]; return r; };
    const bx0 = buf('x0', T0 * 512 * 4), bh = buf('har', T2 * 24 * 4); dev.queue.writeBuffer(bx0, 0, filas(x0, 512, T0, 128)); dev.queue.writeBuffer(bh, 0, filas(har, 22, T2, 6));
    const us = []; let enc = dev.createCommandEncoder(), pas = null, cta = 0;
    const cierra = () => { if (pas) { pas.end(); pas = null; } dev.queue.submit([enc.finish()]); enc = dev.createCommandEncoder(); cta = 0; };
    function da(k, o, B, X, Y, peso) {
      const a = new ArrayBuffer(48), i = new Uint32Array(a), f = new Float32Array(a); 'T,C4,I4,K,D,P,S,N'.split(',').forEach((n, j) => { i[j] = o[n] || 0; }); f[8] = o.a || 0; f[9] = o.b || 0; i[10] = o.X || 0; i[11] = o.Y || 0;
      const ub = dev.createBuffer({ size: 48, usage: GPUBufferUsage.UNIFORM, mappedAtCreation: true }); new Uint8Array(ub.getMappedRange()).set(new Uint8Array(a)); ub.unmap(); us.push(ub);
      if (!pas) pas = enc.beginComputePass(); pas.setPipeline(PI[k]); pas.setBindGroup(0, dev.createBindGroup({ layout: PI[k].getBindGroupLayout(0), entries: [ub, ...B].map((b, j) => ({ binding: j, resource: { buffer: b } })) })); pas.dispatchWorkgroups(X, Y || 1);
      if ((cta += (peso || 1e8)) > 3e9) cierra(); // envíos cortos: la pantalla no se traba y el sistema no corta la tarjeta
    }
    function bloque(r, x, T, C, e) { // tres pasadas de: normalizar, activar, convolución; devuelve dónde quedó
      const C4 = C / 4, tam = T * C * 4, N = Math.ceil(T / FILAS), h = buf('h' + e, (T + 2 * PAD) * C * 4), s = buf('s' + e, N * C4 * 32), rr = buf('r' + e, C4 * 32), A = buf('a' + e, tam), B = buf('b' + e, tam), Z = buf('t' + e, tam);
      const una = (ent, j, q, sal, res) => { const X = off[`${r}.${j}.${q}`], m = M[`${r}.convs${q}.${j}`], D = q === 1 ? DIL[j] : 1;
        da('suma', { T, C4 }, [ent, s], Math.ceil(C4 / 32), N); da('escala', { T, C4, N, X }, [s, eb, rr], Math.ceil(C4 / 32)); da('activa', { T, C4, X }, [ent, rr, eb, h], Math.ceil(C4 / 32), Math.ceil(T / 2));
        da('conv', { T, C4, K: m.K, D, P: D * (m.K - 1) / 2, a: res ? 1 : 0 }, [h, m.w, m.c, sal, res || ent], C4 / 4, Math.ceil(T / 128), T * C * C * m.K); };
      let act = x; for (let j = 0; j < 3; j++) { const sal = act === A ? B : A; una(act, j, 1, Z, null); una(Z, j, 2, sal, act); act = sal; } return act;
    }
    function etapa(e, ent, Ti, T, C, nc, res, alfa) {
      const C4 = C / 4, n0 = buf('n' + e, T * C * 4), m = M['noise_convs.' + e], up = M['ups.' + e], h = buf('h' + e, (T + 2 * PAD) * C * 4);
      if (pas) { pas.end(); pas = null; } enc.clearBuffer(h, 0, PAD * C * 4); enc.clearBuffer(h, (T + PAD) * C * 4, PAD * C * 4);
      da('convg', { T, C4, I4: 6, K: m.K, P: nc[0], S: nc[1], N: T2 }, [bh, m.w, m.c, n0], Math.ceil(C4 / 8), Math.ceil(T / 8));
      const rui = bloque('noise_res.' + e, n0, T, C, e), x = buf('x' + (e + 1), T * C * 4);
      da('sube', { T, C4, I4: up.I4, K: up.K, P: nc[2], S: nc[3], N: Ti, Y: e }, [ent, up.w, up.c, x, rui], Math.ceil(C4 / 8), Math.ceil(T / 8));
      const sal = buf('m' + e, T * C * 4); res.forEach((r, i) => da('media', { T, C4, X: i, a: alfa }, [bloque(r, x, T, C, e), sal], Math.ceil(C4 / 32), Math.ceil(T / 2))); return sal;
    }
    const y1 = etapa(0, bx0, T0, T1, 256, [3, 6, 5, 10], ORD.slice(1, 4), LK1), y2 = etapa(1, y1, T1, T2, 128, [0, 1, 3, 6], ORD.slice(5), LK2), po = M.conv_post, fin = buf('fin', T2 * 96);
    da('convg', { T: T2, C4: 6, I4: 32, K: 7, P: 3, S: 1, N: T2 }, [y2, po.w, po.c, fin], 1, Math.ceil(T2 / 8));
    const lee = dev.createBuffer({ size: T2 * 96, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }); pas.end(); pas = null; enc.copyBufferToBuffer(fin, 0, lee, 0, T2 * 96); cierra();
    await lee.mapAsync(GPUMapMode.READ); const z = new Float32Array(lee.getMappedRange()), F = 11, W = 20, H = 5, y = new Float32Array((T2 - 1) * H + W), en = new Float32Array(y.length);
    for (let t = 0; t < T2; t++) { for (let f = 0; f < F; f++) { const v = z[t * 24 + f], mg = v > 20 ? v : Math.log1p(Math.exp(v)), fa = Math.sin(z[t * 24 + F + f]), re = mg * Math.cos(fa), im = mg * Math.sin(fa); for (let n = 0; n < W; n++) y[t * H + n] += re * INV[f * W + n] + im * INV[(F + f) * W + n]; } for (let n = 0; n < W; n++) en[t * H + n] += ENV[n]; }
    lee.unmap(); lee.destroy(); us.forEach(b => b.destroy());
    const o = new Float32Array(y.length - 20); for (let n = 0; n < o.length; n++) o[n] = y[n + 10] / en[n + 10]; return o;
  };
}
