# 瀬戸内の海賊王（Pirate King of the Seto Inland Sea）

船長（仮の名前は源義経。名前は変えられる）が海賊となり、姫路港から巌流島を目指すブラウザ用 3D アクションゲーム。
瀬戸内海の地形・島々・港・坂・社寺・家並みを、国土地理院の地理院タイルから 3D で作っています。

`index.html` を Web サーバーで開けば遊べます（ビルド不要。`python3 -m http.server` など）。
`main` に push すると GitHub Actions（`.github/workflows/pages.yml`）が GitHub Pages に公開します（最初に一度だけ、リポジトリの Settings → Pages → Build and deployment の Source を「GitHub Actions」にしてください）。

## 遊び方

姫路港から出航し、西へ進みます。風は西へ吹いているので、西へは速く、東へは遅く進みます。
潮は満ち引きで向きが変わり、上げ潮は紀伊水道・豊後水道の両方から鞆の浦の沖へ、下げ潮はその逆へ流れます。明石海峡・鳴門海峡・来島海峡・関門海峡などの瀬戸では速く流れ、船が左右に流されます（時間は縮めています）。
財宝のある島（⚓）の岸に入ると自動で上陸し、財宝を奪ってまた船に戻ります。本州・四国・九州には上陸できません。
西に財宝の島が無くなり、ナビに巌流島が出たら決戦。巌流島に集まった平家の怨霊船団と追ってきた海賊船を全て沈め、巌流島に着けばゴールです。

| 操作 | 海（海賊船） | 島（小早川の戦い方） | スマホ |
| --- | --- | --- | --- |
| 移動 | `W` `S` 帆の上げ下げ／`A` `D` 舵 | `WASD`／矢印 | 画面左をなぞる |
| 主な攻撃 | `J`／左クリック：鉄砲の一斉射撃 | `J`／左クリック：刀（3 連目で回転斬り・鉄砲の弾を弾く） | 右のボタン |
| 二つ目の攻撃 | `K`／右クリック：焙烙玉（駆を使う） | `K`／右クリック：槍（駆を使う・2 人まで貫く・駆けながら突けば突撃） | 右のボタン |
| 駆（ダッシュ） | `Space`：漕ぐ | `Space`：駆ける・敵を蹴散らす | 「駆」長押し |
| 上陸・乗船 | `E` | `E`（船のそば） | 「上陸」 |
| カメラ | `Q` `E`・ホイール | `Q` `E`・ホイール | — |
| 一時停止 | `P`／`Esc` | | 「止」 |

- 島の頭目を討つとおむすび（体力回復）を落とし、配下は逃げ出します。沈めた船は兵糧樽（船体の修理）を落とします。
- 体力（島）と船体（海）のどちらかが 0 になると終わりです。港に戻ると船体を少し直します。
- 日本語と英語に対応しています（タイトル画面で切り替え。島の名前は英語ではローマ字）。

## 再現しているもの

- **地形**：瀬戸内海全域（東経 130.75〜135.5 度、北緯 33.55〜34.85 度）を国土地理院の標高タイル（DEM10B, z10）から作成。本州・四国・九州・淡路島と、無人島を含む全ての島。
- **島の名前**：地理院地図に載っている島の名前 741 を集め、無人島にも名前を付けています。標高データに無い小島 54 は海岸線から形を作りました（`tools/build-names.mjs`、`tools/build-islets.mjs`）。
- **有人島 143 島**（瀬戸内海の有人島は数え方によって約 140〜160）：`tools/islands-src.txt` の島を国土地理院の地名検索で座標に直し、標高データの陸のかたまりと結び付けて上陸できるようにしています（`data/islands.json`）。
- **上陸した島**：その場で国土地理院から次を読み込み、実寸（1 単位 = 1m）で作ります。
  - 標高（DEM5A 5m メッシュ、無い所は DEM10B）→ 坂・浜・山。坂では足が鈍ります
  - 空中写真（シームレス空中写真 z17、約 1m/画素）→ 畑・浜・道・港の見た目。写真の緑の濃い所に木を立てます
  - ベクトルタイルの建物の形 → 家並み（切妻の瓦屋根、坂の家は石垣の上）、神社（鳥居・社殿・灯籠）・寺の地図記号
