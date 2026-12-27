# R8 龙运双层巴士与幻想道的士

2026-12-27 香港时间核对。按 WF-PROPS 1.1 制作车辆，调用 WF-HD2D 2.1 浏览器分支及 WF-SCENE 2.1 进行车门、座位、动线和镜头检查。起始提交与整体联程回归见 F8 批次记录。沿用公共空间模型及车架，无需重做底图、导入 Unity 或烘焙灯光。此前[站外记录](resort.md)中的 R8 只作观察，本批开放两个方向的接驳乘车。

## 线路和版本

- [运输署完整表](https://static.data.gov.hk/td/routes-fares-xml/ROUTE_BUS.xml)与 [network-index.json](../../../data/blocks/tst-canton-demo/network-index.json) 中，龙运和城巴联营 R8 有直接往返的 1453/1 与经迪欣湖的 8769/1 两组记录。本批采用后者，按站点 12351、12356、10240 和 10239、12356、12351 分段。10240、10239 分属青屿干线两侧。车内下一站随游戏班次取值，车外公众路线号为 R8，R8A、R8B 只用作内部方向代码。
- [城巴接驳说明](https://www.citybus.com.hk/routes/airport-bus/disneyland/index.aspx?intLangID=2&textOnly=true)、[九巴与龙运路线查询](https://search.kmb.hk/KMBWebSite/?action=routesearch&route=R8)及[龙运转车说明](https://www.kmb.hk/airbus.html)支持联营、迪欣湖分支和青屿干线转车关系。旧照的收费广场与现用转车站分开。未按实时时刻表排班，未将经迪欣湖的停站方式推广至全部现实班次。
- [resort-bus.json](../../../data/blocks/tst-canton-demo/resort-bus.json) 记录了 [OSM 关系 6896285](https://www.openstreetmap.org/relation/6896285)、原包哈希和投影后的采样。© [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，ODbL。幻想道两线、回旋处和人行隧道另见[站外实景与地理索引](resort.md)。

## 车辆实景

下表按 Wikimedia Commons 文件页列出核对对象，哈希为 SHA-256 前 16 位，除标明 960 px 外均取 500 px 预览。车身以曾行走 R8 的 UE6X66 为主，其他车辆仅核对缺少的角度、内饰及返程牌文。未指定游戏车辆的真实车牌、固定派车或现役车队。

|照片|哈希|采用的观察|
|---|---|---|
|[UE6X66，2022-07-24，R8](https://commons.wikimedia.org/wiki/File:UE6X66_LWB_R8_24-07-2022.jpg) 及 [同车，2021-11-28](https://commons.wikimedia.org/wiki/File:LWB_UE6X66_28-11-2021.jpg)|`9edce05876878780`（960 px）、`5c71422536070a91`|橙色车身、白色 LWB 字标、黑色灯座、楼梯斜窗带、城市脉搏车侧线画、白色「青嶼轉車站」中英前牌。|
|[UE6X3，2021-05-10，左侧](https://commons.wikimedia.org/wiki/File:UE6X3_LWB_E43%28Left_side%29_10-05-2021%281%29.jpg) 与 [2021-05-07，车尾](https://commons.wikimedia.org/wiki/File:UE6X3_LWB_A33%28Back_side%29_07-05-2021.jpg)|`89bcce80e3913ecc`、`2db5573169e3b713`|登车侧有前门和中门，前轮上方有黑底白字侧牌，尾窗下方有尾牌，另有大面积深色散热格栅、四灯和尾标。|
|[UE6X4 上层](https://commons.wikimedia.org/wiki/File:LWB_UE6X4_upper_deck_09-05-2021.jpg)、[UE6X5 上层](https://commons.wikimedia.org/wiki/File:LWB_UE6X5_upper_deck_07-05-2021.jpg) 和 [UE6X5 下层](https://commons.wikimedia.org/wiki/File:LWB_UE6X5_lower_deck_07-05-2021.jpg)，2021-05| `8215e663d3d2de00`、`2d21e33099719ad1`、`6977ef6ca2c978ff` |双条顶灯、成对风口、橙色手栏、楼梯处横屏、棕米色座垫和深灰把手，下层红色关爱座、圆镜及行李架。|
|[V6X99，2025-03-08，R8](https://commons.wikimedia.org/wiki/File:KMB_V6X99_LWB_R8_08-03-2025.jpg) 与 [V6X126，2024-11-09，R8](https://commons.wikimedia.org/wiki/File:KMB_V6X126_LWB_R8_09-11-2024%282%29.jpg)|`696f30ef5d8ce4eb`、`e67e874a3d6f5e57`|核对反向「迪士尼樂園」及「經 迪欣湖」牌文。游戏外牌固定显示该方向目的地，由内屏显示迪欣湖停站。未采用这两车的红色涂装和广告。|

## 设计取舍与复验

- `bus.ts` 保留共用轴距、折门、楼梯、司机与乘客位置。模型按游戏车架约 11.69 米长，实车所属的 12.8 米级车型仅为外观参照。座位数量、控制面板、车顶风机、行李和屏幕尺寸均为美术编排。斜窗是两块腰板之间的透明几何体。上层屏移至第二根扶手，避开前排右座肩后镜头。灯带嵌入顶板以保证最后一级踏步净高。雨刷及水珠复用 A21 的同角度风挡。
- `resortBus.ts` 与 `resortBusSigns.ts` 用程序绘制字标、车侧图形与屏幕，车身和标识分件。地名采用普通字形。未打包照片、园区资产或角色。实景与商标权属保留，不按代码许可再授权。
- `resortCabs.ts` 用既有红的士模型，三辆车走幻想道外侧，顺时针绕回旋处，另在布景尽头闭合掉头。这段掉头和车流相位为游戏设计。以 `fantasyWalk[1]` 到 `[6]` 为正向，直道横距为 5.241 和 16.381 游戏米。按全市服务周期等分 45 个出发时隙，首班偏移 12.6 秒。每车每周期 15 圈，直道限速与接驳车同为 11 游戏米每秒，弯道按曲率减速，约 679 米一圈。两方向的 R8 在迪欣湖前后都会经过回旋处，改变路形或班次时须重查所有经过时段。
- 在 `web` 运行 `node --test tests/resortBus.test.mjs tests/resortCabs.test.mjs`。七项检查含双向牌文、晴雨、门口与行李架、11 级踏步、四座视线、剖视开口及乘客的站台净空，另按 0.028 秒间隔覆盖一整个城市服务周期，检查巴士与的士车身和镜面的水平投影、三车间距、时钟重载、路面支撑以及树木和行人带净空。
- 首站乘客从站亭中部走到栏杆开口，给主角让出等候位置。回程在另一站岛从中门走向港铁，迪欣湖双向落车后沿长凳前方离场。车站既有的排队人群在两位上车乘客与主角之后通过前门。用 `tests/passengers.test.mjs` 检查三个服务周期的门口与乘客间距，再用 R8 实体测试将两方向六次停靠的地面乘客逐一投到站台模型上，检查凳脚、立柱、护栏及地面支撑。
- 青屿干线西侧月台的上客牌靠近前镜。R8 的后视镜臂缩短 4 厘米，独立复验按 0.24 米间隔沿两方向扫掠。主车身包围盒顶部取 4.695 米，另用车体局部 `(5.413, 1.942, −1.387)` 至 `(5.621, 2.33, 1.387)` 检查后视镜。车身检查支撑与净空，后视镜只检查净空。
- Chrome 实机按 816 × 459 从存档抽查两方向四座的肩后、第一人称、下层及跟拍，包括里程约 200、332、7100、7210 米与登车、下车、晴雨切换。回旋处中央树冠曾挡住车体，拆分近景树组后按 824 × 464 在 403 和 8468 米处复拍，两个方向都能看清整车。此处记录车辆模型及视线复验，不替代全程连续运行与用户美术验收。
