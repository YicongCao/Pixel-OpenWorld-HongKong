# 从会展天桥到修顿、太原街和蓝屋

2026-12-27 · [全城规划](../../06-production/city-expansion.md) · [旺角](mong-kok.md) · [运行方法](../../../web/README.md)

## 试玩路线

在广东道的文利大厦按 **B**，选「聯程」。这批增加 6 组行程和 18 个具名步行点，全城累计 44 组、114 个点。湾仔沿途的双层电车能靠站、接客和鸣铃。玩家仍乘巴士、港铁，或步行过轨看车。

| 从广东道出发 | 途中可见 |
| --- | --- |
| 尖東 → 灣仔會展 → 藍屋 | 搭 H2 过海，经会展天桥乘升降机下地面。过[电车轨道](wan-chai-validation/tracks.png)，进[太原街](wan-chai-validation/toys.png)与[街市](wan-chai-validation/market.png)，走到[蓝屋](wan-chai-validation/blue.png)，经利东街地下通道搭港铁返程 |
| 灣仔 → 修頓 → 和昌大押 | 从[湾仔站 A3](wan-chai-validation/a3.png)出站，沿[球场](wan-chai-validation/basketball.png)走到[看台](wan-chai-validation/stands.png)。再过轨到[和昌大押](wan-chai-validation/pawn.png)，从利东街回港铁 |
| 旺角 → 菲林明道 → 太原街 | 穿过九龙的女人街，从旺角 D3 坐港铁到湾仔，沿莊士敦道走到菲林明道，过轨后走向街市与蓝屋 |
| 灣仔站 → 利東街 → 修頓看台 | 从 [D 口](wan-chai-validation/d.png)走地下街，乘两段扶梯到地面，途经和昌大押及修顿，走 A3 返程 |

在湾仔还可以选「太原街 → 灣仔街市 → 藍屋」和「利東街 → 莊士敦道 → 柯布連道」。前一段在 D 口结束，后一段从那里穿过地下街，走球场外围和柯布连道楼梯返回 A5。站厅可[自己选出口](wan-chai-validation/choice-320.png)。退出联程后，按步行菜单可单独选择沿途地点。

## 生活和楼层

- [站口和修顿](../../../references/blocks/tst-canton-demo/wan-chai.md)有引导砖、四片篮球场、足球场、铁网、阶梯看台与场馆立面。A5 接原天桥，另开的楼梯、扶梯和升降机把轨道两侧的街段连到会展。保留信号路口外不可穿越轨道的限制。
- [电车](../../../references/blocks/tst-canton-demo/wan-tram.md)有两条对向轨道和 5 个方向站。两个车轴沿曲线对齐，架空线与受电杆随弯移动。乘客在车尾上、车头下。双响铃与车辆的进站和离站共用事件时间。行人过街前检查两条轨道的空窗。
- [太原街、街市与利东街](../../../references/blocks/tst-canton-demo/wan-market.md)有开摊补货、地下街来客、[降雨盖篷](wan-chai-validation/rain.png)和[傍晚灯笼](wan-chai-validation/lanterns.png)。D 口从地下通往商场，转入第二段扶梯到步行街。街市保留室内通道与绕行路。店面及街景按核查资料节选和压缩，未覆盖所有商户及楼层。
- [四组像素球员](wan-chai-validation/players.png)各有四个朝向和 16 个动作图格。篮球从手上离开，按抛物线过篮筐，反弹后回传。足球有八个接应位置。场地按游戏时间 07:00 至约 22:40 使用，周末或傍晚多开两场，雨中停赛。球赛、灯时、客流及活动时段均为设计。球声和电车声由程序合成，无配乐。

## 实施与复测

- 起始提交 `d3e69e0d768992162ba3c140fb23ad12003a5790`。执行 WF-BLOCK 2.1，调用 WF-HD2D 2.1、WF-BUILDING 1.4、WF-PROPS 1.1、WF-CHAR 2.0、WF-SCENE 1.9 → 2.0、WF-LIGHT 2.0、WF-ITERATE 1.0 和 WF-MAINTAIN 1.0。源包与误差见上方三份索引。使用 Three.js 程序几何、像素图集和实时照明。未重建 Unity、烘焙或重新购买模型。球员动作在本场试用，保留原白帽和行人图集，未作批量角色或最终美术验收。
- 反馈要求从广东道铺开并保留立体感。首轮实机发现共用沿岸地面盖住 D 口、切掉前景顶棚时座位一同消失、斜向骑楼被外接框误裁。将地面接入楼层判定，分开裁切顶棚、看台与电梯支架，在斜向建筑本地空间确认视线。把共用地面的检查回写 [WF-SCENE](../../../workflows/10-hd2d/scene-assembly-validation.md)。
- 在 `web/` 运行 `npm test`，132 项通过。包含[四臂过轨双向、跨层视线、球员锚点及六组往返](../../../web/tests/wanChai.test.mjs)、[电车车身和上下客](../../../web/tests/wanTram.test.mjs)与[街市和过街](../../../web/tests/wanMarket.test.mjs)。四处各测 2 个方向和 20 个初始时刻，途中读档。电梯从地面到 U1 取 39 个高度检查支撑。6 条预设每 15 秒重新解码一次。
- `npm run build` 和 `npm run menu` 通过。运行 `node tests/court-sheet.mjs` 可在 `.local/wan-chai/` 取回运行时的 RGBA 图集、元数据与方向表，52 × 66 格，左上原点，足底锚点 (26,61)。[绘制源](../../../web/src/courtAtlas.ts)与[姿势时间](../../../web/src/southornPlay.ts)分开。
- `npm run wan-chai`，本机 Chrome 159.0.8154.113，6 倍游历，实际 389.733 秒，[35 处截屏与 383 次采样](wan-chai-validation/journeys.json)。检查四个窗口尺寸的三出口选择，经街市和地下街出入，在 H2 过海后从升降机半途存档刷新，核对楼层、路径和后续目的地。最后从旺角 D3 经湾仔返回文利大厦。采样平均 59.69 帧/秒，超过 100 ms 的帧 7 个，最长 483.3 ms。浏览器错误 0。
- `npm run observe -- 修頓看台 和昌大押 太原街 菲林明道`，原速四处分别驻足两分钟。[记录](wan-chai-validation/observe.json)中白帽丢失与空画面皆为 0。主输出抽样只检查有声、峰值和暂停静音。未做真机性能或混音验收。

| 驻足位置 | 实秒 | 帧数 | 平均帧率 | 最长帧 ms | 声音峰值 | 暂停电平 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [修頓看台](wan-chai-validation/match.png) | 120.00 | 7201 | 60.01 | 16.8 | 0.0166 | 0 |
| [和昌大押](wan-chai-validation/arcade.png) | 120.01 | 7202 | 60.01 | 16.8 | 0.0045 | 0 |
| [太原街](wan-chai-validation/stall.png) | 120.00 | 7201 | 60.01 | 16.8 | 0.0043 | 0 |
| [菲林明道](wan-chai-validation/fleming.png) | 120.01 | 7201 | 60.01 | 16.8 | 0.0665 | 0 |
