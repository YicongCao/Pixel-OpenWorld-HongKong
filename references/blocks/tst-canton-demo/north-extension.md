# 广东道北段 · 街景取证与设计

2026-12-27 核对，起始提交 `be3c632`。本批按 WF-BLOCK 2.1 读取街侧、道路分层和建筑轮廓，调用 WF-HD2D 2.1、WF-BUILDING 1.4、WF-PROPS 1.1。作品为可编辑的 [Three.js 程序网格与材质](../../../web/src/cantonNorth.ts)。本索引记录核实过的部分、压缩方式和取舍，运行画面与全线验证另归街区批次。

## 从街图定位

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，Geofabrik 2026-10-22 快照，ODbL。下表编号按本地[建筑](../../../data/hong-kong/osm/buildings.geojson)、[面状地点](../../../data/hong-kong/osm/poi_areas.geojson)或[道路](../../../data/hong-kong/osm/roads.geojson)图层的 `osm_id` 查找。建筑、地块与道路编号不可跨层混用。核对时把经纬度投影到香港 1980 方格网 EPSG:2326，以[路线数据](../../../data/blocks/tst-canton-demo/tour-v1.json)的南行折线量沿线里程，横向拉直。游戏 X 按 (里程 − 455.374) × 0.45 换算，负向向北。门面跨度另行取整，地面以上的高度、退界、窗跨与色彩均按街景镜头编排。

