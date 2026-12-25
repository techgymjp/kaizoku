// 瀬戸内の海賊王 — 起動・入力・場面の切り替え・HUD
import * as THREE from './vendor/three.module.min.js';
import { loadDEM, DEM } from './geo.js';
import { Sea, hitChance } from './sea.js';
import { crestCanvas } from './models.js';
import { Island } from './island.js';
import { Sfx } from './audio.js';
import { $, msg, banner } from './ui.js';
import { t, setLang, getLang, applyHTML, islandName, placeName, LANGS } from './i18n.js';
import { zoneAt, ZONES, maxHpFor } from './data.js';
import { buildRoster, ERAS } from './samurai.js';
import { LITE } from './perf.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// ---------------- 描画 ----------------
const canvas = $('game');
// スマホではなめらかさ（アンチエイリアス）を切り、解像度も控えめにする
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !LITE, logarithmicDepthBuffer: true, powerPreference: 'high-performance' });
const PR_MAX = Math.min(LITE ? 1.5 : 2, devicePixelRatio || 1), PR_MIN = Math.min(PR_MAX, LITE ? 0.75 : 1);
let pixelRatio = PR_MAX;
renderer.setPixelRatio(pixelRatio);
// 重いときは自動で解像度を下げ、余裕が出たら少しずつ戻す
const perf = { t: 0, n: 0 };
function adaptQuality(rawDt) {
  if (perf.fixed) return;
  perf.t += rawDt; perf.n++;
  if (perf.t < 2) return;
  const fps = perf.n / perf.t; perf.t = 0; perf.n = 0;
  let pr = pixelRatio;
  if (fps < 40) pr = Math.max(PR_MIN, pr - (fps < 25 ? 0.25 : 0.125));
  else if (fps > 57) pr = Math.min(PR_MAX, pr + 0.125);
  if (pr !== pixelRatio) { pixelRatio = pr; renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight); }
}
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

