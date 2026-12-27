# 城巴機場快線 A21 · 雙層巴士

2026-12-27（香港）核對，WF-PROPS 1.1、WF-SCENE 1.8。起始提交與聯程實機驗證見主批次。沿用機場場景車的紅黃識別，載客車以 `bus.ts` 共用車架、兩門、樓梯、四個玩家座位和分層剖視，另加 `airportCoach.ts`。無須改地圖或 Unity 資產。

## 路線與實車依據

[運輸署完整表](https://static.data.gov.hk/td/routes-fares-xml/ROUTE_BUS.xml) 2026-12-21，見 [network-index.json](../../../data/blocks/tst-canton-demo/network-index.json) 中 1673 方向 2，站名索引 4928 至 4939（首站 ID 929，尾站 ID 4175）。[airport-bus.json](../../../data/blocks/tst-canton-demo/airport-bus.json) 採用 OSM 關係 10791708，© OpenStreetMap 貢獻者，ODbL。遊戲段為機場至旺角，途經港珠澳大橋香港口岸、青嶼幹線巴士轉乘站。實線續往尖沙咀、紅磡站，外部牌保留全線目的地。車內下一站以班次當前資料繪製。

[城巴機場快線](https://www.citybus.com.hk/content/default.aspx?section=routes&page=cityflyerRoute&intLangID=2) 與 [乘車資料](https://www.citybus.com.hk/content/default.aspx?section=routes&page=getOnCityflyer&intLangID=2) 支持高背座椅、閱讀燈、行李存放及監看設施。以下雜湊為 SHA-256 前 16 位，城巴用官網圖檔，Wikimedia Commons 用 500 px 預覽。

|來源|雜湊|採用細節|
|---|---|---|
|城巴 [車身](https://www.citybus.com.hk/_common/images/photo/img_cityflyer_1.jpg) 及 [高背椅](https://www.citybus.com.hk/_common/images/photo/img_cityflyer_2.jpg)|`793371c13c6d4e72`、`34f50c98178bc89a`|黃色前部、紅色裙腳與弧線、前燈組、Cityflyer 字樣、深色椅背與紅頭枕|
|城巴 [顯示屏](https://www.citybus.com.hk/_common/images/photo/1223a.jpg)、[車廂](https://www.citybus.com.hk/_common/images/photo/1223b.jpg) 及 [行李架](https://www.citybus.com.hk/_common/images/photo/1223c.jpg)|`58f5cda40cb7029b`、`f50a0e134478e422`、`8defe0d4f3bc164b`|車身近側窗路線屏、行李監看、分層紅架|
|Commons [63822](https://commons.wikimedia.org/wiki/File:63822_CTB_A21_20-01-2026.jpg)、[63818](https://commons.wikimedia.org/wiki/File:63818_CTB_A21_05-04-2025.jpg)、[6811](https://commons.wikimedia.org/wiki/File:6811_CTB_A21_19-06-2025.jpg)|`81c71dd8447f250d`、`4803340e8f05e33a`、`0ed287744ee5436c`|兩側字標位置、車頭與上層窗頂箭頭。反方向牌文僅作外形對照|
|Commons 2022-12-30 同一輛 6800 [紅磡站](https://commons.wikimedia.org/wiki/File:6800_CTB_A21_30-12-2022%282%29.jpg)、[經尖沙咀](https://commons.wikimedia.org/wiki/File:6800_CTB_A21_30-12-2022%283%29.jpg)、[經旺角](https://commons.wikimedia.org/wiki/File:6800_CTB_A21_30-12-2022.jpg)|`58c2e62f1f864eb8`、`d5e504dc05ba09ac`、`85358011a2590c98`|機場開往九龍的中英文橙色屏三組牌文，未採用車身廣告|
|Commons 6800 [上層望前](https://commons.wikimedia.org/wiki/File:6800_Cityflyer_Enivro500MMC_%2832419074264%29.jpg)、[望後](https://commons.wikimedia.org/wiki/File:6800_Cityflyer_Enivro500MMC_%2832879523810%29.jpg)、[近座](https://commons.wikimedia.org/wiki/File:Upper_deck_interior_of_6800_%2820180903104828%29.jpg)|`747e995b477f18d3`、`415d3664f202baa1`、`824f34b8a72687ae`|包覆式深色椅、金色頭枕字繡、灰扶手、白色頂板、紅色扁燈槽及座位上方風口|
|Commons [6800 行李架](https://commons.wikimedia.org/wiki/File:6800_Cityflyer_Enivro500MMC_%2833134074471%29.jpg)、6815 [下層](https://commons.wikimedia.org/wiki/File:Lower_deck_interior_of_6815_%2820181006104540%29.jpg)、[上層](https://commons.wikimedia.org/wiki/File:Upper_deck_interior_of_6815_%2820181006095158%29.jpg)|`6f56262fcd70e0ec`、`a4c0b3daf6ff131b`、`e547babc16a2ffd1`|紅色欄杆、樓梯及行李架。另核 [6811 車頭](https://commons.wikimedia.org/wiki/File:6811_CTB_A21_19-06-2025.jpg) 的 960 px 圖 `287037d87cb6fac6`，參考雨刷、輪椅標記位置|

## 取捨與驗證

不同年份車型合併為一個可乘樣板，車架尺寸、座席疏密、燈具位置、車尾牌、每三秒交替的節奏、雨刷掃幅與八件行李屬遊戲設計。監看屏為繪製示意，高背椅無調節操作。車牌及車隊編號未指認。外部字標及圖案以獨立平面程序繪製，無照片入包，商標及參考圖版權仍歸原權利人。

Chrome 獨立場景核查首尾、兩側、車門、剖視與望窗。行李架會擋住共用車原下層視點，A21 改在架前方 `(3.52,1.83,-0.48)`。遊戲實景用機場排隊上車、旺角銀行中心落車與四個座位分別抽查肩後、第一人稱、下層、車外跟拍，里程約 7911、9934、10388、14356 米，含雨天及日落。座位切換只用現成存檔，不代表重跑全程。

在 `web` 執行 `node --test tests/bus.test.mjs`，共 10 項，覆蓋三款車門與樓層、梯級、座位、外牌輪換、內屏獨立更新、行李架及下層望窗射線、剖視和雨刷全程淨空。水珠為窗面粒子，不參與實體拾取。未核實所有車型的現況或精確排椅圖，待遊戲整體畫面驗收。
