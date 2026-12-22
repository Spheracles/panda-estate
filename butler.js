/* 熊貓管家 Butler Bao — 3D guide for The Panda Estate */
(function () {
  if (!window.THREE) return;
  const T = THREE;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} } };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- styles ---------- */
  const css = document.createElement('style');
  css.textContent = `
#butler{position:fixed;z-index:60;width:170px;height:210px;touch-action:none;user-select:none;-webkit-user-select:none}
#butler canvas{width:170px;height:210px;display:block;cursor:grab;filter:drop-shadow(0 10px 14px rgba(0,0,0,.45))}
#butler.drag canvas{cursor:grabbing}
#butler .tip{position:absolute;bottom:196px;left:50%;transform:translateX(-50%);white-space:nowrap;background:#fff8e6;color:#2a1d12;border:1px solid #b8862f;border-radius:14px;padding:5px 12px;font:600 13px/1.4 "Noto Serif TC",serif;box-shadow:0 4px 12px rgba(0,0,0,.35);pointer-events:none;opacity:0;transition:opacity .3s}
#butler .tip.show{opacity:1}
#bchat{position:fixed;z-index:61;width:min(340px,calc(100vw - 24px));max-height:min(480px,70vh);display:none;flex-direction:column;background:#fffaf0;color:#2a1d12;border-radius:10px;border:2px solid transparent;background:linear-gradient(#fffaf0,#fffaf0) padding-box,linear-gradient(180deg,#fff2c2,#e8c46c 30%,#b8862f 55%,#d9b25a 75%,#8a5d1c) border-box;box-shadow:0 18px 50px rgba(0,0,0,.5);font:15px/1.6 "Noto Serif TC",serif}
#bchat.open{display:flex}
#bchat header{all:unset;display:flex;align-items:center;gap:8px;padding:10px 12px;cursor:grab;touch-action:none;user-select:none;background:linear-gradient(180deg,#14321f,#0d2219);color:#f3d587;border-radius:8px 8px 0 0}
#bchat header b{font-size:16px}#bchat header small{color:#cdb27a;font-size:12px;display:block}
#bchat header button{margin-left:auto;width:36px;height:36px;border-radius:50%;border:1px solid #b8862f;background:transparent;color:#f3d587;font-size:16px}
#bchat .log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
#bchat.moving header{cursor:grabbing}#bchat.moving,#bchat.sizing{user-select:none}
#bchat header .grip{opacity:.7;font-size:15px;letter-spacing:-2px;margin-right:2px}
#bchat .rz{position:absolute;z-index:2;touch-action:none}
#bchat .rz.n,#bchat .rz.s{left:14px;right:14px;height:10px;cursor:ns-resize}#bchat .rz.n{top:-5px}#bchat .rz.s{bottom:-5px}
#bchat .rz.e,#bchat .rz.w{top:14px;bottom:14px;width:10px;cursor:ew-resize}#bchat .rz.e{right:-5px}#bchat .rz.w{left:-5px}
#bchat .rz.nw,#bchat .rz.ne,#bchat .rz.sw,#bchat .rz.se{width:18px;height:18px}
#bchat .rz.nw{top:-5px;left:-5px;cursor:nwse-resize}#bchat .rz.se{bottom:-5px;right:-5px;cursor:nwse-resize}
#bchat .rz.ne{top:-5px;right:-5px;cursor:nesw-resize}#bchat .rz.sw{bottom:-5px;left:-5px;cursor:nesw-resize}
#bchat .rz.se::after{content:"";position:absolute;right:8px;bottom:8px;width:10px;height:10px;border-right:2px solid #b8862f;border-bottom:2px solid #b8862f;border-radius:0 0 3px 0;opacity:.8}
#bchat .m{max-width:88%;padding:8px 12px;border-radius:12px;white-space:pre-line}
#bchat .m.b{background:#f2e3bf;align-self:flex-start;border-bottom-left-radius:3px}
#bchat .m.u{background:#14321f;color:#f6ead0;align-self:flex-end;border-bottom-right-radius:3px}
#bchat .m .opt{display:flex;justify-content:space-between;gap:8px;align-items:center;margin-top:6px;padding-top:6px;border-top:1px dashed #cdb27a;white-space:normal}
#bchat .m .opt span{font-size:14px}#bchat .m .opt em{font-style:normal;color:#7a1e2c;font-weight:700;margin-left:4px}
#bchat .m .opt button,#bchat .m .go{flex:none;min-height:34px;border:1px solid #14321f;background:#14321f;color:#f3d587;border-radius:4px;padding:2px 10px;font:inherit;font-size:13px;cursor:pointer}
#bchat .m .go{margin-top:6px;margin-right:6px}
#bchat .chips{display:flex;gap:6px;overflow-x:auto;padding:0 12px 8px;scrollbar-width:none}
#bchat .chips button{flex:none;border:1px solid #b99a5b;background:#fff;color:#2a1d12;border-radius:999px;padding:4px 10px;font:inherit;font-size:13px;min-height:34px;cursor:pointer}
#bchat form{display:flex;gap:6px;padding:10px 12px;border-top:1px solid #e3cf9e;align-items:stretch}
#bchat .tgrip{height:14px;margin:0 12px -6px;cursor:ns-resize;touch-action:none;display:flex;align-items:center;justify-content:center;position:relative;z-index:2}
#bchat .tgrip::before{content:'';width:46px;height:5px;border-radius:3px;background:linear-gradient(90deg,#b8862f,#e8c46c,#b8862f);opacity:.75;box-shadow:0 1px 2px rgba(0,0,0,.25)}
#bchat .tgrip:hover::before,#bchat .tgrip.on::before{opacity:1;width:64px}
#bchat textarea{flex:1;min-height:42px;max-height:70%;resize:none;line-height:1.5;overflow-y:auto;border:1px solid #b99a5b;border-radius:6px;padding:6px 10px;font:inherit;font-size:16px;background:#fff;color:#2a1d12}
#bchat form button{min-width:56px;align-self:flex-end;height:42px;border:0;border-radius:6px;background:linear-gradient(180deg,#fff2c2,#e8c46c 30%,#b8862f 55%,#d9b25a 75%,#8a5d1c);color:#1d1206;font:inherit;font-weight:700;cursor:pointer}
@media(max-width:600px){#butler,#butler canvas{width:130px;height:160px}#butler .tip{bottom:150px}}
`;
  document.head.appendChild(css);

  /* ---------- DOM ---------- */
  const wrap = document.createElement('div');
  wrap.id = 'butler';
  wrap.setAttribute('role', 'button');
  wrap.setAttribute('tabindex', '0');
  wrap.setAttribute('aria-label', '熊貓管家：點一下開始對話，拖曳可移動位置');
  wrap.innerHTML = '<div class="tip"></div>';
  document.body.appendChild(wrap);
  const tip = wrap.querySelector('.tip');

  const chat = document.createElement('div');
  chat.id = 'bchat';
  chat.setAttribute('role', 'dialog');
  chat.setAttribute('aria-label', '熊貓管家');
  chat.innerHTML = `<header title="按住這裡可拖曳對話框"><span class="grip" aria-hidden="true">⋮⋮</span><div><b>熊貓管家 寶伯</b><small>Butler Bao · 莊園導覽</small></div><button type="button" aria-label="關閉">✕</button></header>
<div class="log" aria-live="polite"></div>
<div class="chips"></div>
<div class="tgrip" role="separator" aria-orientation="horizontal" aria-label="拖曳調整輸入框高度" title="上下拖曳調整輸入框高度（雙擊還原）"></div>
<form><textarea rows="1" placeholder="想去哪裡？例：今晚聽什麼、推薦清爽的酒（Shift+Enter 換行）" aria-label="對管家說話" enterkeyhint="send"></textarea><button type="submit">送出</button></form>
<i class="rz n"></i><i class="rz s"></i><i class="rz e"></i><i class="rz w"></i><i class="rz nw"></i><i class="rz ne"></i><i class="rz sw"></i><i class="rz se" title="拖曳調整大小"></i>`;
  document.body.appendChild(chat);
  const log = chat.querySelector('.log');

  /* ---------- 3D model ---------- */
  const W = () => wrap.clientWidth, H = () => wrap.clientHeight;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(W(), H());
  renderer.outputEncoding = T.sRGBEncoding;
  wrap.prepend(renderer.domElement);
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(30, W() / H(), 0.1, 50);
  cam.position.set(0, 2.45, 10.2);
  cam.lookAt(0, 2.35, 0);
  scene.add(new T.HemisphereLight(0xfff3dc, 0x3a2410, 1.1));
  const key = new T.DirectionalLight(0xffe7b8, 1.6); key.position.set(3, 6, 6); scene.add(key);
  const rim = new T.DirectionalLight(0xffc870, 1.0); rim.position.set(-5, 4, -4); scene.add(rim);

  const M = (c, o = {}) => { const m = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6, metalness: 0 }, o)); m.color.convertSRGBToLinear(); if (m.emissive) m.emissive.convertSRGBToLinear(); return m };
  const fur = M(0xfbf8f1, { roughness: 0.85 }), black = M(0x16120f, { roughness: 0.75 }), coat = M(0x141414, { roughness: 0.45 }),
    shirt = M(0xffffff, { roughness: 0.5 }), vest = M(0x5a5048, { roughness: 0.55 }), wine = M(0x7a1e2c, { roughness: 0.4 }),
    gold = M(0xd9ab4a, { roughness: 0.25, metalness: 0.9 }), glove = M(0xffffff, { roughness: 0.4 }),
    glass = new T.MeshStandardMaterial({ color: new T.Color(0xdff0ff).convertSRGBToLinear(), transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.2 }),
    paper = M(0xf4e8cc, { roughness: 0.9 }), stache = M(0x1c140e, { roughness: 0.6 });
  const mesh = (g, m, x = 0, y = 0, z = 0, p) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); (p || root).add(o); return o };
  const S = (r, ws = 32, hs = 24) => new T.SphereGeometry(r, ws, hs);

  const root = new T.Group(); scene.add(root);
  const body = new T.Group(); root.add(body);

  // legs & feet
  const legs = [];
  for (const sx of [-1, 1]) {
    const leg = new T.Group(); leg.position.set(0.32 * sx, 0.75, 0); root.add(leg);
    mesh(new T.CylinderGeometry(0.2, 0.22, 0.6, 20), black, 0, -0.3, 0, leg);
    const shoe = mesh(S(0.27), M(0x0b0b0b, { roughness: 0.25, metalness: 0.3 }), 0, -0.62, 0.1, leg); shoe.scale.set(1, 0.6, 1.35);
    legs.push(leg);
  }
  // torso: coat, vest, shirt
  const torso = mesh(S(0.82, 36, 28), coat, 0, 1.35, 0, body); torso.scale.set(1, 1.05, 0.88);
  const vestM = mesh(S(0.62, 32, 24), vest, 0, 1.38, 0.3, body); vestM.scale.set(0.78, 1.0, 0.75);
  const shirtM = mesh(S(0.4, 28, 20), shirt, 0, 1.6, 0.5, body); shirtM.scale.set(0.8, 0.95, 0.55);
  for (const y of [1.15, 1.32, 1.49]) mesh(S(0.045, 12, 8), gold, 0, y, 0.77, body);
  // tails
  for (const sx of [-1, 1]) { const t = mesh(new T.BoxGeometry(0.32, 0.75, 0.08), coat, 0.2 * sx, 0.75, -0.58, body); t.rotation.x = 0.28; t.rotation.z = 0.08 * sx }
  // lapels
  for (const sx of [-1, 1]) { const l = mesh(new T.BoxGeometry(0.16, 0.62, 0.06), coat, 0.3 * sx, 1.55, 0.66, body); l.rotation.z = -0.38 * sx; l.rotation.x = -0.25 }
  // bow tie
  const bow = new T.Group(); bow.position.set(0, 1.9, 0.6); body.add(bow);
  for (const sx of [-1, 1]) { const w = mesh(new T.ConeGeometry(0.13, 0.24, 16), wine, 0.12 * sx, 0, 0, bow); w.rotation.z = (Math.PI / 2) * sx }
  mesh(S(0.07, 12, 8), wine, 0, 0, 0.02, bow);
  // pocket watch chain
  const chain = new T.CatmullRomCurve3([new T.Vector3(-0.28, 1.36, 0.72), new T.Vector3(-0.12, 1.22, 0.78), new T.Vector3(0.05, 1.3, 0.79)]);
  mesh(new T.TubeGeometry(chain, 20, 0.018, 6, false), gold, 0, 0, 0, body);

  // arms
  function arm(sx) {
    const sh = new T.Group(); sh.position.set(0.74 * sx, 1.72, 0); body.add(sh);
    const up = mesh(new T.CylinderGeometry(0.17, 0.15, 0.95, 18), coat, 0, -0.47, 0, sh);
    mesh(new T.CylinderGeometry(0.155, 0.155, 0.08, 18), shirt, 0, -0.95, 0, sh);
    const hand = new T.Group(); hand.position.set(0, -1.05, 0); sh.add(hand);
    mesh(S(0.19, 20, 16), glove, 0, 0, 0, hand);
    return { sh, hand };
  }
  const R = arm(-1), L = arm(1); // R = butler's right (viewer's left)

  // head
  const head = new T.Group(); head.position.set(0, 2.05, 0); body.add(head);
  const skull = mesh(S(1, 40, 32), fur, 0, 0.82, 0, head); skull.scale.set(1.08, 0.96, 0.98);
  for (const sx of [-1, 1]) { const e = mesh(S(0.32, 20, 16), black, 0.74 * sx, 1.62, -0.05, head); e.scale.set(1, 1, 0.7) }
  const eyes = [];
  for (const sx of [-1, 1]) {
    const patch = mesh(S(0.27, 24, 18), black, 0.36 * sx, 0.9, 0.82, head); patch.scale.set(0.95, 1.25, 0.45); patch.rotation.z = -0.45 * sx;
    const eye = new T.Group(); eye.position.set(0.36 * sx, 0.93, 0.93); head.add(eye);
    const w = mesh(S(0.1, 16, 12), M(0xffffff, { roughness: 0.2 }), 0, 0, 0, eye);
    mesh(S(0.065, 16, 12), M(0x050505, { roughness: 0.1 }), 0, 0, 0.05, eye);
    mesh(S(0.022, 8, 6), M(0xffffff, { emissive: 0xffffff }), 0.025, 0.03, 0.105, eye);
    eyes.push(eye);
  }
  const muzzle = mesh(S(0.34, 24, 18), fur, 0, 0.55, 0.88, head); muzzle.scale.set(1.25, 0.8, 0.7);
  const nose = mesh(S(0.1, 16, 12), black, 0, 0.66, 1.1, head); nose.scale.set(1.35, 0.85, 0.9);
  // mouth
  const mouth = new T.CatmullRomCurve3([new T.Vector3(-0.1, 0.42, 1.08), new T.Vector3(0, 0.38, 1.1), new T.Vector3(0.1, 0.42, 1.08)]);
  mesh(new T.TubeGeometry(mouth, 12, 0.014, 6, false), black, 0, 0, 0, head);
  // mustache (curled handlebar)
  const stacheG = new T.Group(); head.add(stacheG);
  for (const sx of [-1, 1]) {
    const c = new T.CatmullRomCurve3([
      new T.Vector3(0.02 * sx, 0.56, 1.1), new T.Vector3(0.18 * sx, 0.53, 1.07), new T.Vector3(0.36 * sx, 0.55, 1.0),
      new T.Vector3(0.5 * sx, 0.64, 0.92), new T.Vector3(0.52 * sx, 0.76, 0.9), new T.Vector3(0.44 * sx, 0.8, 0.94), new T.Vector3(0.4 * sx, 0.73, 0.97)]);
    const tg = new T.TubeGeometry(c, 40, 0.055, 10, false);
    mesh(tg, stache, 0, 0, 0, stacheG);
  }
  // monocle on butler's right eye (viewer's left)
  const mono = new T.Group(); mono.position.set(-0.36, 0.93, 1.0); head.add(mono);
  mesh(new T.TorusGeometry(0.19, 0.03, 12, 40), gold, 0, 0, 0, mono);
  mesh(new T.CircleGeometry(0.18, 32), glass, 0, 0, 0.005, mono);
  const monoChain = new T.CatmullRomCurve3([new T.Vector3(-0.54, 0.86, 0.98), new T.Vector3(-0.7, 0.45, 0.85), new T.Vector3(-0.62, 0.05, 0.75), new T.Vector3(-0.4, -0.25, 0.7)]);
  mesh(new T.TubeGeometry(monoChain, 30, 0.012, 6, false), gold, 0, 0, 0, head);

  // props
  const baton = new T.Group(); baton.visible = false; L.hand.add(baton);
  const bs = mesh(new T.CylinderGeometry(0.035, 0.022, 1.3, 10), M(0xfdfbf4), 0, -0.62, 0.12, baton); bs.rotation.x = -0.25;
  mesh(S(0.06, 12, 8), gold, 0, 0.0, 0.0, baton);
  const book = new T.Group(); book.visible = false; scene.add(book);
  for (const sx of [-1, 1]) {
    const pg = new T.Group(); pg.rotation.y = -0.35 * sx; book.add(pg);
    mesh(new T.BoxGeometry(0.58, 0.78, 0.04), wine, 0.29 * sx, 0, -0.01, pg);
    mesh(new T.BoxGeometry(0.52, 0.72, 0.03), paper, 0.29 * sx, 0, 0.02, pg);
    mesh(new T.BoxGeometry(0.36, 0.03, 0.01), gold, 0.29 * sx, 0.2, 0.04, pg);
    mesh(new T.BoxGeometry(0.3, 0.02, 0.01), M(0x8a6a2a), 0.29 * sx, 0.05, 0.04, pg);
    mesh(new T.BoxGeometry(0.3, 0.02, 0.01), M(0x8a6a2a), 0.29 * sx, -0.07, 0.04, pg);
  }
  book.position.set(0, 1.55, 1.25);
  const pad = new T.Group(); pad.visible = false; scene.add(pad);
  mesh(new T.BoxGeometry(0.62, 0.8, 0.05), paper, 0, 0, 0, pad);
  mesh(new T.BoxGeometry(0.62, 0.12, 0.06), wine, 0, 0.38, 0, pad);
  for (const y of [0.18, 0.04, -0.1, -0.24]) mesh(new T.BoxGeometry(0.44, 0.025, 0.01), M(0x8a6a2a), 0, y, 0.03, pad);
  const pen = new T.Group(); pen.visible = false; L.hand.add(pen);
  const pn = mesh(new T.CylinderGeometry(0.035, 0.015, 0.6, 8), gold, 0, -0.3, 0.12, pen); pn.rotation.x = -0.4;
  const watch = new T.Group(); watch.visible = false; scene.add(watch);
  const wc = mesh(new T.CylinderGeometry(0.24, 0.24, 0.07, 28), gold, 0, 0, 0, watch); wc.rotation.x = Math.PI / 2;
  mesh(new T.CircleGeometry(0.2, 28), M(0xfffdf5), 0, 0, 0.04, watch);
  const hh = mesh(new T.BoxGeometry(0.02, 0.12, 0.01), black, 0, 0.05, 0.05, watch); const mh = mesh(new T.BoxGeometry(0.015, 0.17, 0.01), black, 0.04, -0.03, 0.05, watch); mh.rotation.z = 1.2;
  mesh(new T.TorusGeometry(0.05, 0.015, 8, 16), gold, 0, 0.28, 0, watch);
  const glassP = new T.Group(); glassP.visible = false; R.hand.add(glassP);
  const bowl = mesh(new T.SphereGeometry(0.17, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.05, side: T.DoubleSide }), 0, 0.42, 0.1, glassP); bowl.rotation.x = Math.PI;
  mesh(new T.SphereGeometry(0.15, 20, 12, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), M(0x8a1424, { roughness: 0.2 }), 0, 0.42, 0.1, glassP);
  mesh(new T.CylinderGeometry(0.015, 0.015, 0.25, 8), glass, 0, 0.17, 0.1, glassP);
  mesh(new T.CylinderGeometry(0.1, 0.1, 0.015, 16), glass, 0, 0.05, 0.1, glassP);

  // ground shadow
  const sh = mesh(new T.CircleGeometry(0.95, 32), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28 }), 0, 0.02, 0, root);
  sh.rotation.x = -Math.PI / 2; sh.scale.set(1, 0.55, 1);

  /* ---------- animation ---------- */
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  const env = (p, a = 0.15, b = 0.85) => ease(p / a) * (1 - ease((p - b) / (1 - b))); // in/out envelope 0..1
  const cur = { rx: 0, rz: 0, lx: 0, lz: 0, rf: 0, lf: 0, hx: 0, hy: 0, hz: 0, bx: 0, by: 0, bz: 0, jy: 0 };
  let action = null, actT = 0, idleNext = 3, lastSect = '';
  const IDLE = ['wave', 'monocle', 'mustache', 'look', 'bow', 'toast'];
  let idleI = 0;
  const DUR = { wave: 2.4, monocle: 2.6, mustache: 2.6, look: 3, bow: 2.2, toast: 3, conduct: 4.5, present: 4, note: 4, watch: 3.2, read: 4.2, welcome: 2.6, hop: 1.2 };
  function play(name) { action = name; actT = 0 }


  function target(t) {
    const g = { rx: 0, rz: -0.18, lx: 0, lz: 0.18, rf: 0, lf: 0, hx: Math.sin(t * 0.7) * 0.03, hy: Math.sin(t * 0.45) * 0.12, hz: Math.sin(t * 0.9) * 0.03, bx: 0, by: 0, bz: Math.sin(t * 0.8) * 0.025, jy: 0 };
    baton.visible = book.visible = pad.visible = pen.visible = watch.visible = glassP.visible = false;
    if (!action) return g;
    const d = DUR[action], p = actT / d, e = env(p);
    const sw = Math.sin(actT * 9);
    switch (action) {
      case 'wave': g.lx = -2.6 * e; g.lz = 0.5 * e + sw * 0.25 * e; g.hz = -0.12 * e; g.hy = 0.15 * e; break;
      case 'monocle': g.rx = -2.2 * e; g.rz = 0.75 * e; g.hy = -0.1 * e; g.hx = -0.08 * e; mono.position.z = 1.0 + 0.04 * Math.sin(actT * 6) * e; break;
      case 'mustache': g.lx = -2.0 * e; g.lz = -0.62 * e; g.rx = -2.0 * e; g.rz = 0.62 * e; g.hx = -0.06 * e; stacheG.scale.x = 1 + 0.08 * Math.sin(actT * 8) * e; break;
      case 'look': g.hy = Math.sin(p * Math.PI * 2) * 0.6 * e; g.hx = -0.1 * e; g.rx = -0.4 * e; g.rz = 0.2 * e; break;
      case 'bow': case 'welcome': g.bx = 0.55 * e; g.hx = 0.15 * e; g.rx = -1.2 * e; g.rz = 0.9 * e; g.lz = 0.45 * e; if (action === 'welcome') { g.lx = -0.6 * e; g.lz = 0.9 * e } break;
      case 'toast': glassP.visible = true; g.rx = -1.5 * e - 0.6 * ease((p - 0.35) / 0.2) * (1 - ease((p - 0.7) / 0.1)); g.rz = 0.25 * e; g.hx = -0.12 * ease((p - 0.35) / 0.2) * e; break;
      case 'conduct': baton.visible = true; g.lx = -1.7 * e + Math.sin(actT * 6) * 0.45 * e; g.lz = 0.25 * e + Math.cos(actT * 6) * 0.35 * e; g.rx = -1.0 * e + Math.sin(actT * 3) * 0.25 * e; g.rz = -0.4 * e; g.hy = Math.sin(actT * 3) * 0.2 * e; g.hz = Math.sin(actT * 6) * 0.08 * e; g.bz = Math.sin(actT * 3) * 0.06 * e; g.jy = Math.abs(Math.sin(actT * 3)) * 0.06 * e; break;
      case 'present': book.visible = e > 0.3; g.rx = -1.25 * e; g.rz = 0.42 * e; g.lx = -1.25 * e; g.lz = -0.42 * e; g.hx = 0.12 * e; book.scale.setScalar(0.4 + 0.6 * e); book.rotation.x = -0.25; break;
      case 'read': book.visible = e > 0.3; g.rx = -1.25 * e; g.rz = 0.42 * e; g.lx = -1.25 * e; g.lz = -0.42 * e; g.hx = 0.22 * e; g.hy = Math.sin(actT * 1.5) * 0.18 * e; book.scale.setScalar(0.4 + 0.6 * e); book.rotation.x = -0.6; break;
      case 'note': pad.visible = pen.visible = true; g.rx = -1.3 * e; g.rz = 0.25 * e; g.lx = -1.25 * e + Math.sin(actT * 14) * 0.06 * e; g.lz = -0.3 * e + Math.sin(actT * 5) * 0.08 * e; g.hx = 0.25 * e; break;
      case 'watch': watch.visible = true; g.rx = -1.45 * e; g.rz = 0.3 * e; g.hx = 0.2 * e; g.hy = -0.1 * e; g.lz = 0.18; if (p > 0.6) { g.lx = -0.5 * e; } break;
      case 'hop': g.jy = Math.sin(p * Math.PI) * 0.45; g.lz = 0.8 * Math.sin(p * Math.PI); g.rz = -0.8 * Math.sin(p * Math.PI); break;
    }
    return g;
  }

  let blinkAt = 2, t0 = performance.now(), last = t0, running = true;
  let simT = 0;
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    step(dt, (now - t0) / 1000 + simT);
    requestAnimationFrame(frame);
  }
  function step(dt, t) {
    if (action) { actT += dt; if (actT > DUR[action]) { action = null; stacheG.scale.x = 1; mono.position.z = 1.0; idleNext = t + 4 + Math.random() * 3 } }
    else if (t > idleNext && !reduce) { play(IDLE[idleI++ % IDLE.length]) }
    const g = target(t), k = 1 - Math.pow(0.0008, dt);
    for (const n in cur) cur[n] = lerp(cur[n], g[n], k);
    R.sh.rotation.set(cur.rx, 0, cur.rz); L.sh.rotation.set(cur.lx, 0, cur.lz);
    head.rotation.set(cur.hx, cur.hy, cur.hz);
    body.rotation.set(cur.bx, 0, cur.bz);
    const breath = reduce ? 0 : Math.sin(t * 2.2) * 0.012;
    body.scale.set(1 + breath, 1 - breath * 0.5, 1 + breath);
    root.position.y = cur.jy; root.rotation.y = drag.on ? Math.max(-0.6, Math.min(0.6, drag.vx * 0.02)) : lerp(root.rotation.y, 0, k);
    legs.forEach((l, i) => l.rotation.x = drag.on ? Math.sin(t * 14 + i * Math.PI) * 0.35 : lerp(l.rotation.x, 0, k));
    // body-anchored book in front of chest
    book.position.set(0, 1.45 + cur.jy, 1.15);
    pad.position.set(-0.22, 1.45 + cur.jy, 1.15); pad.rotation.set(-0.35, 0.25, 0.1);
    watch.position.set(-0.45, 1.75 + cur.jy, 1.15); watch.rotation.set(-0.2, 0.3, 0);
    // blink
    const bl = t > blinkAt ? (t - blinkAt < 0.14 ? 0.1 : (blinkAt = t + 2.5 + Math.random() * 3, 1)) : 1;
    eyes.forEach(e => e.scale.y = bl);
    renderer.render(scene, cam);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) running = false; else if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame) } });

  /* ---------- placement & drag ---------- */
  const pos = store.get('pe-butler', null);
  function place(x, y) {
    const w = W(), h = H(), vw = innerWidth, vh = innerHeight;
    x = Math.max(4, Math.min(vw - w - 4, x)); y = Math.max(70, Math.min(vh - h - 4, y));
    wrap.style.left = x + 'px'; wrap.style.top = y + 'px'; wrap.style.right = 'auto'; wrap.style.bottom = 'auto';
    if (chat.classList.contains('open')) placeChat();
    return { x, y };
  }
  function defaultPos() { return { x: innerWidth - W() - 16, y: innerHeight - H() - 12 } }
  let p0 = pos ? { x: pos.x * innerWidth, y: pos.y * innerHeight } : defaultPos();
  place(p0.x, p0.y);
  addEventListener('resize', () => { const r = wrap.getBoundingClientRect(); place(r.left, r.top); renderer.setSize(W(), H()); cam.aspect = W() / H(); cam.updateProjectionMatrix() });

  const drag = { on: false, moved: false, sx: 0, sy: 0, ox: 0, oy: 0, vx: 0, lx: 0, id: null };
  wrap.addEventListener('pointerdown', e => {
    if (e.target.closest('.tip')) return;
    const r = wrap.getBoundingClientRect();
    Object.assign(drag, { on: true, moved: false, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, lx: e.clientX, vx: 0, id: e.pointerId });
    wrap.setPointerCapture(e.pointerId);
  });
  wrap.addEventListener('pointermove', e => {
    if (!drag.on || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) > 6) { drag.moved = true; wrap.classList.add('drag') }
    if (drag.moved) { drag.vx = lerp(drag.vx, e.clientX - drag.lx, 0.5); drag.lx = e.clientX; place(drag.ox + dx, drag.oy + dy) }
  });
  const end = e => {
    if (!drag.on) return; drag.on = false; wrap.classList.remove('drag');
    if (drag.moved) { const r = wrap.getBoundingClientRect(); store.set('pe-butler', { x: r.left / innerWidth, y: r.top / innerHeight }); play('hop') }
    else toggleChat();
  };
  wrap.addEventListener('pointerup', end);
  wrap.addEventListener('pointercancel', () => { drag.on = false; wrap.classList.remove('drag') });
  wrap.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleChat() }
    const step = e.shiftKey ? 60 : 20, r = wrap.getBoundingClientRect();
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (mv) { e.preventDefault(); const q = place(r.left + mv[0], r.top + mv[1]); store.set('pe-butler', { x: q.x / innerWidth, y: q.y / innerHeight }) }
  });

  let tipTimer;
  function say(text, ms = 3200) { tip.textContent = text; tip.classList.add('show'); clearTimeout(tipTimer); tipTimer = setTimeout(() => tip.classList.remove('show'), ms) }

  /* ---------- section reactions ---------- */
  const SECT = {
    top: ['welcome', '歡迎光臨熊貓的釀酒莊園！'],
    music: ['conduct', '今晚的樂章，由我為您指揮。'],
    menu: ['present', '這是莊園的菜單，請慢慢挑選。'],
    reserve: ['watch', '想幾點光臨呢？我為您留位。'],
    order: ['note', '點好了嗎？我替您記下來。'],
    book: ['read', '紙本菜單也很美，請翻閱。']
  };
  const io = new IntersectionObserver(es => {
    for (const en of es) {
      if (!en.isIntersecting) continue;
      const id = en.target.id;
      if (id === lastSect || !SECT[id]) continue;
      lastSect = id; play(SECT[id][0]); if (!chat.classList.contains('open')) say(SECT[id][1]);
    }
  }, { threshold: 0.35 });
  Object.keys(SECT).forEach(id => { const el = document.getElementById(id); if (el) io.observe(el) });

  /* ---------- chat ---------- */
  function placeChat() {
    if (chatGeo) { const g = clampChat(0, 0, chatGeo.w, chatGeo.h); chat.style.width = g.w + 'px'; chat.style.height = g.h + 'px'; chat.style.maxHeight = 'none' }
    if (chatPin) { const g = clampChat(chatPin.x, chatPin.y, chat.offsetWidth, chat.offsetHeight); applyChat({ x: g.x, y: g.y }); return }
    const r = wrap.getBoundingClientRect(), cw = chat.offsetWidth || 340, ch = chat.offsetHeight || 420;
    let x = r.left + r.width / 2 > innerWidth / 2 ? r.left - cw - 8 : r.right + 8;
    if (x < 8 || x + cw > innerWidth - 8) x = Math.max(8, Math.min(innerWidth - cw - 8, r.left + r.width / 2 - cw / 2));
    let y = Math.max(72, Math.min(innerHeight - ch - 8, r.bottom - ch));
    if (innerWidth < 600) y = Math.max(72, r.top - ch - 6) < 72 ? Math.min(innerHeight - ch - 8, r.bottom + 6) : r.top - ch - 6;
    chat.style.left = x + 'px'; chat.style.top = Math.max(72, y) + 'px';
  }
  let greeted = false, chatPin = null, chatGeo = null;
  function toggleChat(force) {
    const open = force ?? !chat.classList.contains('open');
    chat.classList.toggle('open', open);
    if (open) {
      placeChat(); tip.classList.remove('show'); requestAnimationFrame(grow);
      if (!greeted) { greeted = true; botSay(greeting()); play('bow') }
      setTimeout(() => chat.querySelector('textarea').focus({ preventScroll: true }), 50);
    }
  }
  chat.querySelector('header button').addEventListener('click', () => toggleChat(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && chat.classList.contains('open')) toggleChat(false) });

  function add(cls, html) { const d = document.createElement('div'); d.className = 'm ' + cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d }
  function botSay(o) {
    if (typeof o === 'string') o = { text: o };
    let h = esc(o.text);
    if (o.items) h += o.items.map(x => `<div class="opt"><span>${esc(x.zh)}<em>NT$ ${x.price.toLocaleString()}</em></span>${x.out ? '<span>目前售完</span>' : `<button type="button" data-badd="${esc(x.id)}">加入</button>`}</div>`).join('');
    if (o.go) h += '<div>' + o.go.map(([label, act]) => `<button type="button" class="go" data-bgo="${esc(act)}">${esc(label)}</button>`).join('') + '</div>';
    add('b', h);
    if (o.act) play(o.act);
  }
  log.addEventListener('click', e => {
    const a = e.target.closest('[data-badd]'); if (a && window.PE) { PE.add(a.dataset.badd); play('toast'); a.textContent = '已加入'; return }
    const g = e.target.closest('[data-bgo]'); if (g) run(g.dataset.bgo);
  });
  const QUICK = ['今晚聽什麼音樂？', '推薦一杯清爽的酒', '我想訂位', '有什麼招牌料理？', '下午茶', '音樂套餐'];
  chat.querySelector('.chips').innerHTML = QUICK.map(q => `<button type="button">${q}</button>`).join('');
  chat.querySelector('.chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(b.textContent) });
  chat.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const i = chat.querySelector('textarea'); const v = i.value.trim(); if (!v) return; i.value = ''; grow(); ask(v) });
  const ta = chat.querySelector('textarea');
  let taManual = store.get('pe-bchat-ta', null);
  const taMax = () => Math.max(60, chat.clientHeight * 0.7);
  function grow() {
    if (taManual) { const h = Math.max(42, Math.min(taMax(), taManual)); ta.style.height = (ta.value ? Math.max(h, Math.min(ta.scrollHeight + 2, taMax())) : h) + 'px'; return }
    if (!ta.value) { ta.style.height = ''; return }
    ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 2, chat.clientHeight * 0.4) + 'px';
  }
  ta.addEventListener('input', grow);
  /* drag grip above the input: pull up to enlarge, down to shrink; double-click resets */
  const tg = chat.querySelector('.tgrip');
  tg.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation(); try { tg.setPointerCapture(e.pointerId) } catch (_) {} tg.classList.add('on');
    const y0 = e.clientY, h0 = ta.getBoundingClientRect().height;
    const mv = ev => { const h = Math.round(Math.max(42, Math.min(taMax(), h0 + (y0 - ev.clientY)))); ta.style.height = h + 'px'; taManual = h };
    const up = () => { tg.classList.remove('on'); tg.removeEventListener('pointermove', mv); tg.removeEventListener('pointerup', up); tg.removeEventListener('pointercancel', up); store.set('pe-bchat-ta', taManual) };
    tg.addEventListener('pointermove', mv); tg.addEventListener('pointerup', up); tg.addEventListener('pointercancel', up);
  });
  tg.addEventListener('dblclick', () => { taManual = null; store.set('pe-bchat-ta', null); grow() });
  tg.addEventListener('keydown', e => { if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; e.preventDefault(); taManual = Math.max(42, Math.min(taMax(), ta.getBoundingClientRect().height + (e.key === 'ArrowUp' ? 24 : -24))); store.set('pe-bchat-ta', taManual); grow() });
  tg.tabIndex = 0;
  /* keep the whole panel on screen when its content (greeting, bigger input) makes it taller */
  if (window.ResizeObserver) new ResizeObserver(() => { if (!chat.classList.contains('open')) return; const r = chat.getBoundingClientRect(); if (r.bottom > innerHeight - 8) chat.style.top = Math.max(72, innerHeight - r.height - 8) + 'px' }).observe(chat);
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); chat.querySelector('form').requestSubmit() } });

  /* ---------- chat panel: drag by header, resize by edges ---------- */
  function clampChat(x, y, w, h) {
    w = Math.max(280, Math.min(innerWidth - 16, w)); h = Math.max(300, Math.min(innerHeight - 80, h));
    x = Math.max(8, Math.min(innerWidth - w - 8, x)); y = Math.max(72, Math.min(innerHeight - h - 8, y));
    return { x, y, w, h };
  }
  function applyChat(g) {
    chat.style.left = g.x + 'px'; chat.style.top = g.y + 'px';
    if (g.w) { chat.style.width = g.w + 'px'; chat.style.height = g.h + 'px'; chat.style.maxHeight = 'none' }
  }
  const saved = store.get('pe-bchat', null);
  if (saved && saved.w) chatGeo = { w: saved.w * innerWidth, h: saved.h * innerHeight };
  if (saved && saved.x != null) chatPin = { x: saved.x * innerWidth, y: saved.y * innerHeight };
  function saveChat() {
    const r = chat.getBoundingClientRect();
    store.set('pe-bchat', { x: chatPin ? r.left / innerWidth : null, y: chatPin ? r.top / innerHeight : null, w: chatGeo ? r.width / innerWidth : null, h: chatGeo ? r.height / innerHeight : null });
  }
  const hd = chat.querySelector('header'), mv = { on: false };
  hd.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    const r = chat.getBoundingClientRect();
    Object.assign(mv, { on: true, id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top });
    hd.setPointerCapture(e.pointerId); chat.classList.add('moving'); e.preventDefault();
  });
  hd.addEventListener('pointermove', e => {
    if (!mv.on || e.pointerId !== mv.id) return;
    const r = chat.getBoundingClientRect();
    const g = clampChat(mv.ox + e.clientX - mv.sx, mv.oy + e.clientY - mv.sy, r.width, r.height);
    chatPin = { x: g.x, y: g.y }; applyChat({ x: g.x, y: g.y });
  });
  const mvEnd = () => { if (!mv.on) return; mv.on = false; chat.classList.remove('moving'); saveChat() };
  hd.addEventListener('pointerup', mvEnd); hd.addEventListener('pointercancel', mvEnd);
  hd.addEventListener('dblclick', e => { if (e.target.closest('button')) return; chatPin = null; chatGeo = null; chat.style.width = chat.style.height = chat.style.maxHeight = ''; store.set('pe-bchat', null); placeChat() });

  chat.querySelectorAll('.rz').forEach(h => {
    const dir = h.className.split(' ')[1], st = { on: false };
    h.addEventListener('pointerdown', e => {
      const r = chat.getBoundingClientRect();
      Object.assign(st, { on: true, id: e.pointerId, sx: e.clientX, sy: e.clientY, r });
      h.setPointerCapture(e.pointerId); chat.classList.add('sizing'); e.preventDefault();
    });
    h.addEventListener('pointermove', e => {
      if (!st.on || e.pointerId !== st.id) return;
      const dx = e.clientX - st.sx, dy = e.clientY - st.sy, r = st.r;
      let x = r.left, y = r.top, w = r.width, hh = r.height;
      if (dir.includes('e')) w = r.width + dx;
      if (dir.includes('s')) hh = r.height + dy;
      if (dir.includes('w')) { w = r.width - dx; }
      if (dir.includes('n')) { hh = r.height - dy; }
      w = Math.max(280, Math.min(innerWidth - 16, w)); hh = Math.max(300, Math.min(innerHeight - 80, hh));
      if (dir.includes('w')) x = r.right - w;
      if (dir.includes('n')) y = r.bottom - hh;
      const g = clampChat(x, y, w, hh);
      chatGeo = { w: g.w, h: g.h }; chatPin = { x: g.x, y: g.y }; applyChat(g); grow();
    });
    const done = () => { if (!st.on) return; st.on = false; chat.classList.remove('sizing'); saveChat(); log.scrollTop = log.scrollHeight };
    h.addEventListener('pointerup', done); h.addEventListener('pointercancel', done);
  });

  function run(act) {
    if (!window.PE) return;
    const [k, v] = act.split(':');
    if (k === 'go') PE.go(v);
    if (k === 'ch2') { PE.chapter2(v); PE.go('menu') }
    if (k === 'vol') { PE.vol(+v); PE.go('menu') }
    if (k === 'q1') { PE.search(v, 1); PE.go('menu') }
    if (k === 'q2') { PE.search(v, 2); PE.go('menu') }
  }
  const pick = (arr, n) => arr.slice().sort(() => Math.random() - 0.5).slice(0, n);
  function today() {
    if (!window.PE) return null;
    const d = new Date(), k = PE.styleOn(d), s = PE.STYLES[k];
    return { d, s, name: PE.DAYNAME[d.getDay()][0] };
  }
  function greeting() {
    const h = new Date().getHours();
    const hi = h < 11 ? '早安' : h < 17 ? '午安' : '晚安';
    const td = today();
    return { text: `${hi}，我是莊園的管家寶伯。${td ? `今天是「${td.name}」，演奏${td.s.zh}。` : ''}\n想聽音樂、找酒、看菜，或是訂位，都可以直接告訴我。` };
  }
  const FLAV = { 清爽: ['清爽', '清新', '爽口', '氣泡', '夏天', '不甜'], 花果: ['花', '果', '水果', '莓', '蘋果'], 木質: ['木', '桶', '熟成', '醇厚'], 煙燻: ['煙燻', '泥煤', '煙'], 苦甜: ['苦', '苦甜'], 辛香: ['辣', '辛', '香料', '薑'], 奶香: ['奶', '甜點', '綿密', '咖啡'] };

  function answer(q) {
    const s = q.toLowerCase();
    const has = (...w) => w.some(x => s.includes(x.toLowerCase()));
    const P = window.PE;
    if (has('你好', '嗨', 'hello', 'hi', '哈囉', '您好')) return greeting();
    if (has('謝謝', '感謝', 'thank')) return { text: '這是我的榮幸。祝您有個美好的夜晚。', act: 'bow' };
    if (has('你是誰', '名字', '管家')) return { text: '我是莊園管家寶伯，戴著單邊眼鏡、留著八字鬍，負責為每位客人帶路。', act: 'mustache' };
    if (has('訂位', '預約', '位子', '座位', '訂桌', '幾位', '包廂')) return { text: '莊園每日有三個場次：14:30 午茶、18:30 晚宴、22:00 酒廊。我帶您到訂位處，選好日期和場次後，在本頁的莊園預約系統送出即可。', act: 'watch', go: [['前往訂位', 'go:reserve'], ['開啟預約系統', 'go:order']], then: 'go:reserve' };
    if (has('營業', '幾點', '時間', '場次', '開門', '打烊')) return { text: '莊園每日三個場次：\n14:30 午茶場\n18:30 晚宴場\n22:00 酒廊場（深夜限定餐點 22:00 後供應）', act: 'watch', go: [['看場次與訂位', 'go:reserve']] };
    if (has('結帳', '點餐清單', '購物車', '送出', '我點的')) return { text: '您的點餐清單在這裡，旁邊就是莊園預約系統，可以對照清單直接訂位點餐。', act: 'note', go: [['查看點餐清單', 'go:order']], then: 'go:order' };
    if (has('音樂', '今晚', '樂章', '爵士', '巴洛克', '洛可可', '古典', '輕音樂', '演奏', '表演')) {
      const td = today();
      return { text: td ? `今天是「${td.name}」，演奏${td.s.zh}。\n${td.s.desc}\n${td.s.pair}` : '每天的音樂都不同，有爵士、巴洛克與洛可可、輕音樂。', act: 'conduct', go: [['看本週樂章', 'go:music']], then: 'go:music' };
    }
    if (has('下午茶', '午茶', '三層')) return { text: '莊園的皇家三層架下午茶，最適合 14:30 的午茶場。目前供應與價格如下：', act: 'toast', items: P ? P.ITEMS.filter(x => x.sec === 'tea') : null, then: 'ch2:tea' };
    if (has('套餐', '月光', '狂想', '交響', '愛之夢')) return { text: '五款音樂主題套餐，從序曲、主樂章到終曲，一套就是一首曲子。', act: 'present', items: P ? P.ITEMS.filter(x => x.sec === 'set').slice(0, 5) : null, then: 'ch2:set' };
    if (has('甜點', '蛋糕', '提拉米蘇', '布蕾')) return { text: '終曲與安可，莊園的甜點：', act: 'present', items: P ? P.ITEMS.filter(x => x.sec === 'dessert' && x.note.includes('★')) : null, then: 'ch2:dessert' };
    if (has('深夜', '宵夜', '酒廊')) return { text: '22:00 後的深夜酒廊，有適合配酒的小點：', act: 'toast', items: P ? pick(P.ITEMS.filter(x => x.sec === 'late'), 4) : null, then: 'ch2:late' };
    if (has('招牌', '必點', '推薦菜', '主廚')) return { text: '主廚推薦的莊園招牌料理：', act: 'present', items: P ? pick(P.ITEMS.filter(x => x.sec === 'sig'), 4) : null, then: 'ch2:sig' };
    if (has('分享', '兩個人', '雙人', '拼盤')) return { text: '兩人分享的室內樂餐盤：', act: 'present', items: P ? P.ITEMS.filter(x => x.sec === 'share') : null, then: 'ch2:share' };
    if (has('吃', '餐點', '食物', '料理', '主餐', '肚子', '餓')) return { text: '第二冊《歐陸佳餚盛宴》有 ' + (P ? P.ITEMS.filter(x => x.food).length : 102) + ' 道料理。先為您推薦幾道：', act: 'present', items: P ? pick(P.ITEMS.filter(x => x.food && x.note && x.note.includes('★')), 4) : null, then: 'vol:2' };
    if (has('畫冊', '紙本', '原始菜單', '翻閱')) return { text: '兩冊紙本菜單都在菜單畫冊，就在預約系統旁邊，可以像真的書一樣一頁頁翻，按「放大閱讀」看細節。', act: 'read', go: [['看菜單畫冊', 'go:book']], then: 'go:book' };
    // drinks by flavor
    const fl = Object.keys(FLAV).find(f => FLAV[f].some(w => s.includes(w)));
    if (fl && P && has('酒', '喝', '推薦', '調酒', '來一杯', fl)) {
      const pool = P.ITEMS.filter(x => !x.food && x.flav && x.flav.includes(fl));
      return { text: `${fl}風味的酒，我推薦這幾杯：`, act: 'toast', items: pick(pool, 3) };
    }
    if (has('酒', '喝', '調酒', '雞尾酒', '推薦')) {
      return { text: '想喝什麼風味呢？清爽、花果、木質、煙燻、苦甜、辛香、奶香都有。先推薦莊園招牌：', act: 'toast', items: P ? P.ITEMS.filter(x => x.sec === 'signature') : null };
    }
    if (has('菜單', '酒單', 'menu')) return { text: '莊園菜單分兩冊：第一冊是世界美酒，第二冊是歐陸佳餚。', act: 'present', go: [['第一冊 美酒', 'vol:1'], ['第二冊 佳餚', 'vol:2']], then: 'go:menu' };
    // item search
    if (P) {
      const words = s.replace(/[，。？！?!,.\s]+/g, ' ').trim();
      let hits = P.ITEMS.filter(x => (x.zh + x.en + x.ing).toLowerCase().includes(words));
      if (!hits.length && words.length >= 2) {
        const parts = []; for (let i = 0; i < words.length - 1; i++) parts.push(words.slice(i, i + 2));
        const sc = P.ITEMS.map(x => [x, parts.filter(w => (x.zh + x.ing).includes(w)).length]).filter(a => a[1] > 0).sort((a, b) => b[1] - a[1]);
        hits = sc.slice(0, 4).map(a => a[0]);
      }
      if (hits.length) return { text: `找到 ${hits.length > 4 ? '這些' : hits.length + ' 項'}相關的品項：`, act: 'present', items: hits.slice(0, 4) };
    }
    return { text: '抱歉，這個我還不太懂。您可以問我：今晚的音樂、推薦一杯酒、招牌料理、下午茶，或是我想訂位。', act: 'look' };
  }
  function ask(q) {
    add('u', esc(q));
    const a = answer(q);
    setTimeout(() => { botSay(a); if (a.then) setTimeout(() => run(a.then), 450) }, 280);
  }

  window.__butler = { play, sim(name, secs) { play(name); const t = (performance.now() - t0) / 1000; for (let i = 0; i < secs * 60; i++) { simT += 1 / 60; step(1 / 60, t + simT) } } };
  /* ---------- start ---------- */
  requestAnimationFrame(frame);
  setTimeout(() => { if (!chat.classList.contains('open')) say('我是管家寶伯，點我聊聊吧！', 4200) }, 1600);
})();
