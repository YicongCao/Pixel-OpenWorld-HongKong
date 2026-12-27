# 北岸 03 · 遮打道街面、广场与花园

2026-12-27 核对。基线 `314331e`，按 WF-BLOCK 2.1、WF-BUILDING 1.4、WF-PROPS 1.1、WF-ITERATE 1.1，核实街侧后制作临街外观，未开放商场、法院、花园内部与跨街连廊。通行时段和海富中心替代线见[北岸实景](north-access.md)，原始数据版本、哈希和许可见[投影复算](north-walk.md)。

## 地图到街景

以 [north-walk.json](../../../data/blocks/tst-canton-demo/north-walk.json) 的 harcourt 为步线。沿用同版 Geofabrik 2026-12-25 香港 PBF，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。将下列 way 与 node 按[统一舞台投影](../../../scripts/build_mody_walk.py)换算，减去 [chaterAxis](../../../web/src/chaterLayout.ts) 原点 X 770、Z 599，再绕 Y 反转 1.1703 弧度，u 向东行、v 向南。楼体压缩纵深并退出过街和桥梯。下表取街侧和相对位置，数值为游戏米。

| 路段 | OSM 对照与取舍 |
| --- | --- |
| u 0–41 | 南侧歷山大廈 42293759、雪厂街、太子大廈 107324768 / 42293788，北侧文華東方 42293822，按 242113674 / 42293819 表达有盖连接。保留天桥下路面，酒店立面分件避开步行支路。 |
| u 41–92 | 南侧皇后像广场、終審法院 42293414，北侧水池 107324771、和平紀念碑 737551130。法院保留透空拱廊、列柱、山花和带肋穹顶。 |
| u 101–156 | 越昃臣道后，南侧遮打花園 148784038、水池 101959264，北侧香港會所 1223091711、建行 242113651、友邦 107324767。用長江集團中心二期 1272960455 和大會堂高低座 25608273 / 101959153 的体块作红棉路桥北远景。 |
| 车道 | 995099083、737551128、737551127 西段单向三至四线，32555973、995099210 东段三线，路尾接美利道 25608506。游戏在 v 4–11.8 压缩为两道，车面 Y 0.17，u 156.08 起横接美利道，车为远离路口的静态布景。 |

