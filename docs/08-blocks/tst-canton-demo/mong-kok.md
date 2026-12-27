# 从旺角站走到女人街和空中花园

2026-12-27 · [全城规划](../../06-production/city-expansion.md) · [上批大屿山](lantau.md) · [运行方法](../../../web/README.md)

## 试玩

在文利大厦按 **B**，选「聯程」。新增 5 组，其中以下 3 组把起点设在尖沙咀。

| 从广东道出发的选项 | 途中可见 |
| --- | --- |
| 旺角 → 女人街 → 波鞋街 | 乘荃湾线从 E2 出站，经银行中心、山东街进市集，到花园街换两段扶梯上空中花园，步行回 D3 乘港铁 |
| 尖沙咀 → 奶路臣街 → 西九 | 九巴 2 北行到旺角，走到 THE FOREST，再乘 H2 去西九，穿过艺术公园后重上 H2 |
| 西洋菜南街 → 惠豐中心 | 从 [D3](mong-kok-validation/d3.png) 出站，沿街走到灯口过马路，再从对面走向[银行中心](mong-kok-validation/bank.png)和 [E2](mong-kok-validation/exit.png) |

在旺角可另选「山東街 → 空中花園」，再从天台选「波鞋街 → 旺角 → 尖沙咀」乘九巴 2 南行。全城合计 **38 组预设、96 个具名步行点**。三个出口连接同一站厅，13 个新增步行点可从广东道沿弥敦道走到。营业时段、路灯和行人节奏由城市时钟编排，实际路口、活动和人流会有差别。


## 街区与生活

[实景与商户核对](../../../references/blocks/tst-canton-demo/mong-kok.md)记录东侧街段、八处过街与两段扶梯。[北段依据](../../../references/blocks/tst-canton-demo/argyle.md)和[地块提取](../../../scripts/build_mong_kok_backdrop.py)记录 D3、惠丰中心及 160 个远景建筑外包框。近处用真实几何表现摊档悬挂、橱窗进深、灯带、排水格、站口栏杆、写字楼退进门厅和空调机组。栏杆、梯头和各层均有独立实体。商标权利归各自权利人。远景高度为美术构图，未开放整栋楼的室内。

- 从[旺角电脑中心](mong-kok-validation/pc.png)的陈列窗转过[波鞋街](mong-kok-validation/shoes.png)，能看到商场的扶梯和[上层花园](mong-kok-validation/garden.png)。
- 早晨有搬货手推车，开市后人流和摊主出现，雨天撑伞并调整篷布。进出场、雨棚和路口的车共享模拟时钟。轮声、摊档声与车流使用本地程序环境音。
- 路口用面向区分可选方向。先检验整段预计过街时间，再放行。商铺后墙、灯柱和上层扶手各自分组，保留正常碰撞与转角厚度。

## 运行记录

以 `bcfb83c` 为基线，按 WF-BLOCK 2.1、WF-HD2D 2.1 浏览器分支、WF-CHAR 2.0 复用、WF-PROPS 1.1、WF-BUILDING 1.4、WF-LIGHT 2.0、WF-ITERATE 1.0、WF-SCENE 1.8 → 1.9、WF-MAINTAIN 1.0 完成。复用角色图集，按图面和历史街景做可重复的 Three.js 模块，跳过新角色制作、Unity 烘焙以及全量数据更新。本次只记录浏览器验收，视觉仍待玩家复核。

1. `python3 scripts/build_mong_kok_backdrop.py --check` 校验两侧连通和站口。用新旧街景同时做净空与遮挡检查。发现旧亚皆老街封口和弥敦道前景楼会夹住镜头，修正封口和切面，降低镜头侧的悬挂货架。三档距离、左右 20° 和正面重新扫过躯干与白帽。八个路口双向各六种到达时刻，共 96 次，检查手动方向、候灯、道路中途重载和到达。把这些检查补到[场景装配](../../../workflows/10-hd2d/scene-assembly-validation.md)。
2. 从 Git 暂存文件独立构建，`npm test` 通过 114 项，`npm run build` 生成 `index-CDFDx-9U.js`。`npm run menu` 验证三种触屏布局。`npm run mong-kok` 在 Chrome 159.0.8154.113 以普通菜单启动，手选出口时另查 320、560、700、1152 宽度的[站厅按钮](mong-kok-validation/choice-320.png)。在[扶梯](mong-kok-validation/escalator.png)保存、重载、复核坐标和余程，经过[夜间花园街](mong-kok-validation/night.png)、[雨中市集](mong-kok-validation/rain.png)和[西九巴士](mong-kok-validation/h2.png)，最终回到文利大厦。
3. 联程大部分以六倍速执行，首段在旺角站停止自动接驳并手选 E2。含候车跳时共 5415.1 城市秒，实际 336.0 秒，计 29 个截图点、331 个采样周期。采样平均 59.81 帧每秒，超过 100 毫秒 6 帧，最长 250.0 毫秒。附[联程记录](mong-kok-validation/journeys.json)和[定点记录](mong-kok-validation/observe.json)。
4. 并行执行 `npm run observe -- 女人街 空中花園 惠豐中心`。1152×648，原速不动，三处均无空帧、失去跟随或浏览器错误。表中为本机无头 Chrome 结果。另用含机场街区的独立构建复跑南区 1 倍速行程，1942.4 秒、平均 59.98 帧，最大间隔 33 毫秒，早前海洋公园出站的单帧停顿未复现。

| 位置 | 实际秒 | 帧数 | 平均帧率 | 最长间隔 ms | 主输出峰值 | 暂停峰值 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [女人街](mong-kok-validation/street.png) | 120.02 | 7202 | 60.01 | 16.8 | 0.0324 | 0 |
| [空中花園](mong-kok-validation/forest.png) | 120.00 | 7201 | 60.01 | 16.8 | 0.0190 | 0 |
| [惠豐中心](mong-kok-validation/plaza.png) | 120.01 | 7201 | 60.00 | 16.8 | 0.0566 | 0 |

## 2026-12-27 扶梯复查

上表与截图保留为当批历史。回看原来的[扶梯帧](mong-kok-validation/escalator.png)，可见角色的部分像素，但街区消失。早前只检查角色跟踪和绘制次数，漏掉这个问题。尖东地下通道曾按很宽的平面范围判断楼层，旺角扶梯中段也进入了该分支。现将判断限定在实际连接的斜道、升降机与地下步道。

用「山東街 → 空中花園」第 417 秒的同一存档比较[修改前](resort-bus-validation/before.png)与[修改后](resort-bus-validation/after.png)。将画面降采样至 96 × 54，去掉中央和边缘，读取 2,436 个街景像素。按每四级亮度分组，由 2 组增至 42 组，亮度跨度由 4.5 增至 196.75。[新检查](../../../web/tests/street-pixels.mjs)在浏览器画面上执行。旺角全程再跑时，在扶梯暂停与重载后两次均为 51 组。详见 [R8 批次](resort-bus.md)。
