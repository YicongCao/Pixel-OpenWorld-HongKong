# 尖东夜行 · 麼地道至梳士巴利道海旁

2026-12-27 香港时间核对。[下一批计划 01](../../../docs/06-production/city-next.md)的资料取证从 `5908534` 开始，与光照批次 `572fd90` 共用同一地图。执行 WF-BLOCK 2.1 第 0–2 步、WF-SCENE 2.2 的乘客资料核对及 WF-BUILDING 1.4、WF-PROPS 1.1 的可见面调查。交付[提取程序](../../../scripts/build_mody_walk.py)、[路线和街侧投影](../../../data/blocks/tst-canton-demo/mody-walk.json)及本索引。此处不执行制图资产、模型、镜头和运行时验收。

## 两个站与两端步道

采用[已归档的完整站序与站号对照](../../../data/blocks/tst-canton-demo/sightseeing.json)，详见[尖东总站](east-links.md)。运输署[站位](https://static.data.gov.hk/td/routes-fares-xml/STOP_BUS.xml)与[完整站序](https://static.data.gov.hk/td/routes-fares-xml/RSTOP_BUS.xml)版本为 2026-12-21。两站均为方向 1、上下客值 3。2026-12-27 15:16:33 再读城巴接口，两方向全站序、两站繁体名与经纬度和凌晨存档一致。

| 用途 | 城巴站序及站位 | 运输署路线、序、站 | 城巴投影 X, Z | TD 与城巴平面偏差 |
| --- | --- | --- | --- | --- |
| 落客 | [H2K inbound](https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/H2K/inbound) 9 · [003887 尖沙咀東](https://rt.data.gov.hk/v2/transport/citybus/stop/003887) | 1000437 / 12 / 10000344 | 78.86, −453.75 | 15.18 m |
| 上客 | [H1 outbound](https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/H1/outbound) 18 · [003301 星光大道](https://rt.data.gov.hk/v2/transport/citybus/stop/003301) | 8220 / 16 / 4147 | 184.00, −366.37 | 37.44 m |

[城巴 2026-06-04 通告](https://mobile.citybus.com.hk/pdf/E202600814a03.pdf)列出 6 月 8 日起中環碼頭开出 H1 时段 11:00–17:00、H2K 时段 17:05–22:30，张贴至 12 月 31 日。不能由此推出尖东抵站时刻或夜间可接 H1。中途步行、候车与上下客可分时验证，游戏内班次另计。

- 按既有城巴定位核对两个站区。起点在海景嘉福与帝國中心之间的站内车道旁，OSM 103020536、236028391、2193608943。排除更西侧近漆咸道南的同名候选 1189559241（173.28, −300.77）。终点为西行、海滨一侧站段。
- 起点取 240019753 与 240019385 的公共端点。003887 到 240019753 上垂足的平距约 2.09 m，沿步道再走约 1.20 m 达起点。终点取 240019377 的较近端点，沿其折线再走约 35.90 m 到 003301 的垂足，横向余差约 4.18 m。垂足只用于对位，不能用横差自动跨车道。站柱、前门和轮椅通道精确位置尚无现场量测。两端短接未计入下表里程。

## 步行与公共天桥

依据[地政总署三维行人网络](https://portal.csdi.gov.hk/geoportal/?datasetId=landsd_rcd_1637222018065_52265)，元数据修订日 2026-09-16，[本地选区](../../../data/hong-kong/manifest.json)日期 2026-11-01。只使用 Enabled=1、Direction=0、单条折线，按原始三维端点完全重合连接。排除升降机后按各段三维折线长求最短候选。共 **33 段、39 顶点、429.699 米**。平面 Shape_Length 未计楼梯升降，不能代替三维长度。

```text
N ↑                              003887
  |                           B--A
  |                       .. /   68
  |                     C .  里
  |                   66  \  .
  |                        D
  |                      /
  |                E---/
  |              F  \    梳士巴利道
  |                \ H
  |                 G  \    海滨
  |             J------I
  |        003301
  +----------→ E
```

上图为拓扑示意。以下表及 JSON 为准，原始平面单位米，投影基准比例 0.45。A–J 为参考点，楼号 68、66 分处麼地里两侧。

| 顶点（从 0 计） | 实际方位和楼层 | 投影 X, Z | HKPD m |
| --- | --- | --- | --- |
| A 0 | 尖东站内月台，往南过侧车道 | 79.94, −453.77 | 4.0895 |
| B 8 | 麼地道南侧，车口 240019985 | 87.52, −439.09 | 4.1638 |
| C 15 | 麼地里安全岛东缘 | 104.19, −417.86 | 4.1294 |
| D 23 | 麼地里西侧有盖走廊转梳士巴利道北侧 | 128.12, −424.68 | 3.9003 |
| E 28 | 楼梯 240019462 底，向西南上 | 151.61, −392.62 | 3.5155 |
| F 30 | KF35 主跨开始 | 156.45, −385.38 | 9.7350 |
| G 31 | 240020362 主跨结束，接海侧短臂 | 168.35, −392.63 | 9.7350 |
| H 33 | 楼梯 240019430 底，向东北下 | 163.81, −399.93 | 3.5204 |
| I 36 | 尖沙咀海濱花園，向西沿海走 | 168.82, −405.62 | 2.5743 |
| J 38 | 与 240019377 共端点 | 177.80, −381.04 | 3.2604 |

[数据字典 4.1–4.7](../../../data/hong-kong/reference/3DPN_DataDictionary_v2.2.pdf)将站内 240020027 标为其他过路处（33），不能据此画成灯控或斑马线。麼地里 240020030、240020358 为灯控过路（30），中间 240020359 为安全岛（6）。240020247 至 240020246 的步行段有盖。两端楼梯（12）和中间三段天桥（2）有盖。楼梯各升降约 6.22 m。桥面经过车流上方，不与地面网络互连。

[路政署行人天桥](https://portal.csdi.gov.hk/geoportal/?datasetId=hyd_rcd_1632360512481_74705)修订日 2026-12-22。用投影平面上的各段中点检验，北楼梯和主跨在 KF35 面内，海侧楼梯在 KF35A 面内。[政府原有设施清单](https://www.legco.gov.hk/yr10-11/english/panels/ws/papers/ws1213cb2-93-1/ws1213cb2-93-1-e.pdf#page=201)区分近香格里拉的 KF35 和更东面的 KF36。另有两商场的有盖连廊（OSM 236051920）跨麼地里，不是海滨通道。

[时段关联表](../../../data/hong-kong/pedestrian/relations.json)列 240000104 尖沙咀海濱花園每天 00:00–23:59 开放。其他空时段不能解释为全天开放。允许升降机所得 365.92 m 候选仍含第一道楼梯。排除 WheelchairBarrier=1 的 424.02 m 候选绕经 290065142 及 240020367 两部升降机，分别对应 290001241 周二 14:30–17:30、290000974 周二 08:30–11:30 关闭。两者均只存调查结果。未核实现场临时围封、升降机即时状态或全程无障碍条件。

## 街侧与铺面

沿[A–D 街区](https://www.tsimshatsuicentre.com.hk/tc/about-us/)向西南走，左手是 68 号帝國中心（OSM 建筑 236062126），隔街右手是富豪九龍 71 号和帝苑 69 号。过安全岛后左转向海，在麼地里西侧绕 66 号尖沙咀中心（236062125），再右转沿梳士巴利道走。临海一侧可见露天餐饮、花盆和座椅。建筑外圈与商户锚点按 [OSM 2026-10-22 选区](../../../data/hong-kong/README.md)提取，© [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，ODbL。门宽、开间、招牌尺寸及人群均由舞台另定。

- 站旁[海景嘉福洲際酒店](https://www.hongkong.intercontinental.com/zh-hant/location/)位于麼地道 70 号，OSM 面 56754242。前往门廊需由站区向东北回走，不能把酒店排到 68 与 66 号之间。2022 夜照与 [Travelling Gizzard 2025-01-20 记录](https://travellinggizzard.com/intercontinental-grand-stanford-hong-kong-review/)的[入口](https://travellinggizzard.com/content/images/size/w1600/2025/01/intercontinental-grand-stanford-hong-kong-hotel-entrance.jpg)及[外墙](https://travellinggizzard.com/content/images/2025/01/intercontinental-grand-stanford-hong-kong-cover-image.jpg)均见浅色石柱、深檐、暖光与青绿玻璃。[门廊近照](https://images.luxuryescapes.com/fl_progressive%2Cq_auto%3Agood/21znor5exd04g0audxg)未标日期，仅辅证门框和花盆。以上三图由建模者查阅，SHA-256 依次为 `5185d140020885b0e9fce75fbc9c665cc0088b6605c7ad68df9ccdef339d7029`、`68c13f4cf8f98361f5386be3136bbe9ac1b98f8ff56aa05cf0efc7ce33b6a7a4`、`4f31aad3388cb8dc2fce0f936be05bec40d2bd35a1f4043beddb4eae6a197448`。未经再分发授权，仅作观察。
- 面向 68 号，沿行进方向从左到右参考 PizzaExpress 绿板黑窗格和圆章、帝國中心石材门眉、Black Sugar 白色字，再到麼地里街角 Starbucks 咖啡色横牌。[商场餐饮目录](https://www.tsimshatsuicentre.com.hk/tc/dining/)核对铺号分别为 G31–33、49–51，G34、47B–48，G39–41 及中庭。目录列 Black Sugar 至 20:00，Starbucks 周一至六至 22:00、周日及公众假期至 21:00。PizzaExpress 周日至四至 23:30、周五六及公众假期至次日 00:30。未核对假日例外。灯光和作息可独立编排。[购物目录](https://www.tsimshatsuicentre.com.hk/tc/shopping/)列 7-Eleven 在 G09–11，未确认门向。
- [Wooloomooloo 门店](https://www.wooloo-mooloo.com/wooloomooloo-steakhouse-tsim-sha-tsui-east/)及商场目录证实 66 号 G07–08、UG17–18。OSM POI 1350925542 投影约 131.49, −418.31，位于临海东端。只支持楼面和餐饮类型，当前招牌、色彩与座位排列待核。2008 年照片仅用作楼铭和临街台座参考，旧店名不作当前商户。
- 003887 站柱近照及 KF35A 阶梯细部未取得同日可定位的实景。站位以运营商坐标、道路与 3DPN 对位。KF35 的麼地道侧照片仅参考同一座桥的三角撑和薄檐，海侧几何仍依 KF35A。梳士巴利道照片可识别站边绿带和海岸关系，不能推定现有班次、车道数或翻新后的材料。

### 可定位照片索引

仅分析照片，未将图片、商标或招牌字形归入代码许可。表内为 Wikimedia Commons 原页和原文件地址，作者、拍摄日与许可按文件页。SHA-256 对应核查的 500 px 预览，最后一项用 960 px。表内次序从站区至海旁。

| 位置和可见细节 | 照片页及原图 | 作者与许可 | 预览 SHA-256 |
| --- | --- | --- | --- |
| 站区向东北望南洋中心及酒店，路树、双头灯 | [2022-05-04](https://commons.wikimedia.org/wiki/File:HK_YTMD_尖沙咀_TST_East_麼地道_Mody_Road_South_Seas_Centre_n_InterContinental_Grand_Stanford_May_2022_Px3_01.jpg) · [原图](https://upload.wikimedia.org/wikipedia/commons/d/d0/HK_YTMD_尖沙咀_TST_East_麼地道_Mody_Road_South_Seas_Centre_n_InterContinental_Grand_Stanford_May_2022_Px3_01.jpg) | BORALAN ICKAROM · CC BY-SA 4.0 | `9c0f5e63cf1ef378dbc67a8d4b98b88608beb5dcd15354d5df7e4846935b56b1` |
| 70 号门廊与竖向暖光 | [2022-11-09](https://commons.wikimedia.org/wiki/File:HK_尖沙咀東_TST_East_麼地道_Mody_Road_InterContinental_Grand_Stanford_Hong_Kong_night_November_2022_Px3_01.jpg) · [原图](https://upload.wikimedia.org/wikipedia/commons/9/91/HK_尖沙咀東_TST_East_麼地道_Mody_Road_InterContinental_Grand_Stanford_Hong_Kong_night_November_2022_Px3_01.jpg) | McKARSHEI BOLAMZI · CC BY-SA 4.0 | `8fe9246db8c683ab36e6fa3c8160886b113eb8caaee748a10e1a31785e920eca` |
| 70 号东侧门廊邻桥，车道和花基 | [2022-11-09](https://commons.wikimedia.org/wiki/File:HK_尖沙咀東_TST_East_麼地道_Mody_Road_InterContinental_Grand_Stanford_Hong_Kong_night_November_2022_Px3_02.jpg) · [原图](https://upload.wikimedia.org/wikipedia/commons/1/1d/HK_尖沙咀東_TST_East_麼地道_Mody_Road_InterContinental_Grand_Stanford_Hong_Kong_night_November_2022_Px3_02.jpg) | McKARSHEI BOLAMZI · CC BY-SA 4.0 | `627d477eb9da270e21c9f847e3e762d929a841b0abe5fb32e9f25ccc64e65882` |
| 隔街 71 号金色门头和台阶 | [2022-11-09](https://commons.wikimedia.org/wiki/File:HK_尖沙咀東_TST_East_麼地道_Mody_Road_Regal_Kowloon_Hotel_night_November_2022_Px3.jpg) · [原图](https://upload.wikimedia.org/wikipedia/commons/7/71/HK_尖沙咀東_TST_East_麼地道_Mody_Road_Regal_Kowloon_Hotel_night_November_2022_Px3.jpg) | McKARSHEI BOLAMZI · CC BY-SA 4.0 | `d34cf2a5886067951958e2122eb0b679cc1c743f8f7fd5266b863f01f87c34ce` |
| 隔街 69 号门边楼铭 | [2022-11-09](https://commons.wikimedia.org/wiki/File:HK_尖沙咀東_TST_East_麼地道_69_Mody_Road_Royal_Garden_Hotel_shop_night_November_2022_Px3.jpg) · [原图](https://upload.wikimedia.org/wikipedia/commons/4/4f/HK_尖沙咀東_TST_East_麼地道_69_Mody_Road_Royal_Garden_Hotel_shop_night_November_2022_Px3.jpg) | McKARSHEI BOLAMZI · CC BY-SA 4.0 | `e5441ad9b405599689ca328cfa026235f514e73ffd0e2bbead90c2c25105192e` |
| 68 号东端，停车入口、花基与发光楼铭 | [2022-11-09](https://commons.wikimedia.org/wiki/File:HK_尖沙咀東_TST_East_麼地道_Mody_Road_Empire_Centre_night_November_2022_Px3_01.jpg) · [原图](https://upload.wikimedia.org/wikipedia/commons/5/58/HK_尖沙咀東_TST_East_麼地道_Mody_Road_Empire_Centre_night_November_2022_Px3_01.jpg) | McKARSHEI BOLAMZI · CC BY-SA 4.0 | `b2bf8fb88e0cd68ab33a5052e929cbb190dbe4cae483b7c791fb1009c0ad1a8f` |
| 68 号 PizzaExpress 临街面 | [2022-05-04](https://commons.wikimedia.org/wiki/File:HK_YTMD_尖沙咀_TST_East_麼地道_68_Mody_Road_帝國中心_Empire_Centre_Pizza_Express_May_2022_Px3_01.jpg) · [原图](https://upload.wikimedia.org/wikipedia/commons/0/0a/HK_YTMD_尖沙咀_TST_East_麼地道_68_Mody_Road_帝國中心_Empire_Centre_Pizza_Express_May_2022_Px3_01.jpg) | BORALAN ICKAROM · CC BY-SA 4.0 | `f5c602f656367ffc936360fecbd96cfa43bf5239b9faecebb8161ec50c4e258a` |
| 68 号入口接 Black Sugar | [2022-05-04](https://commons.wikimedia.org/wiki/File:HK_YTMD_尖沙咀_TST_East_麼地道_Mody_Road_Empire_Centre_name_sign_May_2022_Px3_01.jpg) · [原图](https://upload.wikimedia.org/wikipedia/commons/0/01/HK_YTMD_尖沙咀_TST_East_麼地道_Mody_Road_Empire_Centre_name_sign_May_2022_Px3_01.jpg) | BORALAN ICKAROM · CC BY-SA 4.0 | `243ce44ecd63dd9996d74c7bf10638a2063ec15ab7c3d2367ea2ef71913444e8` |
| 向海看麼地里，Starbucks、花基和商场桥 | [2022-05-04](https://commons.wikimedia.org/wiki/File:HK_YTMD_尖沙咀_TST_East_麼地道_Mody_Road_帝國中心_Empire_Centre_麼地里_Mody_Lane_footbridge_May_2022_Px3_01.jpg) · [原图](https://upload.wikimedia.org/wikipedia/commons/2/2c/HK_YTMD_尖沙咀_TST_East_麼地道_Mody_Road_帝國中心_Empire_Centre_麼地里_Mody_Lane_footbridge_May_2022_Px3_01.jpg) | BORALAN ICKAROM · CC BY-SA 4.0 | `5c73ac5d9864fb56ae63d156c97a8fec0520dba388079eb8b63092184b966751` |
| 向 66 号转角看两段灯控过路和栏杆 | [2022-11-09](https://commons.wikimedia.org/wiki/File:HK_尖沙咀東_TST_East_麼地道_Mody_Road_Empire_Centre_n_Tsim_Sha_Tsui_Centre_night_November_2022_Px3.jpg) · [原图](https://upload.wikimedia.org/wikipedia/commons/c/ce/HK_尖沙咀東_TST_East_麼地道_Mody_Road_Empire_Centre_n_Tsim_Sha_Tsui_Centre_night_November_2022_Px3.jpg) | McKARSHEI BOLAMZI · CC BY-SA 4.0 | `d3ef224fa28753736e0488bf329c2369606261bc3a230f3c7ff27c077f287ca4` |
| 麼地里双杆街牌与铺砖 | [2021-08-12](https://commons.wikimedia.org/wiki/File:Mody_Lane_Road_Site_part_1_in_August_2021.jpg) · [原图](https://upload.wikimedia.org/wikipedia/commons/d/d9/Mody_Lane_Road_Site_part_1_in_August_2021.jpg) | 姒姓賢寧 · CC BY-SA 4.0 | `de5cae7ddac060490d7e7ba6797b5763e411a4723804dfc333918419b030d09c` |
| 66 号楼铭、柱墩及户外座位 | [2008-12-21](https://commons.wikimedia.org/wiki/File:HK_TST_East_Mody_Road_TST_Centre_LaVilla_French_Restaurant.JPG) · [原图](https://upload.wikimedia.org/wikipedia/commons/b/b5/HK_TST_East_Mody_Road_TST_Centre_LaVilla_French_Restaurant.JPG) | BaronzKodam · GFDL/CC BY-SA 3.0/FAL | `458f23c6ef19a12cbdfa58cdaa9aaef4c8fdb2d207ea5ed67e4fd86b1a803970` |
| KF35 横跨麼地道段，三角撑和桥盖 | [2022-05-04](https://commons.wikimedia.org/wiki/File:HK_YTMD_尖沙咀_TST_East_麼地道_Mody_Road_Kowloon_Shangri-La_Hotel_n_footbridge_May_2022_Px3_01.jpg) · [原图](https://upload.wikimedia.org/wikipedia/commons/2/24/HK_YTMD_尖沙咀_TST_East_麼地道_Mody_Road_Kowloon_Shangri-La_Hotel_n_footbridge_May_2022_Px3_01.jpg) | BORALAN ICKAROM · CC BY-SA 4.0 | `a9b0f82b590de49e208babc185d26063e8da851597d9b645f5a2400d3a30260f` |
| 梳士巴利道高处向西看海旁站区 | [2015-08-02](https://commons.wikimedia.org/wiki/File:Salisbury_Road_in_ETST_201508.jpg) · [原图](https://upload.wikimedia.org/wikipedia/commons/c/c8/Salisbury_Road_in_ETST_201508.jpg) | Wing1990hk · CC BY 3.0 | `eb029d38b42b4011655bfacee4b7db571d2e29439cac148978f89b998bd6738d` |
| 香格里拉旁向西望海滨路缘与凹位 | [2012-11-17](https://commons.wikimedia.org/wiki/File:Salisbury_Road_near_Kowloon_Shangri-la_Hotel.jpg) · [原图](https://upload.wikimedia.org/wikipedia/commons/b/b7/Salisbury_Road_near_Kowloon_Shangri-la_Hotel.jpg) | Ceeseven · CC BY-SA 3.0 | `a4777cd3349c018ccdb65b5f5e872641421b44408e7b59c5f0b66663811995f1` |

## 离线复现与时效核查

采用[研究依赖](../../../scripts/requirements-research.txt)中的 pyproj 3.8.0，在线对照另用 Shapely 2.2.0。脚本默认仅写入同名派生 JSON，`--check` 重算并比较字节，不联网、不写文件。

```sh
python3 scripts/build_mody_walk.py
python3 scripts/build_mody_walk.py --check
```

输入哈希见 `sourceSHA256`，输出 SHA-256 为 `a88be3d564fd3b9f3656256d6dd6c8f49b0c6621fa5523f2c118015078e2c2b0`。采用[地政总署和路政署公开数据](https://portal.csdi.gov.hk/csdi-webpage/doc/TNC)，[城巴、运输署数据](https://data.gov.hk/en/terms-and-conditions)各按原条款使用。

- `route.enh` 为 EPSG:2326 东、北及 EPSG:5738 HKPD 高程，米。最短路在输出舍入前计算。`route.legs[].vertices` 为双闭区间，`reverse` 表示反向使用原线。
- `design.stageXZ` 按顶点索引对应，沿用[海隧投影](../../../scripts/build_cross_harbour.py)及[海港基准](../../../data/blocks/tst-canton-demo/harbour-links.json)，原点 835416.617、817781.248，偏转 9.275097°，水平缩放 0.45 再作既有分段校准。`design.osm` 为独立道路和建筑外圈参照，未构成碰撞。实际道路拉直、楼梯高度、灯相、站边位置由游戏布局另定，不能以 HKPD 直接代入游戏 Y。
- 2026-12-27 独立取样[三维行人网服务](https://portal.csdi.gov.hk/server/rest/services/common/landsd_rcd_1637222018065_52265/FeatureServer)和[行人天桥服务](https://portal.csdi.gov.hk/server/rest/services/common/hyd_rcd_1632360512481_74705/FeatureServer)。下方查询与本批一致。复核 38 条三维线的原始顶点及关键字段、3 条开放限制、两处结构面、两方向站序与两站位置，均通过。后续接口若变动，先检查差异，保留本地历史结果。

```sh
d=$(mktemp -d)
p=https://portal.csdi.gov.hk/server/rest/services/common
a=$p/landsd_rcd_1637222018065_52265/FeatureServer
b=$p/hyd_rcd_1632360512481_74705/FeatureServer
c=https://rt.data.gov.hk/v2/transport/citybus
q='geometryType=esriGeometryEnvelope&inSR=2326&outSR=2326&outFields=*'
curl -fsSL "$a/0/query?geometry=836240,817450,836510,817835&$q&returnZ=true&f=json" -o "$d/live.ped"
curl -fsSL "$b/0/query?geometry=836200,817400,836600,817880&$q&f=json" -o "$d/bridge.json"
for n in 1005 1006
do
  curl -fsSL "$a/$n/query?where=AccessTimeID+IN+%28240000104%2C290000974%2C290001241%29&outFields=*&f=json" -o "$d/live.$n"
done
for key in route-stop/CTB/H1/outbound route-stop/CTB/H2K/inbound stop/003887 stop/003301
do
  curl -fsSL "$c/$key" -o "$d/live.${key##*/}"
done
python3 scripts/build_mody_walk.py --check --survey "$d"
```

本批查询的 SHA-256 如下。城巴响应包含生成时间，重查比较的是业务字段。

```text
2c11b9bbfe285a543dc3305b7ad5bd3b30b26ec58cf384c012ea426f1dab1fd4  live.ped
f256cb17204b94b5888d9f99ad0ff6b7935728be7b36068467ba5fdc0b8f35d7  live.1005
d0cbae561feda5819a6dda249ed3ca91def7bb9e5e334939e20776762b866f6d  live.1006
f58b2b777fdfe03bf85ee5c1af5669abcf4c00f7ebfa45a97a8894626bfc1bf1  bridge.json
7ab4edf1c0ad3288cc905665963d4ec1cddd811be31aab916b5c1caf14f810d6  live.inbound
1345ac6bc9b1510921efde0ca20e127f062d0ff47b2403b50e98062cc327bd64  live.outbound
6071a030251d1c7226adcce1940e341c9b19ffa86b32b1589de1c43c2ae49cee  live.003887
3b3d99c533c7489b62211aa5c636c1417f30c2d5415ebf94f6e28655e542b2b2  live.003301
```
