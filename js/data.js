import { t, capName } from './i18n.js';
// 瀬戸内の海賊王 — 地理・名所・橋・海域のデータ（座標は経度・緯度。高さ・長さは実際の m）

// 出発（姫路港）とゴール（巌流島）
// 出航は姫路港（飾磨）
export const START = { lon: 134.655, lat: 34.752, heading: 2.3 };
// 風：東から西へ吹く（西へ進むと速い）
export const WIND = { dir: Math.PI, power: 0.3 };
// 潮流：上げ潮は紀伊水道・豊後水道の両方から入り、鞆の浦の沖（東経 133.4 度付近）で出会う。下げ潮はその逆
// 主な瀬戸の最大の速さ（ノット）と、上げ潮で流れる向き（方位。0 = 北、90 = 東）
export const TIDE = { meetLon: 133.40, openKt: 1.5, period: 360 };
export const STRAITS = [
  { name: '明石海峡', key: 'place_akashi_strait', lon: 135.02, lat: 34.615, r: 4500, flood: 245, kt: 7 },
  { name: '鳴門海峡', key: 'place_naruto_strait', lon: 134.652, lat: 34.239, r: 2500, flood: 330, kt: 10 },
  { name: '備讃瀬戸', key: 'place_bisan_strait', lon: 133.85, lat: 34.40, r: 9000, flood: 270, kt: 4 },
  { name: '来島海峡', key: 'place_kurushima_strait', lon: 133.02, lat: 34.12, r: 3500, flood: 10, kt: 10 },
  { name: '音戸の瀬戸', key: 'place_ondo_strait', lon: 132.537, lat: 34.196, r: 900, flood: 0, kt: 4 },
  { name: '大畠瀬戸', key: 'place_obatake_strait', lon: 132.18, lat: 33.95, r: 2000, flood: 60, kt: 7 },
  { name: '釣島水道', key: 'place_tsurushima_channel', lon: 132.62, lat: 33.90, r: 3500, flood: 30, kt: 4 },
  { name: '関門海峡', key: 'place_kanmon_strait', lon: 130.963, lat: 33.963, r: 3000, flood: 70, kt: 9 },
];
export const GOAL = { lon: 130.9117, lat: 33.9483, name: '巌流島', key: 'place_ganryujima' };
// 壇ノ浦の決戦が始まる経度
export const FINAL_LON = 131.03;
export const DANNOURA = { lon: 130.925, lat: 33.952 }; // 決戦で平家の船団が集まる所（巌流島の沖から壇ノ浦へ）

