# 机场铁路与欣澳换乘

香港时间 2026-12-27 核对。执行 WF-SCENE 1.7、WF-BUILDING 1.4、WF-PROPS 1.1 的站序、分层、建模、乘客、门位和实机复验步骤。起点为 `6d5d96e` 上已独立暂存的 [F3 东铁线](east-rail.md)。使用 Three.js 程序几何和既有角色，跳过 Unity 导入及新图集生成。原图仅作核对，项目未收录原件。运营方标识及商标权利归各权利人。

## 线路与月台

[港铁线路及车站 CSV](https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv) 沿用 F3 快照，SHA-256 为 `e0e781152e2e6c5f6d7763262acbae76577b71ca4c66b4b7b72a97252175e0c3`。对照[路政署东涌线说明](https://www.hyd.gov.hk/tc/road_and_railway/railway_network/tcl/index.html)及以下位置图。表中按离开香港站、返回香港站的顺序列月台，最后一列是位置图 PDF 的 SHA-256 前 16 位。方向牌显示真实方向，实装范围见[路线表](../../../web/src/railRoutes.ts)。

| 官方位置图 | 机场快线 AEL | 东涌线 TCL 与迪士尼线 DRL | 可用范围 | 摘要 |
| --- | --- | --- | --- | --- |
| [香港 HOK](https://www.mtr.com.hk/archive/ch/services/layouts/hok.pdf) | L2 的 1 | TCL 在 L4，往东涌有 3、4，游戏取 3 | A 接国际金融中心 | `4fe1f2f33e5fe932` |
| [九龍 KOW](https://www.mtr.com.hk/archive/ch/services/layouts/kow.pdf) | 1、2 | TCL 3、4 | D1 接圆方 | `87264fc64784f7ff` |
| [奧運 OLY](https://www.mtr.com.hk/archive/ch/services/layouts/oly.pdf) | 不停车 | TCL 1、2 | 停站 | `8451cc6ed5b44647` |
| [南昌 NAC](https://www.mtr.com.hk/archive/ch/services/layouts/nac.pdf) | 不停车 | TCL 3、4 | 停站，本批未接屯马线 | `87eb895377860dc9` |
| [荔景 LAK](https://www.mtr.com.hk/archive/ch/services/layouts/lak.pdf) | 不停车 | TCL 3、4 | 停站，本批未接荃湾线 | `c99c5137be2f20a6` |
| [青衣 TSY](https://www.mtr.com.hk/archive/ch/services/layouts/tsy.pdf) | 1、2 | TCL 3、4 | 停站 | `74576a6c2939b616` |
| [欣澳 SUN](https://www.mtr.com.hk/archive/ch/services/layouts/sun.pdf) | 不停车 | TCL 1、2 与 DRL 3 | 去程 1 → 3 同层，返程 3 → 2 过天桥 | `53a57d0a1d94b3a9` |
| [機場 AIR](https://www.mtr.com.hk/archive/ch/services/layouts/air.pdf) | 往机场取 1，往香港取 2 | 无 | 接一号客运大楼 | `272922ffa0490cf4` |
| [迪士尼 DIS](https://www.mtr.com.hk/archive/ch/services/layouts/dis.pdf) | 无 | DRL 1 | A 接站外广场 | `f6070a8c0527225e` |

- [港铁机场快线车票与车费表](https://www.mtr.com.hk/ch/customer/tickets/tf_index.html)列出的票种与区间连接机场或博览馆与市区站。游戏只开香港、九龙分别往返机场。香港与九龙间的独立市内行程限定东涌线。机场快线往机场在沿途中途站只接客，回市区只落客。香港、九龙将分层的两个票务区并列成两个可独立开合的闸口，在站厅局部 Z=0、2.035，分别标示东涌线与机场快线。车上图的交叉色条表示同站有其他线，未实现跨票务区免费转乘或计费。
- [港铁机场站说明](https://www.mtr.com.hk/ch/customer/services/aestations_airport.html)与站图区分两个方向。游戏去程经 L6 / A 抵达一号客运大楼，再经地面模型上 L7 办理登机。返程经 L5 / D 进入市区方向月台。铁路端省去普通闸门，导向牌和地面箭头按方向切换。到达旅客须走出 A 后才能从 D 进站。未开放[二号客运大楼相关月台](https://www.mtr.com.hk/archive/corporate/en/press_release/PR-26-037-E.pdf#page=9)、博览馆、东涌站及沿途其他街道出口。中环和香港站已有付费换乘通道，当前游戏仅通过站外步行衔接。
- 站口复用 [F2 的 Geofabrik 数据和投影方法](rail-models.md)，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)／Geofabrik，ODbL。由 CRS84 经度、纬度转 EPSG:2326，再用 [stage](../../../scripts/build_harbour_links.py) 变换至世界 X、Z。[香港站街道图](https://www.mtr.com.hk/archive/ch/services/maps/hok.pdf)（`fd1a407162a2c3ca`）A 参考节点 2555854346，投影 (653.56, 572.98)。[九龙站街道图](https://www.mtr.com.hk/archive/ch/services/maps/kow.pdf)（`247f91ba33ea8f5b`）D1 参考节点 12946994706，投影 (−361.44, 304.24)。迪士尼站 A 参考节点 2578042194，投影 (−1728.51, 5516.35)。[市区入口](../../../web/src/cityTerminalsLayout.ts)、[机场分层入口](../../../web/src/airportLayout.ts)及[欣澳支线终点](../../../web/src/resortLayout.ts)分别处理地面坐标。列车使用另一套局部 X，不能和世界坐标或实测里程混用。

## 建模与简化

[车站和列车](../../../web/src/railModels.ts)保留三节剖面和统一门位。按[港铁机场快线坐椅翻新资料](https://www.mtr.com.hk/archive/corporate/en/press_release/PR-20-042-C.pdf#page=3)区分高靠背蓝色横排座、头枕、中间走道及行李架。东涌线使用普通纵向座椅，欣澳支线采用蓝座、金色吊环与饰边。未复刻完整编组、主题角色、特殊窗形和原车图案。

[香港工程师学会欣澳站介绍](https://hkie.org.hk/ea/en/project/86)、[绿色建筑奖现场图](https://www.gba.org.hk/download/GBA2006_eBooklet.pdf#page=19)支持弧形膜顶、半开放月台和低闸门。[立法会铁路进展文件](https://www.legco.gov.hk/yr04-05/english/panels/tp/tp_rdp/papers/tp_rdp0506cb1-1374-1e.pdf#page=2)及[工程师学会工程记录](https://www.hkengineer.org.hk/issue/vol32-may2004/activity_report/?id=2142)描述两站不同的设计方向。以现代白色拱肋、绿铁构件、砖柱和暖灯分别表现两站。保留近侧剖面，返程天桥压缩为跨升 1.68 游戏米的双梯段。游戏中的动线、台阶数量和净高不作实际无障碍导航依据。

[窗外场景](../../../web/src/railLandscape.ts)按区间和列车位置分层移动。参考[青马大桥](https://www.hyd.gov.hk/en/information_corner/hyd_factsheets/doc/e_Tsing_Ma_Bridge.pdf)、[汲水门大桥及马湾高架路](https://www.hyd.gov.hk/en/information_corner/hyd_factsheets/doc/e_Kap_Shui_Mun_Bridge.pdf)与[北大屿山环境研究第 2.5.27 节](https://www.epd.gov.hk/eia/files/applications/en/pp_685/eia_1456/progress/action_3539/doc/nldfs-section2.htm)。香港至九龙为海底隧道，往西过楼群、水道、悬索桥与斜拉桥，欣澳支线穿山后进入绿化路段。列车实际在大桥下层运行。为了在 25° 俯视剖面看到海和山，远景略倾斜、桥塔轮廓向远处错位。楼宇、船只、客机、灯光、时间和旅客活动为演出编排，未逐点重建桥下真实视野。

## 验证

在 `web/` 运行 `node --test tests/rail.test.mjs tests/shaTin.test.mjs tests/admiralty.test.mjs`。检查全体旧线路、十种新增出行组合、机场单向入口、沿途开门、乘客数和转乘中途读档。专项另对照两组闸门、列车车门与站台门、窗外桥架和支线林地的可见性。Chrome 主场景用站厅、月台、换乘、车窗和出站存档复验。美术仍待用户验收。
