<style>
/* ===== Reproductor de pistas del dossier (bajo la barrita de volumen) ===== */
.musvol.con-lista{width:206px;margin-left:-103px}
body.pm-open .musvol.con-lista{margin-left:0}
.mv-sep{flex:none;width:1px;height:16px;background:currentColor;opacity:.18}
.mv-list{flex:none;display:grid;place-items:center;box-sizing:border-box;width:28px;height:28px;min-width:0;min-height:0;padding:0;margin:-5px -7px -5px 0;line-height:0;box-shadow:none;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer;opacity:.75;transition:opacity .15s,background .15s}
.musw .musvol .mv-list{display:grid!important;place-items:center!important;justify-content:center!important;padding:0!important;width:28px!important;height:28px!important;gap:0!important}
.mv-list:hover,.mv-list[aria-expanded="true"]{opacity:1;background:color-mix(in srgb,currentColor 10%,transparent)}
.musw.lista-abierta .musvol{opacity:1;visibility:visible;transform:none;transition:opacity .16s ease,transform .16s ease,visibility 0s}
.mpl{position:absolute;top:calc(100% + 60px);left:50%;margin-left:-146px;width:292px;box-sizing:border-box;padding:12px 8px 8px;background:var(--paper,#faf7f2);color:var(--ink,#222);border:1px solid var(--rule,rgba(0,0,0,.12));border-radius:18px;box-shadow:0 14px 36px rgba(0,0,0,.2);z-index:7;font-family:var(--sans,Inter,system-ui,sans-serif);opacity:0;visibility:hidden;transform:translateY(-6px) scale(.98);transform-origin:top center;transition:opacity .18s ease,transform .18s ease,visibility 0s linear .18s}
body.pm-open .mpl{left:auto;right:-6px;margin-left:0;transform-origin:top right}
.mpl.ver{opacity:1;visibility:visible;transform:none;transition:opacity .2s ease,transform .22s cubic-bezier(.2,1.2,.4,1),visibility 0s}
.mpl h4{margin:0 10px 6px;font-size:10.5px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;opacity:.55}
.mpl h4.g2{margin-top:12px}
.mpl button.pi{display:flex;align-items:center;gap:12px;width:100%;margin:0;padding:8px 10px;border:0;border-radius:12px;background:none;box-shadow:none;min-height:0;color:inherit;font:inherit;text-align:left;cursor:pointer;transition:background .15s}
.mpl button.pi:hover{background:color-mix(in srgb,currentColor 7%,transparent)}
.mpl button.pi.act{background:color-mix(in srgb,currentColor 10%,transparent)}
.mpl .pi-ic{flex:none;display:flex;align-items:flex-end;justify-content:center;gap:2px;width:22px;height:16px}
.mpl .pi-ic i{display:block;width:3px;height:4px;border-radius:2px;background:currentColor;opacity:.35}
.mpl .act .pi-ic i{opacity:1}
.mpl .act.suena .pi-ic i{animation:piEq 1s ease-in-out infinite}
.mpl .act.suena .pi-ic i:nth-child(2){animation-delay:-.35s}.mpl .act.suena .pi-ic i:nth-child(3){animation-delay:-.7s}
/* durante el modo descanso la lista se bloquea: solo dice qué suena y cómo salir */
.mpl .mpl-zen{display:none;padding:2px 6px 4px}
.mpl.bloq>h4,.mpl.bloq>button.pi{display:none}.mpl.bloq .mpl-zen{display:block}
.mpl .mpl-zen .pi{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:12px;background:color-mix(in srgb,currentColor 10%,transparent)}
.mpl .mpl-zen .pi-ic i{opacity:1}.mpl.bloq.suena .mpl-zen .pi-ic i{animation:piEq 1s ease-in-out infinite}
.mpl.bloq.suena .mpl-zen .pi-ic i:nth-child(2){animation-delay:-.35s}.mpl.bloq.suena .mpl-zen .pi-ic i:nth-child(3){animation-delay:-.7s}
.mpl .mpl-zen p{margin:10px 6px 4px;font-size:13px;line-height:1.45;opacity:.8}
.mpl .mpl-zen .mz-pm{display:none}body.pm-open .mpl .mpl-zen .mz-pm{display:block}body.pm-open .mpl .mpl-zen .mz-dos{display:none}
.mpl .mpl-zen button.mz-ir{display:block;width:calc(100% - 12px);margin:10px 6px 4px;padding:9px 12px;border:0;border-radius:999px;background:var(--ink,#222);color:var(--paper,#faf7f2);font:600 13px var(--sans,Inter,system-ui,sans-serif);cursor:pointer;box-shadow:none;min-height:0}
body.pm-open .mpl .mpl-zen button.mz-ir{display:none}
@keyframes piEq{0%,100%{height:4px}50%{height:15px}}
.mpl .pi-t{min-width:0}
.mpl .pi-t b{display:block;font-size:14px;font-weight:600;line-height:1.25}
.mpl .pi-t small{display:block;font-size:12px;opacity:.6;line-height:1.3;margin-top:1px}
@media (prefers-reduced-motion:reduce){.mpl .act.suena .pi-ic i{animation:none;height:12px}}
</style>
<script>
(function () {
  var L = (window.__PISTAS_LISTA || []).filter(function (p) { return p.id !== 'zen'; }), w = document.querySelector('.musw'), vol = w && w.querySelector('.musvol');
  if (!L.length || !window.__PISTAS || !w || !vol || !window.__dossierPista) return;
  vol.classList.add('con-lista');
  vol.insertAdjacentHTML('beforeend', '<span class="mv-sep" aria-hidden="true"></span><button type="button" class="mv-list" aria-label="Elegir pista" aria-expanded="false" title="Elegir pista"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" style="display:block;margin:0"><path d="M4 6.5h10M4 11.5h10M4 16.5h6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M17 17.2V7.5l4-1.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15.4" cy="17.4" r="2" fill="currentColor"/></svg></button>');
  var btn = vol.querySelector('.mv-list'), pan = document.createElement('div'); pan.className = 'mpl nohl hl-ui'; pan.setAttribute('role', 'menu');
  var DESC = ['zen', 'cafe'];
  function item(p) { return '<button type="button" class="pi" role="menuitemradio" data-p="' + p.id + '"><span class="pi-ic" aria-hidden="true"><i></i><i></i><i></i></span><span class="pi-t"><b>' + p.n + '</b><small>' + p.s + '</small></span></button>'; }
  pan.innerHTML = '<h4>Para leer</h4>' + L.filter(function (p) { return DESC.indexOf(p.id) < 0; }).map(item).join('') + '<h4 class="g2">Para descansar</h4>' + L.filter(function (p) { return DESC.indexOf(p.id) >= 0; }).map(item).join('');
  var ZN = L.concat(window.__PISTAS_LISTA || []).filter(function (p) { return p.id === 'zen'; })[0] || { n: 'El lugar más tranquilo' };
  pan.insertAdjacentHTML('beforeend', '<div class="mpl-zen"><h4>Modo descanso</h4><div class="pi"><span class="pi-ic" aria-hidden="true"><i></i><i></i><i></i></span><span class="pi-t"><b>' + ZN.n + '</b><small>Suena mientras descansas</small></span></div><p class="mz-dos">Estás en el modo descanso. Para elegir otra pista, entra al pomodoro y vuelve a enfocarte.</p><p class="mz-pm">Mientras descansas suena esta pista. Al volver a enfocarte regresa la que elegiste.</p><button type="button" class="mz-ir">Ir al pomodoro</button></div>');
  w.appendChild(pan);
  pan.querySelector('.mz-ir').addEventListener('click', function (e) { e.stopPropagation(); abrir(false); var b = document.getElementById('pmBtn'); if (b) b.click(); });
  function pintar() { var e = window.__dossierPistaEstado ? window.__dossierPistaEstado() : { pista: 'lofi', on: false }; pan.classList.toggle('bloq', !!e.temp); pan.classList.toggle('suena', !!e.temp && e.on && !e.loading); pan.querySelectorAll('.pi').forEach(function (b) { var a = b.dataset.p === e.pista; b.classList.toggle('act', a); b.classList.toggle('suena', a && e.on && !e.loading); b.setAttribute('aria-checked', a ? 'true' : 'false'); }); }
  function abrir(v) { pan.classList.toggle('ver', v); w.classList.toggle('lista-abierta', v); btn.setAttribute('aria-expanded', v ? 'true' : 'false'); if (v) pintar(); }
  btn.addEventListener('click', function (e) { e.stopPropagation(); abrir(!pan.classList.contains('ver')); });
  pan.addEventListener('click', function (e) { e.stopPropagation(); var b = e.target.closest('.pi'); if (!b) return; window.__dossierPista(b.dataset.p).then(pintar); setTimeout(pintar, 60); });
  ['mousedown', 'pointerdown', 'mouseup', 'pointerup'].forEach(function (t) { pan.addEventListener(t, function (e) { e.stopPropagation(); }); });
  document.addEventListener('click', function (e) { if (pan.classList.contains('ver') && !e.target.closest('.musw')) abrir(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pan.classList.contains('ver')) abrir(false); });
  document.getElementById('musBtn').addEventListener('click', function () { setTimeout(pintar, 80); setTimeout(pintar, 900); });
})();
</script>
