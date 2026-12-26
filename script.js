{
const $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============ THE SCENES ============
   Each list has 14 values, one per scene:
   0 grey, 1 she waits and he is away, 2 it starts, 3 in love, 4 full color, 5 first changes, 6 mistakes,
   7 uncertainty, 8 he waits and her light is low, 9 Christmas, 10 warm evening, 11 nearly dark, 12 sunrise,
   13 the home screen
   In index.html, data-scene="3" puts scene 3 behind a part. */
const colors = {
  sky1:  ['#3f4250','#3f4250','#6b3f66','#b02a5e','#b52c58','#8a3560','#5c3a66','#3a3557','#2c3050','#1d3357','#4a3564','#2b2d45','#ffc9a3','#171a38'],
  sky2:  ['#6a6d7b','#6a6d7b','#c26a78','#d9603f','#e0703a','#d97a66','#9a6480','#655a82','#4c5276','#4a6c94','#a0628a','#50536c','#ffe6bd','#5a3f6e'],
  ink:   ['#ffffff','#ffffff','#ffffff','#ffffff','#ffffff','#ffffff','#ffffff','#ffffff','#ffffff','#ffffff','#ffffff','#ffffff','#3b1730','#ffffff'],
  moon:  ['#9a9daa','#9a9daa','#ffd9c0','#ffe59b','#ffe59b','#ffd3b0','#e8c8cc','#cfc6da','#c3c6da','#f2f6ff','#ffe0d0','#a9acbd','#fff7e0','#f6ead0'],
  far:   ['#555866','#555866','#8f4a68','#d1496a','#d9546a','#a84c68','#744a70','#4d466e','#3b4064','#33527c','#74487a','#3e4159','#f0a78f','#3d3258'],
  street:['#24262f','#24262f','#33233a','#4a1a3a','#4a1a3a','#40203a','#352238','#2a1f35','#232036','#22304a','#3a2140','#1f1f2c','#3b1730','#17142a'],
  hisB:  ['#2d2f3a','#2d2f3a','#2b3350','#1f3f6b','#1f3f6b','#2a3b60','#2b3552','#272e48','#232a42','#1c2a45','#2a3258','#23263a','#6a5480','#1f2140'],
  herB:  ['#3a3b46','#3a3b46','#4f3247','#7a2348','#7a2348','#66294a','#522d48','#42293f','#38263c','#4a2540','#5a2750','#2f2b3b','#8a5474','#2a2042'],
  hisL:  ['#565a68','#565a68','#ffd08a','#ffd66b','#ffd66b','#ffd08a','#f2c48a','#e8bd8c','#e8bd8c','#ffd08a','#ffd08a','#d9b48c','#ffe9b8','#34365a'],
  herL:  ['#8d8f9a','#d2c19c','#ffcf94','#ffd66b','#ffd66b','#e8b784','#d9ab84','#8a7585','#6f6578','#ffcf94','#ffcf94','#5d586c','#ffe0c0','#453a5c'],
  frame: ['#b9bbc6','#b9bbc6','#f2dcd8','#ffffff','#ffffff','#f5e2dc','#e6d3da','#cfc6d6','#bfc0d2','#ffffff','#f5e2ea','#a9abbc','#fff6ea','#6d6a8c']
};
const numbers = {
  apart: [36, 44, 18, 0,  0,  12, 20, 32, 40, 20, 24, 42, 46,40],   // distance between the two buildings
  wire:  [0,  0,  .9, 1,  1,  .9, .8, .7, .6, .9, .8, .45, 0,0],   // how visible the string is
  sag:   [40, 40, 34, 22, 22, 40, 56, 74, 84, 44, 50, 98, 110,40],   // how loose the string hangs
  lit:   [0,  0,  5,  9,  9,  7,  5,  3,  2,  9,  6,  1,  0,0],    // how many of the 9 lights are on
  him:   [0,  0,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,  1,0],
  her:   [1,  1,  1,  1,  1,  1,  1,  .55,.4, 1,  1,  .3, 1,0],
  lean:  [-4, -4, 4,  10, 10, 5,  2,  -2, -4, 5,  5,  -5, 0,0],    // toward (+) or away from (-) each other
  fly:   [.94,.93, .5, .5, .38,.6, .66,.8, .88,.5, .5, .92,.5,0.93],   // Namoussa: 0 = his window, 1 = hers
  up:    [18, 26, 40, 30, 34, 20, 16, 34, 16, 34, 40, 10, 190,26],   // Namoussa: height above the string
  stars: [.2, .2, .3, .5, .6, .4, .5, .7, .8, .9, .6, .3, 0,1],
  snow:  [0,  0,  0,  0,  0,  0,  0,  0,  0,  1,  0,  0,  0,0]
};

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a + (b - a) * t;
const move = (id, v) => $(id).setAttribute('transform', v);
const stage = $('#stage'), BULBS = 9, paint = ['#ffe59b', '#ff9fb2', '#9fe3e0'];

/* A look is one flat list of numbers: all the colors, then all the numbers above. */
const cKeys = Object.keys(colors), nKeys = Object.keys(numbers);
const look = s => [...cKeys.flatMap(k => rgb(colors[k][s])), ...nKeys.map(k => numbers[k][s])];
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

const chapters = [...document.querySelectorAll('.chapter')];
const parts = [...document.querySelectorAll('.part')].map(el => ({el, chapter: chapters.indexOf(el.parentNode), scene: el.dataset.scene}));
const marked = parts.map((p, i) => p.scene === undefined ? -1 : i).filter(i => i >= 0);
parts.forEach((p, i) => {
  const a = marked.filter(m => m <= i).pop(), b = marked.find(m => m >= i) ?? a;
  p.mood = [a, b].map(m => parts[m].scene)[i - a > b - i ? 1 : 0];
  p.look = blend(look(parts[a].scene), look(parts[b].scene), a === b ? 0 : (i - a) / (b - a));
});

/* ============ DRAWING ============ */
$('#stars').innerHTML = Array.from({length: 60}, (_, i) =>
  `<circle cx="${-500 + (i * 313) % 1800}" cy="${-400 + (i * 97) % 430}" r="${1 + i % 3 * .5}" opacity=".6"/>`).join('');
$('#snow').innerHTML = Array.from({length: 90}, (_, i) =>
  `<circle cx="${-500 + (i * 211) % 1800}" cy="${(i * 137) % 900}" r="${2 + i % 3}"/><circle cx="${-500 + (i * 211) % 1800}" cy="${(i * 137) % 900 - 900}" r="${2 + i % 3}"/>`).join('');
$('#bulbs').innerHTML = Array.from({length: BULBS}, (_, i) =>
  `<g><circle r="13" fill="${paint[i % 3]}" opacity=".3"/><circle r="5.5" fill="${paint[i % 3]}"/></g>`).join('');
const rows = (from, dir) => Array.from({length: 24}, (_, i) =>
  `<rect x="${from + dir * (Math.floor(i / 2) * 120)}" y="${i % 2 ? 350 : 150}" width="62" height="${i % 2 ? 62 : 90}" rx="3" fill="${i % 5 === 2 ? '#ffd9a0' : '#fff'}" opacity="${i % 5 === 2 ? .5 : .1}"/>`).join('');
$('#his .others').innerHTML = rows(80, -1);
$('#hers .others').innerHTML = rows(658, 1);

let now = look(13), n = {};
let home = 1;   // 1 = on the home screen, 0 = down at the windows
function paintLook() {
  cKeys.forEach((k, i) => stage.style.setProperty('--' + k, `rgb(${now.slice(i * 3, i * 3 + 3).map(Math.round)})`));
  nKeys.forEach((k, i) => { n[k] = now[cKeys.length * 3 + i]; });
  move('#his', `translate(${-n.apart})`);
  move('#hers', `translate(${n.apart})`);
  $('#him').style.opacity = n.him;
  $('#her').style.opacity = n.her;
  $('#stars').style.opacity = n.stars;
  for (const id of ['#snow', '#tree', '#ground']) $(id).style.opacity = n.snow;
}
let lastX = 0;
let letterAt = 1;   // 1 = her window, 0 = his
function living(s) {   // s = seconds; everything that keeps moving while she reads
  if (calm) s = 0;
  const breathe = Math.sin(s * 1.3), x1 = 330 - n.apart, x2 = 470 + n.apart, y = 232, sag = n.sag + Math.sin(s * .8) * 3;
  move('#him', `translate(${54 + n.lean} ${104 + breathe}) rotate(${n.lean / 2})`);
  move('#her', `translate(${61 - n.lean} ${104 - breathe}) rotate(${-n.lean / 2})`);
  const point = u => [mix(x1, x2, u), y + 4 * sag * u * (1 - u)];
  $('#wire').setAttribute('d', `M${x1} ${y}Q400 ${y + 2 * sag} ${x2} ${y}`);
  $('#wire').style.opacity = n.wire * .7;
  [...$('#bulbs').children].forEach((b, j) => {
    const [bx, by] = point((j + 1) / (BULBS + 1));
    b.setAttribute('transform', `translate(${bx} ${by + 6})`);
    // lights go out from her side first
    b.style.opacity = n.wire * mix(.18, .88 + .12 * Math.sin(s * 2 + j * 2), Math.min(1, Math.max(0, n.lit - j)));
  });
  const [nx, ny] = point(n.fly);
  let mx = nx + Math.sin(s * .9) * 9, my = ny - n.up + Math.sin(s * 1.7) * 6, size = 1, side = Math.cos(s * .9) < 0 ? -1 : 1;
  if (home > 0) {   // fly between the home screen and her window, with two loops on the way
    const scene = $('#scene').getBoundingClientRect(), perch = $('#perch').getBoundingClientRect(), u = scene.width / 800;
    const hx = (perch.x + perch.width / 2 - scene.x) / u + Math.sin(s * .8) * 26, hy = (perch.y + perch.height / 2 - scene.y) / u + Math.sin(s * 1.6) * 7;
    const loop = Math.sin(home * Math.PI) * 62, turn = home * Math.PI * 4;
    const px = mix(mx, hx, home) + Math.sin(turn) * loop, py = mix(my, hy, home) + (Math.cos(turn) - 1) * loop * .6;
    if (home < 1) side = px < lastX ? -1 : 1;
    lastX = mx = px; my = py; size = 1 + home * 1.1;
  }
  move('#namoussa', `translate(${mx} ${my}) scale(${side * size} ${size})`);
  move('#wings', `scale(1 ${.7 + .3 * Math.sin(s * 40)})`);
  move('#snow', `translate(0 ${s * 38 % 900 - 400})`);
  move('#minute', `rotate(${s * 40})`);
  move('#hour', `rotate(${60 + s * 40 / 12})`);
  const [lx, ly] = point(letterAt);
  move('#letter', `translate(${lx} ${ly - 34}) rotate(${Math.sin(s * 2) * 6})`);
}

/* ============ TURNING THE PARTS ============ */
let at = -1, from = now, target = now, started = 0, letterStart = 0;
const TIME = calm ? 1 : 1800;
let near = 0, nearFrom = 0, nearTo = 0, nearStart = 0, noteStart = 0;
let homeFrom = 1, homeTo = 1, homeStart = 0, busy = false;
const INTRO = calm ? 1 : 5200;
const ease = t => t * t * (3 - 2 * t);
function place() {   // the camera: high in the sky on the home screen, then down to the windows
  const pan = ease(Math.min(1, Math.max(0, (home - .35) / .65)));
  // near = 1 moves in on her window, for the note she wrote
  const unit = $('#scene').clientWidth / 800, zoom = mix(1, 1.6, near), hers = 527.5 + (n.apart || 0);
  const x = (mix(hers, 400, near) - zoom * hers) * unit, y = (1 - zoom) * 143 * unit + pan * innerHeight * .3;
  $('#scene').style.transform = `translate(calc(-50% + ${x}px), ${y}px) scale(${zoom})`;
}
function writeNote(s) {   // s = seconds since the pen touched the paper; three lines, one after the other
  const line = (from, long) => Math.min(1, Math.max(0, (s - from) / long)), a = line(0, 3), b = line(3.3, 3.6), c = line(7.2, 1.4);
  $('#w1 rect').setAttribute('width', a * 406);
  const x = b * 406;
  $('#w2 path').setAttribute('d', `M0 42H${x}V${x > 272 ? 67 : 100}${x > 272 ? 'H272V100' : ''}H0z`);
  $('#w3 rect').setAttribute('width', c * 134);
  const busyPen = s > -.6 && s < 8.7, wobble = Math.sin(s * 17) * 5;
  const [px, py] = b === 0 ? [a * 390 + 10, 36] : c === 0 ? [b * 385 + 10, 62] : [272 + c * 118, 80];
  $('#pen').setAttribute('transform', `translate(${px} ${py + (busyPen ? wobble : 0)}) scale(.75)`);
  $('#pen').style.opacity = busyPen ? 1 : 0;
  $('#hand').setAttribute('transform', busyPen ? `translate(${(s * 5) % 10 - 3} ${wobble * .25})` : '');
}
function frame(ms) {
  if (home !== homeTo) {
    const h = Math.min(1, Math.max(0, (ms - homeStart) / INTRO));
    home = h === 1 ? homeTo : mix(homeFrom, homeTo, ease(h));
    place();
  }
  const t = Math.min(1, (ms - started) / TIME);
  if (started >= 0 && t >= 0) {
    now = blend(from, target, ease(t));
    paintLook();
    if (t === 1) started = -1;
  }
  if (near !== nearTo) {
    const z = Math.min(1, Math.max(0, (ms - nearStart) / TIME));
    near = z === 1 ? nearTo : mix(nearFrom, nearTo, ease(z));
    place();
  }
  if (nearTo) writeNote(calm ? 99 : (ms - noteStart) / 1000 - 1.6);
  letterAt = calm ? 0.1 : mix(.92, .08, Math.min(1, Math.max(0, (ms - letterStart - 900) / 5000)));
  living(ms / 1000);
  requestAnimationFrame(frame);
}
function goHome() {
  parts[at]?.el.classList.remove('on');
  at = -1; busy = false;
  stage.classList.add('at-home');
  for (const id of ['#hisSay', '#herSay', '#clock', '#blocks']) $(id).classList.remove('on');
  $('#letter').style.opacity = 0;
  $('#desk').classList.remove('on');
  nearFrom = near; nearTo = 0; nearStart = performance.now();
  from = now; target = look(13); started = performance.now();
  homeFrom = home; homeTo = 1; homeStart = performance.now();
  music.mood('home');
}
function begin() {
  if (at >= 0) return;
  music.start();
  stage.classList.remove('at-home');
  stage.classList.add('arriving');
  busy = true;
  homeFrom = home; homeTo = 0; homeStart = performance.now();
  go(0);
  started = performance.now() + INTRO * .55;   // her light comes on as Namoussa arrives
  setTimeout(() => { busy = false; stage.classList.remove('arriving'); }, INTRO * .92);
}
function go(i) {
  if (i < 0 || i >= parts.length || i === at) return;
  const p = parts[i], was = parts[at], showed = was?.el.dataset.show || '', show = p.el.dataset.show || '';
  was?.el.classList.remove('on');
  p.el.classList.add('on');
  from = now; target = p.look; at = i; started = performance.now();
  music.mood(p.mood);
  $('#view').scrollTop = 0;
  if (show.includes('letter') && !showed.includes('letter')) letterStart = performance.now();
  $('#letter').style.opacity = show.includes('letter') ? 1 : 0;
    const note = show.includes('note');
  if (note !== !!nearTo) { nearFrom = near; nearTo = note ? 1 : 0; nearStart = performance.now(); }
  if (note) { noteStart = performance.now(); writeNote(-1); }
  $('#desk').classList.toggle('on', note);
  $('#herPhone').style.opacity = note ? 0 : 1;
  for (const k of ['clock', 'blocks']) $('#' + k).classList.toggle('on', show.includes(k));
  for (const w of ['his', 'her']) {
    const what = p.el.dataset[w], b = $(`#${w}Say`);
    if (what) b.setAttribute('class', 'say on ' + what); else b.classList.remove('on');
  }
  const same = parts.filter(q => q.chapter === p.chapter), k = same.indexOf(p);
  $('#lights').innerHTML = p.chapter ? same.map((_, j) => `<i class="${j <= k ? 'lit' : ''}"></i>`).join('') : '';
  $('#label').textContent = p.chapter ? `Chapter ${p.chapter} of ${chapters.length - 1}` : '';
  $('#next').textContent = i === parts.length - 1 ? 'Read again' : 'Next';
}
const next = () => { if (!busy) at < 0 ? begin() : go(at + 1); };
const back = () => { if (!busy && at >= 0) at === 0 ? goHome() : go(at - 1); };
$('#begin').addEventListener('click', begin);
$('#sound').addEventListener('click', e => {
  const on = music.toggle();
  e.target.textContent = on ? 'Music: on' : 'Music: off';
  e.target.setAttribute('aria-pressed', on);
});
$('#next').addEventListener('click', () => at === parts.length - 1 ? goHome() : next());
$('#back').addEventListener('click', back);
addEventListener('keydown', e => {
  if ($('#list').open) return;
  if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); next(); }
  if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); back(); }
});
// one turn of the mouse wheel, or one swipe, is one part
let rest = 0, lastWheel = 0;
const roomy = () => $('#view').scrollHeight <= $('#view').clientHeight + 2;
stage.addEventListener('wheel', e => {
  const t = performance.now(), fresh = t - lastWheel > 140;
  lastWheel = t;
  if (!roomy() || Math.abs(e.deltaY) < 8 || t < rest || (!fresh && t < rest + 900)) return;
  rest = t + 700;
  e.deltaY > 0 ? next() : back();
}, {passive: true});
let sx = 0, sy = 0;
stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, {passive: true});
stage.addEventListener('touchend', e => {
  const dx = sx - e.changedTouches[0].clientX, dy = sy - e.changedTouches[0].clientY;
  const d = Math.abs(dx) > Math.abs(dy) ? dx : roomy() ? dy : 0;
  if (Math.abs(d) > 45) d > 0 ? next() : back();
});

$('#chapters').innerHTML = chapters.slice(1).map((c, i) => `<li><button type="button" data-c="${i + 1}">${i + 1}. ${c.dataset.title}</button></li>`).join('');
$('#menu').addEventListener('click', () => {
  document.querySelectorAll('#chapters button').forEach(b => +b.dataset.c === parts[at].chapter ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  $('#list').showModal();
});
$('#close').addEventListener('click', () => $('#list').close());
$('#chapters').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) { $('#list').close(); go(parts.findIndex(p => p.chapter === +b.dataset.c)); }
});

paintLook();
place();
addEventListener('resize', place);
requestAnimationFrame(frame);
}
