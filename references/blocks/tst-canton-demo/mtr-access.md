# 广东道联络站 · 港铁站口与闸外通道

核对日 2026-12-27，起始提交 `be3c632`。按 WF-BLOCK 2.1 的街侧、分层与接驳核查步骤，编成[繁体静态资料](../../../web/src/railAtlas.ts)。仅登记线站、图示出口和连接关系，未创建可进入的车站、乘车、寻路或实时服务。未制作资产，跳过建模、角色和灯光流程。

## 核对结果

| 车站 | 路线与月台 | 登记出口 | 邻近街区 |
| --- | --- | --- | --- |
| TST 尖沙咀 | 荃灣綫，1 往荃灣，2 往中環 | A1、A2、B1、B2、C1、C2、D1、D2、D3、E、H、R | A1 位于弥敦道西侧、海防道北侧，邻近九龙公园。沿海防道向西到广东道及海港城。[海港城指引](https://www.harbourcity.com.hk/tc/explore-hc/about/access/)与[既有街角实景档案](../../../docs/08-blocks/tst-nathan-haiphong/sources.md)一致。 |
| ETS 尖東 | 屯馬綫，1 往屯門，2 往烏溪沙 | J、K、L1、L3、L4、L5、L6、N1、N2、N3、N4、N5、P1、P2、P3 | J 在梳士巴利道一侧，地图将 K11 MUSEA、星光大道及太空馆列作 J 方向。K 近中间道。L5 通北京道、九龙公园径一带，L6 通梳士巴利道及 1881。K11 购物艺术馆则在 D3 或 N3、N4 方向。 |
| JOR 佐敦 | 荃灣綫，1 往荃灣，2 往中環 | A、B1、B2、C1、C2、D、E | 往庙街市集取 A，往宝灵街及广东道戏曲中心取 C2，往四海大厦取 D，往恒丰中心取 E。B2 近南京街小巴站，[医院交通指引](https://www3.ha.org.hk/qeh/tch/visitors/transportation.htm)另有转乘说明。B、C 是站内分支标记。 |

[港铁单程票说明](https://www.mtr.com.hk/ch/customer/tickets/about_sj.html)明确尖沙咀和尖东各有闸机。换乘须在出发站出闸、步行至另一站再入闸。图中两片蓝色区域分别属于两站的已付费区。粉红和黄色表示各站闸外范围。中间道方向连接弥敦道以西和尖东，么地道方向经河内道、白兰轩道一带也可通尖东。[政府行人隧道说明及照片](https://fpf.ccidahk.gov.hk/tc/location/detail.php?id=1324)另有红、绿、黄三区划分，隧道装饰色与站图付费区图例含义不同。本站组未设想佐敦至尖沙咀有连续地下步道。佐敦和尖沙咀是荃湾线相邻两站。

## 无障碍设施

- [尖沙咀](https://www.mtr.com.hk/ch/customer/services/free_search.php?query_type=search&station=3)的 A1 设街面至大堂升降机。H 和 R 所列升降机由其他机构管理。
- [尖东](https://www.mtr.com.hk/ch/customer/services/free_search.php?query_type=search&station=80)的 J 设斜道。K、L4、N1、P1、P2、P3 列有闸外升降机，N4 的升降机由其他机构管理。
- [佐敦](https://www.mtr.com.hk/ch/customer/services/free_search.php?query_type=search&station=4)的 B1 设闸外升降机。A 或 C2 指向目标街区，不能据此推定对应梯口也有升降机。
- 三站均另列已付费区大堂至月台升降机。静态表的 `access` 空串表示本次指引未单列该出口的斜道或升降机，不能由空值断言全天开放、永久关闭或轮椅一定无法通过。工程及即时状况须另查[升降机工程](https://www.mtr.com.hk/ch/customer/services/lift_replacement.html)和[扶梯工程](https://www.mtr.com.hk/ch/customer/services/escalator_refurbishment.html)。不据机型清单推断整条街面无障碍路线已贯通。

## 版本与空间定位

本地 PDF 来自[地图索引](../../../data/hong-kong/mtr/index.json)，原校验值保存在[来源清单](../../../data/hong-kong/manifest.json)。本次另查港铁在线 PDF 的首面及页脚，未覆盖本地资料。尖沙咀和尖东两套站图实为联图，街道图北向在左。两个站名共享图面仍保留独立站号。下表按街道图、位置图排序。

| 车站 | 归档图与页脚版次 | 官网图与本次所见页脚版次 |
| --- | --- | --- |
| 尖沙咀 | [街道](../../../data/hong-kong/mtr/mtr-maps-tst.pdf)／[位置](../../../data/hong-kong/mtr/mtr-layouts-tst.pdf) 均为 10/2025 | [街道](https://www.mtr.com.hk/archive/ch/services/maps/tst.pdf)／[位置](https://www.mtr.com.hk/archive/ch/services/layouts/tst.pdf) 均为 08/2026 |
| 尖東 | [街道](../../../data/hong-kong/mtr/mtr-maps-ets.pdf)／[位置](../../../data/hong-kong/mtr/mtr-layouts-ets.pdf) 均为 10/2025 | [街道](https://www.mtr.com.hk/archive/ch/services/maps/ets.pdf)／[位置](https://www.mtr.com.hk/archive/ch/services/layouts/ets.pdf) 均为 08/2026 |
| 佐敦 | [街道](../../../data/hong-kong/mtr/mtr-maps-jor.pdf) 11/2024，[位置](../../../data/hong-kong/mtr/mtr-layouts-jor.pdf) 11/2025 | [街道](https://www.mtr.com.hk/archive/ch/services/maps/jor.pdf)／[位置](https://www.mtr.com.hk/archive/ch/services/layouts/jor.pdf) 均为 10/2026 |

[144 个站口候选节点](../../../data/hong-kong/street-life/rail-entrance-candidates.geojson)来自 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)／Geofabrik，2026-10-22，ODbL。下列编号均带 `osm:node:` 前缀。坐标按 CRS84 经度、纬度记录，仅作下一批地理复核的抓取点。

| 目标 | 候选编号 | 坐标或冲突 |
| --- | --- | --- |
| TST A1 | 1952510747 | 114.1719412，22.2983158。与街侧吻合，未量测地面各楼梯与升降机的占地。 |
| ETS J | 10740506419、4402756982、515688776、8974745438、11264962675 | 快照分别写作 J1–J5。港铁两图均只标 J。J1 候选 114.1736970，22.2951854 靠近站图所标一侧，保留候选身份，不把五个点自动接到同一楼层。 |
| ETS K、L4、L5 | 10125880851、8974729471、1268358716 | L4 候选带地下层标签，L5 候选有轮椅标签。港铁街面升降机采用 K、L4 等设施查询结果，不把 L5 的标签换算成升降机。 |
| JOR A、C2 | 4276009216、3924716010 | A 在 114.1713153，22.3054144。C2 在 114.1712090，22.3042792。 |
| JOR B1 | 4276009223、4276009224 | 同号两点的轮椅标签分别为 no、designated。后者位于 114.1719440，22.3055446。用港铁图核对升降机，保留两点，未指定单一点为楼梯几何。 |
| JOR B2、C1、D、E | 3924716007、4276009233、3924716011、3924716008 | 与街道图位置对照。登记号仅在本车站内唯一。 |

静态表共 3 站、34 个出口号，以车站和出口号组成键。出口名称为邻近地点或方向摘要，未复刻现场指示牌。尖东 L、N、P 部分编号位于公共行人隧道，在表内按港铁街道图「尖東站及行人隧道出口」一栏归组。站点、地面入口、闸区和乘车月台仍分层，不能按平面投影自动连边。本次只记录资料与链接，港铁原图未作为游戏纹理或本批新增附件。