[运输署](https://www.td.gov.hk/en/transport_in_hong_kong/pedestrians/pedestrianisation/central_/index.html)与[电影服务统筹科](https://fpf.ccidahk.gov.hk/tc/location/detail.php?id=101)列明毕打街至昃臣道段及相关雪厂街在星期日和公众假期 07:00 至午夜的行人专用安排。游戏只计算星期日，届时撤去昃臣道以西车辆，保留东段。无公众假期日历、临时交通管制或实时导航承诺。

[司法机构](https://www.hkcfa.hk/tc/visiting/cfa_building/index.html)将 1912 年落成的前最高法院、1985–2011 年立法局及立法会时期与 2015 年起的终审法院区分开，现状取后者。[古迹办](https://www.amo.gov.hk/sc/historic-buildings/monuments/hong-kong-island/monuments_102/index.html)确认 1923 年和平纪念碑。[中西区议会 2026-07-09 文件 30](https://www.districtcouncils.gov.hk/central/doc/2024_2027/sc/dc_meetings_doc/31669/20260709_DC_Paper_30_2026_Powerpoint.pdf#page=24)用于核北广场水池和折板亭。规划中的重整及新行人隧道未作已建处理。

## 店面与历史边界

- [PRADA](https://www.prada.com/hk/en/store-locator/hong-kong-sar-china/prada_hong_kong_alexandra_house/s261.html) 在遮打道 18 号，参照节点 4870467742。街对面按[文华东方](https://www.mandarinoriental.com/en/hong-kong/victoria-harbour)及街景做扇形标记、遮阳板和深色横窗。
- [置地改造资料](https://webfile.hkland.com/assets/press-release/2024/en/hll_20240626a.pdf#page=12)与品牌资料分核。太子大厦 10 号 [Van Cleef & Arpels](https://www.vancleefarpels.com/tw/en/the-maison/newsroom/Reopening-of-Hong-Kong-s-Flagship-at-Landmark-Prince-s.html) G16–17，节点 4870249929，保留浅金格栅。[Cartier](https://stores.cartier.com/en_eu/hong-kong-sar-china/hong-kong-island/10-chater-road) 官列一楼 137–138，节点 4870386313 只取平面次序，字牌上移。旧照仅取招牌色调。
- [CHANEL](https://www.chanel.com/hk-en/storelocator/store/chanel-landmark-princes-building-7/) 标明太子原店改装、暂往 IFC，故 4870249930 一侧保留白色围板。文字及图案是几何或画布近似，商标权属各持有人，未把第三方标志或原图作为代码许可资产。

## 图像对照

以下为 Wikimedia Commons 文件页及核对用原图 SHA-256 前 16 位。作者、日期与许可见各页。只取外观，不打包原件。

- [2025-09 历山大厦格窗与退入店面](https://commons.wikimedia.org/wiki/File:HK_Central_Chater_Road_Alexander_House_September_2025_N13P_06.jpg) `9f7ab6732aae54ff`
- [2025-09 太子大厦台基与历山转角](https://commons.wikimedia.org/wiki/File:HK_Central_Chater_Road_Price%27s_Building_n_Alexander_House_September_2025_N13P_03.jpg) `6ed02503d798e6d0`
- [2012-12 Cartier 历史店招夜色](https://commons.wikimedia.org/wiki/File:HK_Central_evening_Chater_Road_Prince%27s_Building_shop_Cartier_Dec-2012.JPG) `aa3380dae1c2e4be`
- [2025-12 梵克雅宝金属板和白墙](https://commons.wikimedia.org/wiki/File:HK_%E4%B8%AD%E7%92%B0_Central_%E9%81%AE%E6%89%93%E9%81%93_Chater_Road_Princess_House_December_2025_N13P_07.jpg) `a522ebb426fded14`
- [2021-10 跨街玻璃连廊](https://commons.wikimedia.org/wiki/File:HK_%E4%B8%AD%E7%92%B0_Central_%E9%81%AE%E6%89%93%E9%81%93_Chater_Road_Prince%27s_Building_n_footbridge_October_2021_SS2_01.jpg) `b6771368d20fa4bf`
- [2025-12 文华东方扇标](https://commons.wikimedia.org/wiki/File:HK_%E4%B8%AD%E7%92%B0_Central_%E9%81%AE%E6%89%93%E9%81%93_Chater_Road_Xmas_decor_n_trees_December_2025_N13P_14.jpg) `ccd887f47326e939`
- [2024-06 皇后像广场与法院](https://commons.wikimedia.org/wiki/File:Statue_Square_2024_06_part1.jpg) `6c052128876eb446`
- [2020-03 喷泉与拱廊](https://commons.wikimedia.org/wiki/File:HK_%E4%B8%AD%E7%92%B0_Central_%E7%9A%87%E5%90%8E%E5%83%8F%E5%BB%A3%E5%A0%B4_Statue_Square_%E5%99%B4%E6%B0%B4%E6%B1%A0_fountain_pool_blue_March_2020_SS2_04.jpg) `ce1682a27b11e014`
- [2025-12 终审法院柱列与穹顶](https://commons.wikimedia.org/wiki/File:HK_%E4%B8%AD%E7%92%B0_Central_%E9%81%AE%E6%89%93%E9%81%93_Chater_Road_%E5%92%8C%E5%B9%B3%E7%B4%80%E5%BF%B5%E7%A2%91_The_Cenotaph_nearby_buildings_The_Court_of_Final_Appeal_Building_December_2025_N13P_01.jpg) `a111729e5e1d6d61`
- [夜间法院与广场鸟瞰](https://commons.wikimedia.org/wiki/File:Court_of_Final_Appeal_at_night.jpg) `de479cb9cbddd031`
- [2025-12 香港会所与纪念碑](https://commons.wikimedia.org/wiki/File:HK_%E4%B8%AD%E7%92%B0_Central_%E9%81%AE%E6%89%93%E9%81%93_Chater_Road_%E5%92%8C%E5%B9%B3%E7%B4%80%E5%BF%B5%E7%A2%91_The_Cenotaph_nearby_Hong_Kong_Club_Building_December_2025_N13P_02.jpg) `f2e91bd20326ed15`
- [2025-12 和平纪念碑与大会堂](https://commons.wikimedia.org/wiki/File:HK_%E4%B8%AD%E7%92%B0_Central_%E9%81%AE%E6%89%93%E9%81%93_Chater_Road_%E5%92%8C%E5%B9%B3%E7%B4%80%E5%BF%B5%E7%A2%91_The_Cenotaph_nearby_City_Hall_December_2025_N13P_01.jpg) `b5ac610ed1a72c16`
- [遮打花园铜字](https://commons.wikimedia.org/wiki/File:Chater_Garden_-_Name_on_wall.jpg) `5a9f560a5d1ffb67`
- [树池花台](https://commons.wikimedia.org/wiki/File:Chater_Garden_looking_W.jpg) `4626b35fa7531f74`
- [2010-09 榕树及三头园灯](https://commons.wikimedia.org/wiki/File:HK_Central_%E8%8A%B1%E5%9C%92%E9%81%93_Garden_Road_footbridge_view_%E9%81%AE%E6%89%93%E8%8A%B1%E5%9C%92_Chater_Garden_Banyan_trees_Sept-2010.JPG) `878acc399276ce14`
- [2025-09 建行玻璃和石板](https://commons.wikimedia.org/wiki/File:HK_Central_Chater_Road_CCB_Tower_September_2025_N13P_02.jpg) `ef213c3bc5daac7b`
- [友邦塔群](https://commons.wikimedia.org/wiki/File:AIA_Central_Skyscraper%2C_Central%2C_Hong_Kong_SAR%2C_China_%28Ank_Kumar%2C_Infosys_Limited%29_04.jpg) `2ceaa0c4cf78bc0f`

## 验证

[街面](../../../web/src/chaterFront.ts)、[广场](../../../web/src/chaterFrontGarden.ts)、[楼群](../../../web/src/chaterFrontStreet.ts) 分组剖切。于 web 运行 `node --test tests/chater.test.mjs` 四项通过，覆盖支撑、净空、双向及存档、星期日切换、手动过街。另以现有 camera-clearance 对本组沿 Z ≥ 410 的路段、台阶、过街取样，步距 0.43，距离 22、30、38，各转 −20°、0°、20°，高度 0.43、1.60，18 种组合未检出遮挡。此为独立模型检查，整景视角与用户美术验收另计。
