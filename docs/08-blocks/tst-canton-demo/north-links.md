# 九龙往大围 · 第五轮联程复验

开局自动走向 H2，想试新线可在步行时按 B，进入「聯程」选择「深水埗 → 旺角東 → 大圍」。九巴 2 号先到旺角，步行过太子、界限街和鸭寮街，在深水埗站 C2 外折返。经弼街进旺角东站 B，在 1 号月台乘东铁到沙田，从 A3 出站穿过新城市广场。经沙田公园、沥源桥和大涌桥走到上游，穿过行人隧道，抵达大围站 A 外。整段约 25 分钟，不计跳过的候车时间。可点 1× 提速。到达后按 P 会规划公共交通接回 H2。

## 四条联程

| 选择行程 | 途中可检查 | Chrome 读档位置 |
|---|---|---|
| 旺角東 → 沙田 → 紅磡 | [B 口站厅、下行楼梯、1 和 3 号月台](mkk.md)，回程从红磡转 H1 到广东道 | [旺角东楼梯](north-links-validation/77.json) |
| 太子 → 鴨寮街 → 深水埗 | [太子站 B2 外到深水埗站 C2 外](ssp.md)，沿线 13 段过街 | [界限街过街途中](north-links-validation/78.json) |
| 沙田公園 → 大涌橋 → 大圍 | [城门河上游](taiwai.md)，七段高差和三处过街 | [行人隧道](north-links-validation/79.json) |
| 深水埗 → 旺角東 → 大圍 | 从广东道连续经过三段，换乘一次东铁 | [过街后续行到大围](north-links-validation/80.json) |

在游戏网址后加 `?walk=mkk` 从旺角东 B 口进站，`?walk=mkk-return` 从沙田乘东铁回花园街。用 `?walk=ssp` 从太子走到深水埗，`?walk=taiwai` 从沙田公园走到大围，两条也可加 `-return` 反向走。预览不覆盖存档。深水埗和大围只开放站外，不能从这两个站口乘车。旺角东仅 B 口和主线两向月台开放。

## 步行与乘车分开统计

[同名地点前后比较](north-links-validation/coverage.json)沿用文利大厦附近的手动出生点。可步行往返的标记点从 63 增至 73，沙田组从 7 增至 13。地图共 188 个地点，11 组，4,712 对可双向步行。原有 172 个地点之间的 3,980 对双向步行全部保留，未发现单向例外。旺角东与沙田由列车连接，两组独立统计。预设从 77 增至 81，手动出生点可启动 60 条。

上游选线重新检查了原先排除的行人隧道，单独核对其两端三维节点后才纳入。沿用旧桥平台，调整栏杆开口、亭子和树列。深水埗街市替换了部分旧车窗背景。街道活动按时段和天气编排。站口位置、测绘记录与游戏内压缩尺度详见各段档案，不作为实地导航依据。

## 同一构建复验

从 `8e04ac9` 分工，合并到 `1b589fb` 后的 `d4438fc`。采用 WF-BLOCK 2.1、WF-HD2D 2.1、WF-LIGHT 2.2、WF-ITERATE 1.1 和 [WF-SCENE 2.7](../../../workflows/10-hd2d/scene-assembly-validation.md)。本次新增合并后检查，单条预览之外还要穿过所有新接缝，运行同一存档及巡游接管。输入为地政总署 3D 行人网络、OSM 提取、港铁站图、现有 Three.js 图集。未改 Unity，未新增音频素材，未做实体手机性能评审。技术检查通过，街景风格待玩家确认。

1. 在根目录用带 osmium 的 Python 运行 `scripts/build_ssp.py --check` 和 `scripts/build_taiwai_walk.py --check`，派生 JSON 与归档一致。
2. 在 web 目录运行 `npm run build`、`npm test` 和 `npm run autoplay`。使用 `node tests/north-links.mjs` 在 Chrome 从六个预览入口走完全段。两片新街区之间的[双向自由行](../../../web/tests/north-links.test.mjs)在旺角东楼梯存读后继续，抵达各自终点再接回 H2。
3. 运行 `npm run city-walk -- 80`，同样复验 77、78、79。另回放原有 71、73、74。浏览器按真实菜单选线、存档、刷新、读档，记录游戏状态及落点。固定步长回放用于功能验证，帧数不表示帧率。
4. 分别运行 `node tests/route-times.mjs times`、`node tests/route-times.mjs wet`、`node tests/route-times.mjs night`。81 条行程均可在[日间](north-links-validation/times.json)、[雨天](north-links-validation/wet.json)和[夜间](north-links-validation/night.json)完成。运行 `node tests/map-coverage.mjs ../docs/08-blocks/tst-canton-demo/long-journeys-validation/coverage.json` 复算步行图。
