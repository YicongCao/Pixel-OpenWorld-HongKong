# 太子至深水埗的室外步行资料

2026-12-29 核对，承接[太子站 B2 外](prince-walk.md)。[派生数据](../../../data/blocks/tst-canton-demo/ssp.json)与[游戏编排](../../../docs/08-blocks/tst-canton-demo/ssp.md)分开。

## 路网与站口

[地政总署三维行人网络](https://portal.csdi.gov.hk/csdi-webpage/dataset/landsd_rcd_1637222018065_52265)沿用 2026-09-16 的全港 GeoJSON 和[平台条款](https://portal.csdi.gov.hk/csdi-webpage/doc/TNC)，站口和道路取自 [Geofabrik 香港](https://download.geofabrik.de/asia/china/hong-kong.html) 2026-12-25T21:21:35Z 快照，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL 1.0。两份输入和投影文件的 SHA-256 存在派生数据的 `sources` 中。使用 Python、pyproj 和 osmium，在根目录执行 `python3 scripts/build_ssp.py --check`。默认档案路径为 `.local/bbi/3dpn.zip` 和 `.local/island-rail/hk.pbf`，也可传 `--archive` 和 `--pbf`。[脚本](../../../scripts/build_ssp.py)省略检查参数时只重写该派生文件。逐字节复算通过，SHA-256 为 `e6e40e7aaa0da7de074bf450ca7a140c6fd0be4cb5eaa168d01c3208d599cefc`。

从 465,892 条路径中提取起点位于东经 114.152–114.172、北纬 22.321–22.337 开区间的 14,192 条启用单线。按[字典](../../../data/hong-kong/reference/3DPN_DataDictionary_v2.2.pdf#page=22)保留室外双向段，排除升降机及时段编号。经纬高完全重合的端点才连边。按三维投影距离独立求正反最短路，均经 A2 门前，反向序列逐条相反。143 段共 169 点、1,240.3543 米，高程 4.3207–5.4351 米。未检验无障碍通行。

| 锚点 | 行人网顶点和路段起点 | OSM 站口 | 统一投影 X、Z | 平面偏差 |
| --- | --- | --- | --- | --- |
| 太子 B2 | 0 / 240002070 | 3607107712 | −1226.21，−207.92 | 2.95 |
| 深水埗 A2 | 149 / 220013256 | 3606657776 | −1576.69，44.50 | 1.03 |
| 深水埗 C2 | 168 / 220013168 | 3606657766 | −1616.32，79.42 | 0.71 |

`lonLatH` 用 CRS84 经纬度和 HKPD 米，`enh` 用 EPSG:2326 东北米与 EPSG:5738 高程。[统一投影](../../../scripts/build_mody_walk.py)的 `xz` 为压缩后的游戏平面，表中偏差也按此平面计。游戏局部为保留站前通道另有调整。

太子道西 v6–12，彌敦道 v18–25 三段，運動場道 v39–41，界限街和長沙灣道 v63–69 两段，白楊街 v81–82，楓樹街 v92–93，黃竹街 v99–100，石硤尾街 v110–111，南昌街 v128–129 和 v131–132。相邻同类过街段按一段处理。南昌街两段之间保留原人行道，彌敦道和界限街保留安全岛。

## 影像与使用范围

[港铁深水埗站地图](https://www.mtr.com.hk/archive/en/services/maps/ssp.pdf)用于核对出口和街道，[香港旅游发展局鸭寮街资料](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-apliu-street.html)用于核对街市题材。以下只查阅 Commons 历史影像，未将照片作为贴图、招牌或当前店铺证据。

- [桂林街 C2 出口](https://commons.wikimedia.org/wiki/File:HK_SSP_深水埗站_Sham_Shui_Po_District_MTR_Station_C2_exit_Apliu_Street_Dec_2016_Lnv2_Kweilin_Street.jpg)，2016-12-30，LEIshezichra，CC BY-SA 4.0。观察金属立柱、绿色翼墙、站名和红色圆标的位置。500 px 缩略图 SHA-256 为 `7e380cf533fd2553d184a06899625bcce0cbb02f6ceac0eeb3bf6c1671e3c313`。
- [鸭寮街二手充电器](https://commons.wikimedia.org/wiki/File:HK_SSP_深水埗_Sham_Shui_Po_桂林街_Kweilin_Street_鴨寮街_Apliu_Street_Nov-2013_Second_hand_market_power_chargers_01.JPG)，2013-11-25，Eulongtampoona，CC BY-SA 3.0。观察黑色电源块和扎线成束的摆法。500 px 缩略图 SHA-256 为 `7bbbf312126170cd9b38ef832bf597b286bead3ce01c57a216d0517eceb5f595`。
- [深水埗旧货摊](https://commons.wikimedia.org/wiki/File:Flea_market.._Sham_Shui_Po_Hong_Kong_%2815888325029%29.jpg)，2014-11-22，Bernard Spragg. NZ，CC0。观察工具和杂物的叠放密度。500 px 缩略图 SHA-256 为 `43fe0664fdabbd8029e4b6682f54afc107da76f6d45bf212d6b0127807d73d90`。
