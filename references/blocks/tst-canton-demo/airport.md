# 机场站至一号客运大楼与地面运输中心

香港时间 2026-12-27 核对。以 `6d5d96e` 与工作树内已核对的 [F3 交通目录](network-index.md)为起点。按 WF-BLOCK 2.1 定位街区，调用 WF-HD2D 2.1、WF-BUILDING 1.4 和 WF-PROPS 1.1 还原主视角、建筑分层与活动设施。按 WF-SCENE 1.7 与 WF-ITERATE 1.0 复查可走路线、遮挡和车身扫掠。采用 Three.js 运行时建模、已有角色与材质，跳过新角色图集和 Unity 导入。下文区分原始依据和游戏演出。铁路乘车限制另见[机场铁路](airport-rail.md)。

## 楼层及方向依据

- [港铁机场站位置图](https://www.mtr.com.hk/archive/ch/services/layouts/air.pdf)图面版本 03/2026，SHA-256 为 `272922ffa0490cf468d97c8715b37a1d47f184fe427e455ebc2ab7d69bc195f5`。[车站街道图](https://www.mtr.com.hk/archive/ch/services/maps/air.pdf)图面版本 05/2026，SHA-256 为 `2a55c10e52ade09585b98944dbe722e626ac22462bf91e0f9e76f44e2bb40fe3`。车站分上下层，往机场一号客运大楼的 A、B、C 在 L6 的 1 号月台侧，往市区的 D、E 在 L5 的 2 号月台侧。两层的路径投影重叠，不能在 A 口直接换到 D 口。二号客运大楼侧和博览馆未开放。
- [港铁机场站说明](https://www.mtr.com.hk/ch/customer/services/aestations_airport.html)与机管局[离境指引](https://www.hongkongairport.com/tc/passenger-guide/departures/special-needs-access.page)核对到站后前往一号客运大楼 L7 旅客登记大堂的关系，以及离港落客区通往大堂的带扶手斜道。[抵港指引](https://www.hongkongairport.com/en/passenger-guide/arrivals/special-needs-access.page)说明接机大堂与机场快线回市区方向同层，巴士总站及的士站经下行斜道抵达。[机场公共巴士页](https://www.hongkongairport.com/tc/transport/to-from-airport/public-buses.page)及车站街道图用于定位地面运输中心。
- [香港工程师学会的客运大楼工程资料](https://hkie.org.hk/ea/en/project/9)与 [L8 离境路缘改造实景](https://architecture.acommons.com/en/projects/hong-kong-international-airport-terminal-1-l8-departure-kerb-revamp/)用于核对大厅连续拱顶、采光条、金属支架、弧顶门廊与路缘隔离柱。按机场[自助登记](https://www.hongkongairport.com/tc/passenger-guide/airport-facilities-services/self-check-in)及[自助行李托运](https://www.hongkongairport.com/tc/passenger-guide/airport-facilities-services/self-bag-drop-service)资料分开建模屏幕、柜台和行李带。
- [运输署全量路线及停站表](https://data.gov.hk/tc-data/dataset/hk-td-tis_14-routes-fares-xml)取 2026-12-21 版。[本地目录](../../../data/blocks/tst-canton-demo/network-index.json)中，城巴 1673 方向 2 为 A21 往红磡站，1672 方向 2 为 A11 往北角码头，终点站 ID 分别为 4175、179。两者首项均为 49282，即名称表下标 4928、上下客代码 2，指向同一个只上客站 929「機場 (地面運輸中心)」。香港 1980 方格网坐标为 E 811562、N 819426 米。此点不能证明各线实际月台号。车辆配色与显示名参考[城巴机场快线](https://www.citybus.com.hk/routes/airport-bus/route/index.aspx?intLangID=2)。不收录第三方照片或标识原件，商标权利归各权利人。

## 平面与连通性取样

原尖区选区未覆盖赤鱲角。另对照 [Geofabrik 香港提取](https://download.geofabrik.de/asia/china/hong-kong.html) 2026-12-25T21:21:35Z 版，PBF 的 SHA-256 为 `18d1953d00d87d316c9161b23215e33b310bbb657f1b6fc0f86de5872daf17d9`。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。取经度 113.925 至 113.945、纬度 22.300 至 22.328 范围内的节点及经过机场站的线。下表用 n 表示节点、w 表示线。

| 位置 | 地图记录 | 核对结果 |
| --- | --- | --- |
| 车站和上层出口 | w28069671、w251613604、n2578067189、w251613609 | A 带出口标签，坐标为东经 113.9364445、北纬 22.3151536。上层通道通向一号客运大楼 |
| 下层出口 | w251613606、n13909377256、w1526069524、w1526069525 | 东经 113.936429、北纬 22.315198。节点没有出口字母，依据站图、上下层关系和下层连廊位置选作 D |
| 一号客运大楼 | w772085062、w1526069529、w1526069492 | 上层登记区纵向通道与接机大堂横向通道分别追踪 |
| 层间连接 | w1526069513、w1526069515、w1526069514、n13909377218 | 两段梯和中途转向，旁有升降机。游戏只开放梯段 |
| 落客侧 | w1526069488、w251613612、w172248472、w1576934349 | L8 暢航路与公交车行线分开，沿北向排列。较低处另有暢達路 |
| 巴士总站 | w1526156862、w1526156866、w1499868713、w1205880903、w1322012093、n8220045210 | 下行两段之间有平台，抵达总站后沿有盖人行道走。平台与地面路相交处不自动连通 |
| 总站回转 | w770819297、w770978288、w885197567、w886680359、w453025154、w956410416、w897993149 | 进场朝北，在北侧回转位掉头后向南行驶，乘客在车身左侧上车 |

以 pyproj 的 `always_xy=True` 将经度、纬度从 EPSG:4326 转到 EPSG:2326。沿用[海港骨架](../../../data/blocks/tst-canton-demo/harbour-links.json)的原点及方向，取 e = E − 835416.617、n = N − 817781.248、a = 9.275097°。计算 X = 0.45 × (e sin a − n cos a)，Z = −0.45 × (e cos a + n sin a)。机场单独成区，略过尖沙咀局部接缝修正。若套用 [stage](../../../scripts/build_harbour_links.py) 的最后一步，两个入口都会再平移 X −5.40、Z +11.09。

## 游戏尺度与活动

[平面与路径](../../../web/src/airportLayout.ts)以 A 为局部原点，水平转角 0.16 弧度，u 向南、v 朝一号客运大楼。A 的世界坐标为 (−2539.79, 10492.17)，D 为 (−2542.09, 10492.52)。Y 是镜头、净空和角色使用的高度，不能作为香港主水平基准、实际楼层高度或无障碍导航数据。

| 可达处 | 局部 u、v | 舞台 Y |
| --- | --- | --- |
| 机场站 A | 0、0 | 12.40 |
| T1 离港大堂 | 0.55、48.30 | 18.20 |
| T1 落客区 | −15.86、13.75 | 21.40 |
| T1 观景窗 | 10.36、61.60 | 18.20 |
| T1 抵港大堂 | −2.11、24.25 | 6.60 |
| 机场站 D | −2.33、−0.02 | 6.60 |
| 机场巴士总站 | 100.39、−18.31 | 0.22 |

- [车站](../../../web/src/airportStation.ts)、[航站楼](../../../web/src/airportTerminal.ts)及[周边结构](../../../web/src/airportEnvelope.ts)按可见面分组。上下叠置的两条连廊各有独立楼板，角色通过六段明确连接才会换层。两段梯在地图上间距很窄，此处把第二段平移至 u = −36.6，调整梯长并留出中间平台。顶部遮棚、横梁、房间和桥侧玻璃随楼层、角度、前后位置剖开。
- [停机坪](../../../web/src/airportApron.ts)是压缩纵深的隔窗演出。观景窗为游戏观景点，不代表真的从公共登记区能在此看到两个机位。机身由截面放样，机翼和尾翼独立成形。固定机位接廊桥，另一架由牵引车推离和拖回，行李拖车在前方通行。飞机涂装、灯具、航班牌城市示意及机位均为美术设计。没有开放禁区、安检或登机操作。
- [地面车辆](../../../web/src/airportVehicles.ts)与[旅客](../../../web/src/airportLife.ts)分别按时间驱动。A21 与 A11 在演出中交替停靠，前门取 u = 98.31，车身中心 v = −13.62，回转半径放宽至 5.3 游戏米。车门停稳后开启，排队者依次上车。共用泊位、班距和车队组合均为演出参数，玩家目前不能搭乘这两条机场巴士。落客车辆为普通电动客车，区别于[机场禁区内的电动车服务](https://www.hongkongairport.com/tc/passenger-guide/airport-facilities-services/electric-vehicles)。不将道路的游戏分配当作真实准驶证。
- 机场站的背景列车分上下层、方向相反，开门、旅客拖箱离站、行李上带、接机牌及推车各有独立动作。背景列车不干预玩家行程，报站与实际搭乘由铁路模块负责。

## 复验

在 `web/` 运行 `node --test tests/airport.test.mjs`。检查各段实体地板、站立净高、实际步行往返、掉头与落客车辆扫掠、车门和牵引车时序。以[镜头测试工具](../../../web/tests/camera-clearance.mjs)按间距不超过 0.62 游戏米抽样，近、中、远三档各取 0° 与左右 20°，每次先更新剖面再对可见实体投射到角色躯干。透明玻璃、旅客与行李不计入建筑挡视结果。该测试不覆盖全部动态人流碰撞、任意角度或镜头转动过程。

在本机 Chrome 以 1152 × 648、13 时、固定游戏存档观察七处可达点，以及登楼口、下行坡道、转向平台、总站入口和掉头位置。已复查落客区棚檐遮人、抵港横梁悬空、公交下行坡侧房挡镜头和转弯车尾侵入路肩等问题。实机图仅供本地复验，用户美术验收待定。
