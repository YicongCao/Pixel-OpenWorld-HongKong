# A21 青衣至旺角沿线

2026-12-27 核对。F7 研究起点 `bcfb83c`，实作起点 `d3e69e0`。按 WF-BLOCK 2.1 调用 WF-HD2D 2.1、WF-BUILDING 1.4、WF-PROPS 1.1、WF-SCENE 2.0。此段从青衣出隧道后开始，在旺角亚皆老街接入既有场景，沿用 Web 的白帽、人物图集、路面材质和日夜系统。程序生成几何、招牌和陈列，无需另烘焙或复制照片入库。未复原室内游览、所有店号和完整货柜码头，视觉仍待美术验收。

## 数据和复算

- 交通锚点见 [A21 线路](../../../data/blocks/tst-canton-demo/airport-bus.json)。运输署路线 1673 方向 2 与 [OSM 关系 10791708](https://www.openstreetmap.org/relation/10791708) 为同一派生版本。位置按 trace 的水平弧长 s 编排，车道、街角圆弧、净空和道路坡度取运行时 `flyoverLayout.ts`、`flyoverSection.ts` 和 `flyoverService.ts`。
- 与巴士共用 2026-12-25 [Geofabrik 香港](https://download.geofabrik.de/asia/china/hong-kong.html) 摘录，SHA-256 为 `18d1953d00d87d316c9161b23215e33b310bbb657f1b6fc0f86de5872daf17d9`。© OpenStreetMap contributors，保留 [ODbL](https://www.openstreetmap.org/copyright)。`scripts/build_flyover_city.py` 对照线路文件和来源散列，输入经纬度 CRS84 转 EPSG:2326，经 `harbour-links.json` 原点、场景偏角与 0.45 比例，再按路线整体平移 X −5.4、Z +11.09。+X 向南，−Z 向东。道路纵坡、挡土墙、吊臂和建筑可视高度是游戏设计。
- 脚本复算 [flyover-city.json](../../../data/blocks/tst-canton-demo/flyover-city.json)，依赖 osmium、pyproj、shapely。3 块陆地从海岸线围合及内陆取点得到。20 个峰点保留 OSM 标高，运行时避开已制作的青衣坡面。1,014 个外圈定向轮廓为候选，建筑标签有米制高度时取之，否则依层数或街区类型估计，已整合的底座跳过。23 项重点足迹独立保留。239 段高架下地面路、166 块绿地及运动场和 3 段小轮车赛道仅作环境，不自动产生可走路径。

```sh
python scripts/build_flyover_city.py /path/to/hong-kong.osm.pbf --check
cd web
node --test tests/flyoverCity.test.mjs tests/argyle.test.mjs tests/nathan.test.mjs tests/mongKok.test.mjs
```

去掉 `--check` 只更新派生 JSON，建筑和手工调整保存在 `web/src/flyoverCity*.ts`。原始摘录、临时图和浏览器缓存留在本地。

## 沿途锚点

| 位置 | 核实范围 | 画面取舍 |
| --- | --- | --- |
| 蓝巴勒海峡、葵青货柜码头 | [海事处香港港口资料](https://www.mardep.gov.hk/en/materials-and-publications/publications/hk-fact-sheet/index.html)、[电影服务统筹科场景](https://fpf.ccidahk.gov.hk/en/location/detail.php?id=983)。平行跨海桥参考 OSM 636372554、636372542、636372541。货仓参考 205717579、449045502、1369666847、230401302、374446716。 | 叠桥、岸墙、装卸区、红蓝桥吊、起落吊具、五艘货船和一艘拖轮。船位、吊机数量和作业节奏为场景编排。 |
| 青葵公路左侧 | [康文署葵涌公园](https://www.lcsd.gov.hk/tc/parks/kcp/features.html)、OSM 公园 255757443、小轮车场 158215391、赛道 1110198751–53。 | 投影草地、土色赛道与绿坡。山丘使用近似形状。 |
| 碧海藍天站 s12915.80 | [AEON 荔枝角店](https://aeonstores.com.hk/shop_info/detail?id=124) 位于深盛路 8 号，地下至二楼。[房委会海麗商場](https://www.housingauthority.gov.hk/tc/commercial-properties/shopping-centres/list-of-shopping-centres/details/hoi-lai/index.html) 在对侧。 | 按 232252505、232252508–12 和 102240442 分裙楼、高层住宅和对街商场。AEON 紫红标识与灯箱独立，生鲜柜与对面推车为生活编排。德贞女子中学校舍后退，场边两块球场参考 174037678、174037679。 |
| 凱德苑站 s13105.39 | [房委会售楼书](https://hos.housingauthority.gov.hk/mini-site/hos2020/assets/pdf/Hoi_Tak_Court_Sales_Brochure_62_79.pdf)、[海達邨与海盈邨](https://hos.housingauthority.gov.hk/50A/TreasureHunt/tc/hoitat-hoiying.html)、[圣玛加利校方招标地址](https://www.smcesps.edu.hk/en/file/doc/2526_260502_News_098_Invitation_to_Tender.pdf#page=1)。 | 站旁住宅按 1021169189，海达邨按 1021169190–93，学校参考 406199288。沿深旺道只展现围墙及学校铭牌，正门在英华街。学校沿线后移约 9 个场景单位，避开住宅入口。 |
| 深旺道及通州街 | [教育局英华书院](https://applications.edb.gov.hk/schoolsearch/schoolinfo.aspx?langno=1&scrn=515027000233)、[司法机构指南](https://www.judiciary.hk/doc/en/about_us/guide.pdf#page=10)、[康文署泳池](https://www.lcsd.gov.hk/clpss/sc/webApp/Swimming.do?swpId=9)及[五人足球场](https://www.lcsd.gov.hk/tc/facilities/facilitieslist/facilities.php?did=9&fcid=8&ftid=2)。 | 校舍 174037675、法院 858895719–20、泳池 151706005 和街边球场 233028837。双塔和连廊、看台、球场作可读剪影。高架两端坡面依共享道路断面封边。 |
| 旺角維景酒店站 s14084.87 | [消防处站点](https://www.hkfsd.gov.hk/chi/aboutus/enquiry/distrib/)、[旅发局酒店档案](https://www.mehongkong.com/tc/home/planning/venue-and-hotel-search/detail/hotel/Metropark-Hotel-Mongkok-Hong-Kong.html)与[雅敍閣](https://www.discoverhongkong.com/tc/travel-guide/qts/restaurants-results/restaurants-details.id3160.%E9%9B%85%E6%95%8D%E9%96%A3%E8%A5%BF%E9%A4%90%E5%BB%B3-%E6%97%BA%E8%A7%92%E7%B6%AD%E6%99%AF%E9%85%92%E5%BA%97.html)。 | 消防局 746325649，酒店 30658239。酒店临街边由压缩投影约 v=−3 退至 v=−11.27，保留廊檐、入口、指引及餐牌。餐厅在 C 层，未将地面窗位当作已核实的餐厅座位。 |
| 始創中心至旺角中心站 s14262.89 | [始創中心位置](https://www.pioneer-centre.com.hk/en/location)及[商户表](https://www.pioneer-centre.com.hk/en/shoppingshoplist)的時間廊 G04–05。[旺角中心](https://www.ppal.com.hk/zh-hk/shopping-mall-inner/?id=127)与[新之城](https://ppal.com.hk/zh-hk/shopping-mall-inner/?id=124)，[渣打银行 ATM](https://www.sc.com/hk/zh/help/barrier-free-banking-services/kowloon/)、[周生生分店](https://www.chowsangsang.com/eshop-hk/zh_HK/store-finder?latitude=0.0&longitude=0.0&page=4&q=)。 | 始创中心裙楼和红色塔楼参考 174629895、387641553。商场按街侧和入口方向分开，ATM 仅作机位。周生生参考新之城 G01–09 和弥敦道 693 号，灯箱、珠宝柜、海报及邻店陈列为概括。弥敦道两边各留 10 个单位。 |

## 实景档案

以下为核对立面、檐口、货柜及广告位的 Commons 文件页，附核对用 500 px 缩图 SHA-256 前 16 位。仅作视觉依据，不随游戏复制。历史照片不证明当日租户；程序绘制的标识是低像素近似，标识和品牌权利归原持有人，未纳入代码许可。

- [海峡和货柜图1](https://commons.wikimedia.org/wiki/File:Cheung_Tsing_Bridge_and_Tsing_Yi_Bridge_(Hong_Kong).jpg) `c366872f7bdcfdf1`、[海峡和货柜图2](https://commons.wikimedia.org/wiki/File:HK_Terminal_4_四號貨箱碼頭.jpg) `76d5db2a8d009676`、[海峡和货柜图3](https://commons.wikimedia.org/wiki/File:HK_Terminal_5_五號貨箱碼頭.jpg) `10363dbccaf24190`、[海峡和货柜图4](https://commons.wikimedia.org/wiki/File:HongKongPortFromMTR.JPG) `af6e074bd2073dc5`。
- [碧海蓝天和海丽图1](https://commons.wikimedia.org/wiki/File:HK_KMBus_968_Tour_view_西九龍公路_West_Kowloon_Highway_Hoi_Lai_Estate_碧海藍天_Aqua_Marine_facades_Sept_2016_DSC.jpg) `9ecaab8755a8d9d8`、[碧海蓝天和海丽图2](https://commons.wikimedia.org/wiki/File:AquaMarine.jpg) `dc7ea4e0bfc0113f`、[碧海蓝天和海丽图3](https://commons.wikimedia.org/wiki/File:Aqua_Marine_(better_contrast).jpg) `cb92886e499360db`、[碧海蓝天和海丽图4](https://commons.wikimedia.org/wiki/File:HK_HoiLaiEstate_ShoppingCentre.JPG) `bc754d50b86cb8e9`、[碧海蓝天和海丽图5](https://commons.wikimedia.org/wiki/File:Hoi_Lai_Estate_Shopping_Center.jpg) `52c38f8c98f6b485`。
- [深旺道住宅图1](https://commons.wikimedia.org/wiki/File:Sham_Mong_Road,_Cheung_Sha_Wan_in_August_2022.jpg) `bb402cc3646ce0a3`、[深旺道住宅图2](https://commons.wikimedia.org/wiki/File:Hoi_Tak_Court_in_October_2025.jpg) `ef70449ed5a101b4`、[深旺道住宅图3](https://commons.wikimedia.org/wiki/File:2022年4月-海達邨.jpg) `cd5c8b8b9ffe8da0`、[深旺道住宅图4](https://commons.wikimedia.org/wiki/File:2022年10月-海達邨商店.jpg) `b2892d30d621192c`。
- [圣玛加利学校图1](https://commons.wikimedia.org/wiki/File:2023年11月-聖瑪加利男女英文中小學A.jpg) `3ed97435a3dca713`、[圣玛加利学校图2](https://commons.wikimedia.org/wiki/File:2023年11月-聖瑪加利男女英文中小學B.jpg) `43385424364cd142`、[圣玛加利学校图3](https://commons.wikimedia.org/wiki/File:2020年7月-英華街視角的凱德苑及聖瑪加利男女中小學.jpg) `f120502ccfd0a428`。
- [法院和运动场图1](https://commons.wikimedia.org/wiki/File:West_Kowloon_Law_Courts_Building_(clear_view).jpg) `ad450263c103f077`、[法院和运动场图2](https://commons.wikimedia.org/wiki/File:West_Kowloon_Law_Courts.jpg) `79ea7504209dbd5e`、[法院和运动场图3](https://commons.wikimedia.org/wiki/File:ShamShuiPoParkSwimmingPool_MainPool.jpg) `143e3529c1c3c690`、[法院和运动场图4](https://commons.wikimedia.org/wiki/File:HK_Sham_Shui_Po_Tung_Chau_Street_Park_1.JPG) `2e15eab2f2c66f92`。
- [消防局及维景酒店图1](https://commons.wikimedia.org/wiki/File:HK_MongKokFireStation.JPG) `0cdce030839056cc`、[消防局及维景酒店图2](https://commons.wikimedia.org/wiki/File:Metropark_Hotel_Mongkok_Exterior_04.jpg) `d602653dbee6d812`、[消防局及维景酒店图3](https://commons.wikimedia.org/wiki/File:HK_YTM_太子_Prince_Edward_February_2023_Px3_43.jpg) `aacecbb6bcdb4aeb`、[消防局及维景酒店图4](https://commons.wikimedia.org/wiki/File:Lai_Chi_Kok_Road_Near_Nathan_Road.jpg) `7ae6220a3b99c6fb`。
- [始创中心与旺角中心图1](https://commons.wikimedia.org/wiki/File:HK_Pioneer_Centre.jpg) `157e0aae99f375ca`、[始创中心与旺角中心图2](https://commons.wikimedia.org/wiki/File:Argyle_Centre_Phase_1_2018.jpg) `64293d9dbff0a222`、[始创中心与旺角中心图3](https://commons.wikimedia.org/wiki/File:Argyle_Centre_Phase1_201612.jpg) `84e4388313cf0efe`、[始创中心与旺角中心图4](https://commons.wikimedia.org/wiki/File:HK_Argyle_Centre.jpg) `36101f18bdab7976`、[始创中心与旺角中心图5](https://commons.wikimedia.org/wiki/File:Argyle_Centre_Phase_1_GF_202010.jpg) `158cd7cfca4d921b`、[始创中心与旺角中心图6](https://commons.wikimedia.org/wiki/File:Argyle_Centre_Phase1_view1.jpg) `ca7a57607b6d5106`。

## 本地验证

`--check`、TypeScript、Vite 构建和上列 15 项测试通过。车辆包络 12 × 2.55 × 4.55，沿路每 0.75 检查。四个座位按跟拍正中与 ±20° 投射检查至银行中心，另用真实弥敦道模型检查奶路臣街西侧回墙。原先切换前排右窗跟拍时西墙遮满整屏，现按相机侧与乘客偏移裁剪。白帽另验三档距离、三角度，覆盖站台及 D3、E2 步道。

本地 Chrome 1152×648 用独立构建载入候车、跟拍和雨夜右侧车窗。复核图留在 `.local/flyover-city/native/built` 的 p3–p6、14257、14355，以及 `native/rain` 的 10680、11180、11581、12040、14267 和 p6。跟拍 14355 实际 s14357.6 已看到整辆车和银行中心。动效测试包括吊具、拖船、补货手推车、雨伞和球场传球。远景仅针对车内和跟拍取景，部分支路及港区地块保持简化，不能用作精确通行或测量依据。
