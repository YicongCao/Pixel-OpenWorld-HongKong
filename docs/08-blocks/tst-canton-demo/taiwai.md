# 城门河上游到大围站 A 外

[路线依据](../../../references/blocks/tst-canton-demo/taiwai.md) · [地理数据](../../../data/blocks/tst-canton-demo/taiwai-walk.json) · [整条联程](north-links.md)

用 `?walk=taiwai` 从沙田公园出发，踏上沥源桥，在对岸平台改走上游楼梯，经大涌桥和行人隧道前往文礼路。沿城河道天桥过明渠，经过大围游乐场后到村南道。用 `?walk=taiwai-return` 清晨从 A 口折返。大围仍是东铁途经站，这一版只走到站外。回程可在沙田 A3 入站，坐东铁到旺角东。

| 地段 | 实机可检查的细节 |
|---|---|
| [上游楼梯](taiwai-validation/take-00.jpg)与[晨跑](taiwai-validation/take-01.jpg) | 改造桥头栏杆开口，原有下游路径与上游共用平台。晨跑同伴在转弯处相互等候。 |
| [大涌桥](taiwai-validation/take-02.jpg)与[行人隧道](taiwai-validation/take-03.jpg) | 桥面高于水面。过公路时沿坡道进入绿色墙砖通道，镜头剖开近侧遮挡。 |
| [博物馆](taiwai-validation/take-04.jpg)、[游乐场](taiwai-validation/take-05.jpg)与[城河道天桥](taiwai-validation/take-06.jpg) | 访客在馆前停留，学生放学后在球场外等人，下雨时球场活动暂停。博物馆只制作外观。 |
| [傍晚站前](taiwai-validation/take-07.jpg)与[雨中回家](taiwai-validation/take-08.jpg) | 通勤者从门口分批走出来，雨天撑伞。活动时段为游戏编排。 |

## 实施记录

并行制作从 `8e04ac9` 开始，合并版 `d4438fc`。WF-BLOCK 2.1 调用 WF-HD2D 2.1、WF-SCENE 2.6、WF-ITERATE 1.1 和 WF-LIGHT 2.2。先核对上下层及三维路径，分开保存[舞台锚点](../../../web/src/taiWaiLayout.ts)与来源。再用 Three.js 制作[步道、楼梯和水面](../../../web/src/taiWai.ts)、[沿街立面](../../../web/src/taiWaiFront.ts)与[居民活动](../../../web/src/taiWaiLife.ts)。复用角色图集、铺装、天气与声景。无需重建 Unity，不引入新的商户或品牌。楼梯踏步、河宽及建筑高度有取景调整，尚待美术确认。

首轮发现桥尾原有栏杆、亭子及树列占用上游出口。调整后复测两条旧联程和新路，保留上下行的同层落脚。全段游戏步行约 854 单位，有 7 段高差、3 处过街，隧道地面为 −2.1。按游戏节点换层，不能从正上方直接进入。游戏长度与地图测绘长度分开记录。

在 web 下运行 `node --test tests/taiWai.test.mjs`。五项检查包括地理来源、双向实走与读档、三档方向视线、支撑和净高、不同天气活动。用 `npm run build` 后执行 `node tests/city-film.mjs --taiwai --review` 复拍九个位置，取景定义在[镜头脚本](../../../web/tests/taiwai-cuts.mjs)。用 `npm run city-walk -- 79` 复查[联程与隧道读档](north-links-validation/79.json)。本记录只覆盖可达走廊，未逐栋复原河谷和住宅内部。
