# 沙田 · 从城门河畔走过沥源桥

[上游往大围](taiwai.md)从沥源桥平台分支，可沿大涌桥、文礼路和城河道天桥抵达大围站 A 外。

2026-12-27 · [扩图 05](../../06-production/map-expansion.md) · [41 秒录像](sha-river-validation/river.mp4) · [分镜](sha-river-validation/cuts.json) · [原始依据与大围比选](../../../references/blocks/tst-canton-demo/sha-river.md)

## 看河面的时间

从广东道按 B，在「聯程」选「沙田 → 城門河畔 → 瀝源橋」。经港铁到沙田站 A3，走过新城市广场和大会堂，从[沙田公园](sha-river-validation/park.jpg)到河畔。近岸的支路适合看[晨跑](sha-river-validation/runners.jpg)、[放学等人](sha-river-validation/school.jpg)和[雨天折返](sha-river-validation/rain.jpg)。回到桥头，上楼梯，过[沥源桥](sha-river-validation/bridge.jpg)。太阳将落时，桥拱之间能看到[水面的光](sha-river-validation/sunset.jpg)和经过的划艇。从[东岸楼梯](sha-river-validation/stairs.jpg)下来，终点是[大涌桥路河畔](sha-river-validation/east.jpg)。

要走完整来回，从广东道选「大涌橋路河畔 → 瀝源橋 → 紅磡」，过河后再走回西岸，乘东铁到红磡接[H1](sha-river-validation/returning.jpg)到文化中心，步行回文利大厦。预览 `?walk=river` 是工作日放学后从城门河畔走到对岸，`?walk=river-return` 在傍晚沿反向走。可比较[夜间桥灯](sha-river-validation/night.jpg)。

## 能走的范围

[地理派生](../../../data/blocks/tst-canton-demo/sha-river.json)从同一公园端点到近岸折返点、东桥头、东岸散步终点分别约 74、172、270 米。三者共享路段。模型将两端楼梯和桥面两段坡分开，按高度让下方单车经过。下层跑道和单车径只供观看。已排除限时边的新段可往返，既有公园内一段有 06:30–23:00 的档案时段，游戏暂未模拟该园门开关。夜间画面只呈现游戏场景。

前往大围站 A 外的备选路径约 3.00 公里，避开限时路段后约 3.57 公里。两条都有尚待实测的过街和梯道，此轮保留调查结果。东铁沿途经过的车站没有新增下车点。

[全图连通](sha-river-validation/coverage.json)共 165 点、11 区、3,940 对，新增 4 × 3 + 3 = 15 对。沙田站外同区 7 点，从广东道乘车抵达。广东道纯步行 63 点。[去程](sha-river-validation/route-73.json)在西岸斜坡重进，[往返](sha-river-validation/route-74.json)在东岸楼梯重进，均到达预定终点。常规测试 339 项，75 条联程[三个时段](sha-river-validation/journeys.json)均通过。

## 执行记录

起点 76430fd。WF-BLOCK 2.1 调用 WF-HD2D 2.1、WF-PROPS 1.1、WF-SCENE 2.6、WF-LIGHT 2.1、WF-ITERATE 1.1。按 3DPN 及 OSM 核验桥头、上下层与河岸，复核遮挡、活动时段和往返。沿用 Three.js 既有楼群、角色与轨道交通，跳过 Unity、商户和角色重制。用户美术验收待定。

运行 `scripts/build_sha_river.py --check`。在 web 下运行 `node --test tests/shaRiver.test.mjs`、`node tests/city-walk.mjs 73` 和 74，以及 `node tests/city-film.mjs --river --review`。
