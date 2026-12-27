# 05 中環 7 號碼頭上層

2026-12-27 核对。由 `7a5da14` 开始核对，合装接续 `cec645e`。WF-BLOCK 2.1 调用 WF-BUILDING 1.4、WF-PROPS 1.1 与 WF-SCENE 2.3。沿用[中环天桥](island.md)和[船体、航线、运输署 7030 及原始 16 点](star-ferry.md)。只重建七号码头及靠泊水域，保留旧 H2 站台和入口前地，不改地图原包，不跑 Unity 烘焙。

## 地理与取舍

- [天星小轮航线和票种](https://starferry.com.hk/tc/service)有中环与尖沙咀两向、上层与下层。本次只开放上层。既有 H2 下车点仍经地面前地抵达码头。前往中环站可以从上层大堂直接走楼梯接天桥，或由地面绕行。
- [OSM 码头实际岸线](https://www.openstreetmap.org/way/1483823681)和[楼体](https://www.openstreetmap.org/way/1483823682)分开使用。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，Geofabrik 香港 2026-12-25，ODbL。入口 9630924987、13584351131、13584351143 跨三个楼层。`224759247` 相连的西侧临水点 [30745880](https://www.openstreetmap.org/node/30745880) 投影为 (526.46,450.83)，在 `pier7` 局部约 (2.63,−19.56)。两个方向用同一西侧泊位，实际调度是否分舷尚未证实。
- [地政总署 3DPN](https://data.gov.hk/tc-data/dataset/hk-landsd-openmap-3d-pedestrian-network)中地面 250019823、250019822 接西侧楼梯 250019842，至一楼 250019837、250019850。由 250019846、250019631 接天桥。往闸口沿 250019853、250019852、250016449，最后一段从 (539.87,453.88) 到 (535.19,451.04)，HKPD 7.50。地面、一楼 HKPD 4.10、7.50 取相对高差 3.40，映为游戏 Y=0.22 和 3.62。上接桥面由 HKPD 13 一带压至既有 Y=6.60。两段楼梯按可走宽度拉长并折向两侧，既有前地直上桥的楼梯仍独立。闸机后的排队、分流通道和桥铰均为设计，不用 HKPD 当游戏高度。
- 原点 (542,463)，朝向 1.04 弧度，u 向钟楼，v 向陆。船长维持实船级而两岸地图投影约 0.45 倍，故将上层接船口由 v=−19.56 向海延至 −27.4，西壁 u=2.63。船心 u=−5.32，世界 (515.677,453.718)，偏航 −0.530796。开船体 −Z 舷，门中 (517.854,450.009)，世界 Y=2.95。桥铰 (519.701,446.861)，高差 0.67，水平距 3.65。码头前后两处背景栈桥接回后退的海堤，保留远岸地物。没有实测驳岸宽度、潮位、动态调度或此处跳板尺寸。

## 实景索引

哈希为预览 SHA-256 前 16 位。除另注外采用 Wikimedia Commons 500px 实景，文件名链接指向原件说明。标牌均按证据用代码另绘，原图不进入项目资产。

| 来源 | 哈希 | 用于 |
| --- | --- | --- |
| [2026-03 码头侧面](https://commons.wikimedia.org/wiki/File:HK_Central_Star_Ferry_Pier_mall_view_Victoria_Harbour_March_2026_N13P_01.jpg) | `e2ea271d104a6fd5` | 双坡蓝绿屋面、浅色柱列、外梯、上层有盖连廊 |
| [东侧全景](https://commons.wikimedia.org/wiki/File:East_Side_of_Central_Ferry_Pier_7.jpg) | `55a6d41fde0cb378` | 坡屋顶、中央拱眉、通长栏杆、下层防撞桩 |
| [2014 上层入口](https://commons.wikimedia.org/wiki/File:Central_Pier_7_Level_2_Entrance_2014.jpg) | `cf25a9e522ecfb24` | 蓝底双语横牌、浅色方砖、黄铜环纹 |
| [2023 验票闸](https://commons.wikimedia.org/wiki/File:Central_Star_Ferry_entry_gate_07-07-2023.jpg) | `a5f4b9d98d0c06fb` | 立式读卡机、黄蓝绿箭头分流地贴 |
| [2015 闸机](https://commons.wikimedia.org/wiki/File:Star_Ferry_Central_Pier_entry_gate_16-06-2015.jpg) | `d254a39eff7f322e` | 扶栏、出入口分隔、吊牌 |
| [2015 售票处](https://commons.wikimedia.org/wiki/File:Star_Ferry_Central_Pier_counter_and_gate_16-06-2015.jpg) | `5d8217ddeda2ec25` | 靠右玻璃柜台、蓝色灯箱、金属包边 |
| [2023 候船厅](https://commons.wikimedia.org/wiki/File:HK_中環渡輪碼頭_Central_Pier_天星小輪_Star_Ferry_waiting_zone_glass_wall_view_維多利亞港_Victoria_Harbour_n_九龍_Kowloon_尖沙咀_Tsim_Sha_Tsui_February_2023_Px3_01.jpg) | `8eb5f681aa73038a` | 带抓点的玻璃幕墙、横栏及系缆桩 |
| [登船口](https://commons.wikimedia.org/wiki/File:HK_Central_Pier_Gate.jpg) | `eff0d04881f65524` | 深绿铁闸、警告牌、琥珀灯、出口灯箱 |
| [2012 地面标记](https://commons.wikimedia.org/wiki/File:Central_Star_Ferry_ground_one_board_20-11-2012.jpg) | `9dcfa6bced226fd6` | 方砖上嵌铜色五星，未借用具体船名及年份 |
| [2019 下层纪实](https://railtravelstation.com/star-ferry-the-star-ferry-company-central-to-tsim-sha-tsui-by-star-ferry-lower-deck/) | 440px 图 021、022、024 分别为 `abc34f0522c05dab`、`6bbae8a82acef1df`、`7426416aa70d89c5` | 仅参考绿栏、红黄分带和舷门踏板。上层颜色、升降角和拉门行程为玩法设计。 |

## 验证

`starCentralLayout.ts` 的公共路线只到候船点。船舶状态控制器在靠稳后沿 `centralBoard` 自动登船，按 `centralExit` 从票闸另一侧落船。展开过 82% 才开门，收起按相反顺序。候船厅中有人在窗口停步、坐长椅及向闸口靠拢，作为环境角色，不假装所有人都实际登船。

运行 `cd web && node --test tests/starCentral.test.mjs tests/island.test.mjs tests/island-journey.test.mjs`。检查既有地面和天桥、闸口两侧、上下行分流、船门对齐、主角帽顶和躯干视线。用 `starSailing.sailing` 对 Z≥340 的近岸实航轨迹每 0.1 秒检查船体，保守包络半长 18.25、半宽 4.48、高至 10.86，含护舷与桅杆。Chrome 159、1152×648 单独合装两层站房、船、既有中环街景和海堤，检查晴天、黄昏及 20 时雨夜。初版转角碰栏、天桥落点缺面、前景旧楼梯遮帽和中缝窄空隙已修正。跨海全程、景深及存读档验证交由整段合装。