// 橋：a, b は両岸（おおよそ）。実行時に標高データで海の部分を探して架ける
// towers: 主塔の位置（橋の長さに対する割合）、towerH / deck: 主塔の高さ・桁下の高さ（m）
export const BRIDGES = [
  { name: '明石海峡大橋', key: 'place_akashi_kaikyo_bridge', type: 'suspension', a: [135.0335, 34.6310], b: [135.0150, 34.6015], towers: [0.2455, 0.7545], towerH: 298, deck: 70, color: '#93aea2', len: 3911 },
  { name: '大鳴門橋', key: 'place_onaruto_bridge', type: 'suspension', a: [134.6625, 34.2445], b: [134.6430, 34.2385], towers: [0.255, 0.745], towerH: 144, deck: 45, color: '#e6ebe8', len: 1629 },
  { name: '下津井瀬戸大橋', key: 'place_shimotsui_seto_bridge', group: '瀬戸大橋', groupKey: 'place_great_seto_bridge', type: 'suspension', a: [133.8015, 34.4400], b: [133.8095, 34.4190], towers: [0.17, 0.83], towerH: 149, deck: 45, color: '#a9b3b8', truss: 13, len: 1447 },
  { name: '櫃石島橋・岩黒島橋', key: 'place_hitsuishijima_iwakurojima_bridges', group: '瀬戸大橋', groupKey: 'place_great_seto_bridge', type: 'cable', a: [133.8100, 34.4170], b: [133.8115, 34.4005], towers: [0.25, 0.75], towerH: 152, deck: 45, color: '#a9b3b8', truss: 13, len: 1580, span: 420 },
  { name: '与島橋', key: 'place_yoshima_bridge', group: '瀬戸大橋', groupKey: 'place_great_seto_bridge', type: 'girder', a: [133.8120, 34.3990], b: [133.8150, 34.3890], towers: [], towerH: 0, deck: 40, color: '#a9b3b8', truss: 13, len: 877 },
  { name: '北備讃瀬戸大橋', key: 'place_kita_bisan_seto_bridge', group: '瀬戸大橋', groupKey: 'place_great_seto_bridge', type: 'suspension', a: [133.8170, 34.3840], b: [133.8195, 34.3600], towers: [0.2, 0.8], towerH: 184, deck: 45, color: '#a9b3b8', truss: 13, len: 1611 },
  { name: '南備讃瀬戸大橋', key: 'place_minami_bisan_seto_bridge', group: '瀬戸大橋', groupKey: 'place_great_seto_bridge', type: 'suspension', a: [133.8195, 34.3600], b: [133.8240, 34.3330], towers: [0.18, 0.82], towerH: 194, deck: 45, color: '#a9b3b8', truss: 13, len: 1723 },
  { name: '新尾道大橋', key: 'place_shin_onomichi_bridge', group: 'しまなみ海道', groupKey: 'place_shimanami_kaido', type: 'cable', a: [133.2005, 34.4085], b: [133.2025, 34.4005], towers: [0.3, 0.7], towerH: 100, deck: 35, color: '#e8ece8', len: 546, span: 215 },
  { name: '因島大橋', key: 'place_innoshima_bridge', group: 'しまなみ海道', groupKey: 'place_shimanami_kaido', type: 'suspension', a: [133.1830, 34.3650], b: [133.1745, 34.3490], towers: [0.2, 0.8], towerH: 146, deck: 50, color: '#e8ece8', len: 1270 },
  { name: '生口橋', key: 'place_ikuchi_bridge', group: 'しまなみ海道', groupKey: 'place_shimanami_kaido', type: 'cable', a: [133.1570, 34.3065], b: [133.1420, 34.3015], towers: [0.19, 0.81], towerH: 125, deck: 40, color: '#e8ece8', len: 790, span: 490 },
  { name: '多々羅大橋', key: 'place_tatara_bridge', group: 'しまなみ海道', groupKey: 'place_shimanami_kaido', type: 'cable', a: [133.0715, 34.2660], b: [133.0505, 34.2535], towers: [0.2, 0.8], towerH: 220, deck: 50, color: '#cfd9df', len: 1480, span: 890 },
  { name: '大三島橋', key: 'place_omishima_bridge', group: 'しまなみ海道', groupKey: 'place_shimanami_kaido', type: 'arch', a: [133.0552, 34.2195], b: [133.0538, 34.2128], towers: [], towerH: 0, deck: 30, archH: 40, color: '#e8ece8', len: 328 },
  { name: '伯方・大島大橋', key: 'place_hakata_oshima_bridge', group: 'しまなみ海道', groupKey: 'place_shimanami_kaido', type: 'suspension', a: [133.0735, 34.2015], b: [133.0665, 34.1895], towers: [0.25, 0.75], towerH: 90, deck: 30, color: '#e8ece8', len: 1165 },
  { name: '来島海峡大橋', key: 'place_kurushima_kaikyo_bridge', group: 'しまなみ海道', groupKey: 'place_shimanami_kaido', type: 'suspension', a: [133.0420, 34.1395], b: [133.0030, 34.1045], towers: [0.1, 0.28, 0.4, 0.6, 0.68, 0.9], towerH: 184, deck: 65, color: '#e8ece8', len: 4105 },
  { name: '音戸大橋', key: 'place_ondo_bridge', type: 'arch', a: [132.5400, 34.1958], b: [132.5345, 34.1938], towers: [], towerH: 0, deck: 23, archH: 18, color: '#d0321e', len: 172 },
  { name: '周防大島大橋', key: 'place_suo_oshima_bridge', type: 'girder', a: [132.1960, 33.9490], b: [132.1820, 33.9370], towers: [], towerH: 0, deck: 31, color: '#5a8ab8', truss: 10, len: 1020 },
  { name: '関門橋', key: 'place_kanmon_bridge', type: 'suspension', a: [130.9590, 33.9695], b: [130.9645, 33.9570], towers: [0.165, 0.835], towerH: 141, deck: 61, color: '#e8ece8', len: 1068 },
];

