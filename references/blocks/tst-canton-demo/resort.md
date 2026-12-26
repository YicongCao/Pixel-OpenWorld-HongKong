# 迪士尼站 A · 迎乐路、公共运输交汇处及迪欣湖

2026-12-27 按 WF-BLOCK 2.1 执行，调用 WF-HD2D 2.1 浏览器分支、WF-BUILDING 1.4、WF-PROPS 1.1、WF-SCENE 1.7。起始提交 `6d5d96e`，期间南区批次提交 `7825b5a`。界线取公共车站、道路、广场和康乐场所。只用普通字体标示地名和交通功能，喷泉、路灯和导向系统自行设计。未建收费园区、主题景点、角色或品牌图案。复用街道材质和像素行人，无需概念图、Unity 导入或烘焙。实机核查不能替代用户美术验收。

## 事实和投影

- [港铁街道图](https://www.mtr.com.hk/archive/en/services/maps/dis.pdf) `2c005394abbea36a` 与 [港铁设施图](https://www.mtr.com.hk/archive/ch/services/layouts/dis.pdf) `f6070a8c0527225e` 用于核对 A 出入口、站外广场和交汇处关系。站内、列车和换乘由港铁系统负责。
- [政府对竹篙湾公共设施的说明](https://www.info.gov.hk/gia/general/200506/22/06220217.htm)及[发展局迪欣湖步行图](https://www.greening.gov.hk/filemanager/greening/en/content_132/Stroll_Along_Inspiration_Lake-Leaflet_in_Chinese.pdf) `d6422589da23263d` 说明迎乐路和湖区的公共空间属性、停车场旁步行路线与行人隧道。另查[当地交通指引](https://www.hongkongdisneyland.com/zh-hk/guest-services/resort-shuttles-getting-around-hong-kong-disneyland/)及[巴士说明](https://www.hongkongdisneyland.com/zh-hk/guest-services/bus/)，R8 为已核对的线路，未采用照片中的历史站序、运营班次或票价。[地区资料](https://www.gohk.gov.hk/tc/spots/spot_detail.php?spot=Inspiration+Lake+Recreation+Centre)说明湖畔步行与水上活动。
- 路网、建筑和站点来自 [Geofabrik 香港 PBF](https://download.geofabrik.de/asia/china/hong-kong.html) `18d1953d00d87d31`，© [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，ODbL。按 [harbour-links](harbour-links.md) 与 `scripts/build_harbour_links.py`，从 OGC:CRS84 转 EPSG:2326，再按统一旋转、0.45 缩尺和平移取游戏 X、Z。哈希均为 SHA-256 前 16 位。下列编号未特别注明的均为 OSM way。

| 区段 | 可追溯对象 | 游戏取舍 |
|---|---|---|
| 迪士尼站 A | 车站 node 357138078、出口 node 2578042194、站房 112659018、人行道 334664295、162813978 | 以出口 (−1728.51, 5516.35) 接街面，站中心不替代站口。 |
| 迎乐路 | 157473566、157473567、157472718、喷泉环道 157472728、喷泉 157473568 | 终点 (−1643.37, 5518.22)，只保留公共广场一圈。 |
| 交汇处 | 162813524、160185417、160185412、1424074202；站台步道 800033413、800033414、800033416、800033417；上盖 160185410、160185411、160185418、160185431 | 目的地 (−1779.64, 5497.25) 对应 node 6000056908 的 B5 所在月台。R8 另有 node 4620931819 (−1771.17, 5495.20)，同岛另一侧的标牌和停车点在游戏中为队列让位。 |
| 停车场与幻想道 | 162813740、过路 node 9123603194–9123603196、步道 1424075644、1424343813；双向道路 31890100、487003893、838936827、525951890；回旋处 467478825、467478835 | 压直两条分隔车道，支路保留斑马线，的士按靠左和顺时针回旋编排，未开通停车场穿行。 |
| 神奇道行人隧道 | 道路 31890249、197290021；步道 1311245995、172848338（layer −1）、172848340 | 地面 Y=0.22，隧道底 Y=−3.42，两段斜坡是仅有的换层边。资料没有提供实测坡度、净高和饰面，均为游戏设计值，非 HKPD。 |
| 迪欣湖 | 355625293、355625290、164315230，湖畔 100781816、100439320；前地 1076789512–1076789514；主体参考 1337696149–1337696151，湖岸轮廓参考 31858183 | 沿白柱长廊走到湖畔 (−2013.64, 5839.06)。只开通一小段近岸步道。湖形、浮桥方位、亭屋和绿化为镜头简化，未据历史照片断定今日商户。 |

## 实景观察

下表为 Wikimedia Commons 文件页与本次查阅的 500 像素预览哈希。原照片只供观察，各自许可见原页。未作为游戏贴图或资源分发。

| 实景 | 哈希 | 观察内容 |
|---|---|---|
|[港铁 A 口，2024](https://commons.wikimedia.org/wiki/File:Disneyland_Resort_Station_Exit_A_09-11-2024.jpg)|`3fa92f03112db2e9`|站牌、闸机与街面相接。|
|[站外，2022](https://commons.wikimedia.org/wiki/File:Disneyland_Resort_Station_exterior_2022_05_part1.jpg)|`f61047c6b8adb573`|玻璃挑檐与主钢棚高度不同。|
|[站口夜景](https://commons.wikimedia.org/wiki/File:Disneyland_Resort_Station_at_night.jpg)|`a73ba6bc4a433795`|绿色构架和暖色光源。|
|[迎乐路，2025](https://commons.wikimedia.org/wiki/File:Park_Promenade_2025.jpg)|`f7dc3f63ef3e7e17`|红色铺砖、浅绿色弧线，棕榈和修剪绿篱。|
|[迎乐路亭，2013](https://commons.wikimedia.org/wiki/File:HK_Disneyland_迎樂道_Park_Promenade_night_Pavilion_Oct-2013.JPG)|`3dacee82c822b100`|八角遮荫亭、檐下灯饰。|
|[交汇处，2019](https://commons.wikimedia.org/wiki/File:Disneyland_Resort_Public_Transport_Interchange_17-04-2019.jpg)|`ee16e1055c57dd17`|平行月台、钢架上盖、深红色分类标牌。|
|[交汇处导览点](https://commons.wikimedia.org/wiki/File:Hong_Kong_Disneyland_Resort,_Public_Transport_Interchange.jpg)|`1fcc18f3ce377449`|多边形导览台及钟面。|
|[R8 候车位置旧照](https://commons.wikimedia.org/wiki/File:HK_Disneyland_Park_Promenade_Transport_Interchange_龍運巴士_Long_Win_Bus_R8_Terminus.JPG)|`bbd79c1df494cb38`|旧站牌仅作候车功能参考，不沿用旧分区号。|
|[接驳车月台](https://commons.wikimedia.org/wiki/File:HK_Disneyland_Park_Promenade_Public_Transport_Interchange_Shuttle_Bus_Terminus_near_Fantasy_Road.JPG)|`48acf6de70065c1d`|带肋板顶与绿色站棚立柱。|
|[的士候车区](https://commons.wikimedia.org/wiki/File:HK_Disneyland_Park_Promenade_Public_Transport_Interchange_Taxi_Stops_near_Fantasy_Road.JPG)|`14659c8eef538360`|有盖候车带与停靠车辆的相对位置。|
|[幻想道](https://commons.wikimedia.org/wiki/File:Fantasy_Road_%28Hong_Kong%29.jpg)|`0d1385dfbfb6e655`|沿路棕榈、分车带与双语路牌。|
|[旅巴停车场出入口](https://commons.wikimedia.org/wiki/File:Fantasy_Road_at_the_entrance_of_coach_car_park_%28Hong_Kong%29.jpg)|`b58c5679f9f2a007`|支路横道与车行道分隔。|
|[近神奇道，2017](https://commons.wikimedia.org/wiki/File:Fantasy_Road_near_Magic_Road_2017.jpg)|`27646a1cefe9a00c`|路口弯道、行道树与道路照明。|
|[迪欣路，2026](https://commons.wikimedia.org/wiki/File:Inspiration_Drive_2026.jpg)|`23650788fc41dc50`|活动中心前地的道路环境。|
|[活动中心入口，2015](https://commons.wikimedia.org/wiki/File:Inspiration_Lake_entry_24-03-2015.jpg)|`2146a8b27ff55222`|白柱长廊、浅蓝侧墙、深蓝说明牌和花带。|
|[历史店面外墙](https://commons.wikimedia.org/wiki/File:HK_Disneyland_Inspiration_Lake_Recreation_Centre_7-11_Shop.JPG)|`b07ca79b8e13a996`|木挂板与白窗套。照片中的旧店名不作为当前商户录入。|
|[船艇中心，2007](https://commons.wikimedia.org/wiki/File:HK_Disneyland_Inspiration_Lake_迪欣湖_20070616-05_view_Boat_Centre.JPG)|`6b0367e825ee725e`|蓝灰坡屋顶、白栏和水边浮桥。|
|[湖上喷泉，2007](https://commons.wikimedia.org/wiki/File:HK_Disneyland_Inspiration_Lake_迪欣湖_20070616-08_Boat_Centre_view_Fountain.JPG)|`eeb9216bbd8e54bb`|喷泉、山坡、水色与白座蓝船。|
|[脚踏船，2015](https://commons.wikimedia.org/wiki/File:Inspiration_Lake_boat_24-03-2015%281%29.jpg)|`954c7f48bc98c98b`|双排座椅、踏槽、靠泊方式。|
|[四轮脚踏车，2007](https://commons.wikimedia.org/wiki/File:HK_Disneyland_Inspiration_Lake_20070616_Four-wheel_Bike_on_hire.JPG)|`5a860ad5932e637a`|蓝篷、金属管架、车篮及侧向并列车轮。|
|[岸线，2015](https://commons.wikimedia.org/wiki/File:Inspiration_Lake_Recreation_Centre_22-06-2015%282%29.jpg)|`875bd110d56ff907`|自然礁石与低矮植被。|

## 制作与复验

- `web/src/resortLayout.ts` 存通路和朝向，`resortKit.ts` 生成铺装、灯杆、花槽和棕榈，`resort.ts` 管理出入口、广场和交通岛，`resortLake.ts` 负责停车场边、车流、地下通道与湖岸。护栏与斜坡用同一组端点，近侧墙按镜头切开，地面和上盖保持真实分层。
- 广场出站和回站人流按游戏时间、工作日及天气调节。巴士排队、的士循环、灯光、喷泉节律、出租单车的车篷开合、船只起伏均为生活编排。R8、接驳车、的士、单车和脚踏船仅供观察。路线时长与实际步行时间分开，自动步行从 A 口到湖岸约 582.86 游戏米、174.9 游戏秒。
- 在 `web` 目录运行 `./node_modules/.bin/tsc --noEmit` 和 `node --test tests/resort.test.mjs`。检查四地点双向路径、通道的地下层隔离、路面支撑、行人及雨伞净空。按 22、30、38 三种距离、0° 及左右各 20° 对走廊与坡道做中心视线检查。曾发现站棚、候车亭柱、湖边树冠挡住角色，调整前侧切开范围和灯杆位置后复测。
- 独立 Vite 构建目录，Chrome 864×486，核对站闸、广场喷泉、车站侧切、支路、地下通道两端、长廊和船艇码头，另看黄昏亮灯。地面动画和视线验证覆盖当前镜头与路线，未测全部自由视角。预览截图与临时 PBF 派生表保留在忽略目录。
- 另用 Chrome 1080×608，从出口 A 单独执行 6 倍速自动步行，约 29 秒到达湖岸，角色落点 (−2013.64, 5839.06)，地面 Y=0.22，途经隧道底 Y=−3.42。7 组 Node 检查通过，包含站台排队离开、端点行走边界和摄影机 9 组条件。
