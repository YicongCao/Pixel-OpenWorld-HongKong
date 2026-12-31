# 维港红帆与海旁夜行

[71 秒实机短片](passage-validation/passage.mp4) · [剪辑点与游戏状态](passage-validation/cuts.json) · [地图与实景](../../../references/blocks/tst-canton-demo/passage.md)

2026-12-31，起始 `70b4670`，实机 `f0d28fa`，录像 `aab89ec`。在[上次广东道巡游](cruise-review.md)基础上从头回看，反馈重点是街景清晰度、沿途的生活、过海和抵岸是否值得连续观看。实机已复查，用户美术验收待定。

## 同一趟车的四处变化

下表为默认开局按 30 Hz 推进的秒数。前后复用同一进度、窗口与自动相机，保留各自版本实际取景。

| 秒 | 旧版 | 新版 | 回看发现与改动 |
| ---: | --- | --- | --- |
| 780 | [港心](passage-validation/before-780.jpg) | [帆船驶入](passage-validation/after-780.jpg) · [竖屏交会](passage-validation/portrait.jpg) | 过海时水面占比高，船体较暗。抬高画面中心，增强船窗和白色船身的暮光，利用既有独立水道编排帆船穿过远景。 |
| 897 | [前地](passage-validation/before-897.jpg) | [亮窗与雨篷](passage-validation/after-897.jpg) | 前景棕榈挡住出口。按观察方向处理前景，分离地面光和雨篷，保留往中环与往湾仔标识。票机旁两组旅客错时往返。 |
| 908 | [背海](passage-validation/before-908.jpg) | [面海](passage-validation/after-908.jpg) | 转角原本连续反向。沿廊道靠近人物，经过站名后逐渐转向水面，栏杆灯和碎光延续到[钟楼](passage-validation/tower.jpg)。 |
| 1500 | [近楼格栅](passage-validation/before-1500.jpg) | [回程](passage-validation/after-1500.jpg) | 西九的近楼剖切漏掉格栅。按完整楼体处理，同时保留远侧边界和灯光。 |

## 从街道走到海边

1. [广东道](passage-validation/canton.jpg)开场从斜向收回侧视。沿用既有的士路线，在行人去站牌途中有一辆红的士经过。首帧白帽前的树已处理，乘车后保持原侧视与移轴范围。
2. [尖东酒店](passage-validation/east.jpg)和[红隧转乘站](passage-validation/huh.jpg)原来分别露出空墙和剖切后的棚柱。补回露台、用餐者、理大立面、月台灯带与候车活动。站台上的红帆绘景呼应过海的帆船。[红磡取证与测试](../../../references/blocks/tst-canton-demo/huh-reel.md)
3. [中环广场](passage-validation/island.jpg)沿路增加入口内外层次，展现橱窗、后院、演艺学院折篷和码头等候。夜色加深时仍有部分访客活动。[港岛前后对照与亮度](../../../references/blocks/tst-canton-demo/island-reel.md)
4. [西九 M+](passage-validation/west.jpg)和故宫前地补充落客、停看、照明和步道导向。保留柯士甸道西的远侧挡墙。[西九实景和回程复查](../../../references/blocks/tst-canton-demo/west-reel.md)

## 复现与验证

用 [WF-ITERATE](../../../workflows/10-hd2d/iteration-and-fidelity.md) 1.1 执行并按反馈修订为 1.2。调用 WF-BLOCK 2.1 的街侧取证、WF-HD2D 2.1 的 Web 分支、WF-SCENE 2.7、WF-LIGHT 2.3、WF-BUILDING 1.4 和 WF-PROPS 1.1 的可见面、灯光、动线和回放检查。沿用既有 Three.js 工程、路线、3DPN、OSM、港铁归档及角色图集。此批没有改道路拓扑、运输数据或角色动作，跳过全港数据提取、角色生产、外部资产导入与 Unity 烘焙。

在 web 目录按下列顺序执行。自动巡游默认从广东道出发。入口加 `?scene=harbour`、`?scene=pier`、`?scene=west` 可分别从第 781、893、1442 秒继续同一趟车。按 P 接管，V 切换视角，重新开始回广东道。忽略未知场景，手动模式优先，不写入玩家存档。

```sh
npm run build
npm test
npm run autoplay
npm run seat-cameras
npm run harbour
npm run daylight
node tests/city-film.mjs --passage --review
node tests/city-film.mjs --passage --film --ambience
node tests/planner-film.mjs --passage
```

- 从原 54 秒录像每秒取一帧。新旧版本按[141 个时间点](passage-validation/seconds.csv)抽查开局至第 1655 秒。每次从默认开局依次调用 playStep，以 1/30 秒推进，用普通存档恢复，连续 4 帧稳定后取 1280×720 画布。新版 141 帧均跟踪主角。另由 [50 个剪辑与核查点](../../../web/tests/passage-cuts.mjs)覆盖停站、交会和转弯。未逐帧人工检查整趟 27 分钟行程。
- 短片由 14 段实机原速片段组成，1280×720，30 帧每秒，2130 帧，48 kHz 双声道游戏环境声。每段取景前恢复并预跑约 0.83 秒。录像从第 31 秒起连续保留 18 秒船只交会，另按每秒一帧复看成片。剪辑跳过部分车程，游戏内时钟还包含等待快进，与视频时间不同。
- 构建和 387 项测试通过，自动巡游、座位、海滨与昼夜浏览器检查通过。三处直达进度与连续推进的存档相同，发布页实测默认入口与三处链接。1594×1062 下 57.51 秒的新太阳广场牌面、首排橱窗和车身，下午与黄昏移轴开关的区域边缘能量比均为 1.000，近景分别为 0.383 与 0.360。390×824 复查船头船尾与帆船入画。
- [帆船](../../../web/src/harbourJunk.ts)复用一条工作船航道，船体、帆和灯共三批几何。360 秒一圈，每条水道 900 点比对渡轮航道 449 点，帆船与小轮中心线抽样间隔均大于 70 游戏米。另检查模型包围盒、周期与读档。第 880 至 926 秒每步检查目标朝向变化小于 0.06 弧度。见[航道净空](../../../web/tests/windowEdges.test.mjs)与[连续镜头测试](../../../web/tests/harbour-reel.test.mjs)。
- 局限仍包括尖东约 168 秒、红磡 230 至 250 秒的空旷路段，西九急弯时近楼会整组退场。未新增可进入的室内或港铁连接。站台广告、帆船班次和灯下活动为设计编排。构建仍有大分块提示，固定步长录像不代表真机持续帧率。
