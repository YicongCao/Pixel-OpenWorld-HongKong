# 荃湾线风格车厢、站厅与月台

核对日为 2026-12-27 香港时间。按 WF-PROPS 1.1、WF-BUILDING 1.4 程序建模分支执行。[可编辑源文件](../../../web/src/railModels.ts)保留车体、两侧滑门、车内设备、站厅和月台的局部坐标。复用 [art.ts](../../../web/src/art.ts) 的合批、字牌和既有小样纹理。实景资料只用作造型比对，贴面纹理和示意图均为程序绘制。港铁标志及照片权利归各权利人，代码许可不包含这些品牌资产。

## 参考与取舍

- [本站组资料索引](mtr-access.md)和 [railAtlas.ts](../../../web/src/railAtlas.ts)区分 TST 尖沙咀、JOR 佐敦与 ETS 尖东。位置图分别见 [TST](../../../data/hong-kong/mtr/mtr-layouts-tst.pdf)、[JOR](../../../data/hong-kong/mtr/mtr-layouts-jor.pdf)、[ETS](../../../data/hong-kong/mtr/mtr-layouts-ets.pdf)。荃湾线 1 号月台往荃湾、2 号往中环。尖东属屯马线，未将尖东 J 与尖沙咀站闸内区域连成一个车站。
- [港铁更新列车说明](https://www.mtr.com.hk/en/corporate/projects/projects_ops_improve_train.html)列出八卡新列车、车内照明、路线图、分叉扶手和吊环等资料，荃湾线于 2026 年 3 月开始采用新列车。[2022 年报第 8 页](https://www.mtr.com.hk/archive/corporate/ch/investor/annualresult2022/2022AR_chi.pdf#page=8)的银色车身及红黑车头提供外观参考。本次为三节缩尺组合，门距、四对门、红腰线、座位配色与简化车头按活动空间设计，未模拟指定车号或真实编组。
- 参考 [港铁尖沙咀站现场资料第 9 页](https://www.mtr.com.hk/archive/corporate/en/press_release/PR-24-081-C.pdf#page=9)及 [佐敦站月台资料第 5 页](https://www.mtr.com.hk/archive/corporate/en/press_release/JPR-2022-6-24-C.pdf#page=5)区分黄黑、绿色马赛克。未采用活动海报或角色。其他站号使用通用灰蓝色。站名、方向、月台号由调用方传入，英文仅匹配已知站名及荃湾／中环方向。标牌位置、装饰和繁体字形为游戏重排。车门上方抽象线路图没有站名或实时信息，不能据此推断停站数。
- 站厅与月台分开建模，分别显示出入口、售票机、指示牌、闸机与轨道、钢轨、列车门、月台幕门及排队标记。横断视角省去靠镜头的墙和屋顶，扶梯只显示起始梯段。闸机收合、两层转场和门口位置采用游戏尺度，不代表实地无障碍连接、通行许可、班次或票价。

## 接口与尺寸

所有模型 Y=0 为脚底，单位为游戏米。列车长轴沿 X，面向 −X 行驶，停靠时列车根置于月台坐标 (0, 0, −6.57)。上层调用方管理角色、车辆运动、停站和付费状态。

| 部分 | 局部坐标与操作 |
| --- | --- |
| 列车 | 三个车厢中心 X=−20、0、20，门中心相对各厢 X=±2.5、±7.5。门洞宽 1.60，车身两侧 Z≈±1.52，贯通走道沿 Z=0。近墙、远墙、顶盖分别为 `nearWall`、`farWall`、`roof`。 |
| 车厢座位 | 两侧 Z=±1.09，坐垫顶 Y=0.45。各节 X 相对位置为 −5.8、−5、−4.2、−0.8、0、0.8、4.2、5、5.8。立杆 Z=±0.75，X=±1.37、±3.63、±6.37。|
| 车门 | `trainDoors(train, open)` 默认打开 +Z 侧。可选第三参 −1 可切换另一侧，0 用于双侧几何测试。开度限制 0 至 1。 |
| 站厅 | X=−23 至 23，Z=−6 至 6。X=−15 为出入口，−19 至 −11 直接贯通。中心闸机在 X=0、Z=0，付费区位于正 X，X=15 后方为扶梯。|
| 月台 | X=−40 至 40，Z=−5 至 2.5，轨道及对墙继续向负 Z 延伸。月台幕门中心 Z≈−5，与列车门同 X。柱位 X=±10 与 ±29.95，Z≈−2.51。|
| 分层 | `station(art, id, name, toward, platform)` 返回 `hall`、`platform` 和 `gate(open)`、`screen(open)`。闸机中央通道与一侧全排幕门分别控制。 |

## 独立验证

在 Node 中对生产几何做射线检查，开度取 −0.5、0、0.5、1、1.5。在 Y=0.12、0.85、1.42、1.91 检验 12 对车门及配套幕门。全开时从门中心及 X 偏移 ±0.27、±0.68 向车内测试。另查默认只开靠站一侧、闸机通路、站外走廊、车内长走道与 54 处坐垫高度。Chrome 单景检查站厅全景及近景、月台全景及对门、车头、剖视座位、车内走道。整体运行的进出闸、候车、角色落座与相机切换另由街区集成验收。

## 尖东 J 至尖沙咀南端的闸外步行

按 WF-SCENE 1.2 和 WF-PROPS 1.1 补充这段接驳。[分层参考](harbour-links.md)与[港铁站口资料](mtr-access.md)区分尖东、尖沙咀两处闸机。[政府行人隧道说明](https://fpf.ccidahk.gov.hk/tc/location/detail.php?id=1324)把中间道行人隧道列为黄色区，长 210 米。该数字限黄色区。整个 J 楼梯底至南端候选点的 OSM 隧道折线长 414.51 米，范围不同。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)／Geofabrik，ODbL。保留两端外的实地接驳、各设施位置及通行时间待核。

[步行几何](../../../web/src/unpaidLayout.ts)从[派生投影](../../../data/blocks/tst-canton-demo/harbour-links.json)读取较短的 `design.unpaidCandidates.middleRoad`，沿用项目 0.45 水平缩比。把起点接到既有 J 斜道下端 X=236、Z=−191，沿负 Z 跨出旧剖面，在折返处留出双侧墙宽。12 个控制点共 179.54 游戏米，末端 X=123.73、Z=−143.35。全段 Y=−4.1 取自游戏 J 口地板，无原始高程含义。走到南端后由站厅入口接驳，沿途不计入任何已付费区。未开放么地道支路、自动行人道、其余出入口或尖东列车。

[通道模型](../../../web/src/unpaid.ts)用黄色墙砖、灯带、设备门、站名方向牌与触觉导向带区分站间通道和站厅，壁图是装饰示意。取景时省略临镜一侧墙面，入口 Z 小于 −192.2 后切换剖面，前后各留少量景深。布置、灯光、标牌、两向行人与让行范围按游戏视角编排。[通行测试](../../../web/tests/unpaid.test.mjs)复核双向路线、楼层和两边缘的转角连续性。另在 Chrome 单景抽查 11 处入口、弯道和直道，用射线抽查地面和角色至镜头视线。列车的[行程回归](../../../web/tests/rail.test.mjs)覆盖闸机、齐门、双向抵达、存档恢复、客流和车厢切面。单程时长是步行、候车、乘车和出闸的游戏编排。

## 远一 · 两条可乘区间

核对日期 2026-12-27，基线 `9aeeff5`。按 WF-SCENE 1.4 乘客分支和 WF-PROPS 1.1 补停站、车站识别、车门与客流。复用现有车厢、站厅及白帽，未重画人物、改动地理数据或重跑 Unity 烘焙。[港铁网络图](https://www.mtr.com.hk/en/customer/services/system_map.html)及以下本地位置图用于核实站序、方向与月台，PDF 校验值见[清单](../../../data/hong-kong/manifest.json)。

| 区间 | 可乘站点及位置图 | 前往表中末站 | 反向 |
| --- | --- | --- | --- |
| TWL 荃灣綫 | [尖沙咀](../../../data/hong-kong/mtr/mtr-layouts-tst.pdf) → [佐敦](../../../data/hong-kong/mtr/mtr-layouts-jor.pdf) → [油麻地](../../../data/hong-kong/mtr/mtr-layouts-ymt.pdf) → [旺角](../../../data/hong-kong/mtr/mtr-layouts-mok.pdf) | 1 往荃灣 | 2 往中環 |
| TML 屯馬綫 | [尖東](../../../data/hong-kong/mtr/mtr-layouts-ets.pdf) → [柯士甸](../../../data/hong-kong/mtr/mtr-layouts-aus.pdf) | 1 往屯門 | 2 往烏溪沙 |

油麻地、旺角、柯士甸的本地版次分别为 12/2024、10/2025、09/2026。油麻地和旺角还设观塘线月台，本批只接荃湾线。[文汇报 2025 年 7 月车站色彩报道](https://www.wenweipo.com/s/202507/26/AP6884764fe4b04851ecb6bb92.html)描述油麻地灰白、佐敦绿、旺角红和尖沙咀黄黑。参考[尖东](https://zh.wikipedia.org/wiki/尖東站)与[柯士甸](https://zh.wikipedia.org/wiki/柯士甸站)的车站色系条目，在两个屯马线车站分别采用淡黄、浅啡大板。颜色与尺寸为屏幕辨识调整，未量测现场色值。两线共用三节银色车体，按红、棕双色区分月台灯箱、方向牌与车厢线路图，未模拟全部车款及完整八节编组。此处已替换早期抽象图案及尖东灰蓝色占位，F 接驳另见 [Austin](austin.md)。

[运行时](../../../web/src/rail.ts)仅从每条线路自身的站序构造单线行程，方向终点沿用真实服务标识，挂牌的荃湾、中环、屯门、乌溪沙均在本批可乘范围外。站名牌旁的站序图只显示可乘片段，黄色圆点跟随上次停稳站。车内经过中途站时保留付费、原座、起终点，停车开门后先下后上，每段重置行车时钟并在终点出闸后累加一次乘车数。站距统一压缩到 120 游戏米，时间仅为游戏编排。同站多线换乘、跨海线路与实时服务仍未接入。[港铁票务说明](https://www.mtr.com.hk/en/customer/tickets/about_sj.html)要求尖东与尖沙咀间出闸再入闸，保留中间道通道。

[场景视图](../../../web/src/railView.ts)按站缓存独立开合机构，站厅、站台共享原型的几何、铺面及固定标牌。调用 `prepare(id)` 只预建对象，`railPreview` 给渲染器独立的站厅、候车、落座样本。实际编译与首帧耗时取决于渲染器预热及设备。[自动回归](../../../web/tests/rail.test.mjs)覆盖 14 对同线起终点、双向停靠、中途存取、闸门、上下客间距及预建幂等，另在 Chrome 抽查两条线共 16 处近景，未替代整线实机美术验收。

## 远二 · 过海与两线站内换乘

核对日期 2026-12-27，基线 `41a4c3f`。沿用 WF-SCENE 1.4、WF-PROPS 1.1，四个出口和金钟裙楼加用 WF-BUILDING 1.4。复用车体、站台原型及行走角色。未重新采集九龙数据、绘制新角色或启动 Unity。

### 车站与班次依据

按[港铁网络图](https://www.mtr.com.hk/en/customer/services/system_map.html)和各站位置图，荃湾线补中环、金钟、尖沙咀间双向服务，港岛线开放中环至铜锣湾四站。下表日期读取位置图右下角，括号内是本次下载文件 SHA-256 前 12 位。月台号以港铁图为准。

| 站点 | 位置图及街道图 | 站内依据 | 本批地面入口 |
| --- | --- | --- | --- |
| 中環 | [位置 06/2026](https://www.mtr.com.hk/archive/ch/services/layouts/cen.pdf)（b5432970264d），[街道](https://www.mtr.com.hk/archive/ch/services/maps/cen.pdf)（a9e4a37b8b0c） | 荃湾线 L3 的 1、2 都标往荃湾。港岛线 L2 的 3 往柴湾，L4 的 4 往坚尼地城 | A 干諾道中 |
| 金鐘 | [位置 10/2025](https://www.mtr.com.hk/archive/ch/services/layouts/adm.pdf)（6122b8abdf5c），[街道](https://www.mtr.com.hk/archive/ch/services/maps/adm.pdf)（c2eec223ad52） | L2 为 4 往中环与 3 往柴湾，L3 为 1 往荃湾与 2 往坚尼地城 | A 海富中心 |
| 灣仔 | [位置 04/2026](https://www.mtr.com.hk/archive/ch/services/layouts/wac.pdf)（cc3e1f1fb49f），[街道](https://www.mtr.com.hk/archive/ch/services/maps/wac.pdf)（39bde8816b9a） | 1 往柴湾，2 往坚尼地城 | A5 往香港會議展覽中心的天桥 |
| 銅鑼灣 | [位置 03/2026](https://www.mtr.com.hk/archive/ch/services/layouts/cab.pdf)（cfcdee725e67），[街道](https://www.mtr.com.hk/archive/ch/services/maps/cab.pdf)（254681fea34a） | 1 往柴湾，2 往坚尼地城。分设东、西、南大堂 | 西大堂 C 信和廣場 |

参考[中环与金钟站色访谈](https://www.cmmedia.com.tw/home/articles/1849)、[湾仔](https://zh.wikipedia.org/wiki/灣仔站_(香港))及[铜锣湾](https://zh.wikipedia.org/wiki/銅鑼灣站)的颜色资料，分别采用深红、蓝、梨黄绿及紫丁香色。颜色、转车灯箱与室内层高均按游戏视距调整。金钟保留 4 转 3、2 转 1 的同层关系，中环保留经楼梯上行一层。为方便站台调度，游戏固定中环的荃湾线在 2 号到达、1 号出发，未模拟实时月台分派。中环与铜锣湾多大堂压缩为一个可达大堂。车厢改用动态目的地灯箱和线路图，仍共享三节银色车体，未还原不同车型、海底隧道长度和全部出入口。

### 金钟与站口证据

原仓库的入口包止于九龙。另取 [Geofabrik 香港公开 PBF](https://download.geofabrik.de/asia/china/hong-kong-latest.osm.pbf) 副本，复制时间戳 2026-12-25T21:21:35Z，SHA-256 `18d1953d00d87d316c9161b23215e33b310bbb657f1b6fc0f86de5872daf17d9`。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)／Geofabrik，ODbL。用 osmium 选 `railway=subway_entrance`，经 EPSG:2326 和 [stage](../../../scripts/build_harbour_links.py) 计算[四个站口](../../../web/src/islandRailLayout.ts)，与街道图复核。CRS84 先经度后纬度，Y 为游戏米。

| 入口与实景 | OSM 节点 | CRS84 | 游戏 X、Z、Y | 保留特征 |
| --- | --- | --- | --- | --- |
| [中環 A](https://commons.wikimedia.org/wiki/File:Central_Station_Exit_A_2024_06_part1.jpg) | 1442107006 | 114.1579391, 22.282714 | 719.62, 630.14, 0.22 | 环球大厦侧，银色包柱、深色顶面、扶梯 |
| [金鐘 A](https://commons.wikimedia.org/wiki/File:Admiralty_Station_Exit_A_2022_05_part1.jpg) | 2556667486 | 114.1650694, 22.2793029 | 940.7, 331.21, 0.22 | 深色石柱、竖排站名、右侧扶梯 |
| [灣仔 A5](https://commons.wikimedia.org/wiki/File:Wan_Chai_Station_Exit_A5_2023_04_part5.jpg) | 2556736117 | 114.1733047, 22.2772036 | 1105.52, −28.85, 6.6 | OSM level=1，桥面入口、三道扶梯、两侧开口 |
| [銅鑼灣 C](https://commons.wikimedia.org/wiki/File:Causeway_Bay_Station_Exit_C_2023_04_part1.jpg) | 2977109015 | 114.182774, 22.2805041 | 1013.98, −488.77, 0.22 | 灰白墙、右侧悬挑标识和入口前的台阶 |

实景链接仅供核对。未分发原照片、地图或标志图；港铁文字与标志独立以程序绘制，商标归其权利人。[站口](../../../web/src/islandRail.ts)面向各段游戏步道，梯口后用剖面切换至站厅，方向、进深及衔接距离为构图调整。

[康文署](https://www.fa.gov.hk/zh/park/tamar-park.html)列金钟 A 为添马公园的港铁入口。[康文署 2024 年活动指引](https://www.museums.gov.hk/tc/web/portal/artatharbour2024-teamlab-continuous-visit.html)和[电影推广服务科 HF189 图集](https://fpf.ccidahk.gov.hk/tc/location/detail.php?id=1741)支持由夏慤道行人天桥前往政府总部方向。参照图 1、6 的玻璃顶、两股通道、栏杆、盆花和铺面，步行近景切掉顶棚。[香港旅游发展局](https://www.discoverhongkong.com/tc/themed-travel/hong-kong-good-take/action.html)与[香港自游乐在 18 区](https://www.gohk.gov.hk/tc/spots/spot_detail.php?spot=Tamar+Park)核对政府总部中央开口、草坪与水景。

[金钟模型](../../../web/src/admiralty.ts)使用海富中心 way 47117859、夏慤道 32551381、天桥 242113699、添马公园 138602057、东翼 101959166 及立法会综合大楼 925188472 作相对位置参考。[动线](../../../web/src/admiraltyLayout.ts)以两个斜坡代替上行扶梯与公园方向的分级下行，未实测高度、无障碍通行、开放时段或连续行人网。省略内部办公区。草坪布置、池畔坐凳和公园牌为设计。[过桥人群、休闲活动与夏慤道小车](../../../web/src/admiraltyLife.ts)是分时段演出，不代表现场观察或新增可乘服务。主线龙和道车流单独管理。

### 运行和检验

[线路关系](../../../web/src/railRoutes.ts)保留双站同线多服务，仅在已核实的金钟、中环构造付费区转乘。普通站码优先直达，其次选较短的转乘组合。中环和金钟互往时，`/ISL` 指定港岛线。九龙至湾仔或铜锣湾的跨线行程默认经金钟，`/CEN` 指定经中环绕行，逆向也可选。两次登乘之间经 `transfer` 保留付费、原起点、目标站和所选路线，最后一次出闸才增加行程数。站距为各线独立的 120 游戏米，非相邻服务的站台可复用相同 X，不以几何重叠创建连接。

[列车测试](../../../web/tests/rail.test.mjs)逐一运行 74 个荃湾线和港岛线动作及两项屯马线动作，覆盖换乘站与月台、付费状态、存读、门缝及角色间距。[金钟测试](../../../web/tests/admiralty.test.mjs)复核双向路径、天桥两端、地板和镜头净空、龙和道留空及雨天撤场。Chrome 单景抽查四个站口、两种转车、港岛线车内、金钟至添马公园的坡道与入口主视角。按首轮反馈调整车流、近景切顶、草坪边界、活动和指示牌。全线游历、整街光照和用户美术验收另行记录。
