# 广东道 Three.js 试走

[维港红帆与海旁夜行](../docs/08-blocks/tst-canton-demo/passage.md) · 普通入口从广东道出发。用 `?scene=harbour` 直达红帆交会，`?scene=pier` 从尖沙咀码头前地走向海边，`?scene=west` 进西九。均从同一趟自动巡游推进，手动模式优先，重开仍从起点出发。

[广东道到维港黄昏](../docs/08-blocks/tst-canton-demo/cruise-review.md) · 自动巡游于 17 时 15 分从戏曲中心出发，沿街看店招，乘天星小轮回到尖沙咀钟楼。[54 秒实机短片](../docs/08-blocks/tst-canton-demo/cruise-review-validation/showcase.mp4)

[九龙往大围](../docs/08-blocks/tst-canton-demo/north-links.md) · 188 个地点，81 条预设。进入游戏会自动巡游，步行时按 B →「聯程」选「深水埗 → 旺角東 → 大圍」。直接预览用 [旺角东站](../docs/08-blocks/tst-canton-demo/mkk.md) `?walk=mkk`、[太子往深水埗](../docs/08-blocks/tst-canton-demo/ssp.md) `?walk=ssp` 或[城门河往大围](../docs/08-blocks/tst-canton-demo/taiwai.md) `?walk=taiwai`。

[自动巡游与移轴景深](../docs/08-blocks/tst-canton-demo/autoplay.md) · 进入游戏会自动走到戏曲中心站，登上 H2 露天上层。按 P 接管或重新出发，V 换视角，暂停可切换移轴。手动开局用 `?autoplay=0`。[53 秒实机录像](../docs/08-blocks/tst-canton-demo/autoplay-validation/cruise.mp4)

[浅水湾和机场到迪欣湖](../docs/08-blocks/tst-canton-demo/long-journeys.md) · 从广东道按 B →「聯程」选「淺水灣 → 麗海堤岸路 → 尖沙咀」或「九龍站 → 機場 → 迪欣湖」。直接步行到海边 `?walk=beach`，回 H4 站台 `?walk=beach-return`。从 T1 抵港大堂走到巴士总站 `?walk=airlake`，从迪欣湖巴士站走到湖畔 `?walk=airlake-return`。

[沙田公园到大涌桥路](../docs/08-blocks/tst-canton-demo/sha-river.md) · 放学后过河 `?walk=river`，傍晚回程 `?walk=river-return`。从广东道按 B →「聯程」选「沙田 → 城門河畔 → 瀝源橋」或「大涌橋路河畔 → 瀝源橋 → 紅磡」。

[旺角东到太子](../docs/08-blocks/tst-canton-demo/prince-walk.md) · 早市直走 `?walk=prince`，收档时折返 `?walk=prince-return`。按 B 选「聯程」的「尖沙咀 → 旺角東 → 太子」会走进旺角东站外和排档支路，「太子 → 花園街 → 尖沙咀」坐九巴 2 号回程。

[中环与金钟](../docs/08-blocks/tst-canton-demo/chater-walk.md) · 周日午间从中环站 A 走到金钟站 A 用 `/?walk=chater`，平日傍晚反向走到中环 7 号码头用 `/?walk=chater-return`。从广东道按 B →「聯程」可选「天星小輪 → 遮打道 → 金鐘」或「金鐘 → 遮打花園 → 天星小輪」。

[会展至金钟海滨](../docs/08-blocks/tst-canton-demo/north-walk.md) · 以 `/?walk=expo` 从会展入口走向海边，以 `/?walk=expo-return` 从金钟站 A 走回会展。两项均直接开始新游戏，不自动存档。广东道出发时，按 B →「聯程」选「會展 → 金鐘海濱 → 尖沙咀」，或选「金鐘 → 分域碼頭街 → 灣仔」。

[骆克道](../docs/08-blocks/tst-canton-demo/lockhart-walk.md) · 从波斯富街出发用 `/?walk=lockhart`，从菲林明道回程用 `/?walk=lockhart-return`。直达入口以新游戏开始自动步行，途中可取消，不写存档。默认仍从广东道出发。按 B →「聯程」选择「銅鑼灣 → 菲林明道 → 藍屋」或「修頓 → 菲林明道 → 銅鑼灣」。复测用 `node tests/city-walk.mjs 65` 和 `node tests/city-walk.mjs 66`。

