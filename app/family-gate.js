/* STEAM Playground 📲 offline app — 🗝️ key-1 (✨ Polish chat, Aowu 2026-12-30 12:48 "when type and click Link, can it popup an animated loading screen? and thank you card + welcome card?").
   📖 Story: without the family key the old playground sleeps. The lock on its gate is a sleepyhead with a keyhole for a mouth: it TASTES every key.
      Right key = it wakes up happy, every turn of the key lights a lantern and brings a friend to the fence, the gate opens and the day comes back.
      Wrong key = it spits the key out. 🌱 Origin: the same mended wood, rope and lanterns as the four houses on the Dashboard (HouseBadge friends).
   🧍 Order: loading screen → "Thank you!" (to the grown-up who typed) → "Welcome home!" (the family's own avatars) → the app.
   The loading part is honest: "it fits" is shown only once the key really opened the link, the gate opens only once the family's Sheet is on this device.
   API: FamilyGate.open({kind, again, online(), link(), retry(), players(), status(), done(), wrong(message), later()})
        link() / retry() → Promise {pulled, error, online} or a rejection (the key is wrong) · players() → Promise [{name, av, house}] · FamilyGate.now = the open one (tests, films).
   Loaded by offline-ui.js only when somebody opens the family key card. */
(function () {
  'use strict';
  if (window.FamilyGate) return;
  var INK = '#2A1E3A', NS = 'http://www.w3.org/2000/svg', TAU = Math.PI * 2;
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); }, part = function (t, a, b) { return clamp((t - a) / (b - a)); };
  var ease = function (v) { return v * v * (3 - 2 * v); }, mix = function (a, b, v) { return a + (b - a) * v; };
  var over = function (v) { return 1 + 2.7 * Math.pow(v - 1, 3) + 1.7 * Math.pow(v - 1, 2); };   // goes a little too far, comes back
  var bump = function (t, a, b) { return Math.sin(part(t, a, b) * Math.PI); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var snd = function (verb, of, o) { try { if (window.UISound && UISound.did) UISound.did(verb, of, o); } catch (e) { } };
  var FRIENDS = ['albahorn', 'vulpemist', 'igniswing', 'undatide'], SPOT = [[22, 331], [68, 326], [332, 326], [378, 331]], LAMPS = 7;

  var css = document.createElement('style');
  css.textContent = [
    '.off-ov.fg{display:block;padding:0;overflow:hidden;background:#8ED3F7;font-family:Fredoka,Nunito,"Segoe UI",sans-serif;color:#33264A;touch-action:manipulation;-webkit-user-select:none;user-select:none;animation:fgin .3s ease-out}',
    '.fg.out{opacity:0;transition:opacity .3s}@keyframes fgin{from{opacity:0}}',
    '.fg-sky{position:absolute;inset:0;background:linear-gradient(#231E52 8%,#4A3B86 40%,#C9738F 66%)}',
    '.fg-land{position:absolute;left:0;right:0;bottom:0;background:#6DB84F}.fg-land i{position:absolute;inset:0;background:#241C54}',
    '.fg-s{position:absolute;left:0;width:100%;height:100%;overflow:visible;transform-origin:50% 70%}',
    '.fg-say{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(18px + var(--home-b,0px));width:max-content;max-width:calc(100% - 32px);box-sizing:border-box;padding:9px 20px 11px;border:3px solid ' + INK + ';border-radius:16px;background:#E2B06F;box-shadow:0 4px 0 ' + INK + ';font-weight:700;font-size:clamp(17px,2.6vmin,22px);line-height:1.25;text-align:center;transition:opacity .25s}',
    '.fg-say.pop{animation:fgsay .38s cubic-bezier(.2,1.5,.4,1)}@keyframes fgsay{from{transform:translateX(-50%) scale(.86)}}',
    '.fg-say small{display:block;font:700 14px/1.3 Nunito,sans-serif;color:#4B3520}',
    '.fg-hold{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px 16px calc(16px + var(--home-b,0px));box-sizing:border-box;overflow:auto;pointer-events:none}',
    '.fg-card{position:relative;flex:none;margin:auto;width:min(400px,100%);box-sizing:border-box;padding:24px 22px 22px;text-align:center;background:#FFFCF3;border:3px solid ' + INK + ';border-radius:24px;box-shadow:0 7px 0 ' + INK + ';pointer-events:auto}',
    '.fg-card h3{margin:6px 0 8px;font:700 34px/1.1 Fredoka,Nunito,sans-serif;color:#33264A}.fg-card p{margin:0 0 8px;font:600 17px/1.45 Nunito,"Segoe UI",sans-serif;color:#4C3F63}',
    '.fg-card button{display:block;width:100%;min-height:56px;margin-top:14px;padding:6px 16px 9px;border:3px solid ' + INK + ';border-radius:17px;background:#FFD54A;color:' + INK + ';box-shadow:0 4px 0 ' + INK + ';font:700 21px Fredoka,Nunito,sans-serif;cursor:pointer}',
    '.fg-card button.b2{background:#fff;font-size:18px;min-height:50px}.fg-card button:active{transform:translateY(3px);box-shadow:0 1px 0 ' + INK + '}.fg-card button:focus-visible{outline:3px solid #3A78E0;outline-offset:3px}',
    /* the thank-you note comes down on two ropes and swings; the welcome board pops up on the grass */
    '.fg-note{transform-origin:50% -60vh;animation:fgdrop 1.15s cubic-bezier(.3,1.25,.5,1) both}.fg-note.up{animation:fgup .42s ease-in both}',
    '.fg-note:before,.fg-note:after{content:"";position:absolute;bottom:calc(100% - 4px);width:7px;height:100vh;border:solid ' + INK + ';border-width:0 2.5px;background:repeating-linear-gradient(160deg,#EBCB92 0 6px,#A9793C 6px 8px)}.fg-note:before{left:17%}.fg-note:after{right:17%}',
    '@keyframes fgdrop{0%{transform:translateY(-110vh) rotate(1.8deg)}55%{transform:translateY(0) rotate(-1.3deg)}76%{transform:rotate(.8deg)}90%{transform:rotate(-.35deg)}100%{transform:none}}@keyframes fgup{30%{transform:translateY(16px)}100%{transform:translateY(-120vh)}}',
    '.fg-pic{display:block;width:100%;height:132px;overflow:visible}',
    '.fg-home{margin:auto;flex:none;width:min(440px,100%);pointer-events:auto}.fg-home canvas{display:block;width:100%;height:136px;margin-bottom:-13px}.fg-home .fg-card{width:100%;background:#E9BC80;animation:fgpop .5s cubic-bezier(.2,1.5,.4,1) both}.fg-home .fg-card p{color:#4B3520}',
    '@keyframes fgpop{from{transform:translateY(70px) scale(.8);opacity:0}}',
    '.fg-names{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;margin:4px 0 12px}.fg-names span{display:inline-flex;align-items:center;gap:6px;min-height:32px;max-width:100%;box-sizing:border-box;padding:2px 13px 3px;border:2.5px solid ' + INK + ';border-radius:999px;background:#FFFCF3;font-weight:700;font-size:16px;overflow:hidden}.fg-names i{flex:none;width:24px;height:24px;margin-left:-6px;background:center/contain no-repeat}',
    '@media (max-height:520px) and (orientation:landscape){.fg-say,.fg-say.pop{left:auto;right:calc(16px + env(safe-area-inset-right));bottom:calc(14px + var(--home-b,0px));transform:none;animation:none;max-width:calc(50% - 124px)}}',
    '@media (max-width:360px){.fg-card h3{font-size:28px}}',
    '@media (max-height:520px){.fg-card{padding:12px 20px 14px;width:min(520px,100%)}.fg-card h3{font-size:26px;margin:2px 0 4px}.fg-card p{font-size:15.5px;margin-bottom:4px}.fg-pic{height:84px}.fg-home{width:min(560px,100%)}.fg-home canvas{height:104px}.fg-names{margin-bottom:6px}.fg-card button{margin-top:8px;min-height:48px;font-size:19px}}',
    '@media (prefers-reduced-motion:reduce){.off-ov.fg,.fg-say.pop,.fg-note,.fg-note.up,.fg-home .fg-card{animation:none}}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- the pictures ---------- */
  var L = function (w) { return ' stroke="' + INK + '" stroke-width="' + (w || 3) + '" stroke-linejoin="round" stroke-linecap="round"'; };
  var P = function (d, f, ex) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (ex || '') + '/>'; }, C = function (x, y, r, f, ex) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (ex || '') + '/>'; };
  var B = function (x, y, w, h, f, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + (ex || '') + '/>'; };
  var WOOD = ['#D9A066', '#CD9258', '#E0AB74', '#C98C50'];
  function friend(k) { var kit = window.HouseBadge && HouseBadge.kit; return kit && kit.FRIEND[k] ? kit.FRIEND[k](kit.line) : C(40, 40, 28, { albahorn: '#C3CDE2', vulpemist: '#25A871', igniswing: '#D2304A', undatide: '#3A78E0' }[k], L(2.6)) + C(31, 38, 4, INK) + C(49, 38, 4, INK) + P('M32 50C36 55 44 55 48 50', 'none', L(2.6)); }
  // the key: its ring sits on 0,0 and its beard hangs down (the beard is its own group, so it can go INTO the lock)
  var KEY = function (a) { return '<g' + (a ? ' data-g="beard"' : '') + '>' + B(-5.5, 12, 11, 52, '#FFC53D', ' rx="4"' + L(3)) + P('M5 44H19V53H5ZM5 57H15V64H5Z', '#FFC53D', L(3)) + B(-2.5, 20, 3, 34, '#FFF0B8', ' rx="1.5"') + '</g>' +
    P('M0 19C-12 14-23 6-23-7-23-17-15-23-8-22-4-21-1-18 0-15 1-18 4-21 8-22 15-23 23-17 23-7 23 6 12 14 0 19Z', '#FFD54A', L(3.2)) + P('M0 8C-6 5-12 1-12-6-12-11-8-13-5-12-2-11-1-9 0-7 1-9 2-11 5-12 8-13 12-11 12-6 12 1 6 5 0 8Z', '#E2553F', L(2.4)) + P('M-17-9C-17-14-13-17-10-17', 'none', ' stroke="#fff" stroke-width="3" stroke-linecap="round"'); };
  var CLOUD = 'M24 54C8 54 4 36 20 32 18 14 44 8 54 20 64 2 102 0 112 18 126 8 152 16 150 32 170 32 172 54 152 54Z';
  function door(side) {   // drawn for the left leaf (hinge at 0, 87 wide), the right one is mirrored
    var s = '', i; for (i = 0; i < 5; i++) s += P('M' + (1 + i * 17.2) + ' 186V' + (24 - i * 4.4) + 'L' + (9.6 + i * 17.2) + ' ' + (10 - i * 4.4) + 'L' + (18.2 + i * 17.2) + ' ' + (24 - i * 4.4) + 'V186Z', WOOD[(i + side) % 4], L(3));
    s += P('M4 158 82 62', 'none', ' stroke="' + INK + '" stroke-width="17"') + P('M4 158 82 62', 'none', ' stroke="#B97C43" stroke-width="11.5"') + B(-3, 44, 91, 15, '#B97C43', ' rx="3"' + L(3)) + B(-3, 154, 91, 15, '#B97C43', ' rx="3"' + L(3));
    [51.5, 161.5].forEach(function (y) { for (i = 0; i < 5; i++) s += C(9.6 + i * 17.2, y, 2, INK); });
    return s + (side ? '<g transform="translate(34 110) rotate(-8)">' + B(-13, -12, 26, 24, '#F3A7C4', ' rx="2"' + L(2.2)) + B(-10, -9, 20, 18, 'none', ' stroke="#FFFCF3" stroke-width="1.8" stroke-dasharray="3.5 3"') + '</g>' : '');
  }
  function fence(x0, x1) { var s = '', i = 0, x; for (x = x0; x < x1; x += 22, i++) s += P('M' + x + ' 440V' + (352 + (i * 7) % 5) + 'L' + (x + 11) + ' ' + (341 + (i * 7) % 5) + 'L' + (x + 22) + ' ' + (352 + (i * 7) % 5) + 'V440Z', WOOD[(i * 3 + 1) % 4], L(3)); return s + B(x0, 368, x1 - x0, 11, '#B97C43', L(3)) + B(x0, 416, x1 - x0, 11, '#B97C43', L(3)); }
  var lampAt = function (i) { var u = (i + .5) / LAMPS; return [113 + 174 * u, 199 + Math.sin(u * Math.PI) * 20]; };
  var LCOL = ['#FF8E72', '#FFD54A', '#7FDDB0', '#8FC4F7', '#C6A2FF', '#FFD54A', '#FF9FC4'];
  function scene() {
    var i, s = '<defs><radialGradient id="fg-gl"><stop offset=".2" stop-color="#FFE27A" stop-opacity=".9"/><stop offset="1" stop-color="#FFE27A" stop-opacity="0"/></radialGradient></defs>';
    // the sun comes up behind the hill (the moon is drawn above the night, or it would be grey)
    s += '<g data-g="sun">' + C(0, 0, 40, '#FFE27A', ' opacity=".45"') + C(0, 0, 26, '#FFD54A', L(3)) + '</g>';
    s += '<g data-g="clouds">' + [[-190, 40, 1.1], [96, 6, .6], [262, 52, .74], [470, 20, 1.15]].map(function (c) { return '<path transform="translate(' + c[0] + ' ' + c[1] + ') scale(' + c[2] + ')" d="' + CLOUD + '" fill="#fff"/>'; }).join('') + '</g>';
    s += '<g data-g="stars">' + [[30, 60], [92, 24], [150, 84], [226, 30], [300, 90], [366, 44], [-60, 70], [-150, 30], [470, 60], [560, 100], [-240, 100], [660, 40]].map(function (p, n) { return P('M' + p[0] + ' ' + (p[1] - 6) + 'q1.4 4.6 6 6q-4.6 1.4-6 6q-1.4-4.6-6-6q4.6-1.4 6-6Z', '#FFF3C4', ' data-st="' + n + '"'); }).join('') + '</g>';
    s += P('M-900 442V380C-700 300-520 330-340 366-180 300-40 300 90 356 200 318 330 300 460 352 640 290 860 330 1300 380V442Z', '#8CCB6A', L(3));
    // the big wheel of the old playground, seen over the gate: it stands still until the gate opens
    s += P('M200 292 172 412M200 292 228 412', 'none', L(9)) + P('M200 292 172 412M200 292 228 412', 'none', ' stroke="#8FA3C8" stroke-width="4" stroke-linecap="round"') + '<g data-g="wheel">' + C(0, 0, 58, 'none', L(8)) + C(0, 0, 58, 'none', ' stroke="#F1EEFA" stroke-width="3.4"');
    for (i = 0; i < 8; i++) { var a = i * TAU / 8, x = Math.cos(a) * 58, y = Math.sin(a) * 58; s += P('M0 0L' + x.toFixed(1) + ' ' + y.toFixed(1), 'none', L(2.4)); }
    for (i = 0; i < 8; i++) { var a2 = i * TAU / 8; s += '<g transform="translate(' + (Math.cos(a2) * 58).toFixed(1) + ' ' + (Math.sin(a2) * 58).toFixed(1) + ')"><g data-cab="1">' + P('M-9 2H9C9 12 5 16 0 16-5 16-9 12-9 2Z', LCOL[i % 7], L(2.4)) + P('M-10 2C-8-7 8-7 10 2Z', '#FFFCF3', L(2.4)) + '</g></g>'; }
    s += C(0, 0, 8, '#FFD54A', L(3)) + '</g>';
    s += B(-1200, 438, 2800, 900, '#7CC65A', L(3)) + P('M172 440H228L330 760H70Z', '#F3D9A4') + P('M172 440 70 760M228 440 330 760', 'none', L(3));
    s += P('M20 486q4-10 8 0M356 500q4-10 8 0M60 530q4-10 8 0M330 466q4-10 8 0M-120 490q4-10 8 0M500 500q4-10 8 0', 'none', ' stroke="#4C9A38" stroke-width="3" stroke-linecap="round"');
    s += B(-1200, -900, 2800, 2400, '#1F1850', ' data-g="night1"');
    s += FRIENDS.map(function (k, n) { return '<g data-fr="' + n + '"><g transform="translate(-25 -48) scale(.63)">' + friend(k) + '</g></g>'; }).join('');
    s += '<g>' + fence(-1000, 88) + fence(313, 1400) + '<g data-g="dl">' + door(0) + '</g><g data-g="dr">' + door(1) + '</g>';
    [87, 287].forEach(function (x) { s += B(x, 196, 26, 246, '#A86B36', ' rx="3"' + L(3.4)) + P('M' + (x + 8) + ' 214V300M' + (x + 17) + ' 260V390', 'none', ' stroke="#7F4C22" stroke-width="2.4" stroke-linecap="round" opacity=".6"') + P('M' + (x - 5) + ' 197 ' + (x + 13) + ' 178 ' + (x + 31) + ' 197Z', '#D2304A', L(3)); });
    s += '</g>';
    s += '<g data-g="sign">' + B(94, 146, 12, 40, '#A86B36', L(3)) + B(294, 146, 12, 40, '#A86B36', L(3)) + P('M66 116 74 108H326L334 116 328 132 334 150 326 158H74L66 150 72 132Z', '#E2B06F', L(3.6)) + P('M84 117H132M250 151H316M86 151H112M286 117H318', 'none', ' stroke="#B97C43" stroke-width="2.4" stroke-linecap="round"') + C(80, 133, 3, INK) + C(320, 133, 3, INK) + '<text x="200" y="142" text-anchor="middle" font-family="Fredoka,Nunito,sans-serif" font-weight="700" font-size="22" fill="' + INK + '">STEAM Playground</text></g>';
    s += B(-1200, -900, 2800, 2400, '#1F1850', ' data-g="night2"') + '<g data-g="moon">' + C(0, 0, 44, 'url(#fg-gl)', ' opacity=".35"') + P('M8-23A24 24 0 1 0 23 11 20 20 0 0 1 8-23Z', '#FFF3C4', L(3)) + '</g>';
    // lanterns: outside the night, so their light is real light
    s += P('M113 196C150 226 250 226 287 196', 'none', L(3));
    for (i = 0; i < LAMPS; i++) { var p = lampAt(i); s += '<g transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')"><g data-lamp="' + i + '">' + C(0, 14, 30, 'url(#fg-gl)', ' data-glow="1" opacity="0"') + P('M0-1V5', 'none', L(2.4)) + P('M-7 6C-14 10-14 20-7 24H7C14 20 14 10 7 6Z', '#6A6390', ' data-shade="1"' + L(2.6)) + P('M-7 6H7M-6 24H6', 'none', L(3)) + '</g></g>'; }
    // the lock
    s += '<g data-g="lock"><ellipse data-g="lshade" cx="0" cy="54" rx="42" ry="6" fill="' + INK + '" opacity="0"/><g data-g="shackle">' + P('M-25-24V-48A25 25 0 0 1 25-48V-24', 'none', L(18)) + P('M-25-24V-48A25 25 0 0 1 25-48V-24', 'none', ' stroke="#C3CDE2" stroke-width="11.5"') + P('M-26-44A25 25 0 0 1-8-68', 'none', ' stroke="#fff" stroke-width="3.6" stroke-linecap="round"') + '</g>' +
      B(-48, -30, 96, 84, '#FFC53D', ' rx="21"' + L(3.8)) + P('M-46 26C-20 36 20 36 46 26V34C46 46 38 52 27 52H-27C-38 52-46 46-46 34Z', '#EFA32B') + B(-48, -30, 96, 84, 'none', ' rx="21"' + L(3.8)) + P('M-37-10C-37-17-32-21-26-21', 'none', ' stroke="#FFF0B8" stroke-width="5" stroke-linecap="round"') +
      '<g data-g="cheeks">' + C(-33, 13, 6.5, '#FF8E72', ' opacity=".8"') + C(33, 13, 6.5, '#FF8E72', ' opacity=".8"') + '</g>' +
      '<g data-g="eopen">' + [-20, 20].map(function (x) { return '<g transform="translate(' + x + ' -3)"><g data-eye="1"><ellipse rx="10" ry="11.5" fill="#fff"' + L(2.8) + '/><g data-pupil="1">' + C(0, 1, 5.6, INK) + C(2, -1.4, 2, '#fff') + '</g></g></g>'; }).join('') + '</g>' +
      '<g data-g="esleep">' + P('M-30-3C-26 3-14 3-10-3M10-3C14 3 26 3 30-3', 'none', L(3.6)) + '</g><g data-g="ehappy">' + P('M-30 1C-27-10-13-10-10 1M10 1C13-10 27-10 30 1', 'none', L(4)) + '</g><g data-g="esqueeze">' + P('M-29-10-14-3-29 4M29-10 14-3 29 4', 'none', L(4)) + '</g>' +
      '<g data-g="hole"><g transform="translate(0 25)">' + P('M-9-7A10.5 10.5 0 1 1 9-7L13 17H-13Z', '#4A2413', ' transform="translate(0 0)"' + L(3)) + '</g></g><g data-g="tongue">' + P('M-8 38C-8 54 8 54 8 38Z', '#F0708C', L(2.8)) + P('M0 40V46', 'none', ' stroke="#B9405E" stroke-width="2" stroke-linecap="round"') + '</g></g>';
    s += '<g data-g="key">' + KEY(1) + '</g>';
    s += '<g data-g="zz">' + [0, 1, 2].map(function (n) { return '<text data-z="' + n + '" font-family="Fredoka,sans-serif" font-weight="700" font-size="' + (17 + n * 5) + '" fill="#FFFCF3"' + L(4) + ' paint-order="stroke">z</text>'; }).join('') + '</g><g data-g="conf"></g>';
    return s;
  }

  /* ---------- one visit to the gate ---------- */
  function open(o) {
    if (open.now) open.now.close();
    var CALM = false; try { CALM = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { }
    var root = document.createElement('div'); root.className = 'off-ov fg'; root.id = 'off-gate'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Linking to the family');
    root.innerHTML = '<div class="fg-sky"></div><div class="fg-land"><i></i></div><svg class="fg-s" viewBox="0 0 400 560" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' + scene() + '</svg><div class="fg-say" role="status" aria-live="polite"></div><div class="fg-hold"></div>';
    document.body.appendChild(root);
    var svg = root.querySelector('svg'), sayEl = root.querySelector('.fg-say'), hold = root.querySelector('.fg-hold'), night = root.querySelector('.fg-sky'), land = root.querySelector('.fg-land'), dark = land.firstChild;
    var G = {}; svg.querySelectorAll('[data-g]').forEach(function (e) { G[e.dataset.g] = e; });
    var all = function (q) { return [].slice.call(svg.querySelectorAll(q)); }, fr = all('[data-fr]'), lamps = all('[data-lamp]'), glow = all('[data-glow]'), shade = all('[data-shade]'), eyes = all('[data-eye]'), pupils = all('[data-pupil]'), zz = all('[data-z]'), cabs = all('[data-cab]'), stars = all('[data-st]');
    var tf = function (e, x, y, r, sx, sy) { e.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')' + (r ? ' rotate(' + r.toFixed(2) + ')' : '') + (sx != null ? ' scale(' + sx.toFixed(3) + ' ' + (sy == null ? sx : sy).toFixed(3) + ')' : '')); };
    var show = function (e, v) { e.style.display = v ? '' : 'none'; }, op = function (e, v) { e.setAttribute('opacity', v.toFixed(3)); };
    // a tall phone: the gate stands a bit higher, with grass under it
    function fit() { var W = root.clientWidth, H = root.clientHeight, k = Math.min(W / 400, H / 560), up = Math.max(0, H - 560 * k) * .46; svg.style.top = (-up) + 'px'; land.style.height = Math.max(0, up + 2) + 'px'; }
    fit(); window.addEventListener('resize', fit);

    /* st: in → taste → (spit → back to the key card) | load → open → thanks → home, or later (no internet / the Sheet is silent) */
    var st = 'in', t0 = 0, T = 0, last = 0, raf = 0, dead = false, answer = null, fits = false, lit = 0, wind = 0, cards = null, cues = {}, spinAt = 0, wheel = 0, day = 0, pending = null, conf = [];
    var skip = false; root.addEventListener('pointerdown', function () { if (st === 'spit') skip = true; });   // a tap goes straight back to typing
    var once = function (id, f) { if (!cues[id]) { cues[id] = 1; f(); } };
    function go(s) { st = s; t0 = T; Object.keys(cues).forEach(function (k) { if (k.charAt(0) === '.') delete cues[k]; }); }
    function say(a, b) { var h = esc(a) + (b ? '<small>' + esc(b) + '</small>' : ''); if (say.h === h) return; say.h = h; sayEl.innerHTML = h; sayEl.style.opacity = a ? 1 : 0; sayEl.classList.remove('pop'); void sayEl.offsetWidth; sayEl.classList.add('pop'); }
    function run(p) {
      answer = null; var mine = pending = p;
      p.then(function (r) { if (pending === mine) answer = r && r.pulled ? { ok: 1 } : r && r.error === 'key' ? { wrong: 'This key is an old one. The family has a newer key.' } : { later: 1, error: (r && r.error) || '' }; },
        function (e) { var m = String((e && e.message) || e), odd = !/^🔑/.test(m); if (pending === mine) answer = { wrong: odd && o.online && !o.online() ? 'No internet right now. Connect this ' + (o.kind || 'device') + ', then try the key again.' : m, odd: odd }; });   // odd = the key was never really tried (no internet, not set up): the lock blames nobody
    }
    function lamp(i) { return clamp(lit - i); }
    // the lock's own pose, set by every state and drawn once a frame
    function step(now) {
      if (dead) return; raf = requestAnimationFrame(step);
      var dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; api.tick(dt);
    }
    function tick(dt) {
      T += dt; var t = T - t0, K = { x: 200, y: 362, r: 0, sx: 1, sy: 1, eye: 'open', lid: 1, px: 0, py: 0, sh: 0, tongue: 0, hole: 1 }, Q = null, S = o.status ? o.status() : {}, calm = CALM ? 0 : 1;
      if (!fits && S && S.mode === 'family' && S.linked && S.syncing && !S.keyBad) fits = true;
      if (st === 'in') {
        // the key hops up from the button, boops the sleeping lock awake, takes a run-up and dives into its mouth
        if (CALM && t < 1.7) { T += 1.7; t = 1.7; }
        say('Trying the key…');
        var a = ease(part(t, .05, .62)), b1 = ease(part(t, .86, 1.12)), c1 = part(t, 1.12, 1.4); c1 *= c1;
        var x = mix(mix(200, 214, a), mix(214, 262, b1), b1), y = mix(660, 292, a) - Math.sin(a * Math.PI) * 60; y = mix(y, 250, b1); x = mix(x, 200, c1); y = mix(y, 384, c1);
        Q = { x: x, y: y, r: mix(mix(-200, 0, a) + bump(t, .56, .8) * 10, 34, b1) * (1 - c1), k: mix(1.5, 1, a), beard: 1 - ease(part(t, 1.33, 1.5)) * .9 };
        var boop = bump(t, .58, .84), gulp = bump(t, 1.38, 1.66);
        K.eye = t < .62 ? 'sleep' : 'open'; K.lid = 1 + bump(t, .66, .95) * .35; K.sy = 1 - boop * .17 + gulp * .1 + (t < .58 ? Math.sin(T * 2.2) * .025 : 0) + bump(t, .84, 1.1) * .06; K.sx = 1 + boop * .12 - gulp * .05; K.y += (1 - K.sy) * 40; K.py = -4 * part(t, .8, .95) + 7 * part(t, 1.2, 1.4); K.px = 4 * b1 * (1 - c1); K.hole = 1 + .35 * bump(t, .95, 1.45);
        if (t > .58) once('.boop', function () { snd('hit', 'metal', { size: .15 }); }); if (t > 1.4) once('.gulp', function () { snd('open', 'metal', { size: .5 }); });
        if (t > 1.7) go('taste');
      } else if (st === 'taste') {
        // chew, chew, think. Never a made-up answer: it goes on until the key was really tried
        var cy = t % 1.6, ch = cy < 1 ? Math.sin(cy * TAU * 2.5) * calm : 0;
        K.sy = 1 + ch * .045; K.sx = 1 - ch * .035; K.y += -ch * 1.5; K.px = (Math.floor(t / 1.6) % 2 ? -4.5 : 4.5) * ease(part(cy, .95, 1.1)) * calm; K.py = -4; K.lid = cy > 1.42 ? .15 : cy < 1 ? .72 : 1; K.r = cy > 1 ? 4 * Math.sin((cy - 1) / .6 * Math.PI) * calm : 0;
        Q = { x: 200, y: 384, r: ch * 15, k: 1, beard: .1 };
        if (ch > .9) once('.c' + Math.floor(t * 2.5), function () { snd('turn', 'metal', { size: .1, often: true }); });
        if (t > (CALM ? .3 : .95)) { if (answer && answer.wrong) go('spit'); else if (fits || (answer && !answer.wrong)) { fits = true; go('load'); } }
      } else if (st === 'spit') {
        if (T - t0 < dt * 1.5) say(answer.odd ? 'Hmm, the lock could not try the key.' : 'Yuck! That is not the family key.');
        var puff = bump(t, 0, .42), sh = part(t, .55, 1.25), f2 = part(t, .4, 1.05), land2 = bump(t, 1.05, 1.3);
        K.sx = 1 + puff * .16 - bump(t, .4, .6) * .1; K.sy = 1 + puff * .06 - bump(t, .4, .6) * .08; K.eye = t < .5 ? 'squeeze' : 'open'; K.lid = .55; K.tongue = ease(part(t, .45, .6)); K.r = Math.sin(sh * TAU * 2) * 11 * (1 - sh) * 1.4 * calm; K.px = Math.sin(sh * TAU * 2) * 4; K.hole = 1 + bump(t, .36, .7) * .5;
        Q = t < .4 ? { x: 200, y: 384, r: Math.sin(t * 60) * 6 * calm, k: 1, beard: .1 } : { x: mix(200, 292, f2), y: 384 + 86 * f2 - Math.sin(f2 * Math.PI) * 170 - land2 * 12, r: 380 * f2 + 68 * f2, k: mix(1, 1.25, f2), beard: part(t, .4, .5) };
        if (t > .4) once('.no', function () { snd('no'); }); if (t > 1.05) once('.fall', function () { snd('put', 'metal', { size: .2 }); });
        lit = Math.max(0, lit - dt * 12);
        if (t > (CALM ? 1.4 : 2) || (skip && t > .6)) { var m = answer.wrong; close(); o.wrong(m); return; }
      } else if (st === 'load') {
        // every turn of the key lights one more lantern; every second one brings a friend to the fence
        var tn = Math.floor(t / .9), u = t - tn * .9, w = over(part(u, .16, .52)) - bump(u, 0, .2) * .1, n1 = Math.min(LAMPS, tn);
        once('.fit', function () { snd('unlock'); say(o.again ? 'The new key fits!' : 'Yum! The key fits!'); });
        if (t > 1.7) say('Bringing the family in…', t > 26 ? 'The family Sheet is slow today. Still trying.' : t > 11 ? 'Players, scores and stars are a lot to carry.' : '');
        wind = (tn + (CALM ? 1 : w)) * 180; if (u > .3) { lit = Math.max(lit, Math.min(LAMPS, n1 + part(u, .3, .5))); once('.k' + tn, function () { snd('turn', 'metal', { size: .3, often: tn > 1 }); }); }
        K.eye = 'happy'; var hop = bump(u, .28, .62) * calm; K.y -= hop * 7; K.sy = 1 - bump(u, .1, .3) * .07 * calm + hop * .04; K.sx = 1 + bump(u, .1, .3) * .05 * calm; K.r = Math.sin(t * 3.5) * 2.4 * calm;
        Q = { x: 200, y: 384, r: wind, k: 1, beard: .1 };
        if (t > 2.7 && answer) { if (answer.ok) go('open'); else if (answer.wrong) go('spit'); else go('later'); }
      } else if (st === 'later') {
        // the key is right, only the family is not here yet: the lanterns stay on, the lock waits
        K.eye = 'open'; K.px = Math.sin(t * .9) * 4; K.py = 2; K.lid = t % 3.4 > 3.25 ? .1 : 1; K.sy = 1 + Math.sin(t * 2) * .015 * calm; Q = { x: 200, y: 384, r: wind, k: 1, beard: .1 };
        if (!cards) laterCard();
      } else {   // open · thanks · home
        var tt = st === 'open' ? t : 9, go1 = part(tt, .1, .34), jump = part(tt, .42, .98), fall = bump(tt, .98, 1.2), d = part(tt, .55, 1.35), dd = CALM ? ease(d) : over(d);
        if (st === 'open') { say('The gate is open!'); lit = Math.max(lit, LAMPS * part(tt, 0, .3)); day = ease(part(tt, .5, 1.5));
          if (tt > .12) once('.sh', function () { snd('open', 'metal', { size: .8 }); }); if (tt > .55) once('.door', function () { snd('open', 'wood', { size: .9 }); }); if (tt > .98) once('.land', function () { snd('land', 'grass', { size: .3 }); });
          if (tt > 1.0) once('.win', function () { snd('win'); party(); });
          if (tt > (CALM ? 1.2 : 2.1)) { go('thanks'); thanks(); } } else day = 1;
        K.sh = over(go1) * 15; K.eye = 'happy'; K.x = mix(200, 66, ease(jump)); K.y = mix(362, 474, jump) - Math.sin(jump * Math.PI) * 96; K.r = -360 * ease(jump) * calm; K.sy = 1 - fall * .2 - bump(tt, .3, .46) * .12 + (tt === 9 ? Math.abs(Math.sin(T * 3.4)) * .05 * calm : 0); K.sx = 1 + fall * .15; K.y += (1 - K.sy) * 44; K.lshade = jump === 1 ? .22 : 0;
        Q = { on: 1, r: wind };
        var set = function (e, hx, dir) { tf(e, hx, 252, 0, dir * mix(1, .2, dd), 1); e.setAttribute('transform', e.getAttribute('transform') + ' skewY(' + (dd * 13).toFixed(2) + ')'); };
        set(G.dl, 113, 1); set(G.dr, 287, -1); wheel += dt * 22 * day * calm;
      }
      if (st !== 'open' && st !== 'thanks' && st !== 'home') { tf(G.dl, 113, 252, 0, 1, 1); tf(G.dr, 287, 252, 0, -1, 1); }
      // --- draw ---
      tf(G.lock, K.x, K.y, K.r, K.sx, K.sy); tf(G.shackle, 0, -K.sh); op(G.lshade, K.lshade || 0);
      show(G.eopen, K.eye === 'open'); show(G.esleep, K.eye === 'sleep'); show(G.ehappy, K.eye === 'happy'); show(G.esqueeze, K.eye === 'squeeze'); show(G.tongue, K.tongue > 0); G.tongue.setAttribute('transform', 'translate(0 ' + (38 * (1 - K.tongue)).toFixed(1) + ') scale(1 ' + K.tongue.toFixed(2) + ')');
      eyes.forEach(function (e) { e.setAttribute('transform', 'scale(1 ' + K.lid.toFixed(3) + ')'); }); pupils.forEach(function (e) { e.setAttribute('transform', 'translate(' + K.px.toFixed(2) + ' ' + K.py.toFixed(2) + ')'); });
      G.hole.setAttribute('transform', 'translate(0 25) scale(' + K.hole.toFixed(3) + ') translate(0 -25)');
      if (Q.on) { var r = K.r * Math.PI / 180; tf(G.key, K.x - Math.sin(r) * 22 * K.sy, K.y + Math.cos(r) * 22 * K.sy, K.r + Q.r, .98, .98); G.beard.setAttribute('transform', 'scale(1 .1)'); }
      else { tf(G.key, Q.x, Q.y + (st === 'load' ? K.y - 362 : 0), Q.r, Q.k); G.beard.setAttribute('transform', 'scale(1 ' + Q.beard.toFixed(3) + ')'); }
      lamps.forEach(function (e, i) { var v = lamp(i), sw = Math.sin(T * 2.1 + i * .9) * 3 * calm, tw = lit >= LAMPS && st === 'load' ? .72 + .28 * Math.sin(T * 5 - i * .9) : 1; e.setAttribute('transform', 'rotate(' + sw.toFixed(2) + ') scale(' + (1 + bump(v, 0, 1) * .3).toFixed(3) + ')'); glow[i].setAttribute('opacity', (v * .95 * tw * (1 - day * .75)).toFixed(3)); shade[i].setAttribute('fill', v > .5 ? LCOL[i] : '#6A6390'); });
      fr.forEach(function (e, i) { var up = over(part(lit, [1.6, 2.8, 4, 5.2][i], [1.6, 2.8, 4, 5.2][i] + .5)), on = lit > [1.6, 2.8, 4, 5.2][i], j = on ? (day > .2 ? Math.abs(Math.sin(T * 5 + i * 1.1)) * 13 : Math.sin(T * 2.6 + i * 1.7) * 2.2) * calm : 0; show(e, on); tf(e, SPOT[i][0], SPOT[i][1] + 62 * (1 - up) + 18 - j, Math.sin(T * 2 + i * 2) * 5 * calm, on && i > 1 ? -1 : 1, 1); if (on) once('f' + i, function () { snd('appear', '', { often: true }); }); });
      var warm = lit / LAMPS * .12; op(G.night1, .5 * (1 - day) - warm * (1 - day)); op(G.night2, .3 * (1 - day) - warm * (1 - day)); night.style.opacity = 1 - day; dark.style.opacity = 1 - (1 - .5 + warm) * (1 - .3 + warm); if (day) dark.style.opacity *= 1 - day; op(G.stars, 1 - day); op(G.moon, 1 - part(day, 0, .4)); tf(G.moon, 48, 62 - day * 30, -12 + Math.sin(T * .8) * 3 * calm); tf(G.sun, 48, 62 + (1 - over(day)) * 330); show(G.sun, day > 0); show(G.moon, day < 1); op(G.clouds, .12 + .88 * day);
      stars.forEach(function (e, i) { e.setAttribute('opacity', (.6 + .4 * Math.sin(T * 2 + i * 1.7)).toFixed(2)); });
      tf(G.wheel, 200, 292, wheel); cabs.forEach(function (e) { e.setAttribute('transform', 'rotate(' + (-wheel).toFixed(2) + ')'); });
      zz.forEach(function (e, i) { var v = (T * .55 + i / 3) % 1, on = K.eye === 'sleep' && st === 'in'; show(e, on); if (on) { e.setAttribute('x', (246 + v * 26 + Math.sin(v * 7) * 5).toFixed(1)); e.setAttribute('y', (326 - v * 48).toFixed(1)); e.setAttribute('opacity', Math.sin(v * Math.PI).toFixed(2)); } });
      conf = conf.filter(function (c) { c.t += dt; c.vy += 210 * dt; c.vx *= .985; c.vy *= .985; c.x += c.vx * dt; c.y += c.vy * dt; if (c.t > 3.4) { c.e.remove(); return false; } tf(c.e, c.x, c.y, c.r + c.t * c.w, Math.cos(c.t * c.f), 1); op(c.e, 1 - part(c.t, 2.8, 3.4)); return true; });
      if (cards && cards.tick) cards.tick(T);
    }
    function party() { if (CALM) return; snd('pop', 'paper', { size: .4 }); for (var i = 0; i < 54; i++) { var e = document.createElementNS(NS, i % 3 ? 'rect' : 'circle'), s = i % 2 ? 1 : -1; if (i % 3) { e.setAttribute('x', -4); e.setAttribute('y', -6); e.setAttribute('width', 8); e.setAttribute('height', 12); } else e.setAttribute('r', 5); e.setAttribute('fill', LCOL[i % 7]); e.setAttribute('stroke', INK); e.setAttribute('stroke-width', 1.6); G.conf.appendChild(e); conf.push({ e: e, x: s < 0 ? 100 : 300, y: 190, vx: -s * -1 * (30 + Math.random() * 190) * (i % 5 ? 1 : -1), vy: -150 - Math.random() * 230, r: i * 40, w: 120 + Math.random() * 260, f: 4 + Math.random() * 6, t: -Math.random() * .12 }); } }

    /* ---------- the cards ---------- */
    function put(el, focus) { hold.innerHTML = ''; hold.appendChild(el); sayEl.style.opacity = 0; say.h = ''; var b = el.querySelector(focus || 'button'); setTimeout(function () { try { b.focus({ preventScroll: true }); } catch (e) { } }, 60); }
    var kind = esc(o.kind || 'device');
    function thanks() {
      var c = document.createElement('div'); c.className = 'fg-card fg-note'; c.id = 'fg-thanks'; snd('slide', 'paper', { size: .5 });
      c.innerHTML = '<svg class="fg-pic" viewBox="0 0 320 132" aria-hidden="true">' + FRIENDS.map(function (k, i) { var p = [[14, 46, -8], [70, 14, -3], [186, 14, 3], [242, 46, 8]][i]; return '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ' 32 32) scale(.8)">' + friend(k) + '</g>'; }).join('') + '<g data-k="1" transform="translate(160 70)">' + KEY(0) + P('M-3 22C-22 10-30 18-27 30-22 36-10 32-3 26ZM3 22C22 10 30 18 27 30 22 36 10 32 3 26Z', '#3A78E0', L(2.8)) + P('M-3 27-13 48-4 45ZM3 27 13 48 4 45Z', '#3A78E0', L(2.8)) + C(0, 25, 5, '#8FC4F7', L(2.8)) + '</g></svg>' +
        '<h3>Thank you!</h3><p>' + (o.again ? 'The new key works. The gate is open for the family again.' : 'You opened the gate for the whole family.') + '</p><p>This ' + kind + ' keeps the key now, so nobody has to type it here again.</p><button type="button" data-sound="nav">You’re welcome!</button>';
      var k = c.querySelector('[data-k]'); cards = { tick: function (t) { if (!CALM) k.setAttribute('transform', 'translate(160 ' + (70 - Math.abs(Math.sin(t * 2.4)) * 5).toFixed(1) + ') rotate(' + (Math.sin(t * 2.4) * 7).toFixed(1) + ')'); } };
      c.querySelector('button').onclick = function () { if (st !== 'thanks') return; go('home'); c.classList.add('up'); snd('swing', 'air', { size: .5 }); setTimeout(home, CALM ? 0 : 430); };
      put(c);
    }
    var family = null; function crew() { return family || (family = Promise.race([Promise.resolve().then(o.players), new Promise(function (r) { setTimeout(function () { r([]); }, 2500); })]).then(function (l) { return Array.isArray(l) ? l : []; }, function () { return []; })); }
    function home() { crew().then(function (list) {
      if (dead) return; var w = document.createElement('div'), n = list.length, SHOW = Math.min(n, 7); w.className = 'fg-home'; w.id = 'fg-welcome';
      var drawn = typeof window.drawAvatar === 'function' && n, HB = window.HouseBadge;
      w.innerHTML = (drawn ? '<canvas aria-hidden="true"></canvas>' : '') + '<div class="fg-card"><h3>' + (o.again ? 'Welcome back!' : 'Welcome home!') + '</h3>' + (n ? '<div class="fg-names">' + list.slice(0, 12).map(function () { return '<span><i></i><b></b></span>'; }).join('') + (n > 12 ? '<span>and ' + (n - 12) + ' more</span>' : '') + '</div>' : '') +
        '<p>' + (n > 1 ? 'All ' + n + ' players are here, with their scores and stars.' : n ? 'Your scores and stars are here.' : 'The playground is awake and ready.') + '</p><button type="button" data-sound="nav">Let’s play!</button></div>';
      [].forEach.call(w.querySelectorAll('.fg-names i'), function (e, i) { var p = list[i]; e.nextSibling.textContent = p.name; if (HB && HB.BY[p.house]) e.style.backgroundImage = HB.url(p.house); else e.remove(); });
      w.querySelector('button').onclick = function () { this.disabled = true; snd('start'); root.classList.add('out'); setTimeout(o.done, CALM ? 0 : 280); };
      put(w); snd('good'); cards = null;
      if (drawn) { var cv = w.querySelector('canvas'), g = cv.getContext('2d'), s0 = T, dpr = Math.min(2, window.devicePixelRatio || 1), NOSH = new Proxy({}, { get: function (q, k) { return k !== 'shadow'; } });
        // everybody hops up from behind the board, one after the other, and waves
        cards = { tick: function (t) { var W = cv.clientWidth, H = cv.clientHeight; if (!W) return; if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
          g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); var gap = Math.min(84, (W - 24) / SHOW), k = Math.min(H / 128, gap / 44);
          for (var i = 0; i < SHOW; i++) { var a = t - s0 - .25 - i * .16, u = CALM ? 1 : clamp(a / .5), y = H - 4 + 105 * k * (1 - over(u)), sq = CALM ? 0 : bump(a, .42, .62), wv = Math.sin(t * 9 + i * 1.3), cheer = !CALM && (t * .7 + i * .37) % 2 < .55, hop = cheer && a > 1 ? Math.abs(Math.sin(((t * .7 + i * .37) % 2) / .55 * Math.PI)) : 0; if (a < 0 && !CALM) continue;
            if (u >= .9) once('h' + i, function () { snd('land', 'wood', { size: .12, often: true }); });
            try { window.drawAvatar(g, { name: '', av: list[i].av, dir: 1, walkT: 0 }, W / 2 + (i - (SHOW - 1) / 2) * gap, y - hop * 11 * k, k * .98, { t: t, still: true, parts: NOSH, pose: { armR: CALM ? 2.4 : 2.5 + wv * .35, armL: hop ? 2.5 : .4, eyes: 'happy', mouth: 'open', rot: CALM ? 0 : wv * .03, sy: 1 - sq * .14 + hop * .05, sx: 1 + sq * .1, legL: hop * .4, legR: -hop * .4 } }); } catch (e) { } } } }; }
    }); }
    function laterCard() {
      var c = document.createElement('div'), net = answer && (answer.error || !(o.online && !o.online())); c.className = 'fg-card'; c.id = 'fg-later'; c.style.marginBottom = '0';
      c.innerHTML = '<h3 style="font-size:27px">The key is right!</h3><p>' + (net ? 'But the family Sheet did not answer. Try again now, or close this: the app keeps trying by itself.' : 'Connect this ' + kind + ' to the internet once, and the family comes in.') + '</p><button type="button" data-sound="nav">Try again</button><button type="button" class="b2" data-sound="nav">Close</button>';
      var b = c.querySelectorAll('button'); b[0].onclick = function () { hold.innerHTML = ''; cards = null; run(o.retry()); go('load'); }; b[1].onclick = function () { close(); o.later(); };
      cards = {}; put(c); snd('ask');
    }
    function close() { dead = true; cancelAnimationFrame(raf); window.removeEventListener('resize', fit); root.remove(); if (open.now === api) open.now = FamilyGate.now = null; }
    var api = { root: root, tick: tick, close: close, state: function () { return st; }, hand: function () { cancelAnimationFrame(raf); } };   // hand() = a film steps the time itself
    open.now = api; try { if (window.UISound && UISound.world) UISound.world(['metal', 'wood', 'grass', 'paper', 'air'], ['hit', 'open', 'turn', 'put', 'land', 'slide', 'swing', 'pop']); } catch (e) { }
    run(o.link()); tick(0); raf = requestAnimationFrame(step); return api;
  }
  var FamilyGate = window.FamilyGate = { now: null, open: function (o) { var a = open(o); FamilyGate.now = a; return a; } };
})();
