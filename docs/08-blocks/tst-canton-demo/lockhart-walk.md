# 铜锣湾波斯富街至湾仔菲林明道

2026-12-27 · Three.js · 基线 `b99cc4d` · [63 秒实机录像](lockhart-walk-validation/lockhart.mp4) · [港岛开放与候选路线](../../06-production/island-walks.html) · [步行路线详图](../../../data/blocks/tst-canton-demo/lockhart-walk.svg)

## 先走一遍

从波斯富街过谢斐道口，转入骆克道北侧。在坚拿道天桥下等车辆通过，横过马路后沿南侧店铺向西。过马师道、杜老志道，在史钊域道转弯，穿过轩尼诗道的两幅车道和安全岛，沿庄士敦道北侧过谭臣道，到菲林明道。反向也能走通。

本机启动 [Web 版本](../../../web/README.md)后，给网址加 `?walk=lockhart` 从波斯富街开始，或用 `?walk=lockhart-return` 从菲林明道开始。两条链接分别在午间和傍晚开走，沿用自动步行与取消操作，不读取或改写存档。默认入口仍在广东道。按 B →「聯程」可完整体验以下两程。

| 选择 | 接驳和终点 | 运行记录 |
|---|---|---|
| 銅鑼灣 → 菲林明道 → 藍屋 | 尖东乘 H2 到伊利莎伯大厦，步行穿过新街，沿湾仔道、太原街、交加街和湾仔街市走到蓝屋 | [65 号回放](lockhart-walk-validation/route-65.json)在桥下过街中存读档，恢复后抵达蓝屋 |
| 修頓 → 菲林明道 → 銅鑼灣 | 港铁到湾仔，步行至修顿和 41E 卢押道，上电车二层，到 45E 菲林明道下车。反向走新街至铜锣湾站 C，乘港铁回尖沙咀 | [66 号回放](lockhart-walk-validation/route-66.json)在轩尼诗道过街中存读档，恢复后返回文利大厦 |

45E 是当前东行可乘段的终点，在游戏里只能落客。步行至菲林明道可继续走向街市，坐车看这一站请选择第二程。桥上汽车和路边送货车均为环境车辆。未新增公交或港铁服务。

## 街道、人物与证据

| 地点 | 实机观察 | 依据与取舍 |
|---|---|---|
| [H2 上层](lockhart-walk-validation/h2.jpg) → [坚拿道东](lockhart-walk-validation/canal-east.jpg) → [桥底](lockhart-walk-validation/canal.jpg) | 原有过海站点接入新路。桥下分辨南北路缘、单车栏缺口、公厕和侧道。视线经过上方梁架时仅移开近侧构件 | [地理来源](../../../references/blocks/tst-canton-demo/lockhart-walk.md)和[历史实景](../../../references/blocks/tst-canton-demo/lockhart-street.md)分别核对。桥上无步行入口 |
| [午间取餐](lockhart-walk-validation/lunch.jpg) → [马师道等灯](lockhart-walk-validation/marsh.jpg) → [送货](lockhart-walk-validation/delivery.jpg) | 外卖袋从店员交给客人，后到者补位。早上司机从停靠的货车把板材交到平板车，店员从路缘提回店内 | [活动时段与复验](../../../references/blocks/tst-canton-demo/lockhart-life.md)。工作节奏、货物、等候人数均为设计，不模拟车辆驶入驶离 |
| [下班会合](lockhart-walk-validation/rain.jpg) → [弧角楼](lockhart-walk-validation/stewart.jpg) → [雨夜](lockhart-walk-validation/night.jpg) | 在檐下收伞，出门带公文袋，与同伴错身。24 幅街屋、市政大厦和侧街回折面分批绘制，门廊和楼上住户分时亮灯 | [街屋来源](../../../references/blocks/tst-canton-demo/lockhart-front.md)。楼名与商户分开处理，只做临街外观和可见陈设。未核实的商户留空 |
| [安全岛](lockhart-walk-validation/island.jpg) → [东行电车](lockhart-walk-validation/tram.jpg) | 在窄岛上重新判灯，经长岛转向庄士敦道，岛上行人等下一轮绿灯。过轨仍须走旧站岛专用路径 | [路网实现](../../../web/src/lockhartLayout.ts)。5 处灯控、6 处无独立灯控，车流与灯相用游戏时钟。手动和自动过街共享等待条件 |

## 覆盖统计

[118 段、138 顶点的测绘步线](../../../data/blocks/tst-canton-demo/lockhart-walk.json)全长约 996.33 米，复用两端既有通道后，中间新增段对应约 881.74 米。真实坐标、高程和运行时分开保留。两端间在游戏内实际走约 428.58 个场景单位，包含既有接段。全程不登高架，站岛支线另计。

| 口径 | 原版 | 本版只算旧名单 | 本版全量 |
|---|---:|---:|---:|
| 寻路地点 | 134 | 134 | 141 |
| 铜锣湾与湾仔互通 | 3 和 27 两组 | 30 | 37 |
| 全图步行互通区 | 14 | 13 | 13 |
| 双向可步行地点对 | 2,110 | 2,191 | 2,422 |
| 从广东道可往返地点 | 58 | 58 | 58 |
| 从广东道可启程的联程 | 44 / 65 | 44 / 65 | 46 / 67 |

