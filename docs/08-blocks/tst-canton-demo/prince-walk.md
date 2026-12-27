# 旺角东站外、花园街排档和太子

2026-12-27 · [扩图 04](../../06-production/map-expansion.md) · [41 秒录像](prince-walk-validation/prince.mp4) · [分镜](prince-walk-validation/cuts.json) · [资料和实景](../../../references/blocks/tst-canton-demo/prince-walk.md)

## 从广东道上车

按 B 进入「聯程」，选「尖沙咀 → 旺角東 → 太子」。从文利大厦步行至中间道，乘[九巴 2 号](prince-walk-validation/bus.jpg)往旺角。走到旺角站 E2，再沿花园街转入[亚皆老街天桥](prince-walk-validation/argyle.jpg)。沿[上行扶梯](prince-walk-validation/ascent.jpg)往联运街，过总站平台到[旺角东站 B 外](prince-walk-validation/station.jpg)。折回分岔口乘[另一组扶梯下行](prince-walk-validation/descent.jpg)，从斜道落到[弼街](prince-walk-validation/bute.jpg)。

沿太子道西过安全岛，转入花园街北段的[早市](prince-walk-validation/morning.jpg)，从原路出市抵达[太子站 B2 外](prince-walk-validation/prince.jpg)。从这里选「太子 → 花園街 → 尖沙咀」，反向走到旺角后乘 2 号回广东道。傍晚能看到[收档](prince-walk-validation/packing.jpg)和[夜间天桥](prince-walk-validation/evening.jpg)。周末收档比平日迟一小时，时段为游戏设计。

- 预览 `?walk=prince` 从旺角站 E2 直达太子站 B2 外。`?walk=prince-return` 反向走。直行时略过站前和排档两条折返支路，联程包含两处。
- 新增两处站口均仅限室外。旺角站 E2 仍可进站。2 号为有顶双层巴士，乘露天上层可在原有观光线体验。
- [数据](../../../data/blocks/tst-canton-demo/prince-walk.json)分别保留了往返方向，亚皆老街至总站一段为 553.73 / 555.66 米，总站至太子一段为 676.35 / 679.98 米。花园街另有单程 56.24 米的支路。地理长度含部分折返，实机按街区空间压缩。新段 11 条过街边有 5 条采用模拟灯时，其余观察通行。

## 复验与边界

[连通结果](prince-walk-validation/coverage.json)共 162 点、11 区、3,925 对。广东道步行区从 58 增为 63 点，增加 58 × 5 + 10 = 300 对。新增五点为亚皆老街天桥、旺角东站 B 外、弼街、花园街排档、太子站 B2 外。原有交通换乘和车窗沿线另计。

[去程](prince-walk-validation/route-71.json)和[回程](prince-walk-validation/route-72.json)均在扶梯途中重载成功。预览两向实跑各经 12 次过街，含既有旺角路段。另有[三种时段](prince-walk-validation/journeys.json)复验。镜头复核时发现清晨推车动画以负数世界坐标查找帧，已改为累计移动距离，并逐帧覆盖早晚两次装卸演出。336 项测试及 73 条联程三轮均通过。

起点 39c9bba。WF-BLOCK 2.1 调用 WF-HD2D 2.1、WF-BUILDING 1.4、WF-PROPS 1.1、WF-SCENE 2.6、WF-LIGHT 2.1、WF-ITERATE 1.1。按归档行人网和 OSM 站口校对后处理有向扶梯、街边立面、桥下净空、人物遮挡和分时活动。复用 Three.js 角色图集和既有交通，不重做角色或运行 Unity。用户美术验收待定。

用 `scripts/build_prince_walk.py --check` 复算。web 下运行 `node --test tests/prince.test.mjs`、`node tests/city-walk.mjs 71` 和 72，画面用 `node tests/city-film.mjs --prince --review`。