[扩图与复验](../docs/08-blocks/tst-canton-demo/map-expansion.md) · 按 B →「聯程」，选「麼地道 → 紅磡 → 星光大道」或「海洋公園 → 深水灣泳灘 → 尖沙咀」。构建后用 `node tests/city-walk.mjs 63` 和 `64` 复走。用 `node tests/map-coverage.mjs` 检查步行互通区，可传旧 JSON 报告作唯一参数，对比原名单。

[车窗与海旁实机复拍](../docs/08-blocks/tst-canton-demo/window-streets.md) · 构建后用 `node tests/window-survey.mjs` 比对车窗，`node tests/city-film.mjs --window --review` 检查分时街角、机场与码头。

按 B 选「自選行程」，改目的地和偏好后出发。离队后按 B 选「繼續行程」。从 web 目录用 `node tests/planner-play.mjs` 复验两次离队与整页刷新。 见[自己排一天](../docs/08-blocks/tst-canton-demo/day-plan.md)。

组合行程选「鐘樓 → 天星小輪 → 中環」或「中環7號碼頭 → 尖沙咀」。候船可换座，入座按 V 看窗外。两个方向分别用 `npm run city-walk -- 61` 和 `62` 复验，`node tests/city-film.mjs --star --review` 导出 56 组对照。 见[从海面看两岸](../docs/08-blocks/tst-canton-demo/star-ride.md)。

组合行程选「修頓 → 東行電車 → 藍屋」或「柯布連道 → 西行電車 → 和昌大押」，候车时可改坐下层。`npm run city-walk -- 59` 或 `60` 复验，`node tests/city-film.mjs --tram --review` 导出对照。 见[湾仔搭叮叮](../docs/08-blocks/tst-canton-demo/tram-ride.md)。

选「旺角過雲雨 → 空中花園 → 女人街」午后出发。复验用 `npm run city-walk -- 58` 和 `node tests/city-film.mjs --market --review`。 见[旺角的一场雨](../docs/08-blocks/tst-canton-demo/market-day.md)。

选择「戲曲中心 → 圓方 → M+ → 北京道」。构建后运行 `npm run city-walk -- 57` 与 `node tests/city-film.mjs --west --review`。 见[从广东道走到西九](../docs/08-blocks/tst-canton-demo/west-walk.md)。

在组合行程选择「尖東夜行 → 星光大道 → 文化中心」。H1 夜班为游戏安排。构建后运行 `npm run city-walk -- 56` 与 `node tests/city-film.mjs --mody --review`。见[尖东夜行](../docs/08-blocks/tst-canton-demo/mody-walk.md)。

按 **T** 或点右上角时钟可以拖到任意一分钟、切换星期与晴雨，选择正常、固定或一分钟一天。车速另调。暂停会冻结两套时间，恢复存档保留模式。自动游历指定出发时段或选 H2K 夜车会先调到该时段。按 **F** 对比后处理。

完成构建后，`npm run daylight -- --cycle` 验证操作与实时时钟，`npm run solar-views` 输出十处机位，`node tests/city-film.mjs --solar --film` 输出 30 fps 帧序列。单独运行 `npm run street-soak` 做三轮冷热启动和十分钟原速步行。证据和限制见[光照与昼夜](../docs/08-blocks/tst-canton-demo/daylight.md)。

和 [Unity 工程](../unity/README.md) 并存的浏览器小样。直接读取仓库内的街区设计和原始图集，运行和构建不需要 Unity、Blender 或在线地图服务。请保留仓库目录结构。使用 Node.js 24+、npm 和支持 WebGL 2 的浏览器。

```sh
cd web
npm ci
npm run dev
```

打开终端打印的本机地址。在嵌入页面中先点一下画面。WASD 或方向键移动，Shift 快走，拖动也能走。向右走到海防道路牌右侧的开口，向上进入支路。主街上按住 Q 或 E 从侧面看建筑，松开回正。V 循环切换普通、近景和基准镜头。F 切换景深与调色。Esc 暂停、查看操作或回到起点。

```sh
npm test
npm run build
npm run preview
```

最后一条命令通过 HTTP 提供可独立部署的 `dist/`。另起终端在 web 下执行 `npm run smoke`，它会自行启动生产预览并使用本机 Chrome 跑路线。设置 `OBSERVE_SECONDS=120 npm run smoke` 追加两分钟驻足。输出在仓库 `.local/three-frontages/`。仅带 `?inspect` 时 canvas 会暴露当前行程、车辆、步行位置、朝向、镜头、货架与时间，供浏览器测试读取。

