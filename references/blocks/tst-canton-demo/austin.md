# 柯士甸站 F 至戏曲中心

远一 · 2026-12-27 核对。起点 `9aeeff5`，按 WF-SCENE 1.4、WF-PROPS 1.1、WF-BUILDING 1.4 执行分层、出入口、商业立面和交通净空检查。沿用既有戏曲中心、街道和西九转弯段，未更改源数据或运行 Unity 烘焙。站内段见[港铁模型记录](rail-models.md)。

## 位置与实景

- [港铁街道图](../../../data/hong-kong/mtr/mtr-maps-aus.pdf)与[位置图](../../../data/hong-kong/mtr/mtr-layouts-aus.pdf)（09/2026）区分戏曲中心的 E 和南侧隧道的 F。[站口候选](../../../data/hong-kong/street-life/rail-entrance-candidates.geojson) `osm:node:3230273821` 的 CRS84 坐标为 114.1676324°E、22.303162°N，`level=-1`。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)／Geofabrik，ODbL，2026-10-22 快照。级别不提供米制高程。
- [西九文化区无障碍路线图](https://webmedia.westkowloon.hk/documents/BFA-route-MTR-Austin-Station-TC-tagged.pdf#page=4)（2025 年 1 月，第 4–5 页）列出 E 升降机暂停时的替代路线。F 接 S 层行人隧道，沿红色西九文化区指示牌右转，经楼梯旁的斜道及有盖通道前往戏曲中心。图中可见米色墙砖、金属扶手和花槽。项目选择这条支路，不模拟 E 出口的开闭。
- 参考 [LN9267 的 F 口照片](https://commons.wikimedia.org/wiki/File:Austin_Station_Exit_F_11-12-2026.jpg)（2026-12-11，CC BY-SA 4.0）和 [WiNG 的历史照片](https://commons.wikimedia.org/wiki/File:HK_Austin_Station_Exit_F.jpg)（2009-08-16，CC BY 3.0），取深蓝入口、红白标志、站名双语分行、入口右方 F 字牌、白蓝墙砖、升降机与扶梯的相对位置。
- [戏曲中心](https://www.discoverhongkong.com/tc/place-to-go/travel.guide-xiqu-centre.html)地址为柯士甸道西 88 号。[遊園](https://www.peonygarden.com.hk/)官网展示圆形浅底花饰、右起中文及 PEONY GARDEN 字样、木亭及港式茶点。[分店资料](https://www.openrice.com/zh/hongkong/r-%E9%81%8A%E5%9C%92-%E5%B0%96%E6%B2%99%E5%92%80-%E6%B8%AF%E5%BC%8F-r637198)列戏曲中心地下 2–3 号铺。模型为展示关联而将茶座移至通道可见侧，门面、标志挂点及花窗均为演绎。所有招牌以独立程序材质绘制，商标归权利人。未随项目分发照片及官网图。

## 实施与复验

[动线](../../../web/src/austinLayout.ts)保留 F 口投影 X=−213.68、Z=12.82，游戏层高 Y=−4.1。折向南后向西偏移，在 X=−190 至 −176、Z=14.6 通过一条斜道边切换至地面 Y=0.22，最后接 X=−170 的广东道西侧。斜道坡度及隧道长度为游戏压缩，不可作为无障碍工程尺寸。步行和路面车道重叠的投影不设交点。

[模型](../../../web/src/austin.ts)以剖面保留楼梯与斜道相邻的关系，省去近侧墙及顶盖，屋外沿用原人行道面，在斜道入口单独表现玻璃雨篷、深浅铺面与栏杆。人行道封路柱已移走。广东道铺面向北补至 X=−275，供 271 从 X=−262 出场。西九回程弯道的外侧路缘、标线和侧带在直行车道前收束。

[复验](../../../web/tests/austin.test.mjs)按两个方向查询站口至广东道的寻路，检查唯一跨层连接、路面与地下错层。对实际场景沿行走线和两侧共 915 个采样位置投射垂直射线，检查落脚点和头部空间。以 271 直行扫掠体复验西九路缘和地上建筑。Chrome 独立构图抽查入口、转角、坡底、坡中、坡顶、地上两个视距，修正 F 字牌比例、雨篷遮挡和坡顶落脚平台。实际存档、自动导览和全街光照由整线验收覆盖，未作用户美术验收。
