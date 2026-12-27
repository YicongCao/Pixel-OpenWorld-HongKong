# 深水灣 · 香島道過路與泳灘步行環

2026-12-27 核對，基線 `ebf9e41`。按 WF-BLOCK 2.1、WF-SCENE 2.4 執行站位、三維連接、實景、步行面、過路時序、車窗和讀檔檢查，調用 WF-PROPS 1.1、WF-BUILDING 1.4、WF-ITERATE 1.1 的局部步驟。沿用 [南區已開通路段](south.md)、車輛、時間、人物圖集和天氣，未重新採集全線、改站、製作新角色或導入照片。此前只能從 H4 方向進灘，本次以全港行人網補足跨街依據。

## 行人網與可玩動線

[城巴站序與運輸署完整表](../../../data/blocks/tst-canton-demo/sightseeing.json) 的 H3 第 5 站 CTB 002201 往赤柱，H4 第 4 站 CTB 002197 往海洋公園。兩站同名、相反方向，沿遊戲車道相差 89.53 米。核對站表、[地政總署三維行人網](https://portal.csdi.gov.hk/csdi-webpage/dataset/landsd_rcd_1637222018065_52265)和[3DPN v2.2 字典](../../../data/hong-kong/reference/3DPN_DataDictionary_v2.2.pdf)的 FeatureType，保留各自的停靠與候車點。

九龍裁片未涵蓋香島道。使用[全港 GeoJSON 原包](https://static.csdi.gov.hk/csdi-webpage/download/common/4f1f5cadaaf4a1a7464fb71086f2a7395a0feda3f373003cb2fb4ac38d39032a)，SHA-256 `3aea6f3a393475c83386150ce5834eeb714b1d8ac834e8bcabff241741fc70e1`。保留坐標的經度、緯度與 HKPD 高程。只接受 Enabled=1、Direction=0 的折線，反向用負號，相鄰兩條必須原始三維端點全等。原包和全部方向編號見[派生索引](../../../data/blocks/tst-canton-demo/deep-water-walk.json)，SHA-256 `ab36951fd262ad02dfca85565bf523ab1a9e5e78ab0ae523ed7946b16d2e8d83`。在倉庫根目錄使用 Python 3.11 以上運行 `python3 scripts/build_deep_water_walk.py --archive .local/bbi/3dpn.zip --check`，去掉 `--check` 可重建。輸出僅含來源端點和屬性，未改原包。

| 分支 | 來源證據 | 遊戲取捨 |
| --- | --- | --- |
| H3 站側 → 海側 | 270012759 所在行人路，經 270012845、270012844 兩個車輛出入口及相鄰行人路接 270012832、270012834、270012833 | 只有 270012834 為 30，字典列為燈控。270012831、270012839 為 33，未把它們當作燈控或斑馬線 |
| 海側 → H4 | 反向 270012807 至 270012790，轉 290058766、270012755、290058768、290058765、270012733、270012767 | 拉直海側行人帶，接 H4 站台尾部。未增加中途穿車道的捷徑 |
| 泳灘入口與舊步道 | 270012811、270012812、270012724、270012778 指向東側。西端由 270012733 經 270012775 樓梯接 270012774 | 東口接原沙地步行線末端，西口沿用原 H4 入灘路段。兩側坡度與樓梯壓成同層，遊戲 Y=0.22，不能據此認定實地無障礙通行 |

270012834 兩端為 (114.18834471, 22.24404063, 6.0051)、(114.18827453, 22.24401547, 5.6586)，平面長 7.7524 米。按[港灣投影](../../../scripts/build_harbour_links.py)的原點、角度與 0.45 倍水平比例定位，在 H3 站附近沿車向約 +24 遊戲米。因既有彎道已拉直及路寬放大，遊戲將兩端置於 H3 車門局部坐標 (24,−1.8)、(24,13.6)，整段 15.4 遊戲米，包含兩側候行位置。可沿海側走至另一車站，或經「深水灣泳灘入口」走入「深水灣泳灘」再折返。

## 道路與照片核對

[Geofabrik 香港 PBF](https://download.geofabrik.de/asia/china/hong-kong.html) 2026-12-25T21:21:35Z，SHA-256 `18d1953d00d87d316c9161b23215e33b310bbb657f1b6fc0f86de5872daf17d9`。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。巴士站節點 4451114820、4451114819。香島道 953759870、步道 953759873、1319552891、沙地路 879073524、停車區 448056839、洗手間 1319552892。附近節點 3304042731 標有交通燈，但橫道 1319552890 的標籤是 uncontrolled。保留此差異，遊戲信號依 3DPN 明列的 270012834。

[運輸署給南區區議會的回覆](https://www.districtcouncils.gov.hk/south/doc/2020_2023/tc/committee_meetings_doc/TTC/23356/TTC_2023_16_TC_Annex_2.pdf#page=1)用於道路南側車位、雙向巴士站及行人路狹窄的背景。[康文署南區泳灘資料](https://www.lcsd.gov.hk/tc/beach/index/beach-location-hk/beach-address-south.html)核對香島道地址及更衣、淋浴設施。下表為 Huesie Yanremz 於 2019 年 1 月拍攝的 Wikimedia Commons 500 像素預覽，原作 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。僅觀察實景，未把照片或圖像紋理收入遊戲。

| 圖頁與觀察 | 預覽 SHA-256 |
| --- | --- |
| [香島道沿路](https://commons.wikimedia.org/wiki/File:HK_南區_Southern_District_深水灣_Deep_Water_Bay_香島道_Road_January_2019_SSG.jpg)的坡石、垂枝、路緣渠蓋、灰色金屬欄和慢駛雙語字 | `7ec6ea8fc5e15056e785b699e25629ff9b7ee0fa5633c6d6be2a678ddf9d6c39` |
| [泳灘朝熨波洲](https://commons.wikimedia.org/wiki/File:HK_南區_Southern_District_深水灣海灘_Deep_Water_Bay_Beach_熨波洲_Middle_Island_香島道_Road_January_2019_SSG_01.jpg)的開闊沙面、浮網及岸線 | `1816e421b1f9e6e9ddd0ae821a2ce498b204fb18f40be13f95751ee4a7f620ce` |
| [泳灘側面](https://commons.wikimedia.org/wiki/File:HK_南區_Southern_District_深水灣海灘_Deep_Water_Bay_Beach_熨波洲_Middle_Island_香島道_Road_January_2019_SSG_02.jpg)的欄杆、綠桶、藍色設施和樹蔭 | `6b42122cc4119909d712e76fe93ba242c805f5e4a63498dd4c1a0d67e341f32f` |

門架、路牌位置、車位數目、沖洗位及藍頂更衣室是依功能設計的場景。日間遊客帶毛巾到沖洗位，下雨時縮短去程、停水，晚上收場。沒有開放設施內部。人流、28 秒信號周期和 16 秒基礎綠窗不是現實時刻表。按兩線實際遊戲行車時間找出過路點，車身抵達前 3.9 秒至離開後 3.1 秒截斷綠窗。起步前檢查整段時間和車身掃掠，中途不要求停在車道上。

## 復驗

在 web 運行 `node --test tests/deepWaterWalk.test.mjs tests/south.test.mjs tests/leisure.test.mjs tests/coach-infill.test.mjs tests/dayRoute.test.mjs`，本輪 38 項通過。專項覆蓋雙向接入、手動步行止於路緣、紅燈及過路途中存讀、兩線各兩輪按 0.1 秒查過路、晴雨沖洗位行人淨空及海洋公園乘 H3 至泳灘後改乘 H4。南區既有測試另以 0.079 秒步長檢查全程巴士，行人路中心每 0.14 米以內取樣。

Chrome 1152×648 獨立構建。14、18 時晴，14、20 時雨，各取 13 幀站台、車窗及步行機位，再看兩向過路每向 9 幀。70 幀未報錯，主角跟蹤標記均通過。初查發現信號箱靠候車路徑太近、原沙地邊緣裸露和兩處樹冠擋路，已退信號柱、延長沙地、按視線剔除近側樹冠。14 時原 H3 站台 85 次繪製增至 132 次，H4 車窗 226 增至 292 次。新版最高為黃昏 H4 車窗 311 次。對照在本地 `.local/mapisland/baseShots`、`.local/mapisland/finalShots`。沿用 H3、H4 的折線及海岸比例，車道尚無一般私家車流，未驗證所有變焦或機位。美術效果待用戶復核。
