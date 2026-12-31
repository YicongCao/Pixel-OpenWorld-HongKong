# 尖东至红磡的 H2 侧视巡游复验

2026-12-31，起始提交 `70b4670`。按 WF-SCENE 2.7 整合沿街可见面与换乘人群，调用 WF-BLOCK 2.1 的街侧核验、WF-BUILDING 1.4、WF-PROPS 1.1、WF-LIGHT 2.3 与 WF-ITERATE 1.1。仅精修既有路线，跳过全区重提取、Unity 制作、角色与品牌图集重建。保留原站序、隧道和 J 出口，照片只作核对。

## 初看片段与取证

在 1280×720 的 Chrome 窗口从默认自动巡游起步，按每秒 30 步推进，每隔 5 秒从第 158 秒抽帧至第 298 秒。按画面射线核对实际可见的地块。视线穿过透明网格和远景代理时，以可见实景模型和街侧资料复核。

- **176–185 秒**。从梳士巴利道只能看见两幢连续的空墙。对照[麼地道档案、酒店照片与门店目录](mody-walk.md)，面向这条路的是帝國中心与海景嘉福酒店两处模型的另一侧。原有商户招牌、酒店入口、站内车道和过街点留在原处。补临海立面、露天桌椅、灯具、食客、花槽与散步者。复用酒店原牌的图形和色彩。新招牌的朝向、露台外摆与门窗是美术设计，未将已核对的麼地道租户移到南面。
- **212–224 秒**。原先可见重复树阵和大片平地。核对[理大校园图](https://www.polyu.edu.hk/campus-map/pdf/CampusMap.pdf)和[已有 T、U 楼投影记录](cross-harbour.md)。[康莊道夜照](https://commons.wikimedia.org/wiki/File:Cross_Harbour_Tunnel_Bus-Bus_Interchange_bus_stop_01-11-2025%282%29.jpg)及[面向理大的街景](https://commons.wikimedia.org/wiki/File:Hong_Chong_Road_near_Cross_Harbour_Tunnel_Toll_Plaza.jpg)可见深红色竖向墙肋、圆形核心筒、挑檐和细长灯窗。由此安排红砖立面、校名、行人路与过路学生。楼体和校名沿既有环路压缩，未将外墙当作新校门。
- **263–293 秒**。巴士在往香港岛的 001476 长时间停车，原剖切镜头隐去棚顶后只剩停车楼、站牌和几根柱子。对照[港铁红磡站街道图](https://www.mtr.com.hk/archive/en/services/maps/huh.pdf)、[车站位置图](https://www.mtr.com.hk/archive/en/services/layouts/huh.pdf)及[南北站位和天桥连接档案](east-links.md)，保留原有 D1 外接、两片站台、停车楼和两侧楼梯，未新增站内可达空间或搬用 A1 口。停车楼与港铁标识位于车站侧，站名按[城巴 001476](https://rt.data.gov.hk/v2/transport/citybus/stop/001476)保留，北行 001475 另设。

[南行月台近照](https://commons.wikimedia.org/wiki/File:Cross_Harbour_Tunnel_bus_stop%28To_Hong_Kong_Island%29_06-08-2020.jpg)可见白色圆柱、黄色排队线、蓝色分带、红黄小亭与棚下灯管。[理大方向俯视](https://commons.wikimedia.org/wiki/File:HK_PolyU_campus_view_Hong_Chong_Road_May-2013.JPG)可见连续广告带。[2026 年天桥](https://commons.wikimedia.org/wiki/File:Cross_Harbour_Tunnel_Bus_Interchange_footbridge_04-09-2026%281%29.jpg)用于核对跨街分层。棚后横梁保留于剖切画面，采用程序绘制的红帆和维港晚霞。图案、站名带、座椅和亭位是游戏编排，未复刻临时广告或声称旧亭仍营业。使用既有 NPC 图集安排经过人群、坐候者与咨询者，行动取游戏时间，保持黄线内的通道和上下车口可用。

地图原始定位见[红磡步行核查](hung-hom-walk.md)和[红隧投影](cross-harbour.md)，沿用 3DPN 与 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 的既有映射。核查用港铁英文 PDF 的 SHA-256 为街道图 `2874fd37f8e8dfa16dbc907527ed7bb0ba53b1fed8a7b23df6be6b11eecbfa2f`、位置图 `c2c54c623293fe44031971ac20c16dea6d9ff40265d20cb729366fee909e005d`。

## 执行与复验

- [立面与路人](../../../web/src/huhFronts.ts)、[站台和换乘活动](../../../web/src/huhPlatforms.ts)由 [eastLinks](../../../web/src/eastLinks.ts) 接入，按街块及人员距离裁剪。[原树阵](../../../web/src/crossHarbour.ts)仅跳过与新外摆、校名重叠的位置，保留其他地块的种子序列。
- 首版出现餐桌被树丛穿过、酒店牌被石柱遮住、校名与灯柱重叠。已调整独立招牌深度，局部避开树和灯柱并复拍。Vite 独立构建后复核常规 34 帧，22 时 176、183、217、273、288 秒，22 时雨天 183、217、273 秒。三组均能跟踪主角，273 与 278 秒间换乘者持续移动。保留了掠过的桥栏和树冠。168 秒附近和 230–250 秒环路仍有开阔空地，未覆盖全程实速表现、真实广告轮换、天气下各商户营业及所有行人的避雨反应。
- 在 web 下执行 `npx tsc --noEmit`、Vite 构建及 `node --test tests/{huh-reel,east-links,hung-hom,cross-harbour,mody-walk,coach-infill}.test.mjs`，35 项通过。[专属测试](../../../web/tests/huh-reel.test.mjs)检查南行月台、北向阶梯接驳净空、候车与远距裁剪。以上为技术与固定机位复核，美术待评审。
