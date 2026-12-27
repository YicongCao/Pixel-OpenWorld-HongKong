# 两条长线 · 浅水湾与机场到迪欣湖

2026-12-27 · [第四轮扩图 06](../../06-production/map-expansion.md) · [43 秒浅水湾录像](long-journeys-validation/beach.mp4) · [52 秒机场与湖畔录像](long-journeys-validation/airlake.mp4)

## 从广东道乘观光巴士去海边

在广东道按 B 进入「聯程」，选「淺水灣 → 麗海堤岸路 → 尖沙咀」。经港铁到海洋公园，乘 [H3 露天上层](long-journeys-validation/deck.jpg)。到[浅水湾车站](long-journeys-validation/h3.jpg)下车，等[行人灯](long-journeys-validation/signal.jpg)。原来的横道落在支路附近，现改用[归档过路处](../../../references/blocks/tst-canton-demo/repulse-walk.md)。过路前同时检查行人绿灯剩余时间、H3 离站和 H4 进站。下一处海滩道无灯，游戏保留两边落脚处，该小段暂未模拟车流。

从[上段楼梯](long-journeys-validation/stairs.jpg)到[斜道](long-journeys-validation/slope.jpg)，经[下段楼梯](long-journeys-validation/beachroad.jpg)下到[泳滩入口](long-journeys-validation/turn.jpg)。沿[沙滩旁的路](long-journeys-validation/sand.jpg)步行到[丽海堤岸路](long-journeys-validation/seaview.jpg)。海旁和内侧两条支路在两端相接，可以绕一圈。过海滩道后，镜头逐渐转向海面。游客带毛巾、泳圈和布袋走回站台，雨中会[撑伞离场](long-journeys-validation/group.jpg)。一组同行游客按 H4 到站时间出发，其他人在候车棚附近等人。到黄昏可看[海边晚霞](long-journeys-validation/sunset.jpg)，沿原有楼梯上行，从泳滩侧登 [H4](long-journeys-validation/h4.jpg) 到海洋公园转港铁。

- `?walk=beach` 从 H3 站台前往丽海堤岸路。`?walk=beach-return` 从海旁回 H4 站台。两个站牌分居马路两侧。
- [重建数据](../../../data/blocks/tst-canton-demo/repulse-walk.json)的主链为 29 个顶点、约 367 米，保留独立地理高程。游戏路面 Y 0.22、泳滩 Y −5.82，沿岸水面局部下调。两端梯道、中间斜坡、海旁短坡和丽海接驳各自处理。海面、躺椅、山路没有加入步行网。
- [浏览器行程](long-journeys-validation/route-76.json) · [游戏镜头清单](long-journeys-validation/beach-cuts.json)

## 从九龙站到接机大堂，再去迪欣湖

选「九龍站 → 機場 → 迪欣湖」。从文利大厦走到九龙站 D1，乘机场快线到机场站 A。穿过 [T1 抵港大堂](long-journeys-validation/hall.jpg)到[接机大堂 B](long-journeys-validation/arrival.jpg)。有人举牌等候，有人带行李出来会合。室内遮雨，斜道接[机场巴士总站](long-journeys-validation/airport.jpg)。搭 [A21](long-journeys-validation/highway.jpg) 到青屿干线巴士转乘站，沿[行人隧道](long-journeys-validation/tunnel.jpg)换 R8，在[迪欣湖巴士站](long-journeys-validation/station.jpg)下车。

