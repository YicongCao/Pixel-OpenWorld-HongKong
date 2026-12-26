# 灣仔街市、太原街與利東街

2026-12-27 核對。這份索引把地理、實景和遊戲安排分開。所有照片、圖則及商標均歸各權利人。本批只連結實景，場景的幾何與材質由程式製作。

## 地理與樓層

- [香港地政總署三維行人道路網](https://portal.csdi.gov.hk/csdi-webpage/dataset/landsd_rcd_1637222018065_52265) 的 [FGDB](https://static.csdi.gov.hk/csdi-webpage/download/d0317d97c6755968809308308a768bcb/fgdb) 與存檔來源校驗相同，SHA-256 為 `1961f2466a896ff43cee413dc6f5775d6493d9d405af52a5d3d792326ab382b4`。從 3DPN_P2.gdb 的 PedestrianRoute 讀香港 1980 方格網 E 835713.55–836107.54、N 814919.58–815423.67 範圍共 1293 段，另以 AccessTimeID 關聯 AccessTime、AccessTimeDetails。Z 是 HKPD 高程，以米為單位。
- [Geofabrik 香港](https://download.geofabrik.de/asia/china/hong-kong.html) 2026-12-25T21:21:35Z，PBF SHA-256 為 `18d1953d00d87d316c9161b23215e33b310bbb657f1b6fc0f86de5872daf17d9`。節點與道路編號屬 [© OpenStreetMap 貢獻者，ODbL](https://www.openstreetmap.org/copyright)。下列 w 代表 way，n 代表 node。經緯度先以 lon、lat 順序從 EPSG:4326 轉 EPSG:2326。
- 兩份來源均先按 [海港座標原點和傾角](../../../data/blocks/tst-canton-demo/harbour-links.json) 算平面位置。用 dE、dN 表示與原點米差，a 為 cantDegrees 轉弧度。遊戲 X = 0.45 × (dE sin a − dN cos a) + 0.20，Z = −0.45 × (dE cos a + dN sin a) + 11.09。Y 是設計層，與原始 HKPD、OSM level 分開。以下兩位小數只供重算，精度受原資料與壓縮限制。

| 地段 | 原始記錄與投影核對 | 連通限制 |
| --- | --- | --- |
| 太原街 | w88008306 從莊士敦道至 (1185.74, −14.72)，w1207503245 經交加街至 (1209.08, −13.10)，w1309908190 為東側行人路。280000934、280001114、280001409 同側連貫 | [運輸署](https://www.td.gov.hk/tc/transport_in_hong_kong/pedestrians/pedestrianisation/wan_chai/index.html) 列明莊士敦道至交加街及交加街至麥加力歌街每日 10–18 行人專用。時段以外仍沿街行走，不能用該時段推斷店舖營業 |
| 交加街 | w148784041、w88377386 向西接春園街，向東經石水渠街 (1186.82, −33.81) 至灣仔道。280000684、280002414、280000693、280002425 等過路處 | 路口只作步行連接，沒有在這裏新增交通燈 |
| 新街市北口 | w1207612521、w1207612522、w1207612527、w1207612528 在交加街南側約 (1189.83, −34.89) 上十二級樓梯，轉入 G 層街市 | 抵達市場地面層，沒有接上尚翹峰住宅或上層設施 |
| 街市 G 層 | 280005137 的 G/F 有蓋通道從 (1199.18, −34.91, HKPD 6.27) 經 (1201.48, −33.23)、(1224.28, −32.36)、(1233.09, −27.35) 至 (1238.60, −27.00, HKPD 7.77)。280014848 接灣仔道，280014847 接皇后大道東 | AccessTime 290000394 每日 06–20。280014838、280014839 為通往上一層的扶梯，沒有接到街市內橫通道 |
| 外圍行人路 | w1308962550、280002245、280002276、280002820 沿灣仔道西側，w1084607023、280014846、280002710 沿皇后大道東北側 | 交加街至藍屋可全程在街市外行走 |
| 皇后大道東 | H051 附近 w1084607025、280002070 → 280002071 安全島 → 280001350，(1244.64, −39.17) 至 (1250.81, −38.12) | 信號過路和安全島一併保留。只在這條確認的橫道連通南北 |
| 石水渠街 | w1309908194、w1454826022、w1454826021 沿行人路經景星街，(1269.19, −37.96) 至 (1275.58, −34.37)，面對 w405793051 | 不穿越藍屋樓宇或私人物業 |
| 利東街地面 | w426652688、w148784061、280001538、280002270、280002321 經 (1159.32, 16.30)、(1180.01, 30.76) 至皇后大道東。280002406、280001724、280000644、280002664、290043775、280001307、280001502、280002027、280002424 連接太原街 | 沿皇后大道東北側經春園街、麥加力歌街及太原街口，不過到對面郵政局 |
| 灣仔站 D | n5447058900 投影 (1137.79, 16.84)，w862434789 經 (1158.68, 17.90) 轉入地庫，w862434787、w450709423、w862434791、w862434785、w862434797 通往利東街中段 | 不能把入站點直接放在莊士敦道。280014272、280005147、280014278 一帶到達廈門街，與本批利東街中段出口分開 |

[港鐵啟用公告](https://www.mtr.com.hk/archive/corporate/en/press_release/PR-17-117-C.pdf)、[2026-04 車站佈局](https://www.mtr.com.hk/archive/ch/services/layouts/wac.pdf)、[街道圖](https://www.mtr.com.hk/archive/ch/services/maps/wac.pdf) 確認 D 於 2017-12-22 啟用，通往利東街商場地庫。[香港讀經會 2024 圖解路線，第 1–3 頁](https://hksu.org.hk/home/wp-content/uploads/2024/06/2024_route_to_wcc.pdf) 可核對兩次上行、地庫紋路地磚、金屬凸條、玻璃扶手、花飾拱門、紅地氈與地面落腳。利東街轉角的店舖須以較新的目錄再核實。


## 街角與門面資料

### 太原街、交加街

- [旅發局玩具街](https://www.discoverhongkong.com/tc/place-to-go/travel.guide-tai-yuen-street.html) 記錄玩具和節令貨物。[鴻興玩具](https://hunghingtoys.com/pages/about-us) 列 19 號 C 舖。w608682036 為 17–19 號滙源閣，n14304200401 約 (1172.49, −12.83)。[側面燈箱](https://www.hongkonguide.com/single-post/toy-street-in-wan-chai) 為白底深紅繁體字，下行 HUNG HING TOYS，工字鐵架從樓身伸出。[櫥窗照片](https://shin.tw/hk-hung-hing-toys/) 有多層車模盒、展示櫃與價貼。模型用原創小車、堆疊機械人、帆船等替換具體玩具。
- [大生分店目錄](https://www.daisanggrp.com/location/) 列太原街 **8 號**，對應 w612227636 海源中心。n12602260757 所標的 **15 號** 與目錄不符，不按該點陳列。[同品牌其他分店照片](https://www.openrice.com/en/hongkong/r-ds-groceries-tsuen-wan-r981509/price) 只用作酒紅底、紅圈、白色大生書法字及 DS GROCERIES 字樣參照。現址精確裝嵌位置未能確認。
- [2018 雨傘攤](https://commons.wikimedia.org/wiki/File:HK_Wan_Chai_Tai_Yuen_Street_market_night_Dec_2018_SSG_02.jpg)、[2022 帽攤](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_太原街_Tai_Yuen_Street_shop_hats_September_2022_Px3.jpg)、[交加街樓身與攤檔](https://commons.wikimedia.org/wiki/File:HK_WC_Wan_Chai_Road_Market_evening_Cross_Street_March_2022_Px3_06.jpg)、[2025 T 字街牌](https://commons.wikimedia.org/wiki/File:T-shaped_street_signs_at_Cross_Street,_Wan_Chai_in_February_2025.jpg)。折傘成排吊掛、草帽疊放、窗台冷氣、混色帳篷和反向排列的舊街牌有實景依據，沒有沿用舊攤名。

### 新舊街市與石水渠街

- [食環署現行目錄](https://www.fehd.gov.hk/english/map/market/market_pt.html?mapID=626&type=market) 記載新址皇后大道東 258 號 G/F、06–20、魚、肉、蔬果等類別。[開幕公告](https://www.fehd.gov.hk/english/news/details/31-08-2008-1256.html) 記錄 2008-09-01 啟用。w201405840 是市場範圍，w202169000 和 w202175127 為尚翹峰第三、二座。[北口街景](https://commons.wikimedia.org/wiki/File:HK_WC_Wan_Chai_Road_Market_evening_Cross_Street_March_2022_Px3_01.jpg)、[北口招牌](https://commons.wikimedia.org/wiki/File:HK_WC_Wan_Chai_Road_Market_evening_Cross_Street_March_2022_Px3_02.jpg) 可見淺褐橫飾帶、灰色門套、玻璃雨篷、中英並排黑字、拉閘與入口樓梯。[菜檔價牌](https://commons.wikimedia.org/wiki/File:HK_WC_Wan_Chai_Road_Market_evening_Cross_Street_vegetable_shop_March_2022_Px3_08.jpg)、[藍底魚缸](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_outdoor_market_May_2020_SS2_03.jpg) 參照鄰近街市的陳列方法，沒有把街外相片當作室內舖位表。
- 灣仔道 1 號、w201407070 是另一個轉角。[古蹟辦文集](https://www.amo.gov.hk/filemanager/amo/common/form/2022_AMO_Summit-CN.pdf#page=38) 說明舊市場的摩登流線型風格。[2014 活化後立面](https://commons.wikimedia.org/wiki/File:Old_Wanchai_Market_2014.JPG) 可見弧形玻璃窗、三重挑檐、圓柱與樓頂綠化。只保留外觀。
- [藍屋建築群](https://vivabluehouse.hk/tc/menu/11/architect)、[香港故事館](https://www.vivabluehouse.hk/tc/menu/27/story)、[保育資料冊](https://www.heritage.gov.hk/filemanager/heritage/tc/content_101/ResourceKit_BlueHouseCluster.pdf#page=41)、[2025 正面](https://commons.wikimedia.org/wiki/File:Blue_House_in_February_2025.jpg) 及[轉角](https://commons.wikimedia.org/wiki/File:Stone_Nullah_Lane_in_June_2025.jpg)。石水渠街 72、72A、74 和 74A，共四開間四層，三個藍色單元與一個淺灰單元，上層挑台、細欄、吊掛衣物、景星街側窗。香港故事館在 72A。到達點留在公眾行人路。
- [皇后大道東 221 號舊郵政局](https://www.amo.gov.hk/tc/historic-buildings/monuments/hong-kong-island/monuments_40/index.html) 現為[識「碳」館](https://www.knowcarbonhouse.hk/tc/)。[旅發局舊照](https://www.discoverhongkong.com/content/dam/dhk/intl/plan/guided-tour/explore-hong-kong-tour/what-do-ghosts-eat-wan-chai-ghosts-food-tour/DB290927_640x480.jpg) 只參照石基、白牆、綠窗、弧形山花與外置梯，不沿用舊營運名稱。

### 利東街

- [利東街餐飲目錄](https://www.leetungavenue.com.hk/en/dining_and_delicacies/)、[2026-01 PASSIONE](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_利東街_Lee_Tung_Avenue_shop_Passione_Restaurant_January_2026_N13P_01.jpg) 和 n5477124021 對照 G11–12、F12A，木紋橫眉配金色襯線字、淺色窗格、外擺桌。早前照片的其他租戶未直接視為在營。
- [利東街目錄](https://www.leetungavenue.com.hk/tc/shops/)、[Logitech](https://www.logitechclub.com/pages/store-locator) 與 [2026-03 街景](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_利東街_Lee_Tung_Avenue_yellow_n_red_lanterns_n_Benefit_Cosmetics_Store_night_March_2026_N13P_01.jpg) 互證 G34A 和相鄰店招。另見 [2024-01 日間建築](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_利東街_Lee_Tung_Avenue_January_2024_R12S_02.jpg) 和 [2026-03 燈籠](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_利東街_Lee_Tung_Avenue_yellow_n_red_lanterns_night_March_2026_N13P_03.jpg)。節令佈置屬時間切片，並非全年實況。

- [蛋撻王 2025-08 門楣](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_利東街_Lee_Tung_Avenue_shop_King_Bakery_August_2025_N13P_01.jpg) 配合餐飲目錄的 G13。深色底、黃冠、黃白中英文各自繪製。旁側 The Baker and The Bottleman 為 G14–15、F15A，參照上述 2024-01 街景的白字兩行排法。Logitech G34A 及 benefit G34B 按街景鄰接關係佈局，沒有量得各店轉角距離。
- [屈臣氏集團百佳門店表](https://dms.pnshk.aswatson.net/images/VIPRewardsClub6/Store%20List_wine.pdf#page=5) 列利東街 B1 層 GOURMET，B15–21、B23–29。位於兩組扶梯間的超市入口以香港讀經會路線照為依據。貨架、果菜和吊飾屬場景設計。商場地面入口採用細柱、燈箱與花槽，沒有假定實際可供出入的閘門或開放時間。

### 公共門樓和鄰樓

- 住宅樓名沿用 OSM。同一街側由北向南，西側瑞安閣 w608682033、寰海軒 w608682035、滙源閣 w608682036、富榮閣 w608682028，東側海源中心 w612227636、雅慧苑 w743072604、兆威閣 w612227637。名稱牌用樓名，不代表樓下租戶。未核實商舖保留窗內日用品、捲閘或斜篷，不另作店招。
- 藍屋景星街一側的[醫館入口 2025-02](https://commons.wikimedia.org/wiki/File:A_clinic_run_by_a_kung_fu_master_林鎮顯_-_Blue_House_in_February_2025_%28cropped%29.jpg) 可見瓦檐、華陀醫院舊字、林鎮顯醫館與健身院竪牌、T 字街牌。這是歷史外觀線索，沒有推斷目前診症服務。
- 皇后大道東 183 號合和中心 w1381061198 參照[門前合和字牌](https://commons.wikimedia.org/wiki/File:HK_Wan_Chai_合和中心_Hopewell_Centre_main_entrance_sign_Queen%27s_Road_East_183.jpg)，213 號胡忠大廈 w184798490 參照[2021-03 玻璃櫥窗](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_皇后大道東_213_Queen%27s_Road_East_胡忠大廈_Wu_Chung_House_shop_March_2021_SS2_02.jpg)。兩者外牆、字牌尺寸和樓高經過遊戲壓縮。
- 舊郵政局東面的[瑞祥大廈 2021-03](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_皇后大道東_223_Queen%27s_Road_East_Shui_Cheung_Building_red_Wu_Chung_House_March_2021_SS2.jpg) 位於 223–229A 號，對應 w493749630。紅色牆面、連排鋼窗與挑架冷氣可以從馬路對面看見。
- [英迪格酒店介紹](https://www.ihg.com/hotelindigo/hotels/cn/zh/hong-kong/hkgin/hoteldetail)、[2013-11 太原街落客門廊](https://commons.wikimedia.org/wiki/File:HK_Wan_Chai_灣仔_246_Queen%27s_Road_East_Indigo_Hotel_entrance_pick-up_zone_Tai_Yuen_Street_Nov-2013.JPG) 和 [2014-08 酒店名牌](https://commons.wikimedia.org/wiki/File:HK_Wan_Chai_太原街_Tai_Yuen_Street_INDIGO_Hotel_logo_Aug-2014_Isuzu_Dennis_larry.jpg) 對照 w201413475 的 246 號位置。保留黃銅斜線、落客燈槽與石柱標識。[大新金融中心 248 號命名公告](https://www.dahsing.com/pdf/marcom/pressrelease20210308c.pdf#page=3) 對照 w200283000，以樓名提示方位，沒有複製銀行商標。

## 遊戲安排

- [路網](../../../web/src/wanMarketLayout.ts) 設 15 條步行折線、5 對跨層邊及 1 個交通燈路口。兩個與莊士敦道共用的街口位於 (1145, −16.96) 和 (1145, 15.32)。街面 Y 0.22，新市場 G 層 Y 1.96，D 口 Y −5.6，商場地庫 Y −3.57。D 口的兩次轉向及扶梯方向保留，寬度與長度為遊戲設計。沒有由圖上相交位置增設電梯、直通扶梯或無障礙路線。
- H051 合併為一條穿越安全島的步行邊。40 秒遊戲循環中第 7–21 秒為行人綠燈，採 3.45 單位／秒的遊戲行速。車流在行人放行前減速，兩列車頭停在島外，綠燈後再緩起。車輛種類、信號時長和行人時刻並不代表真實運作。
- 24 個室外攤及 14 個市場貨檯分別擺放。室外生鮮、服裝、玩具分別約在 06:18、06:57、08:26 開檔，18:08、18:05、19:46 左右收檔。各檔按日期錯開最多約 4 分鐘，每次搭建或收妥需 93 個遊戲運行秒。遊戲每 900 秒推進一小時。市場買賣採食環署所列的 06–20，夜間清檯，走廊仍供角色通過。時刻差、價錢、攤位編號和收檔後通行均為遊戲設定，不作實地指引。
- [攤檔](../../../web/src/wanMarketStalls.ts) 的貨櫃、上架、遮篷與檯面各自分件。[街道生活](../../../web/src/wanMarketLife.ts) 依同一時鐘編排檔主搭棚和搬箱、顧客取袋、送菜、親子看玩具、外座用餐、穿行商場、藍屋攝影及等燈過街。週末多一批訪客，雨天收起外座客、部分途人持傘。沿用四行角色圖集，動作以轉身、行走、俯身、坐姿裁切與手持物配合。沒有新增可交易系統，沒有生成現實人物或有版權玩具角色。
- [建模入口](../../../web/src/wanMarket.ts) 只依賴本地程式與既有圖集。招牌和商標均以獨立材質設計，未能由影像核實的室內、門楣位置、關門狀態及節日燈飾時段屬美術安排。所有商標、字樣與參考圖像權利仍屬其持有人。


## 本段製作與驗證

- 工作流採 WF-BLOCK 2.1，接續 WF-HD2D 2.1 瀏覽器分支、WF-BUILDING 1.4、WF-PROPS 1.1、WF-CHAR 2.0 的圖集複用、WF-LIGHT 2.0、WF-SCENE 2.0 和 WF-ITERATE 1.0。地理核查開始時版本為 `7825b5a`，本段回歸時基線已到 `d3e69e0`。本批用 Three.js 模組與即時影子，燈光在濕地磚上以半透明色塊和光紋近似，跳過 Unity 烘焙、商標原件匯入及新角色出圖。
- 在 `web` 目錄執行 `node --test tests/wanMarket.test.mjs tests/wanChai.test.mjs`，2026-12-27 兩段合計 14 項通過。[本段測試](../../../web/tests/wanMarket.test.mjs) 掃描 3,355 個行走位置，驗證承托、淨空、樓層、鏡頭轉向，雙向試走 H051 和 D 口至藍屋的循環。角色、車流分別執行時序測試，不計入靜態幾何物件。
- 額外沿 21 條折線按 0.91 單位取樣，以鏡距 22、30、38 及水平偏轉 0°、±20° 全組合發射射線，9 組均未見固定幾何物件截斷主角中心。Chrome 1152×648 瀏覽器以正式建置、讀檔和預設後處理檢視 21 處，另在主要 11 處比較日間及收市後畫面。D 口地面、交加街店招、街市室內天花及藍屋檐下列入檢視。角色在攤架前會按鏡頭方向避讓或隱藏。商標細字在最遠鏡距及景深邊緣仍有損失，沒有授予全街區美術驗收。
