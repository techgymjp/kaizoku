// 日本の人名・地名（ローマ字）を、韓国語（ハングル）とロシア語（キリル文字）の書き方に直す。
// 韓国語は国立国語院の日本語の表記法、ロシア語はポリワーノフ式に沿う（長音は書かない）
const SYL = /^(kky|ggy|ssh|tch|tts|ppy|kk|ss|tt|pp|ky|gy|sh|ch|ny|hy|by|py|my|ry|ts|[kgszjtdnhfbpmyrwv])?([aiueo])/;

// "Hōjō Tokimune" → [['ho','jo'], ['to','ki','mu','ne']]（音節に分ける。っ は 'Q'、ん は 'N'）
function syllables(word) {
  const w = word.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
  const out = [];
  let i = 0;
  while (i < w.length) {
    const rest = w.slice(i);
    if (rest[0] === 'n' && (rest.length === 1 || !/[aiueoy]/.test(rest[1]))) { out.push('N'); i++; continue; }
    if (rest.length > 1 && rest[0] === rest[1] && !/[aiueon]/.test(rest[0])) { out.push('Q'); i++; continue; }
    if (rest.startsWith('tch')) { out.push('Q'); i++; continue; }
    const m = rest.match(SYL);
    if (!m) { i++; continue; }
    out.push((m[1] || '') + m[2]);
    i += m[0].length;
  }
  return out;
}
const words = (s) => s.split(/[\s-]+/).filter(Boolean);

// ---- ロシア語（ポリワーノフ式） ----
const CYR_V = { a: 'а', i: 'и', u: 'у', e: 'э', o: 'о' };
const CYR_C = { k: 'к', g: 'г', s: 'с', z: 'дз', t: 'т', d: 'д', n: 'н', h: 'х', b: 'б', p: 'п', m: 'м', r: 'р', w: 'в', f: 'ф', v: 'в', j: 'дз' };
const CYR_Y = { a: 'я', u: 'ю', o: 'ё', e: 'е', i: 'и' };
function cyrSyl(s, prevVowel) {
  if (s === 'N') return 'н';
  let c = s.slice(0, -1), v = s.slice(-1);
  if (!c) return prevVowel && v === 'i' ? 'й' : CYR_V[v];
  if (c === 'shi' || c === 'sh') c = 'sy';
  if (c === 'ch') c = 'ty';
  if (c === 'j') c = 'jy';
  if (c === 'ts') return 'цу';
  if (c === 'f') return 'фу';
  if (c === 'y') return CYR_Y[v];
  if (c === 'w') return v === 'a' ? 'ва' : CYR_V[v];
  if (c.endsWith('y')) { const base = c === 'jy' ? 'дз' : CYR_C[c[0]]; return base + CYR_Y[v]; }
  if (c === 'd' && (v === 'i' || v === 'u')) return 'дз' + CYR_V[v];
  return CYR_C[c] + CYR_V[v];
}
export function toCyrillic(romaji) {
  const ws = words(romaji).map((w) => {
    const sy = syllables(w);
    let out = '', prevV = false;
    sy.forEach((s, i) => {
      if (s === 'Q') { const nx = sy[i + 1]; out += nx ? cyrSyl(nx, false)[0] : ''; prevV = false; return; }
      if (s === 'N') { const nx = sy[i + 1]; out += nx && /^[bpm]/.test(nx) ? 'м' : 'н'; prevV = false; return; }
      out += cyrSyl(s, prevV); prevV = /^[aiueo]$/.test(s) || s.length > 0;
      prevV = true;
    });
    return out;
  });
  const res = [];
  for (const w of ws) { if (w === 'но' && res.length) res[res.length - 1] += '-но'; else res.push(w.charAt(0).toUpperCase() + w.slice(1)); }
  return res.join(' ');
}

// ---- 韓国語（ハングル） ----
const L_IDX = { g: 0, n: 2, d: 3, r: 5, m: 6, b: 7, s: 9, ss: 10, '': 11, j: 12, ch: 14, k: 15, t: 16, p: 17, h: 18 };
const V_IDX = { a: 0, e: 5, o: 8, wa: 9, u: 13, eu: 18, i: 20, ya: 2, yo: 12, yu: 17, ye: 7 };
const hangul = (l, v, t = 0) => String.fromCharCode(0xac00 + (L_IDX[l] * 21 + V_IDX[v]) * 28 + t);
function koSyl(s, initial) {
  let c = s.slice(0, -1), v = s.slice(-1);
  const asp = (soft, hard) => (initial ? soft : hard); // 語頭は平音、語中は激音
  if (!c) return hangul('', v);
  if (c === 'ts') return hangul('ss', 'eu');
  if (c === 's' && v === 'u') return hangul('s', 'eu');
  if (c === 'z' && v === 'u') return hangul('j', 'eu');
  if (c === 'y') return hangul('', 'y' + v);
  if (c === 'w') return hangul('', v === 'a' ? 'wa' : v);
  if (c === 'f') return hangul('h', v === 'u' ? 'u' : v);
  if (c === 'sh') return v === 'i' ? hangul('s', 'i') : hangul('s', v === 'e' ? 'e' : 'y' + v);
  if (c === 'ch') return hangul(asp('j', 'ch'), v); // ちゃ・ちょ → 자・조（語中は 차・초）
  if (c === 'j') return hangul('j', v); // じゃ・じょ → 자・조
  if (c.length === 2 && c[1] === 'y') {
    const base = { k: asp('g', 'k'), g: 'g', n: 'n', h: 'h', b: 'b', p: 'p', m: 'm', r: 'r' }[c[0]];
    return hangul(base, 'y' + v);
  }
  const base = { k: asp('g', 'k'), g: 'g', s: 's', z: 'j', t: asp('d', 't'), d: 'd', n: 'n', h: 'h', b: 'b', p: 'p', m: 'm', r: 'r', v: 'b' }[c];
  return base === undefined ? '' : hangul(base, v);
}
const addFinal = (syl, t) => String.fromCharCode(syl.charCodeAt(0) + t);
export function toHangul(romaji) {
  const ws = words(romaji).map((w) => {
    const sy = syllables(w);
    const out = [];
    sy.forEach((s) => {
      if (s === 'N' || s === 'Q') { if (out.length) out[out.length - 1] = addFinal(out[out.length - 1], s === 'N' ? 4 : 19); return; }
      out.push(koSyl(s, out.length === 0));
    });
    return out.join('');
  });
  const res = [];
  for (const w of ws) { if (w === '노' && res.length) res[res.length - 1] += '노'; else res.push(w); }
  return res.join(' ');
}
