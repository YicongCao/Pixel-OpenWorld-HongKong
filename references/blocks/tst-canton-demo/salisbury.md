# 梳士巴利道北侧 · 1881 至中间道

2026-12-27 香港时间核对。WF-BUILDING 1.4 与 WF-PROPS 1.1 程序建模分支。[可编辑几何](../../../web/src/salisbury.ts)复用 [facade.ts](../../../web/src/facade.ts) 的石材、渐变和橱窗玻璃，以及项目砖地与路面材质。室内窗帘和百叶采用固定种子的像素窗格，柱列、檐口、拱券、灯笼、玻璃、展示柜与塔冠另建几何。没有 DCC 文件导入。建筑高度、楼层压缩、柱距、品牌字形与安装位置为游戏设计，资料图未作贴图。商标及影像权利归各权利人。

[建筑图层](../../../data/hong-kong/osm/buildings.geojson)与 [道路图层](../../../data/hong-kong/osm/roads.geojson)沿用 Geofabrik 2026-10-22 快照，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。数字为图层内的 `osm_id`。由西向东的次序作为布局依据。X 向南、−Z 向东，场景在 Y=0.22 的人行基准上组装。范围是游戏局部坐标的实例包围盒。

| Z（西至东） | 建筑及证据 | 采用与省略 |
| --- | --- | --- |
| −7.48 至 −29.08 | 1881 的报时塔 184736525，[古迹办前水警总部资料](https://www.amo.gov.hk/en/historic-buildings/monuments/kowloon/monuments_51/index.html)、[1881 现场历史说明](https://www.1881heritage.com/about.php) | X=207.61 起接[广东道南段](south-extension.md)喷泉庭院。圆塔、格窗和球杆立于拱廊后。时间球作为历史陈列，1907 年原报时功能迁往讯号山。 |
| −33.11 至 −72.89 | 港青酒店 152073872，[香港基督教青年会酒店地址](https://www.ymcahk.org.hk/thesalisbury/en/contact_us/index.html)、[会方照片第 54 页](https://www.ymcahk.org.hk/main/filemanager/en/content_113/Ys202512.pdf#page=54) | 梳士巴利道 41 号，采用浅灰褐色砌面、中央弧形玻璃窗，两翼基座与双层檐。YMCA 与 THE SALISBURY 为独立文字面。 |
| −77.96 至 −136.04 | [半岛酒店官网资料包第 2 页及设施说明](https://www.peninsula.com/-/media/01-hong-kong-property/storybureauphkmice2023-28-apr-15052023.pdf#page=2)、[官方正面照片](https://www.peninsula.com/-/media/news-room/about-us/2021-update/company-profile-sc/story_bureau_phk_company_profile_sc_02hr_q321.pdf#page=1)、[酒店商场](https://www.peninsula.com/en/home/hong%20kong/luxury%20shopping%20mall%20kowloon) | 左右旧翼、中央退庭、石柱檐线、蓝白间色雨篷、喷泉、门廊与后方高层、双停机坪。招牌 THE PENINSULA，未认定任一未核实的现租铺位。OSM 摘录未匹配到具名楼号，按两侧道路及官网位置落点。 |
| −137.18 至 −157.82 | 弥敦道 99517944、102821031、443163012；梳士巴利道 111783432、441121937 | 保留 Z=−158 至 −137 的贯通开口，仅铺 X=185.2 至 220.2 的视觉路面及两侧缘石。路口行走和信号归运行时，未连接隧道。 |
| −159.81 至 −205.12 | 香港喜来登酒店 124697432，[业主地址资料](https://www.taicheung.com/en/hotel)、[万豪酒店外观相册](https://www.marriott.com/en-us/hotels/hkgsi-sheraton-hong-kong-hotel-and-towers/photos/) | 弥敦道 20 号。采用两面水平窗带及街角商场，铜色肋条、柜台内容与 SHERATON 字样位置为缩尺编排。 |
| −206.55 至 −263.45 | 中间道 102821094、152073843，国际电信大厦 20153578，酒店 1430321985，[IHG 地址](https://www.ihg.com/kimptonhotels/hotels/gb/en/hong-kong/hkgkh/hoteldetail/directions) | 分层表现后方办公楼、窄巷和较新的高层楼体。实际地址在中间道，未在梳士巴利道虚设酒店入口、地下站口或商店牌。 |
| −266.28 至 −313.28 | 讯号山讯号塔 642477553，[古迹办建筑说明](https://www.amo.gov.hk/en/heritage-trails/maritime-silk-road-trail/theme-2/signal-tower-at-blackhead-point/index.html) | 红砖和花岗岩对比作为远景。山体前移并压缩，未开放登山路线。 |

[政府场地库的梳士巴利花园资料](https://fpf.ccidahk.gov.hk/en/location/detail.php?id=1293)显示花园在艺术馆、太空馆及酒店之间，属[海滨一侧](waterfront.md)。北侧未另设同名景点，本段未完整复原花园界线。

## 复验

单独构建后逐个合批实例计算世界包围盒，确认不进入 X≥220.5 的人行道、现有 1881 喷泉庭院，弥敦道开口内仅有路面和缘石。Chrome 检查了八个独立角度，重点看酒店入口、弥敦道侧向与商场裙楼。沿街远景保留优先，酒店房间和商场内部未开放。全线移动、巴士站和地下换层另在街区集成时复验。
