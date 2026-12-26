# 市区换乘 · 香港站 A 与九龙站 D1

香港时间 2026-12-27 核查。按 WF-BLOCK 2.1 衔接 [中环天桥](island.md)、[艺术广场天桥](kowloon-drive.md)和[机场铁路](airport-rail.md)。车站与商场资料的名称和图形权利归原权利人。只提交原创建模、投影点、核查结论和链接。

## 门位与层级

- 以港铁[香港站街道图](https://www.mtr.com.hk/archive/ch/services/maps/hok.pdf)与[位置图](https://www.mtr.com.hk/archive/ch/services/layouts/hok.pdf)定位 A 口，关联 [OSM 2555854346](https://www.openstreetmap.org/node/2555854346)。游戏坐标 (653.56, 572.98)。[国际金融中心到访说明](https://ifc.com.hk/en/mall/location/)另列 F 或 E1 前往商场。此处按 A 字母标站口，保留桥上前往交易广场、天星码头、中环站 A 的既有支路。出中环站走公共天桥到香港站，再选东涌线或机场快线。两站实际另有的付费区连接未在本批实现。
- 以[九龙站位置图](https://www.mtr.com.hk/archive/ch/services/layouts/kow.pdf)核对 U3 圆方一楼 D1 与上层平台的区别，按[街道图](https://www.mtr.com.hk/archive/ch/services/maps/kow.pdf)和 [OSM 12946994706](https://www.openstreetmap.org/node/12946994706)取游戏坐标 (−361.44, 304.24)。[圆方楼层索引](https://www.elementshk.com/eng/elements/shopInfo/floor?mainMenuid=3_3)与[金区](https://www.elementshk.com/eng/elements/about/5zone_metal)提供分区和商业环境参照。由 D1 走公共空间到环球贸易广场一侧，再走楼梯或天桥。商场内部最后一段没有连续实测的立体行人边，转角和内部距离为编排，不能由此推断真实营业时段或无障碍通路。
- 街道图与位置图 SHA-256 前缀及站口坐标转换同[机场铁路记录](airport-rail.md)。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。使用港铁官方图核对字母和层次，按既有场景楼面定游戏高度，香港站 A 为 6.6，九龙站 D1 为 12.22。两者与实测高程、站图楼层编号分开。

## 美术与通行

[地面与站口](../../../web/src/cityTerminals.ts)用切面显示柱梁、扶手、楼梯与地下站厅前的首段。中庭灯具、玻璃、橱窗、行李箱、客流和时间变化为独立设计，不指定橱窗租户。商城外壳和顶棚随观察位置单独显示。和[路径](../../../web/src/cityTerminalsLayout.ts)对应的三角面检查同时纳入旧楼群、中环天桥及原有楼梯。首轮 D1 到圆方误穿住宅底座，楼梯起点与梁下净空不足。调整通道折点、桥边开口和中庭朝向后复测。塔楼从相机前方挡住站名的情况另按层次裁切。使用 [city-terminals.test.mjs](../../../web/tests/city-terminals.test.mjs) 检查地面、换乘方向和恢复存档后的位置。

同一条楼梯要检查桥上、桥下和坡中三处。在艺术广场楼梯和 H2 原有车道上加入圆方实体，查出中庭底座伸进车身和人行道。抬高跨路部分，后退首层玻璃，分开承柱、侧梁和上层廊道。坐巴士保留桥底，走到梯下或攀爬期间只隐藏前景的上层。路牌单独按视线和主角横向距离显隐，门廊人物和转角拉箱客流为编排。详情见[道路测试](../../../web/tests/kowloon-drive.test.mjs)和[地面镜头检查](../../../web/tests/city-terminals.test.mjs)。
