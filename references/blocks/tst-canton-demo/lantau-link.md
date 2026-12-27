# 青嶼幹線 · A21 車窗地景

2026-12-27（香港）核查。WF-BLOCK 2.1 的位置及來源步驟、WF-PROPS 1.1、WF-SCENE 1.8。批次起始提交、全線行車與聯程驗證見主批次。範圍按 `flyoverAt(s)` 的遊戲累積路程 7020–9650，由大嶼山向馬灣和青衣，地面道路與路線另由 A21 主模組生成。這裏製作橋梁的結構外觀、兩岸地形及海面活動。未重建機場鐵路班次或開放步行進入橋面。

## 路政署與現場對照

下表為香港路政署單頁圖文資料。以 Poppler 查看整頁側視、地形及橋塔照片，雜湊為 PDF 原件 SHA-256 前 16 位。實際工程量和遊戲比例分開。

|資料|雜湊|模型相關的事實|
|---|---|---|
|[汲水門大橋及馬灣高架道](https://www.hyd.gov.hk/en/information_corner/hyd_factsheets/doc/e_Kap_Shui_Mun_Bridge.pdf#page=1)|`3ac6513292cc8593`|斜拉橋全長 820 m，主跨 430 m，兩座混凝土塔高 150 m，共 176 條斜拉索。側視示 70 m 引橋、兩個 160 m 邊跨。馬灣高架道長 503 m，六跨。|
|[青馬大橋](https://www.hyd.gov.hk/en/information_corner/hyd_factsheets/doc/e_Tsing_Ma_Bridge.pdf#page=1)|`fb69d9094514731c`|懸索橋全長 2,160 m，主跨 1,377 m，至索鞍塔高 206 m，主纜直徑 1.1 m。馬灣側 495 m 含 355.5 m 吊跨，青衣側 288 m 分四個 72 m 橋孔。馬灣橋塔位於人工護島。兩橋均有上層雙向各三線及下層兩條鐵路與兩條單線有蓋車道。|
|[汀九橋及高架引道](https://www.hyd.gov.hk/en/information_corner/hyd_factsheets/doc/e_Ting_Kau_Bridge.pdf#page=1)|`9a92e3217977338b`|北側背景的三座獨柱塔。全長 1,177 m，兩主跨 448、475 m。汀九、中間及青衣三塔分別 168、195、162 m。中塔有連向兩側的長索。|

照片只作外觀判讀。以下為 Wikimedia Commons 檔案頁及 500 px 預覽的 SHA-256 前 16 位，各頁列明原作者和授權，沒有納入遊戲貼圖。

|照片|雜湊|可辨認內容|
|---|---|---|
|[tm12](https://commons.wikimedia.org/wiki/File:Bridge_Tower_of_Tsing_Ma_Bridge_%28Hong_Kong%29.jpg) | `b6c22bc172b94bff`|青馬雙柱、三道上部橫樑、索鞍及吊索|
|[tm68](https://commons.wikimedia.org/wiki/File:Tsing_Ma_Bridge_05-10-2014%281%29.jpg) | `9ce962b1bb73fbf6`|懸索段與青衣側多跨高架的銜接|
|[tm71](https://commons.wikimedia.org/wiki/File:Tsing_Ma_Bridge_09-05-2025%281%29.jpg) | `4d8608bb8d9b6e14`|暮色中塔頂和橋面光點、港灣工業岸線及船隻|
|[tm95](https://commons.wikimedia.org/wiki/File:Tsing_Ma_Bridge_25-04-2026%284%29.jpg) | `68fb9a7963357a64`|馬灣高架、住宅樓群與樹冠高度關係|
|[ks6](https://commons.wikimedia.org/wiki/File:Bridge_Cables_%2814090454176%29.jpg) | `3a0aa6d8e500961e`|汲水門靠岸橋塔、扇形索、船尾水紋|
|[ks14](https://commons.wikimedia.org/wiki/File:Kap_Shui_Mun_2015.jpg) | `ac6beb1dc62a6970`|汲水門兩岸植被、碼頭、海面活動與住宅群|
|[ks19](https://commons.wikimedia.org/wiki/File:Kap_Shui_Mun_Bridge_Ma_Wan.JPG) | `cb39400024aa268b`|汲水門塔頂欄杆、單道上橫樑、深色拉索及橋台|

## 幾何來源及舞台轉換

[Geofabrik 香港](https://download.geofabrik.de/asia/china/hong-kong.html) PBF，© [OpenStreetMap 貢獻者](https://www.openstreetmap.org/copyright)，ODbL。SHA-256 `18d1953d00d87d316c9161b23215e33b310bbb657f1b6fc0f86de5872daf17d9`。客運方向依 [A21 市區方向](https://www.openstreetmap.org/relation/10791708) 和運輸署路線 1673、方向 2，主檔為 `data/blocks/tst-canton-demo/airport-bus.json`。座標由 WGS84 經 EPSG:2326 和 `harbour-links.json` 的原點、旋角，平面縮尺 0.45 後 X 加 −5.40、Z 加 11.09。下列 s 為點至投影路線最近處的累積遊戲米，並非公路里程或 HKPD。

|結構|OSM 參照|模型採用 s|
|---|---|---|
|汲水門大嶼山、馬灣塔|node 6000898799–6000898802，way 635348629|7414.6、7599.3|
|青馬馬灣、青衣塔|node 8539697949–8539697952，way 916956799、916956800、635348630|8130.9、8751.7|
|汀九背景三塔|way 1184210856–1184210858|不在 A21 車道上，直接取約 (−3664,3489)、(−3868,3551)、(−4058,3609)|
|青衣引道走向|way 437905209、157812463、114437454、111905259|依相鄰轉彎取樣簡化，沒有生成可導航路網|

- `lantauLinkCoast.ts` 的岸線取 `natural=coastline`，投影後剪至 X −4330..−1880、Z 2560..6070，端點相連的折線合併，用 11 遊戲米容差簡化後取整。保留大嶼山、馬灣、燈籠洲、青衣和北岸輪廓，在邊界以外補閉合段。兩個護島以橋塔為中心簡化。珀麗灣參照 way 224492903 及其周圍 28 幢 24–25 層住宅的中心點和層數，東南油庫參照 way 379761120–379761137、1096221488–1096221494 一帶的 `storage_tank` 面積估算直徑。
- 山脊主要參照 node 3248757282 五鼓嶺、1111644174 花瓶頂、3248754480 大嶺頭、3248754481 白泥山、1096215445 寮肚山北峰、7358601635 荒田尾等。高程由峰點和距海岸遠近推算，為車窗構圖調整山體寬度、道路切坡及樹冠。未採用測量級高程模型。碼頭參照 way 243873253、209475775、245634734。遠岸屋頂、吊臂、燈光、船型、船速和船路均為設計編排，沒有引入即時船舶資料。
- 遊戲水面 Y=−4，橋上主段 Y=31。橫向半幅 11.13，中心在 A21 車道右側 5.49；塔腳依行車淨空外移。汲水門採用投影塔間距 184.7 遊戲米，與 430 × 0.45 的 193.5 有差距。青馬採用塔間距 620.8。斜拉橋分八扇，每扇 22 索。懸索橋主纜用拋物線，吊索節距、護欄、下層鐵路與橋面相對深度按畫面配合。橋下僅為可見結構。

## 可重驗項目

`cd web && node --test tests/lantauLink.test.mjs`。使用實際模組和 `flyoverAt`，自 s=7020 起至 9650 每米擺放一個隨坡度旋轉的檢查盒，覆蓋六線、兩側各 0.415 遊戲米、橋面以上 0.043–5.414 的空間。修正彎道護欄後無三角面侵入。另以 0.5 秒間隔抽查 750 秒的貨輪、渡輪及拖船，與簡化岸線最近中心距離分別約 156、38、43 遊戲米，並檢查航行連續及離區剔除。

Chrome 獨立場景以 62° 垂直視野、850 遠裁切、上層首排視點和臨時六線路面試拍 s=7301、7480、7781、7993、8431、8669、8938、9340、9561 等位置。補回汀九橋接岸引道，降低遠山重複樹冠的三角面數，另複查塔身側視及黃昏。此處不代替主模組完整坐車回歸。
