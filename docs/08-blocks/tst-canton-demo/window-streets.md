# 巴士车窗、街巷与维港两岸

2026-12-27 · Three.js Web · 起始提交 `210c8ba` · [第三轮六阶段计划](../../06-production/city-depth.md) · [79 秒实机短片](window-streets-validation/window.mp4) · [镜头表](window-streets-validation/cuts.json) · [采样统计](window-streets-validation/survey.json)

**试玩建议**　先在上午走进北京道，观察手推车怎样停靠、交货和折返。傍晚再来，留意清洁用具和店内灯光。下雨后去海防道看交收点。选 H1 或 H3 前排上层，按 Q、E 转头看桥边和转弯外侧，换到跟车视角看路基。最后从尖沙咀乘天星小轮，在离岸时回望码头和钟楼。

## 范围和证据

- [沿线组](../../../references/blocks/tst-canton-demo/coach-infill.md)在九龙、港岛与南区采用 241 个 OSM 楼址，补西九龙高架两侧、红磡桥头、弥敦道街口、港岛道路、添马园、南区山路和赤柱弯道。保留桥下和地面两套标高。红磡原先在 117 米处全白的楼体经射线定位确有窗墙。延长市区车窗的可见细节距离，保持原有镜头角度、高速路和隧道内的原参数。
- [街景组](../../../references/blocks/tst-canton-demo/urban-density.md)补北京道服务庭院、海防道楼铭和 37 处横街。10 组取货、约见与北京道送货和清洁活动共用游戏时钟，雨量影响人物停靠和撑伞。送货箱有交接与回收过程。两岸 16 处楼体和 12 排远楼随相机位置产生视差，夜间灯窗分层。
- [大屿山与近岸](../../../references/blocks/tst-canton-demo/window-edges.md)按 28 个建筑或场地轮廓和 168 段服务道路补机场岛、口岸及北大屿山。种植带避开 R8 两个方向的转弯、迪欣湖步道和 A21 进城段。补三座不同尺度的临水设施、港威一侧楼背、海堤、栈桥和园艺。离岸视角复用港岛陆侧 71 处楼址的朝向、楼高及占地，不重复渲染室内。
- 新增三艘按游戏时钟运行的工作船，各有独立闭合航迹、摇摆和尾流。首轮发现西侧航迹过近码头以及两条工作船航迹相交，调整后各自独立。每圈取 900 点对照 449 个渡轮航道样点，最近的两条中心线采样间距约 72.1 个游戏长度单位。不能用作真实航行资料。

## 同机位复拍

固定存档、时钟、天气、座位和输入，修前与修后各 28 幅，镜头表中的时刻和镜头状态逐项匹配。以下为重点原帧。日照采用游戏时间。

| 位置 | 修前 | 修后 | 看哪里 |
|---|---|---|---|
| 北京道 | [原图](window-streets-validation/peking-before.jpg) | [上午](window-streets-validation/peking.jpg) · [傍晚](window-streets-validation/evening.jpg) · [雨夜](window-streets-validation/rain.jpg) | 墙后分拣、平台花园和工作道具 |
| 海防道 | [原图](window-streets-validation/haiphong-before.jpg) | [雨夜](window-streets-validation/haiphong.jpg) | 侧面楼铭、店内照明及雨篷 |
| 油麻地 | [原图](window-streets-validation/yau-ma-tei-before.jpg) | [午后](window-streets-validation/yau-ma-tei.jpg) | 侧街两侧步道与黄线 |
| H1 红磡 | [原图](window-streets-validation/hung-hom-before.jpg) | [桥面](window-streets-validation/hung-hom.jpg) | 护栏、桥下街景与中景楼体 |
| H3 赤柱 | [原图](window-streets-validation/stanley-before.jpg) | [左窗](window-streets-validation/stanley.jpg) | 山坡近景与普通楼宇 |
| A21 香港口岸 | [原图](window-streets-validation/port-before.jpg) | [左窗](window-streets-validation/port.jpg) | 道路、停车区、建筑和绿化 |
| 尖沙咀离岸 | [原图](window-streets-validation/ocean-terminal-before.jpg) | [午后](window-streets-validation/ocean-terminal.jpg) | 原有地面截断处、海运码头侧面及海堤 |
| 回望中环 | [原图](window-streets-validation/central-before.jpg) | [傍晚](window-streets-validation/central.jpg) · [晚上](window-streets-validation/night.jpg) | 码头与楼群的视差、灯带和远山 |
| 回望九龙 | [原图](window-streets-validation/kowloon-before.jpg) | [夜间](window-streets-validation/kowloon.jpg) | 钟楼、文化中心和远楼的相对位置 |

