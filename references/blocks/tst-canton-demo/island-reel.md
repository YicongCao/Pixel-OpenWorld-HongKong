# 港島巡遊複查 · 兩個停站和北岸夜景

2026-12-31，起始 `70b4670`，接续[港岛侧窗](wan-cruise.md)。WF-ITERATE 1.1 调用 WF-LIGHT 2.3、WF-BUILDING 1.4、WF-SCENE 2.7。沿用 WF-HD2D 2.1 Web 分支、既有时间系统、路线和角色。仅改实机沿街模型、材质与活动，未改地理原包、交通时刻、商户名单或共用镜头。无须重提地图、制作新图集或重烘 Unity。

## 实景和地图

- 复阅港铁存档街道图与[原地图记录](island.md)，[铜锣湾](https://www.mtr.com.hk/archive/ch/services/maps/cab.pdf)、[湾仔](https://www.mtr.com.hk/archive/ch/services/maps/wac.pdf)、[金钟](https://www.mtr.com.hk/archive/ch/services/maps/adm.pdf)、[中环](https://www.mtr.com.hk/archive/ch/services/maps/cen.pdf)四份本地 PDF 的 SHA-256 前 16 位依次为 `254681fea34acd44`、`39bde8816b9adf9a`、`c2eec223ad526994`、`a9e4a37b8b0c7dd7`。以港湾道两侧和车站出口校验视线。中环广场位于湾仔，港湾道站对面，和终点中环码头分开。
- 参照[中环广场业主建筑资料第 3 节](https://www.centralplaza.com.hk/wp-content/uploads/2022/12/Technical-Fitting-Out-Guides-MK-FRD010Rev.7.pdf#page=8)所述金、银镀膜与陶瓷釉玻璃、暖色大堂，结合[政府电影推广服务科场地资料](https://fpf.ccidahk.gov.hk/tc/location/detail.php?id=575)的夜间立面说明。仅做镜头可见的竖向金线、银框、入口柱、门厅和室内灯，不把楼顶报时系统移到路面。
- 延续[骆克道街屋](lockhart-front.md)与[活动](lockhart-life.md)已核实的建材、装饰及装卸空间类型。马师道和杜老志道之间的路侧空白按背街尺度补卷闸、板材架、冷气机和后院，保留骆克道原临街店面。[北岸实景记录](north-access.md)中学院的浅色墙、车闸、悬挑篷和添马夜间园路灯列见 `bec281df`、`264c47ca`、`2bcbfc41`。码头参照[七号码头实景](star-central.md)。沿用地政总署 3DPN 2026-09-16 版和 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)／Geofabrik 香港 2026-12-25 快照，ODbL。
- 橱窗商品、办公格局、营业灯数、时段客流、玻璃颜色和照度均为游戏编排。未实测背街各铺现状，未给未核实的店面添加牌名。照片仅用于观察，未复制原图或改变门店权利归属。

## 同帧复查

沿 H2 默认出发进度，在 Chrome 用每秒 30 次模拟抵达 415–663 秒，每 4 秒取样，固定 1280×720 及 20 时。修改前后各 63 帧，均保持跟踪。另对修改后的 14 时取 14 帧，18 时 30 分取 9 帧。

| 秒 | 原因与处理 | 夜间观察 |
| --- | --- | --- |
| 439、471 | 伊利莎伯大厦灯箱下橱窗暗，后续楼背与人行道之间大面积空地 | 陈列架、进出门厅与步行客可分辨，顺街进入三组服务后院 |
| 507、527 | 中环广场停站仅亮楼名，天桥顶盖切除后整条通道发暗 | 入口、上层办公室与行人形成层次，桥面灯随桥保留 |
| 535、547、551 | 弯道留白，学院柱间只剩暗面 | 花槽和行人接续转弯，门厅与折篷有独立灯带 |
| 579、583、627、659 | 夜色强度超过 0.93 时同时清空公园和码头人群 | 露台保留部分行人，遮棚下可见候座与旅客，树冠保留体积和透光叶缘 |

按 JPEG 的 8 位灰度取上部街景矩形，左上 (100,60)，右下 (1180,280)，不含右下边界。各帧平均值的中位数从 42.12 到 49.40。507 秒从 38.70 到 73.21，修改后任一帧中灰度达到 245 的面积占比最高 0.91%。指标用于检查局部亮度，不等同于文字辨识率。傍晚与夜间的窗光、地面受光为程序材质和局部明暗贴片；路口深处及添马远处仍有简化，未做完整街区美术验收。

## 验证

灯光随时钟更新，参考[材质](../../../web/src/islandIllumination.ts)、[建筑](../../../web/src/island.ts)、[路旁街墙](../../../web/src/foreshore.ts)、[园景](../../../web/src/harbourGardens.ts)、[摆位](../../../web/src/harbourGardensLayout.ts)、[人流](../../../web/src/islandLife.ts)和[学院](../../../web/src/expoFront.ts)。检查中发现桥端光斑越界、急弯内侧灯光伸入车道，已让光斑按桥跨收短并对车道侧边界采样。以下命令在 web 执行，35 项通过，类型检查和独立构建通过。

```sh
node --test tests/island-reel.test.mjs tests/lockhartLife.test.mjs tests/starCentral.test.mjs tests/island.test.mjs tests/island-journey.test.mjs tests/admiralty.test.mjs tests/north.test.mjs tests/harbour-gardens.test.mjs tests/lockhart.test.mjs
npx tsc --noEmit
npx vite build --base=./ --outDir ../.local/refocus/island-dist
```