- [城巴站点快照](../../../data/blocks/tst-canton-demo/transport-v1/stop-001403.json)取自 [001403](https://rt.data.gov.hk/v2/transport/citybus/stop/001403)，2026-11-01。站名「戲曲中心」对应东侧丽泽中学一带，投影 X −133.09。剧院本身在西北面，街面投影约 −151.7 至 −179.8。站名不决定建筑位置。九巴 13364 是另一站。
- 地面分岔 102821091 在 X −64.16，东侧留一段路口及路缘。上跨 85485980 在 X −57.45，layer 1。公园行人天桥 184277045 在 X −49.56，layer 2。两座桥分别独立分组，采用分层桥板、横梁、栏杆与公园端弧架。高架与天桥跨街段的梁底 Y 分别为 6.065 和 13.235，结构高度、坡度与斜交角为设计，桥下地面与桥面不连通。只表现可见跨段，未建整段匝道及其通车条件。
- 本段地面通行采用 691828417 对应 X −44。725443870 在约 −140 的投影及车库内通道未用作新增过街证据。文化广场 740169545 保留为人行平台。桥面、停车场、学校、消防局和剧院内景本批不开放进入。

## 街侧与建筑

X 由南向北列出。首层在东侧 Z −6、西侧 Z 17.5 之外，局部檐口与高位灯箱向街面探出。坐标对应程序模块，未精确量测每个门牌边界。

| 街侧 / 游戏 X | 依据 | 采用的轮廓和设计取舍 |
| --- | --- | --- |
| 东 −36.9 至 −108 | 九龙公园，地点 4977404 | 石砌护坡、绿色铁网及错落树冠。路口压缩为横向街景可见的一段，坡高按镜头递减。 |
| 东 −108 至 −116 | 广东道游乐场，地点 725443869 | 网门内退，预留入口和长凳。牌面中英文沿用档案地名，版式属设计。 |
| 东 −116 至 −140 | 广东道 178 号，地点 184573791、建筑 185139081。[校舍历史记录](https://www.crgps.edu.hk/u/f/doc/report2223.pdf#page=3)。180 号[丽泽中学](https://www.laichack.edu.hk/CustomPage/2/ContactUs.htm)，地点 184573798、建筑 185139091 | 南端浅绿窗带和米色楼梯塔只还原楼身，未用历史资料判定 178 号当前校名。北端按 2026 年照片做浅蓝转角、竖肋、竖排校名、空调与围栏。学校公告栏及遮檐下小字为设计。 |
| 东 −140 至 −148、−148 至 −178 | 港景峯 The Victoria Towers，建筑 692796068、692796069 | 先留后勤退界，再以浅色石墙、修剪绿篱、灰蓝折窗与连续楼板体现住宅。两幢压为一个临街模块，未复刻全高。 |
| 西 −36.9 至 −62 | 港威商场建筑 19760571 邻近[皇家太平洋酒店](https://dining.royalpacific.com.hk/tc/pierside/)，酒店地点 232889711 | 把临近裙楼边缘和天桥接收端合并。柱廊、背光展柜、上层平台与金属幕墙为压缩表现，未细分沿街铺界。 |
| 西 −62 至 −88、−88 至 −115 | 广东道 33 号[中港城](https://www.chkc.com.hk/sc/visit)，建筑与地点 232889713 | 远景支持金色幕墙，车库照片支持棕铜护墙、蓝色 P 牌、红色导向灯。后退大堂、反射窗纹、位置及字样为设计。与对街 122–126 号中港中心区分。 |
| 西 −115 至 −141 | [消防处](https://www.hkfsd.gov.hk/chi/aboutus/enquiry/distrib/)，广东道 333 号，尖沙咀消防局建筑 184573796，地点 857588227，邻接建筑 185035567 | 旧照可见五扇红色车房门、白色框架与窄窗。后座和正面压缩一体，保留门前回车空地。门侧灯及警示条为设计。 |
| 西 −141 至 −150、−150 至 −178 | 文化广场道路 740169545、戏曲中心建筑 545997140 和地点 857588228。[Revery 项目说明](https://reveryarchitecture.com/projects/xiqu-centre/) | 广场台阶与树池衔接入口。银色曲面由独立起伏的折片拼接，开口上收，内层退进玻璃、环形天花、灯带和栏杆。正面合并真实转角，主视轴 X −166.62。立牌、内院尺度及灯色为设计。 |

## 核过的实景

下表名称链接到 Wikimedia Commons 文件页，作者、摄影日期与许可按各原页核对。哈希对应实际观察的 500 px 预览版本，点击哈希可查看该规格。照片仅用于参考，未作贴图或入库。历史照片只证明拍摄时的外观，楼名和品牌权利仍属各权利人。

| 主题 | 摄影者 | 拍摄日期 | 预览 SHA-256 |
| --- | --- | --- | --- |
| [公园天桥](https://commons.wikimedia.org/wiki/File:Footbridge_connecting_Kowloon_Park_and_China_Hong_Kong_City_%28Hong_Kong%29.jpg) | Mk2010 | 2011-10-19 | [`f366abacdcfa3ebd845d70ac3d7b49c25764c048f4422bbc7a56e405fe8bac69`](https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Footbridge_connecting_Kowloon_Park_and_China_Hong_Kong_City_%28Hong_Kong%29.jpg/500px-Footbridge_connecting_Kowloon_Park_and_China_Hong_Kong_City_%28Hong_Kong%29.jpg) |
| [公园石墙](https://commons.wikimedia.org/wiki/File:HK_TST_Kln_Park_Drive_view_north.JPG) | MFTGKam | 2009-10-07 | [`0f32ceb0dd9a9d8f3868365daae2b1936c07c8fb72e1a4ad4caf8c74761ebff2`](https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/HK_TST_Kln_Park_Drive_view_north.JPG/500px-HK_TST_Kln_Park_Drive_view_north.JPG) |
| [丽泽中学](https://commons.wikimedia.org/wiki/File:HK_-_Lai_Chack_Middle_School_-_麗澤中學_%282026_JUN%29_-_img_03.jpg) | Chainwit. | 2026-06-12 | [`8f0992dec462ff42ad8b629afa30957de381125448a58c51c1384a3ef1f6f352`](https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/HK_-_Lai_Chack_Middle_School_-_麗澤中學_%282026_JUN%29_-_img_03.jpg/500px-HK_-_Lai_Chack_Middle_School_-_麗澤中學_%282026_JUN%29_-_img_03.jpg) |
| [学校旧貌](https://commons.wikimedia.org/wiki/File:HK_尖沙咀_TST_廣東道_Canton_Road_Government_Primary_School_n_Lai_Chack_Middle_School_morning_March_2020_SS2_03.jpg) | Tweme Rum Lnsolwi | 2020-03-17 | [`5519fd46cf75dd2a95fa0f95f9ed2d3d27cb6a788d005c2437b790a4a8c1ddd8`](https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/HK_尖沙咀_TST_廣東道_Canton_Road_Government_Primary_School_n_Lai_Chack_Middle_School_morning_March_2020_SS2_03.jpg/500px-HK_尖沙咀_TST_廣東道_Canton_Road_Government_Primary_School_n_Lai_Chack_Middle_School_morning_March_2020_SS2_03.jpg) |
| [港景峯](https://commons.wikimedia.org/wiki/File:The_Victoria_Towers_11-12-2026%281%29.jpg) | LN9267 | 2026-12-11 | [`280e9f2e91f4db2c456743fb66fa0fb0987cbd0debc2a7ee9216a2cbe9f1c362`](https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/The_Victoria_Towers_11-12-2026%281%29.jpg/500px-The_Victoria_Towers_11-12-2026%281%29.jpg) |
| [中港城远景](https://commons.wikimedia.org/wiki/File:China_Hong_Kong_City.jpg) | HenryLi | 2005-03-06 | [`5aac0a6674f009c554445e9b61d059e3a17c7864ff208b11db117877b524fa24`](https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/China_Hong_Kong_City.jpg/500px-China_Hong_Kong_City.jpg) |
| [中港城车库](https://commons.wikimedia.org/wiki/File:HK_尖沙咀_TST_廣東道_Canton_Road_中港城_China_Hong_Kong_City_indoor_carpark_entrance_morning_March_2020_SS2_07.jpg) | Tweme Rum Lnsolwi | 2020-03-17 | [`cd07f1fe5562d3b17750b003009feb682f3c1e82bf8a5d10a5fe6b5e95fa8a31`](https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/HK_尖沙咀_TST_廣東道_Canton_Road_中港城_China_Hong_Kong_City_indoor_carpark_entrance_morning_March_2020_SS2_07.jpg/500px-HK_尖沙咀_TST_廣東道_Canton_Road_中港城_China_Hong_Kong_City_indoor_carpark_entrance_morning_March_2020_SS2_07.jpg) |
| [消防局正面](https://commons.wikimedia.org/wiki/File:HK_TsimShatTsuiFireStation_Front.JPG) | Chong Fat | 2008-01-15 | [`04958f044cb5d301d8c6264bf1372601bb91438608f4be9ff7c770791753dca3`](https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/HK_TsimShatTsuiFireStation_Front.JPG/500px-HK_TsimShatTsuiFireStation_Front.JPG) |
| [消防局高座](https://commons.wikimedia.org/wiki/File:HK_尖沙咀_TST_廣東道_Canton_Road_Tsim_Sha_Tsui_Fire_Station_facade_morning_March_2020_SS2_08.jpg) | Tweme Rum Lnsolwi | 2020-03-17 | [`2c39b4781b7863372f44aa0abedf4ecaf6ff8da3ecc0a764b3fe63772d55f6e9`](https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/HK_尖沙咀_TST_廣東道_Canton_Road_Tsim_Sha_Tsui_Fire_Station_facade_morning_March_2020_SS2_08.jpg/500px-HK_尖沙咀_TST_廣東道_Canton_Road_Tsim_Sha_Tsui_Fire_Station_facade_morning_March_2020_SS2_08.jpg) |
| [戏曲中心街面](https://commons.wikimedia.org/wiki/File:Xiqu_Centre_viewed_from_Canton_Road.jpg) | Ceeseven | 2019-01-05 | [`abc32b091afbcd612b8d283243cb9043f0362203946a9a87f16bce1a07202ce0`](https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/Xiqu_Centre_viewed_from_Canton_Road.jpg/500px-Xiqu_Centre_viewed_from_Canton_Road.jpg) |
| [戏曲中心入口](https://commons.wikimedia.org/wiki/File:Xiqu_Centre_Main_Entrance.jpg) | Ceeseven | 2019-01-05 | [`8de545be1a2d9c1f97efaaaebfca5bf1eee914465fe0e42b21f90ee3ba790678`](https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Xiqu_Centre_Main_Entrance.jpg/500px-Xiqu_Centre_Main_Entrance.jpg) |
| [戏曲中心外望](https://commons.wikimedia.org/wiki/File:HK_香港_西九龍文化區_West_Kln_戲曲中心_Xiqu_Centre_Canton_Road_exit_n_entrance_January_2019_SSG_01.jpg) | Dortack Taremiao | 2019-01-24 | [`8b96e68870fda6c2dcac06f93b65cd4800baf6c8558f22bba1efe7ab5c6bf570`](https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/HK_香港_西九龍文化區_West_Kln_戲曲中心_Xiqu_Centre_Canton_Road_exit_n_entrance_January_2019_SSG_01.jpg/500px-HK_香港_西九龍文化區_West_Kln_戲曲中心_Xiqu_Centre_Canton_Road_exit_n_entrance_January_2019_SSG_01.jpg) |

## 制作与复验边界

[街景源码](../../../web/src/cantonNorth.ts)复用 [Module](../../../web/src/art.ts) 与[立面工具](../../../web/src/facade.ts)，以固定种子生成窗格、叶簇和材质。西侧相对东侧绕 Y 轴旋转 π，局部 +Z 朝街，Y 基准随现有步行地面。每个立面保留独立组，由组内共享几何和材质做实例化。折片外壳使用顶点色，门牌文字与招牌为独立画布。没有外部模型导入，跳过 DCC 文件导出和 UV2 烘焙。

几何侧检查以 `cantonNorth` 单独构建场景，逐实例把几何包围盒乘以实例矩阵和组的世界矩阵，核对正行列式、沿街尺寸、Y 低于 3 的通行带，另查自建非索引三角形面积。15 个根组中最大沿街包围宽度小于 32 米，共 76 个实例网格批次，未含街灯、路面、人车、阴影和后处理。实机裁剪后的绘制调用需要在实际镜头另测。未把模块检查当作整条路线或美术验收。
