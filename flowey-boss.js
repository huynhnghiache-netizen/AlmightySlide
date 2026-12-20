/* =====================================================================
   OMEGA FLOWEY – trận boss của minigame Flowey (slide95-sans.html)
   - Hình Omega + các đòn tấn công lấy từ video boss fight (assets/fb-*.mp4); bị đánh thì hiện vết thương dính máu, hai tay rung
   - Câu hỏi lấy từ quiz-data.js (BOSS): đúng = đánh boss, sai = boss đánh trái tim
   - Giao tiếp với trang chính qua đối tượng `api` (xem floGame trong slide95-sans.html)
   ===================================================================== */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const A = (n) => 'assets/' + n;
  const rnd = (n) => Math.floor(Math.random() * n);
  const SC = 0.76, OX = 275, OY = 36;                      // cảnh Omega (960x720) thu nhỏ 0.76, đặt ở giữa màn hình
  const HEART_S = [480, 548];                               // vị trí DUY NHẤT của trái tim (toạ độ cảnh), ngay dưới ngà Omega
  const HX = OX + HEART_S[0] * SC, HY = OY + HEART_S[1] * SC;   // ... và trên màn hình
  const MAN = { rootL: [3, 4, 264, 171], rootR: [684, 4, 267, 171], armL: [3, 175, 295, 538], armR: [662, 175, 290, 541], tusks: [385, 345, 191, 163], tv: [392, 48, 178, 140] };   // khung bao của từng bộ phận (đã tách đúng hình bằng nhãn điểm ảnh)
  const NOPT = { 5: 4, 4: 5, 3: 7, 2: 8, 1: 10 };          // số đáp án theo số thanh máu còn lại của boss
  const ATT = {                                             // 3 đòn đáng giá nhất; mỗi đòn là LỚP ĐÒN RIÊNG (đã tách khỏi thân bằng màu), phủ lên Omega đang idle. hit = giây đòn phủ lên chỗ tim (đã đo)
    fire: { f: 'fb-a-fire', hit: 1.4, dur: 2.2, ov: 1 },
    seeds: { f: 'fb-a-seeds', hit: 1.9, dur: 3.0, ov: 1 },
    vines: { f: 'fb-a-vines', hit: 0.6, dur: 5.5, ov: 1 }
  };

  const SOUND = { slash: 'sfx-fb-slash.mp3', yowl: 'sfx-omega-yowl.mp3', alarm: 'sfx-omega-alarm.mp3', bomb: 'sfx-bomb.mp3', dmg: 'sfx-dmg.mp3', black: 'sfx-fb-black.mp3', start: 'sfx-fb-start.mp3', souls: 'sfx-omega-souls.mp3', evil: 'sfx-flo-evil.mp3' };
  const HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  const SWORD_SVG = (c) => '<svg viewBox="0 0 16 48" width="30" height="90" shape-rendering="crispEdges"><path d="M8 0 L12 28 H4Z" fill="' + (c || '#e8f2ff') + '" stroke="#fff" stroke-width="1"/><rect x="1" y="28" width="14" height="4" fill="#f5c542"/><rect x="6" y="32" width="4" height="11" fill="#8b5a2b"/><rect x="5" y="43" width="6" height="4" fill="#f5c542"/></svg>';
  const SHIELD_SVG = '<svg viewBox="0 0 16 16" width="34" height="34" shape-rendering="crispEdges"><path d="M2 1 H14 V8 Q14 13 8 15 Q2 13 2 8Z" fill="#2e6fe0" stroke="#fff" stroke-width="1.3"/><path d="M8 3 V12 M4 7 H12" stroke="#fff" stroke-width="1.6"/></svg>';
  let R = null;                                             // trạng thái trận đang chạy
  let built = false, cssDone = false;
  const blobs = {}; let warmP = null;

  const CSS = `
  #boss { position: absolute; inset: 0; z-index: 8; pointer-events: none; display: none; }
  #boss * { box-sizing: border-box; }
  #bsScene { position: absolute; left: ${OX}px; top: ${OY}px; width: 960px; height: 720px; transform: scale(${SC}); transform-origin: 0 0; }
  #bsClip { position: absolute; left: 0; top: 0; width: 960px; height: 720px; opacity: 0; transition: opacity .18s; background: #000; }
  #bsBody { position: absolute; left: 0; top: 0; width: 960px; height: 720px; transition: opacity .18s; background: #000; }
  #bsGL { position: absolute; left: 0; top: 0; width: 960px; height: 720px; display: none; background: #000; transition: opacity .18s; }
  #bsScene #bsClip.ov { visibility: visible !important; mix-blend-mode: screen; z-index: 1; background: transparent; }
  #bsScene.gl #bsGL { display: block; } #bsScene.gl #bsBody, #bsScene.gl #bsClip { visibility: hidden; }
  #bsTv, #bsDeb div { position: absolute; image-rendering: auto; }
  #bsWound { position: absolute; left: 0; top: 0; width: 960px; height: 720px; pointer-events: none; }
     /* che đúng hình dạng bộ phận đã rớt (không che khối vuông) */
  #bsTv { display: none; }
  #bsVig { position: absolute; inset: 0; box-shadow: inset 0 0 55px 32px #000; pointer-events: none; }
  #bsTv { image-rendering: pixelated !important; }
  #bsDeb { position: absolute; inset: 0; pointer-events: none; }
  /* thanh máu boss */
  #bsHp { position: absolute; left: 380px; top: 8px; width: 520px; opacity: 0; transition: opacity .6s; }
  #bsHp .nm { font: 11px 'Press Start 2P', monospace; color: #ff9a9a; letter-spacing: 1px; margin-bottom: 4px; text-shadow: 2px 2px 0 #000; }
  #bsHp .segs { display: flex; gap: 6px; }
  #bsHp .seg { flex: 1; height: 18px; background: #1d0c0c; border: 3px solid #ddd; position: relative; overflow: hidden; }
  #bsHp .seg i { position: absolute; left: 0; top: 0; bottom: 0; width: 100%; background: linear-gradient(#5bff5b, #1fae2b); transition: width .9s linear; }
  /* trạng thái người chơi */
  #bsPl { position: absolute; right: 16px; top: 10px; width: 232px; opacity: 0; transition: opacity .6s; pointer-events: auto; }
  #bsPl .lb { font: 10px 'Press Start 2P', monospace; color: #ffd0d0; margin-bottom: 6px; text-shadow: 2px 2px 0 #000; }
  #bsHearts { display: flex; gap: 6px; margin-bottom: 12px; flex-wrap: wrap; }
  #bsHearts canvas { width: 34px; height: 34px; image-rendering: pixelated; }
  .bsItem { display: flex; align-items: center; gap: 10px; width: 100%; margin-bottom: 8px; padding: 6px 10px; background: rgba(12,6,2,.85); border: 4px solid #ffd23c; color: #fff; font: 11px/1.5 'Press Start 2P', monospace; cursor: pointer; text-align: left; box-shadow: 0 0 14px rgba(255,210,60,.35); }
  .bsItem svg { flex: none; }
  .bsItem b { display: block; color: #ffd23c; font-size: 10px; }
  .bsItem:hover:not(.used) { background: rgba(60,40,6,.9); transform: translateY(-2px); }
  .bsItem.armed { border-color: #5dff7a; box-shadow: 0 0 20px #5dff7a; animation: bsArm .5s steps(2) infinite; }
  .bsItem.used { border-color: #555; color: #777; box-shadow: none; cursor: default; filter: grayscale(1); opacity: .55; }
  .bsItem.used b { color: #777; }
  @keyframes bsArm { 50% { transform: translateY(-3px) } }
  #bsLeg { position: absolute; left: 14px; top: 96px; width: 226px; font: 9px/1.9 'Press Start 2P', monospace; color: rgba(255,255,255,.5); opacity: 0; transition: opacity .6s; }
  /* khung câu hỏi: gỗ + rễ cây */
  #bsPanel { position: absolute; left: 150px; right: 150px; top: 474px; bottom: 6px; padding: 6px 22px 6px; background: linear-gradient(180deg, #1c1208 0%, #120b05 100%); border: 7px solid #5a3b1d; box-shadow: 0 0 0 4px #000, inset 0 0 40px rgba(0,0,0,.8), 0 0 30px rgba(20,60,10,.35); display: none; pointer-events: auto; transform-origin: 50% 100%; }
  #bsPanel.in { animation: bsPin .3s steps(4); } @keyframes bsPin { from { transform: translateY(60px); opacity: 0 } to { transform: none; opacity: 1 } }
  #bsPanel.out { animation: bsPout .25s steps(3) forwards; } @keyframes bsPout { to { transform: translateY(80px); opacity: 0 } }
  #bsQ { position: relative; z-index: 2; font: 14px/1.5 'Press Start 2P', monospace; color: #f2e8d0; margin-bottom: 6px; text-shadow: 2px 2px 0 #000; height: 24px; overflow: hidden; white-space: nowrap; }
  #bsQ span { color: #ffd23c; }
  #bsOpts { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 14px; position: relative; z-index: 2; }
  .bsOpt { display: flex; align-items: center; gap: 12px; padding: 0 12px; height: 33px; background: #0a0603; color: #fff; border: 4px solid #8b6a3a; font: bold 17px 'Courier New', monospace; cursor: pointer; text-align: left; }
  .bsOpt b { font: 12px 'Press Start 2P', monospace; color: #ffd23c; width: 20px; }
  .bsOpt:hover:not(.lock) { border-color: #ffd23c; background: #1d1507; }
  .bsOpt.good { border-color: #5dff7a; background: #07260d; } .bsOpt.bad { border-color: #ff4455; background: #2a060b; } .bsOpt.lock { cursor: default; }
  #bsOpts.few .bsOpt { height: 46px; font-size: 20px; }
  #bsSay { position: absolute; left: 22px; right: 22px; bottom: 8px; font: 10px 'Press Start 2P', monospace; color: #ff8a8a; text-align: center; display: none; }
  #bsRoots { position: absolute; inset: -34px -60px -10px -60px; width: calc(100% + 120px); height: calc(100% + 44px); pointer-events: none; z-index: 1; }
  #bsSide { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 1s; }
  /* trái tim người chơi: đứng yên một chỗ, không khung */
  #bsHeart { position: absolute; left: 640px; top: 360px; width: 32px; height: 32px; margin: -16px 0 0 -16px; image-rendering: pixelated; display: none; z-index: 6; transition: left 1.2s ease-in-out, top 1.2s ease-in-out; filter: drop-shadow(0 0 8px rgba(255,30,30,.9)); }
  #bsHeart canvas { width: 100%; height: 100%; image-rendering: pixelated; display: block; }
  #bsHeart.beat canvas { animation: hbeat 1s ease-in-out infinite; } @keyframes hbeat { 50% { transform: scale(1.14) } }
  .hshard { position: absolute; width: 9px; height: 9px; background: #ff1a1a; z-index: 7; pointer-events: none; }
  #bsFx { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
  #bsFx .ft { position: absolute; font: 22px 'Press Start 2P', monospace; text-shadow: 3px 3px 0 #000; transform: translate(-50%, 0); animation: ftUp 1s ease-out forwards; white-space: nowrap; }
  @keyframes ftUp { 0% { opacity: 0; margin-top: 10px } 15% { opacity: 1 } 100% { opacity: 0; margin-top: -70px } }
  #bsFx .sw { position: absolute; transform-origin: 50% 50%; filter: drop-shadow(0 0 8px #fff); }
  #bsFx .sl { position: absolute; height: 6px; background: #fff; box-shadow: 0 0 14px 3px #fff, 0 0 30px 6px rgba(160,220,255,.8); transform-origin: 0 50%; }
  #bsFx .fl { position: absolute; border-radius: 50%; background: radial-gradient(circle, #fff 0%, rgba(255,255,255,.6) 35%, rgba(255,255,255,0) 70%); transform: translate(-50%, -50%); }
  #bsFlash { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; }
  #bsRed { position: absolute; inset: 0; pointer-events: none; opacity: 0; box-shadow: inset 0 0 160px 50px rgba(255,0,20,.7); }
  #bsAsk { position: absolute; inset: 0; background: rgba(0,0,0,.78); display: none; align-items: center; justify-content: center; flex-direction: column; gap: 18px; pointer-events: auto; z-index: 5; }
  #bsAsk .t { font: 16px/2 'Press Start 2P', monospace; text-align: center; color: #fff; max-width: 820px; }
  #bsAsk .row { display: flex; gap: 30px; }
  #bsAsk button { font: 18px 'Press Start 2P', monospace; background: #000; color: #fff; border: 6px solid #fff; padding: 18px 28px; cursor: pointer; }
  #bsAsk button:hover { border-color: #ffd23c; color: #ffd23c; }
  #stage.boss { --bg1: #000; --bg2: #000; --line: #c9a35f; --acc: #ffd23c; background: #000 !important; }
  #stage.boss::after { box-shadow: inset 0 0 220px 70px rgba(0,0,0,.9) !important; }
  #stage.boss #floBigW, #stage.boss #hud, #stage.boss #deco { display: none !important; }
  `;

  function injectCss() { if (cssDone) return; cssDone = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }

  // ---------- vẽ nhỏ ----------
  function heartCv(px, col) { const c = document.createElement('canvas'); c.width = 7 * px; c.height = 7 * px; const g = c.getContext('2d'); g.fillStyle = col; HEART.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'X') g.fillRect(x * px, y * px, px, px); })); return c; }
  function rootsSvg(w, h, seed) {                           // rễ cây đâm xuyên viền khung câu hỏi
    let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const paths = [];
    const root = (x0, y0, x1, y1, th) => {
      const mx = (x0 + x1) / 2 + (r() - .5) * 90, my = (y0 + y1) / 2 + (r() - .5) * 90;
      const d = 'M' + x0 + ' ' + y0 + ' Q' + mx + ' ' + my + ' ' + x1 + ' ' + y1;
      paths.push('<path d="' + d + '" stroke="#0b0602" stroke-width="' + (th + 5) + '" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="#4a3018" stroke-width="' + th + '" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="#7a5430" stroke-width="' + Math.max(1.5, th / 3) + '" fill="none" stroke-linecap="round" stroke-dasharray="8 10"/>');
      const bx = mx + (r() - .5) * 40, by = my + (r() - .5) * 40, ex = bx + (r() - .5) * 120, ey = by + (r() - .5) * 90;
      paths.push('<path d="M' + bx + ' ' + by + ' Q' + (bx + ex) / 2 + ' ' + (by - 14) + ' ' + ex + ' ' + ey + '" stroke="#3a2412" stroke-width="' + Math.max(3, th / 2) + '" fill="none" stroke-linecap="round"/>');
      paths.push('<polygon points="' + x1 + ',' + y1 + ' ' + (x1 + 9) + ',' + (y1 - 4) + ' ' + (x1 + 3) + ',' + (y1 + 9) + '" fill="#8fbf4a"/>');
    };
    root(-30, 10 + r() * 20, w * .18, 70 + r() * 20, 10); root(w * .3, -22, w * .34, 54, 8); root(w * .64, -20, w * .58, 44, 9);
    root(w + 30, 18, w * .82, 74, 11); root(w * .93, -18, w * .88, 40, 7); root(-26, h * .6, 40, h * .45, 9); root(w + 26, h * .7, w - 46, h * .55, 10);
    root(w * .1, h + 6, w * .16, h - 26, 7); root(w * .78, h + 6, w * .72, h - 30, 8);
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" preserveAspectRatio="none">' + paths.join('') + '</svg>';
  }

  // ---------- dựng giao diện ----------
  function build(api) {
    injectCss();
    if (built && $('boss')) return;
    built = true;
    const b = document.createElement('div'); b.id = 'boss';
    b.innerHTML =
      '<div id="bsSide"></div>' +
      '<div id="bsScene"><video id="bsBody" loop muted playsinline preload="auto" poster="' + A('fb-idle-poster.jpg') + '"></video><video id="bsClip" muted playsinline preload="auto"></video><canvas id="bsGL" width="960" height="720"></canvas>' +
      '<canvas id="bsTv" width="178" height="140" style="left:' + MAN.tv[0] + 'px;top:' + MAN.tv[1] + 'px;width:178px;height:140px"></canvas>' +
      '<canvas id="bsWound" width="960" height="720"></canvas>' +
      '<div id="bsVig"></div><div id="bsDeb"></div></div>' +
      '<div id="bsHp"><div class="nm">OMEGA FLOWEY</div><div class="segs">' + '<div class="seg"><i></i></div>'.repeat(5) + '</div></div>' +
      '<div id="bsLeg">RIGHT ANSWER<br>= HIT OMEGA<br><br>WRONG ANSWER<br>= HE HITS YOU<br><br>KEYS: A-J ANSWER<br>1 SHIELD, 2 SWORD</div>' +
      '<div id="bsPl"><div class="lb">YOUR HP</div><div id="bsHearts"></div>' +
      '<button class="bsItem" id="bsShield" type="button">' + SHIELD_SVG + '<span><b>[1] SHIELD</b>+1 HP</span></button>' +
      '<button class="bsItem" id="bsSword" type="button">' + SWORD_SVG().replace('width="30" height="90"', 'width="22" height="44"') + '<span><b>[2] SWORD</b>X2 DAMAGE</span></button></div>' +
      '<div id="bsPanel"><div id="bsQ"></div><div id="bsOpts"></div><div id="bsSay"></div><div id="bsRoots">' + rootsSvg(980, 270, 7) + '</div></div>' +
      '<div id="bsHeart"><canvas width="21" height="21"></canvas></div>' +
      '<div id="bsFx"></div><div id="bsRed"></div><div id="bsFlash"></div>' +
      '<div id="bsAsk"><div class="t" id="bsAskT"></div><div class="row"><button id="bsYes" type="button"></button><button id="bsNo" type="button"></button></div></div>';
    api.stage.appendChild(b);
    // rễ cây hai bên màn hình
    $('bsSide').innerHTML = '<svg viewBox="0 0 1280 720" width="1280" height="720" preserveAspectRatio="none">' + [11, 23, 37].map((sd, i) => rootsSvg(1280, 720, sd).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')).join('').replace(/stroke-width="(\d+(?:\.\d+)?)"/g, (m, w) => 'stroke-width="' + (w * 0.9) + '"') + '</svg>';
    $('bsSide').style.mixBlendMode = 'normal';
    $('bsSide').style.maskImage = $('bsSide').style.webkitMaskImage = 'linear-gradient(90deg, #000 0, #000 19%, transparent 26%, transparent 74%, #000 81%, #000 100%)';
    const cv = $('bsTv'); cv.getContext('2d').imageSmoothingEnabled = false;
    const hc = $('bsHeart').querySelector('canvas').getContext('2d'); hc.fillStyle = '#ff1a1a'; HEART.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'X') hc.fillRect(x * 3, y * 3, 3, 3); }));
  }

  // ---------- màn hình TV của Omega ----------
  const IMG = {};
  function loadImgs() { ['smile', 'red', 'blotch'].forEach((k) => { if (!IMG[k]) { const i = new Image(); i.onload = () => { if (R && R.tvMode === k) tv(k); }; i.src = A('fb-tv-' + k + '.png'); IMG[k] = i; } }); }
  function tv(kind) {
    R.tvMode = kind; clearInterval(R.tvT);
    const cv = $('bsTv'), g = cv.getContext('2d');
    cv.style.display = (kind === 'smile' || kind === 'blotch') ? 'none' : 'block';
    if (kind === 'smile' || kind === 'blotch') return;
    const noise = () => { const d = g.createImageData(178, 140); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < .5 ? 20 + rnd(60) : 150 + rnd(100); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); };
    if (kind === 'static' || kind === 'dead') {
      noise(); R.tvT = setInterval(() => { noise(); if (kind === 'dead') { g.strokeStyle = '#000'; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 0); g.lineTo(80, 60); g.lineTo(60, 90); g.lineTo(110, 140); g.moveTo(80, 60); g.lineTo(150, 40); g.stroke(); } }, 70);
    } else if (kind === 'warn') {
      g.fillStyle = '#000'; g.fillRect(0, 0, 178, 140); g.fillStyle = '#d3190c'; g.fillRect(14, 28, 150, 84); g.strokeStyle = '#ff6a3a'; g.lineWidth = 4; g.strokeRect(14, 28, 150, 84);
      g.fillStyle = '#ffb21e'; g.font = '16px "Press Start 2P", monospace'; g.textAlign = 'center'; g.fillText('WARNING', 89, 66);
      const h = heartCv(4, '#ff2a2a'); g.drawImage(h, 75, 76);
    } else { const im = IMG[kind]; g.fillStyle = '#000'; g.fillRect(0, 0, 178, 140); if (im && im.complete) g.drawImage(im, 0, 0); }
  }

  // ---------- video / âm thanh ----------
  function warm(api) {
    if (warmP) return warmP;
    const names = ['fb-idle', 'fb-appear', 'fb-a-fire', 'fb-a-seeds', 'fb-a-vines', 'fb-finale'];
    warmP = Promise.all(names.map((n) => fetch(A(n + '.mp4')).then((r) => r.blob()).then((bl) => { blobs[n] = URL.createObjectURL(bl); }).catch(() => {})));
    ['fb-label'].forEach((n) => { const i = new Image(); i.src = A(n + '.png'); });
    return warmP;
  }
  async function loadSounds(api) {
    if (!R.snd) R.snd = {};
    if (!api.ctx()) return;
    await Promise.all(Object.keys(SOUND).map((k) => R.snd[k] ? 0 : api.loadBuf(A(SOUND[k])).then((b) => { R.snd[k] = b; }).catch(() => {})));
  }
  const S = (name, rate, vol) => { try { return R.snd && R.snd[name] ? R.api.sfxX(R.snd[name], rate, vol) : null; } catch (e) { return null; } };
  function stopSrc(src, ms) { try { if (src) src.stop(R.api.ctx().currentTime + (ms || 0) / 1000); } catch (e) {} }


  // ---------- cắt bộ phận chính xác bằng WebGL ----------
  // Mỗi khung hình video đi qua shader: điểm ảnh thuộc bộ phận ĐÃ RỚT và nằm trong "khoảng màu của thân Omega" (min/max từng điểm ảnh, đo trên video idle) thì tắt đen;
  // điểm ảnh nằm ngoài khoảng đó là đòn tấn công -> giữ nguyên. Nhờ vậy không che nhầm thân hay đòn, và không sót tàn dư.
  const GL = { ok: false, active: null, raf: 0, boost: 0 };
  function initGL() {
    if (GL.ok) return true;
    try {
      const cv = $('bsGL'), gl = cv.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false }); if (!gl) return false;
      const mk = (t, src) => { const sh = gl.createShader(t); gl.shaderSource(sh, src); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh; };
      const pr = gl.createProgram();
      gl.attachShader(pr, mk(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
      gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 uv;uniform sampler2D tv,tlb;uniform float uT,uA;' +      // uA = biên độ rung (điểm ảnh video); chỉ vùng 2 tay (nhãn 3,4) bị dịch
        'void main(){vec2 o=vec2(sin(uT*43.+uv.y*35.),cos(uT*51.+uv.y*29.))*uA*vec2(1./800.,1./600.);' +
        'float l=floor(texture2D(tlb,uv+o).r*255.+.5);vec2 q=(abs(l-3.)<.5||abs(l-4.)<.5)?uv+o:uv;' +
        'gl_FragColor=vec4(texture2D(tv,q).rgb,1.);}'));
      gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(pr);
      const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      const tex = (unit, filt) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt); return t; };
      tex(0, gl.LINEAR); tex(3, gl.NEAREST);
      gl.uniform1i(gl.getUniformLocation(pr, 'tv'), 0); gl.uniform1i(gl.getUniformLocation(pr, 'tlb'), 3);
      GL.gl = gl; GL.lT = gl.getUniformLocation(pr, 'uT'); GL.lA = gl.getUniformLocation(pr, 'uA'); GL.ready = 0; GL.boost = 0;
      [['fb-label.png', 3]].forEach(([f, u]) => {
        const im = new Image(); im.onload = () => { gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.activeTexture(gl.TEXTURE0 + u); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); GL.ready++; }; im.src = A(f);
      });
      GL.ok = true; return true;
    } catch (e) { GL.ok = false; return false; }
  }
  function glLoop() {
    GL.raf = requestAnimationFrame(glLoop);
    const v = GL.active, gl = GL.gl; if (!GL.ok || !v || v.readyState < 2 || GL.ready < 1) return;
    try {
      gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v);
      GL.boost *= 0.93;                                  // cú rung khi trúng đòn giảm dần
      const amp = 1.3 + (R && R.bars <= 2 ? 0.9 : 0) + GL.boost;
      gl.uniform1f(GL.lT, performance.now() / 1000); gl.uniform1f(GL.lA, amp); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } catch (e) {}
  }
  const BODY = () => (GL.ok ? $('bsGL') : $('bsBody'));

  async function playClip(name, o) {                        // phát một clip lên cảnh Omega; o.at = [[giây, hàm]...]; trả về khi hết
    const v = $('bsClip'), body = $('bsBody'), ov = !!(o && o.ov);
    v.classList.toggle('ov', ov); v.src = blobs[name] || A(name + '.mp4'); v.currentTime = 0; v.muted = true;
    await new Promise((res) => { let done = false; const f = () => { if (!done) { done = true; res(); } }; v.oncanplay = f; setTimeout(f, 1800); try { v.load(); } catch (e) {} });
    R.api.chk(R.t);
    const ev = (o && o.at ? o.at.slice() : []).sort((a, b) => a[0] - b[0]);
    const tvv = $('bsTv'); tvv.style.visibility = 'hidden';
    const done = new Promise((res) => { v.onended = res; R.skip = res; });
    if (ov) { BODY().style.opacity = '1'; v.style.opacity = '1'; try { await v.play(); } catch (e) {} }   // lớp đòn: thân Omega vẫn chạy idle bên dưới
    else if (GL.ok) { BODY().style.opacity = '1'; try { await v.play(); } catch (e) {} GL.active = v; }
    else { v.style.opacity = '1'; await R.api.sleep(140); body.style.opacity = '0'; try { await v.play(); } catch (e) { /* tự phát bị chặn: coi như đã xem */ } }
    const tick = () => { if (!R || v.ended) return; while (ev.length && v.currentTime >= ev[0][0]) { try { ev.shift()[1](); } catch (e) {} } R.raf = requestAnimationFrame(tick); };
    R.raf = requestAnimationFrame(tick);
    await Promise.race([done, R.api.sleep(((o && o.max) || 30) * 1000)]);
    cancelAnimationFrame(R.raf); ev.forEach((e) => { try { e[1](); } catch (er) {} });
    R.skip = null; if (GL.ok) GL.active = body; body.style.opacity = '1'; tvv.style.visibility = ''; await R.api.sleep(60); v.style.opacity = '0'; v.classList.remove('ov'); try { v.pause(); } catch (e) {} R.api.chk(R.t);
  }

  // ---------- hiệu ứng ----------
  const stagePos = (el) => { const st = R.api.stage.getBoundingClientRect(), k = st.width / 1280, r = el.getBoundingClientRect(); return { x: (r.left - st.left) / k, y: (r.top - st.top) / k, w: r.width / k, h: r.height / k }; };
  const OMEGA_C = { x: OX + 481 * SC, y: OY + 150 * SC };   // tâm mặt Omega trên màn hình
  function floatText(txt, x, y, col, size) { const d = document.createElement('div'); d.className = 'ft'; d.textContent = txt; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.color = col; if (size) d.style.fontSize = size + 'px'; $('bsFx').appendChild(d); setTimeout(() => d.remove(), 1100); }
  function shake(ms, amp) { const b = $('boss'); b.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + amp + 'px,' + -amp / 2 + 'px)' }, { transform: 'translate(' + -amp + 'px,' + amp / 2 + 'px)' }, { transform: 'translate(' + amp / 2 + 'px,' + amp + 'px)' }, { transform: 'translate(0,0)' }], { duration: ms, easing: 'steps(6)' }); }
  function flash(op, ms) { const f = $('bsFlash'); f.animate([{ opacity: op }, { opacity: 0 }], { duration: ms || 300 }); }
  function drawHearts() {
    const h = $('bsHearts'); h.innerHTML = '';
    const max = Math.max(R.php, R.phpMax);
    for (let i = 0; i < max; i++) { const c = heartCv(5, i < R.php ? (i >= R.phpMax ? '#5dff7a' : '#ff2a3a') : '#3a2a2a'); h.appendChild(c); }
  }
  function updItems() {
    const sh = $('bsShield'), sw = $('bsSword');
    sh.classList.toggle('used', R.shieldUsed); sw.classList.toggle('used', R.swordUsed); sw.classList.toggle('armed', R.armed && !R.swordUsed);
    sw.querySelector('span').innerHTML = R.swordUsed ? '<b>[2] SWORD</b>USED' : R.armed ? '<b>[2] SWORD</b>ARMED!' : '<b>[2] SWORD</b>X2 DAMAGE';
    sh.querySelector('span').innerHTML = R.shieldUsed ? '<b>[1] SHIELD</b>USED' : '<b>[1] SHIELD</b>+1 HP';
  }
  function setBars(n) { [...document.querySelectorAll('#bsHp .seg i')].forEach((el, i) => { el.style.width = (i < n ? 100 : 0) + '%'; }); }
  // ---------- vết thương dính máu (thay cho bộ phận rớt): mỗi thanh máu bị phá thêm một vết ----------
  const mulberry = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mir = (pts) => pts.map(([x, y]) => [960 - x, y]);
  const WND = [   // toạ độ trong cảnh 960x720. g = đường rách [điểm], w = độ rộng; d = vệt máu chảy [x, y, dài, rộng]
    { g: [{ p: [[236, 166], [268, 184], [262, 199], [302, 220], [294, 236], [350, 262]], w: 9 }], d: [[263, 200, 150, 8], [301, 224, 215, 10], [334, 252, 120, 6]] },
    { g: [{ p: mir([[236, 166], [268, 184], [262, 199], [302, 220], [294, 236], [350, 262]]), w: 9 }], d: [[697, 200, 130, 8], [659, 224, 200, 10], [626, 252, 110, 6]] },
    { g: [{ p: [[468, 50], [452, 84], [486, 108], [462, 140], [490, 172], [478, 186]], w: 5 }, { p: [[486, 108], [522, 98], [550, 126]], w: 4 }, { p: [[462, 140], [430, 150], [410, 176]], w: 4 }], d: [[478, 188, 150, 9], [522, 100, 70, 5], [410, 178, 60, 5]] },
    { g: [{ p: [[418, 296], [452, 316], [468, 352], [462, 392]], w: 9 }, { p: [[88, 428], [120, 470], [150, 520]], w: 6 }, { p: [[114, 422], [146, 466], [176, 514]], w: 6 }, { p: [[140, 420], [170, 462], [202, 508]], w: 6 }, { p: mir([[88, 428], [120, 470], [150, 520]]), w: 6 }, { p: mir([[114, 422], [146, 466], [176, 514]]), w: 6 }, { p: mir([[140, 420], [170, 462], [202, 508]]), w: 6 }],
      d: [[462, 394, 110, 9], [150, 522, 70, 6], [176, 516, 60, 6], [202, 510, 70, 6], [810, 522, 70, 6], [784, 516, 60, 6], [758, 510, 70, 6]] },
    { g: [{ p: [[318, 214], [388, 262], [452, 290], [520, 322], [588, 352], [660, 392]], w: 12 }], d: [[388, 264, 170, 10], [520, 324, 160, 11], [612, 366, 150, 9], [452, 292, 120, 7]] }
  ];
  function drawWound(c, k, t) {                              // t = số ms từ lúc vết xuất hiện; vẽ lại mỗi khung hình cho tới khi xong
    const W = WND[k], rnd2 = mulberry(1234 + k * 77);
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const pg = Math.min(1, t / 230), pd = ease((t - 120) / 1500);
    W.g.forEach((st) => {
      const base = st.p, pts = [base[0]];                 // chia đôi từng đoạn rồi xô lệch nhẹ để mép vết rách không thẳng
      for (let i = 1; i < base.length; i++) { const a = base[i - 1], b = base[i], nx = -(b[1] - a[1]), ny = b[0] - a[0], nl = Math.hypot(nx, ny) || 1, j = (rnd2() - .5) * 9; pts.push([(a[0] + b[0]) / 2 + nx / nl * j, (a[1] + b[1]) / 2 + ny / nl * j], b); }
      const segs = [], tot = pts.reduce((a, q, i) => { if (!i) return 0; const l = Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]); segs.push(l); return a + l; }, 0);
      let left = tot * pg; const path = [pts[0]];
      for (let i = 1; i < pts.length && left > 0; i++) { const l = segs[i - 1]; if (left >= l) { path.push(pts[i]); left -= l; } else { const f = left / l; path.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]); left = 0; } }
      const stroke = (col, wd, blur, dy) => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = wd; c.shadowColor = 'rgba(160,12,26,.85)'; c.shadowBlur = blur; c.beginPath(); c.moveTo(path[0][0], path[0][1] + dy); for (let i = 1; i < path.length - 1; i++) c.quadraticCurveTo(path[i][0], path[i][1] + dy, (path[i][0] + path[i + 1][0]) / 2, (path[i][1] + path[i + 1][1]) / 2 + dy); if (path.length > 1) c.lineTo(path[path.length - 1][0], path[path.length - 1][1] + dy); c.stroke(); c.restore(); };
      stroke('rgba(120,8,18,.38)', st.w * 3.4, 16, 0);       // quầng đỏ quanh vết
      stroke('rgba(168,46,56,.92)', st.w * 1.6, 3, 0);              // mép thịt
      stroke('#55090f', st.w * 1.1, 0, 0);
      stroke('#1b0104', st.w * .55, 0, 0);                    // lòng vết rách
      stroke('rgba(255,96,108,.55)', Math.max(1.4, st.w * .16), 0, -st.w * .42);   // vệt bóng của máu
    });
    // đốm máu bắn quanh vết
    const cx = W.g[0].p[Math.floor(W.g[0].p.length / 2)];
    for (let i = 0; i < 9; i++) {
      const a = rnd2() * 6.283, r = 20 + rnd2() * 60, sz = 2 + rnd2() * 5, ap = Math.min(1, Math.max(0, (t - 60 - i * 25) / 150));
      c.fillStyle = 'rgba(' + (120 + (rnd2() * 40) | 0) + ',10,20,' + (.85 * ap).toFixed(2) + ')'; c.beginPath(); c.arc(cx[0] + Math.cos(a) * r, cx[1] + Math.sin(a) * r, sz, 0, 6.283); c.fill();
    }
    // máu chảy
    W.d.forEach(([x, y, len, w], i) => {
      const L = len * ease(pd - i * .06), wob = (yy) => Math.sin(yy * .045 + i * 2 + k) * 1.6;
      if (L < 3) return;
      const g = c.createLinearGradient(0, y, 0, y + L); g.addColorStop(0, '#9c1420'); g.addColorStop(.7, '#6a0b14'); g.addColorStop(1, '#4a060e');
      c.fillStyle = g; c.beginPath(); c.moveTo(x - w / 2, y);
      for (let yy = 0; yy <= L; yy += 6) c.lineTo(x - w / 2 * (1 - .35 * yy / L) + wob(y + yy), y + yy);
      c.arc(x + wob(y + L), y + L, w * .62, Math.PI, 0, true);
      for (let yy = L; yy >= 0; yy -= 6) c.lineTo(x + w / 2 * (1 - .35 * yy / L) + wob(y + yy), y + yy);
      c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,92,104,.42)'; c.fillRect(x - w * .22 + wob(y + L * .5), y + 2, Math.max(1.2, w * .18), Math.max(2, L - w * .6));
    });
  }
  function renderWounds() {
    const cv = $('bsWound'); if (!cv || !R) return; const c = cv.getContext('2d'); const now = performance.now();
    c.clearRect(0, 0, 960, 720); let busy = false;
    (R.wounds || []).forEach((w) => { const t = now - w.t0; drawWound(c, w.k, t); if (t < 2200) busy = true; });
    R.wRaf = busy ? requestAnimationFrame(renderWounds) : 0;
  }
  function addWound(k) {
    if (!R || k < 0 || k >= WND.length || (R.wounds || []).some((w) => w.k === k)) return;
    (R.wounds = R.wounds || []).push({ k, t0: performance.now() });
    if (!R.wRaf) R.wRaf = requestAnimationFrame(renderWounds);
    const W = WND[k], p = W.g[0].p[Math.floor(W.g[0].p.length / 2)]; bloodBurst(p[0], p[1], 16);
    if (!R.dripT) R.dripT = setInterval(dripDrop, 1100);
  }
  function bloodBurst(x, y, n) {                            // giọt máu bắn ra khi trúng đòn
    const deb = $('bsDeb'); if (!deb) return;
    for (let i = 0; i < n; i++) {
      const sz = 4 + rnd(9), d = document.createElement('div');
      d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + sz + 'px;height:' + sz * (1 + Math.random() * .6) + 'px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:radial-gradient(circle at 35% 30%,#ff5a66,#a3121e 55%,#5a0810);';
      deb.appendChild(d);
      const a = Math.random() * 6.283, v = 40 + rnd(150), dx = Math.cos(a) * v, dy = Math.sin(a) * v * .6 - 30;
      d.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + dx * .6 + 'px,' + dy + 'px) scale(1)', opacity: 1, offset: .35 }, { transform: 'translate(' + dx + 'px,' + (dy + 120 + rnd(120)) + 'px) scale(.6)', opacity: 0 }], { duration: 650 + rnd(500), easing: 'cubic-bezier(.3,.2,.7,1)' }).onfinish = () => d.remove();
    }
  }
  function dripDrop() {                                     // thỉnh thoảng một giọt máu rơi từ đầu vệt chảy
    if (!R || !R.wounds || !R.wounds.length) return;
    const w = R.wounds[rnd(R.wounds.length)], dr = WND[w.k].d[rnd(WND[w.k].d.length)]; if (performance.now() - w.t0 < 1700) return;
    const deb = $('bsDeb'); if (!deb) return; const sz = Math.max(6, dr[3] * .9), d = document.createElement('div');
    d.style.cssText = 'left:' + (dr[0] - sz / 2) + 'px;top:' + (dr[1] + dr[2] - 2) + 'px;width:' + sz + 'px;height:' + sz * 1.4 + 'px;border-radius:50% 50% 50% 50%/62% 62% 38% 38%;background:radial-gradient(circle at 35% 30%,#ff5a66,#a3121e 55%,#5a0810);';
    deb.appendChild(d); const fall = 60 + rnd(70);
    d.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(' + fall + 'px)', opacity: .9, offset: .8 }, { transform: 'translateY(' + (fall + 14) + 'px) scaleY(.5)', opacity: 0 }], { duration: 900 + rnd(300), easing: 'cubic-bezier(.5,0,.9,.6)' }).onfinish = () => d.remove();
  }
  function clearWounds() {
    if (R) { cancelAnimationFrame(R.wRaf); R.wRaf = 0; clearInterval(R.dripT); R.dripT = 0; R.wounds = []; }
    const cv = $('bsWound'); if (cv) cv.getContext('2d').clearRect(0, 0, 960, 720);
    const d = $('bsDeb'); if (d) d.innerHTML = '';
  }
  // ---------- trái tim: một chỗ duy nhất, không khung ----------
  function heartShow(x, y) { const h = $('bsHeart'); h.style.transition = 'none'; h.style.left = x + 'px'; h.style.top = y + 'px'; h.style.display = 'block'; h.style.opacity = '1'; h.classList.add('beat'); h.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.7)', offset: .55 }, { transform: 'scale(1)' }], { duration: 420, easing: 'steps(5)' }); void h.offsetWidth; h.style.transition = ''; }
  function heartMove(x, y) { const h = $('bsHeart'); h.style.left = x + 'px'; h.style.top = y + 'px'; }
  function heartHide() { const h = $('bsHeart'); if (h) { h.style.display = 'none'; h.classList.remove('beat'); } }
  function heartHit() { const c = $('bsHeart').querySelector('canvas'); c.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }, { opacity: 0 }, { opacity: 1 }], { duration: 480, easing: 'steps(1)' }); }
  function heartBreak() {                                   // hết máu: trái tim vỡ thành mảnh
    const h = $('bsHeart'), st = $('boss'); h.style.display = 'none';
    for (let i = 0; i < 8; i++) {
      const d = document.createElement('div'); d.className = 'hshard'; d.style.left = HX + 'px'; d.style.top = HY + 'px'; st.appendChild(d);
      const a = Math.PI * 2 * i / 8 + Math.random() * .5, r = 90 + rnd(120);
      d.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * r + 'px,' + (Math.sin(a) * r + 200) + 'px) rotate(' + rnd(360) + 'deg)', opacity: 0 }], { duration: 1100 + rnd(400), easing: 'cubic-bezier(.2,.6,.6,1)' }).onfinish = () => d.remove();
    }
  }
  function slashFx() {                                      // chém vừa đủ vào mặt Omega
    const fx = $('bsFx'), c = OMEGA_C;
    [[-38, 0], [28, 90]].forEach(([ang, delay]) => {
      const s = document.createElement('div'); s.className = 'sl'; s.style.width = '230px'; s.style.left = (c.x - 115) + 'px'; s.style.top = c.y + 'px'; s.style.transform = 'rotate(' + ang + 'deg) scaleX(0)'; fx.appendChild(s);
      s.animate([{ transform: 'rotate(' + ang + 'deg) scaleX(0)', opacity: 1 }, { transform: 'rotate(' + ang + 'deg) scaleX(1)', opacity: 1, offset: .35 }, { transform: 'rotate(' + ang + 'deg) scaleX(1)', opacity: 0 }], { duration: 380, delay, easing: 'ease-out', fill: 'backwards' }).onfinish = () => s.remove();
    });
    const f = document.createElement('div'); f.className = 'fl'; f.style.left = c.x + 'px'; f.style.top = c.y + 'px'; f.style.width = f.style.height = '240px'; fx.appendChild(f);
    f.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.2)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .3 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(1.3)' }], { duration: 420, delay: 60 }).onfinish = () => f.remove();
  }
  async function flySword(btn, dmg) {                       // đáp án đúng biến thành cây kiếm bay vào Omega
    const p = stagePos(btn), fx = $('bsFx'), c = OMEGA_C;
    const sx = p.x + 40, sy = p.y + p.h / 2;
    const sw = document.createElement('div'); sw.className = 'sw'; sw.innerHTML = SWORD_SVG(dmg > 1 ? '#ffe56a' : '#e8f2ff'); sw.style.left = (sx - 15) + 'px'; sw.style.top = (sy - 45) + 'px'; if (dmg > 1) sw.style.transform = 'scale(1.35)'; fx.appendChild(sw);
    btn.style.visibility = 'hidden';
    const dx = c.x - sx, dy = c.y - sy, ang = Math.atan2(dy, dx) * 180 / Math.PI + 90, sc = dmg > 1 ? 1.35 : 1;
    const an = sw.animate([{ transform: 'translate(0,0) rotate(0deg) scale(' + sc * .6 + ')' }, { transform: 'translate(0,-34px) rotate(' + ang + 'deg) scale(' + sc + ')', offset: .3 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + ang + 'deg) scale(' + sc * 1.1 + ')' }], { duration: 560, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' });
    await an.finished.catch(() => {}); sw.remove(); R.api.chk(R.t);
  }

  // ---------- tương tác ----------
  function nextQ() {
    const B = R.api.BOSS;
    if (!R.bag.length) { R.bag = R.api.shuffle(B.map((_, i) => i)); if (R.lastQ != null && R.bag[R.bag.length - 1] === R.lastQ) R.bag.reverse(); }
    const i = R.bag.pop(); R.lastQ = i; return B[i];
  }
  function showPanel(q) {
    const n = NOPT[Math.max(1, Math.min(5, R.bars))] || 4;
    const list = R.api.shuffle([{ t: q.a, ok: true }].concat(q.x.slice(0, n - 1).map((x) => ({ t: x, ok: false }))));
    $('bsQ').textContent = q.q; $('bsOpts').innerHTML = ''; $('bsOpts').className = n <= 5 ? 'few' : '';
    $('bsSay').style.display = 'none';
    const P = $('bsPanel'); P.style.display = 'block'; P.classList.remove('out'); P.classList.add('in');
    list.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'bsOpt'; b.innerHTML = '<b>' + 'ABCDEFGHIJ'[i] + '</b>'; b.appendChild(document.createTextNode(o.t)); b._ok = o.ok; $('bsOpts').appendChild(b); });
    return list;
  }
  function waitChoice() {
    return new Promise((res) => {
      const btns = [...document.querySelectorAll('#bsOpts .bsOpt')];
      const done = (b) => { if (R.busy) return; R.busy = true; document.removeEventListener('keydown', kd, true); btns.forEach((x) => x.classList.add('lock')); res(b); };
      const kd = (e) => {
        if (R.busy || e.repeat) return;
        const k = e.key.toUpperCase(); const i = 'ABCDEFGHIJ'.indexOf(k);
        if (k.length === 1 && i >= 0 && i < btns.length) { done(btns[i]); e.stopPropagation(); }
        else if (k === '1') { useShield(); e.stopPropagation(); } else if (k === '2') { useSword(); e.stopPropagation(); }
      };
      document.addEventListener('keydown', kd, true); R.kd = kd;
      btns.forEach((b) => b.addEventListener('click', () => done(b)));
    });
  }
  function useShield() { if (!R || R.shieldUsed || R.busy || !R.ready) return; R.shieldUsed = true; R.php += 1; drawHearts(); updItems(); R.api.sfxX(R.api.snd('prize')); const p = stagePos($('bsHearts')); floatText('+1 HP', p.x + 60, p.y + 40, '#5dff7a', 18); }
  function useSword() { if (!R || R.swordUsed || R.armed || R.busy || !R.ready) return; R.armed = true; updItems(); R.api.sfxX(R.api.snd('prize')); const p = stagePos($('bsSword')); floatText('ARMED!', p.x + 60, p.y, '#ffe56a', 16); }

  async function hitOmega(dmg) {
    const before = R.bars; R.bars = Math.max(0, R.bars - dmg);
    S('slash'); slashFx(); await R.api.sleep(150);
    S('yowl'); flash(.55, 260); shake(420, 9); tv('static');
    floatText('-' + dmg, OMEGA_C.x, OMEGA_C.y - 40, dmg > 1 ? '#ffe56a' : '#ffffff', dmg > 1 ? 36 : 28);
    BODY().animate([{ filter: 'brightness(2.4) saturate(.4)' }, { filter: 'none' }], { duration: 300 });
    GL.boost = 7; setBars(R.bars);                      // hai tay rung mạnh một nhịp
    for (let k = before; k > R.bars && k > 0; k--) addWound(5 - k);
    await R.api.sleep(650); R.api.chk(R.t);
    if (R.bars > 0) tv('blotch');
  }

  function nextAttack() {
    if (!R.abag.length) R.abag = R.api.shuffle(Object.keys(ATT)).filter((k) => k !== R.lastA);
    const k = R.abag.pop(); R.lastA = k; return k;
  }
  async function attackSeq(name) {
    const at = ATT[name], api = R.api;
    // 1) cảnh báo: màn hình TV hiện WARNING + còi alarm + viền đỏ; tim đập mạnh
    tv('warn'); const al = S('alarm', 1, .9); $('bsRed').animate([{ opacity: 0 }, { opacity: 1 }, { opacity: .2 }, { opacity: 1 }, { opacity: 0 }], { duration: 1300 });
    $('bsHeart').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 320, iterations: 4 });
    await api.sleep(1250); stopSrc(al, 80); api.chk(R.t);
    S('start', 1, .8); await api.sleep(250); tv('smile');
    // 2) clip đòn tấn công; đến giây "trúng" (lúc đòn phủ lên chỗ tim) thì tim bị đánh
    const hurt = () => {
      S('dmg'); R.php = Math.max(0, R.php - 1); drawHearts(); heartHit(); shake(340, 7);
      floatText('-1', HX, HY - 50, '#ff4455', 26); flash(.25, 200);
      if (R.php <= 0) setTimeout(heartBreak, 380);
    };
    const ev = [[at.hit, hurt]]; if (at.bomb) ev.push([at.bomb, () => { S('bomb', 1, .9); shake(300, 6); }]);
    await playClip(at.f, { at: ev, max: at.dur + 3, ov: !!at.ov });
    await api.sleep(200); api.chk(R.t);
  }

  // ---------- thoại ----------
  async function talk(who, text) { R.api.talker(who); await R.api.say(text, R.t); R.api.hideDlg(); R.api.chk(R.t); }
  function ask2(msg, yes, no) {                             // hộp hỏi: chơi lại / bỏ cuộc
    return new Promise((res) => {
      $('bsAskT').innerHTML = msg; $('bsYes').textContent = yes; $('bsNo').textContent = no || ''; $('bsNo').style.display = no ? 'block' : 'none';
      $('bsAsk').style.display = 'flex';
      $('bsYes').onclick = () => { $('bsAsk').style.display = 'none'; res(true); }; $('bsNo').onclick = () => { $('bsAsk').style.display = 'none'; res(false); };
    });
  }

  // ---------- một lượt đánh boss ----------
  async function fight(first, hp0) {
    const api = R.api;
    R.bars = 5; R.php = hp0; R.phpMax = hp0; R.shieldUsed = R.swordUsed = R.armed = false; R.busy = false; R.ready = false; clearWounds();
    $('bsPanel').style.display = 'none'; $('bsHp').style.opacity = '0'; $('bsPl').style.opacity = '0'; $('bsLeg').style.opacity = '0'; setBars(0);
    drawHearts(); updItems(); tv('smile'); heartHide();
    { const iv = $('bsBody'); if (blobs['fb-idle'] && iv.dataset.src !== 'idle') { iv.src = blobs['fb-idle']; iv.dataset.src = 'idle'; } else if (!iv.dataset.src) { iv.src = A('fb-idle.mp4'); iv.dataset.src = 'idle'; } iv.play().catch(() => {}); if (initGL()) { $('bsScene').classList.add('gl'); GL.active = iv; cancelAnimationFrame(GL.raf); glLoop(); } }
    if (first) {
      // màn đen + âm thanh, rồi Omega hiện ra (cảnh lấy từ video)
      $('bsScene').style.opacity = '1'; BODY().style.opacity = '0'; $('bsClip').style.opacity = '0';
      const bl = S('black', 1, 1); heartShow(640, 360); await api.sleep(6500); api.chk(R.t);       // tiếng cười form 3: trái tim đỏ hiện giữa màn đen
      R.api.musicStop(0); R.music = null; await api.fadeIn(450);
      await playClip('fb-appear', { at: [[5.6, () => heartMove(HX, HY)], [6.6, () => { R.music = api.musicPlay('omega', .55, true); }]], max: 14 });   // Omega hiện ra -> tim nhích xuống chỗ đứng
      tv('smile'); $('bsSide').style.opacity = '1';
      await api.sleep(300);
      await talk('omega', 'Heh... heh heh heh...');
      await talk('omega', 'Did you really think a few EASY questions could save you?');
      await talk('omega', 'Now answer to ME, little human!');
      await talk('q', 'That is Omega Flowey! Answer his questions to attack him.');
      await talk('q', 'A right answer hurts him. A wrong answer... he hurts YOU.');
      await talk('q', 'You have 3 HP. Use the SHIELD for +1 HP, or the SWORD for double damage. Each can only be used once!');
      await talk('q', 'Break all 5 of his health bars to win 5 candies. If you lose, you keep 1 candy per bar you broke. Candy only shows up when the fight ends.');
      await talk('q', 'Good luck!');
    } else {
      BODY().style.opacity = '1'; tv('red'); heartShow(HX, HY);
      await talk('omega', 'Back for more? Hee hee hee... I will not go easy this time!');
    }
    tv('smile'); if ($('bsHeart').style.display === 'none') heartShow(HX, HY);
    $('bsHp').style.opacity = '1'; $('bsPl').style.opacity = '1'; $('bsLeg').style.opacity = '1';
    for (let i = 1; i <= 5; i++) { await api.sleep(170); setBars(i); S('slash', 1.6 + i * .1, .4); }
    await api.sleep(500); api.chk(R.t);
    R.ready = true;
    // vòng hỏi đáp
    for (;;) {
      const q = nextQ(); R.busy = false; const list = showPanel(q); R.q = q;
      const btn = await waitChoice(); api.chk(R.t); R.ready = false;
      if (btn._ok) {
        btn.classList.add('good'); api.sfxX(api.snd('ok'));
        const dmg = R.armed ? 2 : 1; if (R.armed) { R.armed = false; R.swordUsed = true; updItems(); }
        await api.sleep(250); await flySword(btn, dmg);
        await hitOmega(dmg);
        if (R.bars <= 0) { $('bsPanel').classList.add('out'); await api.sleep(260); $('bsPanel').style.display = 'none'; return 'win'; }
      } else {
        btn.classList.add('bad'); api.sfxX(api.snd('nuh'));
        [...document.querySelectorAll('#bsOpts .bsOpt')].forEach((b) => { if (b._ok) b.classList.add('good'); });
        const sy = $('bsSay'); sy.textContent = 'Correct answer: ' + q.a; sy.style.display = 'block';
        await api.sleep(1100); api.chk(R.t);
        $('bsPanel').classList.add('out'); await api.sleep(260); $('bsPanel').style.display = 'none';
        await attackSeq(nextAttack());
        if (R.php <= 0) return 'lose';
      }
      $('bsPanel').style.display = 'none'; R.ready = true;
    }
  }

  async function finale() {                                 // Omega bay màu (clip chạy nguyên vẹn, không che gì)
    const api = R.api; api.musicStop(1.2); R.music = null; heartHide();
    $('bsHp').style.opacity = '0'; $('bsPl').style.opacity = '0'; $('bsLeg').style.opacity = '0';
    tv('dead'); S('yowl', .8, 1); S('alarm', 1, .6); shake(600, 10); await api.sleep(900); api.chk(R.t);
    $('bsFlash').style.opacity = '1'; await api.sleep(220); clearWounds(); tv('smile');   // cảnh chết dùng nguyên video: vết thương biến mất sau tia chớp
    S('souls', 1, 1);
    const fl = $('bsFlash'); fl.style.transition = 'opacity .3s'; fl.style.opacity = '0'; setTimeout(() => { fl.style.transition = ''; }, 400);
    await playClip('fb-finale', { max: 24 });
    $('bsFlash').style.opacity = '1'; await api.sleep(500); $('bsFlash').style.opacity = '0';
    $('bsScene').style.opacity = '0'; $('bsSide').style.opacity = '0';
  }

  // ---------- điểm vào ----------
  async function run(api) {
    R = { api, t: api.t, snd: null, bag: [], abag: [], tvMode: 'smile', music: null, wounds: [] };
    build(api); loadImgs();
    await Promise.all([loadSounds(api), warm(api)]);
    api.chk(R.t);
    api.stage.classList.remove('flo', 'evil'); api.stage.classList.add('boss'); $('boss').style.display = 'block'; $('bsScene').style.opacity = '1';
    $('bsPl').querySelector('#bsShield').onclick = useShield; $('bsPl').querySelector('#bsSword').onclick = useSword;
    let carry = 0, total = 0, retried = false, result = null;
    let r = await fight(true, 3); const k1 = 5 - R.bars;
    if (r === 'win') { await finale(); return { outcome: 'win', candy: 5, retried: false, broke: 5 }; }
    // thua lần 1
    api.musicStop(1); R.music = null;
    let broke = 5 - R.bars; total = broke;
    $('bsHp').style.opacity = '0'; $('bsPl').style.opacity = '0'; $('bsLeg').style.opacity = '0'; tv('red'); heartHide();
    await talk('omega', 'Hee hee hee... Too easy!');
    await talk('q', 'You lost... but you broke ' + broke + (broke === 1 ? ' bar' : ' bars') + ', so that is ' + broke + (broke === 1 ? ' candy.' : ' candies.'));
    const cost = total > 0 ? ' and lose 1 candy' : '';
    const again = await ask2('TRY ONE LAST TIME?<br><br>You will start with only 2 HP' + cost + '.', 'TRY AGAIN', 'GIVE UP');
    api.chk(R.t);
    if (!again) return { outcome: 'lose', candy: total, retried: false, broke };
    retried = true; total = Math.max(0, total - 1);
    R.music = api.musicPlay('omega', .55, true);
    r = await fight(false, 2);
    if (r === 'win') { await finale(); return { outcome: 'win', candy: Math.min(5, total + 5), retried: true, broke: 5 }; }
    api.musicStop(1); R.music = null; heartHide();
    broke = 5 - R.bars; total = Math.min(5, total + broke);
    tv('red'); await talk('omega', 'Pathetic! Hee hee hee... heh heh heh!');
    return { outcome: 'lose', candy: total, retried: true, broke };
  }

  function cleanup() {
    try { if (R) { clearInterval(R.tvT); clearInterval(R.dripT); cancelAnimationFrame(R.wRaf); cancelAnimationFrame(R.raf); if (R.kd) document.removeEventListener('keydown', R.kd, true); } } catch (e) {}
    try { const b = $('boss'); if (b) { b.style.display = 'none'; const v = $('bsClip'); v.pause(); v.style.opacity = '0'; $('bsBody').style.opacity = '1'; $('bsPanel').style.display = 'none'; $('bsAsk').style.display = 'none'; heartHide(); try { $('bsBody').pause(); } catch (e) {} cancelAnimationFrame(GL.raf); GL.active = null; $('bsGL').style.opacity = '1'; try { clearWounds(); } catch (e) {} $('bsHp').style.opacity = '0'; $('bsPl').style.opacity = '0'; $('bsLeg').style.opacity = '0'; $('bsSide').style.opacity = '0'; $('bsFx').innerHTML = ''; $('bsDeb').innerHTML = ''; } const st = $('stage'); if (st) st.classList.remove('boss'); } catch (e) {}
    try { if (R && R.api) R.api.musicStop(0); } catch (e) {}
    R = null;
  }
  window.FloBoss = { run, cleanup, warm };
})();