## 自动游历

步行时点「自動遊歷」或按 B，选择 H2 半岛酒店经旺角、西九、广东道、尖东、红隧至中环码头的任一区间，或 271 港威酒店至北京道、九巴 2 弥敦道双向分段。H2 后排为露天，前排和 271 上层有盖。可从站牌开始、步行到站或等下一班。步行到站不改变城市时钟，快进会推进全街活动。按空格或点屏幕动作可在横道前过街，车上可按钟或取消。到终点自动下车，可点提示步行回文利大厦。

车上按住 Q、E 或拖动侧看，V 轮换座后、座位视线、下层观察窗和车外跟拍。下层观察窗只切机位，白帽的座位保留。首次按键或点击后播放合成环境音，暂停菜单可关闭。

在 `npm run build` 后执行 `npm run ride`，本机 Chrome 使用正常控件跑站边、登楼、座位、暂停、按钟、下车和回程，在 `.local/three-ride/` 留实机证据。[乘车记录](../docs/08-blocks/tst-canton-demo/three-ride.md)另列 10 轮无渲染回归与限制。

选 H2 至尖东站后，可在出发前把后续步行设为「經 J 出口、海濱、天星碼頭步行至 A1」。B 还可选步行目的地。途中点 1× 加速或恢复，Esc 切换时段和雨天。海滨步行时可转身看维港。构建后用 `npm run harbour` 重走[尖东至海防道](../docs/08-blocks/tst-canton-demo/harbour.md)。港铁 J 斜道和升降机需按提示换层。

选 H2 西九文化区至尖东站，在「落車後」选「往返佐敦，經 A1 回廣東道」。从 J 经中间道通道走到尖沙咀站，进入荃湾线，体验来回两个方向。单独进入站厅时可自行选出口和方向。Esc 里的储存与读取使用当前浏览器、本网站下的一个本地存档。内嵌页面被浏览器限制本地储存时会提示暂存，刷新或关闭页面后失效。文件格式变化时回到已确认站点或起始步行区。

在生产构建后运行 `npm run interchange` 测试[换乘旅程](../docs/08-blocks/tst-canton-demo/interchange.md)。设 `SOAK=1 npm run interchange` 以原速跑十分钟及三个中途存读档点。另用 `npm run reload` 在竖屏上测试 271、整页重载和步行返站。

按 B 选「聯程」。先试「旺角 → 西九 → 尖東」，再试「旺角 → 尖東 → 柯士甸」，两条都会回文利大厦。去油麻地街市可选第三条，试九巴两个方向可选第四条。在环球贸易广场站下车后，选「圓方 → 藝術廣場 → M+」沿平台步行。组合游只从可步行到达的起点开始。详见[九龙联程](../docs/08-blocks/tst-canton-demo/kowloon.md)。用 `npm run kowloon` 复验前两条，截图与逐秒样本保存在 .local/kowloon/。

想坐车过海，在文利大厦按 B 选「聯程 → 尖東 → 灣仔 → 中環碼頭」，上车前选露天座。另一条「銅鑼灣 → 灣仔會展 → 金鐘」先在金钟换港岛线。雨天可坐有盖座，按 Esc 换天气。详见[港岛联程](../docs/08-blocks/tst-canton-demo/island.md)。运行 `npm run island` 在普通界面复验两次往返和海底读档，截图与报告输出到 `.local/island/`。

在「聯程」按旅程长短筛选，选出发时间和最后一站。想在红磡多逛一会儿，可在过海前按铃下车，到 D1 外走走，之后打开行程选「續乘」。先选「西九市集與草地球場」，再接「尖東 → 麼地道 → 銅鑼灣」，可以从市集逛到开篷夜游。按 Esc 切到周六或周日看摊位。查站名或线路请开「交通目錄」。目录含尚未开放的路段，只有已开通的巴士方向会出现乘车按钮。

在 web 目录构建后运行 `npm run menu` 检查触屏目录及横竖屏布局，`npm run seat-cameras` 对照有盖与露天座的四种机位，运行 `npm run day-trip` 测目录、中断、重载及换车。另分别运行 `npm run day-soak -- river`、`npm run day-soak -- coast`、`npm run day-soak -- night`，每次保留至少半小时，数据在 `.local/soak-*/`。三组均从新存档走普通界面。见[自由行记录](../docs/08-blocks/tst-canton-demo/day-trip.md)。

