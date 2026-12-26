# 开篷巴士各方向与中环海旁

2026-12-27 核对。保留 [H2 的原始站序](cross-harbour.md)。其余方向独立比对，游戏里实际可乘的区间见[街区记录](../../../docs/08-blocks/tst-canton-demo/README.md)。

[运输署路线及站序](https://data.gov.hk/tc-data/dataset/hk-td-tis_14-routes-fares-xml)取 2026-12-21 STOP_BUS 和 RSTOP_BUS，按路线编号、方向和站序连接。以[运输署路线图层](https://portal.csdi.gov.hk/server/rest/services/common/td_rcd_1638844988873_41214/MapServer/0) EPSG:2326 米制折线复核方向、段长和端点。再对照[城巴 H1 站序](https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/H1/outbound)同一接口各线双向返回、各[站柱](https://rt.data.gov.hk/v2/transport/citybus/stop/001171)经纬度和[观光巴士说明](https://www.hkcitysightseeing.com/faq)。逐文件网址、摘要、响应时间和与运输署的对应见 [sightseeing.json](../../../data/blocks/tst-canton-demo/sightseeing.json)。站名和编号归各提供方，开放数据按[政府资料使用条款](https://data.gov.hk/tc/terms-and-conditions)保留来源。时间、活动、街景模型和行驶速度为游戏编排。

| 线 | 路线编号 / 图层 OBJECTID | 方向 1 的站数 | 不能合并之处 |
| --- | --- | --- | --- |
| H1 | 8220 / 1117 | 20 | 另一个 1475 版本有 20 段，和这组 19 段不配。城巴 22 项另列皇后像广场和柯士甸。第 14 至 15 站湾仔至红磡折线约 7.8 公里，不能直接反转 H2 的红隧路段。 |
| H2K | 1000437 | 17 | 城巴两个方向各 14 项，均包含柯士甸及上海街的差异记录。夜线限用各自已核对的连续段。 |
| H3 | 1000608 | 10 | 中环往赤柱，经赤柱村和赤柱监狱。 |
| H4 | 1000609 | 10 | 回程经香港仔、薄扶林及坚尼地城，海滩两边也要逐柱核对。 |

四条运输署全线首站只上、末站只落、中间可上可落。局部开放区间两端另受可游览范围约束。图层记录站间全长，抽稀后的顶点只供核对，不能直接用作游戏的行车中线或人行路线。城巴另列项以空匹配表示，保留原次序。

[香港政府地区景点](https://www.gohk.gov.hk/en/spots/spot_detail.php?spot=Hong+Kong+Observation+Wheel)及[旅发局](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-the-hong-kong-observation-wheel.html)用于核对中环海滨摩天轮的 60 米高度、42 个吊厢及位置。游戏按相邻站位和能见度调整轮径，中心取场景 x 584、z 405，吊厢按反方向转动保持直立。海堤、泊位、远处普通楼宇和车流为观察用概括。没有开放摩天轮或渡轮乘坐。