// ---------------- 入力 ----------------
const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
if (isTouch) document.body.classList.add('touch');
const keys = new Set(), hits = new Set();
const I = {
  mx: 0, my: 0, mouseAim: false, joy: null, tDash: false, wheel: 0,
  fire: false, bomb: false, sword: false, spear: false, land: false,
  down: (c) => keys.has(c), pressed: (c) => hits.has(c),
};
function primary() { if (mode === 'sea') I.fire = true; else I.sword = true; }
function secondary() { if (mode === 'sea') I.bomb = true; else I.spear = true; }
addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'INPUT') { if (e.code === 'Enter') { e.target.blur(); } return; }
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  Sfx.init();
  if (!e.repeat) hits.add(e.code);
  keys.add(e.code);
  if (G && G.state === 'play' && !e.repeat) {
    if (e.code === 'KeyJ' || e.code === 'KeyZ') { primary(); I.mouseAim = false; }
    if (e.code === 'KeyK' || e.code === 'KeyX') { secondary(); I.mouseAim = false; }
    if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
  } else if (G && G.state === 'pause' && (e.code === 'KeyP' || e.code === 'Escape')) togglePause();
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
canvas.addEventListener('mousemove', (e) => {
  I.mx = e.clientX; I.my = e.clientY;
  if (document.pointerLockElement === canvas) { I.lookDX = (I.lookDX || 0) + e.movementX; I.lookDY = (I.lookDY || 0) + e.movementY; return; }
  if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) I.mouseAim = true;
});
const bowAim = () => mode === 'sea' && sea && sea.view === 'bow';
canvas.addEventListener('mousedown', (e) => {
  Sfx.init();
  I.mx = e.clientX; I.my = e.clientY; I.mouseAim = !bowAim();
  if (G && G.state === 'play' && bowAim() && document.pointerLockElement !== canvas && !isTouch) { try { canvas.requestPointerLock(); } catch (er) { /* 使えない環境 */ } return; }
  if (G && G.state === 'play') { if (e.button === 0) primary(); if (e.button === 2) secondary(); }
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('wheel', (e) => { I.wheel += e.deltaY; e.preventDefault(); }, { passive: false });
(function setupTouch() {
  const zone = $('joyzone'), base = $('joybase'), knob = $('joyknob');
  let id = null, ox = 0, oy = 0;
  zone.addEventListener('touchstart', (e) => {
    Sfx.init();
    const t = e.changedTouches[0]; id = t.identifier; ox = t.clientX; oy = t.clientY;
    base.style.left = ox + 'px'; base.style.top = oy + 'px'; base.classList.add('on');
    knob.style.transform = 'translate(-50%,-50%)'; I.joy = { x: 0, y: 0 }; e.preventDefault();
  }, { passive: false });
  zone.addEventListener('touchmove', (e) => {
    for (const t of e.changedTouches) if (t.identifier === id) {
      let dx = t.clientX - ox, dy = t.clientY - oy; const d = Math.hypot(dx, dy), m = 55;
      if (d > m) { dx *= m / d; dy *= m / d; }
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      I.joy = { x: dx / m, y: dy / m };
    }
    e.preventDefault();
  }, { passive: false });
  const end = (e) => { for (const t of e.changedTouches) if (t.identifier === id) { id = null; I.joy = null; base.classList.remove('on'); } };
  zone.addEventListener('touchend', end); zone.addEventListener('touchcancel', end);
  const bind = (el, down, up) => {
    el.addEventListener('touchstart', (e) => { Sfx.init(); el.classList.add('press'); down(); e.preventDefault(); }, { passive: false });
    el.addEventListener('touchend', (e) => { el.classList.remove('press'); up && up(); e.preventDefault(); }, { passive: false });
    el.addEventListener('touchcancel', () => { el.classList.remove('press'); up && up(); });
  };
  // 右側をなぞって見回す（ボタン以外）
  let lookId = null, lx = 0;
  canvas.addEventListener('touchstart', (e) => { for (const t of e.changedTouches) if (t.clientX > innerWidth * 0.45 && lookId === null) { lookId = t.identifier; lx = t.clientX; ly = t.clientY; I.looking = true; } }, { passive: true });
  let ly = 0;
  canvas.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) if (t.identifier === lookId) { I.lookDX = (I.lookDX || 0) + (t.clientX - lx) * 1.6; I.lookDY = (I.lookDY || 0) + (t.clientY - ly) * 1.6; lx = t.clientX; ly = t.clientY; } }, { passive: true });
  const lend = (e) => { for (const t of e.changedTouches) if (t.identifier === lookId) { lookId = null; I.looking = false; } };
  canvas.addEventListener('touchend', lend); canvas.addEventListener('touchcancel', lend);
  bind($('btnSword'), () => { primary(); I.mouseAim = false; });
  bind($('btnSpear'), () => { secondary(); I.mouseAim = false; });
  bind($('btnDash'), () => { I.tDash = true; }, () => { I.tDash = false; });
  bind($('btnLand'), () => { I.land = true; });
})();