在广东道选「中環 → 機場 → 圓方」可走完客运楼各层，经九龙站转 H2。选「大嶼山與機場」会在欣澳换车，步行到迪欣湖，原路回到交通交汇处。返抵九龙站后走出闸到圆方，再入站乘机场快线。两条都能回文利大厦。通过 `npm run lantau` 复验乘车、保存、重载及返程，[机场与大屿山记录](../docs/08-blocks/tst-canton-demo/lantau.md)列有开放边界。

用 `npm run observe` 在观景窗、机场巴士总站、迪欣湖和圆方中庭各观察两分钟。也可用 `npm run observe -- '機場巴士總站'` 指定步行菜单中的地点。脚本会在测试浏览器写入起点存档，检查环境声主输出、暂停静音、人物位置、帧数和空帧。输出在 `.local/observe/`。

「旺角 → 女人街 → 波鞋街」从广东道出发，坐港铁到 E2，走过摊档和球鞋橱窗，乘两段扶梯上天台，从 D3 坐回尖沙咀。「尖沙咀 → 奶路臣街 → 西九」则从九巴 2 换步行和 H2。站厅出口和路口转向可以自己选。用 `npm run mong-kok` 复测[旺角街段](../docs/08-blocks/tst-canton-demo/mong-kok.md)。

「尖東 → 灣仔會展 → 藍屋」坐 H2 过海，下车后沿天桥走到升降机，经太原街、街市和蓝屋回利东街，从地下街 D 口坐港铁返程。「灣仔 → 修頓 → 和昌大押」走球场一圈，过电车轨道转往骑楼。电车是沿途景物，暂时只能看它靠站及乘客上下车。用 `npm run wan-chai` 复测[湾仔](../docs/08-blocks/tst-canton-demo/wan-chai.md)。

在「A21 / R8」中选 A21，默认机场出发，坐有盖双层车上层前排左窗，到旺角银行中心下车。选「迪欣湖 → 機場 → 旺角 → 灣仔」可自动走完整个联程。用 `npm run airport-bus` 复测联程，加 `-- --direct` 检查单程与桥上读档，加 `-- --real` 原速单程。详见 [A21](../docs/08-blocks/tst-canton-demo/airport-bus.md)。

在「自動遊歷」中选「聯程」，从广东道可选「機場 → 迪士尼 → 西九」或「迪士尼 → 青嶼幹線 → 旺角」。只坐 R8 则用「A21 / R8」选方向，落车后可接驳。游戏重放经迪欣湖的日间走法。观光巴士二层有两处露天座位，A21 与 R8 上层均有盖。

用 `npm run resort-bus` 验证从机场经青屿地下通道换车去乐园及西九回程，追加 `-- --out` 验证同站去旺角，追加 `-- --direct` 验证目录、座位及单程。用 `npm run day-soak -- resort` 原速走完全程。详见 [R8](../docs/08-blocks/tst-canton-demo/resort-bus.md)。

- 用 `node tests/route-times.mjs` 从出生点或行程的指定起点重跑全部预设。每 0.05 秒推进一步，检查落点与可通行面，周六清晨的结果写入 `../.local/route-times/times.json`。追加参数 `wet` 或 `night` 可验证周一黄昏下雨与周日晚上，分别输出同目录下的 `wet.json` 与 `night.json`。
- 构建后用 `npm run airport-load` 复测首次进机场巴士站至就座的原速帧间隔。用 `node tests/shuttle-exits.mjs` 逐项验证单程下车按钮、读档和浏览器禁止本地储存时的暂存。
- 在 `web/` 里用 `node tests/city-film.mjs` 获取各镜头首图，追加 `--film` 输出连续 JPEG。录像使用固定时间步，仅用于检查画面。若已安装 FFmpeg，在同一目录运行下列命令合成无声短片。生成的帧和视频均在仓库的 `.local/film/`，请预留足够空间。

```sh
cd ../.local/film
ffmpeg -framerate 30 -i frame-%05d.jpg -vf 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p' -colorspace bt709 -color_primaries bt709 -color_trc bt709 -an -c:v libx264 -crf 19 -preset medium -maxrate 2550k -bufsize 5200k -movflags +faststart -metadata comment="© OpenStreetMap contributors https://www.openstreetmap.org/copyright · HKSAR TD · Texture adapted from LN9267 https://commons.wikimedia.org/wiki/File:Haiphong_Road_13-04-2024.jpg CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/" hong-kong.mp4
```

