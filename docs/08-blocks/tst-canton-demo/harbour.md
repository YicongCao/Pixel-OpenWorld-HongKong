# 沿梳士巴利道到尖东，再走回海防道

2026-12-27 · 近二 · 起始提交 `ea97dc8` · [上段乘车](three-ride.md) · [运行](../../../web/README.md)

按 B，选择 H2「戲曲中心 → 尖東站」，落车后选择「經 J 出口、海濱、天星碼頭步行至 A1」。在北京道可以留在座位继续前进，也可提前按钟结束行程。步行模式可自行选择已连通的地面或闸外目的地。行程中可切换 1、3、6 倍游戏时间。暂停菜单可选午后或黄昏。

## 资料到游戏

- [城巴、运输署线路折线与地政行人路径](../../../references/blocks/tst-canton-demo/harbour-links.md)由[复算脚本](../../../scripts/build_harbour_links.py)分开存入[原始索引和舞台派生](../../../data/blocks/tst-canton-demo/harbour-links.json)。西九部分供下一段使用。跟随 2026-11-01 入向档案中连续的 7、8、9 站，站号 001403、001402、001587。后续采样即使站序号位移仍按站号核对。车行按地面道路转弯，未接入相邻下穿道路。
- 直化梳士巴利道，北面是[港青、半岛、喜来登和讯号山一带](../../../references/blocks/tst-canton-demo/salisbury.md)，南面为[钟楼、文化中心、太空馆、艺术馆、K11 MUSEA、天星码头及海滨](../../../references/blocks/tst-canton-demo/waterfront.md)。按实际街侧放置，建筑、岸线和彼此尺度为压缩设计。海上小轮是环境演绎。返回广东道经过码头前地、安全岛与广东道西侧，天桥和地面没有按投影自动连接。
- [海防道市场及 A1](../../../references/blocks/tst-canton-demo/haiphong.md)用弯折吸收旧路口与投影的偏移。保留旧步行回归点，沿北侧公园围墙经横道抵达[尖沙咀 A1](../../../references/blocks/tst-canton-demo/mtr-access.md)。此处属于荃湾线，尖东 J 属于屯马线。近二只开放 J 斜道与南侧海滨升降机相连的闸外段。J 地面入口、独立的升降机和巴士站各有自己的坐标。这里的通道长度、高差、踏步和升降机外壳均为游戏设计。南侧升降机没有标作 K 出口。
- [自动步行](../../../web/src/network.ts)先把起终点接到可走边，再选通路。斜道、升降机、过街动作均需明确的边。[街头活动](../../../web/src/harbourLife.ts)将码头分流、拍照、长椅及街市送货随时钟采样。海风、小轮靠近码头和地下衰减由现有 Web Audio 合成。两种光照预设可随时切换。

## 复验

[逻辑回归](../../../web/tests/harbour.test.mjs)覆盖完整连乘、北京道中途落客和九个步行目的地两两双向连通。逐段检查 X、Z 和高度，车上保留同一座位。改变路线长度曾导致 271 乘客和白帽在中门前重叠，原因是两者分别按线路时钟和世界时钟走动。现用同速时钟，并在车程之外等候下一周期。临近转弯时原先露出地面缺口，已补街区底板和路面。地下场景补升降机井、墙脚和顶梁，以剖面检查层高。

在 `web` 运行 `npm test`、`npm run build` 和 `npm run harbour`。本批 31 项测试通过。Chrome 使用生产构建和游戏内 6 倍速度跑通 [19 个检查点](harbour-validation/result.json)。[弯道](harbour-validation/turn.png) · [梳士巴利道](harbour-validation/hotel.png) · [闸外走廊](harbour-validation/tunnel.png) · [海滨](harbour-validation/sea.png) · [街市](harbour-validation/market.png) · [A1](harbour-validation/a1.png)。

主流程 WF-BLOCK 2.1，调用 WF-HD2D 2.1 浏览器分支、WF-PROPS 1.1、WF-BUILDING 1.4、WF-CHAR 2.0 既有图集、WF-SCENE 1.3、WF-LIGHT 2.0 和 WF-ITERATE 1.0。资料及独立模型从上批并行准备，分批集成。无需更换引擎、重做角色图集或构建 Unity。交付范围为上述街面、站边和通路，保留港铁付费区、站内换乘与西九为下一批。手工门面、商标近似、声音及镜头仍需玩家复评。
