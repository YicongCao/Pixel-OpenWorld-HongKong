# 西九公共步道 · 柯士甸 F 至艺术广场

2026-12-27 香港时间核对。[下一批计划 02](../../../docs/06-production/city-next.md)，从 `572fd90` 开始。按 WF-BLOCK 2.1 第 0–2 步、WF-SCENE 2.2 的分层与返程检查、WF-BUILDING 1.4 和 WF-PROPS 1.1 的可见面取证执行。交付[选线脚本](../../../scripts/build_west_walk.py)、[坐标与校核结果](../../../data/blocks/tst-canton-demo/west-walk.json)和本索引。运行时压缩、营业调度、模型与游戏内验收另记。

**建议采用闸外通道，经西九龙站和圆方接既有艺术广场天桥。** [政府 2025-06-25 答复第（二）部分](https://www.info.gov.hk/gia/general/202506/25/P2025062500466p.htm)指当时海滨与柯士甸道西仍有工程，建议从戏曲中心经柯士甸站、高铁香港西九龙站、圆方、艺术广场天桥步行至 M+，估计 15–20 分钟。工程状态有日期限制。[运输署的抵离站指引](https://www.td.gov.hk/tc/transport_in_hong_kong/land_based_cross_boundary_transport/access_to_hong_kong_west_kowloon_station/)列地下通道、天桥及反向步行往柯士甸站。[M+ 参观指南](https://www.mplus.org.hk/tc/plan-your-visit/)单独列出高铁 M 口经圆方前往西九，以及从圆方金区 2 楼往艺术广场天桥。不同起点的步行时间不可相加或直接换算为游戏时长。

## 候选比较

| 方案 | 可核实到的范围 | 取舍 |
| --- | --- | --- |
| 地面及户外绕行 | F 地下通道经楼梯回广东道、佐敦道、汇民道、连翔道，绕过高铁站再经柯士甸道西、艺术公园至 M+ 前地。三维行人网双向 100 段共 1934.34 米，含 4 段楼梯。 | 可用作独立的户外绕行候选。需另建多处过街、等候岛和长段街面。 |
| 闸外及有盖通道 | F 的 S 层乘升降机到大堂，沿 C 出口进高铁 A 口，穿 B1 非付费区到西侧升降机，上 L1 经 M 出口天桥到圆方 1 楼，乘升降机到 2 楼金区，接艺术广场天桥北端。 | 采用。现有路网正好止于两端。可循原路返回，三次换层均可避开单向扶梯。受站厅、商场及设备开放条件约束。 |

**不采用沿海直连。** 实测 F 外的隧道至戏曲中心北侧，再沿柯士甸道西至 290008952 西端，排除轮椅障碍标记后 19 段、343.11 米。该端点只有一条边，与 290031965 和 290008944 的公共端点相距 238.30 米，属平面间距。限制所有顶点的参考 X 大于 −275，以排除北绕时，归档双向行人网中 F 至 M+ 无路径。12 月 OSM 的 1501795357、1427306713、667674030 标为行人道路兼紧急车辆通道，机动车仅按紧急条件通行。它们与站外绿化空间不足以确认这段高差和完整公众动线。此结论只限选区和证据，不能据此宣布道路仍在封闭。

## 沿途节点与实景

表中 X、Z 统一用 [harbour-links](../../../data/blocks/tst-canton-demo/harbour-links.json) 的地理参考轴、0.45 缩放和位置校正，尚未按室内场景压缩。OSM 点没有实测高程。S、B1、L1、1、2 是各建筑的楼层名，不能混作港高基准或游戏 Y。

| 节点 | OSM node | X, Z | 路向及依据 |
| --- | --- | --- | --- |
| 柯士甸 F | 3230273821 | −219.08, 22.21 | 广东道西侧抵达的行人隧道 S 层，保留[游戏既有 F](austin.md)的 −213.68, 12.82, Y −4.1。两套校正只取一个落脚点。 |
| F 升降机 | 9401697228 | −220.70, 23.03 | S 与闸外大堂换层。大堂沿店面转向 C，经过转折 −222.09, 42.10 及 −260.97, 59.16。 |
| 柯士甸 C | 5917702058 | −293.16, 71.01 | 经地下行人通道 626839565 的一段前往高铁站。这里与九龙站 C1 分属不同地点。 |
| 高铁 A | 5276887509 | −289.40, 88.47 | 进 B1 黄色非付费大堂，沿中庭边缘绕行至西面。此段按站图识别，未采得实测走线。 |
| 高铁西升降机 | 14077001997 | −263.10, 170.36 | 楼层标记 L1、G、B1、B3M。本次只使用 B1 至 L1，G 层 D 口另计。 |
| 高铁 M | 5889966299 | −258.09, 175.96 | L1 经 621378924 有盖桥，折点 −256.75, 193.16。 |
| 圆方 1 楼入口 | 5870086796 | −259.63, 210.60 | 1147813948 公共通道向西，经 −313.49, 266.76 折向商场内升降机。 |
| 圆方升降机 | 13020895685 | −313.34, 307.78 | OSM 公众升降机，楼层列 1、2、2M、3、PR。本次只在此处 1 楼换 2 楼。 |
| 艺术广场天桥北门 | 9810960241 | −260.36, 366.15 | 2 楼金区，出门接既有桥面。3DPN 桥端 −259.84, 366.11，H 20.90 米，两套门位的平距 1.16 米。 |

- **戏曲中心两侧**。[广东道正门实景](north-extension.md)对应 OSM 建筑 545997140 及场地 857588228。建筑外轮廓 X −190.25 至 −154.96、Z 26.53 至 69.71。沿广东道一侧见银色横纹、退入玻璃和开放门庭，北边柯士甸道西可见斜道、花槽和有盖段。楼本身在广东道西侧，H2 的戏曲中心站在东侧，不能由站名增加过街边。[西九无障碍实景第 2–5 页](https://webmedia.westkowloon.hk/documents/BFA-route-MTR-Austin-Station-TC-tagged.pdf#page=2)列 E 口通戏曲中心 B2，E 的升降机暂停时可取 F 经行人隧道、楼梯旁斜道和有盖步道。F 的图中可见绿色编号、金属梯门、红棕色横砖、蓝白砖带及红色西九指示。游戏沿用已建的 F 侧。不能据此推断 E 已停用。
- **柯士甸站**。[位置图](../../../data/hong-kong/mtr/mtr-layouts-aus.pdf)和[街道图](../../../data/hong-kong/mtr/mtr-maps-aus.pdf)均修订于 2026-09。F 与 C 间沿黄色闸外区行走，勿进入蓝色付费范围。[港铁设施表](https://www.mtr.com.hk/ch/customer/services/free_search.php?station=111)列闸外 B、D、F 升降机。E 口投影 −205.14, 36.38，E 支线 290008955 H −2.84 米，与 F 侧 240015304 H 0.54 米并不连通。F 侧斜道 240014359、上层站外路 240015178 亦不得因平面重叠接入 E。B3、D3 在[站口切片](../../../data/hong-kong/street-life/rail-entrance-candidates.geojson)的 5890284961 和 6283089243 标 `access=private`。
- **西九龙站**。[港铁站图 2026-09 第 1、3 页](https://www.mtr.com.hk/archive/ch/services/layouts/wek.pdf)显示 L1 东边的 N 与西边的 M 各自连接不同的桥，中间没有水平通路。不能从 D4 接 N 后平穿至 M，也不能用高铁屋顶观景走廊替代。B1 经店铺旁的非付费路线绕过中庭，避开检票、离港设施和车道。[圆方抵达说明](https://www.elementshk.com/tch/elements/tourists/transportation)亦指定 M 出口。OSM 建筑 623740603 是站体外廓，不能当作大厅内墙。
- **圆方与艺术广场**。[西九无障碍指引第 4–7 页](https://webmedia.westkowloon.hk/documents/BFA-route-MTR-Kowloon-Station-EN-tagged-20250219.pdf#page=4)展示 2 楼火区、土区、金区转角，浅色石地、反光立柱、暗底双语吊牌、玻璃栏杆和扶梯中庭。金区玻璃门外是两侧花槽、白色支柱的有盖桥。图从九龙站一侧进入，图中的起始升降机与本次选取的圆方内部设施需区分。门店随时间变化，照片不确认当前租户。圆方 1415166820 的建筑面、两层商场走廊和桥下柯士甸道西不能自动相连。

## 圆方楼层与转角

从[圆方官方网站](https://www.elementshk.com/tch/elements/shopInfo/floor)核对[一楼 2026-09-23 图](https://www.elementshk.com/v3/assets/blt2e2a6920a8eb4819/blt3954d2f62b7eb282/6ab358039a82673308c4756b/20260923_1F_Floor_Plan.jpeg)和[二楼 2026-09-29 图](https://www.elementshk.com/v3/assets/blt2e2a6920a8eb4819/blt861bdefb3d261448/6abb590623d193ace55b5341/20260929_L2_Floor_plan.jpg)，日期取自文件名。图上明示 L1 高铁天桥、通往南停车场和演薈广场的客梯、L2 西九天桥。OSM 客梯 13020895685 与图中南停车场方向客梯的位置相符，未取得设施编号对照。由这部梯上 L2 时已近 FENDI 支廊，省去从九龙站方向过来的火区至土区长廊。

| 取景段 | 2026-12-27 官网铺号及方向 |
| --- | --- |
| [L1 火区](https://www.elementshk.com/eng/elements/about/5zone_fire) | 由高铁天桥进场，右侧 HSBC Premier Centre 1104–05、1107，AIGLE 1103，Samsonite 1102B，TUDOR 1100。对侧 Lady M New York 1007B。 |
| L1 经[土区](https://www.elementshk.com/eng/elements/about/5zone_earth)至[金区](https://www.elementshk.com/eng/elements/about/5zone_metal) | 土区 LONGCHAMP 1075，金区 ROLEX 1017–18。南停车场方向升降机靠近金区一侧。 |
| [L2 金区](https://www.elementshk.com/eng/elements/about/5zone_metal) | 出梯近 FENDI 2016–17。往西九天桥方向左侧 [Piaget](https://www.elementshk.com/tch/elements/shopInfo/piaget) 2020、[CHAUMET](https://www.elementshk.com/tch/elements/shopInfo/chaumet) 2022–23、VALENTINO 2025–27、DOLCE & GABBANA 2028–29，另一边近出口为渣打銀行圓方優先理財中心 2030–31、2037。 |

转角陈列和铺距可作舞台压缩，门店目录不提供立面实测尺寸。[天际 100](https://www.sky100.com.hk/en/)官网仍列优化工程，保留导向参考，不推断已恢复营业。站内 B1 商店与 M 口连桥实景见[西九龙站记录](west-kowloon-hall.md)。各商标与图像权利属原权利人。

## 开放时段与回程

- [柯士甸站开放时间](https://www.mtr.com.hk/ch/customer/services/service_hours_search.php?query_type=search&station=111)为 05:48 至翌日 00:58。站外路径 240015178 的 3DPN 时段 290000474 列每日 05:45 至翌日 01:00，与站方有分钟差异，也没有覆盖整段 F 至 C。
- [高铁旅客须知](https://www.highspeed.mtr.com.hk/tc/guide/train-note.html)列香港西九龙站服务时间为每日 06:00 至 24:00。[公众休憩空间图](https://www.highspeed.mtr.com.hk/res/pdf/WEK-open-space-location-map.pdf)在 D 旁标明往九龙站和圆方升降机为 06:00 至 00:00。07:00 至 22:00 的天空走廊升降机与行程无关。
- 圆方 1147813948 在 OSM 有全天公共通道标记，只覆盖该段。商场内全部通道、客梯和高铁 M 口未获得完整同步开放承诺。普通日间适合验证双向路线。跨午夜和暂停服务时不可承诺直通。自动导览若设开放时段，建议在出发前检查预计通过时间，保留已进入玩家的离开方向。商铺关门与步道封闭分别判断。
- [土木工程拓展署](https://www.cedd.gov.hk/tc/media-corner/awards-and-recognition/index-id-44.html)确认艺术广场天桥 2021-12-21 开放，全日有盖无障碍，长约 94 米、净宽约 7 米。路政署 KF174 面覆盖 OSM 1021391882 中线 73.77 米，说明这条 74.01 米的折线只标了部分设施。它与地政总署桥面不叠加计长。
- [现有桥面与平台](kowloon-drive.md)取双向 15 段共 429.59 米。290048221 由 H 20.90 米出发，290029359 楼梯至 4.66 米，另有短楼梯标记 290029367。290029353 升至 12.54 米，经平台后由 290008887 楼梯降至 6.19 米，最后在 290008886 与 290009890 的公共端点接 M+ 前地，H 5.75 米。
- 仅取 `WheelchairBarrier=2` 的另一路径共 25 段、732.94 米，含 290029383 升降机。3DPN 表 290001105 列星期一 13:00–14:00 暂停。邻梯 290029400 的 290001106 列星期一 14:00–15:00 暂停，且门外 290029384 有轮椅障碍标记。西九实景指引展示过桥后右侧乘梯往 UG 再沿斜道前进，该方向与本次游戏复用的楼梯线各自保留。不能由设备存在推定游戏路线全程无障碍。

## 资料和复验

[地政总署三维行人网络](https://portal.csdi.gov.hk/geoportal/?datasetId=landsd_rcd_1637222018065_52265)元数据版本 2026-09-16，[项目归档](../../../data/hong-kong/README.md)选区 2026-11-01。只选 Enabled=1、Direction=0、单折线，原始 EPSG:2326 东北坐标与 EPSG:5738 HKPD 三元组完全相同才接边。逐点三维距离加权，分别对四个候选正反求最短路，核对长度、端点、楼梯、通行限制。F、E 候选与三维行人网的对应入口平距各为 4.76 米及 5.32 米，未将偏差自动补线。空时段字段不能推断开放时间。

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。[道路](../../../data/hong-kong/osm/roads.geojson)和[站口](../../../data/hong-kong/street-life/rail-entrance-candidates.geojson)为 2026-10-22 快照。另以 [Geofabrik 香港 PBF](https://download.geofabrik.de/asia/china/hong-kong.html) 2026-12-25T21:21:35Z 复核 18 条通道及 63 个节点。脚本按原线索引取点，复核共享节点、双向步行、升降机标记与商场楼层。层号需看 `level:ref` 及站图，不能把道路切片的 `layer=0` 当作地面。高铁站 B1 穿行段只留开放空间及两端依据，未用直线填空或拼凑全程里程。

`osm` 存经纬度与站口平面坐标，`pedestrian` 存校核路线、入口原始高程和时段，`design` 存投影及推荐顺序。按需使用 `design.runsXZ` 的各层折线和 `routesXZ.artistStairs` 既有桥段。`context` 的外轮廓用于方向判断，621378922 为站外上盖，1501670676 为柯士甸站建筑。首次复现仅需 Python 3.10+ 与 pyproj，并与[尖东提取](../../../scripts/build_mody_walk.py)共用坐标函数。

```sh
python3 scripts/build_west_walk.py --check
```

独立复核采用 2026-12-27 香港时间 15:39 的地政总署及[路政署行人天桥](https://portal.csdi.gov.hk/geoportal/?datasetId=hyd_rcd_1632360512481_74705)查询。范围内 2102 条行人线的 XYZ、位置、设施类别、通行属性与归档一致，另验 3 条时段、KF174 桥面及楼梯中点。保留查询而不随附临时响应。下列复核另需 Shapely。指定 `--pbf` 时需对应版本文件和 osmium。若服务更新，先确认差异再更换基线。

```sh
d=.local/westwalk
mkdir -p "$d"
p=https://portal.csdi.gov.hk/server/rest/services/common
a=$p/landsd_rcd_1637222018065_52265/FeatureServer
b=$p/hyd_rcd_1632360512481_74705/FeatureServer
q='geometryType=esriGeometryEnvelope&inSR=2326&outSR=2326&outFields=*'
curl -fsSL --max-time 22 "$a/0/query?geometry=834260,817840,835520,818680&$q&returnZ=true&f=json" -o "$d/live.ped" &
curl -fsSL --max-time 22 "$b/0/query?geometry=834430,818100,835150,818390&$q&f=json" -o "$d/bridge.json" &
for n in 1005 1006
do
  curl -fsSL --max-time 22 "$a/$n/query?where=AccessTimeID+IN+%28290000474%2C290001105%2C290001106%29&outFields=*&f=json" -o "$d/live.$n" &
done
wait
python3 scripts/build_west_walk.py --check --survey "$d"
python3 scripts/build_west_walk.py --check --pbf .local/island-rail/hk.pbf
```

本次查阅材料的 SHA-256。官方站图与照片只用于人工观察，未随项目分发。

```text
18d1953d00d87d316c9161b23215e33b310bbb657f1b6fc0f86de5872daf17d9  hk.pbf
85e1cf8fc271dd669ab0f578bc7ea2f61dace911b23517a2ec102a80204b66be  live.ped
92b3ddf280c0ef7697ec57ba39e8dd64b0d57bd2fec2fdd07d945a382e0fc851  live.1005
3b2b2c9c6cddca2ddf016054e6fa01b721feba06716fcec422ae9e4e9b8a55ea  live.1006
46febbe79bc54ac2baedc3afb102f6985d40b535b495c62a79e2d931dd0dc4f6  bridge.json
852286d0f63a1d7d317bbe94f7a1907b45bb996f1517b9aaae9ef13be3c913b2  BFA-route-MTR-Austin-Station-TC-tagged.pdf
177afc0b3034ba2d96e1fc4511bae4bb5639d807ef967286694e14da06224712  wek.pdf
4bc0c5916daec1f29833dfb6fdfcbe47e7e1b67a8a2c06804a5b145279ac47c3  WEK-open-space-location-map.pdf
d4ff4e0e0c33a825d7d14ce5ae422b6e3fdf1cb5e97332606bdcca91ca30a36c  BFA-route-MTR-Kowloon-Station-EN-tagged-20250219.pdf
ac983403c615bd0b50a18af46248bf3b6b9610bc2b02bd57848eb8c2912cdeef  20260923_1F_Floor_Plan.jpeg
c18162968d0215b01db46bc96990c0e9c7fc4b6f0d9f8d1df2d3ea2e30661b0f  20260929_L2_Floor_plan.jpg
```