// 海から見える名所（海モードでは見やすいように少し大きく作る）
export const LANDMARKS = [
  { id: 'otorii', name: '厳島神社 大鳥居', key: 'place_otorii', kind: 'otorii', lon: 132.31890, lat: 34.29610, inSea: true, h: 16.6, rot: -0.75 },
  { id: 'itsukushima', name: '厳島神社', key: 'place_itsukushima', kind: 'itsukushima', lon: 132.31990, lat: 34.29570, h: 10, rot: -0.75 },
  { id: 'miyajima-pagoda', name: '五重塔（厳島）', key: 'place_miyajima_pagoda', kind: 'pagoda', lon: 132.32210, lat: 34.29715, h: 29 },
  { id: 'joyato', name: '鞆の浦 常夜燈', key: 'place_joyato', kind: 'joyato', lon: 133.38085, lat: 34.38305, h: 10 },
  { id: 'tomo-gangi', name: '鞆の浦 雁木', key: 'place_tomo_gangi', kind: 'gangi', lon: 133.38120, lat: 34.38270, h: 4, rot: 0.3 },
  { id: 'taichoro', name: '福禅寺 対潮楼', key: 'place_taichoro', kind: 'hall', lon: 133.38340, lat: 34.38270, h: 9 },
  { id: 'benten', name: '弁天島（鞆）', key: 'place_benten', kind: 'stupa', lon: 133.38630, lat: 34.37950, h: 8 },
  { id: 'senkoji', name: '千光寺（尾道）', key: 'place_senkoji', kind: 'hall', lon: 133.19870, lat: 34.41180, h: 12 },
  { id: 'kosanji', name: '耕三寺', key: 'place_kosanji', kind: 'pagoda', lon: 133.09020, lat: 34.30370, h: 18, color: '#e0e0d8' },
  { id: 'oyamazumi', name: '大山祇神社', key: 'place_oyamazumi', kind: 'shrine', lon: 133.00660, lat: 34.24880, h: 10 },
  { id: 'pumpkin', name: '直島 南瓜', key: 'place_pumpkin', kind: 'pumpkin', lon: 133.98950, lat: 34.44510, h: 2.5 },
  { id: 'angelroad', name: 'エンジェルロード', key: 'place_angelroad', kind: 'sandbar', lon: 134.17600, lat: 34.48830, h: 1 },
  { id: 'akama', name: '赤間神宮 水天門', key: 'place_akama', kind: 'suitenmon', lon: 130.94850, lat: 33.96000, h: 12 },
  { id: 'dannoura', name: '壇ノ浦古戦場', key: 'place_dannoura', kind: 'tomomori', lon: 130.95740, lat: 33.96820, h: 6 },
  { id: 'mojiko', name: '和布刈神社', key: 'place_mojiko', kind: 'shrine', lon: 130.96430, lat: 33.96060, h: 6 },
  { id: 'ganryu', name: '巌流島 宮本武蔵と佐々木小次郎の像', key: 'place_ganryu', kind: 'ganryu', lon: 130.9117, lat: 33.9483, h: 6 },
  { id: 'tomogashima', name: '友ヶ島灯台', key: 'place_tomogashima', kind: 'lighthouse', lon: 135.0020, lat: 34.2800, h: 12 },
];

// 渦潮・急流（船を引き込み、ゆさぶる）
export const WHIRLPOOLS = [
  { name: '鳴門の渦潮', key: 'place_naruto_whirlpools', lon: 134.6520, lat: 34.2395, r: 450, power: 1.0 },
  { name: '来島海峡の潮流', key: 'place_kurushima_strait_currents', lon: 133.0230, lat: 34.1230, r: 600, power: 0.7 },
  { name: '早鞆の瀬戸', key: 'place_hayatomo_strait_currents', lon: 130.9630, lat: 33.9630, r: 350, power: 0.6 },
];

