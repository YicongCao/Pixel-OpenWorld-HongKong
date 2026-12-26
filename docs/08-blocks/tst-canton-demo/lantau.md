# 从广东道到机场和迪欣湖

2026-12-27 · [全城规划](../../06-production/city-expansion.md) · [前段自由行](day-trip.md) · [运行方法](../../../web/README.md)

## 从文利大厦出发

按 **B → 聯程**，选择以下任一条。走到要停留的地方可以停止接驳，改用步行或重新选择行程。步行时按 V 切换远近，在上层回看路面。

- **中環 → 機場 → 圓方**　从尖沙咀站 A1 去中环，沿行人天桥到交易广场，从[香港站 A](lantau-validation/exchange.png)乘[机场快线](lantau-validation/airport-express.png)。在[机场站 A](lantau-validation/airport-A.png)出站。走上[离港大堂](lantau-validation/check-in.png)，隔着玻璃看牵引车与行李车，再去落客区和[地面运输中心](lantau-validation/ground-transport.png)。返程从[机场站 D](lantau-validation/airport-D.png)入站，在九龙站 D1 出站，穿过[圆方中庭](lantau-validation/atrium.png)，下楼梯到环球贸易广场，登上 [H2](lantau-validation/icc.png) 回广东道。
- **大嶼山與機場**　从香港站乘东涌线，在欣澳[同层换乘](lantau-validation/same-level.png)，从[迪士尼站 A](lantau-validation/dis-station.png)步行到迎乐路广场及公共运输交汇处。沿幻想道外侧，经[行人隧道](lantau-validation/subway.png)到迪欣湖。返程经过欣澳的[跨线天桥](lantau-validation/footbridge.png)。回九龙站先出闸去圆方，再入站去机场，经香港站和中环原路返回。整段包含六次城市轨道旅程。

## 交通和街道

本批将 25 个联程扩至 33 个，69 个命名地点扩至 83 个。8 条港铁线路只开放已核对的区间，共 26 个站码，17 站有站外或闸外出口。欣澳仅供换乘，其余未接入街面的站可随车经过。两岸通过站外步行和列车相连。中环站和香港站之间走站外天桥。香港至九龙短途使用东涌线，机场快线按机场方向限制上下客。

[轨道、车站和转车](../../../references/blocks/tst-canton-demo/airport-rail.md)、[市区站口](../../../references/blocks/tst-canton-demo/city-terminals.md)、[一号客运大楼](../../../references/blocks/tst-canton-demo/airport.md)及[迪欣湖步道](../../../references/blocks/tst-canton-demo/resort.md)各有来源记录。站口坐标、站图楼层和游戏舞台高度分别保存。导向牌及周边细节根据证据建模，室内比例、过场时长与车流按游戏编排。港铁沿线用车窗景观压缩距离。机场 A11、A21 及迪士尼站外 R8 作为环境车，尚未开放登乘。只制作站外公共地区，不进入主题园区。

## 复验

起始提交 `7825b5a`，在前批长测时基于 `6d5d96e` 准备站区。以暂存文件独立构建，`npm test` 通过 106 项，`npm run build` 输出 `index-BWq3yrL9.js`。在 Chrome 159.0.8154.113 运行 `npm run menu` 检查三档触屏尺寸。`npm run lantau` 以 1280×720 从普通联程菜单连续完成上面两条，途中在车上保存、刷新、读档，检查列车、余程与六倍行程速度。合计 393.2 秒实际时间、2761.5 城市秒、30 个截图点，采样期间平均 59.9 帧每秒，超过 100 毫秒的间隔 2 次，最长 166.7 毫秒。含截图与读档操作，详情见[联程记录](lantau-validation/journeys.json)。城市秒包括跳至下一班车的等待。

`npm run observe` 以 1152×648 从独立测试存档在四处各停两分钟。每帧检查人物跟随与画面提交，每 250 毫秒抽取一次主输出最近 2048 帧的声音波形。各处均无失跟、空帧、位移或浏览器错误。表内峰值为归一化采样绝对值，暂停 370 毫秒后复查。此测试不评价音色。[原地观察汇总](lantau-validation/observe.json)含首末帧样本和人群变化。

| 地点 | 实际秒 | 帧 | 平均帧率 | 最长帧 ms | 声音峰值 | 暂停后 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [T1 觀景窗](lantau-validation/apron.png) | 120.01 | 7202 | 60.01 | 16.8 | 0.0629 | 0 |
| [機場巴士總站](lantau-validation/bus.png) | 120.01 | 7201 | 60.00 | 16.8 | 0.0447 | 0 |
| [迪欣湖](lantau-validation/lake.png) | 120.01 | 7202 | 60.01 | 16.8 | 0.0669 | 0 |
| [圓方中庭](lantau-validation/plaza.png) | 120.01 | 7202 | 60.01 | 16.8 | 0.0054 | 0 |

帧率来自本机无头 Chrome，并行运行测试，其他设备仍需单独实测。机场使用同一个城市时钟驱动车辆、牵引车、行李车的运动和对应的声音。湖面浪声、喷泉水声按距离混合。

## 工作流记录

执行 WF-BLOCK 2.1、WF-HD2D 2.1、WF-BUILDING 1.4、WF-PROPS 1.1、WF-LIGHT 2.0、WF-ITERATE 1.0 和 WF-SCENE 1.7 至 1.8。依次核对站口与行人网络，搭建分层模型，接入联程、客流和声景，导出构建，复测路线与存档。WF-CHAR 2.0 复用白帽与街坊图集。保留 Unity 原档，跳过新图集生产、Unity 烘焙与全港数据提取。未作全城美术通过的结论。

用旧 H2 和 ICC 楼梯与新商场实体同时做三角面测试，发现中庭下部侵入车道和步道。抬高梁底，缩进首层。另在梯上和街边发现上层楼板、站牌挡住角色，改成分件裁切，站内关闭街景穿透提示。以正视、左右 20° 和三档焦距沿站外路径复验。将[几何、视线及声音检查](../../../workflows/10-hd2d/scene-assembly-validation.md)按 WF-MAINTAIN 1.0 回写，继续保留不同层级的实际碰撞面。