- **橋**：明石海峡大橋、大鳴門橋、瀬戸大橋（下津井瀬戸大橋・櫃石島橋・岩黒島橋・与島橋・北/南備讃瀬戸大橋）、しまなみ海道（新尾道大橋・因島大橋・生口橋・多々羅大橋・大三島橋・伯方大島大橋・来島海峡大橋）、音戸大橋、周防大島大橋、関門橋。主塔の高さ・桁の高さ・形式（吊橋・斜張橋・アーチ・トラス）は実物に合わせています（`js/data.js` の `BRIDGES`）。
- **名所**：厳島神社の大鳥居・社殿・五重塔（島では鹿）、鞆の浦の常夜燈・雁木・対潮楼・弁天島、尾道の千光寺、耕三寺、大山祇神社、直島の南瓜、エンジェルロード（潮で沈む）、大久野島のうさぎ、赤間神宮の水天門、壇ノ浦古戦場、和布刈神社、友ヶ島灯台。
- **潮**：鳴門の渦潮、来島海峡、早鞆の瀬戸では船が引き込まれます。
- **海域と海賊**：大阪湾（雑賀衆）、播磨灘（家島の海賊）、備讃瀬戸（塩飽水軍）、備後灘（鞆の浦の海賊）、芸予諸島（村上水軍）、安芸灘・広島湾（毛利水軍）、伊予灘・周防灘（周防の海賊）、関門海峡（平家の怨霊）。進むほど空は夕暮れに、壇ノ浦では赤く染まります。

## 小早川から使っているもの

