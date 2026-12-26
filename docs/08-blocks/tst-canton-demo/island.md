# 过海到港岛 · 巴士去，港铁回

2026-12-27 · 远二 · 起始提交 `41a4c3f` · [前段九龙](kowloon.md) · [运行方法](../../../web/README.md)

## 两种走法

在文利大厦按 B 选「聯程 → 尖東 → 灣仔 → 中環碼頭」，选露天后排。白帽会步行到尖东，跟车经红磡和红隧去铜锣湾、湾仔，最后在中环下车。天桥可以望见七号码头，另一边经商业平台和交易广场到中环站 A 口。坐荃湾线回尖沙咀，沿海防道走回店门。按 Q、E 向两边看，按 V 换机位。在海底也能暂停、保存和恢复。

第二次选「銅鑼灣 → 灣仔會展 → 金鐘」。从 A1 到金钟换港岛线，出铜锣湾 C 口沿波斯富街到巴士站，坐 H2 到会展。从港湾道上桥，经柯布连道到湾仔 A5，乘港铁到金钟，经海富中心一侧去添马公园。可先按 Esc 换成黄昏和雨天，建议坐有盖前排观察雨篷下的人。

## 实际开放边界

- [原方向与红隧](../../../references/blocks/tst-canton-demo/cross-harbour.md)按运输署 8221 方向 1 和 11 月 1 日城巴归档，半岛酒店至中环码头 13 站 12 段，首站只上、尾站只落、中间 11 站可上下。尖东以后依次为红磡海隧转乘站、伊利莎伯大厦、香港会议展览中心和中环码头。两岸车身、座椅和人物同一连续位置，洞内天光、风雨和反射声随洞口距离变化。车道中心游戏最低 y 为 −9.2，采样最大坡度约 5.7%，全遮盖约 107 个城市秒。均为游戏量，不是海底工程参数。
- [铜锣湾、湾仔和中环](../../../references/blocks/tst-canton-demo/island.md)分别保留真实街侧、站口、步行平台及楼梯。中环码头、午休和下班有不同客流。会展活动日的入口、散场人群与雨天有盖桥流量可作对照。海堤、普通街楼、巴士沿途背景、[摩天轮](../../../references/blocks/tst-canton-demo/sightseeing.md)和海面为观看层。未建出入口的连续路面限车上观看，天星小轮与摩天轮不可乘。
- [铁路和金钟](../../../references/blocks/tst-canton-demo/rail-models.md)新增中环、金钟、湾仔和铜锣湾。荃湾线与港岛线可在中环或金钟付费区内换乘。尖沙咀和尖东仍需出闸步行。闸内过程和行驶时间压缩，常客流、显隐和站台只模拟当前观察范围。平行的[四条其他观光线对照表](../../../data/blocks/tst-canton-demo/sightseeing.json)供后续逐段开通。

## 验证记录

执行 `scripts/build_cross_harbour.py --check` 复算归档、`scripts/build_sightseeing.py --check` 及带原快照复算。独立导出暂存版本运行 `npm test`，71 项通过，`npm run build` 通过。首轮发现高架下空档、靠岸楼体侧面过平、相邻匝道误入隧道、海墙尾端与树冠侵入行车包络。修订路面层、转角橱窗、隧道触发范围和净空后，重测包括实例变换在内的全宽车道、行人层和站口。

[两次往返逐秒记录](island-validation/round-trip.json)由 Chrome 159.0.8154.113 在 1280×720 运行 `npm run island`，经普通菜单选座、途中存读档并改天气。6 倍速，263.1 秒完成两次往返，计入等车快进共 3340.1 城市秒，2 次 H2、4 次港铁行程。共 29 个检查点、260 个逐秒样本，无脚本及请求错误。含并行回归和截屏平均每秒 60.0 帧，超过 100 毫秒的帧共 1 次，最长 133.3 毫秒。此数仅供本机回归。保留部分场景的薄侧墙、天桥外空场及远景雾带待继续精修。

[露天上层穿越红隧](island-validation/deep.png) · [伊利莎伯大厦](island-validation/elizabeth.png) · [中环码头与摩天轮](island-validation/star.png) · [中环天桥](island-validation/bridge.png) · [金钟换乘](island-validation/change.png) · [雨中有盖座](island-validation/rain.png) · [柯布连道](island-validation/obrien.png) · [添马公园](island-validation/tamar.png)

主流程 WF-BLOCK 2.1，子流程 WF-HD2D 2.1 浏览器分支、WF-BUILDING 1.4、WF-CHAR 2.0 角色复用、WF-PROPS 1.1、WF-SCENE 1.5、WF-LIGHT 2.0 与 WF-ITERATE 1.0。按 WF-MAINTAIN 1.0 将全部环境加入后再扫全宽净空、连续入洞与存读档的检查写入 WF-SCENE 1.6。沿用锁定的 Three.js 和图集，未另制概念图，未改 Unity 或重烘光照。美术及节奏仍待玩家验收。
