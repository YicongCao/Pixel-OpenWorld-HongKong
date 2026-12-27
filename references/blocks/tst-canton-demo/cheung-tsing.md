# 長青隧道 · 青衣東西兩個洞口

2026-12-27（香港）核對。執行 WF-BLOCK 2.1 位置與取證、WF-PROPS 1.1、WF-BUILDING 1.4 可見面和 WF-SCENE 1.8 遮擋與車道驗證。起始提交、A21 全線聯調見主批次。只做車窗及跟拍可見部分，未建樓宇室內、可操作機電系統或步行支線。

## 地圖與實景

- [路政署機場通道](https://www.hyd.gov.hk/en/road_and_railway/road_network/airport.html) 核對青嶼幹線、長青公路、長青隧道到青葵公路的先後。[香港行車隧道資料表](https://www.hyd.gov.hk/en/information_corner/hyd_factsheets/doc/e_Road_Tunnels_of_HK.pdf#page=1)（SHA-256 前 16 位 `81da71e487cb93bd`）記載 1997 年 5 月通車，約 1.6 公里。[承建商工程回顧，第 37 頁](https://dragageshk.com/wp-content/uploads/2015/02/Dragages-Hong-Kong-50th-Anniversary.pdf#page=37) 核對雙管各三線及襯砌外觀。
- [房委會文件](https://www.housingauthority.gov.hk/tc/common/pdf/about-us/housing-authority/ha-paper-library/SHC8-23TC.pdf#page=5) 核對長青邨青荷樓、青蘭樓。[房委會年報](https://www.housingauthority.gov.hk/mini-site/haar1617/common/pdf/HKHA_Annual_Report_2016-2017.pdf#page=23) 核對青俊苑俊豪閣。
- © OpenStreetMap 貢獻者，ODbL。[香港 Geofabrik](https://download.geofabrik.de/asia/china/hong-kong.html) 原檔雜湊見 [青嶼幹線](lantau-link.md)，同投影。東行 way [24561555](https://www.openstreetmap.org/way/24561555)、西行 [23358342](https://www.openstreetmap.org/way/23358342)，青葵公路銜接 151705919。遊戲中心線沿 [airport-bus.json](../../../data/blocks/tst-canton-demo/airport-bus.json) 的 10791708 行車路徑，`flyoverAt(s)` 的 s 約 9714–10445，單位為縮放後遊戲米。
- 取山脊節點 7331874850、10910886730；青荷樓 1199676563 及其平台 1199676562，青蘭樓 1199676564、俊豪閣 557856025、青葵樓 249095484、青桃樓 249095494 的投影中心、旋向、外接尺度和層數作立面節奏參照。東口右側兩條葵青路高架取 636372547、205759237、636372539、680489720、903071122、157812208、636372550、1360877979、1360877980 作方向依據，在 `flyoverCityPort.ts` 北端延伸到承台。匯合和分岔的路網未建，未把投影交點互連。

下列 Wikimedia Commons 實景只供對照。雜湊為 500 px 預覽檔的 SHA-256 前 16 位，未將照片入包。歷史照片中的燈具、樓體和標牌可能已有改動。

|照片|雜湊|選用細節|
|---|---|---|
|[2007 西口](https://commons.wikimedia.org/wiki/File:長青隧道_Cheung_Tsing_Tunnel_2007-04-03_15h11m_DSC03399_new.jpg)|`57e218eac31678ac`|雙圓拱、混凝土眉、中央雙語題字、植被和裸坡|
|[東口遠景](https://commons.wikimedia.org/wiki/File:Cheung_Tsing_Tunnel.JPG)|`342b8f2ee017fa8f`|不准換綫龍門架、擋土牆和山坡住宅|
|[東口近景](https://commons.wikimedia.org/wiki/File:Cheung_Tsing_Tunnel.jpg)|`ec02289a4a43aea6`|折角洞門、通風百葉、白灰護邊|
|[2019 東口](https://commons.wikimedia.org/wiki/File:HK_城巴_CityBus_962B_view_青葵公路_Tsing_Kwai_Highway_長青隧道_Cheung_Tsing_Tunnel_Cheung_Ching_Estate_November_2019_SS2_03.jpg)|`78fe23000ceb81a2`|懸掛式綠箭嘴、橙色數字 80 和暗色頂板|
|[2018 洞內](https://commons.wikimedia.org/wiki/File:Cheung_Tsing_Tunnel_interior1_201811.jpg)|`a173d4627c1c3f23`|淺色分板、壁龕、兩道連續燈帶、雙實線|
|[2019 巴士視角](https://commons.wikimedia.org/wiki/File:HK_城巴_CityBus_962B_view_青葵公路_Tsing_Kwai_Highway_長青隧道_Cheung_Tsing_Tunnel_interior_November_2019_SS2.jpg)|`76f71c6052ae55f4`|洞內暖色分節增光、下層檢修邊帶|
|[2023 青荷樓施工](https://commons.wikimedia.org/wiki/File:2023年5月-長青邨青荷樓.jpg)|`c80301897aecb24b`|垂直窗列、樓層凹凸和服務井|
|[2023 青蘭樓施工](https://commons.wikimedia.org/wiki/File:2023年5月-長青邨青蘭樓.jpg)|`47ecf67301064ff2`|外牆退進，側面較實|
|[2020 青葵樓和青桃樓](https://commons.wikimedia.org/wiki/File:Cheung_Ching_Estate_Ching_Kwai_House_and_Ching_Tao_House_part_3_in_November_2020.jpg)|`c80f040eba8ad8b8`|低長條形、樓端色塊和窗帶|
|[2020 青俊苑及周邊](https://commons.wikimedia.org/wiki/File:Cheung_Ching_Estate_Ching_Yung_House_&_Ching_Chun_Court_in_November_2020.jpg)|`2066ee59f823ca4e`|新舊樓群高度反差、護牆和道路曲線|

## 遊戲取捨與驗證

`cheungTsing.ts` 共用 `flyoverDeck` 的路面、中央矮墩、雙白線與入口護欄，按曲線分八段放置壁板、兩排燈帶、檢修門及車線信號。洞口形狀分開建，為保留車道寬和行車連續性，壓縮實景兩洞間的管理區。入口及出口的燈具間距、標牌時態、車道指示、壁龕和監控設備位置為遊戲編排，並非道路導引資料。`cheungTsingHills.ts` 將山脊覆土和兩側地形分組，`lantauLinkTerrain.ts` 同步延伸橋後地形切口。洞底 y=7、山坡與樓層高度、葵青路上下層承台均為演出尺寸，未套用 HKPD。

Chrome 獨立組裝 A21 車體、實際路面、橋梁、隧道和九龍入口，檢查兩個洞口、彎道及跟拍。跟拍鏡頭一度被山坡遮擋，改為按相機位置隱藏近側地形和洞頂。於 `web` 執行 `node --test tests/lantauLink.test.mjs`，逐米驗證兩洞各 10.32 m 寬、5.50 m 高的主行車範圍及兩端交接；七處各四個軌道鏡頭方向驗證車身視線，同時驗證返回乘客視角時洞頂恢復。整街美術驗收仍待使用者確認。
