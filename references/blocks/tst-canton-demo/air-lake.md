# 机场接机大堂 B 与迪欣湖入口

2026-12-27 核对 · [步道数据](../../../data/blocks/tst-canton-demo/air-lake.json) · [生成脚本](../../../scripts/build_air_lake.py) · [联程验证](../../../docs/08-blocks/tst-canton-demo/long-journeys.md)

## 机场公众范围

[香港国际机场抵港指引](https://www.hongkongairport.com/en/passenger-guide/arrivals/)说明一号客运大楼抵港大堂 A、B 的显示屏可供接机者查看抵港信息。场景采用现有[机场站](airport-rail.md)和[巴士总站](airport-bus.md)。图上 B 点 13909377246 接出的 OSM 1526069518 为通行受限的单向线，旅客只在公众一侧出现。1526069492、1526069520 和 1526039010 用于核查大厅与连廊的共享点。公共接机位置及导引牌按游戏尺度安排。行李提取、海关和旅客专用通道不开放步行。

[2010 年 4 月客运大楼 A 侧实景](https://commons.wikimedia.org/wiki/File:HK_Airport_Terminal_1_到境大堂_arrival_hall_visitors.jpg)提供字母立柱、显示屏、护栏和地面分缝的历史参考。所查 500 像素缩略图 SHA-256 为 `bfceecf88d19dae0a0e2a426c3a063408412b64d2533ff180f9c1f7c5c58b374`，原图未打包。B 侧装饰与色彩是同楼推拟，尚缺当前 B 侧照片比对。OSM 13909377246 位于场景坐标 (11.19, 40.52)，步行终点退至公众侧 (11.19, 38.08)，转角横向压缩至 25.82。机场两段坡道的末端承托与护栏已按行李通行净空调整。

## 室外步网

[地政总署三维行人道路网](https://portal.csdi.gov.hk/csdi-webpage/dataset/landsd_rcd_1637222018065_52265)采用 2026-09-16 归档及[使用条款](https://portal.csdi.gov.hk/csdi-webpage/doc/TNC)。辅以 [Geofabrik 香港](https://download.geofabrik.de/asia/china/hong-kong.html) 2026-12-25 快照，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL 1.0。完整校验值见数据 sources。四条链共 14 段，采用启用、双向、室外和无 AccessTimeID 的行人边。按三维端点顺序接续。lonLatH 是经纬度与 HKPD，高程不与游戏楼层混用。enh 为香港 1980 方格网及高程。plan 只用于对应游戏区域。

| 档案链 | 长度 | 对应位置 |
|---|---:|---|
| transportCentre | 285.66 米 | 机场地面运输中心外侧步道，室内段另取站区资料 |
| underpassToOuterFork | 284.57 米 | 神奇道行人隧道至湖区外部分岔 |
| drive | 69.44 米 | 迪欣路支路 |
| inside | 35.20 米 | 入园路径，按原线反向读取 |

[发展局湖畔步行图](https://www.greening.gov.hk/filemanager/greening/en/content_132/Stroll_Along_Inspiration_Lake-Leaflet_in_Chinese.pdf)供设施比对。3DPN 290035132 末点连到 290035133 起点及 290035069 末点。林荫径随 290035133 布置，花槽与长椅按镜头安排。转乘时由 A21 站 929 至 10240，走地下通道到 10239 换乘 R8，再在 12356 下车。夜间可体验跨日游历，游戏未按真实深宵班次运行。

[活动中心](https://www.hongkongdisneyland.com/destinations/inspiration-lake-recreation-centre/)常规开放 09:00–19:00。无时段字段不表明园门全天开放。游戏以常规开关时间处理入口，暂不模拟特别开放日。沿用[R8 与青屿干线转车站](resort-bus.md)和[湖区档案](resort.md)。机场抵港人流、接机停留、林荫径活动、租借时段和换乘等待为设计编排，不用作现实班次或出行指引。

在仓库根目录执行 `python3 scripts/build_air_lake.py --check`。使用 `.local/bbi/3dpn.zip` 和 `.local/island-rail/hk.pbf` 的固定快照，原件不随游戏分发。