## 修改入口

- [R8 行车与停靠](src/resortDriveService.ts)、[沿街设施](src/resortVerges.ts)、[竹篙湾](src/pennyBay.ts)、[青屿转乘站](src/lantauBBI.ts)、[巴士](src/resortBus.ts)。

- [机场巴士停靠和速度](src/flyoverService.ts)、[跨海公路](src/flyover.ts)、[车厢](src/airportCoach.ts)与[沿线剖面](src/flyoverSection.ts)。

- [天桥、球场、电车街道](src/wanChaiLayout.ts)、[太原街与利东街](src/wanMarketLayout.ts)、[电车时刻](src/wanTramLayout.ts)和[球场动作](src/southornPlay.ts)。运行 `node tests/court-sheet.mjs` 可从同一份代码导出球员图集、方向表和锚点。

- [女人街与两段扶梯](src/mongKokLayout.ts)、[西洋菜南街北段](src/argyleLayout.ts)、[路口选择](src/sideStreets.ts)。

- [香港与九龙站口](src/cityTerminalsLayout.ts)、[机场楼层](src/airportLayout.ts)、[迪欣湖步道](src/resortLayout.ts)、[列车沿线](src/railLandscape.ts)。

- [行程](src/packages.ts)、[续乘](src/leisure.ts)、[全港查询](src/directory.ts)、[常客](src/calendar.ts)、[周末街景](src/weekend.ts)和[南区](src/southLayout.ts)独立维护。

- [过海路段](src/crossHarbourLayout.ts)、[港岛站区](src/islandNetwork.ts)、[海岸](src/foreshore.ts)、[金钟](src/admiralty.ts)、[铁路路径](src/railRoutes.ts)和[换乘步骤](src/transfer.ts)分别维护。

- [组合行程](src/packages.ts)、[时段和存货](src/day.ts)、[雨场](src/weather.ts)、[弥敦道](src/nathan.ts)、[汉口道](src/hankow.ts)、[西九龙桥面](src/kowloonDrive.ts)和[柯士甸](src/austin.ts)独立编辑。

- [西九](src/westKowloon.ts)与[佐敦](src/jordan.ts)由 [districts.ts](src/districts.ts) 调度。[步行规划](src/network.ts)通过[出入口](src/transfer.ts)衔接[港铁](src/rail.ts)，独立[站内渲染](src/railView.ts)和[闸外通道](src/unpaid.ts)。[save.ts](src/save.ts) 校验版本与行程。

- [walk.ts](src/walk.ts) 统一设计坐标和通行范围。[线路](src/transit.ts)、[自动行程](src/journey.ts)、[乘客](src/passengers.ts)、[派货](src/stock.ts)和[声场](src/ambience.ts)共用游戏时钟。[main.ts](src/main.ts) 处理输入、暂停与 WebGL 恢复。
- [art.ts](src/art.ts) 装载图集，按材质和几何体实例化重复件。[street.ts](src/street.ts) 摆放地面和树木，[furniture.ts](src/furniture.ts) 提供站牌、路牌、路灯和栏杆。
- [shops.ts](src/shops.ts) 装配广东道各楼。[北段商业楼](src/north.ts)、[Apple](src/showroom.ts)、[文利与莎莎](src/manley.ts)、[流尚坊](src/plaza.ts)、[恒利](src/hanley.ts)、[帝国与新港](src/corners.ts) 独立编辑。[facade.ts](src/facade.ts) 提供基础饰面、玻璃和窗。改动后用 [models.test.mjs](tests/models.test.mjs) 检查模型是否侵入步行区。
- [life.ts](src/life.ts) 将角色图集、[巴士](src/bus.ts) 和[的士](src/taxi.ts) 映射到可见物。[view.ts](src/view.ts) 负责镜头、实时光影和深度后处理。[occlusion.ts](src/occlusion.ts) 只对遮住角色的小片前景做点阵裁切。
- [立面与转角 v2](../docs/08-blocks/tst-canton-demo/three-frontages.md)、[初版试走](../docs/08-blocks/tst-canton-demo/three-pilot.md) 和[技术评估](../docs/07-validation/three-feasibility.md) 说明许可、验证范围和未完成项。贴图改编和品牌保留各自权利说明。