// 海域（東から西へ）。faction: 出てくる海賊
// 海賊（古今東西）。style: jp = 和船、west = 西洋の帆船、cn = ジャンク
const P = (ja, en, style) => ({ ja, en, style });
export const ZONES = [
  { lon: 135.6, name: '大阪湾', key: 'zone_osaka_bay', rate: 0.6, max: 2,
    faction: { name: '平安の武士', key: 'faction_heian', crest: '平', color: '#4a3a1a' },
    captains: [P('平将門', 'Taira no Masakado', 'jp'), P('坂上田村麻呂', 'Sakanoue no Tamuramaro', 'jp'), P('源頼光', 'Minamoto no Yorimitsu', 'jp')] },
  { lon: 134.97, name: '播磨灘', key: 'zone_harima_sea', rate: 0.8, max: 3,
    faction: { name: '平安の武士', key: 'faction_heian', crest: '平', color: '#4a3a1a' },
    captains: [P('平将門', 'Taira no Masakado', 'jp'), P('藤原純友', 'Fujiwara no Sumitomo', 'jp'), P('源頼光', 'Minamoto no Yorimitsu', 'jp'), P('源為朝', 'Minamoto no Tametomo', 'jp'), P('藤原秀郷', 'Fujiwara no Hidesato', 'jp')] },
  { lon: 134.30, name: '備讃瀬戸', key: 'zone_bisan_strait', rate: 1.0, max: 3,
    faction: { name: '鎌倉の武者', key: 'faction_kamakura', crest: '鎌', color: '#2a3a5a' },
    captains: [P('熊谷直実', 'Kumagai Naozane', 'jp'), P('那須与一', 'Nasu no Yoichi', 'jp'), P('畠山重忠', 'Hatakeyama Shigetada', 'jp'), P('梶原景時', 'Kajiwara Kagetoki', 'jp'), P('北条時宗', 'Hōjō Tokimune', 'jp'), P('竹崎季長', 'Takezaki Suenaga', 'jp')] },
  { lon: 133.55, name: '備後灘', key: 'zone_bingo_sea', rate: 1.0, max: 4,
    faction: { name: '南北朝の武将', key: 'faction_nanboku', crest: '菊', color: '#4a2a4a' },
    captains: [P('楠木正成', 'Kusunoki Masashige', 'jp'), P('新田義貞', 'Nitta Yoshisada', 'jp'), P('足利尊氏', 'Ashikaga Takauji', 'jp'), P('佐々木道誉', 'Sasaki Dōyo', 'jp'), P('北畠顕家', 'Kitabatake Akiie', 'jp')] },
  { lon: 133.22, name: '芸予諸島', key: 'zone_geiyo_islands', rate: 1.3, max: 5,
    faction: { name: '戦国の水軍', key: 'faction_sengoku', crest: 'maru', color: '#1a2a4a' },
    captains: [P('村上武吉', 'Murakami Takeyoshi', 'jp'), P('毛利元就', 'Mōri Motonari', 'jp'), P('武田信玄', 'Takeda Shingen', 'jp'), P('上杉謙信', 'Uesugi Kenshin', 'jp'), P('北条早雲', 'Hōjō Sōun', 'jp')] },
  { lon: 132.78, name: '安芸灘・広島湾', key: 'zone_aki_sea_hiroshima_bay', rate: 1.2, max: 4,
    faction: { name: '天下人の軍勢', key: 'faction_unifiers', crest: '天', color: '#3a1a1a' },
    captains: [P('織田信長', 'Oda Nobunaga', 'jp'), P('豊臣秀吉', 'Toyotomi Hideyoshi', 'jp'), P('徳川家康', 'Tokugawa Ieyasu', 'jp'), P('真田幸村', 'Sanada Yukimura', 'jp'), P('伊達政宗', 'Date Masamune', 'jp'), P('本多忠勝', 'Honda Tadakatsu', 'jp')] },
  { lon: 132.15, name: '伊予灘・周防灘', key: 'zone_iyo_suo_seas', rate: 1.1, max: 4,
    faction: { name: '幕末の志士', key: 'faction_bakumatsu', crest: '志', color: '#2a3a2a' },
    captains: [P('坂本龍馬', 'Sakamoto Ryōma', 'jp'), P('高杉晋作', 'Takasugi Shinsaku', 'jp'), P('西郷隆盛', 'Saigō Takamori', 'jp'), P('桂小五郎', 'Katsura Kogorō', 'jp'), P('土方歳三', 'Hijikata Toshizō', 'jp'), P('近藤勇', 'Kondō Isami', 'jp')] },
  { lon: 131.10, name: '関門海峡', key: 'zone_kanmon_strait', rate: 0, max: 0,
    faction: { name: '平家の怨霊', key: 'faction_heike', crest: 'heike', color: '#8a1010' }, captains: [] },
];
export const ISLAND_BOSSES = []; // 島の頭目も、その海域の時代の武士
// 船の名前（例：〇〇の旗艦（安宅船））。文言は言語ファイルの ship_* と shiptype_*
export function shipName(cap, type) {
  return t('ship_' + type, { captain: capName(cap), type: t(`shiptype_${cap.style}_${type}`) });
}
export function zoneAt(lon) {
  let z = ZONES[0];
  for (const q of ZONES) if (lon <= q.lon) z = q;
  return z;
}

// 島ごとの言い伝え（上陸したときに出す）は言語ファイルの note_<島ID>

// 港の位置を指定する島（無ければ、地名の位置にいちばん近い岸）
export const HARBOR_HINT = { '淡路島-28': [135.019, 34.592], '小豆島-37': [134.181, 34.484], '屋代島-35': [132.230, 33.958], '江田島-34': [132.444, 34.208], '倉橋島-34': [132.540, 34.180] };

// 財宝を奪った島 1 つごとに、船の体力の上限が 10 上がる（最大 700）
export const HP_BASE = 300, HP_PER_ISLAND = 10, HP_MAX = 700;
export const maxHpFor = (raided) => Math.min(HP_MAX, HP_BASE + raided * HP_PER_ISLAND);
