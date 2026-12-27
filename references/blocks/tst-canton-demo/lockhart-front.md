# 駱克道街屋与转角

2026-12-27，起点 `b99cc4d`。本次按 WF-BLOCK 2.1 核对街侧、路口与画面范围，按 WF-BUILDING 1.4 组织单体和材料，按 WF-ITERATE 1.1 以相同机位检查接缝、遮挡和远景。工作范围限于沿线外观、房间前部及转角纵深。[地面调查](lockhart-walk.md)负责原始坐标与过街关系，[沿街活动](lockhart-life.md)负责人物、交接与时间。游戏中的位置、层数、灯光和商铺分隔均有压缩。

## 楼名与方位

采用[差饷物业估价署《香港楼宇名称》市区卷](https://www.rvd.gov.hk/doc/tc/urban.pdf)，PDF 的 SHA-256 为 `b2806d5fe61889fc7275cc2c589613021bb341371b375849692ce33720ae7371`，下表按 PDF 页码查找。楼宇名、铺面门牌与现有经营者分别核对。街道铺陈取 [Geofabrik 香港](https://download.geofabrik.de/asia/china/hong-kong.html) 2026-12-25T21:21:35Z 快照，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL 1.0。PBF 的 SHA-256 为 `18d1953d00d87d316c9161b23215e33b310bbb657f1b6fc0f86de5872daf17d9`。下列 w、n 分别对应 way 和 node。可按街道调查的 EPSG:2326 变换投影楼宇外框及商户点，先用同侧的两道横街确定区间，再对照照片和门牌。表中 z 是 [lockAxis](../../../web/src/lockhartLayout.ts) 偏移前的道路中心坐标。

| 街段 | 核对证据 | 场景处理 |
| --- | --- | --- |
| 波斯富街至堅拿道北面 | 第 277 页的 Lockhart House 分列 441 号駱克大廈及 451–457 号駱克大樓。w221020336、w221020337 对应后者两入口，w82091085 在更西。 | z −427.8 仅重现 451–453 的深色石材字牌、入内楼梯与旁侧地产橱窗。两组门牌没有合写。 |
| 堅拿道西至馬師道 | n4858546106、n4599161089 是南面 408、406 号餐饮记录，n4858546104、n7019206313 为 402、400 号木业。北面 391、393 号由 n6937276426、n6937276437 及[旅发局目录](https://www.discoverhongkong.com/tc/travel-guide/qts/restaurants-results/restaurants-details.id16578.橋底辣蟹.html)交叉定位。 | z −361 为南侧集中安排的取餐口，压缩到板材样品和门扇之间。北面保留蓝白腰线、并列餐铺和外墙冷气机。 |
| 馬師道至杜老誌道 | 第 340 页百玲大廈 368–374 号，n3668080179 邻近角铺，n4858521764 木门、n3668080179 对街 n4858269618 和 n4858608466 为卫浴。 | z −315 重现窄电梯口和左侧货架，z −293 在同侧安排木料入库。沿线补灯饰、五金、卫浴样品、窗边晾晒及巷口。 |
| 杜老誌道至史釗域道 | 第 481 页東成樓位于 272–274 号及史釗域道 2B，w295803445、n4858521757、n4858521758 对应转角、药房与地板铺。 | z −222 为下班会合门廊，z −209.1 是双街面粉色转角。窗带沿弧形延伸，铺面采用地板样板与独立药盒陈列。 |
| 軒尼詩道北面 | w252500211 及[食环署公告](https://www.fehd.gov.hk/tc_chi/news/details/20260430_12367.html)给出駱克道市政大廈及 225 号。 | 取白色深立柱、窄竖窗、紫色横带及竖排楼名，面向 +X，作中远景。 |
| 横街尽端 | w86325205、w86325221、w86325227 可辨馬師道转天樂里。w87470688、w87470694、w88008405 对照杜老誌道与軒尼詩道。背景取 w493733661、w493718965 及 w362216207 附近楼群的朝向。 | 用第二排侧墙、停车剪影和横向路幅收住路面，馬師道留偏转开口，杜老誌道留横向车流视线。远景不加入可行网络。 |

## 实景索引

照片仅作目视核对，原件、裁切与像素均不写入游戏。商户记录反映采集时观察，未据此添加未验证的商标、经营时间或通用文字店招。各链接指向 Commons 的署名、许可和原图页，校验值为原图 SHA-256。

| 位置和日期 | 取用的可见特征 | 原图 SHA-256 |
| --- | --- | --- |
| [451–453 号 · 2021-09-16](https://commons.wikimedia.org/wiki/File:HK_CWB_銅鑼灣_Causeway_Bay_駱克道_Lockhart_Road_September_2021_SS2_120.jpg)，Jrmallpo RZIMTao | 棕色石材上浅色楼名，阶梯右入，左侧多格橱窗。 | `877ceefc5d85deb25f4fa11d48acf1f355898f298e47cb7a4f28c612b9f36716` |
| [455–457 号 · 2021-09-16](https://commons.wikimedia.org/wiki/File:HK_CWB_銅鑼灣_Causeway_Bay_駱克道_Lockhart_Road_September_2021_SS2_123.jpg)，Jrmallpo RZIMTao | 同名不同门牌，橱窗及楼梯左右位置互换。 | `126d9c668b3de8f6c3a1c55ccfd4becfe7ed355a4a4df2ae6fe4a458c43445dd` |
| [百玲大廈 · 2021-10-30](https://commons.wikimedia.org/wiki/File:HK_灣仔_Wan_Chai_馬師道_Marsh_Road_368_Lockhart_Road_Pak_Ling_Building_shop_Circle_K_Store_October_2021_SS2.jpg)，Hooemz Ming Shum | 暖金色窄门、牌匾和邻铺货架。 | `122fb16daa398ef531693374df9b400bfe14c3125b519f0662153b8fdcfc460d` |
| [駱克道餐铺 · 2022-09-05](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_洛克道_Lockhart_Road_September_2022_Px3_30.jpg)，TSCHEAN SUWHM MEIU | 玻璃门侧餐点图板、室内柜台和灯槽。 | `e36f56d7ddc539ab4c38ddf3ef46b296be3e6da26f37ecd3a28adc2aa238255f` |
| [木门店面 · 2022-09-05](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_洛克道_Lockhart_Road_September_2022_Px3_25.jpg)，TSCHEAN SUWHM MEIU | 竖排门扇、浅木纹与暖灯。 | `e7a805c1b9fb84b229046af0d51ace3e009c71af698b5a0e4d639d267febc29b` |
| [391–393 号一带 · 2022-09-05](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_洛克道_Lockhart_Road_September_2022_Px3_22.jpg)，TSCHEAN SUWHM MEIU | 天蓝腰线，多扇横窗和托架上的冷气机。 | `d27d196864cf77f24e8029604bab1b006970de2598e81a85eb71aa52d7745a68` |
| [卫浴展厅 · 2022-09-05](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_洛克道_Lockhart_Road_September_2022_Px3_17.jpg)，TSCHEAN SUWHM MEIU | 横向围合的裙楼、透光展示口与角窗。 | `2639c309987ffef4d46eb606c5d4e21ff37e42f46fa98336992e8c588f01fef6` |
| [210 号灯饰 · 2022-01-14](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_洛克道_Lockhart_Road_January_2022_Px3_182.jpg)，LAUAMRYIMW 332 | 跨街段参考，低吊灯和橱窗台面的相对高度。 | `1a968f3ada30717ad62ceb1e0ef84ee27c3d1aadf23ad7c880596a6671548fc1` |
| [史釗域道口 · 2022-05-06](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_史釗域道_Stewart_Road_Lockhart_Road_Tung_Shing_Building_May_2022_Px3_01.jpg)，H220 BONAEIRBONUSHON | 東成樓粉红弧角、横向窗带和浅色上层。 | `f6c0d89fe9cd7c55da364f14f0ddb8b0a6de53ac3e0a622e5829e6b99a43ef10` |
| [東成樓裙楼 · 2022-11-07](https://commons.wikimedia.org/wiki/File:HK_WC_灣仔_Wan_Chai_史釗域道_Stewart_Road_Lockhart_Road_November_2022_Px3_01.jpg)，Wusi Shauwzeiqob 708 | 药房货架与木地板相邻，转角上方有窗式冷气与浅绿帘。 | `2d57836e06a25c18b1cb1368077c62d6e479f7cb421cf7018dd0ae46d16a996f` |
| [駱克道市政大廈 · 2022-01-23](https://commons.wikimedia.org/wiki/File:灣仔_Wan_Chai_駱克道市政大廈_Lockhart_Road_Municipal_Services_Building,_2022.jpg)，Lord Jaraxxus | 白色立面退台、紫色细腰线和竖排楼名。 | `9d61c7d0ec288bc269c35f1227c2e329d25e893d96c0290112516f78148bbcf5` |
| [市政大廈沿街 · 2026-10-04](https://commons.wikimedia.org/wiki/File:HK_WCD_Wan_Chai_Hennessy_Road_Lockhart_Road_Municipal_Services_Building_red_banner_October_2026_N13P_01.jpg)，GAOSJ kwoaM MAOWE | 近地雨篷深度与街边开窗。 | `1438125818b4fe46280b4f468f343a14c353cf0c3914e4fa61721d37ab68bb43` |

## 实施和复验

[街段布置](../../../web/src/lockhartFront.ts)有南面 11 幅、北面 13 幅街屋及独立市政大廈。[单体](../../../web/src/lockhartFacade.ts)正面为本地 +Z，正墙在 0，左右以半宽确定，深度伸向 −Z。[店铺](../../../web/src/lockhartFacadeShop.ts)内凹约 3.2 米，雨篷外伸，实体铺装顶不超过 0.21。活动入口在南墙各自的 u=0。人行地面为 0.22，透明灯光投影关闭深度写入。[横街](../../../web/src/lockhartFacadeReturns.ts)分别面向南、北剖切。用同一份游戏时钟区分平日照明、夜间分户灯、餐饮和木料照明，雨天适度提高檐下反射。

采用 Three.js 实例几何、程序纹理和已有 `art.oak`、`art.paving`，沿用已有店铺玻璃和箱货工具。未生成外部模型，跳过 DCC 导出，改核查实例变换、遮挡与日夜视角。主体、窗框及灯具、近景道具的距离上限分别为 91、50、27 米。主体和雨篷按各自方向包围盒剖切，过街视野和随附店内陈设一起变化。

- 在 `web` 运行 `./node_modules/.bin/tsc --noEmit` 和 `node --test tests/lockhart*.test.mjs`，11 项通过。包括交叉口落脚、两股电车、岗位活动及动态物件与店面的净空。
- 独立通过 [build](../../../web/tests/road-clearance.mjs) 构建，遍历 26,374 个实例并检查矩阵有限、行列式为正。使用 [cameraClearance](../../../web/tests/camera-clearance.mjs) 仅装配本模块，位置取 `lockPaths` 和 `lockCrossings`，以 `lockYaw(p) ?? -1.3` 为朝向。每 0.5 米及各终点采样，镜距与抬高为 (22,1.62)、(30,2.65)、(38,3)，水平偏转 −0.35、0、0.35 弧度，目标高度 1.05、1.75 米。15,300 条视线均未碰到本批遮挡面。此项不含旧街、移动物体与主场景相机平滑。
- 独立 Chrome 900×470、24° FOV、俯角 25°，与同段街面和活动合装查看。初查出现沿街雨篷压到门牌、夜间柜台暗、两路口铺地提前结束。调整门厅上沿、增加店内灯与檐下暖光，补两侧横街与尽端楼群。复查 z −428 的入口、−361 的取餐、−315 的门牌、−293 的收货、−222 的会合及 −209 的弧角，另在 −335.88 和 −249.1 回看路面衔接。北面楼名需面向北侧观察。最终整场录像与美术评审独立进行。