从[迪欣路林荫径](long-journeys-validation/grove.jpg)走到湖区。游戏以抵达入口时刻判断，09:00 至 19:00 前可步行到[湖畔](long-journeys-validation/lake.jpg)。闭园时游客在[活动中心入口](long-journeys-validation/gate.jpg)折返，已入内的人仍可离场。不能用手动步行或加载旧行程绕过入口。时间沿用[活动中心常规开放时段](https://www.hongkongdisneyland.com/destinations/inspiration-lake-recreation-centre/)，未接入临时调整。租借活动、游客流量和车辆调度均为游戏演出。T1 只开放公众区域，机场车道和青马大桥只在乘车中经过。

- `?walk=airlake` 从抵港大堂经接机大堂到总站。`?walk=airlake-return` 从迪欣湖巴士站经林荫径到湖边。两个短预览分处不同区域，中间须乘车。
- [站区档案](../../../references/blocks/tst-canton-demo/air-lake.md) · [室外步网](../../../data/blocks/tst-canton-demo/air-lake.json) · [浏览器行程](long-journeys-validation/route-75.json) · [游戏镜头清单](long-journeys-validation/airlake-cuts.json)

## 隔夜和读档

同一路线在一个 Chrome 页面内交替加载 14:00 晴天和 23:57 雨天出发的行程，各跑两遍。每次都在多个途中节点保存并读回，对照位置、状态和车辆时钟。两条路线都各自从头计时，后两次重复前两次出发条件。每 75 毫秒推进一帧，使用游戏 6 倍速。数据用于复现和内存检查，不代表实际帧率。

| 路线 | 午后抵达 | 跨日抵达 | 每趟读档点 | 第 4 趟相对第 1 趟结束时的 JS 堆变化 |
|---|---|---|---|---:|
| [机场至迪欣湖](long-journeys-validation/airlake-soak.json) | 约 15:39 湖畔 | 次日约 01:36 入口 | 接驳斜道、A21、转车隧道、R8、下车步行 | +2.08 MiB |
| [浅水湾往返](long-journeys-validation/beach-soak.json) | 约 16:46 文利大厦 | 次日约 02:43 文利大厦 | H3、横道、下楼、海边、上楼、H4、下车步行 | +1.74 MiB |

两组采样均在主动垃圾回收后进行。初次切换雨夜加载了额外的纹理和几何。第 3、4 趟的堆差分别约 43 KiB 和 52 KiB。四趟复测只覆盖这两种时段和设备，未作整夜运行或手机内存保证。录像取自实际行程，部分镜头调整天气、光照和座位。闭园镜头独立跑完整趟后拍摄。

## 覆盖与复现

[本轮末次步网](long-journeys-validation/coverage.json)为 172 个标记点、11 个步行区、3,980 对可往返地点。新增浅水湾 3 点、机场 1 点、湖区 3 点，合计增加 12 + 7 + 21 = 40 对。统计按静态步网，在营业时段内计算。夜间遇到关门时，行程停在开放的入口。全部 77 个预设均通过早、晚雨天和夜间复测，其中 56 个可从出生点启动。这里保留[新增两条的三轮记录](long-journeys-validation/journeys.json)。共 350 项测试通过。

起点 9ff194a。WF-BLOCK 2.1 调用 WF-HD2D 2.1、WF-BUILDING 1.4、WF-PROPS 1.1、WF-SCENE 2.6、WF-LIGHT 2.1、WF-ITERATE 1.1。按两份上述资料和前批交通网络接线，复查站牌、阶梯、高差、时段、视线与行李净空。初版浅水湾镜头朝墙，转向大海后有两株树遮住近景，已改为低灌木，并重测左右 20°、近距及帽顶视线。既有角色及交通资产复用，跳过角色重制和 Unity 重建。用户美术验收待定。

资料补记从 f8f1972 起，依 WF-BLOCK 2.1 回查[接机大堂和园外分岔](../../../references/blocks/tst-canton-demo/air-lake.md)，补充 A 侧历史影像与 B 侧场景设计的区别，核对转乘站编号。仅改资料并重验文档链接，沿用上述同版实机记录。

复算 `scripts/build_repulse_walk.py --check`、`scripts/build_air_lake.py --check`。在 web 目录构建后运行以下命令。替换 75 为 76 可测浅水湾，替换 airlake 为 beach 可录浅水湾。

```sh
npm test
node tests/route-times.mjs times
node tests/route-times.mjs wet
node tests/route-times.mjs night
node tests/city-walk.mjs 75
node tests/long-journey.mjs 75 14,23.95,14,23.95 dist ../.local/soak-75 6 5276
node tests/map-coverage.mjs ../docs/08-blocks/tst-canton-demo/sha-river-validation/coverage.json
node tests/city-film.mjs --airlake --review
node tests/city-film.mjs --airlake --film --ambience
node tests/planner-film.mjs --airlake
```