[上轮报告](map-expansion-validation/coverage.json)和[本轮全图报告](lockhart-walk-validation/coverage.json)分别保留原名单与新增点。旧地点新增 3 × 27 = 81 对。新设骆克道、坚拿道天桥底、马师道、杜老志道、史钊域道、轩尼诗道安全岛和谭臣道，又增加 7 × 30 + 21 = 231 对。含出生点共 142 个节点，20,164 次查询，单向例外和组间例外为零。旧地点与旧预设没有移除或从出生点失联。这些数据只衡量地点互通，跨海仍需交通工具。

## 工作流和回归

主流程 WF-BLOCK 2.1。执行选区、户外地面路径与 45E 独立支线核对、游戏压缩映射、街墙及道具建模、街道生活、回程和交付。子流程 WF-HD2D 2.1、WF-BUILDING 1.4、WF-PROPS 1.1、WF-SCENE 2.5 → 2.6、WF-ITERATE 1.1、WF-LIGHT 2.1。输入为 2026-09-16 地政总署 3DPN、2026-12-25 OSM 香港归档、旧版过海和电车街区及上述实景。保留现有 Web 相机、昼夜、雨、角色图集及动态照明。用实例化几何与程序材质，跳过概念图、重新绘制角色、离线网格导入、Unity 烘焙与全港重新提取。未做全线逐铺测量或最终美术验收。

第一轮桥底被旧海旁远景占用，史钊域道转角被旧车窗楼群挡住。检查头部到镜头的射线和实际三角形后，在两套旧地块生成流程中预留沿线空间，保留其余地块的随机顺序。修正手推车轮与装卸坡道重叠、移动挡住交接的灯杆，并复验同机位。复用方法已写进 [WF-SCENE](../../../workflows/10-hd2d/scene-assembly-validation.md)。

- 在根目录运行 `python3 scripts/build_lockhart_walk.py --check`、`python3 scripts/draw_lockhart_walk.py --check`，再用 `python3 scripts/build_island_walk_map.py` 重建互动图。原始包、依赖和字节摘要见地理来源。
- 在 `web/` 运行 `npm run build` 和 `npm test`。323 项通过，其中 [道路测试](../../../web/tests/lockhart.test.mjs)和[活动测试](../../../web/tests/lockhartLife.test.mjs)各 6 项。沿步道及过街两肩每隔至多 0.12 个单位检查支撑和净空，另验两股电车、过街车流、站口及手推车。双向逐处走完 11 次过街，在车流或信号限制时检查手动等待，自动走每处时读回存档。
- 用 `node tests/map-coverage.mjs ../docs/08-blocks/tst-canton-demo/map-expansion-validation/coverage.json` 复算。运行 `node tests/route-times.mjs`，再分别传 `wet`、`night`，三次各完成 67 程。[新联程耗时](lockhart-walk-validation/journeys.json)剔除快进候车，约 11 分 52 秒及 10 分 36 秒。
- 用 `node tests/city-walk.mjs 65` 和 `66` 通过 Chrome 正式菜单开启，保存、刷新、恢复，两程都抵达终点。另用 `node tests/planner-play.mjs` 核对自选与中断恢复。两个直达入口均在 Chrome 实走，角色保持在镜头跟踪范围。封装预览仅支持本页临时存档，普通本机浏览器可持久保存。
- 用 `node tests/city-film.mjs --lockhart --review` 留档 55 个机位。用 `node tests/city-film.mjs --lockhart --film --ambience` 和 `node tests/planner-film.mjs --lockhart` 输出[15 个片段](lockhart-walk-validation/cuts.json)，1280 × 720、30 fps、1,890 帧、48 kHz 双声道。镜头有剪接，分时重放白天、雨夜、巴士和电车。录音只含游戏环境声。

## 短时帧检查

Chrome，1152 × 648，在新街直达网址附加 `&inspect`，保持 1×。游戏时间超过 5 秒后按 `requestAnimationFrame` 的时间戳连续采样 42 秒，经过骆克道入口、桥下和午市店面。[原速样本](lockhart-walk-validation/frames.json)共 2,521 帧，平均约 60 fps，P95 为 16.7 ms，P99 为 16.8 ms，超过 50 ms 的帧为零。角色跟踪未中断。

另跑 `node tests/street-soak.mjs --quick` 核查默认广东道。20 秒 1,201 帧，平均约 60 fps，P95、P99 均为 16.8 ms，超过 50 ms 的帧为零。广东道的 P95 比项目短测目标 16.7 ms 高 0.1 ms，未达到该项。短测只代表本机本次采样，尚未执行全程长时压力测试。

下一段按[扩图计划](../../06-production/map-expansion.md)先核会展港湾道入口至添马公园。互动图将候选段和已通行段分开显示。
