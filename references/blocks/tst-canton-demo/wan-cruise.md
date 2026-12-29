# H2 港島側窗 · 灣仔、添馬至中環碼頭

2026-12-29，起点 `fcf7db8`。WF-ITERATE 1.1 沿 WF-HD2D 2.1 的 Web 分支调用 WF-LIGHT 2.2、WF-BUILDING 1.4、WF-SCENE 2.7。检查既有道路的构图与前后景，保留地理原包、站台、过街、步行网、角色图集和 Unity 工程。未改路线、未新增可交互入口，跳过全量地理提取、离线建模和烘焙。

## 地理和图像证据

- 地政总署 3DPN 2026-09-16、© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)／Geofabrik 香港 2026-12-25，ODbL。沿用[北岸折线与标高](../../../data/blocks/tst-canton-demo/north-walk.json)、[站点和天桥](island.md)、[会展至添马的复算](north-walk.md)。港铁[湾仔](https://www.mtr.com.hk/archive/ch/services/maps/wac.pdf)、[金钟](https://www.mtr.com.hk/archive/ch/services/maps/adm.pdf)、[中环](https://www.mtr.com.hk/archive/ch/services/maps/cen.pdf)街道图供核对街侧和接驳走向，布景按游戏道路弧长摆放。
- [北岸实景索引](north-access.md)中的学院地块 w117088641、w865670733 及 2012、2022 年实景（哈希前缀 bec281df、264c47ca）提供浅色混凝土、窗带和桁架参照。添马 2021 年园路夜景（2bcbfc41）和[康文署公园介绍](https://www.lcsd.gov.hk/tc/parks/tp/index.html)用于判断草坪、园路和灯列关系。[中环 7 号码头索引](star-central.md)中 2026 年立面（e2ea271d）用于提取蓝绿双坡顶、浅色柱、栏杆。
- [港岛侧景](../../../web/src/harbourGardens.ts)及[摆位](../../../web/src/harbourGardensLayout.ts)将上述语汇用在学院附近的侧翼、添马花架和码头外围候座。尺寸、绿化、棚位和旅客活动属美术编排，不能据此认定实际有这些设施。未再分发照片，未增设品牌或车站。

## 实机复核

按每秒 30 次模拟从自动开局推进，1594×1062 侧视，415–663 秒每 4 秒初查，共 63 帧。503 秒处会展宽 65 米，原中心点判定让整面墙挡住画面。[港岛裁切](../../../web/src/islandLayout.ts)改用会展在镜头横轴的投影半宽，仅在前景剔除。再次取同位置，核对 503 秒中环广场、551–555 秒学院转角、579–587 秒添马、623–655 秒码头，另在 20 时复看 503、551、583、627、655 秒。早期花槽、遮棚有边界重叠，已调整间距和铺地。零散路口的纵深与远景仍可精修，未做整区美术验收。

在 web 运行 `node --test tests/harbour-gardens.test.mjs tests/north.test.mjs tests/island.test.mjs tests/admiralty.test.mjs` 通过 12 项，覆盖前后视、两车道、路径、台阶、站口和过街净空。`npx tsc --noEmit` 与 `npx vite build --base=./ --outDir ../.local/refocus/wan-dist` 通过。独立构建、取样截图及日志仅作本地复核。
