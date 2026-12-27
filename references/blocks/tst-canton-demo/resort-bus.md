# R8 · 迪士尼公共运输交汇处、迪欣湖与青屿干线

2026-12-27 核对。本站保存依据和舞台变换。[行程与验收](../../../docs/08-blocks/tst-canton-demo/resort-bus.md)另记。

## 资料边界

- [运输署路线表](https://static.data.gov.hk/td/routes-fares-xml/ROUTE_BUS.xml)及[站序归档](../../../data/blocks/tst-canton-demo/network-index.json)中，LWB+CTB 8769/1 为 R8 环线。本次沿用完整表，没有把增量站表拼进去。[城巴转乘指引](https://www.citybus.com.hk/routes/airport-bus/disneyland/index.aspx?intLangID=2)和[度假区巴士服务](https://www.hongkongdisneyland.com/zh-hk/guest-services/bus/)均将绕经迪欣湖限于每日 09:00–19:00。游戏使用这个走法，允许换时间、雨天或夜间重放同一旅程。未制作跳过湖站的其他时段班次。
- [R8 线路记录](https://www.i-busnet.com/busroute/rr8.html)用于复核接驳方向。[两侧月台、楼梯与升降机](lantau-bbi.md)分别核对。往机场一侧 10239 上车往乐园，市区一侧 10240 可接往旺角的 A21。二者之间步行穿过地下通道。A21 当前只做往市区的前八站，未提供反方向回机场的车。
- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。取 2026-12-25 香港 PBF 中的[关系 6896285](https://www.openstreetmap.org/relation/6896285)。[派生](../../../data/blocks/tst-canton-demo/resort-bus.json)保留 147 个有序 way 段、六次停靠、道路折线和输入 SHA256。PBF 和站表与 [A21](airport-bus.md) 同版。
- 车架与标识见[双层客车](resort-coach.md)。水面、桥下迪士尼线、发电厂及沿岸山体见[竹篙湾](penny-bay.md)。[度假区原有实景索引](resort.md)继续用于车站、迎乐路、幻想道、湖边步道及租车点。游戏只进入公共街道。

## 站点、车门与乘客段

与 A21 共用 EPSG:2326 投影、坐标原点、平面转角、0.45 水平比例和偏移。下表 s 为舞台折线里程。末列是原始站点投影到合成场景后，与停车时前门外路缘点的平面距离，单位为游戏米。车辆未随街区等比例缩小。地图站点投影到行车中心线的距离另存于数据，不能与末列混用。

| 路段 | TD 站号 | 位置 | 投影 s | 停车中心 s | 前门偏差 |
|---|---|---|---:|---:|---:|
| 往市区 | 12351 | 迪士尼巴士总站上客处 | 18.933 | 11.840 | 5.07 |
| 往市区 | 12356 | 迪欣湖活动中心 | 528.523 | 519.000 | 11.48 |
| 往市区 | 10240 | 青屿干线与 A21 共用站位 | 2091.794 | 2086.810 | 0.44 |
| 往乐园 | 10239 | 青屿干线对侧站位 | 6951.192 | 6946.202 | 1.22 |
| 往乐园 | 12356 | 迪欣湖活动中心 | 8587.113 | 8577.590 | 11.48 |
| 往乐园 | 12351 | 迪士尼巴士总站落客处 | 9148.103 | 9143.000 | 20.62 |

站号 12351 同时服务上客、落客。舞台拆成两条车道，落客门离登记点最远。12356 两个方向停在同一路缘。10240 和 10239 之间没有可乘坐的掉头段，保留原始里程空档。R8A、R8B 是程序区分两段的键，乘客看到的线路均为 R8。桥面高度、下穿净高及步道坡度按镜头和车辆净空编排，无 HKPD 实测值。

## 幻想道沿街

[沿街轮廓](../../../data/blocks/tst-canton-demo/resort-verges.json)留存 10 个公共建筑轮廓、3 个停车区、4 个花园、10 处林地和 10 段道路。用其中可见部分设定林缘、道路转向、泊位和消防局正面。图上相交的步道、行车桥和铁路保持独立高程与通行边界。

[建筑署竹篙湾消防局暨救护站项目](https://www.archsd.gov.hk/en/exhibition/fire-station-with-ambulance-depot-police-post-at-pennys-bay%2C-lantau.html)及[发展局绿色建筑资料](https://www.devb.gov.hk/filemanager/en/content_416/cover.pdf#page=1)用于核对七个车库开间、分栋与内院、独立四层训练塔、绿色坡屋面和光伏构件。PDF 快照 SHA256 为 `c81ccf2fb574ef12a4b436a136320a047cc790a17149ed7234f00378707323d2`。只制作公共街景可见外形。车辆出勤、闸门开启比例、岗亭、庭园栅栏、灯具和停车场入口细部为设计编排。未把下载的网页、照片或图纸打入游戏包。
