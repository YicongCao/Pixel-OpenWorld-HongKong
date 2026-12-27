# 从尖东走到红磡，去深水湾下车看海

2026-12-27 · Three.js · 基线 `ebf9e41` · [第四轮扩图计划](../../06-production/map-expansion.md) · [61 秒游戏录像](map-expansion-validation/coverage.mp4) · [14 个镜头](map-expansion-validation/cuts.json)

## 从广东道出发

按 **B → 聯程** 选以下两条行程。想在中途改变目的地，可用「自選行程」加入科學館徑、暢運道天橋、紅磡站 D1 外或深水灣泳灘。原有 28 个选项继续保留。运行时按地点名解析行程。

| 行程 | 途中可以做什么 | 实机结果 |
|---|---|---|
| 麼地道 → 紅磡 → 星光大道 | 从广东道沿海滨、梳士巴利道天桥到麼地道。过安全岛，沿康莊道上楼。到 D1 外折返，走下北行站台楼梯，乘 H1 回海滨长廊 | [联程 63](map-expansion-validation/route-63.json) 在科學館徑楼梯中段保存，整页刷新读回原位，搭乘 H1 后抵达。无报错 |
| 海洋公園 → 深水灣泳灘 → 尖沙咀 | 从尖沙咀站 A1 乘港铁到海洋公园，再乘 H3。过香島道入滩，沿海边走向 H4，回海洋公园转港铁 | [联程 64](map-expansion-validation/route-64.json) 在过路途中保存，整页刷新恢复，完成 H3、H4 与两次港铁，回到文利大厦。无报错 |

实机截图 · [消防局车库](map-expansion-validation/station.jpg) · [暢運道天桥转角](map-expansion-validation/bridge.jpg) · [H1 露天上层](map-expansion-validation/deck.jpg) · [香島道过街灯号](map-expansion-validation/entrance.jpg) · [海滩步道](map-expansion-validation/beach.jpg)

## 行人网、街墙和生活

- [红磡归档步线与实景](../../../references/blocks/tst-canton-demo/hung-hom-walk.md)对应[派生数据](../../../data/blocks/tst-canton-demo/hung-hom-walk.json)。从同一站区端点至北行站台、D1 外和南行站台的地理路径分别约 514、597、616 米，三者共享桥上分岔前的一段。游戏沿用月台和站口，以现有道路压缩比例放置，地面 Y=0.22，桥面 Y=6.82。为避开 H2 曲线，将地面步道向内陆侧移。两段警示过街在岛上重新检查车辆，后半段避让 H2K。
- [临街建筑](../../../web/src/scienceFront.ts)分为消防局、酒店和大学楼三组，使用 17 个实例批次。红闸、车库、玻璃肋和临街门廊按照片的构成关系建模，体量经过调整。原有站棚腾出楼梯口，绿化避让桥面，高架护墙随桥面剖切。桥面与楼梯共用通行线，近景拆开顶盖显示梁架，远景及巴士视角保留顶盖。桥上早晚高峰、日间和深夜分别调度最多 12、7、2 名通勤者。人物随游戏时钟活动，未做独立居民模拟。
- [深水湾实景与来源冲突](../../../references/blocks/tst-canton-demo/deep-water-walk.md)对应[派生数据](../../../data/blocks/tst-canton-demo/deep-water-walk.json)。采用 3DPN 的 270012834 灯控过路，记录 OSM 不同标注，隔壁另外两处过路保持关闭。绿灯随 H3、H4 的实际通过窗口调整，入口增加休息处、收毛巾和晴天冲洗活动。入滩坡度和西侧梯道压成同层。未开放更衣室或商业室内。

## 量化覆盖

[旧名单快照](map-expansion-validation/ebf9e41.json)与[本轮逐对结果](map-expansion-validation/coverage.json)都使用真实的 `planWalk` 双向查询。地点对不含出生点、自身或重复方向。预设可选表示能步行接上起点，随后可能乘车。数量与建模面积、现实街道里程分别计算。

| 统计 | 起始版本 | 本轮只看原名单 | 本轮完整名单 |
|---|---:|---:|---:|
| 标记地点 | 131 | 131 | 134 |
| 广东道步行往返 | 53 | 56 | 58 |
| 不同地点间的步行往返组合 | 1,833 | 1,994 | 2,110 |
| 步行互通区 | 16 | 14 | 14 |
| 出生点可选联程 | 41 / 63 | 42 / 63 | 44 / 65 |

旧地点和预设没有移除或从出生点失联。海隧两侧站台、红磡站 D1 外和旧联程「紅磡 → 尖沙咀海旁」新接入。三个新标记中，只有深水灣泳灘入口不在九龙步行区。含出生点共 135 个节点，18,225 次查询，单向例外和组间非传递例外均为零。其余预设需要先抵达合适的片区。

## 工作流与复验

主流程 WF-BLOCK 2.1，执行选区、路网证据、现有尺度映射、制作、回归和留档。子流程 WF-HD2D 2.1、WF-BUILDING 1.4、WF-PROPS 1.1、WF-SCENE 2.4 → 2.5、WF-ITERATE 1.1 与 WF-LIGHT 2.1。输入为地政总署 2026-09-16 行人网、九龙 2026-11-01 选区与上述实景索引。复用既有角色图集、动态昼夜、交通时钟和 Web 材质，未重建 Unity、重绘角色或全港重新提取。

沿途原有通行缺口来自两类问题。站区步道仅铺到站界，地面与高架在压缩后贴得过近。先核查原始三维端点，再分开过街、桥面和楼梯。初次手动过街在岛上无法继续，原因是寻路起点只附着普通步线。改为附着共享安全岛端点，保留两次独立的让行判断。复拍发现高架护栏单独悬空，已让护栏与桥体同步剖切。这些检查写回 [WF-SCENE](../../../workflows/10-hd2d/scene-assembly-validation.md)。

从仓库根目录运行。地理脚本需要 pyproj 和来源页记录的原包，离线游戏只使用派生文件。全量覆盖对照在标准输出中返回 JSON。

```sh
python3 scripts/build_hung_hom_walk.py --check
python3 scripts/build_deep_water_walk.py --check
python3 scripts/survey_island_walks.py --ids
cd web
npm run build
npm test
node tests/map-coverage.mjs ../docs/08-blocks/tst-canton-demo/map-expansion-validation/ebf9e41.json
for scene in times wet night; do node tests/route-times.mjs "$scene"; done
node tests/city-walk.mjs 63
node tests/city-walk.mjs 64
node tests/planner-play.mjs
node tests/street-soak.mjs --quick
node tests/city-film.mjs --coverage --review
node tests/city-film.mjs --coverage --film --ambience
node tests/planner-film.mjs --coverage
```

本次构建与 311 项自动测试通过。日间、雨天、夜间共完成 195 次联程，其中每轮 44 条从出生点直接出发。检查了桥面两侧和中线、完整车身与柱脚净空、人工过路、楼梯与站台切换。Chrome 三种布局的自选行程回归通过，37 个机位复拍。短时帧检查 1,201 帧，P95 为 16.7 毫秒，只代表当前设备和既有短测场景。录像 1280×720、30 帧、61 秒、双声道，按普通存档复拍剪辑。浏览器直接打开可持久保存，内嵌预览只在当前页面暂存。

开放范围以实测步线为准，沿街外墙和高架车道没有自动加入步行网。两条新联程使用游戏编排，未新增实际营运班次。红磡站内与无障碍路径未重建，港岛北岸三段仍为候选。最终美术待评审。
