# 尖东至红磡 · 科學館徑天桥和海隧两侧站台

2026-12-27 香港时间，起始 `ebf9e41`。按 WF-BLOCK 2.1 第 0–2 步执行，调用 WF-SCENE 2.4 的步线与层级核对、WF-BUILDING 1.4 和 WF-PROPS 1.1 的临街对象辨认。沿用本地归档，交付[派生 JSON](../../../data/blocks/tst-canton-demo/hung-hom-walk.json)及[复算脚本](../../../scripts/build_hung_hom_walk.py)。此处不重建地图快照、不制作商业招牌与角色，模型、碰撞和实机验收另据集成记录。

## 缺口和目的地

基线 [network.ts](../../../web/src/network.ts) 的显式步行边用完全相同的 X、Z、Y 端点分组，不计乘车。广东道主网已经通过尖东海旁、[麼地里天桥](mody-walk.md)接上 003887。海隧红磡侧两处巴士站与 D1 外属于另一个分量，共 24 个端点、约 299 游戏米边长。两组最近节点相距约 150.4 游戏米，直线横切车道。新段优先衔接现有两组，不改港铁收费区或借用车辆隧道。

沿用[城巴方向和运输署站序](east-links.md)、[观光线路归档](../../../data/blocks/tst-canton-demo/sightseeing.json)。2026-12-21 运输署[完整站表](https://static.data.gov.hk/td/routes-fares-xml/STOP_BUS.xml)和[站序](https://static.data.gov.hk/td/routes-fares-xml/RSTOP_BUS.xml)与 2026-12-27 已存城巴数据分开，按站号配对。三站本段上下客值为 3。下表 CTB 次序取该方向返回次序，TD 次序取方向 1 的 ROUTE_SEQ。H1 的 001399 等未匹配记录会让顺序产生偏差。

| 位置 | 城巴方向、次序、站位 | TD 路线、次序、站位 | 城巴投影 X, Z | 站点到对应步线垂足的横差 / 垂足到选用端点的沿线距离 |
| --- | --- | --- | --- | --- |
| 麼地道 | [H2K inbound](https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/H2K/inbound) 9 · 003887 | 1000437 · 12 · 10000344 | 78.86, −453.75 | 2.09 / 1.20 m |
| 海隧北行，往尖沙咀 | [H1 outbound](https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/H1/outbound) 16 · 001475 | 8220 · 15 · 9015 | −107.07, −546.33 | 4.88 / 47.26 m |
| 海隧南行，往港岛 | H2K inbound 10 · 001476，和[现有 H2](cross-harbour.md)共站 | 1000437 · 13 · 9014 | −111.24, −582.52 | 6.38 / 66.12 m |

起点为 240019753 和 240019385 的公共端点，逐值核对[上一段原始起点](../../../data/blocks/tst-canton-demo/mody-walk.json)。北向选 240016196 与月台步线 240016145 的公共端点，南向选 240015842 与 240016095 的公共端点。第三出口取 240016018 的站侧末端，和[旧九段户外步线](../../../data/blocks/tst-canton-demo/cross-harbour.json)的原始 ENH 完全一致。末点对应[红磡站街道图](https://www.mtr.com.hk/archive/ch/services/maps/huh.pdf) D1 外，不代表已开放车站内部。表中横差不作为可走捷径，以下里程也不计站点与步线端点的附加短接。

## 实测路径

[地政总署 3D 行人网络](https://portal.csdi.gov.hk/csdi-webpage/dataset/landsd_rcd_1637222018065_52265)元数据版本 2026-09-16、采集 2026-10-23、[本地选区](../../../data/hong-kong/manifest.json) 2026-11-01。由 [34,282 条原生路径](../../../data/hong-kong/pedestrian/paths-hk1980.json)筛得 34,110 条 Enabled=1、Direction=0 的单段折线。保留 EPSG:2326 米制 E、N 和 EPSG:5738 HKPD 高程 H，原始三维端点完全相同才接边。按三维顶点折线长求排除升降机的最短路，并反向重算。选中路径全部为户外、PositionCertainty=1、无 AccessTimeID。时段未填不足以证明今天全天开放。

| 从同一站区端点出发 | JSON 分段及次序 | 3DPN 段数 | 三维折线米数 |
| --- | --- | ---: | ---: |
| 公共段至桥上首个分岔 | `common` | 50 | 481.483 |
| 海隧北行月台 | `common` → `north` | 53 | 514.312 |
| 红磡站 D1 外 | `common` → `overRoad` → `d1` | 54 | 596.744 |
| 海隧南行月台 | `common` → `overRoad` → `south` | 57 | 615.970 |

每一段的 `parts.*.legs[].vertices` 是从零开始、含两端的下标，`reverse` 表示逆原始折线走。下表从 `parts.*.enh` 和 `design.xz.*` 同下标读取。后者只做基准轴投影，尚未为车辆、建筑或层高调位。

| 分段及顶点 | 现场含义 | 投影 X, Z | HKPD m |
| --- | --- | --- | ---: |
| common 0 | 麼地道总站 | 79.94, −453.77 | 4.0895 |
| common 26 | 麼地道转入科學館道前 | 41.39, −512.07 | 4.1280 |
| common 30 | 科學館道过路处近端 | 40.60, −516.38 | 4.2775 |
| common 31–32 | 安全岛两端 | 38.89, −518.76 至 38.37, −519.49 | 4.1979 至 4.1734 |
| common 33 | 过路处另一侧 | 37.31, −520.96 | 4.1237 |
| common 40 | 康莊道向西北 | 20.36, −531.18 | 4.0354 |
| common 57 | 科學館徑转角 | −39.46, −518.09 | 4.6527 |
| common 59–60 | 逆 240016032 上楼 | −41.49, −518.44 至 −47.94, −514.34 | 4.4329 至 9.8250 |
| common 61–69 | 科學館徑弧形桥 240016030 | −48.89, −513.76 至 −76.63, −527.36 | 9.8250 |
| common 71 | 暢運道天桥分岔 | −75.78, −530.60 | 9.8250 |
| north 1–2 | 240015988 下楼到北行站 | −77.15, −530.92 至 −83.71, −532.47 | 9.8250 至 4.3919 |
| north 4 | 北行站步线东南端 | −89.93, −534.01 | 4.4660 |
| overRoad 4 | 240016011 末端，第二分岔 | −64.71, −572.68 | 9.8250 |
| d1 2 | D1 外 | −62.56, −581.02 | 9.5054 |
| south 1–2 | 逆 240015835 下楼到南行站 | −66.89, −573.20 至 −73.50, −574.78 | 9.8250 至 4.3293 |
| south 5 | 南行站步线东南端 | −81.27, −576.65 | 4.3394 |

按[地政数据字典 4.4–4.7](../../../data/hong-kong/reference/3DPN_DataDictionary_v2.2.pdf)，站内 240020027 为其他过路处（33）。科學館道的 240020090、240020354 为警示过路（32，Cautionary），中间为安全岛 240020355（6），不得由此画成灯控或斑马线。沿途 11 段为车辆出入口（7）。两侧楼梯（12）及所选天桥（2）均有盖，地面没有全程连续遮雨的依据。

[时段关联表](../../../data/hong-kong/pedestrian/relations.json)还提供另一项筛查结果。排除 WheelchairBarrier=1 后分别到北向、D1、南向的候选为 525.210、601.251、619.755 米，包含室内升降机。240016935 对应 290000967，周六 10:30–11:30 标 CLOSE。北向 240016927 与南向 240016928 对应 290000965、290000966，周六 11:30–15:30 标 CLOSE。保留为候选，不据此承诺无障碍全程、实际营运状态或实时可用性。

## 街侧与设计建议

[本地 OSM 道路](../../../data/hong-kong/osm/roads.geojson)、[楼体](../../../data/hong-kong/osm/buildings.geojson)、[面状设施](../../../data/hong-kong/osm/poi_areas.geojson)及[地点](../../../data/hong-kong/osm/pois.geojson)来自 Geofabrik 2026-10-22。© [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，派生地理信息沿用 ODbL 1.0。地政总署、运输署和城巴分别按原来源及[空间数据共享平台条款](https://portal.csdi.gov.hk/csdi-webpage/doc/TNC)等适用条件保留署名。选区资料、商标及照片不归入代码许可。

- 麼地道 103020619 沿线参照海景嘉福 56754242、千禧新世界香港酒店 56754241。过科學館道 88718984／857186486 后接康莊道 85460158，靠内陆一侧依次参照消防处总部 184428263、尖东消防局 927570104、唯港薈 121554924 及大學樓 236028367。此处只确认楼址和设施类型，未验证招牌、店铺或外观近照。
- 对照科學館徑 152073855、梯道 184883531、桥 1191389379／152073894 和暢運道上盖 152073897 的相对方位。23 个 OSM 对象保存在 `design.osmContext`，面只保留外环，不能用这些对象的平面交点增加 3DPN 连边。
- 基准投影复用 [build_mody_walk.projection](../../../scripts/build_mody_walk.py)，原点 EN (835416.617, 817781.248)，旋角 9.275097°，比例 0.45，按广东道不同里程校正，+X 南，−Z 东。比例只用于平面，HKPD 和游戏 Y 分栏记录。
- 基线[東段平台](../../../web/src/eastLinksLayout.ts)两端可用 `eastPaths[5][0]` (64.324, −483.550) 和 `eastPaths[0][1]` (−90.730, −537.024) 接合，地面 Y=0.22。两处桥上分岔应按 y=6.82 适配[现有 D1 上层路径](../../../web/src/crossHarbourLayout.ts)，不把既有西北侧另一座桥当作同一跨。建议保持科學館道安全岛的独立等候区，避开 H2K 出场中心约 (34, −514)。基准投影的康莊道地面步线会落入压缩后的 H2 车道，需向 +Z 侧退让再上桥。往 D1 的支臂应单独验证 H1 高架桥底、桥墩、巴士上层、步行镜头和桥下行人净空。以上为建议，最终模型布局以运行时为准。

## 离线复验

2026-12-27 的[首轮舞台布局](../../../web/src/hungHomLayout.ts)在 (45, −512) 与 (28.8, −512) 之间设置两段过路和 (39, −512) 的等候点。按当时的 H1、H2、H2K 路线各以 0.08 游戏秒步长取车辆中心，投影至步线最近点，排除桥上、桥下垂直错层后，H2K 第二段过路约在 (34.01, −512.09) 与车辆相交。第一段过路的岛侧端点距车流中心最近约 4.97 游戏米。应测试双方让行和行人到岛后再次等候。此为地理布置预检，仍需对整车扫掠和完整模型复验。

从项目根目录使用安装了 pyproj 的 Python 运行 `python3 scripts/build_hung_hom_walk.py --check`。去掉 `--check` 仅重写派生文件，不重跑全港提取。脚本检查档案 SHA-256、上次步线起点、两处桥上分岔、双向最短距离、梯段、升降机关闭时段及站序，并逐字节比对 JSON。派生文件 SHA-256 为 `3e284ba2b8222afee888f8e60ca4411d4d7f1ef4aecab409478330482283097f`。

## 康莊道立面复核

2026-12-27 核对以下历史机位，仅取建筑关系和立面特征，未复制照片或新增品牌。哈希为本次见到的原件 SHA-256，照片仍按各文件页的归属与许可处理。

| 机位与采用特征 | SHA-256 |
|---|---|
| [消防处总部 2019](https://commons.wikimedia.org/wiki/File:Fire_Services_Headquarters_2019.jpg) 弧面横窗、斜阶绿带和红闸车库 | `9188c8d0d4dd3ac1f54fc965ff0f7d85ec435d96f270725ea9f365fe24bc45c9` |
| [康莊道巴士视角 2013](https://commons.wikimedia.org/wiki/File:HK_Hung_Hom_康莊道_Hong_Chong_Road_tunnel_bus_view_Hotel_Icon_n_HKFS_HQ_Building_Mar-2013.JPG) 酒店竖窗肋、架空连廊和灰色侧墙 | `cf4821e2a1704f4e96fa6e1a4062f4f25dcf5b1601247bad383ae5893e143973` |
| [科學館道侧 2026](https://commons.wikimedia.org/wiki/File:HK_TST_尖沙咀東_East_Tsim_Sha_Tsui_科學館道_Science_Museum_Road_Fire_Station_HQ_n_Hotel_ICON_facades_October_2026_N13P_01.jpg) 侧窗和楼栋退让 | `8173780faef7e3c5a92fbdb89c286f0ebd15f440efeedc262d94d2d1cd2a1b02` |

[游戏街墙](../../../web/src/scienceFront.ts)中的消防车、前厅可见陈设、层数和体量是设计安排，未开放建筑内部。