// ---------------- 船長の名前 ----------------
const nameInput = $('nameInput');
const defaultName = () => t('minamoto_no_yoshitsune'); // 仮の名前（源平合戦がモチーフ）
let customName = '';
try { customName = localStorage.getItem('kaizoku.name') || ''; } catch (e) { /* 保存できなくても遊べる */ }
export function playerName() { return customName.trim() || defaultName(); }
function syncName() {
  nameInput.value = customName; nameInput.placeholder = defaultName();
  $('hudName').textContent = playerName();
}
nameInput.addEventListener('input', () => {
  customName = nameInput.value.replace(/[<>&"]/g, '').slice(0, 14);
  try { localStorage.setItem('kaizoku.name', customName); } catch (e) { /* 無視 */ }
  $('hudName').textContent = playerName();
  renderStory(true);
});
$('nameReset').addEventListener('click', () => { customName = ''; try { localStorage.removeItem('kaizoku.name'); } catch (e) { /* 無視 */ } syncName(); renderStory(true); });

// ---------------- 状態 ----------------
let G = null, sea = null, island = null, mode = 'title', islands = [], islets = [], islandNames = [], harborsReal = {}, seaRoutes = [];
function newGame() {
  G = {
    state: 'play', t: 0, hp: 300, maxHp: 300, hull: 300, maxHull: 300, st: 100, maxSt: 100, stDelay: 0, lastHurt: -10,
    gold: 0, taken: new Set(), sunk: 0, kills: 0, bosses: 0, progress: 0, final: false, finalCleared: false, minX: 0,
    islands, islets, islandNames, harborsReal, seaRoutes, slain: new Set(), seed: (Math.random() * 1e9) | 0, raided: [], guards: new Map(), fleet: new Map(),
    land, board, die, onGoal,
  };
  return G;
}

async function boot() {
  Sfx.preload(); // 音のファイルは、画面に触る前から読み込んでおく
  applyHTML();
  // 画面左上の紋：笹竜胆
  { const mon = document.querySelector('.mon'); mon.textContent = ''; mon.style.backgroundImage = `url(${crestCanvas('rindo', '#f4f2ea', '#141414', 96).toDataURL()})`; mon.style.backgroundSize = 'cover'; }
  setLoad(t('loading_the_seto_inland'));
  await loadDEM();
  islands = await (await fetch('data/islands.json')).json();
  seaRoutes = await fetch('data/searoutes.json').then((r) => (r.ok ? r.json() : [])).catch(() => []);
  harborsReal = await fetch('data/harbors.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  islandNames = await fetch('data/islandnames.json').then((r) => (r.ok ? r.json() : [])).catch(() => []);
  islets = await fetch('data/islets.json').then((r) => (r.ok ? r.json() : [])).catch(() => []);
  setLoad(t('drawing_the_sea_and'));
  await new Promise((r) => setTimeout(r, 30));
  startSea();
  $('loading').classList.add('hidden');
  showTitle();
  requestAnimationFrame(loop);
}
function setLoad(t) { $('loadtext').textContent = t; }

function startSea() {
  if (sea) { sea.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
  newGame();
  G.roster = buildRoster(islands, G.seed); // 武将の名簿（島ごと・海の船）
  sea = new Sea(renderer, G);
  sea.build();
  sea.updateChunks(true);
  mode = 'sea';
}

function showTitle() {
  mode = 'title';
  G.state = 'title';
  $('title').classList.remove('hidden');
  $('hud').classList.add('hidden');
  $('result').classList.add('hidden');
  $('pause').classList.add('hidden');
  renderStory();
  refreshContinue();
  Sfx.bgm('title');
}
function renderStory(keepName) {
  if (!keepName) syncName();
  $('btnMute').textContent = Sfx.muted ? t('sound_off') : t('sound_on');
}
// 言語の選択（タイトル画面）。それぞれの言語での名前を並べる
const langSel = $('langSel');
for (const [code, name] of LANGS) { const o = document.createElement('option'); o.value = code; o.textContent = name; langSel.appendChild(o); }
langSel.value = getLang();
langSel.addEventListener('change', () => { setLang(langSel.value); renderStory(); updateHelp(); });
$('btnMute').addEventListener('click', () => { Sfx.init(); Sfx.toggle(); renderStory(); });
// 全画面広告（アプリだけ）：プレイを始める・タイトルに戻る・再開・もう一度のたびに出す
const interstitial = () => (window.Ads && Ads.available ? Ads.showInterstitial(3000) : Promise.resolve());
$('btnStart').addEventListener('click', async () => { Sfx.init(); await interstitial(); start(); });
$('btnRetry').addEventListener('click', async () => { Sfx.init(); await interstitial(); restart(); });
$('btnTitle').addEventListener('click', async () => { await interstitial(); restart(true); });
$('btnPause').addEventListener('click', () => togglePause());
$('btnView').addEventListener('click', () => { I.toggleView = true; });
$('btnResume').addEventListener('click', async () => { await interstitial(); togglePause(); });
$('btnQuit').addEventListener('click', async () => { saveGame(); await interstitial(); $('pause').classList.add('hidden'); Sfx.resume(); restart(true); });
$('btnContinue').addEventListener('click', async () => { Sfx.init(); await interstitial(); continueGame(); });

// ---------------- 遊び方（ページの中に重ねて出す） ----------------
function openHowto() { $('howtoFrame').src = 'howto.html?lang=' + encodeURIComponent(getLang()); $('howto').classList.remove('hidden'); }
function closeHowto() { $('howto').classList.add('hidden'); }
$('btnHowto').addEventListener('click', openHowto);
$('btnHowto2').addEventListener('click', openHowto);
$('howtoClose').addEventListener('click', closeHowto);
addEventListener('message', (e) => { if (e.data === 'closeHowto') closeHowto(); });

// ---------------- アプリ（Android）だけの動き ----------------
const cap = window.Capacitor;
const native = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
window.GameAudio = Sfx; // 広告を出している間は音を止める（js/ads.js から呼ぶ）
if (native) document.body.classList.add('native');
// web-only:start（Web 版だけ。アプリ用のビルドでは scripts/build-web.js が取り除く）
if (!native) $('storeLinks').hidden = false; // Google Play へのリンクを出す
// web-only:end
$('buildInfo').textContent = window.APP_VERSION && window.APP_VERSION !== 'dev' ? window.APP_VERSION : '';
if (window.Ads) {
  Ads.initDone.then(() => { if (Ads.privacyOptionsRequired) $('adPrivacy').hidden = false; });
  $('adPrivacyLink').addEventListener('click', (e) => { e.preventDefault(); Ads.showPrivacyOptions(); });
}
// 戻るボタン：遊び方を閉じる／プレイ中はポーズ／ポーズ中は再開／タイトル・結果ではアプリを終了
if (native && cap.Plugins && cap.Plugins.App) {
  cap.Plugins.App.addListener('backButton', () => {
    if (!$('howto').classList.contains('hidden')) closeHowto();
    else if (!$('revive').classList.contains('hidden')) $('reviveGiveUp').click();
    else if (G && G.state === 'play') togglePause();
    else if (G && G.state === 'pause') $('btnResume').click();
    else if (G && G.state === 'loading') { /* 読み込み中は何もしない */ }
    else cap.Plugins.App.exitApp();
  });
}
// バナー広告：タイトル・遊び方・ポーズ・結果の画面だけ
function syncBanner() {
  if (!window.Ads) return;
  const on = !$('howto').classList.contains('hidden') || (G && (G.state === 'title' || G.state === 'pause' || G.state === 'result'));
  Ads.setBanner(!!on);
}

// ---------------- 復活（リワード広告。討死したとき 1 ゲーム 3 回まで） ----------------
const REVIVE_MAX = 3;
let reviveTimer = null;
function canRevive() { return native && window.Ads && Ads.canReward && (G.revives || 0) < REVIVE_MAX; }
function showRevive() {
  G.state = 'revive';
  $('revive').classList.remove('hidden');
  $('reviveNote').textContent = t('left', { v: REVIVE_MAX - (G.revives || 0) });
  let left = 8; $('reviveTime').textContent = left;
  clearInterval(reviveTimer);
  reviveTimer = setInterval(() => { left--; $('reviveTime').textContent = Math.max(0, left); if (left <= 0) giveUp(); }, 1000);
}
function giveUp() { clearInterval(reviveTimer); $('revive').classList.add('hidden'); if (G.state === 'revive') showResult(false); }
$('reviveGiveUp').addEventListener('click', giveUp);
$('reviveWatch').addEventListener('click', async () => {
  clearInterval(reviveTimer);
  $('reviveWatch').disabled = true;
  const r = await Ads.showRewarded();
  $('reviveWatch').disabled = false;
  if (r !== 'rewarded') { giveUp(); return; }
  $('revive').classList.add('hidden');
  G.revives = (G.revives || 0) + 1;
  G.hp = G.maxHp; G.st = G.maxSt; G.state = 'play'; G.lastHurt = G.t;
  if (mode === 'island' && island) island.revive(); else if (sea) sea.P.inv = 3;
  banner(t('back_on_your_feet'), t('hp_fully_restored'));
  Sfx.bgm(G.final ? 'final' : mode === 'island' ? 'island' : 'sea');
});

// ---------------- セーブ（タイトルに戻るとき自動で） ----------------
const SAVE_KEY = 'kaizoku.save';
function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* 無視 */ } }
function saveGame() {
  if (!G || !sea || (G.state !== 'play' && G.state !== 'pause')) return;
  const P = sea.P;
  // 船（決戦の前の状態で）と、航海で出会って沈めなかった船
  const fleet = [];
  for (const [key, s] of G.fleet) {
    const zi = ZONES.findIndex((z) => z.faction.name === s.faction.name);
    fleet.push([key, s.type, zi, s.cap ? s.cap.ja : '', s.crewN]);
  }
  const data = {
    v: 1, at: Date.now(), t: G.t, hp: G.hp, gold: G.gold, taken: [...G.taken], sunk: G.sunk, kills: G.kills, bosses: G.bosses, minX: G.minX,
    ship: [P.x, P.z, P.h], seed: G.seed, slain: [...(G.slain || [])], guards: [...G.guards.entries()], fleet, island: island ? island.isl.id : null,
  };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) { /* 保存できない */ }
}
function continueGame() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { d = null; }
  if (!d) { start(); return; }
  Object.assign(G, { t: d.t || 0, hp: Math.max(1, d.hp || G.maxHp), gold: d.gold || 0, sunk: d.sunk || 0, kills: d.kills || 0, bosses: d.bosses || 0, minX: d.minX ?? G.minX });
  G.taken = new Set(d.taken || []);
  G.maxHp = maxHpFor(G.taken.size); G.hp = Math.min(G.hp, G.maxHp);
  G.slain = new Set(d.slain || []);
  if (d.seed) { G.seed = d.seed; G.roster = buildRoster(islands, G.seed); }
  G.guards = new Map(d.guards || []);
  G.fleet = new Map();
  for (const [key, type, zi, capJa, crewN] of d.fleet || []) {
    const z = ZONES[zi] || ZONES[1];
    const cap = Object.values(ERAS).flat().find((c) => c.ja === capJa) || { ja: capJa || z.faction.key, en: capJa || z.faction.key, factionKey: z.faction.key, style: 'jp', nameless: true };
    G.fleet.set(key, { type, cap, faction: z.faction, crewN });
  }
  const [x, zz, h] = d.ship;
  sea.P.x = x; sea.P.z = zz; sea.P.h = h; sea.P.v = 0; sea.P.sail = 1;
  if (d.island) { sea.noAuto = d.island; sea.noAutoX = x; sea.noAutoZ = zz; }
  sea.updateChunks(true);
  start(true);
}
function refreshContinue() { $('btnContinue').classList.toggle('hidden', !hasSave()); }

