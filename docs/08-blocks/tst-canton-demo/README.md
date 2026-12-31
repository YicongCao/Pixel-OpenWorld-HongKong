# 广东道 · 首个可玩复用 demo

[维港红帆与海旁夜行](passage.md) · [71 秒实机短片](passage-validation/passage.mp4)第 31 秒起保留完整的红帆交会镜头。另有红磡、港岛、尖沙咀码头及西九同路线复查。

[广东道到维港黄昏](cruise-review.md) · 自动巡游于 17 时 15 分从戏曲中心出发，沿街看店招，乘天星小轮回到尖沙咀钟楼。[54 秒实机短片](cruise-review-validation/showcase.mp4)

[九龙往大围](north-links.md) · 188 个地点，81 条预设。进入游戏会自动巡游，步行时按 B →「聯程」选「深水埗 → 旺角東 → 大圍」。直接预览用 [旺角东站](mkk.md) `?walk=mkk`、[太子往深水埗](ssp.md) `?walk=ssp` 或[城门河往大围](taiwai.md) `?walk=taiwai`。

[自动巡游与移轴景深](autoplay.md) · 进入游戏会自动走到戏曲中心站，登上 H2 露天上层。按 P 接管或重新出发，V 换视角，暂停可切换移轴。手动开局用 `?autoplay=0`。[53 秒实机录像](autoplay-validation/cruise.mp4)

[浅水湾和机场两条长线](long-journeys.md) · 第四轮扩图共 172 个地点，广东道可步行往返 63 个。按 B →「聯程」从 77 条行程中选线。看[露天巴士和浅水湾](long-journeys-validation/beach.mp4)或[机场转迪欣湖](long-journeys-validation/airlake.mp4)。

[沙田公园到大涌桥路](sha-river.md) · 沿城门河畔步行，经沥源桥上落两岸。放学、晨跑和傍晚散步分时出现。 [实机录像](sha-river-validation/river.mp4)

[旺角东到太子](prince-walk.md) · 九巴 2 号上层到旺角，经联运街行人天桥、花园街排档走到太子站 B2 外。广东道可步行往返 63 个地点。 [实机录像](prince-walk-validation/prince.mp4)

[金钟到中环](chater-walk.md) · 从铜锣湾可连续步行至中环 7 号码头，北岸共 62 个地点。周日到遮打道行人区，沿天桥接港铁或天星小轮。[42 秒录像](chater-walk-validation/chater.mp4)

[会展至金钟海滨](north-walk.md) · 港湾道天桥、龙合街安全岛、添马公园平台和海墙。铜锣湾经湾仔至金钟已连通 46 个步行地点。[50 秒实机录像](north-walk-validation/north.mp4)

[铜锣湾至湾仔](lockhart-walk.md) · 从波斯富街沿骆克道走到菲林明道，经坚拿道桥底和轩尼诗道安全岛。两端共 37 个地点可以互相步行到达。 [63 秒实机录像](lockhart-walk-validation/lockhart.mp4)

[第四轮扩图计划](../../06-production/map-expansion.md) · [尖东至红磡、深水湾泳滩](map-expansion.md) · [61 秒实机短片](map-expansion-validation/coverage.mp4)

[第三轮计划](../../06-production/city-depth.md) · [巴士车窗与海旁街景](window-streets.md) · [实机短片](window-streets-validation/window.mp4)

[自己排一天](day-plan.md) · 从广东道走到西九，坐露天巴士、天星小轮、港铁和电车去蓝屋，途中可离队再继续。 [实机短片](day-plan-validation/planner.mp4)

[从海面看两岸](star-ride.md) · 从钟楼走上天星小轮，坐窗边过海，到中环转乘港铁。 [实机短片](star-ride-validation/star.mp4)

[湾仔搭叮叮](tram-ride.md) · 从修顿搭东行电车去蓝屋，或坐西行电车去和昌大押。 [实机短片](tram-ride-validation/tram.mp4)

[旺角的一场雨](market-day.md) · 四个包、一次过云雨和一条能折返的商街。 [实机短片](market-day-validation/market.mp4)

[从广东道走到西九](west-walk.md) · 经三部升降机和两段天桥到西九文化区，再乘 H2 回北京道。 [实机短片](west-walk-validation/west.mp4)

[尖东夜行](mody-walk.md)包括麼地道、梳士巴利道过街天桥和海旁转乘。

[光照与昼夜](daylight.md)记录街灯、车灯、地上铁路、时钟与固定机位对照。

浏览器版见 [Three.js 广东道试走](three-pilot.md)、[八栋街面与转角](three-frontages.md) 和 [广东道乘车](three-ride.md)。以下为 Unity 版本的历史和操作。

最新实机修订：[Apple 5.8 米橱窗样板](apple-bay-v1.md)，在原精修场景中完善中间两层浅室内、材质与玻璃反射；其余铺面保持原型。

当前画面目标：[HD-2D 概念与差距分析](concept-gap-v1.md) · [实机／概念交互对照](concept-comparison.html)。概念保持当前街段构图，不是新实机截图。

2026-11-01。用户本轮指定广东道；此前弥敦道／海防道 A1 保留为独立制作小样。当前目标是快速验证 HD-2D 组件在可走场景中的组合，不是完整 v0.1 或最终街区美术。

前序基础：[品牌店招修订](brands-v1.md)，在 [30 米精修与光照烘焙](polish-v1.md) 上加入 Apple 与莎莎标识。精修场景 `Authored/CantonPolish/CantonRoadPolish.unity`，本机 `.local/builds/HongKong-Canton-Polish.app`；固定午后、F 景深、P 像素密度。以下描述保留原快速 demo，避免混淆两版。

## 打开与操作

