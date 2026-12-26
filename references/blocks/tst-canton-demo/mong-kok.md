# 旺角 E2 至波鞋街和 THE FOREST

2026-12-27 核对。街区研究始于 `6d5d96e`，布局实施始于 `7825b5a`，与主项目 `bcfb83c` 的弥敦道和西洋菜南街北段同时联测。WF-BLOCK 2.1 → WF-HD2D 2.1 浏览器分支 → WF-BUILDING 1.4、WF-PROPS 1.1、WF-SCENE 1.7。沿用项目像素图集、成像和 Three.js r188，程序绘制几何、货架和招牌，未追加可下载模型、商标原件、图生素材、Unity 资产或烘焙。实景只作校核，人物广告、促销海报、版权角色及品牌摄影均未引入。各商标及图形权利归相应权利人，代码许可不覆盖商标。本文记录本段现场依据和游戏取舍，未作逐户实测或用户美术验收。

## 骨架和出入口

- 依 [harbour-links](harbour-links.md) 与 [build_harbour_links.py](../../../scripts/build_harbour_links.py) 的 stage 投影。CRS84 坐标先经 EPSG:2326 变换，ALS 和 3DPN 原有的香港 1980 网格东、北坐标直接输入。世界 +X 向南，−Z 向东。道路取当地折线后拉直，步道按白帽、档口和小车净空拓宽。地面统一 Y=0.22，源图绝对标高不直接当作游戏 Y。
- 地图为 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，Geofabrik 2026-10-22 快照，ODbL。来源与许可见[清单](../../../data/hong-kong/manifest.json)。SHA-256 前 16 位分别为 roads.geojson `907d4846546debe8`、buildings.geojson `de47bc569e36e8ea`、pois.geojson `cbc9c23486940da7`、rail-entrance-candidates.geojson `34da91f90b407e04`。
- [旺角站街道图](https://www.mtr.com.hk/archive/ch/services/maps/mok.pdf) `3fedbeb7e029e3c6` 和[港铁出口索引](https://exit.mtrmb.mtr.com.hk/stations/mok)核对 E1 近砵兰街、E2 近通菜街。E1 仍按[既有模型](nathan.md)，E2 采用 osm:node:1277848683，(114.1698389,22.31836) 投影 (−950.01,−200.86)。E2 面向东，保留北面的步道和东面楼梯前地，触发点在外侧。[2025-06 迎面](https://commons.wikimedia.org/wiki/File:HK_YTM_MK_旺角_Mong_Kok_奶路臣街_Nelson_Street_MTR_Station_E2_exit_and_entrance_June_2025_R12S_02.jpg) `a1ed0ec2d32203d4`、[2022-05 从闸口方向看向街市](https://commons.wikimedia.org/wiki/File:HK_MK_旺角_Mongkok_MTR_Station_exit_at_Nelson_Street_CMB_Wing_Lung_Bank_Centre_May_2022_Px3_01.jpg) `be45047f183df986`、[2022-05 右手银行中心](https://commons.wikimedia.org/wiki/File:HK_MK_旺角_Mongkok_MTR_Station_at_Nelson_Street_CMB_Wing_Lung_Bank_Centre_May_2022_Px3_03.jpg) `9ddec1f373a49c07`。E1 去街市经山東街现有 X=−914.7 过街点，不在 E1 与 E2 之间虚增横穿弥敦道的边。
- 奶路臣街 101166568 为弥敦道至西洋菜南街步行段，102640449、102640416 为往西车路。山東街 95489060、102640431 东行。西洋菜南街 101183500 北行，通菜街 102640459、花园街 102640458 南行。运行小车只取 X 方向两条贯通路，西洋菜南街 Z=−217.65 与花园街 Z=−269.87；山東街有静止货车和手推车，奶路臣街东段保留车路但无转弯交通。[2018 奶路臣街](https://commons.wikimedia.org/wiki/File:Nelson_Street_2018.jpg) `f4da85c8bcaf751d`、[2022 山東街与通菜街](https://commons.wikimedia.org/wiki/File:HK_MK_Mong_Kok_山東街_Shantung_Street_通菜街_Tung_Choi_Street_May_2022_Px3.jpg) `e9f95e7ca74fe155`和[2025 奶路臣街与花园街](https://commons.wikimedia.org/wiki/File:HK_YTM_油尖旺_Yau_Tsim_Mong_旺角_Mong_Kok_奶路臣街_Nelson_Street_n_Fa_Yuen_Street_October_2025_N13P_01.jpg) `dbccf56f869ac608`用于核对路砖、旧楼窗墙、衣架及檐口。
- [运输署旺角行人区](https://www.td.gov.hk/tc/transport_in_hong_kong/pedestrians/pedestrianisation/mong_kok/index.html)及[2018 年撤销安排](https://www.td.gov.hk/filemanager/en/content_13/TOK/YTM/tdn%20-%20abolition%20of%20sai%20yeung%20choi%20street%20south%20pedestrian%20precinct%20%28eng%29.pdf)区分通菜街分时安排与已撤销的西洋菜南街行人区。参考[香港旅游发展局](https://www.discoverhongkong.com/tc/place-to-go/travel.guide-ladies-market.html)、[2025-10 通菜街附近摊档](https://commons.wikimedia.org/wiki/File:HK_YTM_油尖旺_Yau_Tsim_Mong_旺角_Mong_Kok_奶路臣街_Nelson_Street_n_Fa_Yuen_Street_tourist_October_2025_N13P_01.jpg) `d27d464c03404a94`的红白蓝纹布、伞、衣饰和细小挂货。模拟中通菜街不派车进入，早上留收拢摊位，约 10:40 至 22:50 陈列，周日中午、平日下午四时及雨天增加遮棚，繁忙时加客流。这是街道活动编排，未模拟假期日历或把收档时刻当成法定时段。

### 过街与扶梯

核对地政总署 [3D Pedestrian Network](https://data.gov.hk/en-data/dataset/hk-landsd-openmap-3d-pedestrian-network) 本地 paths-hk1980.json `57bbf57b31e1cda4`。按 Enabled=1、Location=1、Direction=0、CrossingFeature=1 筛选地面，只有 FeatureType=30 的这八处采用信号边。下表为 [mongKokLayout.ts](../../../web/src/mongKokLayout.ts) 的索引顺序。

| 索引 | 源 PedestrianRouteID | 位置 |
|---|---|---|
|0、1|240006815、240006995|西洋菜南街北臂、奶路臣街东臂|
|2|240006686|山東街口横过西洋菜南街|
|3、4、5|240006974、240006947、240006647|奶路臣街口北、南与山東街口横过花园街|
|6、7|240006777、240006845|花园街口横过奶路臣街西、东两臂|

通菜街一带 240006731、240006901、240006944、240006819、240006984 属 32 或 33，作为无运行车辆的短步道衔接。信号边同用 `mongKokTraffic(clock)` 及 `mongKokClear(x,z,clock,padding)`，姿态由道路方向给出，计时与等待过街共用。游戏选路时按灯区和车辆长宽预测，不代表真实灯控程序。

THE FOREST 的 3DPN 建筑键为 1810157588。地面接入 240022685–687，沿 240022688/689 双向扶梯从 (−961.92,−275.13) 到 (−967.84,−277.18)，HKPD 5.35→8.95；经 240022690、240022692、240022999、240022702、240022703 到下一组 240022705/706，从 (−974.8,−280.91) 到 (−977.85,−283.68)，HKPD 8.95→11.25。按高差转换为 0.22→3.82→6.12。地面和各层互不因重叠自动连接。成对扶梯在路径网共用一条双向边，实体有两条，扶手接缝随时钟移动。二楼 240022707–709 过廊为避扶梯上口和盆栽折行，末点由 (−964.01,−283.88) 调整至 (−964.01,−284.36)。利用二层做花园观景面，未证实屋顶花园与该层逐点对应。两条通向其他楼宇的天桥和升降机未开放。

## 沿街商户与取舍

地址用政府 [Address Lookup Service](https://www.als.gov.hk/lookup?q=旺角奶路臣街17號&n=1) 按 `q=旺角+街名+门牌+號` 或楼名和 `n=1`、Accept 为 application/json 复查。须比对完整中文门牌，拒用同号异街结果。如山東街 47 号仅查号码会匹配其他位置，改按“旺角中僑商業大廈”核对。店面实景来源列的是实际查看的 Commons 500px 预览和预览哈希，未分发照片。没有同期照片的标志按目录与标准字近似绘制，安装高度、商品布局、营业状态和路边活动均为设计。

| 地点与证据 | 门牌和采用信息 |
|---|---|
|[招商永隆银行](https://www.cmbwinglungbank.com/wlb_corporate/hk/about-us/service-guide/contact-us/atm-and-branches/atm-and-branches-kowloon.html)、[2025-06 银行中心](https://commons.wikimedia.org/wiki/File:HK_YTM_MK_旺角_Mong_Kok_奶路臣街_Nelson_Street_CMB_Bank_Centre_June_2025_R12S_02.jpg) `32d8a5ef2b3b0545`、[2018 入口](https://commons.wikimedia.org/wiki/File:Bank_Centre_Mall_in_2018.jpg) `5af265c98d8d14d0`|弥敦道 636 号 ALS 3555319910P20060311，银行中心广场，E2 以南。深色双语牌、墙面圆标、檐灯和服务机。真实银行分行设于地库。|
|[龍豐门店](https://www.lungfung.hk/location/)、[2025-10 店前](https://commons.wikimedia.org/wiki/File:HK_YTM_油尖旺_Yau_Tsim_Mong_旺角_Mong_Kok_奶路臣街_6G_Nelson_Street_shop_龍豐集團_Fung_Dispensary_Mall_October_2025_N13P_01.jpg) `7f3ab04f558be528`、[同组货架](https://commons.wikimedia.org/wiki/File:HK_YTM_油尖旺_Yau_Tsim_Mong_旺角_Mong_Kok_奶路臣街_6G_Nelson_Street_shop_龍豐集團_Fung_Dispensary_Mall_October_2025_N13P_04.jpg) `fd321c109671b82c`|奶路臣街 6F、6G，通菜街 40–50，ALS 3564819944T20050430，OSM 316843610。路口东南，绛紫门头和红蓝图形，浅木檐口、白货架、黄色价卡。|
|[New Balance](https://www.newbalance.com.hk/en/stores/)、[允记分店](https://www.wankeegroup.com.hk/site/sports/home/location.html?a=d&ccid=41&district_id=140851371796832&locale=zhhk)、[2025-10 1906 立面](https://commons.wikimedia.org/wiki/File:HK_YTM_油尖旺_Yau_Tsim_Mong_旺角_Mong_Kok_奶路臣街_Nelson_Street_shop_New_Balance_Clothing_n_Puma_Sports_October_2025_N13P_01.jpg) `cea6e02cafb0e09b`|通菜街 56–58，宝宁大楼 ALS 3564919968T20050430，OSM 316843652，路口东北，朝奶路臣街。黑色百叶、白色 NB 1906、左幕右门和鞋墙。|
|[旺角电脑中心物业索引](https://www.ppal.com.hk/zh-hk/shopping-mall-inner/?id=27)、[2007-11 门面](https://commons.wikimedia.org/wiki/File:MongKokComputerCentre_20071107.jpg) `02d91129d79a0af2`|奶路臣街 8 号宏景大厦，ALS 3567719935P20060311，OSM POI 324615589。白字和上部屏幕位置为历史依据，屏幕画面原创。街头以电脑陈列凝练商场内容，未还原楼上独立商户。|
|[丰泽](https://www.fortress.com.hk/zh-hk/promotion/apple-iphone-17-store-list)、[屈臣氏](https://www.watsons.com.hk/zh-hk/store/wtchk_3302_zh)、[2011 丰泽旧标参考](https://commons.wikimedia.org/wiki/File:HK_Mongkok_西洋菜南街_Sai_Yeung_Choi_Street_South_豐澤電器_Fortress_shop_sign_July-2011.jpg) `27016501e0e03a96`|山東街 47–51 号星际城市，ALS 3557019872T20050430。采用山東街及西洋菜南街的转角双面，目录分别列 2–3 和 G06–G07，分户宽度近似。|
|[同区商户目录](https://www.wankeegroup.com.hk/site/sports/home/location.html?a=d&ccid=39&district_id=140851371796832&locale=zhhk)、[ASICS](https://store.asics.com.hk/)|西洋菜南街 48、50 号 adidas，花园街 60 号 ASICS，东侧临街。地址已核，标识比例与窗内鞋款为设计。|
|[百老滙](https://www.broadwaylifestyle.com/pages/s20_lightshow)、[Circle K](https://www.circlek.hk/download/file/406#page=3)、[2025-10 相邻街面](https://commons.wikimedia.org/wiki/File:HK_YTM_油尖旺_Yau_Tsim_Mong_旺角_Mong_Kok_西洋菜南街_Sai_Yeung_Choi_Street_South_Mongkok_City_Centre_Broadway_Store_October_2025_N13P_06.jpg) `e82ebf4f7316b333`、[双层门面](https://commons.wikimedia.org/wiki/File:HK_YTM_油尖旺_Yau_Tsim_Mong_旺角_Mong_Kok_西洋菜南街_Sai_Yeung_Choi_Street_South_Mongkok_City_Centre_shop_Broadway_Store_October_2025_N13P.jpg) `6fc9a9e0c9e6c722`|旺角城市中心西洋菜南街 74–84 号 ALS 3558519992T20050430 及紧邻的 72 号 ALS 3558819975T20050430。两层深色马赛克、青蓝发光字和橱窗，及红白灯箱便利店。未重制特定展览或广告。|
|[THE FOREST](https://www.theforest.hk/tc/location)、[商户目录](https://theforest.hk/tc/shop/detail/16)、[2017-11 塔楼](https://commons.wikimedia.org/wiki/File:SKYPARK_201711.jpg) `902f127653860593`、[2017-07 夜景](https://commons.wikimedia.org/wiki/File:The_Forest_Night_view_201707.jpg) `ea7eb9ec965a2019`、[2019-05 花园](https://commons.wikimedia.org/wiki/File:The_FOREST_roof_top_garden_201905.jpg) `a4a851a84d589267`|奶路臣街 17 号，ALS 3571419998T20161222，OSM 918190985、918190988。转角 G3–G5 陈列、入口两台扶梯、错层玻璃、深色裙楼、木格栅、花园长椅与白色塔楼竖肋。|

## 复验

`web/src/mongKok*.ts` 共用 Module 实例批次。建筑立面局部 +Z 向街，地板、门楣、陈列、灯箱及上部住户窗分层；招牌由场景专用画布生成，无新增外部网络依赖。远处去掉小件，前景裁切覆盖帽子和两旁橱窗。临时切开前景货架时保留柜台。小贩、店员、购物客、雨伞和上午搬货手推车分别受时钟、星期与天气控制。

在 `web` 运行 `node --test tests/mongKok.test.mjs tests/argyle.test.mjs`。合并测试 6 项通过，含两处弥敦道开口、每 0.27 米沿地板与扶梯测支撑及头部净空，路径和 8 条信号边按 27、20、36 米各配 0°、±20°，约 0.91 米一步测 1.05 和 1.56 米两处视线。另检查信号等待窗口、早市和晴雨人数变化。几何检测排除动态人物、车辆。实际店名可读性、侧面接地和摊档状态另在浏览器以 1152×648 晴天、雨天、黄昏、早晨，按 E2、10 处目的地、两组扶梯端点共 60 帧复查。小号价签、住户小窗和远景街角仅作层次表现。保留与全程过街、动作、存档及 D3 北段接驳的集成验收分工。
