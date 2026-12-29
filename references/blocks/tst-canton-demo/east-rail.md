# 红磡、沙田与南港岛线

后续已开放[旺角东站 B 口与 1、3 号月台](mkk.md)。[大围 A 口](taiwai.md)仍只到站外。下文保留初版开通范围。

香港时间 2026-12-27 核对。对应 WF-SCENE 1.6、WF-BUILDING 1.4、WF-PROPS 1.1 的 Three.js 程序建模分支。以 [F2 车站和站口](rail-models.md) 为起点，F2 交付为 `6d5d96e`。下列原图和位置图供核对。项目中只保存来源和独立建模结果，标志及照片权利归对应权利人。未执行 Unity 导入与贴图生成步骤。

## 站序与换乘

采用[港铁路线及车站 CSV](https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv) 的线路、站码和方向，SHA-256 `e0e781152e2e6c5f6d7763262acbae76577b71ca4c66b4b7b72a97252175e0c3`。下表给出官方位置图及 PDF 的 SHA-256 前 16 位。月台按图中的行车方向选择，多月台方向固定其中一座。现场可按班次使用另一月台。

| 站图 | 路线与可用方向 | 游戏停站处理 | PDF 摘要 |
| --- | --- | --- | --- |
| [金鐘 ADM](https://www.mtr.com.hk/archive/ch/services/layouts/adm.pdf) | 东铁线 L5 的 7、8 往罗湖／落马洲，南港岛线 L6 的 5、6 往海怡半岛 | 分别取 7、5，接已有金钟 A。原 3、4 在 L2，1、2 在 L3 | `6122b8abdf5ceb0d` |
| [會展 EXC](https://www.mtr.com.hk/archive/ch/services/layouts/exc.pdf) | 1 北行，2 往金钟 | 停站，无地面 | `18ae15d26500d8bd` |
| [紅磡 HUH](https://www.mtr.com.hk/archive/ch/services/layouts/huh.pdf) | 东铁线 L1 的 1 北行、4 往金钟，屯马线 G 的 3 往屯门、2 往乌溪沙 | 接[隧道巴士转乘站与 D1](cross-harbour.md) | `c2c54c623293fe44` |
| [旺角東 MKK](https://www.mtr.com.hk/archive/ch/services/layouts/mkk.pdf) | 1、2 北行，3 往金钟 | 北行取 1，停站，无地面 | `76d9f78613ba546c` |
| [九龍塘 KOT](https://www.mtr.com.hk/archive/ch/services/layouts/kot.pdf) | 1 北行，2 往金钟 | 停站，无地面，未接观塘线 | `517ac9da4a3a7bc8` |
| [大圍 TAW](https://www.mtr.com.hk/archive/ch/services/layouts/taw.pdf) | 1 北行，2 往金钟 | 停站，无地面。未建红磡至大围的屯马线沿途各站，不在此跨线 | `74a12ecec01bef26` |
| [沙田 SHT](https://www.mtr.com.hk/archive/ch/services/layouts/sht.pdf) | 1、2 北行，3、4 往金钟 | 取 1、4，A3 出新城市广场 | `95af63499e9bd4cc` |
| [海洋公園 OCP](https://www.mtr.com.hk/archive/ch/services/layouts/ocp.pdf) | 南港岛线 1 往海怡半岛，2 往金钟 | 接 A 出口，金钟与本站之间没有中途站 | `6420f04fd77d9ab2` |

[线路表](../../../web/src/railRoutes.ts)联通 ADM–EXC–HUH–MKK–KOT–TAW–SHT、HUH–ETS–AUS 及 ADM–OCP。方向牌显示真实线路方向，游戏终点止于表中范围。中途四站可上下 NPC，玩家目的地列表不显示。单次选择保留直达和一次闸内换乘，TST 与 ETS 仍走既有闸外连接。站台 X 仅为局部演出坐标，红磡与尖东之间取 240，其余段沿用 120。商场／站厅与月台分别切面。跨层换乘把数层及转车大堂合成一段高差 ±2.16 的阶梯，不作实际通行高度、车费、班次或无障碍路线依据。

[站内模型](../../../web/src/railModels.ts)参考[东铁线 R 车](https://commons.wikimedia.org/wiki/File:East_Rail_Line_R_train_20210206_113827.jpg)、[南港岛线 S 车](https://commons.wikimedia.org/wiki/File:MTR_SouthIslandLine_STrain_A511-B906-A512_OCP.jpg)和[车厢](https://commons.wikimedia.org/wiki/File:MTR_S-Train_(1).JPG)，以深色前窗、中央疏散门、弧形红饰边、车身及吊环色区分新车。继续使用三卡、四组门、纵向座椅和共用切面。没有复刻真实编组、头等区及车身图案。站名牌、门位、线路简图与转车方向独立绑定。

实景核对了[红磡红柱与顶梁](https://commons.wikimedia.org/wiki/File:Hung_Hom_Station_East_Rail_Line_platforms_2023_12_part1.jpg)、[会展浅色墙面](https://commons.wikimedia.org/wiki/File:Exhibition_Centre_Station_platforms_2022_05_part3.jpg)、[旺角东绿色墙面](https://commons.wikimedia.org/wiki/File:Mong_Kok_East_Station_platforms_2025_05_part1.jpg)、[大围蓝牌](https://commons.wikimedia.org/wiki/File:Tai_Wai_Station_East_Rail_Line_platforms_2024_05_part5.jpg)、[沙田粉色包柱、木色格栅和圆形风口](https://commons.wikimedia.org/wiki/File:Sha_Tin_Station_platforms_2026_02_part2.jpg)、[海洋公园浅蓝吊顶和绿色月台闸门](https://commons.wikimedia.org/wiki/File:Ocean_Park_Station_platforms_2022_06_part1.jpg)。地面站用较低闸门，站外轨景沿用封闭剖面，未按实地还原隧道和地面区段的切换。

## 沙田 A3 至城门河

[沙田街道图](https://www.mtr.com.hk/archive/ch/services/maps/sht.pdf)（SHA-256 前 16 位 `047edf3c51948fb7`）与[商场交通说明](https://www.newtownplaza.com.hk/zh-hant/%E4%BD%8D%E7%BD%AE/)核对 A 出口、新城市广场及沙田大会堂方向。沿用 [F2 的 Geofabrik PBF、时间戳与投影方法](rail-models.md)，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)／Geofabrik，ODbL。按 CRS84 经度、纬度投影 EPSG:2326 后应用 [stage](../../../scripts/build_harbour_links.py)。地理数据与下列布景层分开。

- A3 节点 2434934690 为 114.1879438, 22.3823303，投影 X=−3960.78、Z=−1542.84。以此为[局部轴](../../../web/src/shaTinLayout.ts)原点，朝河方向旋转 0.703 弧度。连城广场 227755035、新城市广场一期 1467369753 和通道 1158346125、1342631136 接站口。对照[站口](https://commons.wikimedia.org/wiki/File:Sha_Tin_Station_Exit_A3_2023_11_part1.jpg)、[玻璃栏杆与中庭](https://commons.wikimedia.org/wiki/File:HK_STD_沙田_Sha_Tin_新城市廣場_New_Town_Plaza_mall_void_February_2023_Px3_04.jpg)和[入口广场](https://commons.wikimedia.org/wiki/File:New_Town_Plaza_Entrance_Arena_202103.jpg)制作横梁、柱列、天井和弧形回廊。Apple [官方目录](https://www.apple.com/hk/retail/newtownplaza/)确认一期 L4，参照[店面照片](https://commons.wikimedia.org/wiki/File:New_Town_Plaza_Apple_Store_201609.jpg)使用已有标志及木桌。立面横向位置为构图重排，其他橱窗仅作陈列。
- 取扶梯 1466752807、阶梯 777093041 和 159044484 为分层线索。游戏里将同组单向扶梯压缩成双向可走梯段，以 Y=6.6、3.4、6.6、0.22 分别代表上层、下层、前地和公园。沙田大会堂 159044473、前地 1343818740 和[外观照片](https://commons.wikimedia.org/wiki/File:Sha_Tin_Town_Hall_Overview_202006.jpg)支持红砖、白柱和活动空间。省略部分裙楼、支路及站外建筑内部。
- 沙田公园 32559006 接步道 777097134、32559120 和沥源桥 159044468。主角抵达桥头，桥和对岸作背景。对照[水池](https://commons.wikimedia.org/wiki/File:Sha_Tin_Park_Plaza_Pool_201504.JPG)做层级、喷水弧和岸边座椅。人物、河面和景深由[地面模型](../../../web/src/shaTin.ts)及[活动](../../../web/src/shaTinLife.ts)更新。
- [康文署 2024 年活动资料](https://www.lcsd.gov.hk/en/common/pdf/2024_lcsd_competition.pdf#page=6)记录过沙田大会堂广场文化活动。[中国香港赛艇协会](https://rowing.org.hk/en/about-us/)在沙田城门河设有两个赛艇中心。晴天日间双人艇、周末加艇与陶艺展示、桥上慢跑、雨天收摊与商场客流增加均为游戏编排，未声称活动有固定排期、训练位置或赛事许可。

## 可复验项

在 `web/` 下运行 `node --test tests/rail.test.mjs tests/shaTin.test.mjs tests/admiralty.test.mjs`。覆盖旧线路、逐站开门和读档、红磡与金钟换层、站台客流、三处楼梯的双向路径、地板和人物视线、雨天和周末活动。独立 Chrome 主场景抽查沙田与红磡双向、沙田经金钟至海洋公园出站。地面抽查修正了入口牌视角、花台遮挡、摊位位置和重复水纹，尚待用户美术验收。

## 下一阶段候选

[香港站图](https://www.mtr.com.hk/archive/ch/services/layouts/hok.pdf)与[港铁车站说明](https://www.mtr.com.hk/ch/customer/services/aestations_hk.html)支持中环站与香港站相连。蓝色付费通道通向东涌线 L3 站厅及 L4 月台。机场快线在 L2，有单独票务边界。按 CSV，机场快线往机场为 HOK–KOW–TSY–AIR，东涌线往欣澳为 HOK–KOW–OLY–NAC–LAK–TSY–SUN。香港站和九龙站不与同名地面站点自动合并。此节为后续接入线索。
