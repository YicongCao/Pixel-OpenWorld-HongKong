# 港岛北岸 02–03 · 开放条件与街侧实景

2026-12-27 核对，起点 `314331e`。按 WF-BLOCK 2.1 第 0–2 步与 WF-SCENE 2.6 核定连接，按 WF-BUILDING 1.4 和 WF-PROPS 1.1 处理外观、附属物及标志。对应[三段候选图](../../../docs/06-production/island-walks.html)、[北岸复算](north-walk.md)、[原始折线与时段](../../../data/blocks/tst-canton-demo/north-walk.json)。原始网、校验和与坐标转换见复算记录，沿用地政总署 3DPN 2026-09-16 版及 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)／Geofabrik 香港 2026-12-25 快照，ODbL。下文 w 为 OSM way 编号。实景只用于观察，未把相片、政府图件或商标原件随代码再分发。

## 02 开放边界

- [添馬公園](https://www.lcsd.gov.hk/tc/parks/tp/open.html)和[中西區海濱長廊（中環段）](https://www.lcsd.gov.hk/tc/parks/cwdpc/open.html)两页分别修订于 2024-08-18、2024-09-08，均列每日 24 小时。康文署[公园介绍](https://www.lcsd.gov.hk/tc/parks/tp/index.html)说明二者相连。[交通指引](https://www.lcsd.gov.hk/tc/parks/tp/access.html)列金钟站 A。[2025-02-27 政府指引](https://www.info.gov.hk/gia/general/202502/27/P2025022700582p.htm)也经 A 和添马公园往海旁。
- 3DPN 时段 250000089、250000090、280000023 都是每天 00:00–23:59。末项名稱「灣仔臨時海濱花園」，修订日 2025-12-18，关联 −250017226 等龙和道边。其实际坐标在添马附近。[康文署宠物公园表](https://www.lcsd.gov.hk/clpss/tc/webApp/Facility/Details.do?did=15&ftid=47)列同名设施靠湾仔渡轮码头。时段关联不能把该设施搬到添马，也不能据此开放整个临时花园。
- [2026-11-23 警方公告](https://www.info.gov.hk/gia/general/202611/23/P2026112300684p.htm)规定 11 月 30 日 00:01 至 12 月 3 日 17:00 临时封闭龙和道行人路以北、花园近三号梯台至博览道东一带，建议行人改经会议道。[2023-12-27 康文署公告](https://www.info.gov.hk/gia/general/202312/27/P2023122700244.htm)的草坪、通道和观景台围封是 2024 年展览前期安排。[2026-12-18 运输署安排](https://www.td.gov.hk/tc/traffic_notices/index_id_90424.html)涉及当夜车辆改道。三者均不据此永久封路。本次模拟日常开放，不提供实时围封或现场出行保证。
- 会展建筑另有 290000165、290000167 的 08:00–22:00 记录，步行不穿会场。由既有高架入口折回站台，经港湾道地面往西。280004458 上约 3.06 米，−280004538 再上约 2.98 米，280004754 经八顶点绕回，下约 4.99 米。游戏[梯段](../../../web/src/expoLayout.ts)按地面、平台、桥面 0.22、3.26、6.60 米重建，末梯拆两跑与转折台。原路线的 −250017148 在约 1.77 游戏米内抬升 2.84 HKPD 米，故按 `platform`、`promenade` 分支，过龙和道上部后才落地。类型 23 是概化园路，坡长与落点由游戏调整，不能据此推定无障碍通行。

## 02 从港湾道到分域码头街

[西翼及对街模型](../../../web/src/expoFront.ts)沿下列顺序分组。模型米包含构图压缩，街墙与楼高为舞台尺寸。

| 范围 | 原物依据 | 游戏处理 |
| --- | --- | --- |
| Z −19 至 5，港湾道北 | 会展旧翼 w26490161、會景閣 w107497692、香港君悅酒店 w107497699。[君悦酒店](https://www.hyatt.com/grand-hyatt/zh-HK/hkggh-grand-hyatt-hong-kong)列港湾道 1 号，[会展导览](https://www.hkcec.com/zh/場地導覽)列 LG 停车场与酒店。 | 承接[既有门厅](island.md)，石材层带、退入车廊、悬挂蓝绿玻璃、双塔。未开放室内。 |
| Z 5 至 42，西侧花园 | 花园 w40490991、地下停车场 w754002042。发展局[树木园境地图，PDF 第 7–8 页](https://www.greening.gov.hk/filemanager/greening/en/content_94/hk2_051012.pdf#page=7)，2012 年制、2013 年修订，哈希前缀 `56d5983d5b8d48a1`。地面与有盖桥均可接停车场上盖。 | 花架、柱间簕杜鹃、圆形树池坐凳、假山水景。公园边沿跟随平台轴。停车 P 为设施类别简化，不实时显示余位。 |
| Z 66 至 146，北侧 | 南通风楼 w1007714879。龙景街 w148858991 经[运营者](https://gaytradingltd-harbour-ride.zohosites.com/)及[发展局预算答复第 11 项](https://www.devb.gov.hk/filemanager/sc/content_2516/devb-pl-c.pdf#page=64)核有户外小车场，表列租期至 2026-06-30，未证续租。[湾仔区议会 2026-07-28 文件及附件二](https://www.districtcouncils.gov.hk/wc/doc/2024_2027/en/committee_meetings_doc/TTC/31602/24_2026.pdf)将拟议临时工地移至龙景街北。 | 只做通风百叶、围板和低矮路障，留出龙景街与龙汇道。施工范围、阶段未逐段实测，不把拟议工地当成整个街角已封。 |
| X 916–934、Z 93–131，南侧 | 香港演藝學院 w117088641、w865670733。[校方地图](https://www.hkapa.edu/f/upload/67752/142594/Living%20Tips%20in%20HK_202505.pdf#page=2)和[立法会扩建资料](https://www.legco.gov.hk/yr11-12/chinese/panels/ha/papers/ha0420cb2-1790-1-ec.pdf#page=3)。 | 演艺学院车闸与后台侧，白色高墙、桁架、折篷。按车闸照片重绘米色底、铜色字与三角形，文字「香港演藝學院」「The Hong Kong Academy for Performing Arts」，书法和字体近似。标识独立材质，权利归原所有人。 |
| 更西，龙合街口 | [湾仔区议会工程表 179BF](https://www.districtcouncils.gov.hk/wc/doc/2024_2027/en/dc_meetings_doc/28849/7th_wc_dc_2025_026_c.pdf#page=4)记载停用的分域码头海军商场旧址及港湾消防局重置计划，表列 2027 年第四季完工。 | 留作路口及远景。不设营业中的旧商场、渡轮入口或已启用新消防局。 |

## 03 德立街限时段与室外接桥

原 `central` 末段 −250018412 约 9.28 米，时段 290000282 于 2022-08-16 修订，海富中心每日 09:00–17:00。该时段约束这条边，不能推成整座楼或金钟站开放时间。德立街前一节点 (947.69, 340.05) 不能直接穿墙接 A 口。[2021 年拟议金钟廊工程](https://gia.info.gov.hk/general/202112/24/P2021122300340_384016_1_1640314812135.pdf)包括天桥和海富中心开口工程，图示计划本身不能证明新通道已投入使用。

统一采用无时段关联的室外 `harcourt`，中环出发的前 92 段照旧，在 −250020319 末端转添马街。经夏慤道的 −250016788 从 HKPD 5.60 上至 14.146 米。经 `admiraltyBridge` 的 290020579、250016739、250016911 才到桥上接点。往返走梯级，不倒行单向扶梯。全线到梯顶 110 段 1148.38 米，再走桥上 23.23 米。沿途六段楼梯及中间转折见[逐点记录](north-walk.md)。[港铁位置图](https://www.mtr.com.hk/archive/ch/services/layouts/adm.pdf)与[街道图](https://www.mtr.com.hk/archive/ch/services/maps/adm.pdf)区分 U1 行人天桥及 G 层 A 口。沿用[现有金钟门廊](rail-models.md)的上层接点与地面出口。游戏日夜均可走这一室外接法，未取得沿线所有业主保证全年无临时管制的文件。

## 实景索引及复验

下列为 Commons 原图页，列拍摄日期、观察项和下载原件 SHA-256 前 16 位。每张照片的作者、版本和许可见相应文件页。历史图只用来核实构造。

- [2016-05-16 君悦侧落客带、玻璃、石级及车场口](https://commons.wikimedia.org/wiki/File:Grand_Hyatt_Hong_Kong_Entrance_Security_20160516.jpg) `87468b4a86a79b34`
- [2022-05-06 会展水平窗和车道](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_North_Harbour_Road_香港會展_HKCEC_May_2022_Px3_01.jpg) `21d5caa03efb9ec4`
- [2012-09-08 学院临街桁架与浅色外墙](https://commons.wikimedia.org/wiki/File:HK_Citic_Tower_view_Fenwick_Pier_Street_Wan_Chai_facades_HKAPA_Central_Plaza_Sept-2012.JPG) `bec281df6cb96842`
- [2022-11-15 学院车闸侧入口和悬挑篷](https://commons.wikimedia.org/wiki/File:HK_Wan_Chai_North_分域碼頭街_Fenwick_Pier_Street_HKAPA_November_2022_Px3_01.jpg) `264c47cab7b1e745`
- [2022-11-15 学院壁牌近景](https://commons.wikimedia.org/wiki/File:HK_Wan_Chai_North_分域碼頭街_Fenwick_Pier_Street_HKAPA_November_2022_Px3_02.jpg) `b0fd5aa616b1bd53`
- [2022-11-15 学院广场梯口与栏门](https://commons.wikimedia.org/wiki/File:HK_Wan_Chai_North_分域碼頭街_Fenwick_Pier_Street_HKAPA_square_stairs_November_2022_Px3.jpg) `b3905e7f67f8d3ac`
- [2026-03-16 龙景街围板和吊机](https://commons.wikimedia.org/wiki/File:Lung_King_Street.jpg) `0e1c1628ad5c44c8`
- [2021-11-25 添马夜景园路](https://commons.wikimedia.org/wiki/File:HK_中環_Central_金鐘_Admiralty_龍和道_Lung_Wo_Road_Central_Government_Offices_Tamar_Park_night_November_2021_SS2.jpg) `2bcbfc414e0cfccd`
- [2012-09-09 夏慤道天桥玻璃顶和梯级](https://commons.wikimedia.org/wiki/File:HK_Admiralty_Tamar_Park_glass_covered_footbridge_walkway_view_JW_Marriott_Hotel_Sept-2012.JPG) `808f02552786930b`

02 以 Three.js 程序几何为编辑源，复用 `art.paving` 和 `frontGlass`，局部面板 UV 和独立日夜灯材质，无 DCC 转换。以 `web` 为工作目录，执行 `node --test tests/north.test.mjs` 与 `./node_modules/.bin/tsc --noEmit`。本地另用 `camera-clearance.mjs` 沿 Z 小于 170 的相关步道、过街和楼梯，每 0.43 米检查镜头 22、30、38 米、偏转 ±20° 与正中、人物高 0.43 与 1.60 米。02 新模型未命中遮挡。白昼及雨天合装图核到会展廊柱、台阶与上盖树池，另修正入口短平台重复生成的挡板并复验几何。上述证据不代表完整街区美术通过。
