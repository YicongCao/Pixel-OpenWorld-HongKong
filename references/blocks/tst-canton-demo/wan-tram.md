# 灣仔莊士敦道 · 雙層電車與候車島

2026-12-27（香港）核查。按 WF-PROPS 1.1、WF-SCENE 1.8 做車、站、架空線及人物的獨立小樣。批次起始提交與整街組裝見同批執行記錄。未更換舊 Unity 資產，未採用廣告商標或照片貼圖。這段只讓行人觀察，未接入玩家乘車或真實發車查詢。

## 依據

- [香港電車東行圖](https://hktramways.com/images/googleMap/HK-tram-route-map-EB.pdf#page=1)、[西行圖](https://hktramways.com/images/googleMap/HK-tram-route-map-WB.pdf#page=1) 確認方向和編號。[營運路線與付費](https://www.hktramways.com/en/schedules-fares) 核對上環西港城與筲箕灣之間的服務。[香港旅發局乘車指引](https://www.discoverhongkong.com/eng/plan/traveller-info/getting-around.html) 及[電車歷史](https://www.hktramways.com/en/our-story) 支持後門上車、前門繳費下車、入口轉閘與司機旁錢箱。
- [運輸署 2026 年報表](https://www.td.gov.hk/mini_site/atd/2026/tc/section5-12.html) 的軌距為 1,067 mm。[香港電車車隊資料](https://www.hktramways.com/media/files/press-releases/20210730_GWR_EN.pdf#page=1) 及下表照片對照雙層車輪廓與受電桿。[HKRail 第七代電車](https://hkrail.net/hk/RollingStockTram/TRAM_7G/) 為非官方尺寸參照，長寬高 8.890 × 1.981 × 4.877 m，遊戲車號 173、60 取自照片，配色、沿海鳥群與花卉圖案為原創，未斷言這兩車曾用該塗裝或當日行走此班次。
- © [OpenStreetMap 貢獻者](https://www.openstreetmap.org/copyright)，[Geofabrik 香港](https://download.geofabrik.de/asia/china/hong-kong.html)，ODbL。本地 PBF SHA-256 `18d1953d00d87d316c9161b23215e33b310bbb657f1b6fc0f86de5872daf17d9`。從 `.local/wanchai/geo.json`（`c488fd9658b2a363`）按 `facts.py` 修正 X +0.20、Z +11.09，核對 `tram.txt`（`a5a129d40cc866d1`）、`stops.txt`（`755f615dd730304d`）。後三個雜湊均為 SHA-256 前 16 位。地圖節點與舞台取值分列如下。

|方向、車站|站點 node|站島 way|點位 X, Z|遊戲停車中心 Z|
|---|---|---|---|---|
|41E 盧押道 Luard Road|2498627259|242379511|1133.17, 37.97|37.97|
|43E 柯布連道 O'Brien Road|2498627270|242379513|1135.85, −16.22|−16.22|
|45E 菲林明道 Fleming Road|2498627238|1059750838|1131.41, −120.81|−122.40|
|56W 柯布連道 O'Brien Road|2498627280|306335889|1137.74, −33.20|−33.20|
|58W 汕頭街 Swatow Street|2498627289|306335892|1134.60, 32.57|32.57|

以下為 Commons 檔案頁，雜湊是本次查看 500 px 預覽的 SHA-256 前 16 位。拍攝時間各異，沿用各頁作者與許可，未將檔案放入遊戲。

|照片|預覽雜湊|可辨認的部位|
|---|---|---|
|[wo2](https://commons.wikimedia.org/wiki/File:HK_Tramways_173_at_O%27Brien_Road_%2820181211103807%29.jpg) | `d84a24ae5c42330f`|2018 柯布連道，173 號雙層窗、分段車頭、車頂號碼、單頭燈、前後門和黑色保險桿|
|[wo5](https://commons.wikimedia.org/wiki/File:HK_灣仔_Wan_Chai_莊士敦道_Johnston_Road_tram_stop_n_visitors_Sept_2019_SSG_01.jpg) | `425f1195092f390f`|2019 莊士敦道，等候行列、雨傘與靠外鐵欄|
|[wo9](https://commons.wikimedia.org/wiki/File:O%27Brien_Road_tram_stop_20-01-2013.jpg) | `daa5b743eaa998a5`|2013 柯布連道 56W 舊站牌。僅核對方向與舊版差異|
|[wl1](https://commons.wikimedia.org/wiki/File:HK_灣仔_Wan_Chai_莊士敦道_Johnston_Road_Tram_49_60_body_ads_station_October_2017_IX1.jpg) | `d0fb8def8512519f`|2017 莊士敦道 49、60 號車，白色站頂和車頂號碼牌|
|[wl3](https://commons.wikimedia.org/wiki/File:HKG_Johnston_Road_West.JPG) | `817de7750df03b80`|莊士敦道西段，轉彎、槽軌、架空線吊點和避車島箭頭|
|[wf0](https://commons.wikimedia.org/wiki/File:Fleming_Road_Tram_Stop_20230513.jpg) | `348066cf59723fd9`|2023 菲林明道，分段棚頂、三個燈箱與金屬護欄|
|[wf8](https://commons.wikimedia.org/wiki/File:HK_灣仔_Wan_Chai_莊士敦道_Johnston_Road_Hennessy_Road_Primary_School_Thomson_Road_Takan_Lodge_Fleming_Road_Tram_stop_sign_December_2018_SSG.jpg) | `991ffb3d9b1888a3`|2018 菲林明道，白底雙語街名、綠底方向編號與雙腳固定座|

58W 的 OSM 記錄為 `shelter=yes`。兩則 [2023 年現場記錄說明](https://www.youtube.com/watch?v=sQuf5x1BhJo) 和[同期西行記錄說明](https://www.youtube.com/watch?v=owMrSSYhC_Y) 描述沒有上蓋及背板，只核對文字，不能判定現況。小樣採用 2023 露天站島和雨天收傘動作，56W 依 OSM 設垃圾桶。其餘站的棚長、站名側牌、燈箱畫、候車人數、雨傘顏色、架空線桿位和高度按鏡頭需要編排。

## 場景與驗證

- 雙軌 way 242379505–508 取同 Z 的 X 均值，用分段三次 Hermite 曲線平滑。軌道中心距因地圖壓縮從約 1.14 放寬到 2.68 遊戲米，東行在 −X 側向 −Z。保留轉轍聯絡線 242379509 的地面輪廓，未模擬轉轍。站島依前後門展開，45E 停車中心沿 −Z 微調及縮短站尾，確保 H092 過街空間。
- 兩車輪軸的連線決定車體姿態，拖桿會按彎度擺動。兩道門位距車心縱向 ±3.42 m，乘客在靠站一側由後門進入、沿通道移至前門、出站後回到候車列。人物、雙聲鈴脈衝和燈號共用遊戲時鐘。90 秒週期、每站 10 秒停車和人物循環屬遊戲設計。區段兩端 Z=105 與 −169 為切換位置，沒有模擬其外的行車。
- 過街點 Z=49.25、−24.35、−95.59、−114.56 分別核對 node 2498627382/2498627394、2498627443/2498627456、8353799754/8353799755、7009742611/7009742612。紅燈按兩向車頭進入保護帶至車尾駛離合併，短於八秒的間隙不開綠燈。能否起步另看剩餘時間。
- `cd web && node --test tests/wanTram.test.mjs` 四項通過，檢查停站、前後門、鈴聲、過街、車輪與受電桿、實際模型的整車掃掠、雨傘、候車列、車內走道及交接連續性。車身原用軌道切線，彎道車輪偏近 8 cm，改用雙軸弦線後按 0.1 m 取樣最大約 1.16 cm。另修正 45E 島尾侵入過街帶和前門摺頁擦碰乘客。
- Chrome 獨立場景覆核兩車正側、俯視、停站開門和雨天。實機角度採 24° 垂直視野，代表畫面 t=6.4、17.2、40.66、45、61、72.2 秒。此結果只涵蓋本段模型及邏輯，未獨立驗收整街遊戲組裝。
