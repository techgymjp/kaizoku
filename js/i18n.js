// 言語の切り替え。画面の文言はすべて js/lang/<言語>.js にあり、コードでは t('キー', { 値 }) で使う。
// 言語は ?lang= → 前に選んだ言語 → 端末の言語 の順で決め、タイトル画面で切り替えられる。
import ja from './lang/ja.js';
import en from './lang/en.js';
import es from './lang/es.js';
import pt from './lang/pt.js';
import de from './lang/de.js';
import fr from './lang/fr.js';
import it from './lang/it.js';
import ko from './lang/ko.js';
import zhTW from './lang/zh-TW.js';
import id from './lang/id.js';
import ru from './lang/ru.js';
import vi from './lang/vi.js';
import tr from './lang/tr.js';
import th from './lang/th.js';
import ar from './lang/ar.js';
import ZH_NAMES from './lang/names-zh-TW.js';
import { toCyrillic, toHangul } from './translit.js';

// [コード, その言語での名前, 辞書, 右から左に書くか]
export const LANGS = [
  ['ja', '日本語', ja], ['en', 'English', en], ['es', 'Español', es], ['pt', 'Português', pt], ['de', 'Deutsch', de],
  ['fr', 'Français', fr], ['it', 'Italiano', it], ['ko', '한국어', ko], ['zh-TW', '繁體中文', zhTW], ['id', 'Bahasa Indonesia', id],
  ['ru', 'Русский', ru], ['vi', 'Tiếng Việt', vi], ['tr', 'Türkçe', tr], ['th', 'ไทย', th], ['ar', 'العربية', ar, true],
];
const DICT = Object.fromEntries(LANGS.map(([c, , d]) => [c, d]));

// "pt-BR" "zh-Hant-TW" "es-419" などを、このゲームの言語コードに合わせる
export function matchLang(code) {
  if (!code) return null;
  const c = String(code).trim().toLowerCase().replace('_', '-');
  if (c.startsWith('zh')) return 'zh-TW';
  if (c === 'in') return 'id'; // 古い Android のインドネシア語
  const base = c.split('-')[0];
  return DICT[base] ? base : null;
}
function detect() {
  try { const q = matchLang(new URLSearchParams(location.search).get('lang')); if (q) return q; } catch (e) { /* なし */ }
  try { const s = matchLang(localStorage.getItem('kaizoku.lang')); if (s) return s; } catch (e) { /* なし */ }
  const list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']);
  for (const l of list) { const m = matchLang(l); if (m) return m; }
  return 'en';
}
let lang = detect();

export function getLang() { return lang; }
export const isRTL = () => !!(LANGS.find((l) => l[0] === lang) || [])[3];
export function setLang(l) {
  lang = matchLang(l) || 'en';
  try { localStorage.setItem('kaizoku.lang', lang); } catch (e) { /* 保存できなくても遊べる */ }
  applyHTML();
}

// 文言を取り出す。{name} などを vars の値で置き換える。訳が無ければ英語、それも無ければ日本語
export function t(key, vars) {
  const s = (DICT[lang] && DICT[lang][key]) ?? en[key] ?? ja[key] ?? key;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? '')) : s;
}

// その文言が言語ファイルにあるか（島の言い伝えなど、無いこともあるもの）
export const hasText = (key) => key in en || key in ja;

// かな → ローマ字（ヘボン式・長音は省く）
const K1 = { あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o', か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko', さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so', た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to', な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no', は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho', ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo', や: 'ya', ゆ: 'yu', よ: 'yo', ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro', わ: 'wa', を: 'o', ん: 'n', が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go', ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo', だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do', ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo', ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po' };
const K2 = { きゃ: 'kya', きゅ: 'kyu', きょ: 'kyo', しゃ: 'sha', しゅ: 'shu', しょ: 'sho', ちゃ: 'cha', ちゅ: 'chu', ちょ: 'cho', にゃ: 'nya', にゅ: 'nyu', にょ: 'nyo', ひゃ: 'hya', ひゅ: 'hyu', ひょ: 'hyo', みゃ: 'mya', みゅ: 'myu', みょ: 'myo', りゃ: 'rya', りゅ: 'ryu', りょ: 'ryo', ぎゃ: 'gya', ぎゅ: 'gyu', ぎょ: 'gyo', じゃ: 'ja', じゅ: 'ju', じょ: 'jo', びゃ: 'bya', びゅ: 'byu', びょ: 'byo', ぴゃ: 'pya', ぴゅ: 'pyu', ぴょ: 'pyo' };
export function romaji(kana) {
  let out = '';
  for (let i = 0; i < kana.length; i++) {
    const two = kana.slice(i, i + 2);
    if (K2[two]) { out += K2[two]; i++; continue; }
    const c = kana[i];
    if (c === 'っ') { const nx = K2[kana.slice(i + 1, i + 3)] || K1[kana[i + 1]] || ''; out += nx[0] === 'c' ? 't' : nx[0] || ''; continue; }
    if (c === 'ー') continue;
    out += K1[c] || c;
  }
  // 長音を詰める（しょう → sho, おお → o）
  out = out.replace(/ou(?=[^aeiou]|$)/g, 'o').replace(/uu/g, 'u').replace(/oo(?=[^aeiou]|$)/g, 'o');
  return out.charAt(0).toUpperCase() + out.slice(1);
}

// 日本の固有名詞（漢字の名前とローマ字）を、今の言語での書き方にする
function properName(kanji, roman) {
  if (lang === 'ja') return kanji;
  if (lang === 'zh-TW') return ZH_NAMES[kanji] || kanji;
  if (lang === 'ko') return toHangul(roman);
  if (lang === 'ru') return toCyrillic(roman);
  return roman;
}
// 島・小島の名前
export function islandName(isl) { return properName(isl.name, romaji(isl.kana || isl.name)); }
// 武将の名前（名前の無い大将は、島の名前と番号から作る）
export function capName(cap) {
  if (!cap) return '';
  if (cap.nameless) return cap.isl ? t('nameless_captain', { island: islandName(cap.isl), n: cap.n }) : t('remnants_of', { faction: t(cap.factionKey) });
  return properName(cap.ja, cap.en);
}
// 海峡・橋・名所・海域・勢力の名前（言語ファイルの place_* zone_* faction_*）
export const placeName = (o) => (o && o.key ? t(o.key) : '');

// HTML の data-i18n="キー" の中身（と、title・placeholder）を今の言語にする
export function applyHTML(root = document) {
  document.documentElement.lang = lang;
  document.documentElement.dir = isRTL() ? 'rtl' : 'ltr';
  document.body.classList.toggle('lang-en', lang !== 'ja'); // 日本語以外は欧文向けの文字の詰め方にする
  for (const l of LANGS) if (l[0] !== 'en') document.body.classList.toggle('lang-' + l[0], l[0] === lang); // lang-en は上の「日本語以外」の印に使う
  for (const el of root.querySelectorAll('[data-i18n]')) el.innerHTML = t(el.dataset.i18n);
  for (const el of root.querySelectorAll('[data-i18n-title]')) el.title = t(el.dataset.i18nTitle);
  const sel = root.getElementById && root.getElementById('langSel');
  if (sel) sel.value = lang;
  document.title = t('game_title');
}
