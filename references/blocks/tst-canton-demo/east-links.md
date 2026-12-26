# 红磡对向换乘与尖东总站

2026-12-27 核查。基线为 F2 的 `6d5d96e`。按 WF-BLOCK 2.1 验证站序、路侧和高差，按 WF-BUILDING 1.4、WF-PROPS 1.1、WF-SCENE 1.6 组合沿街楼体、站台与行人。复用城巴站牌、角色图集和路面材质，跳过新角色、商标和图片生产。游戏美术待用户确认。

## 站序与方位

运输署 [完整站序](https://static.data.gov.hk/td/routes-fares-xml/RSTOP_BUS.xml) 2026-12-21、城巴 [H1 outbound](https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/H1/outbound) 与 [H2K inbound](https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/H2K/inbound) 2026-12-27 分开核实。参见[路线、站序对照和原始 EPSG:2326 路线](../../../data/blocks/tst-canton-demo/sightseeing.json) 与[提取脚本](../../../scripts/build_sightseeing.py)。表中序号统一取运输署 ROUTE_SEQ 1，八个站位 STOP_PICK_DROP 都为 3，可上下客。城巴数据含有未匹配的 001399，不能按数组下标直接连接。仅开放下表区段。H1 第 14→15 站的线路形状长 7,799.85 米，不能直接套用 H2 的反向隧道。

| 路线及序号 | TD | 城巴站位 | 投影参考 X, Z | 游戏前门 X, Z |
| --- | --- | --- | --- | --- |
| H1 8220 第 15 站 | 9015 | [001475 海底隧道巴士轉乘站](https://rt.data.gov.hk/v2/transport/citybus/stop/001475) | −107.07, −546.33 | −107.07, −550.60 |
| H1 第 16 站 | 4147 | [003301 星光大道](https://rt.data.gov.hk/v2/transport/citybus/stop/003301) | 184.00, −366.37 | 239.30, −324.00 |
| H1 第 17 站 | 1286 | [001589 尖東站](https://rt.data.gov.hk/v2/transport/citybus/stop/001589) | 247.94, −202.96 | 239.30, −202.96 |
| H1 第 18 站 | 7006 | [003559 香港文化中心](https://rt.data.gov.hk/v2/transport/citybus/stop/003559) | 237.77, −72.99 | 239.30, −72.99 |
| H2K 1000437 第 11 站 | 1279 | [001587 尖東站](https://rt.data.gov.hk/v2/transport/citybus/stop/001587) | 229.46, −233.17 | 227.50, −233.21 |
| H2K 第 12 站 | 10000344 | [003887 尖沙咀東](https://rt.data.gov.hk/v2/transport/citybus/stop/003887) | 78.86, −453.75 | 78.86, −453.75 |
| H2K 第 13 站 | 9014 | [001476 海底隧道巴士轉乘站](https://rt.data.gov.hk/v2/transport/citybus/stop/001476) | −111.24, −582.52 | −111.24, −582.52 |
| H2K 第 14 站 | 7136 | [002570 伊利莎伯大廈](https://rt.data.gov.hk/v2/transport/citybus/stop/002570) | 951.41, −427.96 | 951.41, −427.96 |

投影列使用城巴经纬度，经 OGC CRS84 → EPSG:2326 后按[海隧脚本的 stage 函数](../../../scripts/build_cross_harbour.py)进行 0.45 缩放及分段对齐。道路关系另对照 [OSM 本地道路](../../../data/hong-kong/osm/roads.geojson) 42293610 北行、85460136 与 1287326504 高架走向、103020536 麼地道站内行车方向。© [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，ODbL。

## 步行与高差

核查 [地政总署三维行人网络](../../../data/hong-kong/pedestrian/paths-hk1980.json) 双向、已启用的路径，按相邻三维端点完全相等连接。以下负号表示反走。米数以原始三维顶点折线计算，起讫点均取所列两条记录的末端，原始 H 与游戏层高分开。

- 240016145 北向月台 → 240016018 [红磡站 D1 外](https://www.mtr.com.hk/archive/ch/services/maps/huh.pdf) 共 245.20 米。新增路段经过 −240016242、−240016070、240016021、240016080、240016100、240015851，H 为 4.50 → 9.71 → 4.41。接 [南向站至 D1 外的九段](cross-harbour.md)。两侧须上下楼，未验证无障碍替代路径。
- 240019377 星光大道 → 240018741 尖東站 → 240019069 文化中心两段分别为 353.82 和 304.52 米。游戏沿梳士巴利道南侧连既有南升降机及海滨步行网络。
- 麼地道站内 240019753、240019385 在投影位置 (79.94, −453.77) 首尾相接。本次只开放总站月台。未把途经车道、其他街区或铁路站口自动连为步行路径。

## 场景取舍

[布局](../../../web/src/eastLinksLayout.ts) 将 H1 北行站台与南行站台分开，共用理大附近的环形引道。升至 12.20 米的东段高架跨过地面车流及 6.82 米步行桥，沿梳士巴利道南缘向西。为保证停车段净长，星光大道站随压缩路段整体移到弯道以西，保留站序和路侧。H2K 复用 H2 的三个同向前门，另设一个麽地道站内回旋及独立月台，沿原 H2 南行隧道到港岛。末段进出场、桥墩、路缘曲线、灯光和行人节奏均为游戏设计，不能推断实际车道数、班次及营业状态。

[街景](../../../web/src/eastLinks.ts) 参考[建筑存档](../../../data/hong-kong/osm/buildings.geojson) 的 33613654 平台花园、56754249 华懋广场、56790916 明辉中心、236051916 帝苑酒店及周边办公楼。[康文署设施目录](https://www.lcsd.gov.hk/clpss/sc/webApp/PhoneAddress.do)列出平台花园位于漆咸道南与梳士巴利道交界。[酒店官网](https://www.rghk.com.hk/hk/location-contact-us.php)确认帝苑位于麽地道 69 号。仅参考体量及街区功能。外立面、装卸区、绿化、棚架及通道标识为程序绘制，未核实的租户未挂品牌。

## 验证

在 web 运行 `node --test tests/east-links.test.mjs tests/cross-harbour.test.mjs tests/island-journey.test.mjs tests/passengers.test.mjs`，共 11 项通过。共用 [Three.js 几何扫描](../../../web/tests/road-clearance.mjs)，每 0.05 秒检测 12 米车身、坡度、净空及路面支撑。按最多 0.14 米间隔检查步道、楼梯和桥面，另测前门、中门、站柱、双向路径与总站隔离。Chrome 880×495 检查站台、车窗与楼梯。修正原有北侧站牌误封南侧人行道、麽地道回转扫过路缘和旧底板遮住海面的问题。复验取样覆盖 H1 高架、H2K 月台和两端楼梯。未收录浏览器缓存及本机存档。