function start(resumed) {
  $('title').classList.add('hidden');
  $('hud').classList.remove('hidden');
  G.state = 'play';
  mode = 'sea';
  sea.camInit = false;
  Sfx.bgm('sea');
  Sfx.horn(0.4);
  if (resumed) banner(t('voyage_resumed'), t('west_for_ganry_jima'));
  else { clearSave(); banner(t('setting_sail_from_himeji'), t('a_tailwind_blows_west')); }
  msg(t('raise_the_sail_the'), 'sys', 5);
  setTimeout(() => msg(t('golden_pillars_of_light'), 'sys', 6), 4000);
  updateHelp();
}
function restart(toTitle) {
  if (island) { island.dispose(); island = null; }
  $('result').classList.add('hidden');
  $('msgs').innerHTML = '';
  setLoad(t('preparing_a_new_ship'));
  $('loading').classList.remove('hidden');
  setTimeout(() => {
    startSea();
    $('loading').classList.add('hidden');
    if (toTitle) showTitle(); else start();
  }, 30);
}
function togglePause() {
  if (!G) return;
  if (G.state === 'play') { G.state = 'pause'; $('pause').classList.remove('hidden'); if (document.pointerLockElement) document.exitPointerLock(); Sfx.suspend(); } // 止めている間は音も止める
  else if (G.state === 'pause') { G.state = 'play'; $('pause').classList.add('hidden'); Sfx.resume(); }
}