Unity 场景：`Assets/HongKong/Generated/CantonDemo/CantonRoadDemo.unity`。

独立 macOS app：仓库本机 `.local/builds/HongKong-Canton-Demo.app`。WASD／方向键移动，Shift 快走，Esc 暂停／返回起点／退出，N 昼夜，F 景深，P 在原生／1280／960／640 宽度像素处理间切换。UI 保持原生分辨率。

## 实际复用

- bababuyyy `unity-isometric-pixel-pipeline` 固定 `f08bc6bf34b81c265171972610b23a8ef7c8d019`：采用 RenderGraph 特征和三份 shader，MIT 随目录保存。加项目命名空间、只作用于带标记的 Base Game 相机、显式声明深度／法线／描边依赖、按宽高比设置内部尺寸；关闭正交镜头补偿。没有导入原相机、地形、美术、输入或项目设置。附加独立 Canton renderer，其他场景默认 renderer 保留。
- UnityHFSM 2.3.0 固定 `f8fdc2efb862522acd26fab6cd940886c84cde37`，通过 UPM 安装：承载双层巴士 Approach → Open → Board → Close → Depart 循环，队列容量为一，复用同一乘客，无无限生成；不是实际营运时刻或完整公交系统。
- URP 17.3 的深度、受光、阴影、Bloom／Bokeh DOF；Cinemachine 3 跟随；Input System／CharacterController／现有白帽图集；现有铺地与墙材。没有重写这些通用底层。
- 旧 Unity-simple-HD2D 控制器／Z 排序、高版本 stylized-rendering、许可不明 shader 未采用。该决定及更多候选见 [复用筛选](../../04-engineering/github-hd2d-reuse.md)。

## 场景与镜头

主街横向、海防道连接向纵深。当前透视相机 25° 俯角、24° FOV、55 米距离、Y 方位 0°；角色四向与固定游戏轴一致。相比之前 20° 镜头略扩展视野，以同时看清店面、行人和支路。角色仍使用足底锚定的像素面片，碰撞在 3D 空间。没有任意旋转镜头；建模集中于路线可见的正立面、侧面、雨篷、前景及投影。

[数据说明](../../../data/blocks/tst-canton-demo/README.md) 与 [实景核对](../../../references/blocks/tst-canton-demo/README.md) 分别存事实与设计。约 151.4 米广东道中心线压缩拉直为 68.1 游戏米；店面位置、尺寸、平地、支路口和站位是快速设计。源数据、来源 ID 和几何完整保留。不可把本 demo 称作精准城市复原。

本版有可行走角色、建筑体块与店招、街树、路缘、十名循环行人、一个公交乘客、一个静态卸货占位、双层巴士循环。NPC 是几何占位，经像素管线处理；尚未制作像素人物图集。玻璃是简化不透明材质，Apple 目前用文字识别，没有真正透明室内或准确楼梯。没有可进商店、可乘公交、地铁内部、真实车道级调度、声音、存档或完整卸货动作。

## 重现与修改

1. 先运行数据脚本，安装锁定依赖并编译。
2. Unity CLI `script run --file AgentScripts/BuildCantonDemo.cs --entry BuildCantonDemo.Create`。脚本拒绝覆盖现有场景。
3. `RefineCantonDemo.Apply` 是本批可重复的修订，统一字符尺寸／镜头并添加车辆碰撞。编辑 authored 资产另存变体。
4. 构建 `StandaloneOSX`，只包括本场景。`-streetSmokeTest -streetOutput <绝对目录>` 自动保存四种渲染档位、昼夜／景深、往返与支路截图、结果 JSON，完成后退出。

所有 CLI 操作必须显式传本工程绝对 `--project-path`，不得操作隔壁工程。

## 验证与限制

结果与截图见 [本批验证](validation/README.md)。像素管线先全分辨率渲染再降采样，增加五个 pass 和深度／法线输入，不能宣称自动提速。弱透视移动仍可能出现像素闪烁，未移植正交像素吸附公式；当前只验证单游戏相机，未覆盖分屏、XR、其他平台。

## 后续精修待办

用户指出的街面拥挤度不足、建筑稀疏及未制作贴图已纳入 [精修工序与待办](polish-plan.md)。下一批先做小范围密度与一个完整立面，不扩张街区。

- [30 米资产目录、待补景物与剩余工序](scene-inventory.md)

[交通精修 v1](transport-v1.md)：九巴站牌、H2 半开篷观光巴士、三色的士预制体及独立 Player 验证；当前 authored 场景采用此版本，早期 demo 停靠说明属于历史。

[近二 · 尖东与海防道](harbour.md)记录地面、地下及返回路径的自动化测试。

[近三 · 西九至佐敦](interchange.md)记录西九、尖东至尖沙咀闸外通道、港铁双向行程和存档。

[远一 · 九龙联程](kowloon.md)记录 H2 九站、九巴 2、两条铁路、油麻地街市和西九天桥。

Three.js 乘车版记录依次见[广东道](three-ride.md)、[尖东](harbour.md)、[西九至佐敦](interchange.md)、[九龙联程](kowloon.md)及[港岛联程](island.md)。

[远三自由行](day-trip.md)收录可中途下车的行程、周末活动、交通目录与三组跨区回归。

[大屿山联程](lantau.md)收录客运楼、一号航站楼外道路、机场铁路、欣澳换乘与迪欣湖。

[旺角街道](mong-kok.md)收录女人街、波鞋街、空中花园与惠丰中心的步行及联程。

[湾仔步行](wan-chai.md)收录站厅三个出口、天桥、电车过街、球场和街市。

[机场巴士](airport-bus.md)收录八个站位、机场联程和原速乘车验证。

[R8](resort-bus.md)记录青屿转乘、迪欣湖停站和乐园公共空间的双向行程。