[孤軍奮闘小早川](https://github.com/techgymjp/kobayakawa) の戦い方（駆・刀の 3 連撃と回転斬り・弾返し・槍の 2 人貫き・駆けながらの突撃・おむすび・武将はひるまない・頭目を討つと配下が潰走）の数値をそのまま m に直して使い、効果音（`js/audio.js` の前半：鬨の声・法螺貝・太鼓・斬撃など）もそのまま使っています。
BGM は都節音階・陽音階で新しく作りました（海：尺八と琴の舟歌／海戦：太鼓と鉦／島：琴と太鼓／壇ノ浦：琵琶と法螺貝）。

## ファイル構成

- `index.html` / `style.css` — 画面と UI
- `js/main.js` — 起動・入力・場面の切り替え・HUD・結果
- `js/sea.js` — 海モード（地形・海・空・船・敵船・橋・名所・渦潮・壇ノ浦）
- `js/island.js` — 島モード（地理院タイルの読み込み・家並み・社寺・木・戦い）
- `js/models.js` — 船・武者・鳥居・社殿・五重塔・常夜燈・橋などの 3D モデル
- `js/data.js` — 橋・名所・渦潮・海域・島の言い伝え・物語
- `js/geo.js` — 緯度経度と座標の変換、標高
- `js/mvt.js` — ベクトルタイルの読み取り
- `js/audio.js` — 効果音と BGM（WebAudio）
- `js/i18n.js` — 日本語・英語
- `js/vendor/three.module.min.js` — three.js r170（MIT）
- `data/` — 瀬戸内海の標高（`dem10.png`）と有人島（`islands.json`）
- `tools/` — `data/` を作るスクリプト（`node tools/geocode.mjs` → `node tools/build-dem.mjs` → `node tools/build-islands.mjs` → `node tools/build-names.mjs` → `node tools/build-harbors.mjs` → `node tools/build-searoutes.mjs`）。港は地名検索の「〇〇港」と地理院地図の航路の端から決める

## 出典

- 地形・空中写真・建物・地図記号：[国土地理院 地理院タイル](https://maps.gsi.go.jp/development/ichiran.html)（標高タイル、シームレス空中写真、ベクトルタイル）を加工して作成
- 島の座標：国土地理院 地名検索
- 3D 描画：[three.js](https://threejs.org/)（MIT License）

## 言語（15 言語）

日本語・英語・スペイン語（中南米）・ポルトガル語（ブラジル）・ドイツ語・フランス語・イタリア語・韓国語・中国語（繁体字）・インドネシア語・ロシア語・ベトナム語・トルコ語・タイ語・アラビア語に対応しています。

- 画面の文言はすべて `js/lang/<言語>.js` にあります（遊び方のページの本文も `howto_body`）。コードでは `t('キー', { 値 })` で使い、文言を直接書きません。HTML は `data-i18n="キー"`
- 言語の決め方：URL の `?lang=`（例 `?lang=ko`、`es-419`・`pt-BR`・`zh-TW` も可）→ 前に選んだ言語 → 端末の言語。タイトル画面と遊び方のページの選択欄で切り替えられます
- アラビア語は右から左（`dir="rtl"`）。ゲーム中の HUD の配置は左右を入れ替えません
- 島・武将の名前：日本語は漢字、中国語は繁体字（`js/lang/names-zh-TW.js`）、韓国語はハングル、ロシア語はキリル文字（`js/translit.js`）、ほかはローマ字
- 宗教を連想させる言葉は使わない決まりです（日本語の元の文言を除く）。翻訳を直したら `node tools/check-lang.mjs <言語>` で、キー・`{値}`・HTML のタグ・禁止語を点検します
- Android のホーム画面の名前は `android/app/src/main/res/values-<言語>/strings.xml`

## Android アプリ

Capacitor 8 で Android アプリにしています（パッケージ名 `jp.techgym.kaizoku`、縦画面）。構成は techgymjp/jet-fighter の `docs/ANDROID_PORTING.md` と同じです。ホーム画面の名前は、端末が日本語なら「海賊王」、それ以外は「Pirate King」です。

- 動作確認用 APK（デバッグ署名・テスト広告）：リリース画面 https://github.com/techgymjp/kaizoku/releases/tag/android-latest
  - APK 直接：https://github.com/techgymjp/kaizoku/releases/latest/download/kaizoku.apk
  - QR コード：`docs/apk-qr.png`
- ビルド：`npm ci` → `npm run build`（`www/` にコピー）→ `npx cap sync android` → `cd android && ./gradlew assembleDebug`。GitHub Actions（`.github/workflows/android.yml`）が push のたびに作り、既定ブランチのビルドは Release `android-latest` に載せます
- GitHub Secrets（`ANDROID_KEYSTORE_BASE64` / `ANDROID_KEYSTORE_PASSWORD` / `ANDROID_KEY_ALIAS` / `ANDROID_KEY_PASSWORD`）を登録すると、Google Play 用の署名付き AAB（本番広告）も作ります
- アイコンと起動画面は `assets/` の元画像から `npx @capacitor/assets generate --android` で生成しています
- ゲームのファイル（地形・島・音）はアプリに同梱しています。上陸した島の細かい地形・空中写真・建物は、地理院タイルを通信で読み込みます（通信できないときは粗い地形で遊べます）

アプリ版だけの動き：

- 戻るボタン：プレイ中は一時停止、一時停止中は再開、遊び方は閉じる、タイトル・結果画面ではアプリを終了
- 別のアプリに切り替えると一時停止し、音も止める（自動でセーブ）
- 結果画面の共有は Android の共有メニュー
- 広告（AdMob）
  - バナー：タイトル・遊び方・一時停止・結果の画面だけ（画面の下中央）
  - 全画面広告：出航・途中からはじめる・一時停止から再開・タイトルへ戻る・もう一度のたびに毎回
  - リワード広告：討死したとき、広告を見ると体力満タンで復活（1 ゲーム 3 回まで。8 秒で自動的に結果画面へ）。使った回数は結果画面と共有文に出す
- タイトル画面にビルド番号・プライバシーポリシー・（EU など必要な地域では）広告の設定

Android の AdMob のアプリ ID は `android/app/src/main/res/values/strings.xml` の `admob_app_id`、本番の広告ユニット（バナー・インタースティシャル・リワード）は `js/ads.js` の `UNITS.android.production` に入っています。動作確認用の APK はテスト広告、Google Play 用の AAB だけが本番広告です。

## iOS アプリ

同じ Capacitor のプロジェクトに `ios/` を足して iOS 版にしています（Bundle ID `jp.techgym.kaizoku`、iPhone 専用・縦画面）。構成は techgymjp/jet-fighter の `docs/ANDROID_PORTING.md` の 7 章と同じです。

- Mac での作業手順（ビルド・TestFlight・審査）：`docs/IOS_BUILD.md`
- App Store の掲載情報と画像：`docs/store/ios/`
- `npm run ios:sync`（テスト広告）／ `npm run ios:release`（本番広告。App Store 用）／ `npm run ios:open`
- アプリ用のビルド（`npm run build:app`）では、Web 版だけの部分（Google Play へのリンク、確認・撮影用の `window.__kz`）を取り除きます。`<!-- web-only -->`〜`<!-- /web-only -->`、`// web-only:start`〜`// web-only:end` で囲んだ範囲です（iOS の審査の Guideline 5.6 対策）
- GitHub Actions（`.github/workflows/ios.yml`）が push のたびに、署名なしでシミュレーター向けにビルドできるかを確認します
- iOS の AdMob のアプリ ID は `ios/App/App/Info.plist` の `GADApplicationIdentifier`、本番の広告ユニット（バナー・インタースティシャル・リワード）は `js/ads.js` の `UNITS.ios.production` に入っています

## ライセンス

著作権はテックジム株式会社に帰属します（All rights reserved）。許可なく複製・改変・再配布すること、Web サイトやアプリ（Google Play、App Store など）として公開・販売すること、名前・ロゴ・アイコン・画像を使うことを禁止します。テックジムの受講生が学習目的で複製・改変することは許可しますが、アプリストアでの公開、広告の掲載、販売などの商用利用は禁止し、著作権表示を残してください。詳しくは [LICENSE](LICENSE) を見てください。three.js（MIT）などの同梱ライブラリはそれぞれのライセンスに従います。
