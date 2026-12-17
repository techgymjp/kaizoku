// 翻訳ファイルの点検：node tools/check-lang.mjs <言語コード>
// キーがそろっているか・{値} と HTML のタグが英語と同じか・宗教を連想させる言葉が無いか
import en from '../js/lang/en.js';
const code = process.argv[2];
const d = (await import(`../js/lang/${code}.js`)).default;
const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
const tags = (s) => [...s.matchAll(/<\/?([a-z0-9]+)/gi)].map((m) => m[0].toLowerCase()).sort().join(',');
const BAD = /shrine|temple|ghost|spirit|god|heaven|hell|soul|pray|curse|demon|holy|sacred|santuario|templo|fantasma|esp[ií]rito|dios|tempel|geist|gott|sanctuaire|fant[oô]me|esprit|dieu|tempio|spettro|dio\b|신사|사찰|절\b|유령|귀신|원령|신\b|神社|寺|廟|鬼|魂|幽靈|怨靈|神明|kuil|hantu|roh|dewa|храм|святил|призрак|дух|бог|đền|chùa|ma quỷ|hồn|thần|tapınak|hayalet|ruh|tanrı|ศาล|วัด|ผี|วิญญาณ|เทพ|ضريح|معبد|شبح|روح|إله|أشباح/i;
const errs = [];
for (const k of Object.keys(en)) {
  if (!(k in d)) { errs.push(`missing: ${k}`); continue; }
  if (ph(d[k]) !== ph(en[k])) errs.push(`placeholders differ: ${k}: ${d[k].slice(0, 80)}`);
  if (tags(d[k]) !== tags(en[k])) errs.push(`HTML tags differ: ${k}`);
  if (BAD.test(d[k]) && !/^place_|^note_/.test(k)) errs.push(`religious word? ${k}: ${d[k].slice(0, 80)}`);
}
for (const k of Object.keys(d)) if (!(k in en)) errs.push(`extra key: ${k}`);
console.log(errs.length ? errs.join('\n') : `OK ${code}: ${Object.keys(d).length} keys`);
process.exit(errs.length ? 1 : 0);