## 工作流与复验

按 [WF-ITERATE](../../../workflows/10-hd2d/iteration-and-fidelity.md) 1.0 的同条件对照启动，回写 1.1 车窗和分时复拍规则。WF-BLOCK 2.1 复核现有选区、资料和站序，WF-HD2D 2.1 走 Web 分支，WF-BUILDING 1.4、WF-PROPS 1.1 负责可见面和分件，WF-LIGHT 2.1 核对远近层次及夜景，WF-SCENE 2.4 检查净空和整合。现有 Three.js 0.188.0、角色图集、品牌和铺装继续使用。没有重建 Unity、重画角色、重采公交表或开放新线路。两组并行制作后统一整合，主要成本是转头取样、净空测试、修订与复拍。保留生成脚本和版本化场景模块，不提交本机缓存。

1. Node 26.13.1 与 Chrome 下构建、类型检查和 **301 项测试通过**。海面扩展初版在海隧坡道与车身相交，已把外海平面的边缘移至 Z = −514，重新通过 H1、H2、H2K 海隧与桥面净空检查。A21、R8 及码头新增几何按实际行驶位置及航迹复测。
2. 11 组方向、53 个站间区间共 692 个位置。前排左窗和后排左窗各测 Q、原向、E，另测后排下层、肩后与跟车，合计 **6,228 个画面**。仅覆盖可载客区间，末站取下车前 1.2 秒。转头过程中模拟继续运行。自动检查读档、行程状态、渲染与跟踪，人工重点审看裸地、断边、遮挡和新旧对照。H2、H3 另测四个座位切镜。
3. 常规、雨天、夜间各 63 条行程自动跑完，出生点可直接开始 41 条。自选行程 3 种布局、9 个事件，覆盖下车、续程及存读档。验证了两个本机入口的 63 条预设及 28 个自选地点。独立浏览器支持跨刷新保存，内嵌试玩仅在当前页面暂存。
4. 最终构建的街道短测为 1,201 帧、约 20 秒，平均 60.0 fps，帧时间 P95 16.7 ms，P99 16.8 ms，无超过 50 ms 的帧。机场坡道至入座分段测试峰值 33.2 ms，出现在候车。此前中间版短测 P95 为 16.8 ms。短测不能替代长时间或移动端性能验收。Vite 仍有大分包提示。
5. 原声实机短片 18 镜，1280 × 720，30 fps，2,370 帧，48 kHz 双声道。不加速游戏画面，剪接不同区域及时间。保留过程中的存档与镜头生成方法。

在仓库根目录核对数据后，从 `web` 运行以下命令。Chrome 抽帧输出在上级的 `.local`，成片另需 ffmpeg 和 ffprobe。

```sh
npm run build
npm test
for mode in times wet night; do node tests/route-times.mjs "$mode"; done
node tests/window-survey.mjs ../.local/front
node tests/window-survey.mjs ../.local/rear --rear
node tests/window-survey.mjs ../.local/outside --outside
node tests/city-film.mjs --window --review
node tests/city-film.mjs --window --film --ambience
node tests/planner-film.mjs --window
node tests/seat-cameras.mjs
node tests/planner-play.mjs
node tests/airport-load.mjs
node tests/street-soak.mjs --quick
```

## 边界与后续

新增楼址、庭院、道路和海上工作船承担背景或活动职责。侧街不能据此推断已允许步行，未将装卸区加入换乘图。赤柱广场回转绿带还偏简，部分港岛远楼在雾中偏浅，机场服务场地仍有简化。取样覆盖已开放乘车区间，不承诺每个转头角度、每一帧均无穿帮。按[六阶段计划](../../06-production/city-depth.md)先复审动态视角，待用户美术评议。

数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。交通资料见项目运输署来源索引。海防道材质改编自 LN9267 的 [Haiphong Road 13-04-2024](https://commons.wikimedia.org/wiki/File:Haiphong_Road_13-04-2024.jpg)，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。场景中的品牌权利归各权利人。