// ---- 上陸と乗船 ----
async function land(c) {
  if (G.state !== 'play') return;
  if (document.pointerLockElement) document.exitPointerLock();
  G.state = 'loading';
  const name = islandName(c.isl);
  setLoad(t('landing_on', { name }));
  $('loading').classList.remove('hidden');
  $('landPrompt').classList.add('hidden');
  G.zoneColor = zoneAt(G.lon || 135).faction.color;
  try {
    island = new Island(renderer, G);
    await island.load(c, (t) => setLoad(t));
    mode = 'island';
    G.hp = G.maxHp; G.st = G.maxSt; // 上陸したら体力を全回復してから戦う
    sea.tags.clear(); sea.floats.clear();
    Sfx.bgm(G.final ? 'final' : 'island');
    Sfx.horn(0.3, 0, 1.05, [0.5, 0.5, 1.2]);
  } catch (e) {
    console.error(e);
    island = null;
    msg(t('could_not_land'), 'warn', 4);
  }
  $('loading').classList.add('hidden');
  G.state = 'play';
  updateHelp();
}
function board() {
  if (!island) return;
  const raided = island.treasure.taken;
  if (raided && !G.raided.includes(island.isl.id)) G.raided.push(island.isl.id);
  const leftId = island.isl.id;
  island.dispose(); island = null;
  mode = 'sea';
  sea.resume(leftId);
  G.hp = G.maxHp; G.st = G.maxSt; // 船に戻ったら体力を全回復
  banner(t('back_aboard'), t('hp_fully_restored_2'));
  Sfx.bgm(G.final ? 'final' : 'sea');
  updateHelp();
}
function die(reason) {
  if (G.state !== 'play') return;
  G.state = 'dying'; G.endT = 0; G.deathPlace = reason;
  Sfx.dirge();
  banner(t('defeated'), reason);
}
function onGoal() {
  if (G.state !== 'play') return;
  G.state = 'clearing'; G.endT = 0;
  Sfx.bgm('clear'); Sfx.fanfare(); Sfx.bell();
  if (sea) sea.fw.show(sea.goal.x, 0, sea.goal.z, 30, true, 0.25, 180);
  banner(t('you_reached_ganry_jima'), t('pirate_king_of_the', { v: playerName() }));
}

