/* ===== Colección de llaveros: caja de regalo, carta, vitrina y modo administrador =====
   Vive en la biblioteca y sigue disponible dentro de cada dossier (la ventana se conserva al abrirlo). */
(function () {
  var K = 'autodidacta-llaveros-v1';
  var DATA = COL_DATOS, BY = {}; DATA.forEach(function (d) { BY[d.id] = d; });
  var ESTADO = COL_ESTADO || {};
  var BASE = (function () { try { return location.href.split('?')[0].split('#')[0].replace(/[^\/]*$/, ''); } catch (e) { return ''; } })();
  var RAR = {
    c: { n: 'Común', col: '#a7b0bb', cl: '#dfe4ea', metal: 'Plata', d: 1 },
    r: { n: 'Raro', col: '#c07a44', cl: '#f6cfae', metal: 'Bronce', d: 2 },
    e: { n: 'Épico', col: '#9a6ad6', cl: '#dccbf5', metal: 'Negro pistola', d: 3 },
    l: { n: 'Legendario', col: '#e5b94a', cl: '#fff0b8', metal: 'Oro', d: 4 }
  };
  var ORDEN = { l: 0, e: 1, r: 2, c: 3 };
  function img(id) { return BASE + 'llaveros/' + id + '.webp'; }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { var s; try { s = JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) { s = {}; } s.own = s.own || {}; s.cajas = s.cajas || {}; s.comp = s.comp || {}; s.leg = s.leg || {}; return s; }
  function save(s) { try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {} }
  function fecha(ts) { return new Date(ts).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }); }
  var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  // ---------- estilos (se inyectan en la biblioteca o en el dossier) ----------
  var CSS = `
.cl-ov{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;font-family:Inter,'Source Sans 3',system-ui,sans-serif;color:#efe6d6;animation:clIn .3s ease}
.cl-ov[hidden]{display:none}
@keyframes clIn{from{opacity:0}to{opacity:1}}
.cl-fondo{position:absolute;inset:0;background:rgba(12,10,8,.78);backdrop-filter:blur(6px)}
.cl-x{position:absolute;top:18px;right:20px;z-index:3;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#efe6d6;font-size:22px;cursor:pointer}
.cl-x:hover{background:rgba(255,255,255,.14)}
/* carta estilo Kards */
.cl-carta{position:relative;z-index:2;display:grid;grid-template-columns:minmax(260px,400px) minmax(280px,560px);gap:44px;align-items:center;width:min(1040px,94vw);max-height:92vh;overflow:auto;background:linear-gradient(180deg,#221c17,#18140f);border:1px solid #33291f;border-radius:28px;padding:30px 40px 30px 30px;box-shadow:0 30px 80px rgba(0,0,0,.55);animation:clCarta .55s cubic-bezier(.2,1.2,.3,1)}
@keyframes clCarta{from{opacity:0;transform:translateY(26px) scale(.96)}to{opacity:1;transform:none}}
.cl-carta::after{content:"";position:absolute;right:-130px;top:-130px;width:380px;height:380px;border-radius:50%;background:radial-gradient(var(--c) 0,transparent 70%);opacity:.13;pointer-events:none}
.cl-arte{position:relative;aspect-ratio:1/1.08;border-radius:22px;border:3px solid var(--c);background:radial-gradient(circle at 50% 56%,color-mix(in srgb,var(--c) 38%,#2a231c) 0,#1c1713 72%);box-shadow:0 0 0 6px color-mix(in srgb,var(--c) 18%,transparent),0 0 40px color-mix(in srgb,var(--c) 30%,transparent);display:grid;place-items:center;overflow:hidden}
.cl-arte img{width:86%;height:86%;object-fit:contain;filter:drop-shadow(0 18px 18px rgba(0,0,0,.5));animation:clSwing 4.5s ease-in-out infinite;transform-origin:50% 6%}
@keyframes clSwing{0%,100%{transform:rotate(-2.2deg)}50%{transform:rotate(2.2deg)}}
.cl-arte.l::before{content:"";position:absolute;inset:-40%;background:conic-gradient(from 0deg,transparent 0 20deg,rgba(255,232,150,.28) 30deg,transparent 40deg 110deg,rgba(255,232,150,.22) 125deg,transparent 140deg 200deg,rgba(255,232,150,.26) 215deg,transparent 230deg 300deg,rgba(255,232,150,.2) 312deg,transparent 325deg);animation:clRay 14s linear infinite}
.cl-arte.l::after{content:"";position:absolute;top:-30%;left:-60%;width:40%;height:160%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);transform:rotate(18deg);animation:clShine 3.6s ease-in-out infinite}
.cl-arte.e::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 30% 20%,rgba(200,160,255,.25),transparent 40%),radial-gradient(circle at 75% 80%,rgba(160,120,240,.22),transparent 45%);animation:clPulse 3s ease-in-out infinite}
@keyframes clRay{to{transform:rotate(360deg)}}
@keyframes clShine{0%,60%{left:-60%}100%{left:130%}}
@keyframes clPulse{50%{opacity:.4}}
.cl-gem{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);display:flex;gap:7px;z-index:2}
.cl-gem i{width:11px;height:11px;border-radius:50%;background:#3a3129}.cl-gem i.on{background:var(--c);box-shadow:0 0 8px var(--c)}
.cl-boc{position:absolute;top:12px;left:12px;z-index:2;font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;background:rgba(0,0,0,.45);border-radius:999px;padding:4px 10px;color:#cbbfa8}
.cl-txt{position:relative;z-index:1}
.cl-rz{display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:12.5px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:var(--c)}
.cl-rz b{width:9px;height:9px;border-radius:2px;background:var(--c);transform:rotate(45deg)}
.cl-rz span{color:#8f8372;font-weight:500;letter-spacing:.12em}
.cl-txt h2{font-family:Lora,Literata,Georgia,serif;font-size:clamp(34px,4.4vw,52px);line-height:1.05;margin:12px 0 6px;color:#fbf2e2}
.cl-sub{font-family:Lora,Literata,Georgia,serif;font-style:italic;font-size:19px;color:#b9ab95;margin:0 0 20px}
.cl-desc{font-size:17.5px;line-height:1.62;color:#e6dccb;margin:0}.cl-desc b{color:#fff3dc}
.cl-hist{margin-top:20px;padding:14px 18px;border-left:3px solid var(--c);background:color-mix(in srgb,var(--c) 10%,transparent);border-radius:0 12px 12px 0}
.cl-hist small{display:block;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--c);font-weight:700;margin-bottom:6px}
.cl-hist p{font-family:Lora,Literata,Georgia,serif;font-style:italic;font-size:18.5px;line-height:1.45;color:#f4ead8;margin:0}
.cl-pie{display:flex;flex-wrap:wrap;gap:14px 22px;align-items:center;margin-top:20px;font-size:14px;color:#9c907e}.cl-pie em{font-style:normal;color:#d9ccb6}
.cl-son{display:inline-flex;align-items:center;gap:8px;background:#2a231c;border:1px solid #3a3129;border-radius:999px;padding:8px 15px;color:#e8dcc7;font:inherit;cursor:pointer;transition:transform .15s,border-color .2s}
.cl-son:hover{transform:translateY(-1px);border-color:var(--c)}
.cl-nuevo{position:absolute;top:18px;right:22px;z-index:3;background:var(--c);color:#1b140c;font-weight:800;font-size:12px;letter-spacing:.2em;text-transform:uppercase;border-radius:999px;padding:7px 16px;box-shadow:0 6px 20px color-mix(in srgb,var(--c) 50%,transparent)}
@media (max-width:760px){.cl-carta{grid-template-columns:1fr;gap:20px;padding:24px}.cl-arte{max-width:320px;margin:0 auto;width:100%}}
/* vitrina */
.cl-vit{position:relative;z-index:2;width:min(1100px,94vw);max-height:90vh;overflow:auto;background:linear-gradient(180deg,#221c17,#18140f);border:1px solid #33291f;border-radius:28px;padding:34px 38px 40px;box-shadow:0 30px 80px rgba(0,0,0,.55);animation:clCarta .45s ease}
.cl-vit h2{font-family:Lora,Literata,Georgia,serif;font-size:40px;margin:0;color:#fbf2e2}
.cl-vit>p{margin:6px 0 26px;color:#a99c86;font-style:italic;font-family:Lora,Literata,Georgia,serif;font-size:17px}
.cl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:22px}
.cl-t{position:relative;background:none;border:0;padding:0;cursor:pointer;color:inherit;font:inherit;text-align:center}
.cl-t .o{position:relative;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--c) 45%,#2c241c) 0,#1d1814 70%);border:2px solid color-mix(in srgb,var(--c) 70%,transparent);box-shadow:0 0 0 5px color-mix(in srgb,var(--c) 14%,transparent);transition:transform .25s cubic-bezier(.2,1.4,.4,1),box-shadow .25s}
.cl-t img{width:84%;height:84%;object-fit:contain;transform-origin:50% 4%;transition:transform .4s;filter:drop-shadow(0 8px 8px rgba(0,0,0,.45))}
.cl-t:hover .o{transform:translateY(-5px);box-shadow:0 0 0 6px color-mix(in srgb,var(--c) 26%,transparent),0 14px 30px color-mix(in srgb,var(--c) 30%,transparent)}
.cl-t:hover img{animation:clSwing 1.6s ease-in-out infinite}
.cl-t span{display:block;margin-top:10px;font-size:14px;color:#e6dccb;line-height:1.25}
.cl-t small{display:block;font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--c);margin-top:3px}
.cl-t.lock .o{filter:grayscale(1) brightness(.35)}.cl-t.lock span{color:#6f6556}
.cl-t .n{position:absolute;top:4px;right:6px;background:#e2483f;color:#fff;font-weight:800;font-size:11px;border-radius:999px;padding:3px 8px}
.cl-vacio{padding:40px 10px;text-align:center;color:#a99c86;font-family:Lora,Literata,Georgia,serif;font-style:italic;font-size:18px}
/* caja de regalo */
.cl-caja-ov .cl-fondo{background:radial-gradient(circle at 50% 55%,rgba(40,30,20,.75),rgba(8,6,4,.94))}
.cl-escena{position:relative;z-index:2;width:420px;height:520px;display:grid;place-items:end center;transform-style:preserve-3d}
.cl-caja-ov>canvas{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:1}
.cl-luz{position:absolute;left:50%;bottom:150px;width:900px;height:900px;margin-left:-450px;margin-bottom:-450px;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 14deg,var(--cl) 18deg,transparent 24deg 58deg,var(--cl) 64deg,transparent 70deg 112deg,var(--cl) 118deg,transparent 124deg 168deg,var(--cl) 174deg,transparent 180deg 236deg,var(--cl) 242deg,transparent 248deg 296deg,var(--cl) 302deg,transparent 308deg);-webkit-mask:radial-gradient(circle,#000 0,transparent 62%);mask:radial-gradient(circle,#000 0,transparent 62%);opacity:0;transform:scale(.2);transition:opacity .6s,transform 1.2s cubic-bezier(.2,.9,.3,1)}
.cl-escena.abre .cl-luz{opacity:.75;transform:scale(1);animation:clRay 16s linear infinite}
.cl-brillo{position:absolute;left:50%;bottom:120px;width:300px;height:300px;margin-left:-150px;border-radius:50%;background:radial-gradient(circle,var(--cl) 0,transparent 65%);opacity:0;transition:opacity .5s}
.cl-escena.abre .cl-brillo{opacity:.9}
.cl-box{position:relative;width:300px;height:250px;margin-bottom:40px;animation:clCae .8s cubic-bezier(.3,1.5,.5,1) both}
@keyframes clCae{from{transform:translateY(-120vh) rotate(-8deg)}to{transform:none}}
.cl-box svg{position:absolute;left:0;bottom:0;width:300px;overflow:visible}
.cl-tapa{position:absolute;left:0;bottom:150px;width:300px;transform-origin:50% 100%;transition:transform .7s cubic-bezier(.3,1.6,.5,1)}
.cl-escena.abre .cl-tapa{transform:translateY(-70px) rotate(-14deg) translateX(-30px)}
.cl-escena.l.abre .cl-tapa{transform:translateY(-200px) rotate(-38deg) translateX(-120px)}
.cl-lazo{transition:transform .55s cubic-bezier(.5,0,.6,1),opacity .55s;transform-origin:150px 20px}
.cl-escena.suelta .cl-lazo{transform:scale(1.6) rotate(30deg);opacity:0}
.cl-cinta{transition:transform .6s ease-in,opacity .6s}
.cl-escena.suelta .cl-cinta.v{transform:translateY(120px);opacity:0}
.cl-escena.suelta .cl-cinta.h1{transform:translateX(-200px) rotate(-20deg);opacity:0}
.cl-escena.suelta .cl-cinta.h2{transform:translateX(200px) rotate(20deg);opacity:0}
.cl-box.tiembla{animation:clTiembla .5s ease-in-out}
.cl-box.tiembla2{animation:clTiembla2 .45s ease-in-out}
@keyframes clTiembla{20%{transform:rotate(-5deg)}40%{transform:rotate(5deg)}60%{transform:rotate(-3deg)}80%{transform:rotate(2deg)}}
@keyframes clTiembla2{15%{transform:translate(-6px,0) rotate(-6deg)}30%{transform:translate(6px,-6px) rotate(6deg)}45%{transform:translate(-5px,0) rotate(-4deg)}60%{transform:translate(5px,-4px) rotate(4deg)}75%{transform:translate(-3px,0)}}
.cl-grieta{opacity:0;transition:opacity .3s}.cl-escena.grieta .cl-grieta{opacity:1}
.cl-box.img{margin-bottom:56px}
.cl-box.img::before{content:"";position:absolute;left:8%;right:8%;bottom:-14px;height:26px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.45),transparent);z-index:0}
.cl-box.img .cl-pz,.cl-box.img .cl-tapa>img{position:absolute;display:block;max-width:none;user-select:none;pointer-events:none}
.cl-box.img .cl-tapa{position:absolute;bottom:auto;z-index:4;transform-origin:50% 100%}
.cl-box.img .cl-lazo{z-index:5;transform-origin:50% 55%}
.cl-box.img .cl-cinta.v{z-index:2;transform-origin:50% 0}
.cl-box.img .cl-cinta.h1{transform-origin:100% 50%}.cl-box.img .cl-cinta.h2{transform-origin:0 50%}
.cl-grieta2{position:absolute;left:5%;right:5%;height:5px;border-radius:5px;background:#fff6d8;box-shadow:0 0 14px 5px var(--cl),0 0 40px 12px var(--cl);opacity:0;transition:opacity .35s;z-index:3}
.cl-escena.grieta .cl-grieta2{opacity:1}
.cl-escena:has(.cl-box.img) .cl-sale{bottom:205px;z-index:3}
.cl-cajab.ico img.cl-ico{width:80%;height:80%;margin:10%;object-fit:contain;display:block;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35))}
.cl-sale{position:absolute;left:50%;bottom:130px;width:230px;height:230px;margin-left:-115px;opacity:0;transform:translateY(40px) scale(.3);transition:transform 1s cubic-bezier(.2,1.3,.4,1),opacity .5s;z-index:3}
.cl-sale img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 0 24px var(--cl));animation:clSwing 2.6s ease-in-out infinite;transform-origin:50% 4%}
.cl-escena.sube .cl-sale{opacity:1;transform:translateY(-200px) scale(1)}
.cl-escena.l.sube .cl-sale{transform:translateY(-220px) scale(1.18)}
.cl-flash{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:4}
.cl-flash.on{animation:clFlash .9s ease-out}
@keyframes clFlash{10%{opacity:.85}100%{opacity:0}}
.cl-leyenda{position:absolute;bottom:-30px;left:50%;transform:translateX(-50%);white-space:nowrap;font-family:Lora,Literata,Georgia,serif;font-style:italic;font-size:18px;color:#d9c9a4;opacity:0;transition:opacity .6s}
.cl-escena.listo .cl-leyenda{opacity:1}
.cl-saltar{position:absolute;bottom:22px;left:50%;transform:translateX(-50%);z-index:5;background:none;border:0;color:#a99c86;font:inherit;font-size:13px;text-decoration:underline;cursor:pointer}
/* botón misterioso en el dossier */
.cl-fila{display:flex;align-items:center;justify-content:center;gap:18px}
.cl-fila>.chk-pt{margin-left:0!important;margin-right:0!important}
.cl-cajab{position:relative;flex:0 0 auto;width:0;height:74px;padding:0;border:0;border-radius:22px;cursor:pointer;background:linear-gradient(160deg,#6b4423,#3f2612);box-shadow:0 0 0 2px #c99a3a inset,0 10px 24px rgba(0,0,0,.35);overflow:hidden;opacity:0;transition:width .55s cubic-bezier(.2,1.2,.3,1),opacity .4s}
.cl-cajab.ver{width:74px;opacity:1;overflow:visible;animation:clLate 2.6s ease-in-out infinite,clMeneo 4s ease-in-out infinite}
.cl-cajab svg{width:100%;height:100%;display:block}
.cl-cajab::after{content:"";position:absolute;inset:-6px;border-radius:26px;border:2px solid #f2cf73;opacity:0;animation:clAnillo 2.6s ease-out infinite}
.cl-cajab.ver::before{content:"?";position:absolute;top:-10px;right:-10px;width:24px;height:24px;border-radius:50%;background:#f2cf73;color:#3f2612;font:800 15px/24px Georgia,serif;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.3)}
@keyframes clLate{0%,100%{box-shadow:0 0 0 2px #c99a3a inset,0 10px 24px rgba(0,0,0,.35),0 0 0 0 rgba(242,207,115,.0)}50%{box-shadow:0 0 0 2px #f2cf73 inset,0 10px 24px rgba(0,0,0,.35),0 0 26px 6px rgba(242,207,115,.55)}}
@keyframes clMeneo{0%,82%,100%{transform:none}86%{transform:rotate(-9deg)}90%{transform:rotate(8deg)}94%{transform:rotate(-5deg)}}
@keyframes clAnillo{0%{opacity:.8;transform:scale(.9)}100%{opacity:0;transform:scale(1.35)}}
.cl-cajab.hecho{width:74px;opacity:1;overflow:visible;background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--c) 40%,#2c241c),#1d1814 75%);box-shadow:0 0 0 2px var(--c) inset;border-radius:50%}
.cl-cajab.hecho img{width:84%;height:84%;object-fit:contain;margin:8%;animation:clSwing 3s ease-in-out infinite;transform-origin:50% 5%}
.cl-leg{margin:26px auto 0;text-align:center}
.cl-legb{display:inline-flex;align-items:center;gap:14px;border:0;cursor:pointer;border-radius:999px;padding:12px 26px 12px 12px;background:linear-gradient(135deg,#2b2014,#120d08);color:#f7e3a8;font:700 16px Lora,Georgia,serif;box-shadow:0 0 0 2px #e5b94a inset,0 0 30px rgba(229,185,74,.45);animation:clLate 2.2s ease-in-out infinite}
.cl-legb i{width:54px;height:54px;border-radius:50%;display:block;background:linear-gradient(160deg,#6b4423,#3f2612);box-shadow:0 0 0 2px #e5b94a inset;overflow:hidden}
/* botones de la barra */
.cl-barbtn{position:relative}
.cl-barbtn svg{width:22px;height:22px}
.cl-barbtn .cl-badge{position:absolute;top:-4px;right:-4px;width:18px;height:18px;border-radius:50%;background:#e2483f;color:#fff;font:800 12px/18px system-ui,sans-serif;text-align:center;animation:clRebote 1.2s ease-in-out infinite}
@keyframes clRebote{50%{transform:translateY(-3px)}}
.cl-globo{position:fixed;z-index:2147482000;max-width:270px;background:#1d1814;color:#f2e7d2;border:1px solid #e5b94a;border-radius:14px;padding:12px 14px;font:14px/1.45 Inter,system-ui,sans-serif;box-shadow:0 14px 34px rgba(0,0,0,.35);animation:clIn .3s ease}
.cl-globo b{color:#f2cf73}
.cl-globo::before{content:"";position:absolute;top:-7px;right:22px;width:12px;height:12px;background:#1d1814;border-left:1px solid #e5b94a;border-top:1px solid #e5b94a;transform:rotate(45deg)}
/* panel de administrador */
.cl-adm{position:relative;z-index:2;width:min(1120px,95vw);max-height:92vh;overflow:auto;background:#f8f5ef;color:#2a241e;border-radius:24px;padding:30px 34px 36px;box-shadow:0 30px 80px rgba(0,0,0,.5);font-size:15px}
.cl-adm h2{font-family:Lora,Georgia,serif;font-size:32px;margin:0 0 4px}
.cl-adm>p{margin:0 0 20px;color:#7a6e60}
.cl-adm h3{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#8a3b2e;margin:26px 0 10px}
.cl-adm .fila{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.cl-adm button.b.on{background:#2a241e;color:#fff;border-color:#2a241e}
.cl-adm button.b{border:1px solid #d9cfc1;background:#fff;border-radius:999px;padding:9px 16px;font:inherit;font-size:14px;cursor:pointer;color:#2a241e}
.cl-adm button.b:hover{border-color:#8a3b2e}
.cl-adm button.b.p{background:#2a241e;color:#fff;border-color:#2a241e}
.cl-adm button.b.r{color:#b3261e;border-color:#e7b9b4}
.cl-adm .num{font:700 28px Lora,Georgia,serif;margin:0 6px}
.cl-adm .cat{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px}
.cl-adm .ci{position:relative;border:2px solid #e6ddd0;border-radius:14px;padding:6px 6px 8px;background:#fff;cursor:pointer;text-align:center;font-size:11.5px;line-height:1.2;color:#5a4f43}
.cl-adm .ci img{width:100%;aspect-ratio:1;object-fit:contain}
.cl-adm .ci.no img{filter:grayscale(1) opacity(.45)}
.cl-adm .ci.si{border-color:var(--c);box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 25%,transparent)}
.cl-adm .ci .tag{position:absolute;top:5px;left:5px;font-size:9px;letter-spacing:.1em;text-transform:uppercase;background:#efe7da;border-radius:6px;padding:2px 5px;color:#7a6e60}
.cl-adm .ci .tag.f{background:#e3f1e4;color:#2f6b3a}
.cl-adm .tg{display:inline-flex;align-items:center;gap:8px;cursor:pointer}
.cl-adm .rb{display:inline-flex;gap:6px;flex-wrap:wrap}
.cl-adm .rb button{border-radius:999px;border:2px solid var(--c);background:#fff;padding:8px 16px;font:inherit;font-weight:600;cursor:pointer;color:#2a241e}
.cl-adm .rb button:hover{background:color-mix(in srgb,var(--c) 18%,#fff)}

/* ===== vitrina de terciopelo (carta) ===== */
.cl-vel-ov .cl-fondo{background:var(--vel);backdrop-filter:none}
.cl-vel-ov .cl-x{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.25);color:#fff}
.cl-vel{position:relative;z-index:2;width:min(1140px,94vw);max-height:94vh;overflow:auto;display:grid;grid-template-columns:minmax(280px,480px) 1fr;gap:44px;align-items:center;animation:clCarta .6s cubic-bezier(.2,1.1,.3,1)}
.cl-va{position:relative;height:min(600px,80vh);display:grid;place-items:center}
.cl-cone{position:absolute;top:-80px;left:50%;width:440px;height:calc(100% + 40px);margin-left:-220px;background:linear-gradient(180deg,var(--cone),transparent 88%);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);animation:clCono 5s ease-in-out infinite}
@keyframes clCono{50%{opacity:.75}}
.cl-ped{position:absolute;bottom:6%;left:50%;width:310px;height:64px;margin-left:-155px;border-radius:50%;background:radial-gradient(ellipse,var(--ped) 0,color-mix(in srgb,var(--ped) 45%,transparent) 55%,transparent 72%)}
.cl-vrays{position:absolute;left:50%;top:46%;width:720px;height:720px;margin:-360px 0 0 -360px;background:conic-gradient(from 0deg,transparent 0 16deg,rgba(255,232,150,.22) 22deg,transparent 30deg 80deg,rgba(255,232,150,.18) 88deg,transparent 96deg 150deg,rgba(255,232,150,.22) 158deg,transparent 166deg 220deg,rgba(255,232,150,.18) 228deg,transparent 236deg 290deg,rgba(255,232,150,.2) 298deg,transparent 306deg);-webkit-mask:radial-gradient(circle,#000 0,transparent 60%);mask:radial-gradient(circle,#000 0,transparent 60%);animation:clRay 22s linear infinite}
.cl-vimg{position:relative;background:none;border:0;padding:0;cursor:pointer;width:min(360px,70%);margin-bottom:12%;transform-origin:50% 4%;animation:clSwing 4.5s ease-in-out infinite}
.cl-vimg img{width:100%;display:block;filter:drop-shadow(0 30px 24px rgba(0,0,0,.55));transition:filter .3s}
.cl-vimg:hover img{filter:drop-shadow(0 30px 24px rgba(0,0,0,.55)) drop-shadow(0 0 18px color-mix(in srgb,var(--a) 50%,transparent))}
.cl-vimg.toque{animation:clToque .9s cubic-bezier(.3,1.6,.5,1)}
@keyframes clToque{15%{transform:rotate(-12deg) scale(1.04)}35%{transform:rotate(9deg)}55%{transform:rotate(-6deg)}75%{transform:rotate(3deg)}100%{transform:none}}
.cl-vel .cl-boc{position:absolute;top:8px;left:8px;font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;background:rgba(0,0,0,.35);border-radius:999px;padding:4px 10px;color:#fff}
.cl-vt{color:#fff;position:relative}
.cl-vnuevo{display:inline-block;margin-bottom:14px;background:var(--a);color:var(--pt);font-weight:800;font-size:12px;letter-spacing:.2em;text-transform:uppercase;border-radius:999px;padding:6px 14px}
.cl-vrz{display:flex;gap:12px;align-items:center;font-weight:700;font-size:13px;letter-spacing:.24em;text-transform:uppercase;color:var(--a)}
.cl-vrz i{width:34px;height:2px;background:var(--s)}
.cl-vt h2{font-family:Lora,Literata,Georgia,serif;font-size:clamp(40px,5vw,64px);line-height:1;margin:16px 0 10px;color:#fff}
.cl-vmeta{font-size:15px;font-weight:500;color:var(--a);margin-bottom:22px}
.cl-vsub{font-family:Lora,Literata,Georgia,serif;font-style:italic;font-size:21px;color:#fff;opacity:.92;margin:0 0 16px}
.cl-vdesc{font-size:18px;line-height:1.65;color:#fff;margin:0;max-width:580px}.cl-vdesc b{color:#fff;font-weight:700}
.cl-vdato{margin-top:24px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:16px;padding:18px 22px;max-width:600px}
.cl-vdato small{font-weight:700;font-size:11.5px;letter-spacing:.22em;text-transform:uppercase;color:var(--a)}
.cl-vdato p{margin:8px 0 0;font-family:Lora,Literata,Georgia,serif;font-style:italic;font-size:19.5px;line-height:1.5;color:#fff}
.cl-vpie{margin-top:22px;display:flex;flex-wrap:wrap;gap:14px 18px;align-items:center;font-size:14.5px;color:#fff;opacity:.95}
.cl-vson{background:#fff;color:var(--pt);border:0;border-radius:999px;padding:10px 18px;font:600 14px Inter,system-ui,sans-serif;cursor:pointer;transition:transform .15s}
.cl-vson:hover{transform:translateY(-1px)}
@media (max-width:820px){.cl-vel{grid-template-columns:1fr;gap:0}.cl-va{height:360px}.cl-vt{padding:0 8px 30px}}
/* ===== colección en cartas ===== */
.cl-col-ov .cl-fondo{background:radial-gradient(ellipse at 50% 0,#2a2236 0,#141119 55%,#09080c 100%);backdrop-filter:none}
.cl-col-ov .cl-x{background:rgba(255,255,255,.1);color:#fff}
.cl-col{position:relative;z-index:2;width:min(1240px,95vw);max-height:94vh;overflow:auto;padding:28px 18px 50px;animation:clCarta .45s ease}
.cl-col header{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin:0 6px 34px;padding-bottom:22px;border-bottom:1px solid rgba(255,255,255,.12)}
.cl-col header small{font-weight:700;font-size:12px;letter-spacing:.26em;text-transform:uppercase;color:#cbb8ee}
.cl-col h2{font-family:Lora,Literata,Georgia,serif;font-size:clamp(44px,6vw,72px);line-height:1;margin:10px 0 10px;color:#fff}
.cl-col header p{margin:0;font-family:Lora,Literata,Georgia,serif;font-style:italic;font-size:20px;color:#efe8fa}
.cl-cnt{display:flex;flex-wrap:wrap;gap:10px}
.cl-cnt span{display:inline-flex;align-items:center;gap:8px;font-size:14px;color:#fff;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:999px;padding:7px 14px}
.cl-cnt i{width:9px;height:9px;transform:rotate(45deg);background:var(--c)}
.cl-kgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(196px,1fr));gap:30px 24px}
.cl-k{position:relative;display:block;aspect-ratio:.66;border:0;border-radius:20px;padding:7px;background:var(--fr);cursor:pointer;color:inherit;font:inherit;box-shadow:0 14px 30px rgba(0,0,0,.45);transition:transform .3s cubic-bezier(.2,1.4,.4,1),box-shadow .3s}
.cl-k:hover{transform:translateY(-8px) rotate(-1.2deg);box-shadow:0 22px 40px rgba(0,0,0,.5),0 0 34px color-mix(in srgb,var(--c) 45%,transparent)}
.cl-kin{position:relative;display:flex;flex-direction:column;height:100%;border-radius:14px;overflow:hidden;background:#15111c}
.cl-kart{position:relative;flex:1 1 auto;display:grid;place-items:center;background:var(--tn);min-height:0}
.cl-kart img{width:80%;height:84%;object-fit:contain;filter:drop-shadow(0 12px 12px rgba(0,0,0,.5));transform-origin:50% 5%}
.cl-k:hover .cl-kart img{animation:clSwing 1.6s ease-in-out infinite}
.cl-kgem{position:absolute;top:10px;right:10px;display:flex;gap:4px}.cl-kgem i{width:8px;height:8px;transform:rotate(45deg);background:rgba(0,0,0,.35)}.cl-kgem i.on{background:var(--a);box-shadow:0 0 5px var(--a)}
.cl-kpl{position:relative;margin:-18px 10px 0;background:var(--pl);border-radius:10px;padding:8px 8px 7px;text-align:center;box-shadow:0 6px 14px rgba(0,0,0,.4)}
.cl-kpl b{display:block;font-family:Lora,Literata,Georgia,serif;font-size:16.5px;line-height:1.15;color:var(--pt)}
.cl-kpl small{display:block;margin-top:2px;font-size:10px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--pk)}
.cl-ksub{display:block;padding:9px 12px 13px;text-align:center;font-family:Lora,Literata,Georgia,serif;font-style:italic;font-size:13.5px;line-height:1.3;color:#f3ecff}
.cl-k.l .cl-kin::after{content:"";position:absolute;top:-20%;left:-70%;width:45%;height:140%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.28),transparent);transform:rotate(18deg);animation:clShine 4.5s ease-in-out infinite;pointer-events:none}
.cl-kn{position:absolute;z-index:3;top:-10px;left:50%;transform:translateX(-50%);background:#e2483f;color:#fff;font-weight:800;font-size:11px;letter-spacing:.14em;text-transform:uppercase;border-radius:999px;padding:5px 12px;box-shadow:0 4px 12px rgba(0,0,0,.4)}
.cl-k.lock{filter:grayscale(1) brightness(.4)}
.cl-col .cl-vacio{color:#efe8fa}
/* ===== llavero del dossier, arriba a la izquierda ===== */
.cl-pin{position:fixed;left:22px;top:88px;z-index:60;display:flex;flex-direction:column;gap:12px}
.cl-pin button{width:62px;height:62px;border-radius:50%;border:0;padding:0;cursor:pointer;background:var(--tn);box-shadow:0 0 0 2px var(--c),0 8px 18px rgba(0,0,0,.25);display:grid;place-items:center;transition:transform .25s cubic-bezier(.2,1.4,.4,1)}
.cl-pin button:hover{transform:scale(1.08)}
.cl-pin img{width:84%;height:84%;object-fit:contain;transform-origin:50% 5%}
.cl-pin button:hover img{animation:clSwing 1.6s ease-in-out infinite}
@media (max-width:900px){.cl-pin{display:none}}

/* ===== ajustes: llavero grande, sin barra, cartitas en el dossier ===== */
.cl-vel{scrollbar-width:none}
.cl-vel::-webkit-scrollbar{display:none}
.cl-cone{width:560px;margin-left:-280px}
.cl-col{scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.22) transparent}
.cl-col::-webkit-scrollbar{width:8px}.cl-col::-webkit-scrollbar-thumb{background:rgba(255,255,255,.22);border-radius:8px}.cl-col::-webkit-scrollbar-track{background:transparent}
.cl-mk{display:grid;place-items:center;width:100%;height:100%;border-radius:8px;background:var(--tn);overflow:hidden}
.cl-mk img{width:86%;height:86%;object-fit:contain;transform-origin:50% 5%;filter:drop-shadow(0 5px 5px rgba(0,0,0,.45))}
.cl-cajab.hecho{width:70px;height:98px;padding:4px;border-radius:12px;background:var(--fr);box-shadow:0 10px 22px rgba(0,0,0,.28);opacity:1;overflow:visible;animation:none;transition:transform .25s cubic-bezier(.2,1.4,.4,1)}
.cl-cajab.hecho::before,.cl-cajab.hecho::after{display:none}
.cl-cajab.hecho:hover{transform:translateY(-4px) rotate(-2deg)}
.cl-cajab.hecho:hover .cl-mk img{animation:clSwing 1.6s ease-in-out infinite}
.cl-pin button{width:60px;height:84px;padding:4px;border-radius:11px;background:var(--fr);box-shadow:0 8px 18px rgba(0,0,0,.25);transition:transform .25s cubic-bezier(.2,1.4,.4,1)}
.cl-pin button:hover{transform:translateY(-3px) rotate(-2deg)}
.cl-pin button:hover .cl-mk img{animation:clSwing 1.6s ease-in-out infinite}
.cl-pin img{width:86%;height:86%}
.cl-barbtn svg{--cl-star:var(--bg,#fff)}
.cl-ksub{min-height:58px;display:flex;align-items:center;justify-content:center}

/* el foco baja desde el borde de la pantalla */
.cl-vel .cl-cone{display:none}
.cl-cono2{position:fixed;top:-4px;width:440px;margin-left:-220px;opacity:0;transition:opacity .5s ease;z-index:1;pointer-events:none;background:linear-gradient(180deg,var(--cone) 0,color-mix(in srgb,var(--cone) 70%,transparent) 55%,transparent 96%);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);}
.cl-cono2.ver{opacity:1;animation:clCono 5s ease-in-out .5s infinite}

/* una sola barra: la de la derecha de la ventana */
html.cl-bloq,html.cl-bloq body{overflow:hidden!important}
.cl-col-ov{overflow-y:auto;place-items:start center}
.cl-col-ov .cl-fondo,.cl-col-ov .cl-x{position:fixed}
.cl-col{max-height:none;overflow:visible;margin:34px 0 40px}

/* «Parte terminada» siempre centrado; la carta a su lado, a la misma altura */
.cl-fila{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;column-gap:18px;margin:34px 0 6px}
.cl-fila>.chk-pt{grid-column:2;margin:0!important}
.cl-fila>.cl-cajab{grid-column:3;justify-self:start}
/* arriba a la izquierda: discreto, en círculo */
.cl-pin button{width:52px;height:52px;padding:0;border-radius:50%;background:var(--tn);box-shadow:0 0 0 2px var(--c),0 6px 14px rgba(0,0,0,.22)}
.cl-pin button:hover{transform:scale(1.06)}
.cl-pin .cl-mk{border-radius:50%;background:none}

.cl-vel .cl-vrays{display:none}
.cl-rayos2{position:fixed;width:900px;height:900px;margin:-450px 0 0 -450px;z-index:1;pointer-events:none;opacity:0;transition:opacity .8s ease;background:conic-gradient(from 0deg,transparent 0 16deg,rgba(255,232,150,.22) 22deg,transparent 30deg 80deg,rgba(255,232,150,.18) 88deg,transparent 96deg 150deg,rgba(255,232,150,.22) 158deg,transparent 166deg 220deg,rgba(255,232,150,.18) 228deg,transparent 236deg 290deg,rgba(255,232,150,.2) 298deg,transparent 306deg);-webkit-mask:radial-gradient(circle,#000 0,rgba(0,0,0,.6) 30%,transparent 62%);mask:radial-gradient(circle,#000 0,rgba(0,0,0,.6) 30%,transparent 62%);animation:clRay 22s linear infinite}
.cl-rayos2.ver{opacity:1}
.cl-barbtn[hidden]{display:none!important}
/* la carta se levanta por dentro: el botón (zona del mouse) no se mueve, así no tiembla */
.cl-k,.cl-k:hover{background:none;padding:0;box-shadow:none;transform:none;border-radius:20px}
.cl-kf{display:block;height:100%;border-radius:20px;padding:7px;background:var(--fr);box-shadow:0 14px 30px rgba(0,0,0,.45);transition:transform .3s cubic-bezier(.2,1.4,.4,1),box-shadow .3s}
.cl-k:hover .cl-kf{transform:translateY(-8px) rotate(-1.2deg);box-shadow:0 22px 40px rgba(0,0,0,.5),0 0 34px color-mix(in srgb,var(--c) 45%,transparent)}
.cl-kn{z-index:4}
.cl-k:hover .cl-kn{transform:translate(-50%,-8px)}
.cl-kn{transition:transform .3s cubic-bezier(.2,1.4,.4,1)}
.cl-cajab.hecho:hover{transform:none}
/* al cerrar: la misma entrada, al revés */
.cl-ov.cl-cierra{pointer-events:none;animation:clCierraOv .3s ease forwards}
@keyframes clCierraOv{to{opacity:0}}
.cl-cierra .cl-col,.cl-cierra .cl-vel,.cl-cierra .cl-carta,.cl-cierra .cl-adm,.cl-cierra .cl-vit{animation:clCartaOut .3s cubic-bezier(.4,0,.8,.4) forwards}
@keyframes clCartaOut{to{opacity:0;transform:translateY(26px) scale(.96)}}
@media (prefers-reduced-motion:reduce){.cl-cajab.ver,.cl-arte img,.cl-t:hover img,.cl-sale img,.cl-vimg,.cl-k:hover .cl-kart img,.cl-cone{animation:none!important}.cl-arte.l::before,.cl-arte.l::after{animation:none}}
`;
  function css(doc) { doc = doc || document; if (doc.getElementById('clCss')) return; var s = doc.createElement('style'); s.id = 'clCss'; s.textContent = CSS; (doc.head || doc.documentElement).appendChild(s); }

  // ---------- sonidos sintetizados ----------
  var AC = null, MASTER = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); MASTER = AC.createGain(); MASTER.gain.value = .32; MASTER.connect(AC.destination); } catch (e) { return null; } } if (AC.state === 'suspended') AC.resume(); return AC; }
  function tono(f, t0, dur, tipo, vol, f2) { var a = ac(); if (!a) return; var o = a.createOscillator(), g = a.createGain(); o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, a.currentTime + t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a.currentTime + t0 + dur); g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol || .3, a.currentTime + t0 + .012); g.gain.exponentialRampToValueAtTime(.0008, a.currentTime + t0 + dur); o.connect(g); g.connect(MASTER); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + .05); }
  function ruido(t0, dur, vol, fq, q, tipo, lfo) { var a = ac(); if (!a) return; var n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; var s = a.createBufferSource(); s.buffer = b; var f = a.createBiquadFilter(); f.type = tipo || 'bandpass'; f.frequency.value = fq || 1200; f.Q.value = q || 1; var g = a.createGain(); g.gain.setValueAtTime(0, a.currentTime + t0); g.gain.linearRampToValueAtTime(vol || .2, a.currentTime + t0 + Math.min(.08, dur / 3)); g.gain.exponentialRampToValueAtTime(.0008, a.currentTime + t0 + dur); if (lfo) { var l = a.createOscillator(), lg = a.createGain(); l.frequency.value = lfo; lg.gain.value = (vol || .2) * .9; l.connect(lg); lg.connect(g.gain); l.start(a.currentTime + t0); l.stop(a.currentTime + t0 + dur); } s.connect(f); f.connect(g); g.connect(MASTER); s.start(a.currentTime + t0); }
  var SON = {
    campana: function () { tono(880, 0, 1.6, 'sine', .25); tono(1320, 0, 1.2, 'sine', .12); tono(2210, 0, .7, 'sine', .05); },
    latido: function () { tono(70, 0, .22, 'sine', .55, 45); tono(64, .26, .26, 'sine', .45, 40); },
    papel: function () { ruido(0, .35, .25, 3200, .7, 'bandpass'); ruido(.18, .3, .18, 2400, .8); },
    clic: function () { tono(1800, 0, .05, 'square', .12); tono(900, .06, .06, 'square', .08); },
    chispa: function () { tono(1400, 0, .35, 'sine', .18, 3200); ruido(0, .3, .12, 6000, 2, 'highpass'); tono(2600, .12, .3, 'triangle', .1, 4200); },
    agua: function () { tono(900, 0, .18, 'sine', .3, 300); tono(1200, .2, .16, 'sine', .22, 420); },
    viento: function () { ruido(0, 1.4, .22, 700, .6, 'bandpass', .8); },
    madera: function () { [0, .12, .2].forEach(function (t, i) { tono(420 - i * 40, t, .09, 'triangle', .35); }); },
    metal: function () { tono(1250, 0, .9, 'sine', .18); tono(1873, 0, .7, 'sine', .1); tono(2711, 0, .5, 'sine', .06); },
    notas: function () { [523, 659, 784].forEach(function (f, i) { tono(f, i * .14, .6, 'triangle', .22); }); },
    burbuja: function () { [0, .14, .26].forEach(function (t, i) { tono(380 + i * 160, t, .14, 'sine', .25, 900 + i * 260); }); },
    tambor: function () { tono(110, 0, .35, 'sine', .6, 60); ruido(0, .12, .2, 1800, .7); tono(180, .3, .2, 'sine', .4, 90); },
    arena: function () { ruido(0, 1.6, .16, 5000, .4, 'highpass'); },
    canto: function () { tono(320, 0, 1.4, 'sine', .25, 520); tono(520, 1.2, .9, 'sine', .18, 300); },
    ronroneo: function () { ruido(0, 1.8, .32, 180, .8, 'lowpass', 24); tono(52, 0, 1.8, 'sine', .12); },
    ulular: function () { tono(420, 0, .45, 'sine', .3, 380); tono(400, .6, .7, 'sine', .3, 340); },
    aleteo: function () { ruido(0, .9, .2, 1400, .8, 'bandpass', 38); },
    risa: function () { [0, .1, .2, .3].forEach(function (t, i) { tono(900 + (i % 2) * 220, t, .08, 'triangle', .2, 1300); }); },
    rugido: function () { tono(90, 0, 1, 'sawtooth', .18, 60); ruido(0, 1, .2, 500, .7, 'lowpass'); tono(140, .1, .8, 'sawtooth', .08, 70); }
  };
  function sonar(sp) { try { (SON[sp] || SON.campana)(); } catch (e) {} }
  function sonCaja(r, fase) {
    try {
      if (fase === 'golpe') { tono(150, 0, .18, 'sine', .4, 80); ruido(0, .1, .15, 900); return; }
      if (fase === 'lazo') { ruido(0, .45, .16, 2600, .6); return; }
      var esc = { c: [784, 988], r: [659, 784, 988], e: [523, 659, 784, 1047], l: [523, 659, 784, 1047, 1319, 1568] }[r];
      esc.forEach(function (f, i) { tono(f, i * .09, 1.2, 'triangle', .2); tono(f * 2, i * .09, .6, 'sine', .06); });
      if (r === 'l') { tono(262, 0, 2.2, 'sawtooth', .05); tono(392, 0, 2.2, 'sine', .1); ruido(.1, 1.6, .1, 7000, 1, 'highpass'); }
      if (r === 'e') ruido(0, 1, .08, 5000, 1, 'highpass');
    } catch (e) {}
  }

  // ---------- elección silenciosa del llavero ----------
  function rarezaPorPartes(n) { return n <= 3 ? 'c' : n <= 5 ? 'r' : 'e'; }
  function disponibles(r, s) { return DATA.filter(function (d) { return d.r === r && !s.own[d.id] && !d.leg; }); }
  function elegir(r, texto) {
    var s = load(), cad = ['e', 'r', 'c'], i = cad.indexOf(r), lista = [];
    for (; i < cad.length && !lista.length; i++) lista = disponibles(cad[i], s);
    if (!lista.length) return null;
    var t = ' ' + String(texto || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') + ' ';
    var mejor = -1, top = [];
    lista.forEach(function (d) { var p = 0; String(d.t || '').split(' ').forEach(function (w) { if (w && t.indexOf(w) >= 0) p++; }); if (p > mejor) { mejor = p; top = [d]; } else if (p === mejor) top.push(d); });
    return top[Math.floor(Math.random() * top.length)].id;
  }
  function otorgar(id, origen) { var s = load(); if (!s.own[id]) { s.own[id] = { ts: Date.now(), dk: origen && origen.key || '', dt: origen && origen.titulo || '' }; s.nuevoBib = true; s.nuevoDos = true; if (!s.primero) s.primero = id; } save(s); }

  // ---------- overlays ----------
  function overlay(cls) { css(); var ov = document.createElement('div'); ov.className = 'cl-ov ' + (cls || ''); ov.innerHTML = '<div class="cl-fondo"></div>'; document.body.appendChild(ov); document.documentElement.classList.add('cl-bloq');
    var k = function (e) { if (e.key !== 'Escape') return; var todos = document.querySelectorAll('.cl-ov:not(.cl-cierra)'); if (todos[todos.length - 1] !== ov) return; e.preventDefault(); e.stopImmediatePropagation(); if (ov.alEsc) ov.alEsc(); else ov.cerrar(); };
    var cerrado = false; var cerrar = function () { if (cerrado) return; cerrado = true; window.removeEventListener('keydown', k, true); ov.classList.add('cl-cierra'); var fin = function () { ov.remove(); if (!document.querySelector('.cl-ov')) document.documentElement.classList.remove('cl-bloq'); }; if (reduce) fin(); else setTimeout(fin, 300); if (ov.trasCerrar) ov.trasCerrar(); }; window.addEventListener('keydown', k, true);
    ov.cerrar = cerrar; return ov; }

  var VEL = {
    c: { v: 'radial-gradient(ellipse at 30% 50%,#4d5664 0,#262c36 45%,#0e1116 100%)', a: '#e3e8ee', s: '#c9d1db', fr: 'linear-gradient(150deg,#f4f6f9,#a3adb9 38%,#5a636e 68%,#d9dee5)', t: 'radial-gradient(circle at 50% 55%,#5b6472 0,#1f242c 72%)', pl: 'linear-gradient(180deg,#ffffff,#dfe4ea)', pt: '#2a313b', pk: '#5a636e', cone: 'rgba(235,242,255,.20)', ped: '#6a7483' },
    r: { v: 'radial-gradient(ellipse at 30% 50%,#7a4526 0,#3e2313 45%,#140b06 100%)', a: '#f6cfae', s: '#e0a070', fr: 'linear-gradient(150deg,#f3c9a0,#b9773f 38%,#6a3a1a 68%,#e2a26c)', t: 'radial-gradient(circle at 50% 55%,#8a5230 0,#2e190c 72%)', pl: 'linear-gradient(180deg,#fff6ee,#f3d6bd)', pt: '#4a2410', pk: '#a0582a', cone: 'rgba(255,225,200,.20)', ped: '#a0683c' },
    e: { v: 'radial-gradient(ellipse at 30% 50%,#4a2a7a 0,#2a1748 45%,#120a20 100%)', a: '#d7c2ff', s: '#c7a6f2', fr: 'linear-gradient(150deg,#c7a6f2,#6e3fb3 38%,#3b1f66 68%,#a77fe0)', t: 'radial-gradient(circle at 50% 55%,#6b4aa0 0,#2b1e45 72%)', pl: 'linear-gradient(180deg,#f6efff,#dccbf5)', pt: '#2a1846', pk: '#6e3fb3', cone: 'rgba(255,240,255,.22)', ped: '#6e4aa8' },
    l: { v: 'radial-gradient(ellipse at 30% 50%,#6e4c16 0,#3a270c 45%,#120c04 100%)', a: '#ffe3a0', s: '#f2cf73', fr: 'linear-gradient(150deg,#fff3c4,#e5b94a 34%,#8a6418 68%,#f7d77a)', t: 'radial-gradient(circle at 50% 55%,#8a6418 0,#36250a 72%)', pl: 'linear-gradient(180deg,#fffaf0,#f7e2a6)', pt: '#4a3208', pk: '#a7771a', cone: 'rgba(255,236,170,.24)', ped: '#a37a26' }
  };
  function varsR(r) { var V = VEL[r]; return '--c:' + RAR[r].col + ';--a:' + V.a + ';--s:' + V.s + ';--fr:' + V.fr + ';--tn:' + V.t + ';--pl:' + V.pl + ';--pt:' + V.pt + ';--pk:' + V.pk + ';--cone:' + V.cone + ';--ped:' + V.ped + ';--vel:' + V.v; }
  function cartaHTML(d, info, nuevo) {
    var R = RAR[d.r], boc = ESTADO[d.id] !== 'final';
    return '<div class="cl-vel ' + d.r + '">' +
      '<div class="cl-va"><div class="cl-cone"></div>' + (d.r === 'l' ? '<div class="cl-vrays"></div>' : '') + '<div class="cl-ped"></div><button type="button" class="cl-vimg" data-sp="' + d.sp + '" title="Tócalo"><img src="' + img(d.id) + '" alt="Llavero: ' + esc(d.n) + '"></button>' + '</div>' +
      '<div class="cl-vt">' + (nuevo ? '<span class="cl-vnuevo">¡Nuevo!</span>' : '') + '<div class="cl-vrz"><i></i>' + R.n + ' · ' + R.metal + '</div><h2>' + esc(d.n) + '</h2><div class="cl-vmeta">' + esc(d.tema) + (d.a ? ' · ' + esc(d.a) : '') + '</div><p class="cl-vsub">' + esc(d.sub) + '</p><p class="cl-vdesc">' + d.desc + '</p>' +
      '<div class="cl-vdato"><small>' + (d.r === 'l' ? 'La leyenda' : '¿Sabías que…?') + '</small><p>' + esc(d.dato) + '</p></div>' +
      '<div class="cl-vpie"><button type="button" class="cl-vson" data-sp="' + d.sp + '">🔊 ' + esc(d.son) + '</button>' + (info ? '<span>Encontrado en <b>' + esc(info.dt || 'tu biblioteca') + '</b> · ' + fecha(info.ts) + '</span>' : '') + '</div></div></div>';
  }
  function marcarVisto(id) { var s = load(); if (s.own[id] && !s.own[id].v) { s.own[id].v = 1; save(s); } }
  function carta(id, opt) {
    opt = opt || {}; var d = BY[id]; if (!d) return; var s = load(); var ov = overlay('cl-vel-ov');
    ov.setAttribute('style', varsR(d.r));
    ov.insertAdjacentHTML('beforeend', '<button class="cl-x" aria-label="Cerrar">×</button>' + cartaHTML(d, s.own[id], opt.nuevo));
    marcarVisto(id);
    var cono = document.createElement('div'); cono.className = 'cl-cono2'; ov.insertBefore(cono, ov.querySelector('.cl-vel'));
    var va = ov.querySelector('.cl-va'), rayos = null;
    if (d.r === 'l') { rayos = document.createElement('div'); rayos.className = 'cl-rayos2'; ov.insertBefore(rayos, cono); }
    var posCono = function () { if (!document.body.contains(ov)) { window.removeEventListener('resize', posCono); return; } var r = va.getBoundingClientRect(); cono.style.left = (r.left + r.width / 2) + 'px'; cono.style.height = Math.max(200, r.bottom - r.height * .06 - 10) + 'px'; if (rayos) { var im = va.querySelector('.cl-vimg').getBoundingClientRect(); rayos.style.left = (im.left + im.width / 2) + 'px'; rayos.style.top = (im.top + im.height * .55) + 'px'; } };
    var vel = ov.querySelector('.cl-vel'), listo = function () { posCono(); cono.classList.add('ver'); if (rayos) rayos.classList.add('ver'); };
    window.addEventListener('resize', posCono); vel.addEventListener('scroll', posCono); vel.addEventListener('animationend', listo, { once: true }); setTimeout(listo, 900);
    if (opt.alCerrar) ov.trasCerrar = opt.alCerrar; var cerrar = function () { ov.cerrar(); };
    ov.addEventListener('click', function (e) {
      var bi = e.target.closest('.cl-vimg'); if (bi) { sonar(bi.dataset.sp); bi.classList.remove('toque'); void bi.offsetWidth; bi.classList.add('toque'); return; }
      if (e.target.closest('.cl-vson')) { sonar(e.target.closest('.cl-vson').dataset.sp); return; }
      if (e.target.closest('.cl-x') || e.target.classList.contains('cl-fondo') || e.target.classList.contains('cl-vel')) cerrar();
    });
    if (opt.nuevo) setTimeout(function () { sonar(d.sp); }, 500);
    return ov;
  }

  // ---------- la caja de regalo ----------
  // cajas de regalo esmaltadas: piezas en capas para animarlas (cuerpo, cinta, tapa con sus dos cintas y moño)
  var CAJAS = {"c": {"w": 340, "h": 333, "cu": [18.6, 138.7, 303.0, 194.5], "cv": [150.3, 154.3, 39.5, 172.5], "ta": [0.0, 62.1, 340.0, 95.5], "h1": [4.1, 105.0, 166.0, 32.5], "h2": [170.0, 103.9, 166.0, 35.5], "lz": [69.0, 0.0, 202.5, 124.5]}, "r": {"w": 340, "h": 362, "cu": [5.1, 156.8, 330.0, 205.0], "cv": [150.6, 173.7, 38.0, 181.5], "ta": [0.0, 70.8, 340.0, 106.0], "h1": [3.9, 101.2, 166.0, 38.0], "h2": [169.7, 103.4, 166.0, 33.5], "lz": [75.3, 0.0, 189.5, 114.5]}, "e": {"w": 340, "h": 319, "cu": [12.7, 127.7, 315.0, 192.0], "cv": [150.6, 142.8, 38.5, 170.0], "ta": [0.0, 55.7, 340.0, 90.5], "h1": [3.6, 91.4, 166.5, 38.0], "h2": [170.0, 92.0, 166.5, 37.0], "lz": [76.8, 0.0, 187.0, 112.0]}, "l": {"w": 340, "h": 275, "cu": [12.2, 126.8, 316.0, 148.0], "cv": [160.6, 138.5, 19.0, 131.0], "ta": [0.0, 54.9, 340.0, 86.5], "h1": [3.8, 94.9, 166.0, 27.5], "h2": [170.0, 94.9, 166.0, 27.5], "lz": [68.1, 0.0, 204.5, 110.0]}};
  function cajaHTML(r) {
    var D = CAJAS[r] || CAJAS.c, src = function (k) { return BASE + 'llaveros/cajas/caja_' + r + '_' + k + '.webp'; };
    var pos = function (a, ox, oy) { return 'left:' + (a[0] - (ox || 0)) + 'px;top:' + (a[1] - (oy || 0)) + 'px;width:' + a[2] + 'px;height:' + a[3] + 'px'; };
    var g = ['ta', 'h1', 'h2'].map(function (k) { return D[k]; }), gx = Math.min.apply(0, g.map(function (a) { return a[0]; })), gy = Math.min.apply(0, g.map(function (a) { return a[1]; }));
    var gw = Math.max.apply(0, g.map(function (a) { return a[0] + a[2]; })) - gx, gh = Math.max.apply(0, g.map(function (a) { return a[1] + a[3]; })) - gy;
    var seam = D.ta[1] + D.ta[3] - 4;
    return '<div class="cl-box img" style="width:' + D.w + 'px;height:' + D.h + 'px">' +
      '<img class="cl-pz" alt="" src="' + src('cu') + '" style="' + pos(D.cu) + '">' +
      '<img class="cl-pz cl-cinta v" alt="" src="' + src('cv') + '" style="' + pos(D.cv) + '">' +
      '<i class="cl-grieta2" style="top:' + seam + 'px"></i>' +
      '<div class="cl-tapa" style="left:' + gx + 'px;top:' + gy + 'px;width:' + gw + 'px;height:' + gh + 'px">' +
        '<img alt="" src="' + src('ta') + '" style="' + pos(D.ta, gx, gy) + '">' +
        '<img class="cl-cinta h1" alt="" src="' + src('h1') + '" style="' + pos(D.h1, gx, gy) + '">' +
        '<img class="cl-cinta h2" alt="" src="' + src('h2') + '" style="' + pos(D.h2, gx, gy) + '">' +
      '</div>' +
      '<img class="cl-pz cl-lazo" alt="" src="' + src('lz') + '" style="' + pos(D.lz) + '"></div>';
  }
  var CAJA_SVG = function (r) {
    var oro = r === 'l' ? '#f2cf73' : '#c99a3a', cinta = { c: '#b9c2cc', r: '#b9773f', e: '#8e5ad0', l: '#d6453b' }[r];
    return {
      base: '<svg viewBox="0 0 300 170" width="300" height="170"><defs><linearGradient id="clMad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a32"/><stop offset="1" stop-color="#5a361a"/></linearGradient></defs>' +
        '<rect x="10" y="10" width="280" height="150" rx="12" fill="url(#clMad)" stroke="#3a2210" stroke-width="5"/>' +
        '<path d="M22 50h256M22 95h256M22 135h256" stroke="#6e4524" stroke-width="3" opacity=".6"/>' +
        '<path d="M10 22v128M290 22v128" stroke="' + oro + '" stroke-width="8"/>' +
        '<g class="cl-grieta"><path d="M20 12h260" stroke="var(--cl)" stroke-width="7" opacity=".95"/><path d="M60 12l-10 40M220 12l14 50M150 12v30" stroke="var(--cl)" stroke-width="3" opacity=".9"/></g>' +
        '<rect class="cl-cinta v" x="135" y="10" width="30" height="150" fill="' + cinta + '" stroke="rgba(0,0,0,.25)" stroke-width="2"/>' +
        '<circle cx="150" cy="70" r="17" fill="' + oro + '" stroke="#3a2210" stroke-width="3"/><path d="M146 66a4 4 0 1 1 8 0l-2 12h-4z" fill="#3a2210"/></svg>',
      tapa: '<svg viewBox="0 0 300 110" width="300" height="110" style="overflow:visible"><rect x="0" y="50" width="300" height="56" rx="12" fill="#9a6a3c" stroke="#3a2210" stroke-width="5"/><path d="M0 70h300" stroke="#7a4a24" stroke-width="3"/>' +
        '<path d="M2 62v40M298 62v40" stroke="' + oro + '" stroke-width="8"/>' +
        '<rect class="cl-cinta h1" x="0" y="66" width="150" height="24" fill="' + cinta + '" stroke="rgba(0,0,0,.25)" stroke-width="2"/><rect class="cl-cinta h2" x="150" y="66" width="150" height="24" fill="' + cinta + '" stroke="rgba(0,0,0,.25)" stroke-width="2"/>' +
        '<rect class="cl-cinta v" x="135" y="50" width="30" height="56" fill="' + cinta + '" stroke="rgba(0,0,0,.25)" stroke-width="2"/>' +
        '<g class="cl-lazo"><path d="M150 52c-40-50-100-40-90-6 6 22 60 18 90 6zM150 52c40-50 100-40 90-6-6 22-60 18-90 6z" fill="' + cinta + '" stroke="rgba(0,0,0,.3)" stroke-width="3"/><path d="M150 52l-30 50M150 52l30 50" stroke="' + cinta + '" stroke-width="16" stroke-linecap="round"/><circle cx="150" cy="52" r="14" fill="' + cinta + '" stroke="rgba(0,0,0,.3)" stroke-width="3"/></g></svg>'
    };
  };
  function particulas(cv, r) {
    var g = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; g.scale(dpr, dpr);
    var P = [], vivo = true, COL = { c: ['#ffffff', '#dfe4ea', '#b9c2cc'], r: ['#f6cfae', '#e0a070', '#ffffff', '#ffd9b8'], e: ['#dccbf5', '#b48ce6', '#f7c6ff', '#ffffff'], l: ['#fff0b8', '#f2cf73', '#e5b94a', '#ffffff', '#ffd27a'] }[r];
    function lluvia(x, y, n, v, tipo) { for (var i = 0; i < n; i++) { var a = tipo === 'arriba' ? -Math.PI / 2 + (Math.random() - .5) * 1.6 : Math.random() * Math.PI * 2, s = v * (.3 + Math.random()); P.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 1.5 + Math.random() * (r === 'l' ? 4 : 2.6), v: 1, c: COL[i % COL.length], g: tipo === 'confeti' ? .06 : .05, rot: Math.random() * 6, conf: tipo === 'confeti' }); } }
    function confeti(n) { for (var i = 0; i < n; i++) P.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * 200, vx: (Math.random() - .5) * 1.5, vy: 1.5 + Math.random() * 2.5, r: 4 + Math.random() * 4, v: 1.6, c: COL[i % COL.length], g: .015, rot: Math.random() * 6, conf: true }); }
    var orb = 0;
    (function cuadro(t) {
      if (!vivo) return; g.clearRect(0, 0, innerWidth, innerHeight);
      if (orb) { for (var k = 0; k < 2; k++) { var ang = t / 300 + k * Math.PI, rr = 160 + 40 * Math.sin(t / 500); P.push({ x: innerWidth / 2 + Math.cos(ang) * rr, y: innerHeight / 2 + 60 + Math.sin(ang) * rr * .4, vx: 0, vy: -.6, r: 2.4, v: .8, c: COL[(t | 0) % COL.length], g: 0 }); } }
      for (var i = P.length - 1; i >= 0; i--) { var p = P[i]; p.vy += p.g; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.v -= p.conf ? .004 : .011; p.rot += .1; if (p.v <= 0 || p.y > innerHeight + 30) { P.splice(i, 1); continue; } g.globalAlpha = Math.min(1, p.v); g.fillStyle = p.c; if (p.conf) { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillRect(-p.r / 2, -p.r, p.r, p.r * 2); g.restore(); } else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); } }
      requestAnimationFrame(cuadro);
    })(performance.now());
    return { lluvia: lluvia, confeti: confeti, orbita: function (on) { orb = on; }, parar: function () { vivo = false; } };
  }
  function abrirCaja(r, id, opt) {
    opt = opt || {}; var d = BY[id]; if (!d) return; css();
    var R = RAR[r], ov = overlay('cl-caja-ov'), C = CAJA_SVG(r);
    ov.style.setProperty('--cl', R.cl);
    ov.insertAdjacentHTML('beforeend', '<canvas></canvas><div class="cl-escena ' + r + '"><div class="cl-luz"></div><div class="cl-brillo"></div>' + cajaHTML(r) + '<div class="cl-sale"><img src="' + img(id) + '" alt=""></div><div class="cl-leyenda">' + (r === 'l' ? 'Algo legendario despertó…' : r === 'e' ? 'Algo épico estaba guardado aquí…' : r === 'r' ? 'Algo poco común…' : 'Una pequeña sorpresa…') + '</div></div><div class="cl-flash"></div><button type="button" class="cl-saltar">Saltar animación</button>');
    var esc_ = ov.querySelector('.cl-escena'), box = ov.querySelector('.cl-box'), fl = ov.querySelector('.cl-flash'), cv = ov.querySelector('canvas');
    var pt = particulas(cv, r), T = [], fin = false;
    function at(ms, fn) { T.push(setTimeout(fn, reduce ? Math.min(ms, 300) : ms)); }
    function centro() { var b = box.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + 30 }; }
    function terminar() { if (fin) return; fin = true; T.forEach(clearTimeout); pt.parar(); ov.cerrar(); otorgar(id, opt.origen); var c = carta(id, { nuevo: true, alCerrar: opt.alCerrar }); if (opt.alAbrir) opt.alAbrir(); return c; }
    ov.querySelector('.cl-saltar').addEventListener('click', terminar); ov.alEsc = terminar;
    if (r === 'l') ov.querySelector('.cl-fondo').style.background = 'radial-gradient(circle at 50% 55%,rgba(60,40,10,.8),rgba(0,0,0,.97))';
    var t = 800; sonCaja(r, 'golpe');
    if (r === 'r') { at(t, function () { box.classList.add('tiembla'); sonCaja(r, 'golpe'); }); t += 600; }
    if (r === 'e') { [0, 1, 2].forEach(function (i) { at(t + i * 520, function () { box.classList.remove('tiembla2'); void box.offsetWidth; box.classList.add('tiembla2'); sonCaja(r, 'golpe'); }); }); at(t + 300, function () { pt.orbita(true); }); t += 1600; }
    if (r === 'l') { at(t, function () { pt.orbita(true); esc_.classList.add('grieta'); }); [0, 1, 2, 3].forEach(function (i) { at(t + i * 430, function () { box.classList.remove('tiembla2'); void box.offsetWidth; box.classList.add('tiembla2'); sonCaja(r, 'golpe'); var c = centro(); pt.lluvia(c.x, c.y + 40, 10, 3); }); }); t += 1900; }
    at(t, function () { esc_.classList.add('suelta'); sonCaja(r, 'lazo'); }); t += 650;
    at(t, function () { pt.orbita(false); esc_.classList.add('abre'); sonCaja(r); var c = centro(); pt.lluvia(c.x, c.y, { c: 30, r: 55, e: 80, l: 140 }[r], { c: 6, r: 8, e: 10, l: 13 }[r], 'arriba'); if (r === 'l' || r === 'e') { fl.classList.add('on'); } if (r === 'l') { pt.confeti(160); at(900, function () { pt.confeti(120); }); } }); t += 450;
    at(t, function () { esc_.classList.add('sube'); }); t += 1200;
    at(t, function () { esc_.classList.add('listo'); }); t += r === 'l' ? 1500 : 1000;
    at(t, terminar);
  }

  // ---------- vitrina ----------
  function miniCarta(k, o) {
    var d = BY[k], R = RAR[d.r];
    return '<button type="button" class="cl-k ' + d.r + (o ? '' : ' lock') + '" data-id="' + k + '" style="' + varsR(d.r) + '">' + (o && !o.v ? '<span class="cl-kn">Nuevo</span>' : '') +
      '<span class="cl-kf"><span class="cl-kin"><span class="cl-kart"><span class="cl-kgem">' + [1, 2, 3, 4].map(function (i) { return '<i class="' + (i <= R.d ? 'on' : '') + '"></i>'; }).join('') + '</span><img src="' + img(k) + '" alt="" loading="lazy"></span>' +
      '<span class="cl-kpl"><b>' + esc(d.n) + '</b><small>' + R.n + '</small></span><span class="cl-ksub">' + esc(d.sub) + '</span></span></span></button>';
  }
  function vitrina(todos) {
    var s = load(), ov = overlay('cl-col-ov'); s.nuevoBib = false; s.nuevoDos = false; save(s); pintarBotones();
    var ids = todos ? DATA.map(function (d) { return d.id; }) : Object.keys(s.own).filter(function (k) { return BY[k]; });
    ids.sort(function (a, b) { return ORDEN[BY[a].r] - ORDEN[BY[b].r] || ((s.own[b] || {}).ts || 0) - ((s.own[a] || {}).ts || 0); });
    var cuenta = ['l', 'e', 'r', 'c'].map(function (r) { var n = ids.filter(function (k) { return BY[k].r === r; }).length; return n ? '<span style="--c:' + RAR[r].col + '"><i></i>' + n + ' ' + RAR[r].n.toLowerCase() + (n > 1 ? (r === 'c' ? 'es' : 's') : '') + '</span>' : ''; }).join('');
    var html = ids.length ? '<div class="cl-kgrid">' + ids.map(function (k) { return miniCarta(k, s.own[k]); }).join('') + '</div>' : '<div class="cl-vacio">Todavía no hay nada aquí. Sigue leyendo…</div>';
    ov.insertAdjacentHTML('beforeend', '<button class="cl-x" aria-label="Cerrar">×</button><div class="cl-col"><header><div><small>Biblioteca autodidacta</small><h2>Tus llaveros</h2><p>Cada lectura puede guardar una sorpresa.</p></div><div class="cl-cnt">' + cuenta + '</div></header>' + html + '</div>');
    ov.addEventListener('click', function (e) {
      var t = e.target.closest('.cl-k'); if (t) { carta(t.dataset.id, { alCerrar: function () { var n = t.querySelector('.cl-kn'); if (n) n.remove(); } }); return; }
      if (e.target.closest('.cl-x') || e.target.classList.contains('cl-fondo')) ov.cerrar();
    });
  }

  // ---------- botones de la barra superior ----------
  var ICO_LLAV = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="clIcoM" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><path d="M15.1 7.6l1.05 2.15 2.35.34-1.7 1.66.4 2.34-2.1-1.1-2.1 1.1.4-2.34-1.7-1.66 2.35-.34z" fill="#000" stroke="#000" stroke-width="2.6" stroke-linejoin="round"/></mask></defs><rect x="3.2" y="5.2" width="10.5" height="15" rx="2.2" transform="rotate(-12 8.4 12.7)" fill="none" stroke="currentColor" stroke-width="1.8" mask="url(#clIcoM)"/><path fill="currentColor" fill-rule="evenodd" d="M11.9 3.6h6.4a2.3 2.3 0 0 1 2.3 2.3v11.4a2.3 2.3 0 0 1-2.3 2.3h-6.4a2.3 2.3 0 0 1-2.3-2.3V5.9a2.3 2.3 0 0 1 2.3-2.3zM15.1 7.6l1.05 2.15 2.35.34-1.7 1.66.4 2.34-2.1-1.1-2.1 1.1.4-2.34-1.7-1.66 2.35-.34z"/></svg>';
  var ICO_ADM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var BOT = {};
  function pintarBotones() {
    var s = load(), n = Object.keys(s.own).length;
    if (BOT.vit) { BOT.vit.hidden = !(n || s.admin); var b = BOT.vit.querySelector('.cl-badge'); var on = BOT.donde === 'dossier' ? s.nuevoDos : s.nuevoBib; if (on && !b) BOT.vit.insertAdjacentHTML('beforeend', '<span class="cl-badge">!</span>'); if (!on && b) b.remove(); }
  }
  function globo(btn, html) { var r = btn.getBoundingClientRect(), g = document.createElement('div'); g.className = 'cl-globo'; g.innerHTML = html; g.style.top = (r.bottom + 12) + 'px'; g.style.right = Math.max(12, innerWidth - r.right - 10) + 'px'; document.body.appendChild(g); var q = function () { g.remove(); document.removeEventListener('click', q, true); }; setTimeout(function () { document.addEventListener('click', q, true); }, 400); setTimeout(q, 9000); }

  // ---------- modo administrador: solo en el entorno de pruebas y en local; la página pública no lo tiene ----------
  var PRUEBAS = /^pruebas-|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
  // En la página pública se apaga lo que alguien haya dejado encendido desde ahí, porque ya no tendría cómo apagarlo
  if (!PRUEBAS) try {
    var sA = load(); if (sA.admin || sA.prueba) { sA.admin = false; sA.prueba = false; save(sA); }
    var dA = JSON.parse(localStorage.getItem('autodidacta-descanso-v1') || '{}'); if (dA.prueba30 || dA.protector5 || dA.cartasTodas) { delete dA.prueba30; delete dA.protector5; delete dA.cartasTodas; localStorage.setItem('autodidacta-descanso-v1', JSON.stringify(dA)); }
    var vA = JSON.parse(localStorage.getItem('autodidacta-voz-v1') || '{}'); if (vA.forzar) { delete vA.forzar; localStorage.setItem('autodidacta-voz-v1', JSON.stringify(vA)); }
    localStorage.removeItem('autodidacta-voces-extra'); localStorage.removeItem('autodidacta-noche-prueba'); ['autodidacta-drive-sim', 'autodidacta-drive-sim-falla', 'autodidacta-drive-cliente'].forEach(function (k) { localStorage.removeItem(k); }); localStorage.removeItem('autodidacta-descanso-demo'); sessionStorage.removeItem('autodidacta-inicio-demo'); sessionStorage.removeItem('autodidacta-dictado-admin');
  } catch (e) {}
  function dzCfg() { try { return JSON.parse(localStorage.getItem('autodidacta-descanso-v1') || '{}') || {}; } catch (e) { return {}; } }
  function dzSet(d) { try { localStorage.setItem('autodidacta-descanso-v1', JSON.stringify(d)); } catch (e) {} }
  function lsv(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function vozEstado() { var g = {}; try { g = JSON.parse(lsv('autodidacta-voz-v1') || '{}'); } catch (e) {} return !g.listo ? 'Sin descargar en este navegador.' : 'Descargadas. Corre con ' + (g.modo === 'gpu' ? 'la tarjeta gráfica' : 'el procesador (' + (g.procesos || 1) + (g.procesos === 1 ? ' proceso' : ' procesos') + ')') + ' y tarda ' + String(g.rtf).replace('.', ',') + ' s por cada segundo de voz.' + (g.fallo ? ' La tarjeta gráfica no sirvió: ' + esc(g.fallo) : '') + (g.forzar ? ' (forzado)' : ''); }
  function admin() {
    var ov = overlay();
    function redibujar() {
      var dz = dzCfg(), s = load(), n = Object.keys(s.comp).length, fin = DATA.filter(function (d) { return ESTADO[d.id] === 'final'; }).length;
      var cat = ['l', 'e', 'r', 'c'].map(function (r) { return '<h3 style="color:' + RAR[r].col + '">' + RAR[r].n + ' · ' + RAR[r].metal + '</h3><div class="cat">' + DATA.filter(function (d) { return d.r === r; }).map(function (d) { return '<div class="ci ' + (s.own[d.id] ? 'si' : 'no') + '" data-tog="' + d.id + '" style="--c:' + RAR[r].col + '" title="Clic: tener / quitar · Doble clic: ver carta"><img src="' + img(d.id) + '" alt="" loading="lazy">' + esc(d.id.slice(0, 2) + ' ' + d.n) + '</div>'; }).join('') + '</div>'; }).join('');
      ov.querySelector('.cl-adm').innerHTML = '<h2>Modo administrador</h2><p>Solo para pruebas de la beta. Lo que cambies aquí afecta a este navegador.</p>' +
        '<h3>Probar la caja de regalo</h3><div class="rb">' + ['c', 'r', 'e', 'l'].map(function (r) { return '<button data-prueba="' + r + '" style="--c:' + RAR[r].col + '">' + RAR[r].n + '</button>'; }).join('') + '</div><p style="color:#7a6e60;margin:8px 0 0;font-size:13.5px">Muestra la animación con un llavero al azar de esa rareza (no lo agrega a tus llaveros).</p>' +
        '<h3>Tus llaveros (' + Object.keys(s.own).length + ' de ' + DATA.length + ')</h3><div class="fila"><button class="b p" data-a="vitrina">Ver mis llaveros</button><button class="b" data-a="todos">Desbloquear todos</button><button class="b r" data-a="ninguno">Quitar todos</button></div>' +
        '<h3>Dossiers completos (para los legendarios)</h3><div class="fila"><button class="b" data-a="menos">−</button><span class="num">' + n + '</span><button class="b" data-a="mas">+</button><span style="color:#7a6e60">El próximo legendario llega en el dossier n.º ' + (Math.floor(n / 7) + 1) * 7 + '.</span></div>' +
        '<h3>Botón de tus llaveros</h3><div class="fila"><label class="tg"><input type="checkbox" data-a="verboton" ' + (s.admin ? 'checked' : '') + '> Mostrarlo desde el inicio (si no, aparece al abrir la primera caja)</label></div>' + '<h3>Cajas en los dossiers</h3><div class="fila"><label class="tg"><input type="checkbox" data-a="prueba" ' + (s.prueba ? 'checked' : '') + '> Modo prueba: la caja aparece al terminar la parte 1</label><button class="b" data-a="cajas">Reiniciar las cajas de todos los dossiers</button></div>' +
        '<h3>Descanso del pomodoro</h3><div class="fila"><button class="b" data-a="dz-invitacion">Ver la invitación al descanso</button><button class="b" data-a="dz-entrar">Entrar al descanso ahora</button><button class="b" data-a="dz-fin">Ver «¿Volvemos a leer?»</button><button class="b" data-a="dz-protector">Ver el protector</button><button class="b" data-a="dz-respirar">Ver la respiración</button><button class="b" data-a="dz-cartas">Ver las cartas</button></div><p style="color:#7a6e60;margin:8px 0 10px;font-size:13.5px">' + (window.__descansoAdmin ? 'Se abren aquí mismo, en el pomodoro de este dossier.' : 'Abren el dossier de ejemplo y muestran esa pantalla del pomodoro.') + '</p><div class="fila"><label class="tg"><input type="checkbox" data-a="dz-prueba30" ' + (dz.prueba30 ? 'checked' : '') + '> Descanso de prueba de 30 segundos</label><label class="tg"><input type="checkbox" data-a="dz-protector5" ' + (dz.protector5 ? 'checked' : '') + '> Protector a los 5 segundos</label><label class="tg"><input type="checkbox" data-a="dz-cartasTodas" ' + (dz.cartasTodas ? 'checked' : '') + '> Cartas de todas las partes (aunque no estén terminadas)</label><button class="b r" data-a="dz-cartasReset">Apagar todas las estrellas de las cartas</button></div><div class="fila" style="margin-top:10px"><span style="color:#7a6e60">Botón «Descanso»: <b>' + (dz.desbloqueado ? 'desbloqueado' : 'bloqueado') + '</b></span><button class="b" data-a="dz-desbloquear">Desbloquear</button><button class="b r" data-a="dz-bloquear">Volver a bloquear</button></div>' +
        (window.encAbrir ? '<h3>Bienvenida</h3><div class="fila"><button class="b" data-a="entrada">Ver la entrada de bienvenida</button><button class="b" data-a="encuesta">Abrir la encuesta</button></div>' : '') +
        '<h3>Inicio</h3><div class="fila"><button class="b" data-a="in-nuevo">Verlo como alguien nuevo</button><button class="b" data-a="in-listo">Con un dossier recién creado</button><button class="b" data-a="in-normal">Volver al mío</button></div><div class="fila"><label class="tg"><input type="checkbox" data-a="noche" ' + (lsv('autodidacta-noche-prueba') === 'lampara' ? 'checked' : '') + '> Modo oscuro «Lámpara» (descartado, en reciclaje)</label></div>' +
        '<h3>Copia en Google Drive</h3><p style="color:#7a6e60;margin:0 0 8px;font-size:13.5px">El Google simulado sirve para recorrerlo todo sin cuenta: las copias quedan en este navegador.</p><div class="fila"><label class="tg"><input type="checkbox" data-a="dr-sim" ' + (lsv('autodidacta-drive-sim') === '1' ? 'checked' : '') + '> Google simulado</label><button class="b" data-a="dr-ver">Abrir la ventana</button><button class="b" data-a="dr-caducar">Que caduque el permiso</button></div><div class="fila"><label class="tg"><input type="checkbox" data-a="dr-red" ' + (lsv('autodidacta-drive-sim-falla') === 'red' ? 'checked' : '') + '> Simular sin internet</label><label class="tg"><input type="checkbox" data-a="dr-lleno" ' + (lsv('autodidacta-drive-sim-falla') === 'lleno' ? 'checked' : '') + '> Simular Drive lleno</label><button class="b r" data-a="dr-borrar">Borrar las copias simuladas</button></div><div class="fila"><button class="b" data-a="dr-id">Probar con mi identificador de Google</button></div>' +
        '<h3>Voces del audiolibro (Kitten TTS 2 Mini)</h3><p style="color:#7a6e60;margin:0 0 8px;font-size:13.5px">' + vozEstado() + '</p><div class="fila"><label class="tg"><input type="checkbox" data-a="vz-extra" ' + (lsv('autodidacta-voces-extra') === '1' ? 'checked' : '') + '> Mostrar también las otras nueve voces</label></div><div class="fila"><button class="b" data-a="vz-auto">Que la app elija cómo correrla</button><button class="b" data-a="vz-gpu">Forzar tarjeta gráfica</button><button class="b" data-a="vz-cpu">Forzar procesador</button><button class="b r" data-a="vz-borrar">Borrar las voces descargadas</button></div>' +
        '<h3>Lectura guiada</h3><div class="fila"><button class="b" data-a="lg-probar">Probarla</button><button class="b" data-a="lg-aviso">Volver a mostrar la indicación</button></div>' +
        '<h3>Secciones nuevas (en construcción)</h3><div class="fila"><button class="b" data-a="irNotas">Abrir Notas</button><button class="b" data-a="irCafe">Abrir Cafetería</button><button class="b" data-a="notasEj">Crear notas libres de ejemplo</button><button class="b" data-a="notasBorrar">Borrar las notas libres</button></div>' +
        '<h3>Bloc de notas: cuadernos</h3><div class="fila"><button class="b" data-a="cuEj">Crear un cuaderno de ejemplo (Estrategia)</button><button class="b r" data-a="cuEjQuitar">Quitar el cuaderno de ejemplo</button><button class="b" data-a="cuLeyenda">Volver a sugerir la leyenda de colores</button><button class="b" data-a="cuGen">Volver a pasar las notas generales al cuaderno</button><button class="b" data-a="cuRepaso">Reiniciar el repaso de términos</button></div><p style="color:#7a6e60;margin:8px 0 10px;font-size:13.5px">El ejemplo imita tu forma de resaltar: naranja para términos, verde para definiciones, morado para autores, y comentarios con preguntas, tareas y pedidos. Además, trae una página escrita con una pregunta y un resaltado.</p>' +
        '<h3>Dictado en vivo (Cohere Transcribe 2 Nano, motor de Earshot)</h3><div class="fila"><button class="b" data-a="dict-probar">Probar con un audio de ejemplo (en inglés)</button><button class="b" data-a="dict-borrar">Borrar el modelo descargado</button></div>' +
        '<h3>Pomodoro global</h3><div class="fila"><button class="b" data-a="pomoFuera">Pomodoro de 1 minuto e ir al home</button><button class="b" data-a="pomoDescFuera">Descanso de 1 minuto e ir al home</button><button class="b" data-a="pomoCierre">Simular que cerré la pestaña</button><button class="b" data-a="pomoQuitar">Quitar pomodoro</button></div>' +
        '<h3>Catálogo completo (clic para tener o quitar · doble clic para ver la carta)</h3>' + cat;
    }
    ov.insertAdjacentHTML('beforeend', '<button class="cl-x" aria-label="Cerrar">×</button><div class="cl-adm"></div>'); redibujar();
    ov.addEventListener('dblclick', function (e) { var t = e.target.closest('[data-tog]'); if (t) carta(t.dataset.tog); });
    ov.addEventListener('click', function (e) {
      if (e.target.closest('.cl-x') || e.target.classList.contains('cl-fondo')) { ov.cerrar(); pintarBotones(); return; }
      var s = load(), t = e.target.closest('[data-prueba],[data-a],[data-tog]'); if (!t) return;
      if (t.dataset.prueba) { var r = t.dataset.prueba, l = DATA.filter(function (d) { return d.r === r; }), d = l[Math.floor(Math.random() * l.length)]; var antes = !!s.own[d.id]; abrirCaja(r, d.id, { alAbrir: function () { if (!antes) { var q = load(); delete q.own[d.id]; save(q); } } }); return; }
      if (t.dataset.tog) { clearTimeout(ov._t); var id = t.dataset.tog; ov._t = setTimeout(function () { var q = load(); if (q.own[id]) delete q.own[id]; else q.own[id] = { ts: Date.now(), dt: 'modo administrador' }; save(q); redibujar(); pintarBotones(); }, 220); return; }
      var a = t.dataset.a;
      if (a.indexOf('dz-') === 0) {
        var d = dzCfg(), k = a.slice(3);
        if (k.indexOf('resp-') === 0) { d.resp = k.slice(5); dzSet(d); redibujar(); return; }
        if (k === 'cartasReset') { try { localStorage.removeItem('autodidacta-cartas-v1'); } catch (e) {} t.textContent = 'Listo: las cartas ya no tienen estrellas'; return; }
        if (k === 'prueba30' || k === 'protector5' || k === 'cartasTodas') { d[k] = t.checked; dzSet(d); return; }
        if (k === 'desbloquear') { d.desbloqueado = true; d.vistoBoton = false; dzSet(d); redibujar(); if (window.__descansoAdmin) window.__descansoAdmin.repintar(); return; }
        if (k === 'bloquear') { d.desbloqueado = false; d.vistoBoton = false; dzSet(d); redibujar(); if (window.__descansoAdmin) window.__descansoAdmin.repintar(); return; }
        if (window.__descansoAdmin && window.__descansoAdmin[k]) { ov.cerrar(); window.__descansoAdmin[k](); return; }
        try { localStorage.setItem('autodidacta-descanso-demo', JSON.stringify({ a: k, ts: Date.now() })); } catch (er) {}
        location.href = location.pathname + '?leer=' + encodeURIComponent('dossiers/la-curva-del-olvido.html'); return;
      }
      if (/^dr-/.test(a)) {
        var MD = window.parent && window.parent.__drive, pon = function (k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} };
        if (a === 'dr-red' || a === 'dr-lleno') { pon('autodidacta-drive-sim-falla', t.checked ? a.slice(3) : ''); redibujar(); return; }
        if (a === 'dr-caducar') { if (MD && MD.admin) MD.admin.caducar(); t.textContent = 'Listo: el permiso caducó'; return; }
        if (a === 'dr-borrar') { indexedDB.deleteDatabase('autodidacta-drive-sim'); if (lsv('autodidacta-drive-sim') === '1') pon('autodidacta-drive-v1', ''); }
        if (a === 'dr-sim') { pon('autodidacta-drive-sim', t.checked ? '1' : ''); pon('autodidacta-drive-sim-falla', ''); pon('autodidacta-drive-v1', ''); }
        if (a === 'dr-id') { var idg = prompt('Pega el identificador de cliente (termina en .apps.googleusercontent.com). Déjalo vacío para quitarlo.', lsv('autodidacta-drive-cliente') || ''); if (idg === null) return; idg = idg.trim(); if (idg && !/^[\w-]+\.apps\.googleusercontent\.com$/.test(idg)) { aviso('Eso no parece un identificador de cliente.'); return; } pon('autodidacta-drive-cliente', idg); pon('autodidacta-drive-sim', ''); pon('autodidacta-drive-v1', ''); }
        if (a === 'dr-ver' && MD && !MD.estado().disponible) { pon('autodidacta-drive-sim', '1'); }
        try { sessionStorage.removeItem('autodidacta-drive-pase'); if (a !== 'dr-borrar') sessionStorage.setItem('autodidacta-drive-ver', '1'); } catch (e) {} (window.parent || window).location.reload(); return;
      }
      if (a === 'noche') { try { if (t.checked) localStorage.setItem('autodidacta-noche-prueba', 'lampara'); else localStorage.removeItem('autodidacta-noche-prueba'); } catch (e) {} if (BOT.donde === 'biblioteca') { if (t.checked) document.documentElement.setAttribute('data-noche', 'lampara'); else document.documentElement.removeAttribute('data-noche'); } return; }
      if (/^in-/.test(a)) { try { if (a === 'in-normal') sessionStorage.removeItem('autodidacta-inicio-demo'); else sessionStorage.setItem('autodidacta-inicio-demo', a.slice(3)); } catch (e) {} ov.cerrar(); location.hash = '#inicio'; location.reload(); return; }
      if (/^vz-/.test(a)) {
        if (a === 'vz-extra') { try { if (t.checked) localStorage.setItem('autodidacta-voces-extra', '1'); else localStorage.removeItem('autodidacta-voces-extra'); } catch (e) {} return; }
        if (a === 'vz-borrar') { if (!confirm('¿Borrar las voces descargadas? Habrá que descargarlas otra vez.')) return; var LV = window.__lector || (window.parent && window.parent.__lector); (LV ? LV.borrar() : caches.delete('voz-lectora-v1')).then(function () { try { localStorage.removeItem('autodidacta-voz-v1'); } catch (e) {} location.reload(); }); return; }
        var gv = {}; try { gv = JSON.parse(lsv('autodidacta-voz-v1') || '{}'); } catch (e) {} delete gv.modo; delete gv.rtf; delete gv.forzar; if (a !== 'vz-auto') gv.forzar = a.slice(3); try { localStorage.setItem('autodidacta-voz-v1', JSON.stringify(gv)); } catch (e) {} (window.parent || window).location.reload(); return;
      }
      if (/^lg-/.test(a)) {
        var LG = window.__lecturaGuiada; try { localStorage.removeItem('autodidacta-lectura-guiada-vista'); } catch (e) {}
        if (a === 'lg-aviso' && !LG) { t.textContent = 'Listo: saldrá al encenderla'; return; }
        if (LG) { ov.cerrar(); if (a === 'lg-aviso') LG.avisar(); else LG.poner(true); return; }
        try { localStorage.setItem('autodidacta-lectura-guiada', '1'); } catch (e) {}
        location.href = location.pathname + '?leer=' + encodeURIComponent('dossiers/la-curva-del-olvido.html'); return;
      }
      if (a === 'dict-probar') { try { sessionStorage.setItem('autodidacta-dictado-admin', 'probar'); } catch (e) {} ov.cerrar(); if (window.__ir) __ir('#/notas'); return; }
      if (a === 'dict-borrar') { if (!confirm('¿Borrar el modelo de voz descargado? Tendrás que descargarlo otra vez para dictar.')) return; import(new URL('voz/modelstore.js', location.href).href).then(function (ms) { return ms.deleteStoredModel((/github\.io$|^localhost$|^127\./.test(location.hostname) ? 'https://huggingface.co/' : location.origin + '/hf/') + 'rjwittams/cohere-transcribe-2-nano-onnx-q4/resolve/main/'); }).then(function () { localStorage.removeItem('autodidacta-dictado-v1'); t.textContent = 'Modelo borrado'; }, function (e) { t.textContent = 'No pude borrarlo: ' + e; }); return; }
      if (a === 'vitrina') { vitrina(); return; }
      if (a === 'todos') DATA.forEach(function (d) { if (!s.own[d.id]) s.own[d.id] = { ts: Date.now(), dt: 'modo administrador' }; });
      if (a === 'ninguno') { if (!confirm('¿Quitar todos tus llaveros de este navegador?')) return; s.own = {}; }
      if (a === 'mas') s.comp['admin-' + Date.now()] = Date.now();
      if (a === 'menos') { var ks = Object.keys(s.comp); if (ks.length) delete s.comp[ks[ks.length - 1]]; }
      if (a === 'prueba') { s.prueba = t.checked; }
      if (a === 'verboton') { s.admin = t.checked; }
      if (a === 'cajas') { s.cajas = {}; s.leg = {}; }
      if (a === 'entrada') { ov.cerrar(); if (window.entradaEpica) entradaEpica((JSON.parse(localStorage.getItem('autodidacta-perfil-v1') || '{}') || {}).nombre || ''); return; }
      if (a === 'encuesta') { ov.cerrar(); if (window.encAbrir) encAbrir(); return; }
      if (a === 'pomoFuera' || a === 'pomoDescFuera') { ov.cerrar(); var dz1 = a === 'pomoDescFuera'; try { localStorage.setItem('autodidacta-pomodoro-run', JSON.stringify({ fase: dz1 ? 'descanso' : 'foco', modo: 'cuenta', t0: Date.now(), dur: 60000, k: '', ruta: 'dossiers/la-curva-del-olvido.html', titulo: 'La curva del olvido', prueba: true, zen: dz1 || undefined })); } catch (e) {} if (window.__ir) __ir('#/home'); return; }
      if (a === 'pomoCierre') { try { var r1 = JSON.parse(localStorage.getItem('autodidacta-pomodoro-run') || 'null'); if (!r1) { aviso('No hay un pomodoro corriendo.'); return; } r1.cerrado = Date.now() - 90000; localStorage.setItem('autodidacta-pomodoro-run', JSON.stringify(r1)); } catch (e) {} ov.cerrar(); try { if (window.parent !== window && window.parent.__pomoMarco) { window.parent.__pomoMarco.revisar(); return; } } catch (e) {} location.reload(); return; }
      if (a === 'pomoQuitar') { try { localStorage.removeItem('autodidacta-pomodoro-run'); localStorage.removeItem('autodidacta-pomodoro-pendientes'); } catch (e) {} ov.cerrar(); aviso('Pomodoro quitado.'); return; }
      if (a === 'notasEj' || a === 'notasBorrar') {
        var rq = indexedDB.open('autodidacta-notas', 2); rq.onupgradeneeded = function () { var d0 = rq.result; if (!d0.objectStoreNames.contains('notas')) d0.createObjectStore('notas', { keyPath: 'id' }); if (!d0.objectStoreNames.contains('fotos')) d0.createObjectStore('fotos', { keyPath: 'id' }); };
        rq.onsuccess = function () { var tx = rq.result.transaction('notas', 'readwrite'), st = tx.objectStore('notas'), D = 86400000, n = Date.now();
          if (a === 'notasBorrar') st.clear(); else [['Ideas para el ensayo de memoria', 'Comparar la curva del olvido con el efecto de espaciado.\nPregunta: ¿cuánto dura el efecto de la recuperación?', n - 3600000], ['Clase de psicología forense', 'Contrainforme pericial: revisar la validez de las pruebas.\nAutor clave: Melton.', n - 2 * D], ['Lista para el lunes', 'Leer la parte 3 del dossier\nHacer las cartas rojas\nPreguntar por la entrevista', n - 9 * D], ['Reflexión', 'Estudiar con pomodoro me ayuda a no saltar entre pestañas.', n - 40 * D]].forEach(function (x, i) { st.put({ id: 'ej' + i, titulo: x[0], texto: x[1], creada: x[2], editada: x[2] }); });
          tx.oncomplete = function () { ov.cerrar(); aviso(a === 'notasBorrar' ? 'Notas libres borradas.' : 'Cuatro notas de ejemplo creadas.'); if (window.__ir) __ir('#/notas'); }; };
        return;
      }
      if (a === 'cuLeyenda') { try { localStorage.removeItem('autodidacta-leyenda-v1'); } catch (e) {} t.textContent = 'Listo: la sugerencia vuelve a aparecer'; return; }
      if (a === 'cuGen') { try { localStorage.removeItem('autodidacta-generales-en-cuaderno'); } catch (e) {} t.textContent = 'Listo: pasan al abrir cada dossier con notas generales'; return; }
      if (a === 'cuRepaso') { try { var S0 = JSON.parse(localStorage.getItem('autodidacta-cartas-v1') || '{}'); Object.keys(S0).forEach(function (k) { if (k.indexOf('glos:') === 0) delete S0[k]; }); localStorage.setItem('autodidacta-cartas-v1', JSON.stringify(S0)); } catch (e) {} t.textContent = 'Listo: todas las cartas de términos vuelven a estar listas'; return; }
      if (a === 'cuEj' || a === 'cuEjQuitar') {
        var KE = 'autodidacta-ejemplo-cuaderno', CE = 'd:' + KE, ix = {}; try { ix = JSON.parse(localStorage.getItem('autodidacta-dossiers-idx') || '{}') || {}; } catch (e) {}
        var rq2 = indexedDB.open('autodidacta-notas', 2); rq2.onupgradeneeded = function () { var d0 = rq2.result; if (!d0.objectStoreNames.contains('notas')) d0.createObjectStore('notas', { keyPath: 'id' }); if (!d0.objectStoreNames.contains('fotos')) d0.createObjectStore('fotos', { keyPath: 'id' }); };
        rq2.onsuccess = function () {
          var tx = rq2.result.transaction('notas', 'readwrite'), st = tx.objectStore('notas'), n0 = Date.now(), D = 864e5;
          if (a === 'cuEjQuitar') { delete ix[KE]; localStorage.removeItem(KE); st.delete('ej-cu1'); }
          else {
            var P1 = 'Parte I · Qué es la estrategia', P2 = 'Parte II · Los tres niveles de la guerra', P3 = 'Parte III · El punto culminante';
            var H = [[2, 0, 'naranja', 'objetivo', P1], [2, 20, 'verde', 'un estado del mundo que se quiere alcanzar.', P1], [3, 0, 'naranja', 'plan', P1], [3, 12, 'verde', 'una secuencia de acciones previstas para llegar a ese objetivo.', P1], [5, 0, 'naranja', 'estrategia', P1], [5, 18, 'verde', 'la lógica que conecta los objetivos con los recursos disponibles frente a un entorno que resiste.', P1], [6, 4, 'morado', 'Clausewitz', P1],
              [8, 0, 'rosa', 'Ningún ejército combate más allá de lo que su logística puede alimentar.', P1, '¿Por qué la Wehrmacht ganaba batallas y aun así perdió la guerra?'],
              [12, 0, 'naranja', 'campaña', P2], [12, 14, 'verde', 'una serie de operaciones relacionadas que persiguen un objetivo común durante semanas o meses.', P2], [14, 0, 'naranja', 'punto decisivo', P2], [14, 22, 'verde', 'un lugar, un evento o un factor cuyo control da una ventaja marcada sobre el adversario.', P2], [15, 3, 'morado', 'Aleksandr Svechin', P2], [16, 8, 'morado', 'Triandafillov, Tujachevski e Isserson', P2],
              [18, 0, 'amarillo', 'El nivel operacional, a fondo', P2, 'Mañana le preguntaré a ChatGPT por cada parte del nivel operacional para integrarla a largo plazo.', n0 - 3 * D], [20, 5, 'azul', 'la logística decide el alcance de cada operación', P2, 'Me gustaría un mapa conceptual de los tres niveles de la guerra.'],
              [24, 0, 'naranja', 'punto culminante del ataque', P3], [24, 30, 'verde', 'el momento en que la superioridad del atacante se agota.', P3], [26, 0, 'rosa', 'Cada kilómetro de avance alarga la línea de abastecimiento.', P3, 'Esto se conecta con la Parte II: el alcance operacional.'], [27, 10, 'amarillo', 'Fall Blau', P3, 'Habrá que estudiar a fondo la campaña de 1942.']];
            var hs = H.map(function (x, i) { var o = { id: 'hej' + i, segs: [{ b: x[0], s: x[1], e: x[1] + x[3].length }], t: x[3], c: x[2], n: x[5] || '', ts: n0 - (40 - i) * 36e5, ed: null, sec: x[4], p: Math.round(x[0] / 30 * 100) }; if (x[6]) o.hecho = x[6]; return o; });
            localStorage.setItem(KE, JSON.stringify({ v: 3, highlights: hs, answers: {}, answersMeta: {}, general: '', generalMeta: null, updated: new Date().toISOString(), bookmark: { b: 11, pct: 37, ts: n0 - 36e5 } }));
            ix[KE] = { ruta: '', titulo: 'Estrategia militar (ejemplo)', serie: 'Estrategia', t: n0 };
            st.put({ id: 'ej-cu1', titulo: 'Ganar batallas y perder la guerra', texto: 'La Wehrmacht ganó casi todas sus batallas tácticas, pero sus líneas divergían y la logística no daba.\nEso es justo lo que dice Clausewitz del punto culminante.', html: '<div>La Wehrmacht ganó casi todas sus batallas tácticas, pero sus líneas divergían y la logística no daba.</div><div>Eso es justo lo que dice Clausewitz del <span class="pregm" data-qid="qej1" data-q="¿Cómo se reconoce ese punto antes de pasarlo?">punto culminante</span>.</div><div>Lo que quiero recordar: <span style="background-color: rgb(255, 241, 168);">avanzar también gasta fuerzas</span>.</div>', creada: n0 - 2 * D, editada: n0 - 36e5, cuaderno: CE, cuadernoInfo: { titulo: 'Estrategia militar (ejemplo)', c1: '#3f4a24' } });
          }
          localStorage.setItem('autodidacta-dossiers-idx', JSON.stringify(ix));
          tx.oncomplete = function () { ov.cerrar(); aviso(a === 'cuEj' ? 'Cuaderno de ejemplo creado: está en Notas.' : 'Cuaderno de ejemplo quitado.'); if (window.__ir) __ir('#/notas'); };
        };
        return;
      }
      if (a === 'irNotas' || a === 'irCafe') { ov.cerrar(); if (window.__ir) __ir(a === 'irNotas' ? '#/notas' : '#/cafeteria'); return; }
      save(s); redibujar(); pintarBotones();
    });
  }

  // ---------- en la biblioteca ----------
  function enBiblioteca() {
    css(); var tr = document.querySelector('.topright'), g = document.getElementById('musBtn'), sd = document.getElementById('delBtn'); if (!tr || !g || document.getElementById('clVitBtn')) { pintarBotones(); return; }
    var v = document.createElement('button'); v.type = 'button'; v.id = 'clVitBtn'; v.className = 'mus cl-barbtn'; v.title = 'Tus llaveros'; v.setAttribute('aria-label', 'Tus llaveros'); v.innerHTML = ICO_LLAV; v.hidden = true;
    var a = document.createElement('button'); a.type = 'button'; a.id = 'clAdmBtn'; a.className = 'side-item'; a.innerHTML = ICO_ADM + '<span>Modo administrador</span>';
    tr.insertBefore(v, g); if (sd && PRUEBAS) sd.parentNode.insertBefore(a, sd);
    BOT.vit = v; BOT.donde = 'biblioteca';
    v.addEventListener('click', function () { vitrina(); }); a.addEventListener('click', function () { var x = document.querySelector('.side-x'); if (x) x.click(); admin(); });
    pintarBotones();
  }

  // ---------- en el dossier ----------
  function enDossier(o) {
    css(); var key = o.key; if (!key) return;
    var secs = Array.prototype.slice.call(document.querySelectorAll('main section[id]')).filter(function (x) { return /^p\d+$/.test(x.id); });
    var meta = function (n) { var m = document.querySelector('meta[name="' + n + '"]'); return m ? m.content : ''; };
    var titulo = (document.querySelector('header.cover h1') || {}).textContent || document.title;
    var texto = [titulo, meta('serie'), meta('resumen'), meta('tipo'), document.title].join(' ');
    var origen = { key: key, titulo: titulo.trim() };
    // botón de la colección en la barra de arriba (aparece cuando ya tienes al menos un llavero)
    var tr = document.querySelector('.topright');
    if (tr && PRUEBAS && !document.getElementById('clAdmBtn')) { var ad = document.createElement('button'); ad.type = 'button'; ad.id = 'clAdmBtn'; ad.className = 'mus cl-barbtn'; ad.title = 'Modo administrador'; ad.setAttribute('aria-label', 'Modo administrador'); ad.innerHTML = ICO_ADM; tr.insertBefore(ad, tr.firstChild); ad.addEventListener('click', function (e) { e.stopPropagation(); admin(); }); }
    if (tr && !document.getElementById('clVitBtn')) { var v = document.createElement('button'); v.type = 'button'; v.id = 'clVitBtn'; v.className = 'mus cl-barbtn'; v.title = 'Tus llaveros'; v.setAttribute('aria-label', 'Tus llaveros'); v.innerHTML = ICO_LLAV; v.hidden = true; tr.insertBefore(v, tr.firstChild); BOT.vit = v; BOT.donde = 'dossier'; v.addEventListener('click', function () { vitrina(); }); }
    pintarBotones();
    // la caja: en una parte que no es la primera ni la última (en los de 3 partes, siempre la 2)
    var s = load(), c = s.cajas[key];
    if (!c && secs.length >= 3) { var i = s.prueba ? 0 : secs.length === 3 ? 1 : 1 + Math.floor(Math.random() * (secs.length - 2)); c = s.cajas[key] = { p: secs[i].id, r: rarezaPorPartes(secs.length) }; save(s); }
    if (c && s.prueba && !c.id && secs[0] && c.p !== secs[0].id) { c.p = secs[0].id; save(s); }
    var btn = null, sec = c && document.getElementById(c.p), chk = sec && sec.querySelector('.chk-pt');
    function primeraVez() { var q = load(); if (q.primero && !q.globo) { q.globo = true; save(q); if (BOT.vit) { pintarBotones(); globo(BOT.vit, '<b>¡Encontraste tu primer llavero!</b><br>Aquí se guardan tus llaveros. Algunas lecturas esconden sorpresas…'); } } }
    function pintarPin() {}
    function pintarCaja() {
      pintarPin();
      if (!btn) return; var q = load(), cj = q.cajas[key]; var ok = chk.classList.contains('ok');
      if (cj && cj.id && BY[cj.id]) { btn.className = 'cl-cajab hecho'; btn.setAttribute('style', varsR(BY[cj.id].r)); btn.innerHTML = '<span class="cl-mk"><img src="' + img(cj.id) + '" alt="' + esc(BY[cj.id].n) + '"></span>'; btn.title = BY[cj.id].n; return; }
      var hay = !!elegir(cj.r, texto); btn.classList.toggle('ver', ok && hay); btn.title = '¿Qué será esto?';
    }
    if (chk) {
      var fila = document.createElement('div'); fila.className = 'cl-fila nohl hl-ui'; chk.parentNode.insertBefore(fila, chk); fila.appendChild(chk);
      btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cl-cajab'; btn.setAttribute('aria-label', 'Una caja misteriosa');
      btn.innerHTML = '<img class="cl-ico" alt="" src="' + BASE + 'llaveros/cajas/caja_' + (c.r || 'c') + '_icono.webp">'; btn.classList.add('ico');
      fila.appendChild(btn);
      new MutationObserver(pintarCaja).observe(chk, { attributes: true, attributeFilter: ['class'] });
      btn.addEventListener('click', function () {
        var q = load(), cj = q.cajas[key]; if (cj.id) { carta(cj.id); return; }
        var id = elegir(cj.r, texto); if (!id) { btn.classList.remove('ver'); return; }
        var rr = BY[id].r;
        abrirCaja(rr, id, { origen: origen, alAbrir: function () { var z = load(); z.cajas[key].id = id; save(z); pintarCaja(); pintarBotones(); }, alCerrar: primeraVez });
      });
      pintarCaja();
    }
    // legendarios: cada 7 dossiers completos (lectura terminada y preguntas completadas)
    var fl = document.getElementById('finLect'), fp = document.getElementById('finPreg'), legBox = document.createElement('div'); legBox.className = 'cl-leg nohl hl-ui';
    var ancla = fp || fl; if (ancla) ancla.insertAdjacentElement('afterend', legBox);
    function completo() { return !!(fl && fl.querySelector('.fin-done')) && (!fp || !!fp.querySelector('.fin-done')); }
    function revisar() {
      var q = load();
      if (completo() && !q.comp[key]) { q.comp[key] = Date.now(); var n = Object.keys(q.comp).length, L = DATA.filter(function (d) { return d.leg && d.leg <= n && !q.own[d.id] && !Object.values(q.leg).some(function (x) { return x && x.id === d.id; }); }).sort(function (a, b) { return a.leg - b.leg; })[0]; if (L && n % 7 === 0) q.leg[key] = { id: L.id }; save(q); }
      var lg = load().leg[key];
      legBox.innerHTML = lg && !lg.abierta ? '<button type="button" class="cl-legb"><i>' + '<svg viewBox="0 0 74 74"><rect x="14" y="30" width="46" height="30" rx="4" fill="#8a5a32" stroke="#2e1a0a" stroke-width="2.5"/><rect x="11" y="22" width="52" height="12" rx="3" fill="#a8743f" stroke="#2e1a0a" stroke-width="2.5"/><rect x="33" y="22" width="8" height="38" fill="#e5b94a"/><circle cx="37" cy="44" r="4" fill="#fff0b8"/></svg>' + '</i>Algo brilla aquí…</button>' : '';
    }
    legBox.addEventListener('click', function (e) { if (!e.target.closest('.cl-legb')) return; var q = load(), lg = q.leg[key]; if (!lg) return; abrirCaja('l', lg.id, { origen: origen, alAbrir: function () { var z = load(); z.leg[key].abierta = true; save(z); revisar(); pintarPin(); pintarBotones(); }, alCerrar: primeraVez }); });
    [fl, fp].forEach(function (x) { if (x) new MutationObserver(revisar).observe(x, { childList: true, subtree: true }); });
    revisar(); pintarPin();
  }

  function aviso(t) { try { if (typeof window.toast === 'function') window.toast(t); else if (typeof toast === 'function') toast(t); } catch (e) {} }
  window.Coleccion = { enBiblioteca: enBiblioteca, enDossier: enDossier, vitrina: vitrina, carta: carta, abrirCaja: abrirCaja, admin: PRUEBAS ? admin : function () {}, datos: DATA, sonar: sonar };
})();
