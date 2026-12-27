# 05 · 尖沙咀与中环之间的天星小轮

2026-12-27 核对，取证起点 `7a5da14`。按 WF-BLOCK 2.1 步骤 0–2 核对站序、分层步道和实景，按 WF-PROPS 1.1 制作一艘可从两舷登乘的双头渡轮，按 WF-SCENE 2.3 检查通行与遮挡。范围见[从海面看两岸](../../../docs/06-production/city-next.md)。本档只记录本线和单船验证。两岸站房、客流、班次与存读档另做合装验证。

## 航线与班次

[运输署服务详情](https://www.td.gov.hk/tc/transport_in_hong_kong/public_transport/ferries/service_details/index.html#i04)与[天星小轮时刻及票价](https://starferry.com.hk/tc/service)均列双向服务。尖沙咀在梳士巴利道天星码头，中环在民光街 **7 号码头**。中环泊位于 [2006 年迁移](https://www.td.gov.hk/en/publications_and_press_releases/press_releases/transport_department/index_id_1057.html)，早年的爱丁堡广场码头不能用于当前布局。尖沙咀未查得营办商为本线指定的固定数字泊位，采用「中環 Central」方向标识。不要把站号、OSM 节点号当作现场闸号。

[仓库渡轮选区](../../../data/hong-kong/transport/ferry.json)为 2026-10-14 版本，只有范围内的站序。另查[政府公共交通路线全表](https://data.gov.hk/en-data/dataset/hk-td-tis_3-routes-and-fares-of-public-transport)的 XML 版本，以 `ROUTE_ID=7030` 取一条 `FERRY` 常规港内线，再按 `ROUTE_SEQ,STOP_SEQ` 排出四条 RSTOP，按 STOP_ID 联接 STOP。XML 的 generated 日期均为 2026-12-21。未叠加增量记录，原件不进运行包。

| 完整表 | 生成时间 | 原件 SHA-256 |
| --- | --- | --- |
| [ROUTE](https://static.data.gov.hk/td/routes-fares-xml/ROUTE_FERRY.xml) | 13:47:05 | `56c3cb3717bffcf1abf98affe29366b862bcfd08c608dca60fd429c64eee0b10` |
| [RSTOP](https://static.data.gov.hk/td/routes-fares-xml/RSTOP_FERRY.xml) | 13:47:20 | `2991f5fc699d4a79fa0200e59569c23ec38fb95f16dde62d8670b65736a9a808` |
| [STOP](https://static.data.gov.hk/td/routes-fares-xml/STOP_FERRY.xml) | 13:47:10 | `5b6abc6a2d2e26e9434ec72fb06f6210721f2ceadfd2d866fc718e49dd92f500` |

| 方向 | 第 1 站，STOP_PICK_DROP=2 | 第 2 站，STOP_PICK_DROP=1 | 参考航时 |
| --- | --- | --- | --- |
| 7030 / 1 | 101119 梳士巴利道天星渡輪碼頭 | 101339 民光街中環 七號碼頭 | 约 9 分钟 |
| 7030 / 2 | 101339 民光街中環 七號碼頭 | 101119 梳士巴利道天星渡輪碼頭 | 约 9 分钟 |

营办商两端均列 06:30 至 23:30。以下为分时段班距，单位分钟。斜线表示两种班距，实际发船随海面、天气、航道及调度变化。成人上／下层票价工作日分别为港币 5.0／4.0，周六、周日及公众假期为 6.5／5.6。过闸前选择上、下层。本阶段玩家使用上层。

| 出发地 | 周一至五，公众假期除外 | 周六、日及公众假期 |
| --- | --- | --- |
| 尖沙咀 | 07:15 前 10/12，至 09:45 为 6，至 20:30 为 6/8，之后 10/12 | 07:15 前 10/12，至 22:30 为 6/8，之后 10/12 |
| 中环 | 07:25 前 10/12，至 09:55 为 6，至 20:40 为 6/8，之后 10/12 | 07:25 前 10/12，至 22:40 为 6/8，之后 10/12 |

## 站、楼层和船舷不是同一点

底图为 [Geofabrik 香港](https://download.geofabrik.de/asia/china/hong-kong.html) 2026-12-25T21:21:35Z，SHA-256 `18d1953d00d87d316c9161b23215e33b310bbb657f1b6fc0f86de5872daf17d9`，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。取经度 114.154–114.174、纬度 22.280–22.301 附近的航线、码头和步道，保留共享节点、楼层、单向和活动桥属性。OGC CRS84 经度纬度转 EPSG:2326 东北米制，用[港湾投影](../../../scripts/build_harbour_links.py)的 `stage` 和[原点、旋角](../../../data/blocks/tst-canton-demo/harbour-links.json)转 XZ。本段平面比例 0.45，+X 偏南、−Z 偏东。垂直高程另列 HKPD 米。游戏水面与楼层 Y 另定。

| 层次 | 尖沙咀 | 中环 |
| --- | --- | --- |
| 运输署站点 EN | 835419, 817205 | 834647, 816450 |
| 站点投影 XZ | 256.29, 51.83 | 535.61, 449.44 |
| OSM 本线临水点 | [6980052498](https://www.openstreetmap.org/node/6980052498)，114.1681572, 22.2936223 | [30745880](https://www.openstreetmap.org/node/30745880)，114.1610833, 22.2871201 |
| 临水点投影 XZ | 259.59, 74.84 | 526.46, 450.83 |

**尖沙咀**　[地政总署 3DPN 选区](../../../data/hong-kong/pedestrian/paths-hk1980.json) 240022613、615 由入口接 240022617 上层楼梯。HKPD 3.32 升至 8.32，经 240022611 沿廊至 (257.53,75.12)。与 [OSM 楼梯](https://www.openstreetmap.org/way/1118626559)、[验票闸](https://www.openstreetmap.org/node/4515466542)方向一致。沿 [候船厅](https://www.openstreetmap.org/way/745737123)到门 10221405340，循 1117587246、1117587234 下坡接 1117587242 中段，从 [1117587245 短桥](https://www.openstreetmap.org/way/1117587245) 横向上船。反向下船由中段另一头接 1117587238、1117587185、1117587236 再沿 1118626539、1118626537 下楼。沿岸长坡与短跳板是不同部件。0 和 1 层重复绘制的路径不自动跨层。另一侧 [湾仔航线](https://www.openstreetmap.org/way/4187007)临水点 6980052447 在 (282.30,60.19)，+X 更大。旧版[海滨](waterfront.md)的中环、湾仔牌位需随新入口调整。

**中环**　[7 号码头](https://www.openstreetmap.org/way/1483823681)的两侧均标 `loc_ref=7`。本次按本线相连的西侧点 30745880 靠泊。未核实一个方向专用一侧的运营规则。地面 9630924987 和上方 13584351131、13584351132 分开，连接天桥见 [1481059305](https://www.openstreetmap.org/way/1481059305)。地政总署 [3DPN](https://portal.csdi.gov.hk/csdi-webpage/dataset/landsd_rcd_1637222018065_52265) 的 [2026-09-16 全港 GeoJSON](https://static.csdi.gov.hk/csdi-webpage/download/common/4f1f5cadaaf4a1a7464fb71086f2a7395a0feda3f373003cb2fb4ac38d39032a) SHA-256 为 `3aea6f3a393475c83386150ce5834eeb714b1d8ac834e8bcabff241741fc70e1`。取 PedestrianRouteID 250016449、250019852、853、846、631、849、845。码头一楼 HKPD 7.50，从 (535.19,451.04) 接 (541.27,454.75)，再上阶至 (543.66,456.22) 的 10.50，接到 (547.91,458.84) 的 13.00，再到 (551.21,461.80) 的 13.48。地下 250019634 为 4.10。码头两侧有楼梯。天桥、上层客舱入口、地面入口分别建层，接现有[中环行人天桥](island.md)。付费区内客流和闸位以照片及游戏净空补足，3DPN 未逐一给出。

## 航迹与速度

[OSM 224759247](https://www.openstreetmap.org/way/224759247) 由中环指向尖沙咀。按原顺序以 EPSG:2326 逐段求欧氏距离，长 1,078.23 米。下列 16 点为 XZ 投影，合 485.21 游戏米，代码中的 [surveyedTstCentral](../../../web/src/starTstLayout.ts) 倒序存放。两方向仅查得一条线路示意。没有逐航班 AIS 轨迹、潮位或实测靠泊速度，不将端部折线作为船首转向指令。

```text
526.46,450.83   517.41,450.15   502.46,443.60   477.86,426.72
453.00,403.89   427.10,367.10   409.56,328.64   378.24,229.14
361.64,185.79   346.46,156.56   327.61,129.45   302.74,103.32
276.89, 79.56   270.03, 73.25   263.80, 71.59   259.59, 74.84
```

[土木工程拓展署《港口工程设计手册》表 37，第 137 页](https://www.cedd.gov.hk/filemanager/eng/content_89/PWDM_2025_e-version%20Oct%202025_p1_1_228_r1a.pdf#page=137) 的船型数据采自 **2000 年 8 月**。Day Star 所属一组总长 36.3 米、宽 8.6 米、型深 2.6 米，满载／轻载吃水 2.4／2.1 米，服务速度 5.7 米／秒，约 11.1 节。按上述线长及 9 分钟估算全程平均约 2.0 米／秒，含进出泊低速段。46.0 米长的 World Star 属另一组。PDF SHA-256 为 `77a21e42a6c7981039183f6fa72918595764e93bd7e0504b68c616106785b559`。表中型深不能直接当作甲板离水高度。

## 船型、门和跳板实景

运营方 [Classic Ferry 舱室说明](https://starferry.com.hk/en/FerryHire)支持上层两端有空调舱，避免套用海港游改装船的餐吧。采用「晨星」Day Star 的绿色船体、白舱和及腰护栏，依据 2023 年在七号码头的照片。船名按照片从画面左至右排「星 DAY STAR 晨」，不据此推定本次实际调配。下表散列为查阅图片 SHA-256 前 16 位。Commons 图片取 500px 缩图，特别标明者除外。原图、商标和广告权利归各权利人，照片仅作取证，未复制到模型贴图或随代码发放。

| 视图 | 散列 | 应用与边界 |
| --- | --- | --- |
| [2023-04-07 晨星靠中环，1280px](https://commons.wikimedia.org/wiki/File:Day_Star_Star_Ferry_Central_to_Tsim_Sha_Tsui_07-04-2023.jpg) | `ef47b9a2dee563d9` | 船中两层舷门、两端下层驾驶室、柱距、轮胎护舷、外排白救生圈、舷侧金字、黑顶白烟囱、红白成组浮具及两桅。 |
| [上层舱室，2016](https://commons.wikimedia.org/wiki/File:Star_Ferry_upper_deck_05-03-2016.jpg) 与 [座板细部](https://commons.wikimedia.org/wiki/File:Star_Ferry_passenger_seat_on_upper_deck.jpg) | `069a13bada4e903c`、`29158fa316d88d41` | 深色木地板、金属座架、浅色镶板和星形穿孔、木靠背，玻璃隔断及救生衣架。 |
| [尖沙咀上层入口楼梯](https://commons.wikimedia.org/wiki/File:HK_TST_Star_Ferry_Piers_stairs_to_Central_Dec-2012.JPG)与[登船通道](https://commons.wikimedia.org/wiki/File:Tsim_Sha_Tsui_Ferry_Pier,_boarding_walkway_%28Hong_Kong%29.jpg) | `64c393f5e731dbb5`、`4f13c426cfa42f2c` | 绿梯带黄踏缘、分隔扶手，红色防滑长坡、黄色边带、中部平台与对面另一段坡道。 |
| [尖沙咀平台接船短板](https://commons.wikimedia.org/wiki/File:Shoregangway,_Tsim_Sha_Tsui_Ferry_Pier_%28Hong_Kong%29.jpg)与[中环候船门](https://commons.wikimedia.org/wiki/File:HK_Central_Pier_Gate.jpg) | `e410363df1d7dc45`、`eff0d04881f65524` | 金属门与链条、黄色警示、斜向长坡和横向短板。候船门和船上的门分属两端。 |
| [中环往尖沙咀下层登船纪实，2019](https://railtravelstation.com/star-ferry-the-star-ferry-company-central-to-tsim-sha-tsui-by-star-ferry-lower-deck/) | 原页图 022–025 的 440px 版本依次为 `6bbae8a82acef1df`、`a0d4a8140437818a`、`7426416aa70d89c5`、`d3c535f410736f16` | 地面验票、工作人员放行、红黄防滑坡、船口黄斜格、下层设备舱、木条座椅和通风筒。只作同线下层参照。 |

## 游戏对接和独立验收

[船身](../../../web/src/starVessel.ts)、[几何合批](../../../web/src/starVesselGeometry.ts)和[纯坐标](../../../web/src/starVesselLayout.ts)均为 Three.js 程序资产，专供 Web。无外部纹理依赖、Unity 副本或静态烘焙。船名使用独立画布排字。船名字体、舱高、舱窗数量、滑移门机构、救生设备和可反向座排均为实景基础上的近似。客舱按玩家和行人净空减少排数，未复刻载客容量或引擎室。

- 固定本地 +X 从尖沙咀指向中环，返程换驾驶端、换靠背和尾流方向。局部 Y=0 是吃水线，靠岸世界 Y=−0.65。下、上层板面本地 0.90／3.60，靠岸世界 0.25／2.95。带护舷及突出物包络 X 约 ±18.22，Z 约 ±4.46，最高桅杆 10.67。上层主通道在中心线两侧 0.65 米内，横通道在 X ±1.15 内。靠泊时跳板对齐 (0,3.60,±4.30)。沿船内中线走到座位前方再横移，最后一步落到高 0.46 的座面。玩家保留 X=±6、Z=±3.10 四席。两层采用码头分层登船，不提供船内公共跨层捷径。
- [尖沙咀](../../../web/src/starTstLayout.ts)沿用入口 (265,46) 及真实楼梯高差，延长上层通道并外移泊位，避开 Z=84 的旧岸线。船中 (267.04,104.60)，偏航 −0.83，开 +Z 舷。上层门 (263.87,107.50)。[中环](../../../web/src/starCentralLayout.ts)对接既有 Y=6.60 天桥，船中约 (515.68,453.72)，偏航约 −0.531，开 −Z 舷。门 (517.85,450.01)。上述是游戏位置，船中与岸上边缘之间保留短板和护舷净空。
- [试航曲线](../../../web/src/starSailing.ts)保留中段弯位，两端延长至能走完船身长度才开始转向。取证时版本为约 444.76 游戏米，停 60 秒、行 120 秒、首尾各 18 秒变速，中段约 4.36 游戏米／秒。该周期服务于错过一班再等船的体验，与营办商时间分开。
- `starVessel().update` 用同一帧的方向、开门侧、开度、夜色及视角更新。默认只开上层，另支持单开下层和两层同时开启。船外远景 `far` 约 4,300 三角面，最多两次绘制，省略内装。近景 `outside` 保留两舷和顶盖。剖面 `upper` 或 `lower` 隐去上方结构及指定近侧。乘坐镜头 `inside` 保留玻璃、栏杆、天花和舱门，建议眼点距板面 1.47。
- 在 web 运行 `node --test tests/starVessel.test.mjs`。四项独立检查覆盖两层两舷开闭、对侧封闭、连续落脚与头部净空、座位支撑、看海角度、剖切、远近切换和靠背方向。Chrome 1152×648 独立场景对照日夜与远近视角，修正舷侧金字深度冲突、设备柜挡头、侧栏遮住海面及闭门缝隙。尚需结合乘客、实际海面、码头和游戏相机复检全程，未作美术通过结论。
