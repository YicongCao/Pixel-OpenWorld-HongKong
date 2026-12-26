# 广东道乘车与双侧街面

2026-12-27 · 近一 · 起始提交 `be3c632` · [六阶段计划](../../06-production/city-expansion.md) · [运行与操作](../../../web/README.md) · [上轮对照](three-frontages.md)

在广东道按 B，选 H2 的「露天 · 後排左窗」。白帽从戏曲中心站牌走进前门，沿驾驶员一侧的楼梯上二层。经过九龙公园时从桥下通过，抵达北京道后从中门回到人行道。可步行回文利大厦。271 另从港威酒店开往自己的北京道站位，全程有顶。

## 路线和制作边界

| 范围 | 本批证据与设计 |
| --- | --- |
| H2 | 取[城巴常态归档](../../../data/blocks/tst-canton-demo/transport-v1/README.md)入向第 7、8 站，001403 → 001402。用 [OSM 及运输署派生脚本](../../../scripts/build_canton_tour.py)连接六段单向道路，EPSG:2326 沿路约 660.95 米。沿用 v2 中点和 0.45 比例拉直。门位 X 为 −133.09、164.34。 |
| 271 | [运输署 1123 方向 2](../../../references/blocks/tst-canton-demo/kmb-271.md)的 13364 → 1278。两个营办者各有站柱及排队点，H2 经过港威酒店不开门。271 的一段载客提前试开，普通车不能选露天。 |
| 港铁 | [三站 34 个出口](../../../web/src/railAtlas.ts)按站号区分，对照[官方设施与站图](../../../references/blocks/tst-canton-demo/mtr-access.md)。在本批只登记资料。 |
| 步行 | X −171 至 182，两侧各 353 游戏米，四处按信号过街。沿用海防道口，另有北京道短支路。地面和桥面分开。真实道路线、站位及游戏横道偏移分别见[派生记录](../../../data/blocks/tst-canton-demo/tour-v1.json)。 |
| 建筑 | [北段](../../../references/blocks/tst-canton-demo/north-extension.md)及[南段和海港城](../../../references/blocks/tst-canton-demo/south-extension.md)围合原八栋街面。戏曲中心站在学校一侧，过街可见剧院。实景、品牌和设计性细节按各自来源记录。远景为天空、山形和楼群的方向示意。 |

车速、停车时长、灯色、道路宽度、人物及每次上下客数量是游戏参数。短线单向售票范围只约束本批玩法。没有接入实时班次或节日绕道。车次在开放路段外重新进入，乘客只在开放站点离开。

## 乘客和街道

- [车辆时序](../../../web/src/transit.ts)按弧长积分，最后七米平行靠站。前后门的折叠、阶梯、座面和轮轴在[车体](../../../web/src/bus.ts)内分件。白帽沿[车体局部路径](../../../web/src/journey.ts)过门、换层、入座和离车。站边开始会前推游戏时间。步行候车可取消，发车后按钟，到站才会解锁行走。
- [乘客](../../../web/src/passengers.ts)按车次交替。下客先出中门，前门队列再上两人，剩余乘客成为下一班排头。每个座位有固定用途。留队模拟本轮可接纳人数，尚未按全车每个座位的售票库存调度。
- [文利大厦](../../../web/src/stock.ts)每 112 游戏秒经历三箱送入、拆箱补架、回收、打包取货。门、箱、架及角色按相同相位采样。[环境声](../../../web/src/ambience.ts)用 Web Audio 合成脚步、车门、引擎、风、纸箱和按钟，首个手势启用。无背景音乐。
- 上下车使用剖面，候车时保持车身完整。V 切换二层座后、眼高、下层观察窗、车外跟拍。下层观察不重新分配座位。人物仍沿用四向白帽和侧面行人图集，落座由原图裁腿，近景可见侧面动作限制。

## 回归与反馈

[车身几何](../../../web/tests/bus.test.mjs)、[沿路净空](../../../web/tests/avenue.test.mjs)、[乘客](../../../web/tests/passengers.test.mjs)与[旅程](../../../web/tests/journey.test.mjs)和已有回归共 28 项。每 0.01 秒采样进出站，缓和靠站曲线后车身与后视镜离路缘的最小余量分别为 0.179、0.052 游戏米。三处桥体最低处 6.065、13.235、6.300，车高 4.590。原树池侵入港威酒店中门位置，已让出。乘客周期边界原有浮点误差重复占座，修复后复查三个周期。10 次连续 H2 逻辑回归逐帧检查前后门、楼梯、四个可选座位、站号、按钟和步行回程。另测两侧横道多种到达时刻，最长含等待 25.53 秒。

[Chrome 步行记录](ride-validation/walk.json)覆盖原路线往返、暂停、复位、横竖屏和侧看。1280 × 720 驻足 120 秒，7,201 帧，帧间隔中位与 P95 均约 16.7 ms，主机 Apple M6。这是原街面驻足结果。另用 [Chrome 实车脚本](../../../web/tests/ride.mjs)从菜单正常登车，全程不改时钟，检查暂停、按钟及取消、跟拍、下车和返回。[实车记录](ride-validation/result.json) · [登楼](ride-validation/stairs.png) · [步行看橱窗](ride-validation/pavement.png) · [下层车窗](ride-validation/lower.png) · [露天后排](ride-validation/upper.png) · [桥底](ride-validation/bridge.png) · [下车](ride-validation/peking.png)。

## 执行记录

主流程 WF-BLOCK 2.1。执行资料核查、坐标变换、放样、建模、活动、整段回归与归档。子流程 WF-HD2D 2.1 浏览器分支、WF-BUILDING 1.4、WF-PROPS 1.1、WF-CHAR 2.0 既有图集适配、WF-LIGHT 2.0 实时光影、WF-ITERATE 1.0。按 WF-MAINTAIN 1.0 将车辆外摆和周期交界复测写回 [WF-SCENE 1.2 → 1.3](../../../workflows/10-hd2d/scene-assembly-validation.md)。复用 v2 样张、图集和许可，没有新概念图导入、Unity 改动或离线烘焙。实机通过只覆盖上述范围。扩区街面、像素风格、声量和短线节奏仍供试玩评价。
