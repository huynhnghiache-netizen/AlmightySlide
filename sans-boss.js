/* =====================================================================
   SANS – trận boss 4 phase của minigame Sans (slide95-sans.html)
   - Hoạt ảnh Sans cắt từ các video boss fight (assets/sb-*.mp4, nền đen); nhạc cắt từ video OST (assets/music-sb-*.mp3)
   - Người chơi 15 HP, Sans 1 thanh máu, mỗi phase 2 câu đúng: đúng = chém Sans, sai = Gaster Blaster bắn vào tim
   - Câu hỏi lấy từ quiz-data.js (BOSS), số đáp án tăng theo phase (4/5/6/8)
   - Giao tiếp với trang chính qua đối tượng `api` (xem sansBossGame trong slide95-sans.html)
   ===================================================================== */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const ASSET_V = '20270102b';                                 // đổi số này mỗi lần thay file trong assets để trình duyệt không dùng bản cũ
  const A = (n) => 'assets/' + n + '?v=' + ASSET_V;
  const rnd = (n) => Math.floor(Math.random() * n);
  const S = 1.25;                                           // tỉ lệ phóng clip Sans (clip gốc ~300x285)
  const CX = 640, TOP = 10;                                 // tâm ngang Sans trong clip luôn ở x=150
  const HX = 640, HY = 428;                                 // trái tim đứng yên một chỗ, giữa khung nhỏ
  const HP_MAX = 15;
  const NOPT = [4, 5, 6, 8];                                // số đáp án mỗi phase
  const DMG = [2, 2, 3, 3];                                 // máu mất mỗi lần sai
  const CL = {                                              // clip Sans: file, rộng, cao, dịch dọc (đơn vị clip)
    p1_idle: { f: 'sb-p1_idle.mp4', w: 206, h: 254, dy: 10.5, s: 1.4, cx: 104 },
    p1_sweat: { f: 'sb-p1_sweat.mp4', w: 206, h: 254, dy: 10.5, s: 1.4, cx: 104 },
    p1_hit: { f: 'sb-p1_hit.mp4', w: 206, h: 254, dy: 10.5, s: 1.4, cx: 104 },
    p1_sit: { f: 'sb-p1_sit.mp4', w: 206, h: 254, dy: 10.5, s: 1.4, cx: 104 },
    p2_idle: { f: 'sb-p2_idle.mp4', w: 300, h: 268, dy: 2, s: 1.4, cx: 150 },
    p2_block: { f: 'sb-p2_block.mp4', w: 300, h: 263, dy: 2, s: 1.4, cx: 150 },
    p2_sweat: { f: 'sb-p2_sweat.mp4', w: 300, h: 264, dy: 2, s: 1.4, cx: 150 },
    p2_end: { f: 'sb-p2_end.mp4', w: 300, h: 280, dy: 2, s: 1.4, cx: 150 },      // cắt từ video chuyển cảnh: gục xuống, ngồi thở, mờ dần
    p3_tl: { f: 'sb-p3_tl.mp4', w: 270, h: 254, dy: 52, s: 1.2, cx: 134 },          // part_10 + part_11 của video gốc, NGUYÊN các khung 29,97 fps (973 khung = 32,5 s): mở đầu, mắt nháy, đổi dáng đúng nhịp nhạc... chạy khít với nhạc phase 3 từ lúc vào đến giây 78,8 của nhạc
    p3_idle: { f: 'sb-p3_idle.mp4', w: 270, h: 254, dy: 52, s: 1.2, cx: 134 },      // vòng lặp dự phòng, mắt đen cố định (225 khung, nối vòng đã chọn cho khớp dáng)
    p3_idleA: { f: 'sb-p3_idleA.mp4', w: 270, h: 254, dy: 52, s: 1.2, cx: 134 },    // vòng lặp dự phòng, mắt vẫn nháy (162 khung)
    p3_x: { f: 'sb-p3_x.mp4', w: 300, h: 303, dy: 6 },
    end1: { f: 'sb-end1.mp4', w: 270, h: 254, dy: 52, s: 1.2, cx: 134 },            // part_15 (4,0-28,1 s): Sans đứng một mình, một vết chém, đổi dáng ở 8,3 / 16,7 / 25 s
    end2: { f: 'sb-end2.mp4', w: 270, h: 254, dy: 52, s: 1.2, cx: 134 },            // part_15 (28,1-38,6 s): nhát chém thứ hai thành chữ X đúng 28,2 s
    p4_intro: { f: 'sb-p4_intro.mp4', w: 255, h: 300, dy: 18 },
    p4_idle: { f: 'sb-p4_idle.mp4', w: 255, h: 300, dy: 18 }
  };
  const SOUND = { sit1: 'sfx-sit1.mp3', sit2: 'sfx-sit2.mp3', talk: 'sfx-sans-talk.mp3', gtalk: 'sfx-gaster-talk.mp3', gvan: 'sfx-gaster-vanish.mp3', blast: 'sfx-blaster.mp3', slash: 'sfx-slash.mp3', dmg: 'sfx-dmg.mp3', hit: 'sfx-hit.mp3', rhit: 'sfx-realhit.mp3', blk: 'sfx-block.mp3', erro: 'sfx-erro.mp3', brk: 'sfx-asgore-break.mp3', bomb: 'sfx-bomb.mp3', alarm: 'sfx-omega-alarm.mp3' };
  const PH = [
    { ac: '#cfd8ff', bg: 'radial-gradient(ellipse at 50% 36%, #1f2638 0%, #0b0e18 55%, #000 100%)' },
    { ac: '#ffb347', bg: 'radial-gradient(ellipse at 50% 40%, #461a09 0%, #190905 55%, #000 100%)' },
    { ac: '#c58bff', bg: 'radial-gradient(ellipse at 50% 40%, #31105a 0%, #0e0619 55%, #000 100%)' },
    { ac: '#ff3b4e', bg: 'radial-gradient(ellipse at 50% 40%, #650713 0%, #1c0207 55%, #000 100%)' }
  ];
  const HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  const SHIELD_SVG = '<svg viewBox="0 0 16 16" width="34" height="34" shape-rendering="crispEdges"><path d="M2 1 H14 V8 Q14 13 8 15 Q2 13 2 8Z" fill="#2e6fe0" stroke="#fff" stroke-width="1.3"/><path d="M8 3 V13 M4 7 H12" stroke="#9cc4ff" stroke-width="1.4"/></svg>';
  const HINT_SVG = '<svg viewBox="0 0 16 16" width="30" height="30" shape-rendering="crispEdges"><circle cx="8" cy="8" r="6.5" fill="#3a2a00" stroke="#ffd23c" stroke-width="1.3"/><text x="8" y="11.6" text-anchor="middle" font-size="9.5" font-family="monospace" font-weight="bold" fill="#ffd23c">1/2</text></svg>';
  let R = null, built = false, cssDone = false, warmP = null;
  const blobs = {};

  const CSS = `
  #sboss { position: absolute; inset: 0; z-index: 8; pointer-events: none; display: none; overflow: hidden; background: #000; }
  #sboss * { box-sizing: border-box; }
  #sboss { --ac: #cfd8ff; }
  .sbBg { position: absolute; inset: 0; transition: opacity 1.2s; }
  #sbBgFx { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
  #sbBgFx i { position: absolute; display: block; }
  #sbVig { position: absolute; inset: 0; box-shadow: inset 0 0 120px 50px rgba(0,0,0,.85); pointer-events: none; z-index: 3; }
  #sbWrap { position: absolute; inset: 0; }
  #sbSans { position: absolute; left: 0; top: 0; width: 1280px; height: 460px; z-index: 2; transition: opacity .9s; mix-blend-mode: screen; }
  #sbSans video { position: absolute; image-rendering: pixelated; transition: opacity .12s; }
  #sbGsc { position: absolute; left: 184px; top: -42px; width: 912px; height: 608px; z-index: 2; mix-blend-mode: screen; display: none; opacity: 0; transition: opacity .25s; pointer-events: none; }
  #sbGsc video { position: absolute; left: 0; top: 0; width: 912px; height: 608px; image-rendering: pixelated; }
  #sbScene { position: absolute; left: 93px; top: 0; width: 1094px; height: 708px; z-index: 7; opacity: 0; mix-blend-mode: screen; image-rendering: pixelated; pointer-events: none; transition: opacity .25s; }
  #sbSansFx { position: absolute; left: 0; top: 0; width: 1280px; height: 460px; z-index: 3; pointer-events: none; }
  #sbDust { position: absolute; left: 0; top: 0; z-index: 4; pointer-events: none; }
  #sbBox { position: absolute; left: ${HX - 135}px; top: ${HY - 58}px; width: 270px; height: 116px; border: 5px solid #fff; background: #000; z-index: 3; box-shadow: 0 0 22px rgba(255,255,255,.18); transition: border-color .4s, box-shadow .4s; }
  #sbHeart { position: absolute; left: ${HX}px; top: ${HY}px; width: 32px; height: 32px; margin: -16px 0 0 -16px; z-index: 6; image-rendering: pixelated; filter: drop-shadow(0 0 8px rgba(255,30,30,.9)); }
  #sbHeart canvas { width: 100%; height: 100%; image-rendering: pixelated; display: block; }
  #sbHeart.beat canvas { animation: sbbeat 1s ease-in-out infinite; } @keyframes sbbeat { 50% { transform: scale(1.14) } }
  #sbFx { position: absolute; inset: 0; z-index: 7; pointer-events: none; overflow: hidden; }
  #sbFx .ft { position: absolute; font: 22px 'Press Start 2P', monospace; text-shadow: 3px 3px 0 #000; transform: translate(-50%, 0); animation: sbUp 1s ease-out forwards; white-space: nowrap; }
  @keyframes sbUp { 0% { opacity: 0; margin-top: 10px } 15% { opacity: 1 } 100% { opacity: 0; margin-top: -70px } }
  #sbFx .word { position: absolute; font: 30px 'Press Start 2P', monospace; color: #fff; text-shadow: 3px 3px 0 #6a6a6a, -2px -2px 0 #000; transform: translate(-50%, 0); letter-spacing: 3px; animation: sbWord 1.1s steps(11) forwards; }
  @keyframes sbWord { 0% { opacity: 0; margin-top: 14px } 12% { opacity: 1; margin-top: 0 } 80% { opacity: 1 } 100% { opacity: 0; margin-top: -26px } }
  .sbBeam { position: absolute; background: #fff; box-shadow: 0 0 22px 8px #fff, 0 0 60px 18px rgba(160,210,255,.8); }
  .sbBl { position: absolute; width: 110px; height: 150px; image-rendering: pixelated; filter: drop-shadow(0 0 10px rgba(255,255,255,.6)); }
  .sbBone { position: absolute; width: 12px; background: #fff; filter: drop-shadow(0 0 5px rgba(255,255,255,.75)); }
  .sbBone::before, .sbBone::after { content: ''; position: absolute; left: -4px; width: 20px; height: 9px; background: #fff; clip-path: polygon(0 100%, 0 40%, 25% 0, 45% 40%, 55% 40%, 75% 0, 100% 40%, 100% 100%); }
  .sbBone::before { top: -9px; } .sbBone::after { bottom: -9px; transform: scaleY(-1); }
  #sbFlash { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; z-index: 9; }
  #sbRed { position: absolute; inset: 0; pointer-events: none; opacity: 0; z-index: 8; box-shadow: inset 0 0 160px 50px rgba(255,0,20,.75); }
  #sbBlack { position: absolute; inset: 0; background: #000; opacity: 0; pointer-events: none; z-index: 5; transition: opacity .8s; }
  #sbSlash { position: absolute; width: 480px; height: 475px; z-index: 5; display: none; image-rendering: pixelated; }
  #sbGas { position: absolute; left: 1060px; top: 120px; width: 130px; z-index: 4; image-rendering: pixelated; opacity: 0; filter: brightness(.12); }
  #sbBub { position: absolute; z-index: 6; display: none; max-width: 400px; min-width: 120px; padding: 10px 16px; background: #fff; color: #000; border-radius: 14px; font: bold 19px/1.35 'Courier New', monospace; }
  #sbBub::after { content: ''; position: absolute; top: 28px; border: 11px solid transparent; }
  #sbBub.r::after { left: -21px; border-right-color: #fff; border-left-width: 0; }
  #sbBub.l::after { right: -21px; border-left-color: #fff; border-right-width: 0; }
  #sbBub.g { font-family: 'Press Start 2P', monospace; font-size: 14px; line-height: 1.7; background: #e8e8ff; }
  #sbCap { position: absolute; left: 120px; right: 120px; top: 560px; text-align: center; font: 20px/1.8 'Press Start 2P', monospace; color: #fff; text-shadow: 3px 3px 0 #000; z-index: 6; display: none; }
  /* thanh máu */
  #sbHp { position: absolute; left: 380px; top: 10px; width: 520px; opacity: 0; transition: opacity .6s; z-index: 6; }
  #sbHp .nm { font: 11px 'Press Start 2P', monospace; color: var(--ac); letter-spacing: 1px; margin-bottom: 5px; text-shadow: 2px 2px 0 #000; display: flex; justify-content: space-between; }
  #sbHp .bar { height: 18px; background: #1d0c0c; border: 3px solid #ddd; position: relative; overflow: hidden; }
  #sbHp .bar i { position: absolute; left: 0; top: 0; bottom: 0; width: 100%; background: linear-gradient(#ffe45b, #e0a800); transition: width 1s ease-out; }
  #sbPl { position: absolute; left: 14px; top: 64px; width: 330px; opacity: 0; transition: opacity .6s; z-index: 6; }
  #sbPl .lb { font: 12px 'Press Start 2P', monospace; color: #fff; display: flex; align-items: center; gap: 10px; text-shadow: 2px 2px 0 #000; }
  #sbPl .hb { width: 120px; height: 20px; background: #c01a1a; position: relative; overflow: hidden; }
  #sbPl .hb i { position: absolute; left: 0; top: 0; bottom: 0; background: #ffe20a; width: 100%; transition: width .35s; }
  #sbPl .hb i.ov { background: #5dff7a; }
  #sbIt { position: absolute; right: 16px; top: 10px; width: 232px; opacity: 0; transition: opacity .6s; z-index: 6; pointer-events: auto; }
  .sbItem { display: flex; align-items: center; gap: 10px; width: 100%; margin-bottom: 8px; padding: 6px 10px; background: rgba(12,6,2,.85); border: 4px solid #ffd23c; color: #fff; font: 11px/1.5 'Press Start 2P', monospace; cursor: pointer; text-align: left; box-shadow: 0 0 14px rgba(255,210,60,.35); }
  .sbItem b { display: block; color: #ffd23c; font-size: 10px; }
  .sbItem:hover:not(.used) { background: rgba(60,40,6,.9); transform: translateY(-2px); }
  .sbItem.used { border-color: #555; color: #777; box-shadow: none; cursor: default; filter: grayscale(1); opacity: .55; }
  .sbItem.used b { color: #777; }
  #sbLeg { position: absolute; left: 14px; top: 112px; width: 250px; font: 9px/1.9 'Press Start 2P', monospace; color: rgba(255,255,255,.45); opacity: 0; transition: opacity .6s; z-index: 6; }
  #sbMys { position: absolute; left: 70px; right: 70px; bottom: 26px; height: 132px; background: #000; border: 6px solid #fff; z-index: 8; display: none; padding: 20px 26px 20px 132px; box-sizing: border-box; pointer-events: none; }
  #sbMys .av { position: absolute; left: 22px; top: 50%; width: 88px; height: 100px; margin-top: -50px; border: 5px solid #fff; background: #0a0a0a; color: #fff; font: 52px 'Press Start 2P', monospace; display: flex; align-items: center; justify-content: center; box-sizing: border-box; }
  #sbMys .who { position: absolute; top: -17px; left: 132px; background: #000; padding: 0 10px; font: 12px 'Press Start 2P', monospace; color: #fff; }
  #sbMys .tx { font: 17px/1.7 'Press Start 2P', monospace; color: #fff; }
  .sbChopped { visibility: hidden !important; pointer-events: none !important; }
  /* khung câu hỏi */
  #sbPanel { position: absolute; left: 150px; right: 150px; top: 500px; bottom: 6px; padding: 6px 22px; background: linear-gradient(180deg, #14141c 0%, #08080c 100%); border: 7px solid var(--ac); box-shadow: 0 0 0 4px #000, inset 0 0 40px rgba(0,0,0,.8), 0 0 26px color-mix(in srgb, var(--ac) 40%, transparent); display: none; pointer-events: auto; z-index: 6; }
  #sbPanel.in { animation: sbPin .3s steps(4); } @keyframes sbPin { from { transform: translateY(60px); opacity: 0 } to { transform: none; opacity: 1 } }
  #sbPanel.out { animation: sbPout .25s steps(3) forwards; } @keyframes sbPout { to { transform: translateY(80px); opacity: 0 } }
  #sbQ { font: 14px/1.5 'Press Start 2P', monospace; color: #f4f4ff; margin-bottom: 6px; text-shadow: 2px 2px 0 #000; height: 24px; overflow: hidden; white-space: nowrap; }
  #sbQ span { color: var(--ac); }
  #sbOpts { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 14px; }
  .sbOpt { display: flex; align-items: center; gap: 12px; padding: 0 12px; height: 33px; background: #05050a; color: #fff; border: 4px solid #596077; font: bold 17px 'Courier New', monospace; cursor: pointer; text-align: left; }
  .sbOpt b { font: 12px 'Press Start 2P', monospace; color: var(--ac); width: 20px; }
  .sbOpt:hover:not(.lock) { border-color: var(--ac); background: #12121c; }
  .sbOpt.good { border-color: #5dff7a; background: #07260d; } .sbOpt.bad { border-color: #ff4455; background: #2a060b; } .sbOpt.lock { cursor: default; } .sbOpt.gone { visibility: hidden; }
  #sbOpts.few .sbOpt { height: 42px; font-size: 20px; }
  #sbSay { position: absolute; left: 22px; right: 22px; bottom: 6px; font: 10px 'Press Start 2P', monospace; color: #ff8a8a; text-align: center; display: none; }
  #sbSv { position: absolute; width: 180px; height: 254px; background-repeat: no-repeat; background-size: 1440px 254px; image-rendering: pixelated; z-index: 4; display: none; transform-origin: 50% 100%; filter: drop-shadow(0 0 12px rgba(120,220,255,.35)); }
  #sbSansF { position: absolute; z-index: 3; display: none; opacity: 0; image-rendering: pixelated; height: 280px; left: 500px; top: 96px; transition: opacity 1.1s; }
  #sbRing { position: absolute; left: 0; top: 0; width: 60px; height: 60px; border-radius: 50%; z-index: 5; display: none; pointer-events: none; border: 6px solid #7fe8ff; box-shadow: 0 0 30px #7fe8ff, inset 0 0 30px #7fe8ff; }
  #sbChoiceTx { position: absolute; left: 0; right: 0; top: 470px; text-align: center; font: 14px/1.8 'Press Start 2P', monospace; color: #fff; text-shadow: 3px 3px 0 #000; z-index: 7; display: none; }
  #sbChoice { position: absolute; left: 0; right: 0; top: 530px; display: none; justify-content: center; gap: 110px; z-index: 7; pointer-events: none; }
  #sbChoice button { pointer-events: auto; }
  #sbChoice button { font: 22px 'Press Start 2P', monospace; padding: 20px 38px; background: #000; border: 6px solid; cursor: pointer; text-shadow: 2px 2px 0 #000; animation: sbChIn .5s steps(5); }
  @keyframes sbChIn { from { transform: translateY(40px); opacity: 0 } to { transform: none; opacity: 1 } }
  #sbChoice .f { color: #ff8a2a; border-color: #ff8a2a; } #sbChoice .m { color: #ffe94a; border-color: #ffe94a; }
  #sbChoice .f:hover { background: #ff8a2a; color: #000; } #sbChoice .m:hover { background: #ffe94a; color: #000; }
  #sbTm { position: absolute; left: 150px; right: 150px; top: 458px; height: 34px; display: none; z-index: 7; }
  #sbTm i { position: absolute; left: 0; bottom: 0; width: 100%; height: 12px; background: #ff7a3a; transform-origin: 0 50%; box-shadow: 0 0 12px rgba(255,122,58,.7); }
  #sbTm span { position: absolute; left: 0; top: 0; font: 11px 'Press Start 2P', monospace; color: #fff; text-shadow: 2px 2px 0 #000; }
  #sbTm.open i { background: #5dff7a; box-shadow: 0 0 14px rgba(93,255,122,.9); animation: sbTmB .35s steps(2) infinite; } #sbTm.open span { color: #5dff7a; }
  @keyframes sbTmB { 50% { opacity: .55 } }
  #sbOpts.tlock .sbOpt { opacity: .4; filter: grayscale(.7); cursor: not-allowed; }
  #sbGas.on { z-index: 2; }
  #sbEnd { position: absolute; inset: 0; z-index: 10; background: #000; opacity: 0; pointer-events: none; transition: opacity .9s; }
  .shard { position: absolute; width: 9px; height: 9px; background: #ff1a1a; z-index: 7; pointer-events: none; }
  #stage.sboss { --bg1: #000; --bg2: #000; --line: #8a93b8; --acc: #cfd8ff; background: #000 !important; }
  #stage.sboss::after { box-shadow: inset 0 0 220px 70px rgba(0,0,0,.9) !important; }
  #stage.sboss #hud, #stage.sboss #deco { display: none !important; }
  `;
  function injectCss() { if (cssDone) return; cssDone = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
  function heartCv(px, col) { const c = document.createElement('canvas'); c.width = 7 * px; c.height = 7 * px; const g = c.getContext('2d'); g.fillStyle = col; HEART.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'X') g.fillRect(x * px, y * px, px, px); })); return c; }

  function build(api) {
    injectCss();
    if (built && $('sboss')) return;
    built = true;
    const b = document.createElement('div'); b.id = 'sboss';
    b.innerHTML =
      '<div id="sbWrap">' +
      '<div class="sbBg" id="sbBgA"></div><div class="sbBg" id="sbBgB" style="opacity:0"></div><div id="sbBgFx"></div>' +
      '<div id="sbSans"><video id="sbVa" muted playsinline preload="auto"></video><video id="sbVb" muted playsinline preload="auto" style="opacity:0"></video></div>' +
      '<div id="sbGsc"><video id="sbGv1" muted playsinline preload="auto"></video><video id="sbGv2" muted playsinline preload="auto" loop style="opacity:0"></video><video id="sbGv3" muted playsinline preload="auto" style="opacity:0"></video><video id="sbGv4" muted playsinline preload="auto" style="opacity:0"></video></div>' +
      '<video id="sbScene" muted playsinline preload="auto"></video>' +
      '<canvas id="sbDust" width="1280" height="460"></canvas>' +
      '<img id="sbGas" src="' + A('gaster.png') + '" alt="">' +
      '<div id="sbSansFx"></div>' +
      '<video id="sbSlash" muted playsinline preload="auto"></video>' +
      '<div id="sbBox"></div><div id="sbHeart" class="beat"><canvas width="21" height="21"></canvas></div>' +
      '<div id="sbRing"></div><img id="sbSansF" alt="">' +
      '<div id="sbSv"></div><div id="sbChoiceTx"></div><div id="sbChoice"><button type="button" class="f" id="sbFight">FIGHT</button><button type="button" class="m" id="sbMercy">MERCY</button></div>' +
      '<div id="sbBub" class="r"></div><div id="sbCap"></div>' +
      '<div id="sbBlack"></div></div>' +
      '<div id="sbVig"></div>' +
      '<div id="sbHp"><div class="nm"><span>SANS</span><span id="sbPhase">PHASE 1 / 3</span></div><div class="bar"><i></i></div></div>' +
      '<div id="sbPl"><div class="lb"><span>CHARA</span><span>LV 19</span><span>HP</span><div class="hb"><i></i></div><span id="sbHpN">15 / 15</span></div></div>' +
      '<div id="sbLeg">RIGHT ANSWER<br>= SANS WEAKENS<br><br>WRONG ANSWER<br>= BLASTER ON YOUR HEART<br><br>KEYS: A-H ANSWER<br>1 SHIELD, 2 HINT</div>' +
      '<div id="sbIt">' +
      '<button class="sbItem" id="sbShield" type="button">' + SHIELD_SVG + '<span><b>[1] SHIELD</b>+3 HP</span></button>' +
      '<button class="sbItem" id="sbHint" type="button">' + HINT_SVG + '<span><b>[2] HINT</b>-HALF WRONG</span></button></div>' +
      '<div id="sbTm"><i></i><span></span></div>' +
      '<div id="sbPanel"><div id="sbQ"></div><div id="sbOpts"></div><div id="sbSay"></div></div>' +
      '<div id="sbMys"><div class="av">?</div><span class="who">?</span><div class="tx"></div></div>' +
      '<div id="sbFx"></div><div id="sbRed"></div><div id="sbFlash"></div><div id="sbEnd"></div>';
    api.stage.appendChild(b);
    const hc = $('sbHeart').querySelector('canvas').getContext('2d'); hc.fillStyle = '#ff1a1a'; HEART.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'X') hc.fillRect(x * 3, y * 3, 3, 3); }));
  }

  // ---------- nạp trước ----------
  function warm() {
    if (warmP) return warmP;
    const names = Object.keys(CL).map((k) => CL[k].f).concat(['sb-slash.webm', 'sb-p23_scene.mp4', 'sb-gasin.mp4', 'sb-gasidle.mp4', 'sb-gas3.mp4', 'sb-gasatk.mp4']);
    warmP = Promise.all(names.map((n) => fetch(A(n)).then((r) => r.blob()).then((bl) => { blobs[n] = URL.createObjectURL(bl); }).catch(() => {})));
    try { fetch(A('sfx-p23.mp3')); fetch(A('music-sb-p3.mp3')); } catch (e) {}
    ['gaster.png', 'blaster.png', 'sb-savior.png', 'sans-shrug.png'].forEach((n) => { const i = new Image(); i.src = A(n); });
    return warmP;
  }
  async function loadSounds(api) {
    if (!R.snd) R.snd = {};
    if (!api.ctx()) return;
    await Promise.all(Object.keys(SOUND).map((k) => R.snd[k] ? 0 : api.loadBuf(A(SOUND[k])).then((b) => { R.snd[k] = b; }).catch(() => {})));
  }
  const SFX = (name, rate, vol) => { try { return R.snd && R.snd[name] ? R.api.sfxX(R.snd[name], rate, vol) : null; } catch (e) { return null; } };
  function loopFrom(el, t) { try { el.addEventListener('ended', () => { if (R && R.noLoop) return; try { el.currentTime = t; el.play(); } catch (e) {} }); } catch (e) {} }
  const wait = async (ms) => { await R.api.sleep(ms); R.api.chk(R.t); };

  // ---------- video Sans (hai lớp để chuyển clip không bị chớp đen) ----------
  async function setClip(name, o) {
    o = o || {};
    if (name !== 'p3_idle') stopIdle3();
    const c = CL[name], cur = R.vcur || 'sbVa', nxtId = cur === 'sbVa' ? 'sbVb' : 'sbVa';
    const nv = $(nxtId), ov = $(cur);
    nv.loop = !!o.loop; nv.playbackRate = o.rate || 1;
    const cs = c.s || S, cc = c.cx || 150;
    nv.style.width = (c.w * cs) + 'px'; nv.style.height = (c.h * cs) + 'px';
    nv.style.left = (CX - cc * cs) + 'px'; nv.style.top = (TOP + c.dy * cs) + 'px';
    nv.src = blobs[c.f] || A(c.f);
    await new Promise((res) => { let d = false; const f = () => { if (!d) { d = true; res(); } }; nv.addEventListener('canplay', f, { once: true }); setTimeout(f, 1200); try { nv.load(); } catch (e) {} });
    R.api.chk(R.t);
    if (o.hold) { try { nv.currentTime = 0; } catch (e) {} nv.pause(); } else { try { nv.currentTime = 0; await nv.play(); } catch (e) {} }
    nv.style.opacity = '1'; ov.style.opacity = '0'; setTimeout(() => { if (R && R.vcur !== cur) { try { ov.pause(); } catch (e) {} } }, 200);
    R.vcur = nxtId; R.clip = name;
    return nv;
  }
  const VID = () => $(R.vcur || 'sbVa');
  const ended = (v) => new Promise((res) => { if (v.ended) return res(); v.addEventListener('ended', () => res(), { once: true }); setTimeout(res, (v.duration || 10) * 1000 / (v.playbackRate || 1) + 800); });
  async function playOnce(name, o) { const v = await setClip(name, Object.assign({ loop: false }, o)); await ended(v); R.api.chk(R.t); return v; }

  // ---------- hiệu ứng ----------
  function shake(ms, amp) { const w = $('sbWrap'); w.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + amp + 'px,' + -amp / 2 + 'px)' }, { transform: 'translate(' + -amp + 'px,' + amp / 2 + 'px)' }, { transform: 'translate(' + amp / 2 + 'px,' + amp + 'px)' }, { transform: 'translate(0,0)' }], { duration: ms, easing: 'steps(8)' }); }
  function flash(op, ms) { $('sbFlash').animate([{ opacity: op }, { opacity: 0 }], { duration: ms || 300 }); }
  function floatText(txt, x, y, col, size) { const d = document.createElement('div'); d.className = 'ft'; d.textContent = txt; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.color = col || '#fff'; if (size) d.style.fontSize = size + 'px'; $('sbFx').appendChild(d); setTimeout(() => d.remove(), 1100); }
  function word(txt, x, y) { const d = document.createElement('div'); d.className = 'word'; d.textContent = txt; d.style.left = x + 'px'; d.style.top = y + 'px'; $('sbFx').appendChild(d); setTimeout(() => d.remove(), 1200); }
  function stagePos(el) { const st = R.api.stage.getBoundingClientRect(), k = st.width / 1280, r = el.getBoundingClientRect(); return { x: (r.left - st.left) / k, y: (r.top - st.top) / k, w: r.width / k, h: r.height / k }; }

  function setBg(i, instant) {
    const p = PH[i], a = $('sbBgA'), b = $('sbBgB'), top = R.bgTop === 'A' ? b : a, bot = top === a ? b : a;
    top.style.transition = instant ? 'none' : ''; top.style.background = p.bg; top.style.opacity = '1'; bot.style.transition = instant ? 'none' : ''; bot.style.opacity = '0';
    R.bgTop = top === a ? 'A' : 'B'; $('sboss').style.setProperty('--ac', p.ac);
    const fx = $('sbBgFx'); fx.innerHTML = '';
    const add = (css, kf, dur, delay, rep) => { const e = document.createElement('i'); e.style.cssText = css; fx.appendChild(e); e.animate(kf, { duration: dur, delay, iterations: rep || Infinity, easing: 'linear' }); };
    for (let k = 0; k < 26; k++) {
      const x = rnd(1280);
      if (i === 0) add('left:' + x + 'px;top:' + rnd(720) + 'px;width:3px;height:3px;background:rgba(210,220,255,.55);', [{ transform: 'translate(0,0)', opacity: 0 }, { opacity: .8, offset: .3 }, { transform: 'translate(' + (rnd(60) - 30) + 'px,-90px)', opacity: 0 }], 4000 + rnd(4000), -rnd(5000));
      else if (i === 1) add('left:' + x + 'px;top:740px;width:4px;height:4px;background:#ff9a3c;box-shadow:0 0 8px #ff7a1c;', [{ transform: 'translate(0,0)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'translate(' + (rnd(120) - 60) + 'px,-780px)', opacity: 0 }], 5000 + rnd(4000), -rnd(8000));
      else if (i === 2) { if (k < 14) add('left:0;top:' + rnd(720) + 'px;width:1280px;height:' + (2 + rnd(6)) + 'px;background:rgba(' + (k % 2 ? '120,255,230' : '190,110,255') + ',.14);', [{ opacity: 0, transform: 'translateX(0)' }, { opacity: 1, offset: .08 }, { opacity: 0, offset: .14 }, { opacity: 0, transform: 'translateX(' + (rnd(80) - 40) + 'px)' }], 1600 + rnd(2500), -rnd(3000)); }
      else add('left:' + x + 'px;top:-20px;width:3px;height:' + (6 + rnd(10)) + 'px;background:rgba(255,60,80,.7);', [{ transform: 'translateY(0)', opacity: 0 }, { opacity: 1, offset: .1 }, { transform: 'translateY(760px)', opacity: .2 }], 1800 + rnd(1800), -rnd(3000));
    }
    if (i === 3) add('left:0;top:0;width:1280px;height:720px;background:radial-gradient(circle at 50% 40%, rgba(255,40,60,.22), transparent 60%);', [{ opacity: .3 }, { opacity: 1 }, { opacity: .3 }], 1400, 0);
  }
  function setPhaseUi(i) { $('sbPhase').textContent = 'PHASE ' + (i + 1) + ' / 3'; R.ph = i; }
  function setSansHp(pct) { $('sbHp').querySelector('.bar i').style.width = pct + '%'; }
  function drawHp() {
    const hp = Math.max(0, R.hp), i = $('sbPl').querySelector('.hb i'), over = hp > HP_MAX;
    i.style.width = Math.min(100, hp / Math.max(HP_MAX, hp) * 100) + '%'; i.className = over ? 'ov' : '';
    $('sbHpN').textContent = hp + ' / ' + HP_MAX;
  }
  function updItems() {
    $('sbShield').classList.toggle('used', R.shieldUsed); $('sbHint').classList.toggle('used', R.hintUsed);
    $('sbShield').querySelector('span').innerHTML = R.shieldUsed ? '<b>[1] SHIELD</b>USED' : '<b>[1] SHIELD</b>+3 HP';
    $('sbHint').querySelector('span').innerHTML = R.hintUsed ? '<b>[2] HINT</b>USED' : '<b>[2] HINT</b>-HALF WRONG';
  }
  function showHud(on) { ['sbHp', 'sbPl', 'sbIt', 'sbLeg'].forEach((id) => { $(id).style.opacity = on ? '1' : '0'; }); }

  // ---------- lời thoại ----------
  let lastBlipT = 0;                                        // chống "spam" giọng: tối đa ~18 tiếng/giây dù chữ gõ nhanh
  function typeBlip(ch, g) { const now = performance.now(); if (now - lastBlipT < 56) return; lastBlipT = now; R.api.blip(ch, !!g); }
  async function bubble(text, o) {
    o = o || {};
    const b = $('sbBub'); b.className = (o.side || 'r') + (o.g ? ' g' : '');
    if ((o.side || 'r') === 'r') { b.style.left = o.x != null ? o.x + 'px' : '872px'; b.style.top = (o.y != null ? o.y : 150) + 'px'; } else { b.style.left = o.x != null ? o.x + 'px' : '640px'; b.style.top = (o.y != null ? o.y : 110) + 'px'; }
    b.style.width = o.g ? '420px' : ''; b.style.display = 'block'; b.textContent = '';
    for (let i = 0; i < text.length; i++) {
      b.textContent = text.slice(0, i + 1);
      if (text[i] !== ' ') typeBlip(text[i], !!o.g);
      await R.api.sleep(o.g ? 55 : 34); R.api.chk(R.t);
    }
    if (o.till) { while (!o.till()) { await R.api.sleep(30); R.api.chk(R.t); } } else await wait(o.hold || (500 + text.length * 22));
    if (!o.keep) b.style.display = 'none';
  }
  async function caption(text, hold, y, sp, till) {
    const c = $('sbCap'); c.style.top = (y != null ? y : 560) + 'px'; c.style.display = 'block'; c.textContent = '';
    for (let i = 0; i < text.length; i++) { c.textContent = text.slice(0, i + 1); if (text[i] !== ' ') typeBlip(text[i], false); await R.api.sleep(sp || 30); R.api.chk(R.t); }
    if (till) { while (!till()) { await R.api.sleep(30); R.api.chk(R.t); } } else await wait(hold || (700 + text.length * 22));
    c.style.display = 'none';
  }
  async function talk(who, text) { R.api.talker(who); await R.api.say(text, R.t); R.api.hideDlg(); R.api.chk(R.t); }

  // ---------- trái tim ----------
  function heartHit() { const c = $('sbHeart').querySelector('canvas'); c.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }, { opacity: 0 }, { opacity: 1 }], { duration: 480, easing: 'steps(1)' }); }
  function heartBreak() {                                   // hết máu: trái tim nứt làm đôi rồi vỡ vụn
    const h = $('sbHeart'), fx = $('sbFx'); h.style.visibility = 'hidden';
    const mk = (clip, dx) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:' + (HX - 16) + 'px;top:' + (HY - 16) + 'px;width:32px;height:32px;clip-path:' + clip + ';filter:drop-shadow(0 0 8px rgba(255,30,30,.9));z-index:7'; const c = heartCv(3, '#ff1a1a'); c.style.cssText = 'width:100%;height:100%;image-rendering:pixelated'; d.appendChild(c); fx.appendChild(d); return d; };
    const L = mk('polygon(0 0, 52% 0, 40% 30%, 58% 55%, 44% 100%, 0 100%)'), Rr = mk('polygon(52% 0, 100% 0, 100% 100%, 44% 100%, 58% 55%, 40% 30%)');
    L.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-3px,0)' }, { transform: 'translate(3px,0)' }, { transform: 'translate(-3px,0)' }, { transform: 'translate(0,0)' }], { duration: 600, easing: 'steps(6)' });
    return new Promise((res) => setTimeout(() => {
      SFX('brk');
      L.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(-26px,26px) rotate(-26deg)', opacity: 0 }], { duration: 1100, easing: 'ease-in', fill: 'forwards' });
      Rr.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(26px,30px) rotate(26deg)', opacity: 0 }], { duration: 1100, easing: 'ease-in', fill: 'forwards' });
      for (let i = 0; i < 8; i++) {
        const d = document.createElement('div'); d.className = 'shard'; d.style.left = HX + 'px'; d.style.top = HY + 'px'; fx.appendChild(d);
        const a = Math.PI * 2 * i / 8 + Math.random() * .5, r = 90 + rnd(120);
        d.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * r + 'px,' + (Math.sin(a) * r + 200) + 'px) rotate(' + rnd(360) + 'deg)', opacity: 0 }], { duration: 1100 + rnd(400), easing: 'cubic-bezier(.2,.6,.6,1)' }).onfinish = () => d.remove();
      }
      setTimeout(() => { L.remove(); Rr.remove(); res(); }, 1300);
    }, 650));
  }

  // ---------- Gaster Blaster bắn vào tim (đáp án sai) ----------
  const BLS = [                                             // mỗi phase: danh sách [hướng, độ trễ ms]
    [['L', 0], ['R', 250]],
    [['L', 0], ['R', 220], ['T', 560]],
    [['L', 0], ['T', 260], ['R', 520], ['B', 780]],
    [['L', 0], ['T', 160], ['R', 320], ['B', 480], ['L', 640]]
  ];
  // ---------- thư viện đòn (mẫu lấy từ part_09–14 của video): xương, chùm tia chéo, rào xương + 3 blaster, tay Gaster ----------
  const BX0 = HX - 128, BX1 = HX + 128, BY0 = HY - 50, BY1 = HY + 54;     // lòng khung tim
  const ATK_POOL = [['blast', 'bones'], ['blast', 'bones', 'cross'], ['cross', 'fence', 'bones', 'blast'], ['cross', 'fence', 'bones', 'blast']];
  function pickAtk(ph) { const p = ATK_POOL[ph] || ATK_POOL[0]; R.atkN = (R.atkN || 0) + 1; return p[(R.atkN - 1) % p.length]; }
  const zz = (ms) => new Promise((r) => setTimeout(r, ms));
  function heartBlue(on) {                                   // tim xanh: bị hút xuống đáy khung như đòn trọng lực trong video
    const h = $('sbHeart'), c = h.querySelector('canvas');
    c.style.filter = on ? 'hue-rotate(235deg)' : ''; h.style.filter = on ? 'drop-shadow(0 0 8px rgba(40,90,255,.9))' : '';
    h.style.transition = on ? 'translate .17s ease-in' : 'translate .3s'; h.style.translate = on ? '0 36px' : '0 0';
  }
  async function fire(o) {                                   // Gaster Blaster tại (x,y), quay deg độ (0 = bắn xuống), bắn sau delay + charge ms
    const fx = $('sbFx'), sc = o.scale || 1, bw = o.bw || 68, rad = o.deg * Math.PI / 180, dx = -Math.sin(rad), dy = Math.cos(rad);
    const bl = document.createElement('img'); bl.className = 'sbBl'; bl.src = A('blaster.png'); const base = 'rotate(' + o.deg + 'deg)';
    bl.style.left = (o.x - 55) + 'px'; bl.style.top = (o.y - 75) + 'px'; bl.style.transform = base + ' scale(0)';
    await zz(o.delay || 0); if (!R) return;
    fx.appendChild(bl);
    bl.animate([{ transform: base + ' scale(0)' }, { transform: base + ' scale(' + (1.15 * sc) + ')', offset: .6 }, { transform: base + ' scale(' + sc + ')' }], { duration: 380, easing: 'steps(6)', fill: 'forwards' });
    SFX('blast', 1, .6);
    await zz(o.charge || 560); if (!R) return;
    const mx = o.x + dx * 75 * sc, my = o.y + dy * 75 * sc, bm = document.createElement('div'), bt = o.beam || 620;
    bm.className = 'sbBeam'; bm.style.cssText = 'left:' + (mx - bw / 2) + 'px;top:' + my + 'px;width:' + bw + 'px;height:' + (o.len || 1800) + 'px;transform-origin:50% 0';
    fx.appendChild(bm); const T = (k) => 'rotate(' + o.deg + 'deg) scaleX(' + k + ')';
    bm.animate([{ transform: T(0), opacity: 1 }, { transform: T(1.25), opacity: 1, offset: .15 }, { transform: T(1), opacity: 1, offset: .6 }, { transform: T(0), opacity: 0 }], { duration: bt, easing: 'ease-out' }).onfinish = () => bm.remove();
    bl.animate([{ transform: base + ' scale(' + sc + ')' }, { transform: base + ' scale(' + (sc * 1.1) + ')', offset: .2 }, { transform: base + ' scale(0)' }], { duration: bt + 20, delay: 80, easing: 'ease-in', fill: 'forwards' }).onfinish = () => bl.remove();
    await zz(bt);
  }
  const aimDeg = (x, y, tx, ty) => Math.atan2(-(tx - x), ty - y) * 180 / Math.PI;
  function boneBox() { const b = document.createElement('div'); b.style.cssText = 'position:absolute;left:' + BX0 + 'px;top:' + BY0 + 'px;width:' + (BX1 - BX0) + 'px;height:' + (BY1 - BY0) + 'px;overflow:hidden'; $('sbFx').appendChild(b); return b; }
  function boneAt(box, x, h, top, delay, hold) {             // xương trồi lên từ đáy (hoặc thả từ trần), giữ rồi thụt vào
    const d = document.createElement('div'); d.className = 'sbBone'; d.style.left = (x - BX0 - 6) + 'px'; d.style.height = h + 'px'; d.style[top ? 'top' : 'bottom'] = '0'; box.appendChild(d);
    const o = (top ? -1 : 1) * (h + 14), a = 'translateY(' + o + 'px)';
    d.style.transform = a;
    d.animate([{ transform: a }, { transform: 'translateY(0)' }, { transform: 'translateY(0)', offset: .75 }, { transform: a }], { duration: 130 + hold + 170, delay, easing: 'steps(3)', fill: 'forwards' }).onfinish = () => d.remove();
    return d;
  }
  const ATKS = {
    async bones() {                                          // đòn xương của Sans: tim xanh bị ép xuống, sóng xương quét từ trái sang phải rồi xương thả từ trần
      heartBlue(true); const box = boneBox(), n = 9, step = (BX1 - BX0) / n; SFX('alarm', 1.8, .25);
      for (let i = 0; i < n; i++) { boneAt(box, BX0 + step * (i + .5), i === 4 ? 62 : 30 + rr(0, 26), false, i * 70, 380); if (i % 3 === 1) setTimeout(() => SFX('hit', 1.7, .22), i * 70); }
      for (let i = 0; i < 7; i++) boneAt(box, BX0 + (BX1 - BX0) / 7 * (i + .5), 18 + rr(0, 22), true, 650 + i * 60, 260);
      setTimeout(() => box.remove(), 2100);
      await zz(720);
    },
    async cross(o) {                                         // chùm tia chéo từ bốn góc (o.miss: lướt quanh tim, không trúng)
      o = o || {}; const P = [[-440, -250, -1], [440, -250, 1], [-440, 230, -1], [440, 230, 1]], d = o.miss ? 118 : 0;
      P.forEach(([dx, dy, sg], i) => { const x = HX + dx, y = HY + dy, tx = HX + sg * d, ty = HY + (dy < 0 ? -1 : 1) * (o.miss ? 36 : 0); fire({ x, y, deg: aimDeg(x, y, tx, ty), delay: i * 140, charge: 520, beam: 620 }); });
      if (!o.miss) { fire({ x: HX, y: 120, deg: 0, delay: 600, charge: 460 }); await zz(600 + 460 + 80); } else await zz(420 + 520 + 80);
    },
    async fence() {                                          // ba Gaster Blaster trên đầu, tia dọc thẳng xuống, rào xương treo từ trần như hàm răng
      const box = boneBox(), n = 15; SFX('alarm', 1.3, .3);
      for (let i = 0; i < n; i++) boneAt(box, BX0 + (BX1 - BX0) / n * (i + .5), 20 + Math.round(34 * Math.sin(Math.PI * i / (n - 1))), true, i * 35, 880);
      setTimeout(() => box.remove(), 2200);
      [-210, 0, 210].forEach((dx) => fire({ x: HX + dx, y: 120, deg: 0, scale: 1.45, bw: 96, delay: 0, charge: 760, beam: 700 }));
      await zz(760 + 120);
    },
    async gscene() {                                                  // đòn Gaster: phát nguyên combo (tay + tia) trong video, trúng tim ở tia đầu tiên
      const g = R.gsc; if (!g || g.st !== 'idle') { await zz(400); return; }
      const v4 = $('sbGv4'); g.st = 'atk'; g.k = 0;
      const hitP = new Promise((res) => { g.hitRes = res; }); g.done = new Promise((res) => { g.doneRes = res; });
      try { v4.style.transition = ''; v4.currentTime = 0; v4.style.opacity = '1'; await v4.play(); } catch (e) { g.hitRes(); g.doneRes(); }
      await Promise.race([hitP, zz(4000)]); await zz(60);
    },
  };
  async function attack(kind) {
    const ph = R.ph, fx = $('sbFx'), done = []; kind = kind || pickAtk(ph); const list = kind === 'blast' ? BLS[ph] : [];
    SFX('alarm', 1.4, .45);
    $('sbBox').style.borderColor = '#ff4455'; $('sbBox').style.boxShadow = '0 0 28px rgba(255,60,80,.7)';
    if (kind !== 'blast') await ATKS[kind]();
    list.forEach(([dir, dl], idx) => done.push((async () => {
      await R.api.sleep(dl); if (!R) return;
      const bl = document.createElement('img'); bl.className = 'sbBl'; bl.src = A('blaster.png');
      const tlt = idx % 2 ? 22 : -22;
      let cx, cy, rot, bw, bh, bx, by;                      // cx,cy = tâm tia; miệng blaster = điểm đầu tia
      if (dir === 'L') { rot = -90; cx = 350; cy = HY + (idx % 3 - 1) * 8; bl.style.left = (cx - 90 - 55) + 'px'; bl.style.top = (cy - 75) + 'px'; bx = cx; by = cy - 34; bw = 1280 - cx; bh = 68; }
      else if (dir === 'R') { rot = 90; cx = 930; cy = HY + (idx % 3 - 1) * 8; bl.style.left = (cx + 90 - 55) + 'px'; bl.style.top = (cy - 75) + 'px'; bx = 0; by = cy - 34; bw = cx; bh = 68; }
      else if (dir === 'T') { rot = 0; cx = HX + (idx % 2 ? 14 : -14); cy = 150; bl.style.left = (cx - 55) + 'px'; bl.style.top = (cy - 150 - 28) + 'px'; bx = cx - 34; by = cy - 28; bw = 68; bh = 720 - cy + 28; }
      else { rot = 180; cx = HX; cy = 600; bl.style.left = (cx - 55) + 'px'; bl.style.top = (cy) + 'px'; bx = cx - 34; by = 0; bw = 68; bh = cy; }
      bl.style.transform = 'rotate(' + rot + 'deg) scale(0)'; fx.appendChild(bl);
      bl.animate([{ transform: 'rotate(' + rot + 'deg) scale(0)' }, { transform: 'rotate(' + rot + 'deg) scale(1.15)', offset: .6 }, { transform: 'rotate(' + rot + 'deg) scale(1)' }], { duration: 380, easing: 'steps(6)', fill: 'forwards' });
      SFX('blast', 1, .8);
      await R.api.sleep(620);
      const bm = document.createElement('div'); bm.className = 'sbBeam'; bm.style.left = bx + 'px'; bm.style.top = by + 'px'; bm.style.width = bw + 'px'; bm.style.height = bh + 'px';
      const horiz = dir === 'L' || dir === 'R'; bm.style.transformOrigin = horiz ? (dir === 'L' ? '0 50%' : '100% 50%') : (dir === 'T' ? '50% 0' : '50% 100%');
      fx.appendChild(bm);
      const kf = (s) => horiz ? 'scaleY(' + s + ')' : 'scaleX(' + s + ')';
      bm.animate([{ transform: kf(0), opacity: 1 }, { transform: kf(1.25), opacity: 1, offset: .15 }, { transform: kf(1), opacity: 1, offset: .6 }, { transform: kf(0), opacity: 0 }], { duration: 620, easing: 'ease-out' }).onfinish = () => bm.remove();
      bl.animate([{ transform: 'rotate(' + rot + 'deg) scale(1) translate(0,0)' }, { transform: 'rotate(' + rot + 'deg) scale(1.1) translate(0,-8px)' }, { transform: 'rotate(' + rot + 'deg) scale(0)' }], { duration: 640, delay: 80, easing: 'ease-in', fill: 'forwards' }).onfinish = () => bl.remove();
    })()));
    if (list.length) await R.api.sleep(Math.max(...list.map((x) => x[1])) + 760); R.api.chk(R.t);
    // trúng tim
    const dmg = DMG[ph]; R.hp -= dmg; drawHp(); heartHit(); SFX('dmg'); SFX('hit', 1, .6); shake(420, 10);
    $('sbRed').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 560 }); flash(.35, 220);
    floatText('-' + dmg, R.hx || HX, (R.hy || HY) - 54, '#ff4455', 28);
    await Promise.all(done); await wait(450); heartBlue(false);
    $('sbBox').style.borderColor = '#fff'; $('sbBox').style.boxShadow = '';
  }

  // ---------- chém Sans ----------
  async function slashOnSans(opt) {
    opt = opt || {};
    const v = $('sbSlash'); v.src = blobs['sb-slash.webm'] || A('sb-slash.webm');
    const cxp = opt.x != null ? opt.x : CX, cyp = opt.y != null ? opt.y : 190;
    v.style.left = (cxp - 240) + 'px'; v.style.top = (cyp - 238) + 'px'; v.style.transform = 'rotate(' + (opt.rot || 0) + 'deg) scale(' + (opt.scale || 1) + ')'; v.style.filter = opt.glitch ? 'hue-rotate(140deg) saturate(2)' : '';
    v.style.display = 'block'; try { v.currentTime = 0; await v.play(); } catch (e) {}
    if (!opt.mute) SFX('slash'); await wait(opt.ms || 520);
    if (opt.keep !== true) { v.style.display = 'none'; try { v.pause(); } catch (e) {} }
  }
  async function dodge() {                                  // Sans né: bóng mờ trượt ngang, chữ MISS
    const sv = VID(), ghost = sv.cloneNode(false); ghost.removeAttribute('id'); ghost.muted = true; ghost.style.opacity = '.55'; ghost.style.filter = 'brightness(.8)'; ghost.currentTime = sv.currentTime; ghost.play().catch(() => {}); sv.parentNode.appendChild(ghost);
    const sgn = Math.random() < .5 ? -1 : 1;
    slashOnSans({ ms: 480 });
    sv.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + (130 * sgn) + 'px)', offset: .25 }, { transform: 'translateX(' + (130 * sgn) + 'px)', offset: .75 }, { transform: 'translateX(0)' }], { duration: 900, easing: 'ease-out' });
    ghost.animate([{ opacity: .6 }, { opacity: 0 }], { duration: 700 }).onfinish = () => ghost.remove();
    await wait(260); word('MISS', CX, 330); await wait(700);
  }
  function hurtSans(pct) {
    setSansHp(pct); const sv = VID();
    sv.animate([{ filter: 'brightness(3) saturate(.3)' }, { filter: 'none' }], { duration: 360 }); shake(380, 8);
    floatText('99999', CX, 80, '#ff2a3a', 26);
  }

  // ---------- phần thân câu hỏi ----------
  function nextQ() {
    const B = R.api.BOSS;
    if (!R.bag.length) { R.bag = R.api.shuffle(B.map((_, i) => i)); if (R.lastQ != null && R.bag[R.bag.length - 1] === R.lastQ) R.bag.reverse(); }
    const i = R.bag.pop(); R.lastQ = i; return B[i];
  }
  function showPanel(q) {
    const n = NOPT[R.ph], list = R.api.shuffle([{ t: q.a, ok: true }].concat(q.x.slice(0, n - 1).map((x) => ({ t: x, ok: false }))));
    $('sbQ').textContent = q.q; $('sbOpts').innerHTML = ''; $('sbOpts').className = n <= 5 ? 'few' : '';
    $('sbSay').style.display = 'none';
    const P = $('sbPanel'); P.style.display = 'block'; P.classList.remove('out'); P.classList.add('in');
    list.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'sbOpt'; b.innerHTML = '<b>' + 'ABCDEFGH'[i] + '</b>'; b.appendChild(document.createTextNode(o.t)); b._ok = o.ok; $('sbOpts').appendChild(b); });
  }
  async function hidePanel() { const P = $('sbPanel'); if (P.style.display === 'none') return; P.classList.add('out'); await wait(260); P.style.display = 'none'; }
  function waitChoice() {
    return new Promise((res) => {
      const btns = [...document.querySelectorAll('#sbOpts .sbOpt')];
      const done = (b) => { if (R.busy || R.locked || b.classList.contains('gone')) return; R.busy = true; document.removeEventListener('keydown', kd, true); btns.forEach((x) => x.classList.add('lock')); res(b); };
      const kd = (e) => {
        if (R.busy || e.repeat) return;
        const k = e.key.toUpperCase(), i = 'ABCDEFGH'.indexOf(k);
        if (k.length === 1 && i >= 0 && i < btns.length) { done(btns[i]); e.stopPropagation(); }
        else if (k === '1') { useShield(); e.stopPropagation(); } else if (k === '2') { useHint(); e.stopPropagation(); }
      };
      document.addEventListener('keydown', kd, true); R.kd = kd; R.wcCancel = () => document.removeEventListener('keydown', kd, true);
      btns.forEach((b) => b.addEventListener('click', () => done(b)));
    });
  }
  function useShield() { if (!R || R.shieldUsed || R.busy || !R.ready || $('sbShield').classList.contains('sbChopped')) return; R.shieldUsed = true; R.hp += 3; drawHp(); updItems(); SFX('hit', 1.4, .5); const p = stagePos($('sbPl')); floatText('+3 HP', p.x + 150, p.y + 50, '#5dff7a', 18); }
  function useHint() {
    if (!R || R.hintUsed || R.busy || !R.ready || $('sbHint').classList.contains('sbChopped')) return; R.hintUsed = true; updItems(); SFX('hit', 1.8, .5);
    const bad = [...document.querySelectorAll('#sbOpts .sbOpt')].filter((b) => !b._ok), k = Math.floor(bad.length / 2);
    R.api.shuffle(bad).slice(0, k).forEach((b) => { b.classList.add('gone'); });
    const p = stagePos($('sbIt')); floatText('-' + k + ' WRONG', p.x + 110, p.y + 110, '#ffd23c', 16);
  }
  // hỏi tới khi đúng; sai thì bị bắn. trả về 'ok' hoặc 'lose'
  async function askUntilRight() {
    for (;;) {
      const q = nextQ(); R.busy = false; R.ready = false; showPanel(q); await wait(320); R.ready = true;
      const btn = await waitChoice(); R.api.chk(R.t); R.ready = false;
      if (btn._ok) { btn.classList.add('good'); R.api.sfxX(R.api.snd('ok')); await wait(450); await hidePanel(); return 'ok'; }
      btn.classList.add('bad'); R.api.sfxX(R.api.snd('nuh'));
      [...document.querySelectorAll('#sbOpts .sbOpt')].forEach((b) => { if (b._ok) b.classList.add('good'); });
      const sy = $('sbSay'); sy.textContent = 'Correct answer: ' + q.a; sy.style.display = 'block';
      await wait(1100); await hidePanel();
      await attack();
      if (R.hp <= 0) return 'lose';
    }
  }

  // ---------- Sans tan thành bụi (từ trên xuống) ----------
  async function dustAway(dur) {
    const sv = VID(), cv = $('sbDust'), g = cv.getContext('2d', { willReadFrequently: true }), c = CL[R.clip];
    const cs = c.s || S, cc = c.cx || 150, w = Math.round(c.w * cs), h = Math.round(c.h * cs), ox = Math.round(CX - cc * cs), oy = Math.round(TOP + c.dy * cs);
    g.clearRect(0, 0, 1280, 460); g.imageSmoothingEnabled = false; g.drawImage(sv, ox, oy, w, h);
    let img; try { img = g.getImageData(ox, oy, w, h); } catch (e) { sv.style.opacity = '0'; await wait(800); return; }
    g.clearRect(0, 0, 1280, 460); sv.pause(); sv.style.opacity = '0';
    const P = [], step = 2;
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) { const i = (y * w + x) * 4, l = img.data[i] + img.data[i + 1] + img.data[i + 2]; if (l > 150) P.push({ x: ox + x, y: oy + y, r: img.data[i], gg: img.data[i + 1], b: img.data[i + 2], d: (y / h) * dur * .75 + Math.random() * 160, vx: 25 + Math.random() * 110, vy: -50 + Math.random() * 40 }); }
    const t0 = performance.now(); let last = t0;
    await new Promise((res) => {
      const f = (now) => {
        if (!R) return res(); const e = now - t0; g.clearRect(0, 0, 1280, 460);
        let alive = 0;
        for (const p of P) { const te = e - p.d; if (te < 0) { g.fillStyle = 'rgb(' + p.r + ',' + p.gg + ',' + p.b + ')'; g.fillRect(p.x, p.y, step, step); alive++; continue; } const k = te / 1100; if (k >= 1) continue; alive++; g.globalAlpha = 1 - k; g.fillStyle = 'rgb(' + p.r + ',' + p.gg + ',' + p.b + ')'; g.fillRect(p.x + p.vx * te / 1000, p.y + p.vy * te / 1000 + 14 * k * k * 30, step, step); }
        g.globalAlpha = 1; if (!alive) return res(); R.raf = requestAnimationFrame(f);
      };
      R.raf = requestAnimationFrame(f);
    });
    g.clearRect(0, 0, 1280, 460);
  }

  // ======================= các phase =======================
  async function phase1() {
    setPhaseUi(0); setSansHp(100); R.music = R.api.musicPlay('sb1', .55, true);
        await bubble('heh. so you finally made it.'); await bubble('...well. let\'s see what you\'ve got, kid.');
    showHud(true); R.ready = false; await wait(500);
    if (await askUntilRight() === 'lose') return 'lose';          // câu 1: Sans né
    await dodge(); await bubble('nope.', { hold: 500 });
    if (await askUntilRight() === 'lose') return 'lose';          // câu 2: vẫn né được
    await dodge();
    await setClip('p1_sweat', { loop: true });                   // trả lời đúng 2 câu rồi mới đổi sprite: bắt đầu mệt, đổ mồ hôi
    await wait(600);
    if (await askUntilRight() === 'lose') return 'lose';          // câu 3: chém trúng
    // chém trúng: nhát chém rồi Sans gục xuống, lúc đó mới vào nhạc chuẩn bị sang phase 2
    SFX('rhit', 1, 1); await slashOnSans({ ms: 420, mute: true }); flash(.5, 240); shake(420, 9);   // tiếng chém+trúng cắt từ bản gốc (part_06)
    R.music = R.api.musicPlay('sbs', .55, false);
    const hv = await setClip('p1_hit', { loop: false });
    setTimeout(() => { if (R) SFX('sit1', 1, .9); }, 225);                 // tiếng Sans ngồi sụp xuống: clip bắt đầu 0,23 s trước khoảnh khắc ngồi trong video gốc
    await ended(hv); R.api.chk(R.t); setSansHp(75);
    await setClip('p1_sit', { loop: true });
    for (const ln of ['...huh.', 'look at that.', 'i can tell by the look in your eyes that this isn\'t your first time.', '...heh. guess it\'s about time i got serious, kiddo.']) await bubble(ln);
    return 'ok';
  }
  async function phase2() {
    flash(1, 700); setPhaseUi(1); setBg(1); setSansHp(75); R.music = R.api.musicPlay('sb2', .55, true);
    await setClip('p2_idle', { loop: true });
    await caption('* Sans is dead serious now.', 900);
    await bubble('don\'t you get bored of this schtick?');
    const block = async () => {                                    // Sans giơ xương lên đỡ nhát chém (part_03)
      const bv = await setClip('p2_block', { loop: false });
      await wait(260); SFX('blk', 1, 1.4); word('BLOCKED', CX, 330); flash(.4, 260); shake(300, 7);
      await ended(bv); R.api.chk(R.t); await setClip('p2_idle', { loop: true });
    };
    if (await askUntilRight() === 'lose') return 'lose';          // câu 1: chặn bằng xương
    await block();
    if (await askUntilRight() === 'lose') return 'lose';          // câu 2: chặn lần nữa
    await block();
    await setClip('p2_sweat', { loop: true });                     // trả lời đúng 2 câu rồi mới đổi sprite: đã mệt, vệt mồ hôi trên sọ là của sprite gốc
    await wait(300); await bubble('...tch. not bad.');
    if (await askUntilRight() === 'lose') return 'lose';          // câu 3
    // trả lời đúng câu 3: không chém, Sans kiệt sức gục xuống rồi cảnh chuyển sang phase 3
    await transition23();
    return 'ok';
  }

  // ===== cảnh chuyển phase 2 → 3: dựng theo video gốc, âm thanh/nhạc lấy luôn từ video =====
  // Mốc "V" là giây trong video gốc; track âm thanh (sfx-p23.mp3) bắt đầu ở V = 0.34 (lúc Sans bắt đầu gục) và là đồng hồ chính.
  const V0 = 0.34, SCENE_AT = 51.4;                         // sb-p23_scene.mp4 bắt đầu ở V = 51.4 (Gaster hiện lên)
  const MUS3_AT = 79.5, MUS3_OFF = 19.31;                   // nhạc phase 3 vào ở V = 79.5 = giây 19.31 của music-sb-p3.mp3
  const CAPS23 = [                                          // [chữ, bắt đầu gõ, thời gian gõ, biến mất]; lời Sans trong video kéo dài đúng bằng thời gian gõ chữ
    ['who am i kidding?', 8.35, 1.05, 11.05],
    ['even if i tried harder, i still can\'t beat you.', 11.0, 3.4, 16.1],
    ['cause\' you\'re determined to go forward..', 16.05, 3.0, 20.7],
    ['and you won\'t stop until you finish your "goal".', 20.65, 3.5, 25.75],
    ['i have given up hope now.', 27.5, 1.75, 30.85],
    ['i can\'t go any further...', 30.9, 1.75, 34.25],
    ['i have failed to stop you, kid.', 34.3, 2.2, 38.1],
    ['sorry everyone, guess i am still that lazy skeleton after all.', 38.15, 4.4, 44.2]
  ];
  // khung giao diện bị chặt: ở video gốc Sans chặt các nút FIGHT/ACT/ITEM/MERCY, ở đây chặt SHIELD, HINT, nút X và nút bỏ qua
  function chopFrame(el) {
    if (!el || el.classList.contains('sbChopped')) return;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) { el.classList.add('sbChopped'); return; }
    const ow = el.offsetWidth || r.width, oh = el.offsetHeight || r.height, k = r.width / ow;
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;z-index:2147483000;pointer-events:none;';
    const halves = [-1, 1].map((side) => {
      const box = document.createElement('div'), c = el.cloneNode(true);
      c.classList.remove('sbChopped'); c.removeAttribute('disabled');
      c.style.cssText = 'position:absolute;left:0;top:0;right:auto;bottom:auto;margin:0;width:' + ow + 'px;height:' + oh + 'px;box-sizing:border-box;transform:scale(' + k + ');transform-origin:0 0;opacity:1;visibility:visible;';
      box.style.cssText = 'position:absolute;left:0;top:0;width:' + r.width + 'px;height:' + r.height + 'px;clip-path:inset(0 ' + (side < 0 ? '50%' : '0') + ' 0 ' + (side < 0 ? '0' : '50%') + ');';
      box.appendChild(c); ov.appendChild(box); return { box, side };
    });
    const line = document.createElement('div');
    line.style.cssText = 'position:absolute;left:' + (r.width / 2 - 2) + 'px;top:-22px;width:4px;height:' + (r.height + 44) + 'px;background:#fff;box-shadow:0 0 10px 3px #fff,0 0 26px 8px rgba(120,200,255,.85),-4px 0 0 #f0f,4px 0 0 #0ff;transform-origin:50% 0;opacity:0;';
    ov.appendChild(line); document.body.appendChild(ov);
    line.animate([{ transform: 'scaleY(0)', opacity: 1 }, { transform: 'scaleY(1)', opacity: 1, offset: .55 }, { transform: 'scaleY(1)', opacity: 0 }], { duration: 300, easing: 'ease-out', fill: 'both' });
    halves.forEach(({ box, side }) => {
      box.animate([{ filter: 'drop-shadow(-3px 0 0 #f0f) drop-shadow(3px 0 0 #0ff)', transform: 'translate(0,0) rotate(0deg)', opacity: 1, offset: 0 },
        { filter: 'none', transform: 'translate(' + (side * 3) + 'px,0) rotate(0deg)', opacity: 1, offset: .3 },
        { filter: 'none', transform: 'translate(' + (side * 22) + 'px,' + (r.height * 1.6 + 30) + 'px) rotate(' + (side * 11) + 'deg)', opacity: 0, offset: 1 }], { duration: 900, delay: 90, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'both' });
    });
    el.classList.add('sbChopped');
    SFX('slash', 1.5, .4);
    setTimeout(() => { try { ov.remove(); } catch (e) {} }, 1300);
  }
  // Sans phase 3: dáng đứng thở lấy NGUYÊN các khung của video gốc (29,97 khung/giây, không nội suy, không bỏ khung).
  // 1) sb-p3_tl.mp4 (973 khung = 32,5 s) chạy liền một mạch từ lúc vào phase 3: mở đầu, mắt nháy, rồi đúng nhịp nhạc đổi sang mắt đen
  //    (cú đổi dáng là cảnh thật trong video), đổi lại, ... đến giây 78,8 của nhạc. Các chỗ ghép trong file đã được chọn cho khớp dáng Sans.
  // 2) Sau đó là hai vòng lặp (mắt nháy 'B' / mắt đen 'S'); đổi giữa chúng theo mốc nhạc bên dưới, cho vòng kia chạy ngầm đúng pha khớp dáng rồi mới cắt.
  const FPS3 = 30000 / 1001, NA3 = 162, NB3 = 225, SW_LEAD = 10;
  const A2B = [18,19,20,21,135,136,137,138,138,139,140,141,143,144,145,146,147,148,149,150,151,152,153,154,155,155,156,157,158,159,160,161,162,163,165,166,138,139,169,170,171,172,173,174,175,176,177,178,178,179,181,182,183,184,185,186,187,188,189,190,191,192,193,81,82,83,197,198,199,200,201,202,203,119,120,177,178,179,210,210,211,212,213,101,103,104,217,218,219,220,221,222,223,224,30,1,2,1,2,33,34,7,36,37,39,40,41,126,127,128,15,129,130,131,132,133,134,135,136,25,55,56,57,58,59,60,61,62,62,63,64,93,151,152,70,71,42,72,102,102,19,48,49,50,50,79,80,165,166,167,168,87,171,172,60,61,62,63,65,66,96,97];   // khung của vòng mắt đen khớp dáng nhất với từng khung của vòng mắt nháy
  const B2A = [96,97,98,99,99,71,72,101,102,103,104,105,108,108,109,110,80,81,83,1,2,3,3,4,5,119,120,9,10,93,97,98,98,99,100,101,102,103,104,104,105,135,136,136,137,82,83,113,114,142,143,145,147,148,149,150,121,122,123,124,125,126,156,157,158,158,159,49,50,133,134,135,54,55,55,57,58,59,60,61,146,63,64,65,66,67,150,151,70,71,155,156,102,18,19,160,160,161,111,81,82,83,84,84,85,86,87,4,6,7,8,65,66,67,11,12,125,71,72,73,102,103,20,21,22,106,107,108,109,111,112,113,114,2,116,4,5,6,8,9,10,11,68,12,13,14,15,16,17,18,19,20,21,22,23,24,25,27,28,29,30,31,59,60,61,147,148,149,150,38,39,69,70,42,43,44,45,46,48,49,49,50,51,52,53,54,55,56,85,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,102,103,19,76,77,79,80,81,82,83,84,85,86,87,88,89,90,91,91,93];   // và ngược lại
  // Mốc = giây trong music-sb-p3.mp3, đo từ chính video gốc (part_10-13); các mốc trước 78,8 đã nằm sẵn trong sb-p3_tl.mp4
  const SCHED3 = [[107.2, 'S'], [114.2, 'B'], [140.2, 'S'], [153.8, 'B']];
  function idleState(m) { let st = 'B'; for (let i = 0; i < SCHED3.length; i++) if (m >= SCHED3[i][0]) st = SCHED3[i][1]; return st; }
  function stopIdle3() {
    if (!R) return;
    if (R.hoTimer) { clearInterval(R.hoTimer); R.hoTimer = 0; }
    if (R.swapT) { clearTimeout(R.swapT); R.swapT = 0; }
    if (R.idleTimer) { clearInterval(R.idleTimer); R.idleTimer = 0; }
    ['sbVa', 'sbVb'].forEach((id) => { const e = $(id); if (e) e.style.transition = ''; });
  }
  function swap3(P, Q, st) {                                // P = vòng mắt đen ('S'), Q = vòng mắt nháy ('B')
    const toS = st === 'S', on = toS ? P : Q, off = toS ? Q : P;
    const nOff = toS ? NA3 : NB3, nOn = toS ? NB3 : NA3, tbl = toS ? A2B : B2A;
    let i = Math.round(off.currentTime * FPS3) % nOff; if (!(i >= 0)) i = 0;
    const j = tbl[(i + SW_LEAD) % nOff] | 0;                // khung của vòng kia khớp dáng với khung sẽ hiện ra lúc cắt
    try { on.currentTime = (((j - SW_LEAD) % nOn + nOn) % nOn) / FPS3; } catch (e) {}   // vòng kia chạy ngầm, tới lúc cắt vừa đúng khung j
    R.swapT = setTimeout(() => {
      R.swapT = 0; if (!R || R.clip !== 'p3_idle') return;
      on.style.opacity = '1'; off.style.opacity = '0'; R.vcur = on.id;      // cắt thẳng như video, không mờ dần
    }, SW_LEAD / FPS3 * 1000);
  }
  function startIdle3(P, Q) {
    if (R.idleTimer) { clearInterval(R.idleTimer); R.idleTimer = 0; }
    R.idleSt = 'B';
    R.idleTimer = setInterval(() => {
      if (!R || R.clip !== 'p3_idle') return;
      const m = R.music ? R.music.currentTime : -1; if (!(m >= 0)) return;
      const st = idleState(m); if (st === R.idleSt) return;
      R.idleSt = st; swap3(P, Q, st);
    }, 80);
  }
  async function transition23() {
    const sc = $('sbScene'), cap = $('sbCap'), mys = $('sbMys'), sbs = $('sbSans'), box = $('sbBox'), ht = $('sbHeart'), fl = $('sbFlash');
    R.chopEls = [];
    // chớp trắng phủ cả khung trình duyệt (kể cả hai dải đen hai bên khi màn hình rộng), không chỉ riêng sân khấu
    const flAll = document.createElement('div');
    flAll.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;background:#fff;opacity:0;pointer-events:none;z-index:99998';
    document.body.appendChild(flAll); R.flAll = flAll;
    // chuẩn bị trước, rồi mới phát âm thanh để hình và tiếng luôn dính nhau
    let sv = await setClip('p2_end', { loop: false, hold: true });
    sc.src = blobs['sb-p23_scene.mp4'] || A('sb-p23_scene.mp4'); try { sc.load(); sc.currentTime = 0; } catch (e) {}
    const a3 = R.api.musicPrep('sb3');                      // nhạc phase 3: nạp sẵn, giữ yên đến lúc vào
    R.api.musicStop(.25);
    const au = R.api.musicPlay('sb23', .9, false); R.music = au;
    let useClock = false, tClock = 0;
    await new Promise((res) => { au.addEventListener('playing', res, { once: true }); setTimeout(res, 1800); });
    if (au.paused || au.currentTime < 0.01) { useClock = true; tClock = performance.now(); try { au.play(); } catch (e) {} }
    let lastA = -1, lastW = 0, endW = 0, endV = 0;
    const V = () => {                                       // đồng hồ chính: currentTime của âm thanh, làm mượt giữa hai lần cập nhật
      if (useClock) return (performance.now() - tClock) / 1000 + V0;
      if (au.ended) { if (!endW) { endW = performance.now(); endV = au.currentTime + V0; } return endV + (performance.now() - endW) / 1000; }   // file tiếng hết trước mốc vào phase 3: đếm tiếp bằng đồng hồ máy
      const a = au.currentTime, now = performance.now(); if (a !== lastA) { lastA = a; lastW = now; }
      return a + Math.min(.05, (now - lastW) / 1000) + V0;
    };
    const follow = (el, want) => {                          // kéo video về đúng đồng hồ âm thanh: lệch nhỏ chỉnh tốc độ, lệch lớn thì tua
      if (!el || el.paused || el.ended) return; const d = want - el.currentTime;
      if (Math.abs(d) > .3) { try { el.currentTime = Math.max(0, want); } catch (e) {} el.playbackRate = 1; }
      else el.playbackRate = Math.abs(d) < .02 ? 1 : Math.max(.9, Math.min(1.1, 1 + d * .8));
    };
    let nextSync = 0;
    const syncAll = () => { const now = performance.now(); if (now < nextSync) return; nextSync = now + 100; const v = V(); follow(sv, v - V0 + .02); follow(sc, v - SCENE_AT); };
    const atV = async (t) => { while (V() < t) { syncAll(); await R.api.sleep(16); R.api.chk(R.t); } syncAll(); };
    const burstUi = async (ms) => {                         // nhiễu cả màn hình: khung + tim tách màu và giật ngang, cùng lúc Sans trong video bị nhiễu
      const els = [box, ht], t0 = performance.now();
      while (R && performance.now() - t0 < ms) {
        const k = (performance.now() - t0) / ms, dx = Math.round((Math.random() * 2 - 1) * 16 * (1 - .6 * k)), sp = 3 + Math.floor(Math.random() * 6);
        els.forEach((el) => { el.style.translate = dx + 'px 0'; el.style.filter = 'drop-shadow(' + (-sp) + 'px 0 0 rgba(255,0,70,.9)) drop-shadow(' + sp + 'px 0 0 rgba(0,255,255,.9))'; });
        await R.api.sleep(45 + Math.random() * 35);
      }
      els.forEach((el) => { el.style.translate = ''; el.style.filter = ''; });
    };
    const capV = async (text, ts, dur, te) => {              // chữ ở đầu màn hình, gõ từng chữ
      await atV(ts - .05);
      const w = []; let acc = 0; for (let i = 0; i < text.length; i++) { acc += 1; w.push(acc); if (/[,.?]/.test(text[i]) && text[i + 1] === ' ') acc += 4; }
      cap.style.cssText = 'top:14px;font-size:17px;letter-spacing:3px;line-height:1.75;display:block;left:290px;right:290px'; cap.textContent = '';
      let n = 0;
      while (V() < te) {
        const el = V() - ts; let k = 0; while (k < text.length && w[k] / acc * dur <= el) k++;
        if (k !== n) { n = k; cap.textContent = text.slice(0, k); }
        syncAll(); await R.api.sleep(16); R.api.chk(R.t);
      }
      cap.style.display = 'none'; cap.style.cssText = '';
    };
    // 1) Sans gục xuống, ngồi thở (cắt thẳng từ video: tiếng ngồi và tiếng thở nằm sẵn trong track âm thanh)
    sbs.style.zIndex = '4';                                  // Sans ngồi lên mép khung, nên đứng trước khung
    try { sv.currentTime = Math.max(0, V() - V0); await sv.play(); } catch (e) {}
    const slide = (el, y) => { el.style.transition = 'transform .5s ease-out'; el.style.transform = y ? 'translateY(' + y + 'px)' : ''; };
    slide(box, 24); slide(ht, 24);                           // khung hạ xuống vừa dưới chân Sans như trong video
    await atV(2.44); hurtSans(50);
    // 2) lời Sans, hiện ở đầu màn hình (ẩn thanh máu Sans, máu người chơi và chú thích cho khỏi đè chữ)
    await atV(7.0); ['sbHp', 'sbPl', 'sbLeg'].forEach((id) => { $(id).style.opacity = '0'; });
    for (const c of CAPS23) await capV(c[0], c[1], c[2], c[3]);
    // 3) Sans mờ dần (nằm trong clip), nền tối hẳn
    await atV(47.45); sbs.style.transition = 'opacity .95s'; sbs.style.opacity = '0';
    ['sbBgA', 'sbBgB'].forEach((id) => { $(id).style.transition = 'opacity 1.4s'; $(id).style.opacity = '0'; }); $('sbBgFx').innerHTML = '';
    await atV(48.8); sbs.style.transition = 'none'; sbs.style.zIndex = '';
    slide(box, 72); slide(ht, 72);                           // khung hạ xuống ngay dưới chân Sans đang đứng trong cảnh Gaster
    // Sans phase 3 cắt từ chính video, nguyên các khung gốc: mở đầu mắt nhấp nháy, đứng thở, đổi dáng theo nhạc (sb-p3_tl.mp4, chạy liền 32 s).
    // Nạp sẵn nó và vòng lặp mắt nháy (dùng khi nó chạy hết) lúc còn ẩn
    await setClip('p3_tl', { hold: true });
    const P = VID(), Q = P.id === 'sbVa' ? $('sbVb') : $('sbVa');
    await R.api.sleep(260);
    {
      const c = CL.p3_idleA, cs = c.s || S; Q.loop = true; Q.muted = true;
      Q.style.width = (c.w * cs) + 'px'; Q.style.height = (c.h * cs) + 'px'; Q.style.left = (CX - c.cx * cs) + 'px'; Q.style.top = (TOP + c.dy * cs) + 'px';
      Q.src = blobs[c.f] || A(c.f);
      await new Promise((res) => { let d = false; const f = () => { if (!d) { d = true; res(); } }; Q.addEventListener('canplay', f, { once: true }); setTimeout(f, 1200); try { Q.load(); } catch (e) {} });
      try { Q.currentTime = 0; await Q.play(); Q.pause(); Q.currentTime = 0; } catch (e) {}   // làm nóng bộ giải mã rồi đứng ở khung đầu, chờ đến lúc sb-p3_tl.mp4 chạy hết
      Q.style.opacity = '0'; P.style.opacity = '1';
    }
    // 4) Gaster hiện ở góc phải, cười một tiếng, rồi chớp trắng và Sans đứng dậy (cả đoạn này nằm trong video)
    await atV(SCENE_AT - .05);
    try { sc.currentTime = Math.max(0, V() - SCENE_AT); await sc.play(); } catch (e) {}
    sc.style.opacity = '1';
    await atV(54.3);
    flAll.style.transition = 'none'; flAll.style.opacity = '.85'; void flAll.offsetWidth; flAll.style.transition = 'opacity .7s linear'; flAll.style.opacity = '0';   // viền chớp trắng phủ kín màn hình
    // nhân vật bí ẩn "?" hỏi lại câu trong video (thay cho khung chữ cũ)
    const typeMys = async (text, ts, dur, te) => {
      const tx = mys.querySelector('.tx'), sl = R.api.sleep; tx.textContent = ''; mys.style.display = 'block'; let n = 0;
      while (V() < te) { const k = Math.min(text.length, Math.floor(Math.max(0, V() - ts) / dur * text.length)); if (k !== n) { n = k; tx.textContent = text.slice(0, k); } await sl(16); if (!R) return; }
      mys.style.display = 'none';
    };
    typeMys('What just happened?', 54.33, .7, 56.5).catch(() => {});
    (async () => { for (const [a, b] of [[90.1, 90.45], [91.5, 92.05], [93.5, 94.05], [95.17, 95.7]]) { await atV(a); await burstUi((b - a) * 1000); } })().catch(() => {});   // các đợt nhiễu trong video: mỗi đợt là một nhát chặt
    await atV(57.4); slashOnSans({ x: 644, y: 283, scale: .75, ms: 560, mute: true }).catch(() => {});   // tự động chém, không cần bấm; tiếng chém nằm trong video
    await atV(90.1); chopFrame($('sbShield')); R.chopEls.push($('sbShield'));
    await atV(91.3); setBg(2); setPhaseUi(2);                 // phase 3: nền tím đỏ hiện dần
    await atV(91.52); chopFrame($('sbHint')); R.chopEls.push($('sbHint')); const lg = $('sbLeg'); if (lg && R.legOrig === undefined) { R.legOrig = lg.innerHTML; lg.innerHTML = lg.innerHTML.replace(/1 SHIELD, 2 HINT/i, ''); }
    await atV(93.52); chopFrame($('bX')); R.chopEls.push($('bX')); window.__sansNoX = true; armExitKey();
    await atV(95.2); chopFrame($('bNext')); R.chopEls.push($('bNext')); window.__sansNoNext = true;
    // 5) kết thúc bằng chớp trắng, trở lại màn chơi; nhạc phase 3 nối tiếp đúng chỗ
    const SW = 106.52;                                       // vào phase 3 đúng lúc clip mở đầu (V 106.5) bắt đầu
    try { a3.currentTime = MUS3_OFF + (SW - MUS3_AT); } catch (e) {}
    // nhạc phase 3 chạy ngầm (tiếng 0) từ trước, canh khớp với tiếng của cảnh; tới lúc trắng chỉ đổi tiếng, không phải bấm phát lúc đó nên không hở nhịp
    const want = () => MUS3_OFF + (V() - MUS3_AT);
    const wantRaw = () => MUS3_OFF + (au.ended ? V() : au.currentTime + V0) - MUS3_AT;   // đọc thẳng đồng hồ tiếng (không làm mượt) để so cho đúng với đồng hồ của nhạc kia
    const a3Sync = (tol) => !a3.paused && a3.currentTime > 1 && Math.abs(a3.currentTime - wantRaw()) < (tol || .03);
    await atV(103.3);
    (async () => {
      let lead = .08;                                         // bù độ trễ tua của trình duyệt, tự học qua từng lần canh
      try { a3.volume = 0; a3.currentTime = Math.max(0, wantRaw() + lead); await a3.play(); } catch (e) { return; }
      for (let k = 0; k < 9 && R; k++) {
        await R.api.sleep(160); if (a3Sync()) break;
        const d = a3.currentTime - wantRaw(); lead = Math.max(0, Math.min(.5, lead - d));
        try { a3.currentTime = wantRaw() + lead; } catch (e) {}
      }
    })();
    await atV(105.62);
    flAll.style.transition = 'opacity .32s linear'; flAll.style.opacity = '1';
    await atV(106.3);
    if (a3Sync(.06)) { a3.volume = Math.min(1, au.volume * .62 / .9); au.volume = 0; }   // đổi tiếng ngay trong lúc trắng, hai bản nhạc cùng một bản nên liền mạch   // như video: trắng dần trong 0.3 s, giữ ~0.5 s rồi cắt thẳng
    await atV(SW);
    flAll.style.transition = 'none'; flAll.style.opacity = '0';
    box.style.transition = 'none'; ht.style.transition = 'none'; box.style.transform = ''; ht.style.transform = ''; box.style.opacity = ''; ht.style.opacity = '';
    if (P.currentTime > .001) P.currentTime = 0;
    try { P.play(); } catch (e) {}                               // sb-p3_tl.mp4 chạy cùng lúc nhạc phase 3 bắt đầu: khung thứ n ứng với giây 46,33 + n/29,97 của nhạc
    // Hết sb-p3_tl.mp4 (giây 78,8 của nhạc, nếu người chơi còn ở phase 3): khung cuối đã được chọn khớp dáng với khung đầu của vòng lặp mắt nháy (Q),
    // nên cắt thẳng sang Q là liền mạch. Rồi nạp vòng lặp mắt đen vào P (ẩn, chạy ngầm) để lúc nhạc lên cao trào đổi sang.
    const handoff = () => {
      if (!R || R.p3handed || R.clip !== 'p3_tl') return; R.p3handed = true;
      if (R.hoTimer) { clearInterval(R.hoTimer); R.hoTimer = 0; }
      P.style.transition = 'none'; Q.style.transition = 'none';
      try { Q.play(); } catch (e) {}
      Q.style.opacity = '1'; P.style.opacity = '0'; R.vcur = Q.id; R.clip = 'p3_idle';
      try { P.pause(); } catch (e) {}
      (async () => {
        const c = CL.p3_idle; P.loop = true; P.muted = true; P.playbackRate = 1;
        P.src = blobs[c.f] || A(c.f);
        await new Promise((res) => { let d = false; const f = () => { if (!d) { d = true; res(); } }; P.addEventListener('canplay', f, { once: true }); setTimeout(f, 1500); try { P.load(); } catch (e) {} });
        try { P.currentTime = 0; await P.play(); } catch (e) {}
        if (R && R.clip === 'p3_idle') startIdle3(P, Q);
      })();
    };
    P.addEventListener('ended', handoff, { once: true });
    R.hoTimer = setInterval(() => {                             // canh sát khung cuối để cắt ngay, không đợi sự kiện 'ended'
      if (!R || R.clip !== 'p3_tl') return;
      const d = P.duration; if (!(d > 0)) return;
      if (P.currentTime >= d - .05) handoff();
      else if (P.currentTime >= d - 2.2 && !R.p3warm) {         // 2 giây trước khi hết: làm nóng lại bộ giải mã của vòng lặp mắt nháy
        R.p3warm = true; (async () => { try { Q.currentTime = 0; await Q.play(); Q.pause(); Q.currentTime = 0; } catch (e) {} })();
      }
    }, 8);
    sc.pause(); sc.style.transition = 'none'; sc.style.opacity = '0'; setTimeout(() => { try { sc.style.transition = ''; } catch (e) {} }, 400); sbs.style.transition = 'none'; sbs.style.opacity = '1';
    R.music = R.api.musicAdopt(a3, .62, false); loopFrom(R.music, 24);
    setSansHp(50);
    fl.style.transition = 'none'; fl.style.opacity = '0';
    ['sbHp', 'sbPl', 'sbLeg'].forEach((id) => { $(id).style.opacity = '1'; }); $('sbIt').style.opacity = '1';
    setTimeout(() => { sbs.style.transition = ''; fl.style.transition = 'none'; }, 1000);
    await wait(500);
    try { flAll.remove(); R.flAll = null; } catch (e) {}
  }
  function armExitKey() {                                   // nút X đã bị chặt: chỉ còn thoát được bằng phím Q
    if (R.qk) return;
    R.qk = (e) => { if ((e.key === 'q' || e.key === 'Q') && window.__sansNoX) { window.__sansNoX = false; const b = $('bX'); if (b) b.click(); } };
    document.addEventListener('keydown', R.qk, true);
  }
  function startSweat() {
    stopSweat(); const fx = $('sbSansFx'), c = CL.p2_idle, cs = c.s;
    R.sweat = [[-27, 58], [27, 54]].map(([dx, dy], i) => {         // đơn vị clip, tính từ tâm Sans, trên đỉnh sọ
      const d = document.createElement('div'); d.style.cssText = 'position:absolute;width:7px;height:12px;background:#000;border-radius:3px;left:' + (CX + dx * cs) + 'px;top:' + (TOP + (c.dy + dy) * cs) + 'px;box-shadow:0 0 0 2px #000;transform:rotate(18deg)';
      fx.appendChild(d); d.animate([{ transform: 'rotate(18deg) translateY(0)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'rotate(18deg) translateY(30px)', opacity: 1, offset: .8 }, { opacity: 0, transform: 'rotate(18deg) translateY(36px)' }], { duration: 1800 + i * 300, iterations: Infinity, delay: i * 420 }); return d;
    });
  }
  function stopSweat() { (R.sweat || []).forEach((d) => d.remove()); R.sweat = []; }
  function glitchScreen(ms) {
    const w = $('sbWrap'), t0 = performance.now();
    (function f(now) { if (!R) return; const e = now - t0; if (e > ms) { w.style.transform = ''; w.style.filter = ''; return; } w.style.transform = 'translate(' + (rnd(30) - 15) + 'px,' + (rnd(8) - 4) + 'px) skewX(' + (rnd(10) - 5) + 'deg)'; w.style.filter = Math.random() < .5 ? 'hue-rotate(' + rnd(360) + 'deg) contrast(1.4)' : ''; R.graf = requestAnimationFrame(f); })(t0);
  }
  // ---------- câu hỏi khó cho phase 3: nhiều dạng, chỉ + - x / trên số nguyên dương ----------
  const rr = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  function hardQ() {
    const k = rr(0, 5); let text, ans, mis = [];
    if (k === 0) { const a = rr(13, 29), b = rr(6, 19), c = rr(11, 29), d = rr(4, 12); ans = a * b + c * d; text = a + ' x ' + b + ' + ' + c + ' x ' + d + ' = ?'; mis = [a * b + c + d, a * b - c * d, (a + c) * (b + d), a * (b + c) * d]; }
    else if (k === 1) { const a = rr(25, 70), b = rr(15, 60), c = rr(6, 15), d = rr(30, 200); ans = (a + b) * c - d; text = '(' + a + ' + ' + b + ') x ' + c + ' - ' + d + ' = ?'; mis = [a + b * c - d, (a + b) * c + d, a + b + c * d, (a + b) * (c - d > 0 ? c - d : c)]; }
    else if (k === 2) { const d = rr(3, 9), kk = rr(6, 25), c = d * kk, a = rr(14, 39), b = rr(7, 18); ans = a * b - kk; text = a + ' x ' + b + ' - ' + c + ' / ' + d + ' = ?'; mis = [(a * b - c) / d, a * b - c, a * b + kk, a * b - d]; }
    else if (k === 3) { const y = rr(4, 12), kk = rr(9, 30), x = y * kk, z = rr(8, 25), w = rr(5, 14); ans = kk + z * w; text = x + ' / ' + y + ' + ' + z + ' x ' + w + ' = ?'; mis = [(x / y + z) * w, x / (y + z * w), x / y * z + w, kk + z + w]; }
    else if (k === 4) { const a = rr(6, 14), b = rr(7, 16), c = rr(5, 12), d = rr(40, 300); ans = a * b * c + d; text = a + ' x ' + b + ' x ' + c + ' + ' + d + ' = ?'; mis = [a * b + c * d, a * (b * c + d), a * b * c - d, a * b * (c + d)]; }
    else { const N = rr(14, 60), m = rr(6, 17), n = rr(20, 130), T = N * m + n; ans = N; text = 'A number x ' + m + ' + ' + n + ' = ' + T + '. The number?'; mis = [T / m - n, T - n - m, N + 10, N - 1, N + 1]; }
    const seen = new Set([ans]), wrong = [];
    const add = (v) => { v = Math.round(v); if (v > 0 && Number.isFinite(v) && !seen.has(v)) { seen.add(v); wrong.push(String(v)); } };
    R.api.shuffle(mis.slice()).forEach(add);
    [1, -1, 10, -10, 2, -2, 5, -5, 100, -100, 20, -20, 11, -11].forEach((d) => { if (wrong.length < 7) add(ans + d); });
    return { q: text, a: String(ans), x: wrong };
  }
  // hỏi có đồng hồ: đáp án bị khóa cho tới khi còn <= lock giây; hết giờ thì tính là sai. trả về 'ok' hoặc 'lose'
  async function askTimed(cfg) {
    for (;;) {
      const q = hardQ(); R.busy = false; R.ready = false; showPanel(q);
      const secs = typeof cfg.secs === 'function' ? cfg.secs() : cfg.secs, lock = cfg.lock || 5;
      const tm = $('sbTm'), bar = tm.querySelector('i'), lab = tm.querySelector('span'), opts = $('sbOpts');
      tm.style.display = 'block'; tm.classList.remove('open'); opts.classList.add('tlock'); R.locked = true; bar.style.transform = 'scaleX(1)'; lab.textContent = 'TIME ' + Math.ceil(secs) + 's   - answers unlock in the last ' + lock + 's';
      await wait(320); R.ready = true; const t0 = performance.now(); let opened = false;
      const tick = setInterval(() => {
        const left = Math.max(0, secs - (performance.now() - t0) / 1000);
        bar.style.transform = 'scaleX(' + (left / secs) + ')';
        if (left <= lock && !opened) { opened = true; R.locked = false; opts.classList.remove('tlock'); tm.classList.add('open'); SFX('alarm', 1.6, .35); }
        lab.textContent = opened ? 'ANSWER NOW!  ' + left.toFixed(1) + 's' : 'TIME ' + Math.ceil(left) + 's   - answers unlock in the last ' + lock + 's';
      }, 100);
      const to = new Promise((res) => { R.toT = setTimeout(() => res('timeout'), secs * 1000); });
      const got = await Promise.race([waitChoice(), to]);
      clearInterval(tick); clearTimeout(R.toT); R.locked = false; opts.classList.remove('tlock'); tm.style.display = 'none'; R.api.chk(R.t); R.ready = false;
      const btns = [...document.querySelectorAll('#sbOpts .sbOpt')];
      if (got !== 'timeout' && got._ok) { got.classList.add('good'); R.api.sfxX(R.api.snd('ok')); await wait(450); await hidePanel(); return 'ok'; }
      if (got === 'timeout') { R.busy = true; try { R.wcCancel && R.wcCancel(); } catch (e) {} btns.forEach((b) => b.classList.add('lock')); } else got.classList.add('bad');
      R.api.sfxX(R.api.snd('nuh')); btns.forEach((b) => { if (b._ok) b.classList.add('good'); });
      const sy = $('sbSay'); sy.textContent = (got === 'timeout' ? 'Time is up! ' : '') + 'Correct answer: ' + q.a; sy.style.display = 'block';
      await wait(1100); await hidePanel(); await attack(cfg.atk);
      if (R.gsc && R.gsc.done) { const d = R.gsc.done; R.gsc.done = null; await Promise.race([d, zz(7000)]); }   // đợi combo Gaster diễn hết rồi mới tới câu kế
      if (R.hp <= 0) return 'lose';
    }
  }
  // ---------- phase 3: 4 câu (thường, Gaster, khó, khó cuối), câu cuối hết giờ đúng mốc nhạc ----------
  const GS_AT = 153.48, GP = 0.834, GB1 = 1.816, END_CUE = 186, BAR_AT = 188.415, ALONE_AT = 192.415, BTN_AT = 210.4, X_AT = 216.45;   // mốc nhạc phase 3 (đối chiếu part_15: giây 0 của part_15 = 188,415 s của nhạc)                         // giây của nhạc phase 3: cao trào (Gaster hiện) / mốc chém cuối, trắng màn hình
  const musT = () => (R.music ? R.music.currentTime : -1);
  const budget = () => { const m = musT(); return m < 0 ? 80 : END_CUE - m; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // ---------- cảnh Gaster: cắt nguyên từ part_13/14 (Gaster sau lưng Sans, hai bàn tay cạnh khung, tia dọc cứ 0,834 s) ----------
  // clip 1 = vào cảnh + đòn (khớp nhạc: giây 0 của clip = GS_AT), clip 2 = đoạn lặp đúng 8 nhịp, clip 3 = Gaster biến mất
  function gscPrep() {
    if (R.gscReady) return; R.gscReady = true;
    ['sb-gasin.mp4', 'sb-gasidle.mp4', 'sb-gas3.mp4', 'sb-gasatk.mp4'].forEach((n, i) => { const v = $('sbGv' + (i + 1)); v.src = blobs[n] || A(n); try { v.load(); } catch (e) {} });
  }
  // Gaster chỉ đứng sau lưng Sans (clip 1 = vào cảnh, clip 2 = đứng yên lặp lại). Đòn (clip 4: hai bàn tay + tia dọc, cắt nguyên từ video)
  // chỉ phát khi trả lời sai; tia đầu tiên ở giây GB1 của clip, các tia sau cách nhau GP. Clip 3 = Gaster biến mất.
  async function gscEnter() {
    gscPrep(); const g = R.gsc = { st: 'in', k: 0 }, v1 = $('sbGv1'), v2 = $('sbGv2'), v3 = $('sbGv3'), v4 = $('sbGv4');
    v1.style.opacity = '1'; v2.style.opacity = '0'; v3.style.opacity = '0'; v4.style.opacity = '0'; v4.style.transition = '';
    for (let i = 0; i < 60 && [v1, v2, v3, v4].some((v) => v.readyState < 3); i++) await zz(50);
    try { [v1, v2, v3, v4].forEach((v) => { v.currentTime = 0; }); await v1.play(); } catch (e) {}
    const sb = $('sbSans'); sb.style.transition = 'opacity .15s'; sb.style.opacity = '0';
    $('sbBox').style.visibility = 'hidden'; $('sbHeart').style.visibility = 'hidden';
    const gs = $('sbGsc'); gs.style.display = 'block'; void gs.offsetWidth; gs.style.opacity = '1';
    R.hx = 668; R.hy = 440;                                   // vị trí tim đỏ trong clip (để hiện số sát thương)
    g.tick = setInterval(() => {
      if (!R || !R.gsc) return;
      if (g.st === 'in' && (v1.ended || v1.currentTime >= (v1.duration || 9) - .04)) { g.st = 'idle'; try { v2.currentTime = 0; v2.play(); } catch (e) {} v2.style.opacity = '1'; v1.style.opacity = '0'; }
      if (g.st === 'atk') {
        const t = v4.currentTime;
        if (t >= GB1 + g.k * GP && g.k < 6) { g.k++; SFX('blast', 1, .4); if (g.k === 1 && g.hitRes) g.hitRes(); }
        if (v4.ended || t >= (v4.duration || 9) - .05) {
          g.st = 'idle'; v4.style.transition = 'opacity .3s'; v4.style.opacity = '0'; setTimeout(() => { try { v4.pause(); v4.style.transition = ''; } catch (e) {} }, 350);
          if (g.hitRes) g.hitRes(); if (g.doneRes) g.doneRes();
        }
      }
    }, 16);
  }
  async function gscExit(quick) {
    const g = R.gsc; if (!g) return; clearInterval(g.tick); g.st = 'out'; const v1 = $('sbGv1'), v2 = $('sbGv2'), v3 = $('sbGv3'), v4 = $('sbGv4');
    if (g.hitRes) g.hitRes(); if (g.doneRes) g.doneRes();
    if (!quick) { v4.style.opacity = '0'; v3.style.opacity = '1'; try { v3.currentTime = 0; await v3.play(); } catch (e) {} SFX('gvan', 1, .8); }
    [v1, v2, v4].forEach((v) => { try { v.pause(); } catch (e) {} });
    if (!quick) await wait(380);
    const sb = $('sbSans'); sb.style.transition = 'opacity .3s'; sb.style.opacity = '1'; setTimeout(() => { try { sb.style.transition = ''; } catch (e) {} }, 400);
    $('sbBox').style.visibility = ''; $('sbHeart').style.visibility = '';
    const gs = $('sbGsc'); gs.style.opacity = '0'; await wait(300); gs.style.display = 'none'; [v3, v4].forEach((v) => { v.style.opacity = '0'; });
    R.gsc = null; R.gscReady = false; R.hx = R.hy = null; gscPrep();
  }
  async function gasterQ() {
    await atMus(GS_AT);                                      // cảnh Gaster bắt đầu đúng mốc nhạc của video
    await gscEnter(); await wait(1000);
    // Gaster chỉ đứng sau Sans; trả lời sai thì ăn nguyên combo (tay + tia) trong video, trả lời đúng thì Gaster biến mất
    if (await askTimed({ secs: 13, lock: 5, atk: 'gscene' }) === 'lose') { await gscExit(true); return 'lose'; }
    slashOnSans({ x: 640, y: 70, scale: 1.3, ms: 650 }); await wait(260); flash(.5, 500);
    await gscExit(); return 'ok';
  }
  // câu phụ: người chơi xong sớm hơn nhạc thì hỏi thêm (thay vì đứng chờ); thời gian ngắn (11 s, khóa 6 s đầu), trả lời đúng chỉ qua câu kế, không chém Sans
  async function fillUntil(cue) {
    while (musT() >= 0 && cue - musT() > 14) {
      if (await askTimed({ secs: 11, lock: 5 }) === 'lose') return 'lose';
      await wait(200);
    }
    while (musT() >= 0 && musT() < cue) await wait(100);
    return 'ok';
  }
  async function phase3() {
    // phần mở đầu (Sans tan biến, Gaster, chớp trắng, thoại) đã chạy trong transition23(); trong lúc đấu Sans im lặng như video
    showHud(true); gscPrep(); R.spHp = 50;
    if (await askUntilRight() === 'lose') return 'lose';
    await dodge();
    if (await fillUntil(GS_AT - 1.5) === 'lose') return 'lose';
    if (await gasterQ() === 'lose') return 'lose';
    if (await fillUntil(END_CUE - 14) === 'lose') return 'lose';
    if (musT() < 0 || END_CUE - musT() > 5) { if (await askTimed({ secs: () => clamp(END_CUE - 2 - musT(), 8, 12), lock: 4 }) === 'lose') return 'lose'; }   // câu cuối: hết giờ đúng mốc nhạc (người chơi chậm quá, nhạc sắp tới đoạn kết thì bỏ qua để không lệch nhịp)
    await slashOnSans({ ms: 1000 }); hurtSans(12); await wait(300);
    return await finale();
  }
  // ---------- cảnh kết: chém xong, màn hình trắng, chỉ còn Sans và hai nút FIGHT / MERCY ----------
  const SV_W = 180, SV_FEET = 424;
  function svFrame(i) { $('sbSv').style.backgroundPosition = (-i * SV_W) + 'px 0'; }
  function svPlace(cx, sc) { R.svx = cx; const v = $('sbSv'); v.style.display = 'block'; v.style.backgroundImage = 'url(' + (blobs['sb-savior.png'] || A('sb-savior.png')) + ')'; v.style.left = (cx - SV_W / 2) + 'px'; v.style.top = (SV_FEET - 254) + 'px'; v.style.transform = 'scale(' + (sc || 1.3) + ')'; }
  async function svWalk(fromX, toX, ms) {                    // đi vào: lặp 8 khung bước chân, dừng ở khung đứng
    const v = $('sbSv'); svPlace(fromX); let f = 0; const t0 = performance.now();
    const fr = setInterval(() => { svFrame(f++ % 8); }, 105);
    const an = v.animate([{ left: (fromX - SV_W / 2) + 'px' }, { left: (toX - SV_W / 2) + 'px' }], { duration: ms, easing: 'linear', fill: 'forwards' });
    await an.finished.catch(() => {}); clearInterval(fr); v.style.left = (toX - SV_W / 2) + 'px'; an.cancel(); svFrame(3);
    v.animate([{ translate: '0 0' }, { translate: '0 -5px' }, { translate: '0 0' }], { duration: 1000, iterations: Infinity, easing: 'steps(3)' });
  }
  const svSay = (t, o) => { const w = Math.min(400, 34 + t.length * 11.4); return bubble(t, Object.assign({ side: 'l', x: Math.max(20, (R.svx || 450) - 118 - w), y: 96 }, o || {})); };
  function ringAt(x, y, col) { const r = $('sbRing'); r.style.display = 'block'; if (col) { r.style.borderColor = col; r.style.boxShadow = '0 0 30px ' + col + ', inset 0 0 30px ' + col; } r.style.left = (x - 30) + 'px'; r.style.top = (y - 30) + 'px'; r.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(9)', opacity: 0 }], { duration: 900, easing: 'ease-out' }).onfinish = () => { r.style.display = 'none'; }; }
  function askEnding() {
    return new Promise((res) => {
      const c = $('sbChoice'), t = $('sbChoiceTx'); t.textContent = '* Sans is waiting for your choice.'; t.style.display = 'block'; c.style.display = 'flex';
      const pick = (v) => { c.style.display = 'none'; t.style.display = 'none'; res(v); };
      $('sbFight').onclick = () => pick('fight'); $('sbMercy').onclick = () => pick('mercy');
    });
  }
  const atMus = async (t) => { while (musT() >= 0 && musT() < t) await wait(50); };
  async function finale() {
    // trình tự đúng part_15: loạt Gaster Blaster cuối -> trắng xoá -> Sans đứng một mình (nhạc chạy tới hết, không lặp)
    await hidePanel(); R.noLoop = true; R.spHp = 12;
    await atMus(BAR_AT);                                    // giây 0 của part_15
    SFX('alarm', 1.4, .45); $('sbBox').style.borderColor = '#ff4455';
    const bar = ATKS.cross({ miss: true });                 // loạt blaster chéo lướt qua tim (không mất máu)
    await wait(1400);
    $('sbFlash').animate([{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 1, offset: .9 }, { opacity: 0 }], { duration: 2700 });   // trắng từ 1,5 s tới 3,9 s như video
    await bar; await wait(750);
    $('sbBox').style.visibility = 'hidden'; $('sbHeart').style.visibility = 'hidden'; showHud(false); shake(300, 6);
    const v = await setClip('end1', { hold: true });        // khung đầu của cảnh Sans một mình, chờ đúng nhịp nhạc rồi chạy
    await atMus(ALONE_AT);
    const late = musT() >= 0 ? Math.max(0, musT() - ALONE_AT) : 0;       // tới trễ thì tua vào clip cho khớp nhạc
    try { v.currentTime = Math.min(late, (v.duration || 24) - .05); await v.play(); } catch (e) {}
    await atMus(BTN_AT);                                    // gần cuối đoạn yên lặng: hiện hai nút
    const ch = await askEnding();
    if (ch === 'fight') {
      if (musT() >= 0 && musT() < X_AT - .3) floatText('* You raise your weapon...', CX, 470, '#fff', 16);
      await atMus(X_AT);                                    // nhát chém thứ hai rơi đúng nhịp nhạc (giây 28,2 của part_15)
      await endFight();
    } else await endMercy();
    return 'ok';
  }
  async function endFight() {
    await setClip('end2', { loop: false });                 // chữ X hiện ra đúng nhịp (khung 28,1 s của part_15)
    SFX('slash'); slashOnSans({ ms: 650, mute: true }); await wait(2300);
    const sl = slashOnSans({ ms: 900 });                    // nhát thứ ba (trong video là nhát làm Sans tan thành bụi) bị chặn lại
    await wait(330);
    svPlace(450); svFrame(3); flash(.95, 420); SFX('blk'); shake(340, 10); ringAt(CX, 200, '#7fe8ff'); word('BLOCKED', CX, 120);
    await sl; await wait(350);
    await svSay('Whoa there, kid. That is enough!');
    await svSay('Sorry, pal. This ending is getting a rewrite.');
    // Gaster Blaster nhắm thẳng vào màn hình
    const fx = $('sbFx'), bl = document.createElement('img'); bl.className = 'sbBl'; bl.src = A('blaster.png'); bl.style.left = (CX - 55) + 'px'; bl.style.top = '120px'; bl.style.transform = 'scale(0)'; fx.appendChild(bl);
    SFX('alarm', 1.2, .4);
    await bl.animate([{ transform: 'scale(0) rotate(0deg)' }, { transform: 'scale(3.4) rotate(0deg)' }], { duration: 600, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {});
    await wait(350); SFX('blast', 1, .9); shake(900, 16);
    $('sbFlash').animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .75 }, { opacity: 1 }], { duration: 1500, fill: 'forwards' });
    await wait(1700); bl.remove(); R.api.musicStop(2.2);
    $('sbSans').style.opacity = '0'; $('sbSv').style.display = 'none'; $('sbBub').style.display = 'none';
    const e = $('sbBlack'); e.style.transition = 'none'; e.style.opacity = '1'; $('sbFlash').getAnimations().forEach((a) => a.cancel()); $('sbFlash').style.opacity = '0';
    await wait(1200); await caption('...and the story was rewritten.', 1400); await wait(300);
  }
  async function endMercy() {
    try { VID().pause(); } catch (e) {}                     // Sans đứng yên ở dáng hiện tại
    await svWalk(-130, 450, 1700);
    await svSay('Huh. You spared him?'); await svSay('Nobody ever does that...');
    await svSay('Hold still, Sans. Let me patch you up.');
    // ánh sáng bao lấy Sans, đổi sang dáng Sans hiền ở màn chọn minigame
    const f = $('sbSansF'); f.src = A('sans-shrug.png'); f.style.display = 'block';
    ringAt(CX, 210, '#7fe8ff'); SFX('hit', 1, .4); flash(.5, 700); await wait(260);
    $('sbSans').style.transition = 'opacity 1.1s'; $('sbSans').style.opacity = '0'; f.style.opacity = '1';
    await wait(1400);
    await bubble('heh. thanks, kid. ...and you too, pal.', { hold: 1500 });
    R.api.musicStop(3);
    const e = $('sbBlack'); e.style.transition = 'opacity 2.4s'; e.style.opacity = '1';
    await wait(2800); await caption('Even Sans deserves a happy ending.', 1500); await wait(300);
  }
  async function lastChance() {                             // màn đen: Sans nói "last chance"
    showHud(false); R.api.musicStop(1.2); $('sbBlack').style.opacity = '1'; await wait(1400);
    for (const ln of ['...heh.', 'so this is it.', 'i can\'t screw up this last chance i\'ve been given.']) await caption(ln, 700, 330);
    await wait(500);
  }
  async function phase4() {
    setPhaseUi(3); setBg(3, true); $('sbBlack').style.opacity = '0'; $('sbSans').style.opacity = '1';
    R.music = R.api.musicPlay('sb4', .55, true);
    await playOnce('p4_intro'); flash(.6, 500);
    await setClip('p4_idle', { loop: true });
    showHud(true); setSansHp(25); await wait(400);
    await bubble('this is it. no more holding back.');
    if (await askUntilRight() === 'lose') return 'lose';
    await slashOnSans({ ms: 1100 }); hurtSans(12); await wait(300);
    await bubble('...gh. not bad, kid.', { hold: 500 });
    if (await askUntilRight() === 'lose') return 'lose';
    // đòn cuối: hai vết chém chéo, Sans tan thành bụi
    slashOnSans({ rot: -35, ms: 500 }); await wait(260); await slashOnSans({ rot: 35, ms: 1300 }); setSansHp(0); flash(.9, 600); shake(600, 12); SFX('bomb', 1, .5);
    await wait(500); await dustAway(1800); await wait(500);
    return 'ok';
  }

  // ======================= vào / ra =======================
  // ---- bảng đo khi mở trang với ?dbg : báo số liệu thật trên máy người chơi (fps, khung video rớt, lệch tiếng/hình) ----
  function wantDbg() { try { return /[?&]dbg\b/.test(location.search) || /[?&]dbg\b/.test(window.top.location.search); } catch (e) { try { return /[?&]dbg\b/.test(location.search); } catch (e2) { return false; } } }
  function startDbg() {
    if (!wantDbg() || !R) return;
    window.__sbAtk = (k) => attack(k); window.__sbGsc = () => !!(R && R.gsc);                       // thử từng đòn: __sbAtk('bones' | 'cross' | 'fence' | 'gaster' | 'blast')
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;left:4px;top:4px;z-index:100000;background:rgba(0,0,0,.78);color:#0f0;font:11px/1.35 monospace;padding:5px 7px;white-space:pre;pointer-events:none;max-width:96vw';
    document.body.appendChild(el); R.dbgEl = el;
    const S = { raf: [], lt: 0, ltMax: 0, vf: { id: '', last: 0, dt: [] }, t0: performance.now() };
    let last = performance.now();
    const loop = (t) => { S.raf.push(t - last); last = t; R.dbgRaf = requestAnimationFrame(loop); };
    R.dbgRaf = requestAnimationFrame(loop);
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { S.lt++; S.ltMax = Math.max(S.ltMax, e.duration); } }).observe({ entryTypes: ['longtask'] }); } catch (e) {}
    const hook = (v) => {
      if (v.__dbg || !v.requestVideoFrameCallback) return; v.__dbg = 1;
      const cb = (now) => { if (v.id === R.vcur || v.style.opacity === '1') { if (S.vf.id === v.id && S.vf.last) S.vf.dt.push(now - S.vf.last); S.vf.id = v.id; S.vf.last = now; } v.requestVideoFrameCallback(cb); };
      v.requestVideoFrameCallback(cb);
    };
    R.dbgTimer = setInterval(() => {
      ['sbVa', 'sbVb'].forEach((id) => { const v = $(id); if (v) hook(v); });
      const r = S.raf.splice(0).sort((a, b) => a - b), d = S.vf.dt.splice(0);
      const fps = r.length, p95 = r.length ? r[Math.floor(r.length * .95)] : 0, mx = r.length ? r[r.length - 1] : 0;
      const v = (typeof VID === 'function') ? VID() : null; let q = null; try { q = v && v.getVideoPlaybackQuality ? v.getVideoPlaybackQuality() : null; } catch (e) {}
      const n = d.length, c33 = d.filter((x) => x > 25 && x < 42).length, c50 = d.filter((x) => x >= 42 && x < 58).length, cb = d.filter((x) => x >= 58).length;
      const m = R.music ? R.music.currentTime : -1;
      let off = ''; if (R.clip === 'p3_tl' && v && m >= 0) off = '  lech tieng-hinh: ' + Math.round((m - 46.33 - v.currentTime) * 1000) + 'ms (+ = hinh tre)';
      el.textContent = 'DBG ' + (R.clip || '-') + '  nhac ' + (m >= 0 ? m.toFixed(1) : '-') + 's\n' +
        'trang: ' + fps + ' fps  p95 ' + p95.toFixed(0) + 'ms  max ' + mx.toFixed(0) + 'ms  longtask ' + S.lt + ' (max ' + S.ltMax.toFixed(0) + 'ms)\n' +
        'video: ' + (q ? 'rot ' + q.droppedVideoFrames + '/' + q.totalVideoFrames : 'n/a') + '  khung/s ' + n + '  deu(33ms) ' + c33 + '  hoi tre(50ms) ' + c50 + '  tre nang(>58ms) ' + cb + off;
    }, 1000);
  }
  function stopDbg() { try { if (R && R.dbgTimer) clearInterval(R.dbgTimer); if (R && R.dbgRaf) cancelAnimationFrame(R.dbgRaf); if (R && R.dbgEl) R.dbgEl.remove(); } catch (e) {} }
  async function run(api) {
    R = { api, t: api.t, snd: null, bag: [], hp: HP_MAX, ph: 0, shieldUsed: false, hintUsed: false, busy: false, ready: false, vcur: 'sbVb', bgTop: 'B', music: null, sweat: [] };
    build(api); startDbg();
    await Promise.all([loadSounds(api), warm()]);
    api.chk(R.t);
    api.stage.classList.remove('flo', 'evil', 'boss', 'dark', 'gas', 'qdark'); api.stage.classList.add('sboss');
    $('sboss').style.display = 'block'; $('sbEnd').style.opacity = '0'; $('sbBlack').style.opacity = '0'; $('sbSans').style.opacity = '1';
    $('sbHeart').style.visibility = 'visible'; $('sbBox').style.borderColor = '#fff';
    $('sbShield').onclick = useShield; $('sbHint').onclick = useHint; drawHp(); updItems(); showHud(false); setBg(0, true);
    // nhân vật bí ẩn giải thích luật (khung thoại của trang chính)
    await setClip('p1_idle', { loop: true }); await api.fadeIn(500); api.chk(R.t);
    await talk('q', 'That is SANS. And this time, he is not holding back.');
    await talk('q', 'You have 15 HP. Answer his questions: a right answer pushes the fight forward, but a wrong answer lets a GASTER BLASTER hit your heart.');
    await talk('q', 'He has 3 phases. In phases 1 and 2 you need 3 right answers each, and his look changes after the second one. The last phase keeps the questions coming until the music ends. The more he is hurt, the more answers you have to choose from!');
    await talk('q', 'In the last phase the questions get HARD and the clock is ticking. Answers only unlock in the last 5 seconds of each countdown, and time running out counts as a wrong answer!');
    await talk('q', 'The SHIELD gives you +3 HP, and the HINT removes half of the wrong answers. Each one can only be used once.');
    await talk('q', 'Win and you get 1 candy. Lose, and there is no second try. Candy only shows up when the fight ends. Good luck!');
    let r = await phase1(); if (r === 'ok') r = await phase2(); if (r === 'ok') r = await phase3(); /* phase 4 đã bỏ: cảnh kết (video part_15) sẽ làm sau, tạm thời thắng phase 3 là nhận kẹo */
    if (r === 'lose') {
      R.api.musicStop(.6); await hidePanel(); showHud(false);
      await wait(400); await heartBreak(); R.api.chk(R.t);
      $('sbSans').style.opacity = '1'; await bubble('heh... that\'s it? ...see ya, kid.', { hold: 1400 });
      await wait(400);
      return { outcome: 'lose', candy: 0 };
    }
    showHud(false);
    return { outcome: 'win', candy: 1 };
  }

  function cleanup() {
    try { stopIdle3(); } catch (e) {}
    try { stopDbg(); } catch (e) {}
    try { if (R) { cancelAnimationFrame(R.raf); cancelAnimationFrame(R.graf); if (R.kd) document.removeEventListener('keydown', R.kd, true); } } catch (e) {}
    try {                                                   // trả lại các khung đã bị chặt và nút X / nút bỏ qua
      if (R && R.qk) document.removeEventListener('keydown', R.qk, true);
      window.__sansNoX = false; window.__sansNoNext = false;
      ['sbShield', 'sbHint', 'bX', 'bNext'].forEach((id) => { const e = $(id); if (e) e.classList.remove('sbChopped'); });
      const m = $('sbMys'); if (m) m.style.display = 'none';
      if (R && R.legOrig !== undefined) { const lg = $('sbLeg'); if (lg) lg.innerHTML = R.legOrig; R.legOrig = undefined; }
      ['sbBox', 'sbHeart'].forEach((id) => { const e = $(id); if (e) { e.style.transition = ''; e.style.transform = ''; e.style.translate = ''; e.style.filter = ''; } });
      if (R && R.flAll) { try { R.flAll.remove(); } catch (e) {} R.flAll = null; }
      const sbs = $('sbSans'); if (sbs) { sbs.style.zIndex = ''; sbs.style.transition = ''; }
    } catch (e) {}
    try {
      const b = $('sboss'); if (b) {
        b.style.display = 'none'; ['sbVa', 'sbVb', 'sbSlash', 'sbScene'].forEach((id) => { try { $(id).pause(); } catch (e) {} }); $('sbScene').style.opacity = '0'; $('sbBox').style.opacity = ''; $('sbHeart').style.opacity = '';
        $('sbPanel').style.display = 'none'; $('sbFx').innerHTML = ''; $('sbSansFx').innerHTML = ''; $('sbBub').style.display = 'none'; $('sbCap').style.display = 'none'; $('sbWrap').style.transform = ''; $('sbWrap').style.filter = '';
        $('sbDust').getContext('2d').clearRect(0, 0, 1280, 460); $('sbGas').style.opacity = '0'; $('sbSlash').style.display = 'none'; $('sbBgFx').innerHTML = ''; ['sbHp', 'sbPl', 'sbIt', 'sbLeg'].forEach((id) => { $(id).style.opacity = '0'; });
      }
      const st = document.getElementById('stage'); if (st) st.classList.remove('sboss');
    } catch (e) {}
    try { if (R && R.api) R.api.musicStop(0); } catch (e) {}
    R = null;
  }
  window.SansBoss = { run, cleanup, warm };
})();
