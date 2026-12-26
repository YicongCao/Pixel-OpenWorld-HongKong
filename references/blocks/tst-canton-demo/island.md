# 铜锣湾、湾仔和中环的港岛步行段

核对日 2026-12-27，起始提交 `41a4c3f`。按 WF-BLOCK 2.1 调用 WF-HD2D 浏览器分支、WF-BUILDING 1.4、WF-PROPS 1.1、WF-SCENE 1.5。沿用像素图集、Three.js 实例合批及按街段剔除。未制作外部概念图、生成照片贴图、改 Unity 或重新烘焙。外观仍待用户验收。

## 地图和通行证据

本地九龙包不覆盖港岛。另查 [Geofabrik 香港 PBF](https://download.geofabrik.de/asia/china/hong-kong.html) `18d1953d00d87d31`，© [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，ODbL。按 [harbour-links](harbour-links.md) 将经纬度转 EPSG:2326，再映到同一 0.45 倍舞台。文中哈希为 SHA-256 前 16 位。下列数字为 OSM way ID，站口与站内图见[港铁模型](rail-models.md)，H2 站位、方向和上下客限制见[跨海路段](cross-harbour.md)。

- [铜锣湾街道图](https://www.mtr.com.hk/archive/ch/services/maps/cab.pdf) `254681fea34acd44`。伊利莎伯大厦 A–C 座 221070949–51、信和广场 198994695。北段从城巴 002570 站台折向波斯富街，沿 1194667081、1194667079 接骆克道 1114800302 一侧，再到 C 口。街角与过街段有压缩，非实测灯相。
- [湾仔街道图](https://www.mtr.com.hk/archive/ch/services/maps/wac.pdf) `39bde8816b9adf9a`。[会展交通资料](https://www.hkcec.com/zh/交通資訊) 及 [港湾道入口资料](https://restaurants.hkcec.com/zh/HarbourRoadCafe) 明确可从湾仔 A5 步行。保留中环广场 27087018、会议广场办公大楼 107497689 方位，参考 364266386、148784104、242379504 的空中步廊。002964 位于港湾道南侧，从路缘后方梯口上桥再分开往展馆和柯布连道，未把海旁所有支路拼入。旗阵颜色、展馆门与楼梯位置按镜头调整。
- [中环街道图](https://www.mtr.com.hk/archive/ch/services/maps/cen.pdf) `a9e4a37b8b0c7dd7`。[天星公司沿革](https://starferry.com.hk/tc/theCompany) 记载 2006 年迁至七号码头。采用 1483823682、31821670 的码头与连接大楼方位，001171 为 H2 只落客站。廊道、升降口和钟楼相对位置有压缩，候船廊不提供实际乘船服务。
- [国际金融中心交通资料](https://ifc.com.hk/en/mall/location/) 区分香港站与中环站。参照 1481059299、1356808099、1481059294、1374946179、728778430、728778434、995099169、295407426、25589595 和 26434739，经天桥连到商业平台支路、交易广场和中环站 A。游戏把多处高架走廊简化成连续桥面，IFC 支路单设升高的平台。只做门外，不据此推定商场内部路线、法定通行权、营业状态或实测高程。

## 实景与模型

以下均实际查阅 Wikimedia Commons 的 500 像素预览，许可及署名见各图源页。只作人工观察，未纳入照片字节。商场标识、门楣和街名牌为程序重绘，相关权利归各自持有人，不随代码另行授权。实景年份不同，未核对现状的商户不挂招牌。

| 实景 | 图像哈希 | 用途 |
|---|---|---|
|[历年伊利莎伯大厦彩牌](https://commons.wikimedia.org/wiki/File:HK_Causeway_Bay_Elizabeth_House_1.JPG)|`2726cd89c67dbe61`|密集灯箱、酒红横幅和通透橱窗。未沿用旧商户身份。|
|[告士打道](https://commons.wikimedia.org/wiki/File:Gloucester_Road_near_Elizabeth_House.jpg)|`d6ff7aef3d8bf8e0`|楼座侧面、低层裙楼及连续横向窗带。|
|[波斯富街与骆克道](https://commons.wikimedia.org/wiki/File:HK_night_Causeway_Bay_Plaza_2_銅鑼灣廣場_Percival_Street_Lockhart_Road_Tung_Fong_Hung_sign_TFH.jpg)|`0d6a4e30e1985cb6`|商场转角玻璃、门楣灯带、密集上层招贴。历史霓虹不当新招牌。|
|[港湾道入口](https://commons.wikimedia.org/wiki/File:HKCEC,_Harbour_Road_Entrance.jpg)|`9832cfa067c02334`|挑空深檐、弧形玻璃、花台及成列旗杆。|
|[会展门厅](https://commons.wikimedia.org/wiki/File:Hong_Kong_Convention_and_Exhibition_Centre_Entrance.jpg)|`46eef3453ba0099b`|圆柱、雕塑、门廊下暖色灯带。|
|[港湾道侧立面](https://commons.wikimedia.org/wiki/File:HK_灣仔_Wan_Chai_North_Harbour_Road_footbridge_view_HKCEC_poles_September_2019_SSG_03.jpg)|`0a024d7004001ad4`|多层水平石材间带和蓝灰玻璃。|
|[柯布连道天桥](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_柯布連道_O'Brien_Street_Gloucester_Road_footbridge_near_Immigration_Tower_visitors_October_2020_SS2_01.jpg)|`38438459016a8fee`|大块方砖、导向砖、浅色铝板顶及人流。|
|[告士打道天桥视角](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_柯布連道_O'brien_Road_footbridge_view_Gloucester_Road_Inland_Revenue_Tower_December_2022_Px3_03.jpg)|`5f175f67ec0d08fb`|棕榈树列、写字楼及横过干道的桥面。|
|[2026 年 3 月中环天星码头](https://commons.wikimedia.org/wiki/File:HK_Central_Star_Ferry_Pier_mall_view_Victoria_Harbour_March_2026_N13P_01.jpg)|`e2ea271d104a6fd5`|青绿双坡顶、柱列、露台、侧梯和栏杆。|
|[海侧山墙](https://commons.wikimedia.org/wiki/File:Central_Star_Ferry_Pier.JPG)|`63e8d04941d69b12`|坡顶下居中的半圆窗、墙头立字和白柱细部。|
|[七号码头廊道](https://commons.wikimedia.org/wiki/File:Central_Star_Ferry_Pier_No.7.jpg)|`a930d2c4115a8163`|顶架、柱脚、格栅、照明与等候廊道。|
|[天星地面纪念牌](https://commons.wikimedia.org/wiki/File:HK_Central_Star_Ferry_Morning_Star_1971-1989_flooring_sign_Nov-2012.JPG)|`adf6c59352ea1023`|铜色星形印记及浅色小方砖。|
|[中环有盖天桥](https://commons.wikimedia.org/wiki/File:HK_中環_Central_民光街_Man_Yiu_Street_行人天橋_footbridge_near_IFC_Mall_April_2020_SS2_06.jpg)|`e29056e6375172b3`|中部采光、侧翼平顶、圆支撑柱和安全扶手。|
|[交易广场方向](https://commons.wikimedia.org/wiki/File:HK_Central_Elevated_Walkway_2_Exchange_Square_a.jpg)|`bed9b3fad4dadbcd`|蓝白双语指示、栏边花槽。|
|[国际金融中心入口](https://commons.wikimedia.org/wiki/File:IFC_Mall_from_Harbour_View_St.jpg)|`7bf26f4c96f940a1`|冷青磨砂格窗、凹入入口、立面上方的彩带标识。|
|[2026 年 3 月商场门廊](https://commons.wikimedia.org/wiki/File:HK_Central_IFC_Mall_exit_and_entrance_glass_window_March_2026_N13P_02.jpg)|`2b70fb4421005274`|玻璃雨篷、拉杆与金属扶手。|

## 设计与复验

[布局](../../../web/src/islandLayout.ts) 中地面 Y=0.22、空中步廊 Y=6.6、IFC 平台 Y=10.8 都是游戏标高。四对梯口显式连接，两段中心线相交不会自动换层。地面街角、街侧宽度、商场支路、玻璃顶、檐下栏杆、路牌和绿化均按视角和净空适配。[街景](../../../web/src/island.ts) 的桥顶、桥面和楼群独立剔除，近镜隐藏顶盖。底层道路、沿海背景和四个港铁站口由其他分区生成。

[人流](../../../web/src/islandLife.ts) 用共享游戏时钟分流。每三个游戏日的前两天 9–20 时模拟展会，9–11 时进场、16:30 后散场。雨天更多访客留在有盖天桥，部分走下楼梯往巴士站。午间商场分流、下班通往中环站和码头、候船队伍成批移动均为编排，非实测客流或真实活动日历。

在 web 目录运行 `node --test tests/island.test.mjs tests/island-journey.test.mjs`。测试用实际模型检查三站等候区、全段双层巴士净空、桥面支撑、行人及四对楼梯、展会与雨天分流。初测修正站侧铺地越界、桥墩侵入车道和楼梯口护栏挡路。Chrome 午后与黄昏雨天复查波斯富街两侧、港湾道入口、A5 桥头、中环码头与商场平台，补橱窗、玻璃门、桥头基座、等候廊与植栽。镜头会在近处切去桥顶，降雨尚无单独的廊顶遮雨模拟。
