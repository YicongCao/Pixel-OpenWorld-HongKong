# 沙田公园、沥源桥与大涌桥路河畔

后续核对了[狮子山隧道公路旁的行人隧道](taiwai.md)，已接通至大围站 A 外。下文保留只取户外边时的路线比较。

2026-12-27 核对，起点 `314331e`。按 WF-BLOCK 2.1 选段取证，调用 WF-SCENE 2.6 与 WF-PROPS 1.1 处理层级、道具、活动及实机验证。复用沙田站 A3 至沙田公园、行人图集和铺装。手工编写 Three.js 几何与河面材质，未新增商户、人物图集或 Unity 资源。实机复查记录不代表美术签收。

## 可复算的路网

[构建脚本](../../../scripts/build_sha_river.py)与[派生数据](../../../data/blocks/tst-canton-demo/sha-river.json)记录[地政总署三维行人道路网](https://portal.csdi.gov.hk/csdi-webpage/dataset/landsd_rcd_1637222018065_52265) 2026-09-16 和 [Geofabrik 香港](https://download.geofabrik.de/asia/china/hong-kong.html) 2026-12-25 快照，载有 SHA-256、[地理空间数据条款](https://portal.csdi.gov.hk/csdi-webpage/doc/TNC)和 [© OpenStreetMap contributors，ODbL 1.0](https://www.openstreetmap.org/copyright)。原件仅作本地输入。依赖 Python、pyproj 和 osmium，使用与 [骆克道](lockhart-walk.md)相同的冻结包。

```sh
python3 scripts/build_sha_river.py --archive .local/bbi/3dpn.zip --pbf .local/island-rail/hk.pbf --check
```

按起点经度 114.17–114.20、纬度 22.36–22.39 筛选启用、户外、双向、非升降机的 18,523 条边。完整三维端点相同才相接，按香港 1980 方格网与 HKPD 高程计算三维折线长，两向求解并复核。负号表示逆原折线。各段存有经纬度和 HKPD、投影米制三元组、游戏平面 UV 与**原高程**。舞台 Y 另见 [shaRiverLayout.ts](../../../web/src/shaRiverLayout.ts)。

| 从沙田公园端 150014338 末点出发 | 3DPN 长度 | 路线依据 |
|---|---:|---|
| 城門河畔，沿公园侧下游折返 | 73.53 m | −150014338、150013370、150013764、150014403、150014404 |
| 瀝源橋，过河到东端 | 172.06 m | −150014338、−150013039、−150013342 楼梯、150014495、150014408 |
| 大涌橋路河畔，桥头转弯落地后向下游 | 270.10 m | 在跨桥末点续接 −150014654、−150013399、−150013421 楼梯、150013950、−150013727、−150013878、−150013838 |

三条新增路线都在排除附开放时段的边后仍连通。旧公园段 150014339 有时段 150000022，ED 06:30–23:00，另核[康文署设施表](https://www.lcsd.gov.hk/clpss/sc/webApp/PhoneAddress.do)沙田公园。旧游戏没有模拟该园入口关闭，游戏夜景不构成真实通行指引。

- **桥下不连通。** 楼梯 150013342 和下层 150013889 的中间点四舍五入后同在 UV (177.58, 13.25)，HKPD 分别为 4.9751 和 2.716 m。到下层端点须另走 76.44 m，经过附时段的园路及警示过路 150013863、150014503。OSM 159044468 桥面为 layer 1，1317487488 单车径为 layer −1。下层单车与跑道只作景物。实有斜道 150013308，游戏只开楼梯接入，不代表无障碍路线。
- **大围站未接通。** OSM 大围 A 出口 node 3035882934 与窗口内最近的图端点 150032271 起点相距 2.019 m。到该端点若使用园路需 3,001.45 m、154 段，含 7 段梯道、1 段灯控、11 段警示过路。排除限时边后为 3,567.69 m、147 段，含 10 段梯道、6 段灯控及 13 段警示过路。保留边号及净差，以后逐段核查，未自动补站口或计入可下车站。

## 实景与改编

[电影推广服务科的沥源桥档案](https://fpf.ccidahk.gov.hk/tc/location/detail.php?id=523)载明桥建于 1988 年，约长 160 m，桥面两头起坡，桥侧有中式护墙。以下为同页原图 SHA-256 前 16 位，图像版权归原权利人，未再分发。

| 参考 | 采用信息 |
|---|---|
| [一](https://fpf.ccidahk.gov.hk/common/images/location/00523/00523a.jpg) `e067edf6dd5d37c8`、[二](https://fpf.ccidahk.gov.hk/common/images/location/00523/00523b.jpg) `07c4402d3e5e8b12`、[三](https://fpf.ccidahk.gov.hk/common/images/location/00523/00523c.jpg) `e3c013c6dc96ed5e` | 浅色连续拱券、墩脚深线、桥岸关系与住宅轮廓 |
| [四](https://fpf.ccidahk.gov.hk/common/images/location/00523/00523d.jpg) `303cd50f8003fb1c` | 白柱深横栏、双灯头、红单车径及慢驶字样、对岸红瓦亭 |
| [五](https://fpf.ccidahk.gov.hk/common/images/location/00523/00523e.jpg) `3e3e498c7904340a`、[六](https://fpf.ccidahk.gov.hk/common/images/location/00523/00523f.jpg) `04b446315580416b` | 入口黑底中英桥铭、挡柱、扶手、灯杆与栏板 |

[旅发局城门河介绍](https://www.discoverhongkong.com/tc/place-to-go/travel.guide-shing-mun-river.html)支持跑步、骑车及水上活动的场景选择。晨跑、工作日放学等候、傍晚散步、雨伞与收短停留、赛艇转弯和灯具开关均为游戏编排。雨天停骑、停跑、停艇。水面单独模拟风纹、桥底暗带、晨昏反光和灯影。

舞台沿 A3 的局部 U 轴跨河，V 负向沿下游。公园切入点从投影 (174.65, 13.30) 接到原游戏 (173.72, 13.38)。11 个拱孔按照片概括，桥头延长并放大楼梯高差，20 和 21 级踏步用于明确分层。地面 0.22、平台 2.96、桥冠 4.91，桥下通行层与河面 −0.914 分开。单车径向河侧平移以让出骑手净高。大涌桥路 1080295503、愉城苑 209941293 与 299581564 等住宅只作远景层次参考，楼间距、细部和红瓦亭位置为取景调整。

## 复验记录

- 归档脚本 `--check` 与派生文件逐字节相同，SHA-256 为 `67adb7d14c69a740d495ab8d47ab460e7a4d3f520f7005927c1bdcfec848cdae`。
- 在独立接入同一组步行边的 web 副本运行 `node_modules/.bin/tsc --noEmit`、Vite 构建及 `node --test tests/shaTin.test.mjs tests/shaRiver.test.mjs`。5 项通过，包括往返、楼梯途中读档、支撑、视线、晨跑与单车净空。A3 至大涌桥路河畔每向约 104.55 游戏秒，城门河畔至对岸约 52.90 秒。
- Chrome 1152×648，独立应用检查 11 个时间地点组合及日落跨河的 32 个行程存档画面。修正近岸单车道穿楼梯、东岸树冠及远镜头楼体遮挡。建议从公园 07:00、城门河畔 16:18、桥中 18:00 和 20:30、东岸楼梯 17:52、雨天桥上 15:00 复验。长路线计数及全城合装由主批次另验。