// ---------------- 結果 ----------------
function rank(clear) {
  const g = G.gold;
  if (clear) return g >= 6000 ? t('true_pirate_king_of') : t('pirate_king_of_the_2');
  if (g < 300) return t('seasick_rascal');
  if (g < 1200) return t('apprentice_pirate');
  if (g < 3000) return t('island_raider');
  if (g < 6000) return t('great_pirate_of_the');
  return t('the_man_who_almost');
}
function showResult(clear) {
  clearSave();
  G.state = 'result';
  $('hud').classList.add('hidden');
  $('result').classList.remove('hidden');
  const h = $('rHead');
  h.textContent = clear ? t('pirate_king') : t('defeated_2');
  h.classList.toggle('clear', clear);
  $('rPlace').textContent = clear ? t('laid_the_heike_ghosts') : G.deathPlace || '';
  $('rTitle').textContent = t('captain', { v: playerName() }) + rank(clear);
  $('rGold').textContent = G.gold.toLocaleString() + t('ry');
  $('rIsl').textContent = `${G.taken.size} / ${islands.length}`;
  $('rSunk').textContent = G.sunk;
  $('rKill').textContent = G.kills + G.bosses;
  $('rProg').textContent = Math.round(G.progress * 100) + '%';
  const s = Math.floor(G.t);
  $('rTime').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  $('rReviveRow').hidden = !G.revives; $('rRevive').textContent = t('text', { v: G.revives || 0 });
  const list = $('rList'); list.innerHTML = '';
  for (const id of G.taken) { const isl = islands.find((i) => i.id === id); if (!isl) continue; const c = document.createElement('span'); c.className = 'chip on'; c.textContent = islandName(isl); list.appendChild(c); }
  Sfx.crowd(0);
}
// 共有するのは Web 版（GitHub Pages）の URL。共有文の最後に全言語共通のハッシュタグを付ける
const WEB_URL = 'https://techgymjp.github.io/kaizoku/';
const HASHTAG = '#techgym';
function shareText() {
  const rv = G.revives ? t('revived', { revives: G.revives }) : '';
  return shareText0() + rv + ' ' + HASHTAG;
}
function shareText0() {
  const clear = $('rHead').classList.contains('clear');
  return t('pirate_king_of_the_3', { v: playerName(), v2: rank(clear), v3: G.gold.toLocaleString(), size: G.taken.size, sunk: G.sunk });
}
$('shareX').addEventListener('click', () => open('https://x.com/intent/post?text=' + encodeURIComponent(shareText()) + '&url=' + encodeURIComponent(WEB_URL), '_blank', 'noopener'));
$('shareNative').addEventListener('click', () => { if (cap && cap.Plugins && cap.Plugins.Share) cap.Plugins.Share.share({ title: t('pirate_king_of_the_4'), text: shareText(), url: WEB_URL }).catch(() => {}); });
$('shareLine').addEventListener('click', () => open('https://social-plugins.line.me/lineit/share?url=' + encodeURIComponent(WEB_URL) + '&text=' + encodeURIComponent(shareText()), '_blank', 'noopener'));

