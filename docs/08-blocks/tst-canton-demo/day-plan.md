# 自己排一天 · 从广东道出发

[看实机剪辑，2 分 51 秒，含游戏环境声](day-plan-validation/planner.mp4) · [六阶段与基线](../../06-production/city-next.md) · [光照和时间操作](daylight.md)

## 第一次玩

按 **B → 自選行程 → 出發**。推荐五站在新局约需 28 分钟，起点是玩家当前的位置。可用底部的 1× 切换速度。时间、天气和星期用 T 调整。回到原速后，普通模式每 900 个游戏秒过一小时，自动跳过候车时间也会推进城市时钟。若想看夕阳过海，可以在下午临近傍晚时出发。

| 目的地 | 途中可以看到什么 |
| --- | --- |
| 草地球場邊 | 从[广东道](day-plan-validation/canton.jpg)过柯士甸站和[西九龙站](day-plan-validation/station.jpg)，穿过[圆方](day-plan-validation/west.png)，周末看[艺术公园球场](day-plan-validation/park.jpg) |
| 天星碼頭 | [西九上 H2](day-plan-validation/open.png)，从[露天后排](day-plan-validation/bus.jpg)看[广东道](day-plan-validation/street.jpg)，在尖东站下车走海旁 |
| 中環行人天橋 | 沿[跳板登船](day-plan-validation/pier.jpg)，[回望钟楼](day-plan-validation/tower.jpg)，从[窗边](day-plan-validation/window.jpg)过海，到[中环](day-plan-validation/ferry.jpg)后[上岸](day-plan-validation/central.jpg) |
| 藍屋 | 从[中环站](day-plan-validation/rail.jpg)到湾仔 A3，经过[修顿看台](day-plan-validation/court.jpg)，乘[东行电车](day-plan-validation/tram.jpg)从 41E 到 45E，经街市到[蓝屋](day-plan-validation/blue.jpg) |
| 文利大廈 | 走[利东街](day-plan-validation/lee.jpg)，经湾仔 D 口进站，金钟换乘，尖沙咀 A1 出站后[步行回家](day-plan-validation/returning.jpg) |

[选站面板](day-plan-validation/plan-1152.png)每次可以排 1–8 站，从 28 个可玩地点中选择，能换序、删除或加站。展开[上落客站](day-plan-validation/transfers.png)看各段乘降位置。预设「聯程」和「交通目錄」仍各自保留。目录中的未开放站点不参与自选寻路。

- 「露天上層」优先安排观光车和特色交通。H2 坐露天后排，按 V 换镜头，Q、E 转头。电车、渡轮也能切换视角。
- 「沿海旁」在已接通的街段加入滨水步行。「少轉車」提高换车成本，可能多走一段。「[避雨少步行](day-plan-validation/rain.png)」偏好有盖座位并减少步行，路上仍有露天段，可能延长车程。选择偏好不会改变天气。
- 按「自由行」离队，车船上先到落客站，过街或爬梯先走到安全端点。地铁闸外可原口退出，已进站随车到出口。逛完按 **B → 繼續行程**，可换偏好、改剩余站序或从这里继续。短距离散步会接回原段，走远后从当前位置重新算路。无法接续时保留原进度，提示换站或回到行人路。
- 从暂停菜单手动保存。独立浏览器同一来源能在刷新后读档，内嵌预览若提示「暫存」，刷新或关闭后就会失效。

## 设计与复现

2026-12-27，整合基线 `275d0f1`。主流程 WF-SCENE 2.3，复验后修订为 2.4，调用 WF-ITERATE 1.0、WF-LIGHT 2.1 和 WF-MAINTAIN 1.0。复用本轮的[尖东夜行](mody-walk.md)、[西九步道](west-walk.md)、[旺角活动](market-day.md)、[电车](tram-ride.md)、[小轮](star-ride.md)。本批只组合已验证的步道和交通，未重新提取地理数据、生成新品牌或修改 Unity。

[规划器](../../../web/src/dayRoute.ts)从可走图寻找起点，以不同楼层的入口、真实上下客点和可走出口连接各段。巴士检查可上落方向，港铁使用已有换乘表，电车与小轮按开放站岛和码头接入。先用直线下界挑候选，再用步行图校验并更新代价，直到所选路径在已知边上成立。沿海旁和观光模式另有局部景观段。权重用于偏好选择，不保证全港最短时间。线路、站点、调度范围均限本游戏。

[时间预估](../../../web/src/dayPlanner.ts)复制当前游戏状态，独立运行相同的步行、信号、班次和上落客动作，按 60 毫秒步长估算 1× 游玩分钟数。跳过的班次等待只推进服务时钟，实玩中可能因错过一班或自行操作产生差异。存档 4.6 向前读取 4.1–4.5。到达判定同时核对剩余步骤与目标高程。步行图距离不超过 32 游戏米、首个目标和偏好未改时，由原起点重建当前段，仅保留尚未完成的步骤。若需搭乘，先走回实际上车点。其余情况从脚下重新求路。

### 发现与复验

