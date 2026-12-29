# 广东道 · 自动巡游与移轴景深

本页保留首版镜头与录像。现行版见[街景清晰度与黄昏巡游](cruise-review.md)。

[53 秒实机录像](autoplay-validation/cruise.mp4) · [分镜和实际游戏时间](autoplay-validation/cuts.json) · [竖屏](autoplay-validation/portrait-ui.jpg)

## 从戏曲中心出发

进入 Three.js 版后，白帽主角从广东道靠戏曲中心的一段人行道起步。开局约 4.9 秒到站，11.6 秒进前门，18.3 秒坐到 H2 上层露天右窗，随后发车。沿北京道、尖东、红隧、湾仔到中环码头。主角下车后自己走上七号码头，坐天星小轮回尖沙咀，经钟楼步行至半岛酒店。第二圈乘全段 H2，多看弥敦道、旺角和西九，再接回广东道。候车过久时沿用联程的快进，城市时钟和天气一起推进。站序采用既有[游戏路线](three-ride.md)，衔接、发车时机与循环由游戏编排。

- P 或左上角「停止巡遊」接管。行走时方向键或触屏拖动也能接管。过街、斜道和升降机先走到当前节点。登车途中停止，会坐稳后按钟，到下一站下车。已开航的船完成当前航程。
- 步行时按 P 从当前位置接续巡游，优先步行到可达的 H2 站。离岛或隔河时尝试规划回广东道的接驳。按 B 选择别的行程。按 V 轮换跟车、肩后、上层眼位、下层。手动购票保留原来的肩后视角。
- 暂停下可单独开关「移軸景深」。F 对比整套后处理。直接手动玩可用 `?autoplay=0`，指定 `?walk=` 的街段预览按指定行程开局。自动模式写入手动存档，旧存档以手动模式恢复。打开网页不覆盖旧档。

## 同帧检查

| 场景 | 开启 | 关闭 |
|---|---|---|
| 步行，约 1 秒 | [人行道](autoplay-validation/walk-on.jpg) | [原深度画面](autoplay-validation/walk-off.jpg) |
| 乘车，约 29 秒 | [车身与树冠](autoplay-validation/ride-on.jpg) | [原深度画面](autoplay-validation/ride-off.jpg) |

原景深依赖固定相机距离，转弯或切换为窄屏时主体可能偏离清晰带。现在从深度缓冲和当前投影还原视空间，焦面经过步行者躯干或车体中心，以视深差加 1.42 倍视高差估计离焦量。清晰带内逐像素读取，外侧从颜色多级纹理采样。近处座位和船窗只柔化远景。属于实时风格化近似，遮挡边缘仍可能有少量颜色扩散。

侧视保留步行的 25° 俯角和街景横向运动。按画幅适配整车，航向取最短角差。固定参考点从窗边人物移到车体稍前方。首轮回放发现屋檐掩住乘客、近侧隧道壁遮住车轮、港岛侧水面穿车。复验了[楼梯](autoplay-validation/stairs.jpg)、[红隧剖面](autoplay-validation/bore.jpg)、[港岛出口](autoplay-validation/exit.jpg)与[回程弥敦道](autoplay-validation/return.jpg)。侧视按前景深度局部让出车身，车窗视角恢复近侧洞壁。海面两边都裁在洞体外。

## 批次记录

从 `8e04ac9` 起，按 WF-HD2D 2.1 的 Web 分支，调用 WF-LIGHT 2.2、WF-ITERATE 1.1、WF-SCENE 2.6。依据用户提出的开局自动上车、步行式侧视与微缩摄影要求，更新了[移动主体复验](../../../workflows/10-hd2d/camera-lighting.md)。输入为既有 tour-v1、transport-v1、H2 与天星小轮票段、Three.js 0.188.0。沿用角色、声景和交通档案，无新地理采集、角色重绘或 Unity 重烘。技术复验不代替美术确认。

在 web 目录构建后运行 `npm test`、`npm run autoplay`、`npm run menu`、`npm run ride`、`npm run seat-cameras`、`npm run daylight`。新增模拟测试覆盖连续两次乘船、首站接管、楼梯存档、旧档和沙田回接。Chrome 从默认入口以实际输入切换视角、接管和读档。暂停时固定时间、人物和光照，红通道差值大于 5 的像素占步行约 37%，乘车约 45%。手机为 390 × 824 浏览器视口模拟，尚未量测实体手机功耗。原有手动路线测试显式关闭默认巡游。

在 web 目录依次运行 `node tests/city-film.mjs --cruise --review`、`node tests/city-film.mjs --cruise --film --ambience`、`node tests/planner-film.mjs --cruise`。成片 1280 × 720，30 帧／秒，立体声来自游戏。开头连续 29 秒，后续剪辑来自同一次模拟行程的不同时间点。录像切换时预热约 0.83 秒，日志中的游戏时间包含候车快进。