// ---------------- HUD ----------------
function updateHelp() {
  const sea = mode === 'sea';
  $('seaHelp').innerHTML = sea
    ? t('w_s_sail_a')
    : t('w_s_forward_back');
  const lab = sea ? [t('guns'), t('cannon'), t('full'), ''] : [t('sword'), t('spear'), t('full'), t('board')];
  $('btnLand').classList.add('hidden'); // 上陸・乗船は港や船に近づけば自動
  ['btnSword', 'btnSpear', 'btnDash', 'btnLand'].forEach((id, i) => { $(id).textContent = lab[i]; delete $(id).dataset.i18n; fitLabel($(id)); });
}
// 丸いボタンの文字が長い言語では、1 行に収まるまで文字を小さくする
function fitLabel(el) {
  el.style.fontSize = '';
  if (!el.textContent || el.classList.contains('hidden')) return;
  let fs = parseFloat(getComputedStyle(el).fontSize) || 14;
  for (let k = 0; k < 12 && el.scrollWidth > el.clientWidth * 0.9 && fs > 9; k++) { fs -= 1; el.style.fontSize = fs + 'px'; }
}
addEventListener('resize', () => { for (const id of ['btnSword', 'btnSpear', 'btnDash']) fitLabel($(id)); });
let hudT = 0;
function updateHUD(dt) {
  hudT -= dt; if (hudT > 0) return; hudT = 0.1;
  $('hpbar').style.width = (G.hp / G.maxHp) * 100 + '%'; $('hpnum').textContent = Math.ceil(G.hp);
  $('stbar').style.width = (G.st / G.maxSt) * 100 + '%'; $('stbar').classList.toggle('low', G.st < 15);
  $('hGold').textContent = G.gold.toLocaleString();
  $('hIsl').textContent = `${G.taken.size}/${islands.length}`;
  $('hSunk').textContent = G.sunk; $('hKill').textContent = G.kills + G.bosses; $('hEsc').textContent = sea ? sea.enemies.filter((e) => e.pursue && !e.sink && !e.final).length : 0;
  let place = '';
  if (mode === 'island' && island) place = islandName(island.isl);
  else if (sea && sea.zone) place = placeName(sea.zone);
  if (G.final && !G.finalCleared) place = t('final_battle_ships_left', { v: G.finalLeft ?? '?' });
  $('hPlace').textContent = place;
  let nh = mode === 'sea' && sea ? sea.nav : null;
  if (mode === 'island' && island && island.P) {
    const T = island.treasure, P = island.P, tg = T.taken ? island.ship : T;
    nh = { x: tg.x, z: tg.z, d: Math.hypot(tg.x - P.x, tg.z - P.z) / 10, label: T.taken ? t('ship') : t('treasure'), isl: true, h: P.heading ?? P.face, px: P.x, pz: P.z };
  }
  const nv = $('harborNav');
  nv.classList.toggle('hidden', !nh);
  if (nh) {
    const P = nh.label ? { x: nh.px, z: nh.pz, h: nh.h } : sea.P, h = nh;
    const rel = Math.atan2(h.z - P.z, h.x - P.x) - P.h; // 船（主人公）の向きから見た方向
    $('navArrow').style.transform = `rotate(${(rel * 180) / Math.PI - 90}deg)`;
    const nn = nh.label || (nh.goal ? t('ganry_jima') : islandName(nh.isl));
    if ($('navName').textContent !== nn) $('navName').textContent = nn;
    const km = nh.d * 10;
    $('navInfo').textContent = (km >= 1000 ? `${(km / 1000).toFixed(1)}km` : `${Math.round(km)}m`) + (nh.goal && G.final && !G.finalCleared ? t('left_2', { v: G.finalLeft ?? '?' }) : '');
  }
  const fr = mode === 'sea' && sea && sea.front && !sea.front.e.sink ? sea.front : null;
  const tg = $('target');
  tg.classList.toggle('hidden', !fr);
  if (fr) { const pc = Math.round(hitChance(fr.d) * 100); tg.innerHTML = t('ahead_m_hit_crew', { name: fr.e.name, v: Math.round(fr.d * 10), v2: pc >= 70 ? 'h' : pc >= 40 ? 'm' : 'l', pc, crewN: fr.e.crewN }); }
  const ti = mode === 'sea' && sea ? sea.tideInfo() : null;
  $('hTide').textContent = ti ? t('tide') + ti.text : '';
  $('hTide').classList.toggle('fast', !!(ti && ti.fast));
  $('hWind').textContent = ti ? t('wind') + ti.wind : '';
}

