# 会展至金钟海滨

2026-12-27 · [第四轮扩图 02](../../06-production/map-expansion.md) · [互动图](../../06-production/island-walks.html) · [50 秒游戏录像](north-walk-validation/north.mp4) · [镜头清单](north-walk-validation/cuts.json)

## 去海边和回程

从广东道按 B 打开「聯程」，选择「會展 → 金鐘海濱 → 尖沙咀」。在尖东登上 H2，乘露天上层到会展。到入口看完港湾道，再从原有行人天桥下到站台。沿港湾道北侧上会展平台，穿过花园，过天桥落到分域码头街。每次到安全岛都能停下，等下一段能走再出发。到添马公园平台向海走到长凳，原路回到分岔处，另一边通向添马公园和金钟站 A。

反向选择「金鐘 → 分域碼頭街 → 灣仔」，从金钟出发，走到海边再回会展，经天桥到湾仔站 A5 乘港铁返回。单独体验步道可在本地游戏地址后加 `?walk=expo` 或 `?walk=expo-return`。前者从会展入口到海边，后者从金钟站 A 经公园回会展。两者均用新游戏，不自动读写保存槽。

| 沿途 | 实机镜头 |
|---|---|
| 从上层看平台，步行从会展外墙下过街 | [H2](north-walk-validation/h2.jpg) · [港湾道](north-walk-validation/entrance.jpg) |
| 雨篷下折返，登上停车场顶花园 | [雨天](north-walk-validation/rain.jpg) · [花园](north-walk-validation/garden.jpg) |
| 在另一层绕到分域码头街 | [天桥](north-walk-validation/bridge.jpg) · [楼梯](north-walk-validation/stair.jpg) · [街侧](north-walk-validation/fenwick.jpg) |
| 经龙合街两座安全岛，在公园选择海边或金钟 | [等灯](north-walk-validation/lights.jpg) · [坡道](north-walk-validation/ramp.jpg) · [平台](north-walk-validation/platform.jpg) |
| 海边午休与日落时回城 | [午休](north-walk-validation/lunch.jpg) · [回程](north-walk-validation/dusk.jpg) |

## 地理和游戏处理

按[行人网与高程复算](../../../references/blocks/tst-canton-demo/north-walk.md)、[门禁及实景](../../../references/blocks/tst-canton-demo/north-access.md)和[分段数据](../../../data/blocks/tst-canton-demo/north-walk.json)核对。原 68 段共约 1,005 米，末 7 段存在短距离高程突变，替换为公园内 5 段。互动图按替换后 66 段约 1,052 米显示，单列 159 米海边支线和会展接驳。时间与开放范围沿用核查当日记录，游戏不能充当现场导航。

沿用已压缩的 H2 路幅和会展步行天桥。入口高 6.6，地面为 0.22，会展侧平台为 3.26。入口下方车道缺少独立公共梯证据，须先回既有楼梯下行。从站台接原候选 v5，保留 v0 至 v5 到车道旁的短支。三处档案梯道在游戏中用四段楼梯，最后一处有转折平台。龙和道档案含隧道，游戏沿用地面行驶的 H2，以架高公园步道隔开车行和人行，未重做地下道路。上述高度都是游戏单位。

龙合街的三段放行和港湾道警示过街按 H2 与对向车辆占用时间判断。游戏以乘车时钟驱动车流，读档时也保持同步。会展避雨、分域码头街值守和 11 点半至 14 点半的晴天午餐均为设计活动。车辆、活动时段和街屋后排不代表实地班次、人员或租户。

## 验收记录

起始提交 `314331e`。主流程 WF-BLOCK 2.1，执行取证、压缩骨架、分层装配和往返复测，调用 WF-HD2D 2.1、WF-BUILDING 1.4、WF-PROPS 1.1、WF-LIGHT 2.1、WF-SCENE 2.6 和 WF-ITERATE 1.1。Three.js 复用当前角色图集和道路模块，新增程序化几何，跳过角色出图、Unity 改造及烘焙。初检会展外墙切入镜头、旧景观侵入平台、护栏横截岔路。调整取景方向、清退重复摆件并按梯口和岔路分段收边，重验相同路线。尚待用户美术验收。

- 在仓库根运行 `python3 scripts/build_north_walk.py --check`。在 web 下运行 `npm run build`、`npm test`，327 项通过。新测试逐段查路面、净空、巴士包围盒、三时段双向存读档、手动过街、一个 H2 周期内两向车流。构建仍有主包体积提示。
- `node tests/route-times.mjs` 分别传 `times`、`wet`、`night`，69 条均跑完。[两条新游历](north-walk-validation/journeys.json)与浏览器全程回放分开计时。用 `node tests/city-walk.mjs 67` 和编号 68 复验[去程过街存档](north-walk-validation/route-67.json)及[回程斜坡存档](north-walk-validation/route-68.json)。均回到文利大厦，浏览器无异常。另以 1180 × 680 跑两个直达入口，各经过 9 段过街，未丢失角色跟踪。按 `node tests/city-film.mjs --north --film --ambience` 和 `node tests/planner-film.mjs --north` 导出，30 帧每秒，游戏环境声。
- 以[骆克道 141 点](lockhart-walk-validation/coverage.json)作为 `node tests/map-coverage.mjs` 参数复测。寻路保留端点拆分和等长通道遍历次序，用邻接表减少搜索开销。[新名单](north-walk-validation/coverage.json)共 148 点、12 个互通区，原有 2,422 对增至 2,496 对，新增 37 × 2 对。加上 7 个新点后合计 2,790 对。逐对双向复测无单向孤例，广东道纯步行仍为 58 点。按 1280 和 390 像素宽度检查互动图全部三个阶段的统计和切换。

可换乘的入口沿用会展 H2 下客站、金钟站 A 和湾仔站 A5。没有新增会展港铁站入口。车窗里的支路、施工区和院内车道只作布景。第三阶段的夏悫道室外绕行仍在调查名单内。
