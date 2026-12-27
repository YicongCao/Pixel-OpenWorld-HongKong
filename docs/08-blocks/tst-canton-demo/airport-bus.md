# A21 · 从机场坐回旺角

本批在 44 条游历上增加 6 条，广东道可经中环、香港站步行换乘机场快綫，到 T1 巴士站坐有盖的双层车回旺角。从机场站到银行中心，按两端车辆停稳计约 19 分 03 秒，含中途停车。驾驶速度、班次和可跳过的候车时间均为游戏安排。H1、H2 等观光巴士保留露天座位。

## 体验

- [行程选择](airport-bus-validation/choice-320.png)选 A21 可单独体验前八站。在[机场总站上车](airport-bus-validation/boarding.png)后，镜头可在[上层跟肩](airport-bus-validation/upper.png)、第一人称、下层窗位和[车外跟拍](airport-bus-validation/coach.png)之间切换。雨窗、雨刷、行李区、层间楼梯和下站屏使用独立部件。
- [香港口岸](airport-bus-validation/port.png)经过波浪形屋顶和回转区，北大屿山沿岸能[转头看列车](airport-bus-validation/passing.png)。过青屿干线转车站后依次驶过[汲水门](airport-bus-validation/kap-shui-mun.png)、马湾与[青马大桥](airport-bus-validation/tsing-ma.png)，进入[长青隧道](airport-bus-validation/tube.png)。驶出后能看到[货柜码头](airport-bus-validation/harbour.png)、[深旺道](airport-bus-validation/court.png)及[旺角街面](airport-bus-validation/nathan.png)。
- 选「迪欣湖 → 機場 → 旺角 → 灣仔」，从广东道到[迪欣湖](airport-bus-validation/lake.png)，坐铁路经九龙去机场，再经 A21、女人街和港岛綫到[修顿](airport-bus-validation/southorn.png)，经利东街回到[文利大厦](airport-bus-validation/home.png)。另外五条覆盖香港站、口岸、青屿、深旺道等出发点。
- 目前仅开放机场往九龙方向的前八站。可在中间六站下车、存档和续乘，站台外仍按已建步行网限制。郊野、港口、车道、口岸及住宅大多为沿途景观。站序、距离、校核日期、模型来源和不确定性见[资料索引](../../../references/blocks/tst-canton-demo/airport-bus.md)。机场沿用既有步行月台，前门与综合站点投影偏差 32.43 个游戏单位，口岸偏差 9.57，其余六站 0.44 至 1.95。

## 实施记录

起点 `8d36ac9ff06c8082d83bfe091375ea775da911e8`。按 WF-BLOCK 2.1 顺序核查数据、建模、接线、试乘，调用 WF-HD2D 2.1、WF-BUILDING 1.4、WF-PROPS 1.1、WF-CHAR 2.0、WF-LIGHT 2.0、WF-ITERATE 1.0、WF-MAINTAIN 1.0 与 WF-SCENE 2.0 → 2.1。Three.js 程序模型与实时光照，复用白帽及行人图集，未重做角色、烘焙、Unity 场景或采购资产。未作最终美术验收。

- 用[派生脚本](../../../data/blocks/tst-canton-demo/README.md)逐一执行 --check。A21 连续 252 段、8 个站，北岸 9 块地形和 21 座峰，九龙侧 1,014 份外围体量、23 处立面、239 条道路和 20 座峰。运行时弯道平滑、坡度及月台对接另存，未改运输署归档。
- 初版跨层道路有桥底侵入车顶、回转贴到路缘、厅前雨棚过低和前排被窗柱遮住。针对这些问题调整路幅、横向对齐及高度，按车身朝向与坡度复验，回写 [WF-SCENE](../../../workflows/10-hd2d/scene-assembly-validation.md)。按 192 个游戏单位拆分公路，按需创建，车窗远景和步行按不同距离裁剪。
- 在本批暂存版本的独立副本中 `npm test` 158 项通过，`npm run build`、`npm run menu` 通过。[车身扫掠](../../../web/tests/airportRoad.test.mjs)按 0.5 或 1 个游戏单位检测道路支撑与高 4.51、长 12.05、宽 2.524 的车体净空。[服务测试](../../../web/tests/airportService.test.mjs)按 0.1 秒检查会车，包含行李客车、雨天进洞、沿岸列车、按铃续乘和六条联程逐段读档。

## Chrome 实机

本机 Chrome 159.0.8154.113，1152 × 648。先在 `web/` 构建，在普通页面依次选择行程。`npm run airport-bus` 检查 6 段港铁及 1 段机场巴士，`npm run airport-bus -- --direct` 检查 3 种窗口宽度与单程，两者均在桥上存档、刷新、恢复。`npm run airport-bus -- --real` 按原速坐完全段，不跳过车上时间。原速组使用同批较早的打包版本，之后调整了车厢、口岸模型与分区加载，行车时钟未改。单程与首趟联程采用当时暂存版本。后续在青屿转车站发现离站车尾在相邻采样之间轻擦路缘，提前放宽离站车道，对所有中途站前后各 40 单位按 0.1 间距加密复测。第一行联程另做对照，最终联程为「联程 6 倍」行。各组浏览器报错、采样空帧和角色失联皆为 0。

| 场次 | 实秒 | 截图 | 样本 | 全程 fps | 超 100 ms | 峰值 ms | A21 就座 fps | 超 100 ms | 峰值 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [联程复查前 6 倍](airport-bus-validation/precurve.json) | 489.217 | 41 | 482 | 59.73 | 6 | 400.0 | 59.81 | 0 | 99.9 |
| [联程 6 倍](airport-bus-validation/day.json) | 488.610 | 41 | 482 | 59.90 | 3 | 400.0 | 59.99 | 0 | 50.0 |
| [并行单程 6 倍](airport-bus-validation/concurrent.json) | 195.911 | 34 | 191 | 59.40 | 2 | 900.0 | 59.78 | 0 | 100.0 |
| [原速单程](airport-bus-validation/normal.json) | 1155.625 | 34 | 1145 | 59.97 | 3 | 249.9 | 59.99 | 1 | 116.8 |
| [独立单程 6 倍](airport-bus-validation/direct.json) | 194.373 | 34 | 191 | 59.91 | 2 | 133.3 | 59.97 | 0 | 50.0 |

约每秒记一行，按采样窗口末帧归类。全程含行程菜单、切镜及存读档，峰值不能据此精确定位到某一帧。并行单程在初次进入机场候车的窗口出现 900 ms 峰值，保留原始记录并单独复跑。未测手机真机或低配图形硬件。