1. 沿海旁走到一半续行曾折返文化中心。在步行图中查找剩余路径与当前位置的交点，复测正反两向。尖东下 H2 后只走了几步，直接重算会多插一段 H1，现按上面的接续规则处理。另测海洋公园未入闸时自由行，从原入口直接离开。
2. [修订前](day-plan-validation/before.jpg)修顿场馆挡住了外部跟拍。此前只看入座状态，窗边和车外使用了同一套建筑可见规则。现按镜头分别处理。[同机位复验](day-plan-validation/follow.jpg)及双向三角度每 0.75 秒的车身视线测试通过。车内窗边仍能看见沿街墙面。
3. [浏览器实测](day-plan-validation/run.json)由真实菜单出发，在 H2 上要求离队，[尖东落地](day-plan-validation/east.png)后用方向键步行，存档、整页刷新、读档，再[接回原路](day-plan-validation/continue-east.png)。继续[过海](day-plan-validation/sea.png)，到中环天桥后二次离队，[再次续行](day-plan-validation/continue-central.png)，乘[电车](day-plan-validation/tram.png)游湾仔，最后[回到文利大厦](day-plan-validation/home.png)。五站如序，巴士、小轮、电车各一程，港铁两程。检查 1152 × 648、[390 × 844](day-plan-validation/plan-390.png)、[768 × 358](day-plan-validation/plan-768.png) 的滚动和横向溢出。小屏是浏览器视口模拟。此项有加速和分步取帧，不用来报帧率。
4. 交付候选构建通过 277 项测试。原 56 条和新增 7 条联程均在周六清晨、周一雨天黄昏、周日晚间走完，合计 189 次。两种预览均确认 28 个可选地点、四种偏好、五次乘降及再次离队续行。

## 原速实测

三组都从菜单以 1× 原速出发，浏览器可见渲染时间各累计至少 1,800 秒。首次返回用时按抵达时游戏秒数减去跳时估算，达到终点后再从文利大厦继续。系统跳过的巴士等待只增加游戏时间。逐秒样本、阶段变化、慢帧、内存与活动均保存在表内链接。

| 出发与原始记录 | 计入秒数 | 帧数 | P99 毫秒 | 超过 50 / 100 毫秒 | 最慢帧毫秒 | 回收后堆中位数变化 MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [周六 07:00](day-plan-validation/dawn.json) | 1800.71 | 108,009 | 16.8 | 5 / 0 | 83.4 | +14.20 |
| [周一 18:00 雨](day-plan-validation/rain.json) | 1800.71 | 108,004 | 16.8 | 7 / 0 | 83.3 | +14.80 |
| [周日 21:00](day-plan-validation/night.json) | 1800.73 | 108,019 | 16.8 | 4 / 0 | 83.4 | +12.75 |

三组都完成推荐的五站路线。第一轮回到文利大厦约 1689.3–1690.0 秒，符合约 28 分钟的预估。每组自动等待跳时合计约 730.4 秒。共采样 324,032 帧，没有检测到角色脱离跟随、无绘制调用、WebGL 上下文丢失、页面隐藏或脚本错误。超过 50 毫秒 16 帧，其中超过 100 毫秒 0 帧。角色跟踪与绘制计数不能代替逐帧的可见面检查。

Chrome 159.0.8154.113，Apple M6、ANGLE Metal，视口 1152 × 648，绘图缓冲区 1100 × 619。首次进入至可采样耗时 2.03–2.19 秒。每组独立启动一个无头浏览器，同时运行。期间同机还有编译、取景、编码和强制垃圾回收，因此慢帧不用于推断单实例稳定帧率。堆差取最后三次减最早三次回收后 JS 堆的中位数，不包含整机和显存。单实例结果另见[光照基准](mody-walk-validation/street-soak.json)。

30 分钟记录对应规划器首个可玩构建 `index-BxA5w5HT.js`。运行期间调整了续行、沿海旁分支、界面、读档和电车外部跟拍。交付构建 `index-BfkC8fYV.js` 另跑 [清晨](day-plan-validation/dawn-short.json)、[雨天](day-plan-validation/rain-short.json)、[夜间](day-plan-validation/night-short.json)各 45 秒原速检查，并完成全程加速实机。两版从相同初始状态各按 1/60 秒执行三组推荐路线，[逐步比对](day-plan-validation/compare.json)共 324,000 次世界位置和 5,400 次模拟状态，除新增的续行起点外一致。此对照只涉及未离队的推荐路线，不能把首个构建的长测帧时归给交付版本。

## 命令

在 `web` 执行。使用锁定依赖、Chrome、Node 26.13.1 和本机 FFmpeg。实机脚本读取已构建的 dist。长测可用独立进程并行，但要标明共享负载。

```sh
npm run build
npm test
for scene in times wet night; do node tests/route-times.mjs "$scene"; done
node tests/planner-play.mjs
for scene in dawn rain night; do node tests/planner-soak.mjs "$scene" 1800; done
node tests/city-film.mjs --planner --review
node tests/city-film.mjs --planner --film --ambience
node tests/planner-film.mjs
```

短片按同一次行程的[取景时刻](day-plan-validation/cuts.json)重放，下午 16:33 出发到晚间 19:14 返回。41 个镜头共 5,130 帧，1280 × 720，30 fps。剪辑有跳时，不代表实际路程时长。通过离线 Web Audio 按帧调度游戏原有合成环境声，48 kHz 立体声，不采集系统或麦克风。音画各 171 秒，成片实测综合响度 −17.7 LUFS，真峰值 −1.7 dBFS。近岸站房、天际线、商业外观与音色仍需美术和听感评审。可回退到上一批 `275d0f1`，旧版不识别新增的自排行程。
