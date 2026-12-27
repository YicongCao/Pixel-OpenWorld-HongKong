# 青嶼幹線巴士轉乘站 · A21 與 R8

2026-12-27 香港時間核對，起始提交 `ded3ac7`。WF-BLOCK 2.1 核對站序、兩側設施與分層路徑。WF-HD2D 2.1、WF-BUILDING 1.4、WF-PROPS 1.1 製作縱深、月台、樓梯、升降機及周邊設施。WF-CHAR 2.0 沿用市民圖集。WF-SCENE 2.1、WF-LIGHT 2.0、WF-ITERATE 1.0 檢查可達性、人流、鏡頭剖切及實際模型淨空。此段採用 Three.js 程序模型，略過 Unity、角色重繪、燈光烘焙和實景照片入包。手工佈局獨立於公共交通派生腳本。

## 站序與位置

依據[運輸署路線表](https://static.data.gov.hk/td/routes-fares-xml/ROUTE_BUS.xml)、[A21 派生表](../../../data/blocks/tst-canton-demo/airport-bus.json)、[R8 派生表](../../../data/blocks/tst-canton-demo/resort-bus.json)及 [OSM 6896285](https://www.openstreetmap.org/relation/6896285)。R8 使用途經迪欣湖的 8769/1，核對[城巴接駁指引](https://www.citybus.com.hk/routes/airport-bus/disneyland/index.aspx?intLangID=2&textOnly=true)和[九巴及龍運 R8](https://search.kmb.hk/KMBWebSite/?action=routesearch&route=R8)。舊名收費廣場的照片有歷史價值，[政府公告](https://www.info.gov.hk/gia/general/202012/21/P2020121800402.htm)記錄取消青嶼幹線收費，模型不加收費亭。

|用途|綜合站位投影 (x,z)|遊戲車門邊沿 (x,z)，朝向弧度|個別站柱位置核對|
|---|---|---|---|
|往市區側 TD 10240，A21 1673/2 第三站、R8 8769/1 第三站|−2931.39，5490.21|−2931.009，5489.988，2.06146|[A21 1854B](https://www.openstreetmap.org/node/11414299069) 在 (−2937.75,5479.96)，[R8 N6 / 1854D](https://www.openstreetmap.org/node/4620931812) 在 (−2925.63,5503.62)。|
|往大嶼山側 TD 10239，R8 8769/1 第四站|−2884.80，5484.14|−2885.970，5484.480，−1.382|[R8 A6 / 1853C](https://www.openstreetmap.org/node/4620931810) 在 (−2887.35,5473.13)。|

遊戲以綜合站點接駁。市區側共用原 A21 泊位及一支路線牌，另一側沿 R8 的道路切線定位。實地的個別站柱有明顯間距，不能按遊戲中的合併站柱找車。R8 資料用「青嶼幹線轉車站」，主名牌沿用 A21 的「青嶼幹線巴士轉乘站」。兩側之間只可經地下通道步行，巴士必須按車道另外繞行。

相鄰站牌選用的路線號取自 OSM 節點的 `route_ref`。市區側 11414269066、992815751、4490808898、4644224518，另一側 4644210109、4488954596、11414269047、1012308527、11414269049。各取部分號碼作街景，間距及牌位按可見面調整。這些副牌沒有新增班次，時刻表只繪色塊。

## 立體行人網絡

- 地理底圖取自 [Geofabrik 香港](https://download.geofabrik.de/asia/china/hong-kong.html) 2026-12-25T21:21:35Z，SHA-256 `18d1953d00d87d316c9161b23215e33b310bbb657f1b6fc0f86de5872daf17d9`，© [OpenStreetMap 貢獻者](https://www.openstreetmap.org/copyright)，ODbL。以 WGS84 經緯度投影至 EPSG:2326，再沿用 [A21 預處理](../../../scripts/build_airport_bus.py) 的港灣原點、旋角、0.45 倍平面縮放與 (−5.4,+11.09) 偏移。下表的平面點是換算後未作局部美術調整的座標。
- 既有尖沙咀裁片未涵蓋本站。按[來源清單](../../../data/hong-kong/source-catalog.json) 的 `csdi-pedestrian-geojson` 核對地政總署 [3DPN](https://portal.csdi.gov.hk/csdi-webpage/dataset/landsd_rcd_1637222018065_52265) [全港原包](https://static.csdi.gov.hk/csdi-webpage/download/common/4f1f5cadaaf4a1a7464fb71086f2a7395a0feda3f373003cb2fb4ac38d39032a) SHA-256 `3aea6f3a393475c83386150ce5834eeb714b1d8ac834e8bcabff241741fc70e1`。遍查 `3DPN_P2_GeoJSON/PedestrianRoute.geojson` 的 465,892 條記錄，用 OGC CRS84 中心 (114.04145430,22.33844965)、經度 ±0.007、緯度 ±0.008 作線段集合包圍盒相交檢索。只命中 290042451，類型 1，最近頂點 (−2949.8,5631.27) 距中心約 130 個遊戲單位，未取得本站通道或高程。此結果只說明該版本的覆蓋限制。
- 按 OSM 逐一查接點及上下層，並參考 [R8 換乘指引](https://i-busnet.com/busroute/rr8.html)。下表 w 表示 way，n 表示 node。地面與地下在平面上重疊的地方沒有自動接邊。

|地點|地理依據|
|---|---|
|主通道|[w447055339](https://www.openstreetmap.org/way/447055339) 標有 `tunnel=yes`、`layer=-1`、`lit=yes`。由市區側 (−2919.43,5514.94) 經 (−2918.43,5516.30)、(−2878.14,5507.28) 到 (−2878.40,5505.74)。|
|市區側|有蓋步道 w888578625、w1232948505 接樓梯 w1232948506、w1232948500，由 (−2922.79,5509.57) 向下。地下支線 w955199749 到[升降機 n8840886878](https://www.openstreetmap.org/node/8840886878) (−2916.21,5520.75)。地面支線 w955199748、w1232948498 標為露天。|
|大嶼山側|有蓋步道 w955199750、w1232948507 接樓梯 w1232948503、w1232948504，樓梯向上到 (−2879.33,5500.78)。地下支線 w955199751 到[升降機 n8840886882](https://www.openstreetmap.org/node/8840886882) (−2875.70,5510.55)。地面支線 w1232948501、w1232948502 標為露天。|
|站務及坡地|w1230790022、w1230790023 站棚，w447055337 行政大樓及 w447055338 附近樓體，w1421990654 城巴停車場，w715817002、w715817003、w889177456、w889172974 分級人工削坡。|
|洗手間|n8840941476、n8840886883 及[離島區議會歷史文件](https://www.districtcouncils.gov.hk/island/doc/2016_2019/en/committee_meetings_doc/TAFEHC/10305/TAFEHC_2016_53_wr2_TC.pdf#page=1) 支持設施類型。兩節點標記 `wheelchair=no`。只畫外觀，未核實現時具體設備、服務狀態及開放時間。|

## 實景觀察

[Wikimedia Commons 圖集](https://commons.wikimedia.org/wiki/Category:Lantau_Link_Bus-bus_Interchange)只作觀察比對，以下記錄所閱 500 像素預覽的 SHA-256 首 16 位。圖像與品牌各有其權利歸屬，沒有把照片、標誌原件或舊票價入包。

|照片|預覽雜湊前綴|可觀察特徵與採用限制|
|---|---|---|
|[2025-03-08 轉乘站](https://commons.wikimedia.org/wiki/File:Lantau_Link_Bus-Bus_Interchange_08-03-2025.jpg)|`fc6ab5d99671f467`|灰磚圓柱、青藍色玻璃屏、彩帶、白色長櫈及黃色線路牌。|
|[2023-02-04 站柱](https://commons.wikimedia.org/wiki/File:Lantau_Link_Bus-Bus_Interchange_bus_stop_04-02-2023%281%29.jpg)、[候車線](https://commons.wikimedia.org/wiki/File:Lantau_Link_Bus-Bus_Interchange_bus_stop_04-02-2023%282%29.jpg)|`d2cfc52c1e20e373`、`8ecf8d25d40229f4`|紅磚路面、酒紅色機場快線牌、黃色欄杆、路旁小型設施。|
|[2023-07-24 月台](https://commons.wikimedia.org/wiki/File:Lantau_Link_Bus-Bus_Interchange_bus_stop_24-07-2023.jpg)|`a71e53f5e0dad923`|湖綠色棚楣、淺銀底板、長燈槽及後方削坡。|
|[2023-03-16 樓梯](https://commons.wikimedia.org/wiki/File:Lantau_Link_Toll_Plaza_bus_stop_16-03-2023%281%29.jpg)、[候車處](https://commons.wikimedia.org/wiki/File:Lantau_Link_Toll_Plaza_bus_stop_16-03-2023%283%29.jpg)|`c5f9c27ff72d9a85`、`868d643533ad2a39`|樓梯側牆、反光黃色標記、淺色櫈面、黃橙色櫈腳與綠色垃圾桶。|
|[2014-12-24 往樂園](https://commons.wikimedia.org/wiki/File:R8_bus_stop_in_Lantau_Link_Toll_Plaza_%28to_Disneyland%29_24-12-2014.jpg)、[2014-06-22 往市區](https://commons.wikimedia.org/wiki/File:R8_bus_stop_in_Lantau_Link_Toll_Plaza_%28to_urban_area%29_22-06-2014.jpg)|`40abecc8b8e529dd`、`2840161f340b466f`|聯營 R8 歷史站牌的綠底、淺色分格、方向字樣。舊收費廣場名、站碼與收費資料均不照搬，現時牌面待近照核對。|
|[2025-03-08 R8](https://commons.wikimedia.org/wiki/File:6513_CTB_R8_08-03-2025.jpg)、[同日 A21](https://commons.wikimedia.org/wiki/File:6533_CTB_A21_08-03-2025%282%29.jpg)|`461f866952c9ca49`、`afe5cc1394408160`|車體相對站棚尺度、色塊與停靠方向。實際可乘車型另見[車輛資料](resort-coach.md)。|

## 遊戲調整

- [平面及層級](../../../web/src/lantauBBILayout.ts) 採用 9 組平面路徑，兩對樓梯邊及兩對升降機邊。地面標高 0.22，隧道 −4.20，兩處梯段各長 7.55、24 級。升降機中心分別為 (−2924.15,5525.38) 和 (−2874.25,5513.23)，每部機上下端的平面點一致。為了讓樓梯避開既有月台和巴士車門，主通道兩端調至 (−2926.14,5521.66)、(−2875.05,5509.08)，長約 52.62。這些長度和高度均屬遊戲單位，不作 HKPD、建築尺寸或現場無障礙指引。
- [月台](../../../web/src/lantauBBIPlatform.ts) 按兩條車道生成路緣，在 R8 進站端收窄鋪地，保留前後門通路。屋簷、升降機支線的有蓋範圍、排水口、觸覺指引及站名板經美術調整。[坡地及附屬建築](../../../web/src/lantauBBIYard.ts) 以 OSM 標示作位置參考。行政大樓名稱沿用該圖的歷史名稱，立面、牌匾、洗手間外形、四輛停泊巴士、照明與泊位數皆為場景設計。
- [行人隧道及升降機](../../../web/src/lantauBBISubway.ts) 保留兩端獨立機井、樓梯及中間通道。未取得完整的隧道內貌近照，波紋馬賽克、雙語方向牌、搪瓷色帶、門架與機廂均為設計。當角色降到 0.12 以下，[鏡頭剖切](../../../web/src/lantauBBIKit.ts) 改用地下組，保留共同梯級、扶手和移動機廂。近側分件按視角移除，選取樓層以角色標高為準。
- [活動](../../../web/src/lantauBBILife.ts) 包括兩側最多 16 名坐候或站候旅客，以及 10 名分批往返的人物。兩方向靠不同側通行，沿樓梯減速提箱，到平路後拖行，落客區外停步。夜深時減少往返組數，下雨時減少露天候車者。人數、速度、時段及行李款式都屬遊戲安排。這些旅客不佔用巴士服務的實際登車隊列。

## 可重複驗證

於 `web/` 執行 `node --test tests/lantauBBI.test.mjs tests/airportRoad.test.mjs tests/resortRoad.test.mjs tests/resortService.test.mjs`。本次 13 項通過，其中[本站回歸](../../../web/tests/lantauBBI.test.mjs)四項涵蓋以下內容。

1. 分層進行角色身體盒及落腳面檢查。平面和樓梯每 0.076 單位採樣，大嶼山側另外遍查前後門 u −11 至 6、v −3.62 至 −0.53 的人行範圍。車道中央的通道只可在地下行走。
2. 每 0.18 單位沿 A21 的 s=6701–6900、R8 的 s=6921–7002 掃掠車身。以 12.05 × 2.524 的車體、4.695 的檢查頂高查站亭、護欄、實際車道路面及每個月台 80 幀可見旅客和行李。全線車鏡與聯程讀檔另由 R8 測試覆蓋。
3. 兩部升降機各取三個中間高度檢查機廂跟隨。沿平路、地下通道、梯段和升降路徑每 0.114 單位，在 0° 與左右 20° 用實際可見幾何向白帽角色投射鏡頭射線。地下使用距離 20、抬高 0.98，地面使用距離 30、抬高 2.65。
4. 以 0.153 秒步長走查 120 秒雙向人流，檢查活動中的人物間距大於 0.4、落腳面、角色身體與牆柱淨空、日夜人數差和雙向通行。附屬物切換及動態行李另作畫面抽查。

獨立 Chrome 以 1024 × 576、實際角色、站牌、橋面和月台檢查兩側候車點、兩個樓梯口、兩座升降機和地下 3、26、48 單位處。比較兩個方向及雨夜斜角，另抽查 A21、R8 車道上的車窗和跟拍。修正站牌被柱上燈具遮字、旅客擦柱、月台盡頭露底、升降機缺側板，以及地下斜角時近側門扇遮擋白帽的問題。預覽用同一輛雙層車作兩條車道的視角替身，不包含全線地形和完整調色。A21 車外跟拍經過中央分隔帶時會短暫有燈柱掠過車身。美術效果仍待使用者確認。
