# 弥敦道南北步行与新填地街支路

2026-12-27，起始提交 `9aeeff5`。WF-BLOCK 2.1，调用 WF-HD2D 浏览器分支、WF-BUILDING 1.4、WF-PROPS 1.1、WF-SCENE 1.3。沿用近三的相机、像素图集和分区切除。只补街面、站口外形和活动，直接在 Three.js 里拼装。此次没有新增概念图、商标原件、Unity 资产或烘焙。图源只用于观察，许可归各自权利人，未作为贴图分发。

## 地理输入

沿用 [harbour-links](harbour-links.md) 的投影，将 OGC:CRS84 先转 EPSG:2326，再按 [build_harbour_links.py](../../../scripts/build_harbour_links.py) 的 stage 投到游戏 XZ。+X 向南、+Z 向西。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，Geofabrik 2026-10-22 快照，ODbL。来源、许可与日期见[本地清单](../../../data/hong-kong/manifest.json)。以下用 SHA-256 前 16 位标识使用版本。

- roads.geojson `907d4846546debe8`、buildings.geojson `de47bc569e36e8ea`。比对同名地面单行道及交叉街口，取中线转折后按既有半岛、A1、佐敦布景修正轴线，以站前后直线留足进出距离。中线坐标在 [nathanLayout.ts](../../../web/src/nathanLayout.ts)，范围 X=−1000..221，西侧北行路缘为中心 Z+5.9、东侧南行为 Z−5.9。保留车道、上下客带、站口和巷口，非本批可达的街巷用转角、楼群与退台封景。亚皆老街和海防道接续车道由 H2 模块负责。
- rail-entrance-candidates.geojson `34da91f90b407e04`，油麻地站 C 采用 osm:node:1279026568，投影与游戏均为 (−620.56,−187.97)。旺角站 E1 采用 osm:node:1277848701，投影 (−949.2,−176.53)，游戏近街触发点 (−949.2,−178.46)。均在西侧。[油麻地](https://www.mtr.com.hk/archive/ch/services/maps/ymt.pdf) 与 [旺角](https://www.mtr.com.hk/archive/ch/services/maps/mok.pdf) 以归档街道图 `818b2c54805ce03f`、`3fedbeb7e029e3c6` 复核。站口宽、高、入口纵深和外墙侧牌按角色尺度调整，换层由港铁模块负责。
- 地政总署 3DPN paths-hk1980.json `57bbf57b31e1cda4`，只取 Enabled=1、Direction=0、Location=1、FeatureType=30、CrossingFeature=1 的弥敦道记录。下表每组是横越两段的 PedestrianRouteID，前缀 240 省略。为步行压缩把错位的行人岛对齐成单次信号穿越。高度 HKPD 不直接作模型 Y，无天桥或隧道的投影连边。

| 游戏 X | 路段 | 游戏 X | 路段 |
|---:|---|---:|---|
|148.2|018053、018257|138.4|018444、018445|
|67.4|018256、018255|−12.7|018203、018455|
|−56.4|018230、018457|−185.5|014705、015292|
|−199.3|015298、014735|−284.6|015276、015183|
|−310.5|014824、015181|−442.5|012663、013372|
|−537.2|013369、012744|−618.8|010805、013338|
|−691.2|010808、010905|−763.7|010205、010889|
|−804.4|010108、010878|−903.6|023285、023283|
|−914.7|023291、023289|−992.5|007072、007074|

## 取证和建模范围

所列照片均实际查看。Commons 的 500px 预览和 OneDay 物业照用于外观，历史商户、促销海报及装修状态不当作现状。图片哈希对应查看时的字节，物业照如无日期则年代未知。建筑名来自 OSM 同侧脚印，用于定位整栋，橱窗陈列、牌面字体和安装点为设计。短楼段用相邻楼型合并，未逐栋量测。

| 位置 | 参考与图像 SHA-256 前缀 | 采用信息 |
|---|---|---|
|油麻地站 C|[2024-08 入口照片](https://commons.wikimedia.org/wiki/File:Yau_Ma_Tei_Station_Exit_C_2024_08_part1.jpg) `333e8878a0e156a8`|蓝钢边、内侧红带、先上数级台阶、扶手、黄点字砖、顶置圆标|
|旺角站 E1|[2019-09 入口照片](https://commons.wikimedia.org/wiki/File:Mong_Kok_Exit_E1_26-09-2019.jpg) `55b8d0403742fd06`|红色框边、深蓝横匾、窄灯条、顶置标志与中央分隔扶手|
|栢麗購物大道 205701348、205701353、205701383|[2015-11 路侧](https://commons.wikimedia.org/wiki/File:HK_尖沙咀_TST_Nathan_Road_柏麗購物大道_Park_Lane_Shopper's_Boulevard_shops_morning_Nov-2015_DSC.JPG) `d6052aaa24ecbb2f`|低层、连续圆弧檐、浅色柱间、成排卷闸及树冠，未套用旧商户|
|九龍政府合署 160323958|[临街立面](https://commons.wikimedia.org/wiki/File:Kowloon_Gov_Offices.jpg) `503891c980d37678`、[香港邮政网点](https://ec-ship.hongkongpost.hk/platform/data/CDA_Appendix_C2.pdf)|405 号、中央邮政局指示、浅色墙及横向窗带。站位与楼门有距离差|
|重慶大廈 39315991|[物业页](https://www.oneday.com.hk/en_US/buildings/chungking-mansions/) [图](https://n.oneday.com.hk/im/SPmVnOgumfW.JPG) `c1831d634730cb6a`|重复长窗、裙楼横幅。宽屏重新绘制|
|恆豐中心 692810727|[物业页](https://www.oneday.com.hk/en_US/buildings/prudential-centre/) [图](https://n.oneday.com.hk/im/LjpXeJjwSfC.jpg) `0874f9bf0588d4a5`|金属弧顶、酒店方窗及圆角灯带。佐敦 B1 侧面和商场背街沿用 [jordan.md](jordan.md)|
|美麗華廣場 51256967、335583391|[官网](https://www.miraplace.com.hk/tc/about-us/)|金巴利道口一、二期的身份。外墙图案属设计|
|周生生大廈 692727641|[周生生佐敦彌敦道 229 號店](https://www.chowsangsang.com/tc/services/store-locator/)、[2022-10 伸出招牌](https://commons.wikimedia.org/wiki/File:HK_佐敦_Jordan_彌敦道_Nathan_Road_shop_Chow_Sang_Sang_Jewellery_n_Oriental_Watch_October_2022_Px3.jpg) `02e2ad2ea191dad5`|褐色双面招牌、中英文排列及首饰展柜|
|雅蘭中心|[恒隆商场](https://hanglungmalls.com/grand-plaza)、[物业页](https://www.oneday.com.hk/en_US/buildings/grand-plaza/) [图](https://n.oneday.com.hk/im/QDGErrzdynh.jpg) `28217e8c3187242e`、[松本清店页](https://www.hanglungmalls.com/grand-plaza/dining/matsumoto-kiyoshi-grand-plaza) [标志](https://media.hanglungmalls.com/custom-import/cmsUpload/859dd440-5154-11ee-b0c6-4bccbd9048a4.jpg) `f37bb77902ed0908`|625、639 号、E1、深色竖窗、浅色条柱、宽屏和入口檐。按 G15–19 及 104 号店身份重绘黄黑标志。商场广告和上铺点灯顺序为游戏编排|
|油麻地街市 2145575|[旅发局](https://www.discoverhongkong.cn/place-to-go/travel.guide-yau-ma-tei-market.html)、[2022-09 新填地街交甘肃街](https://commons.wikimedia.org/wiki/File:HK_YTM_油麻地街市_Yau_Ma_Tei_Market_新填地街_Reclamation_Street_Kansu_Street_September_2022_Px3_09.jpg) `521014bc74f8f394`|粉红墙、百叶、喉管、唐楼和沿街排档。路径由甘肃街南侧转新填地街步行段。街市与窝打老道的批发果栏为不同地点|

[政府新填地街档户资料](https://www.streetbazaars.gov.hk/tc_chi/street_kln03.html)说明规整的铁皮排档、鲜菜及杂货种类、早午人流。参照网站图片 [01](https://www.streetbazaars.gov.hk/Library/images/street/street_kln03_img01s.jpg) `bef209086dfeae05`、[03](https://www.streetbazaars.gov.hk/Library/images/street/street_kln03_img03s.jpg) `42f268662b53f2fc`、[05](https://www.streetbazaars.gov.hk/Library/images/street/street_kln03_img05s.jpg) `2d70d336e46b48c9`、[08](https://www.streetbazaars.gov.hk/Library/images/street/street_kln03_img08s.jpg) `8b32d1c452fb8de9`、[11](https://www.streetbazaars.gov.hk/Library/images/street/street_kln03_img11s.jpg) `5350a5283b96600b`。采用蓝白布、蔬果、通风胶筐、挂袋、裸灯和铁皮卷门。05–10 时卸货、10–19 时半补货，之后分批收档及清洗到 23 时，雨天展开布篷和改变行人位置，均为游戏设计。暂停及跨区返回按共享时间复位，未模拟真实营收和摊档逐户作息。

## 验证

运行 `cd web && node --test tests/nathan.test.mjs`。两侧步行通道、车道 4.81 米净高、18 处穿越、四站接驳、市场支路、搬运连续性、雨篷和六组上铺照明均按实物变换抽样。核查 1152×648 乘车画面后调整甘肃街北角退界与树冠高度。884×498 浏览器复看油麻地、旺角、雅兰中心雨天、周生生、甘肃街、街市及收档，补齐站口侧牌、铺地和远处转角。当前不作逐栋测绘、现况导航或最终美术通过声明。