// ---------------- ループ ----------------
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  syncBanner();
  const rawDt = (now - last) / 1000;
  let dt = Math.min(0.05, rawDt); last = now;
  if (rawDt < 0.5 && !document.hidden) adaptQuality(rawDt);
  if (!G) return;
  if (mode === 'title') {
    // タイトルの背景：姫路港をゆっくり巡る
    const P = sea.P; const t = now / 1000;
    sea.gun.visible = false; // 船首の鉄砲（カメラに付けたモデル）はタイトルでは出さない
    sea.camera.position.set(P.x + Math.cos(t * 0.05) * 120, 40, P.z + Math.sin(t * 0.05) * 120);
    sea.camera.lookAt(P.x, 0, P.z);
    sea.updateSky(0, false);
    sea.waterU.time.value = t;
    sea.water.position.set(Math.round(sea.camera.position.x / 50) * 50, 0, Math.round(sea.camera.position.z / 50) * 50);
    sea.sky.position.copy(sea.camera.position);
    sea.ship.position.y = 0.25 + Math.sin(t * 1.3) * 0.12;
    renderer.render(sea.scene, sea.camera);
    hits.clear();
    return;
  }
  if (G.state === 'play' || G.state === 'dying' || G.state === 'clearing') {
    if (G.state !== 'play') {
      G.endT += dt; dt *= 0.35;
      if (G.endT > 2.6) { if (G.state === 'dying' && canRevive()) showRevive(); else showResult(G.state === 'clearing'); }
    }
    G.t += dt;
    if (mode === 'sea') sea.update(dt, I); else if (island) island.update(dt, I);
    updateHUD(dt);
  }
  if (mode === 'sea') sea.render(dt); else if (island) island.render(dt);
  hits.clear();
}
addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  if (sea) sea.resize(); if (island) island.resize();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { saveGame(); if (G && G.state === 'play') togglePause(); Sfx.suspend(); } else if (!paused()) Sfx.resume(); });
// 電話や通知などで音が止まったときは、次に触ったときに戻す
const paused = () => G && G.state === 'pause';
addEventListener('pointerdown', () => { if (!paused()) Sfx.resume(); }, true);
addEventListener('touchstart', () => { if (!paused()) Sfx.resume(); }, { capture: true, passive: true });
setInterval(() => { if (!document.hidden && !paused() && Sfx.state === 'interrupted') Sfx.resume(); }, 2000);

// web-only:start（確認・撮影用。アプリ用のビルドでは取り除く）
window.__kz = { get G() { return G; }, get sea() { return sea; }, get island() { return island; }, I,
  setPR(v) { perf.fixed = true; pixelRatio = v; renderer.setPixelRatio(v); renderer.setSize(innerWidth, innerHeight); } }; // 確認・撮影用
// web-only:end
boot().catch((e) => { console.error(e); setLoad(t('load_failed') + ' ' + e.message); });
