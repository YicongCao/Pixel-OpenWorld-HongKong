# 半岛酒店站、汉口道及弥敦道九巴

2026-12-27 核对。方向、楼宇和站序用于定位。本文另列进入实机时采用的设计取舍。

## 站位与地块

半岛酒店站属[城巴九龙段](kowloon-drive.md)，梳士巴利道的站侧建筑和对街酒店分开取证，参见[酒店与青年会](salisbury.md)。香港基督教青年会的站侧名牌参照同一机构，侧门、搬运行李、层高、窗格与门廊分缝属演出。

使用[地政总署地图](https://www.map.gov.hk/gm/map/search/keyword/%E5%8C%97%E4%BA%AC%E9%81%93)和[土地注册处地址索引](https://www.landreg.gov.hk/pdf/tc/oi_hkkl.pdf#page=285)对照北京道与汉口道口。汉口中心占汉口道 5–15 号、北京道 41–51 号一带。楼名、顺序及体块参考[本地建筑切片](../../../data/hong-kong/osm/buildings.geojson)，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，经 Geofabrik 提供，ODbL。按 osm_id 可复查以下对象。

| 楼宇 | OSM ID |
| --- | --- |
| 漢口中心 | 693487471 |
| 太子集團中心 | 693480877 |
| 亞太中心 | 693480878、693480879 |
| 漢興大廈 | 693480880 |
| 新聲大廈 | 693480883 |
| 漢宜大廈 | 693480884 |
| 漢光大廈 | 693487427 |
| 麥仕維中心 | 693487433 |
| 裕華國際大廈 | 693487466 |
| 21 Ashley | 1170462854 |

[街景模块](../../../web/src/hankow.ts)将汉口中心分成两个外立面，其余楼宇各单独生成。退线、进深、楼名牌的安装高度和字体按 H2 后排与主角步行的视线调整。没有据此推断店铺租户。行车转弯处有门窗和服务入口，尚未开放整条汉口道步行。

## 九巴 2

[运输署区域完整表](../../../data/hong-kong/transport/bus.json)日期为 2026-10-14。路线 ID 1054、正班、方向 1 取第 2–8 站，方向 2 取第 11–18 站，共 15 个上下客点，逐站核对 STOP_PICK_DROP 为 3。对照[九巴 2 号线](https://search.kmb.hk/KMBWebSite/?action=routesearch&route=2&lang=zh-hk)、[往苏屋站序](https://data.etabus.gov.hk/v1/transport/kmb/route-stop/2/outbound/1)、[往尖沙咀站序](https://data.etabus.gov.hk/v1/transport/kmb/route-stop/2/inbound/1)和[营办方站名](https://data.etabus.gov.hk/v1/transport/kmb/stop)。来源 ID、响应日期和散列见[站点派生](../../../data/blocks/tst-canton-demo/nathan-bus.json)。

[游戏站柱](../../../web/src/locals.ts)采用弥敦道设计轴，两侧路缘距中线 5.9 场景米，锚点避开斑马线和两门移出范围。两端仅开放有连贯街景和实测落脚点的区间。站序保持独立，班次、等待和行车速度为游历设计。两个端点没有直接掉头，往返要步行至对向站。
