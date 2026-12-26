# 佐敦 B1、德兴街和德成街

2026-12-27 香港时间核对。起始提交 `ea97dc8`，地理输入随 `9c67bd4` 入库。按 WF-BLOCK 2.1、WF-HD2D 2.1 浏览器分支、WF-BUILDING 1.4、WF-PROPS 1.1 核查街侧、入口、商户与动作。沿用既有角色图集、灯光与 [Module 分批接口](../../../web/src/art.ts)，未新增照片文件、Unity 资产或外部依赖。可编辑文件为[地面布局](../../../web/src/jordanLayout.ts)、[建模和人群](../../../web/src/jordan.ts)。站厅、月台、闸机与列车见[港铁场景](rail-models.md)。

## 佐敦站到餐馆

- [位置和地面步道档案](harbour-links.md)、[压缩坐标](../../../data/blocks/tst-canton-demo/harbour-links.json)、[港铁站口索引](mtr-access.md)共同定位。B1 两个 OSM 入口候选 4276009223、4276009224 对应游戏坐标 (−304.94, −195.41)、(−304.03, −194.24)。后者标记可乘轮椅通行，[港铁无障碍设施查询](https://www.mtr.com.hk/ch/customer/services/free_search.php?query_type=search&station=4)也列出 B1 升降机。三维行人路线 `jordanC2B1` 在门旁至 (−304.84, −191.28)，不等于测得门框和轿厢。进出站切换点布置在门前 (−304.03, −193.36)，Y=0.22。地面绘出B1入口，内部转场由乘车模块处理。
- 原始道路、建筑和地点来自 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，Geofabrik 2026-10-22，ODbL。对[道路](../../../data/hong-kong/osm/roads.geojson)、[建筑](../../../data/hong-kong/osm/buildings.geojson)、[地点](../../../data/hong-kong/osm/pois.geojson)的 CRS84 点做 EPSG:2326 投影，沿用[派生脚本](../../../scripts/build_harbour_links.py)的旋转、缩比与平移。以下仅取路口位置、街侧、楼体先后和归属。坐标为游戏米，+X 向南，−Z 向东。
- 佐敦道 102674708、863479758、1188528928 分段位于 X≈−309…−294。德兴街 149555155 从 (−298.7, −199.0) 到 (−225.5, −192.5)，德成街 102674694、1205891480、1205891478、149555156 大致在 X≈−227…−220。为保留店面和人行净宽，三条街分别拉直到 X=−298.53、Z=−198.78、X=−222.95。弥敦道仅留西端背景铺面，保留之后接驳车道的空间。本段未引入地面车辆。
- 从 B1 沿北侧步道到 (−304.03, −203.5)，过佐敦道后沿德兴街东侧到 (−227.45, −203.5)，转入德成街。到 (−227.45, −216) 后分岔。直走至北侧富裕台咖啡店前 (−227.45, −232.5) 共 115.72 米，过街至南面康源阁餐厅前 (−218.45, −223.45) 共 115.67 米。两处横道为游戏演出设置，未从旧步道或投影相交推导真实过街许可。店内为观察场景，不将餐桌与厨师通道加入玩家步行区。

## 建筑和实景

| 街侧 | 核对对象 | 采用与简化 |
| --- | --- | --- |
| 佐敦道北面 | 华丰大厦 694226675、高基大厦 694226677。[Qwer132477，2024-08-08，CC BY 4.0](https://commons.wikimedia.org/wiki/File:Jordan_Station_Exit_B1_2024_08_part1.jpg) 的 B1 原照，960 像素缩图 SHA-256 为 `69d25cbe9603d2e731070a18d2d5f263d9dd11764dea0c4a3e3b88e6f087f734` | 按绿腰线、浅格砖、不锈钢包边、横向及垂直港铁牌和触觉提示板分件。站名和 B1 标识为镜头放大，内部金属门为布景。 |
| 德兴街东侧 | 嘉信楼 692810725、德成轩 692810675、怡兴阁 692810677、兴富中心 692810679、宝来大厦 692810666、瑜意 1489300039、富丽阁 692810662 及 692810653 等 | 交替使用窄楼、窗台式空调、竖排水管、百叶、退门和雨篷。兴富中心店面据[便利店官方目录](https://www.7-eleven.com.hk/zh-hant/store_locator)的 11–12 号地下。北端朝佐敦道的几栋未独立制作。 |
| 德兴街西侧 | 立信大厦 692810731、692810729、恒丰中心 692810727 和恒丰酒店 1273577855 | 沿街转角和玻璃带。镜头置于街道上方时，可切除近侧楼体。 |
| 德成街北面 | 德兴街 1 号、富裕台 A 座 692810685。[Daivewoi Huongs，2020-03-28，CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:HK_JD_佐敦_Jordan_德成街_Tak_Shing_Street_view_Tak_Hing_Street_March_2020_SS2_02.jpg) 的转角照，960 像素缩图 SHA-256 为 `d65967f477cbb372c6116533335862e497d13f3c569372bd5319e1e681ba83fc` | 有旧式外墙、铁窗、排水管、外挑新马可勃罗牌。[历史旅馆登记](https://www.hadla.gov.hk/filemanager/tc/docs/Licensed_Hotel_%26_Guesthouse%2831.07.2018%29_chi.pdf#page=2)为 1 号一字楼，未断定当前营业。[7-Eleven 2024 名录](https://www.7-eleven.com.hk/en/node/90041)的 0507 店明确 1 号地下 D 铺面向德成街，未沿用同一旧照中的找换店招牌。 |
| 德成街南面 | 德信学校地块 397101216、楼体 692806441、康源阁 692806444 和 692806445 | 以带栏窗的围墙和校门、康源阁餐厅与邻楼呈现。康源阁两座压缩为一个连续餐厅正面，未测绘铺面宽度。 |

## 两种用餐场景

- [旅发局鍋心名录](https://www.discoverhongkong.com/tc/travel-guide/qts/restaurants-results/restaurants-details.id71468.%E9%8D%8B%E5%BF%83.html)列出德成街 1、3、5 号康源阁地铺。[店铺资料](https://www.openrice.com/en/hongkong/r-the-cosmopolitan-jordan-guangdong-hot-pot-r621203)与[餐饮介绍](https://ifoodcourt.com.hk/rice.sweet.hotpot)显示晚市为主。[GetReadyHK 现场记录](https://www.getreadyhk.com/lifestyle/restaurants/item/1593-rice-sweet-hotpot)中的[黄底店牌](https://www.getreadyhk.com/images/stories/blog/mrmrsfoodhk/rice-sweet-hotpot/rice_sweet_hotpot_02.jpg) SHA-256 为 `3f60df268e903001ff267d2f16d82865eaeae18f5049be1793462c6cfdbb7d64`，[双耳黑锅](https://www.getreadyhk.com/images/stories/blog/mrmrsfoodhk/rice-sweet-hotpot/rice_sweet_hotpot_04.JPG)为 `5cb0043fca240cf90ebec6cb4b9c620992003b28bde823e99975b3132944fcb0`。保留双圆字标、绿条、门侧食物图板及深色锅具，拓宽透明窗以便观察出菜。晚市两组客人分别等位、进店、坐下、用餐、离开，跑堂送锅和海鲜、等候、收盘后返回后厨。
- [Cafe REVOL 资料](https://www.openrice.com/en/hongkong/r-cafe-revol-jordan-western-r506166)列出德成街 4–16 号富裕台地下 5 号铺，营业时段偏日间。[早晨 Daily 的店前与早餐照片](https://misskitb.blogspot.com/2023/11/cafe-cafe-revol.html?m=0)，取 caferevol01.JPG 的 800 像素预览，SHA-256 为 `7e1e73994c0ad57249e877ff99f957469229ca6be6ecfae96fb2da997a0961ae`。参考浅灰混凝土、左门、右窗、粉笔板、圆徽、浅色标准字和带线描的半墙，改绘为树枝与杯形纹样。取餐使用纸袋交接，不复刻旧菜单价格。
- 店铺照片与标识权利归原权利人，照片不作纹理、不随代码再分发。既有名单不代表即时营业或服务承诺。参考[街道生活研究](../../../docs/05-street-life/street-life.md)，取餐、等位、出菜、收餐、居民提袋和路灯开启的时间、人数、座位、动作及位置均属游戏设计。咖啡店的 33 秒循环与两桌各 68 秒的晚餐循环使用场景时钟，黄昏过渡降低咖啡店灯色并开启火锅店、路灯和招牌。未按真实排班拟合。

## 验证

按[街道几何测试](../../../web/tests/avenue.test.mjs)的真实实例矩阵和三角形检查方式，抽取 B1 至两个店外的 1,926 个样点，连同行人带网格共 9,920 点。修正触觉板凸点、路牌和信号杆后，半宽与半深均为 0.29 米、高 1.93 米的行走净空复验无静态冲突。对服务员、客人和居民的 18 个实际角色抽测 91 秒，间距每 0.05 秒检查一次，调整同桌入座与离开顺序后，同组人员未抽到小于 0.60 米的脚点间距。主动接触椅面的入座过程与永久障碍分开。独立 Chrome WebGL 抽看 B1、德兴街、转角、咖啡店与晚餐桌面的遮挡和站牌辨识度，未将本次抽样当作完整街区美术验收。
