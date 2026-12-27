# 中环至金钟 · 周日遮打道

2026-12-27 · [扩图 03](../../06-production/map-expansion.md) · [港岛北岸互动图](../../06-production/island-walks.html) · [42 秒实机录像](chater-walk-validation/chater.mp4) · [分镜](chater-walk-validation/cuts.json)

## 从海上来，穿过周日的街心

在广东道按 B 进入「聯程」。选「天星小輪 → 遮打道 → 金鐘」，从尖沙咀过海，在中环 7 号码头上天桥。经中环站 A、毕打街和雪厂街进入遮打道，沿花园走到红棉路天桥。沿桥上第二段楼梯登高，再从金钟道下到德立街。过夏悫道天桥抵达金钟站 A，搭港铁返回。反向选「金鐘 → 遮打花園 → 天星小輪」。

直接看街景可用 `?walk=chater`，周日中午从中环站 A 出发。用 `?walk=chater-return` 在平日傍晚从金钟站 A 走到中环 7 号码头。两者均从新游戏开始，保留原有存档。

| 地点 | 实机画面与观察 |
|---|---|
| [毕打街](chater-walk-validation/pedder.jpg)与[遮打道](chater-walk-validation/lunch.jpg) | 路口转入街心，周日 07:00 至午夜移除行人区车流。晴天相聚用餐，雨天及晚间换位，20:30 后撤席。游戏周历暂未接入公众假期 |
| [旧最高法院](chater-walk-validation/court.jpg)与[遮打花园](chater-walk-validation/garden.jpg) | 廊柱、穹顶与小径相互遮挡，留出人物和过路标志的视线 |
| [红棉路](chater-walk-validation/cotton.jpg)与[上层](chater-walk-validation/upper.jpg) | 两段桥面高度 6.60 和 9.57 是场景相对高度。近侧护栏按机位处理，楼下仍可通行 |
| [德立街雨天](chater-walk-validation/drake.jpg)与[夏悫道](chater-walk-validation/harcourt.jpg) | 从街面走折返梯上桥。天黑后仍可沿室外通道到站 |
| [晚间折返](chater-walk-validation/night.jpg)与[渡轮](chater-walk-validation/ferry.jpg) | 平日晚间车行恢复，原有天桥通往码头 |

## 道路依据与结果

[沿线档案](../../../references/blocks/tst-canton-demo/north-walk.md) · [入口检查](../../../references/blocks/tst-canton-demo/north-access.md) · [街面与时段](../../../references/blocks/tst-canton-demo/chater-front.md)

原 99 段候选经过档案标有 09:00–17:00 的海富中心。替换为夏悫道室外走法，110 段加 3 段接驳，合约 1,172 米。6 处资料梯道中，首处仅约 0.19 米落差，以路缘触觉带表现。其余按平台拆成 6 段可走梯道，全程有 11 处独立过路。街区沿既有站口缩放，里程取自资料。旧中环楼体原先挤占天桥楼梯，调整后一起检查净空。

- [正向](chater-walk-validation/route-69.json)与[反向](chater-walk-validation/route-70.json)在浏览器完成联程，楼梯或过路中读档后继续。另测[三个时段](chater-walk-validation/journeys.json)和手动过路。
- [连通结果](chater-walk-validation/coverage.json)共 157 个地点，11 个步行区，3,625 对互通地点。原 148 点中增加 46 × 7 对。新增 9 点后，北岸共有 62 点。广东道同区仍为 58 点。西九回归名单依 7a5da14 的 118 个名称固定，防止插入地点改变比较样本。
- 从 web 运行 `node --test tests/chater.test.mjs`、`node tests/city-walk.mjs 69` 和 70，画面用 `node tests/city-film.mjs --chater --review`。归档路线由 `scripts/build_north_walk.py --check` 核对。

## 执行记录

起点 c563b34。WF-BLOCK 2.1 调用 WF-HD2D 2.1、WF-BUILDING 1.4、WF-PROPS 1.1、WF-SCENE 2.6、WF-LIGHT 2.1 与 WF-ITERATE 1.1，按本轮共用 north-walk 数据、入口调查及实景记录处理地形、过路、立面、时段、净空和往返复验。沿用 Three.js、角色图集与既有交通，不重做角色或运行 Unity。暂未开放楼内捷径，未作用户美术验收。
