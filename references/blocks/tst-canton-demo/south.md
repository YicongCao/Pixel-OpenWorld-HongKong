# 港岛南 · 海洋公园、两湾和赤柱

2026-12-27 核对，起始 `6d5d96e`。按 WF-BLOCK 2.1 调用 WF-HD2D 浏览器分支、WF-BUILDING 1.4、WF-PROPS 1.1、WF-SCENE 1.7。复用既有图集和批量实例，新增车道曲面、分区建筑及按游戏时钟编排的活动。未另做概念图、引入照片贴图或修改 Unity。美术仍待用户验收。

## 站序与位置

见 [观光巴士来源](sightseeing.md)、[归档站表](../../../data/blocks/tst-canton-demo/sightseeing.json) `9c97d9fc4113917e`。哈希为 SHA-256 前 16 位。用运输署 2026-12-21 完整表第 1 方向核对[城巴 H3](https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/H3/outbound) 与 [H4](https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/H4/outbound)，再检查[运输署米制路线图层](https://portal.csdi.gov.hk/server/rest/services/common/td_rcd_1638844988873_41214/MapServer/0)的完整折线，临时响应 `305c243b3af67f59`。站间编排沿用两个方向各自的记录。

| 运输署路线 / 图层对象 | 本段站次 | 城巴站号，按行驶次序 |
|---|---|---|
| H3 1000608 / 2124 | 4–10 | 002225、002201、002252、002378、002281、002305、002275 |
| H4 1000609 / 2125 | 1–5 | 002275、002378、002241、002197、002225 |

共 9 处站台。海洋公园、赤柱广场和赤柱警署同向复用。H3 经赤柱村去东头湾道并折返，赤柱监狱只做道路外部。H4 从赤柱警署经广场返回两湾，各在马路另一侧停靠，深水湾两侧纵向错开约 90 个游戏米，海洋公园入站沿独立回环。其他站不在本段，包括 H4 续往香港仔、薄扶林及坚尼地城的部分。

## 步行与街景证据

经纬度转 EPSG:2326 后按 [harbour-links](harbour-links.md) 映到同一 0.45 倍舞台。街道、步道和建筑取 [Geofabrik 香港 PBF](https://download.geofabrik.de/asia/china/hong-kong.html) `18d1953d00d87d31`，© [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，ODbL。下文未特别注明的编号为 OSM way。

- [海洋公园站街道图](https://www.mtr.com.hk/archive/ch/services/maps/ocp.pdf) `c6953e4800be5491`、[车站设施](https://www.mtr.com.hk/archive/ch/services/layouts/ocp.pdf) `6420f04fd77d9ab2`，A 口 node 4506726720，车站 391176774，路段 462275992、462275993。接地面出入口，朝交汇处走至 002225。B 口高架步廊不自动并入地面。
- 深水湾 953759873，浅水湾 227779866、227778952，步道 1125775738、1125775741，过路 node 9695235908。保留一处浅水湾过路，深水湾未据当前材料推断跨街连接，须从 H4 一侧到达沙滩。参考[影湾园商场](https://www.therepulsebay.com/en/the-arcade)的沿街商业功能和[物业沿革](https://www.therepulsebay.com/en/about/repulse-bay-hotel-history)，复原住宅高层开口和商场低层。未推定商户确切铺面。
- 赤柱广场 233446590、233446601，市场道 23308977，大街 156139292，过路和步道 1307979941、1065099216。参考[政府地区资料](https://www.gohk.gov.hk/en/spots/spot_detail.php?spot=Stanley+and+its+market)的服装、手工艺和纪念品摊位。赤柱村与警署两侧通过有信号的过路连接。
- 美利楼 96843417、卜公码头 155231234，岸线参照 143821694、667528634、667528632、667528639、1065099240。按[政府地区资料](https://www.gohk.gov.hk/tc/spots/spot_detail.php?spot=Blake+Pier+at+Stanley)核对相邻位置和钢架上盖。游戏只可走上码头，未提供街渡服务。

## 照片观察

实际查看以下 Wikimedia Commons 500 像素预览。各图年份、署名与许可见来源页。只参考空间、配色和构造，未提交照片原件。建筑名称与方向牌独立绘制，不把其他权利人的标识纳入代码许可。

| 实景 | 预览哈希 | 用途 |
|---|---|---|
|[赤柱广场](https://commons.wikimedia.org/wiki/File:Stanley_Plaza_1st_Floor.jpg)|`f0bcb539f4953827`|弧形沿街体量、赤红百叶、米白梁柱和檐廊。|
|[美利楼](https://commons.wikimedia.org/wiki/File:HK_Murray_House.JPG)|`e64c5da4f8b6dbfe`|三层长外廊、石柱、深色瓦顶与烟囱。|
|[赤柱海旁](https://commons.wikimedia.org/wiki/File:Blake_Pier_at_Stanley_21-08-2026.jpg)|`34866e3d5a2ccdb7`|水面、远山与湾内停泊的小船。|
|[卜公码头内部](https://commons.wikimedia.org/wiki/File:Blake_Pier_at_Stanley_Interior.jpg)|`391a120bd2d20fd3`|深色钢柱和桁架、柱间长凳、顶灯。|
|[卜公码头外部](https://commons.wikimedia.org/wiki/File:Blake_Pier_at_Stanley_View.jpg)|`568efeef46e3997f`|长坡顶、柱距及水面下的桩脚。|
|[赤柱市场](https://commons.wikimedia.org/wiki/File:Street_Market_in_Stanley.JPG)|`44fccdc5607d7961`|彩色帆布檐篷、服装和背包、小楼、冷气机。|
|[市场道店面](https://commons.wikimedia.org/wiki/File:HK_Stanley_Waterfront_Mart_20_Stanley_Market_Road_name_sign_evening_Nov-2012.JPG)|`bb1b6ed62347323c`|标牌与水平棚架。未据此沿用旧商号。|
|[旧赤柱警署](https://commons.wikimedia.org/wiki/File:Old_Stanley_Police_Station.jpg)|`7efd007431953b0b`|浅色墙面、两层柱廊及百叶。照片中的商铺不作为现状。|
|[浅水湾与住宅](https://commons.wikimedia.org/wiki/File:Repulse_Bay_Beach_with_apartments.jpg)|`1158f54704ac84b2`|连续退台、高层开口与沙滩。|
|[深水湾](https://commons.wikimedia.org/wiki/File:Deep_Water_Bay_%28Hong_Kong%29.jpg)|`5b281c42ee9bb7dc`|山间楼群、弯折水岸和树带。|
|[海洋公园巴士总站](https://commons.wikimedia.org/wiki/File:Ocean_Park_Bus_Terminus.jpg)|`6d7277ad817a8357`|蓝黄相间的旧售票廊、弧形饰带及绿顶。|
|[海洋公园站](https://commons.wikimedia.org/wiki/File:Ocean_Park_Station_2020_11_part2.jpg)|`33ad534427bdbec1`|铁路车站外围与地面入口。|
|[赤柱巴士总站](https://commons.wikimedia.org/wiki/File:Stanley_Market_Bus_Terminus_13-03-2022%281%29.jpg)|`010062d45519df75`|站区树木、栏杆和道路尺度。|

## 游戏取舍和复验

[布局](../../../web/src/southLayout.ts)保留地形转向与停靠次序，重新拟合弯道、中线和车站直段。道路坐标、月台朝向与站牌位置均有调整，尤其海洋公园移开站口、赤柱广场回环和东头湾道掉头处。原投影只作参照，坡度、断面、山体与海岸线为美术设计，非实测高程或精确海图。路面站区 Y=0，人行 Y=0.22，两段楼梯显式接 Y=5.02 的广场平台。实地站口、楼层、商户与设施的最新状态不作保证。

[海岸](../../../web/src/southCoast.ts)由与行车共享的曲线生成道路，按转弯净空放路边树石，分开港湾、岸线和潮水。南岸远景隐藏维港楼群。[街景](../../../web/src/south.ts)用周末与时段调节泳滩及人流，降雨时减少逗留并打开雨伞。[赤柱](../../../web/src/southStanley.ts)另有衣物摊位整理、购物停步、海旁往返和平台分流。船的起伏、天气反应、人流、店员班次和招牌位置均为游戏编排，不是实测客流或营业时间。

在 `web/` 运行 `node --test tests/south.test.mjs`。以实车每 0.079 秒检查道路支撑、坡度、转弯半径及 12 米双层车的包围盒，检查九个站前中门、候车带、跨层步道及游人的雨伞净空。修正站口桥柱、楼梯底部、建筑背墙、树冠和市集转角等穿模。Chrome 单独构建逐点查看站口、市场、海旁、卜公码头、两湾、美利楼和广场平台，并从上层车厢抽查 H3 和 H4。修正市集与平台的镜头方向、岸线、背墙开窗及南区天际线。未验证游人在所有天气过渡中相互避让。
