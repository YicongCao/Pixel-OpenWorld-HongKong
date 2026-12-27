# 湾仔搭叮叮 · 莊士敦道五站

2026-12-27 · [第二轮 04](../../06-production/city-next.md) · [双向实录](tram-ride-validation/tram.mp4) · [实景和乘降依据](../../../references/blocks/tst-canton-demo/tram-ride.md)

组合行程有两种走法。两条都可从广东道出发和返回。

- **修頓 → 東行電車 → 藍屋**　从湾仔站 A3 步行到修顿看台，在[卢押道 41E](tram-ride-validation/luard.jpg)候车。后门上车，上楼，先[朝车尾方向回望](tram-ride-validation/back.jpg)，再向前看[太原街口](tram-ride-validation/road.jpg)。经[柯布连道 43E](tram-ride-validation/stop.jpg)，在菲林明道 45E 下车。逛湾仔街市和[蓝屋](tram-ride-validation/blue.jpg)，经利东街转港铁。
- **柯布連道 → 西行電車 → 和昌大押**　从[56W](tram-ride-validation/west.jpg)乘车到 58W，途中可看[雨夜的修顿球场](tram-ride-validation/night.jpg)，落车后抬头看[和昌大押](tram-ride-validation/pawn.jpg)。西行两站与东行没有一一对应关系。

手动玩法可在步行目的地选择出发站编号，到后门位置按空格。候车时可改坐下层或快进至进站前。车上按 V 轮换窗边视角和车外跟拍，用 Q、E 转头。41E 发车后可按「43E 落車」，在 43E 逛完后按 B 续乘。自动行程会主动[走到车头](tram-ride-validation/down.jpg)、示意拍卡、从[前门下车](tram-ride-validation/door.jpg)。不结算车资。

## 复用和修订

开始于 `a96933c`，预核对自 `7a5da14`。WF-BLOCK 2.1 调用 WF-PROPS 1.1、WF-SCENE 2.3、WF-LIGHT 2.1 和 WF-ITERATE 1.0，复用[原有轨道和车辆](wan-chai.md)。原轨槽、轮轴、双车调度、站岛和路口仍在同一世界中运行。新接站岛、楼梯和乘客状态，不重建街区或导入 Unity 资产。

- 保留原先的四条完整过街线，新接六段，包括两方向柯布连道站之间的连接。车道和轨槽不能手动切入。41E 的实景为警示过路，游戏保留过街保护时窗。西行站牌与站棚资料存在差异，58W 保留露天等候。原有模型涂装和车号是游戏样板。
- 90 秒游戏车次周期，每站 10 秒。两名原有乘客先行，白帽占用独立的后门时段和座位。楼下地板 0.432、楼上 2.556 游戏米。按车辆坐标恢复[楼梯](tram-ride-validation/above.png)、[走道](tram-ride-validation/aisle.jpg)、[座位](tram-ride-validation/west-above.png)，不重置班次。4.4 存档兼容 4.1 至 4.3。
- 原始 43E 站岛镜头在车身背后。改为从站台外侧看车，登车时剖开近侧外壳并切走遮挡棚顶。回望时邻座太靠近，已调开座位和窗边机位。和昌大押在 41E 后方，开车后很快远离，只能短暂看见这一带的骑楼，近看招牌用西行落客后的步行段。上车楼梯仍采用侧视剖面与行走帧，美术效果待评。

## 验证

先跑东行两段和 43E 提前下车，后接西行。两方向各 10 次乘降，覆盖候车、错过一班、车门放行、上楼、车内坐席、下楼、前门、双车交会与雨天。另验原来的无干扰过轨。见[站岛检查](../../../web/tests/tramIsland.test.mjs)与[乘车检查](../../../web/tests/tram-ride.test.mjs)。从真实菜单开始的[东行](tram-ride-validation/run.json)和[西行](tram-ride-validation/west-run.json)分别在楼梯和座位刷新后抵达文利大厦。

在 web 目录执行 `npm run build` 和 `npm test`，246 项通过。`node tests/route-times.mjs times`、`wet`、`night` 验证 61 条预设共 183 趟，其中 39 条能从出生点起步。运行 `npm run city-walk -- 59`、`60` 复验浏览器读档。`node tests/city-film.mjs --tram --review` 检查 44 个位置各两种光照天气，`--tram --film` 输出静音选段。
