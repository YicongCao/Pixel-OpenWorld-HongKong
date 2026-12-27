# 05 · 尖沙咀天星码头往中环上层

2026-12-27 核对。取证与建模从 `a96933c` 开始，合装基线 `cec645e`。采用 WF-BLOCK 2.1 的选段、地理与实景核查，WF-HD2D 2.1 的 Web 场景路径，WF-BUILDING 1.4、WF-PROPS 1.1 分开制作站房与活动接船设施。按 WF-SCENE 2.3、WF-ITERATE 1.0 联测层高、门、船身和相机。沿用既有角色图集和海滨网格，无新角色、外部模型、Unity 导入或全区数据提取。主线见[两岸与船舶](star-ferry.md)，对岸见[中环七号码头](star-central.md)，旧地景见[海滨](waterfront.md)。

## 上层入口与实际方向

[天星小轮](https://starferry.com.hk/tc/service)将中环线票价分上、下层。按[地政总署三维行人道路网](https://portal.csdi.gov.hk/csdi-webpage/dataset/landsd_rcd_1637222018065_52265)与两条航线的岸端分辨方向。中环在项目较小 X 侧，湾仔在较大 X 侧。上层结束位置须和相应航线相邻，不能只按进站时的屏幕左右判断。

在[仓库 3DPN 选区](../../../data/hong-kong/pedestrian/paths-hk1980.json)按 `paths[].properties.PedestrianRouteID` 取 `geometry.coordinates[0]`，选区 SHA-256 为 `57bbf57b31e1cda41423e6bbffbab89d87d25d3f41056652561b29ab0b46ba0b`。下列路段均为 `Direction=0`、`Enabled=1`。横向沿用[港湾投影](../../../scripts/build_harbour_links.py)的 `stage` 及[基准参数](../../../data/blocks/tst-canton-demo/harbour-links.json)。EPSG:2326 东北米减原点 (835416.617,817781.248) 得 e,n，θ 为 9.275097°。此处 X 大于 227.26，故 X=0.45(e sinθ−n cosθ)+0.20，Z=−0.45(e cosθ+n sinθ)+11.09。点位取两位小数。第三列中的高程保留 HKPD 米。

| 路段 ID | 作用 | 项目 X,Z 与原始高程 |
| --- | --- | --- |
| 240022609 | 梳士巴利道至站口 | (252.73,46.22,3.72) → (255.11,50.17,3.32) |
| 240022613、240022615 | 地面 240000070，北侧分支 | (255.11,50.17,3.32) → (256.45,52.24,3.32) → (253.84,53.85,3.32) |
| 240022617 | 楼梯，FeatureType 12 | (253.84,53.85,3.32) → (246.75,58.20,8.32) |
| 240022611 | 上层 240000071 | (246.75,58.20,8.32) 经 (243.86,59.97,8.32) 至 (257.53,75.12,8.32) |
| 240022616、240022618、240022612 | 另一支楼梯与廊道，保留作方向对照 | 从地面分支经 (259.74,50.34,3.32) 上至 (267.61,45.79,8.32)，抵 (279.91,55.29,8.32) |

[Geofabrik 香港](https://download.geofabrik.de/asia/china/hong-kong.html)快照为 2026-12-25T21:21:35Z，PBF 校验值与[主线档案](star-ferry.md)相同。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。按 way 节点顺序复核如下。

- [中环线 224759247](https://www.openstreetmap.org/way/224759247) 的尖沙咀岸点 6980052498 为 (259.59,74.84)，距 240022611 末端约 2.08 游戏米。[湾仔线 4187007](https://www.openstreetmap.org/way/4187007) 的 6980052447 为 (282.30,60.19)，接近另一侧。
- 进站经 111298952、1117587183、[1118626559 上楼梯](https://www.openstreetmap.org/way/1118626559)、1118626558、111298959 至[验票闸 4515466542](https://www.openstreetmap.org/node/4515466542)，投影约 (256.48,77.00)。续沿 1117587248、[745737123 候船廊](https://www.openstreetmap.org/way/745737123) 至 10221405340。往远端后折回，依次经 1117587246、[1117587234](https://www.openstreetmap.org/way/1117587234)、1117587242 和[横向短桥 1117587245](https://www.openstreetmap.org/way/1117587245)抵船舷中门。
- 下船后向另一端折回。[1117587238](https://www.openstreetmap.org/way/1117587238) 有 `incline=down`、`repeat_on=0;1`，1117587185 和 1117587236 标 `level=0` 且在两层重复，1118626539 标 `level=1`，另有[单向下楼梯 1118626537](https://www.openstreetmap.org/way/1118626537)。这些资料支持分向和廊道次序，不能据平面共点确定具体楼面高程或跨层通行。地图中的活动桥属性亦不足以确定铰链尺寸。

## 实景取样

[海滨事务委员会 2011 年 5 月方案图](https://www.hfc.org.hk/filemanager/files/TFKLN_20110531_ppt_item3b.pdf#page=12)第 9–12 页用于对照两个斜翼与有盖入口的相对布局。PDF SHA-256 为 `40cb297b7814fac4b732c5f2766ce618371a5184f91a68e11d04844aac895a79`。不据拟议方案确认现时商户或升降设施。下表为 Commons 图片页与所看缩略图的 SHA-256 前 16 位。历史照片只用于提炼形体、颜色和设施关系，不随仓库分发图片。标记与名称权利归原权利人。

| 图像 | 宽度与校验值 | 采用范围 |
| --- | --- | --- |
| [码头外墙](https://commons.wikimedia.org/wiki/File:Tsim_Sha_Tsui_Ferry_Pier.jpg) | 960px 9427559758796cfb | 浅色楼层横带、深绿色窗格、海面黑桩 |
| [泊船外观](https://commons.wikimedia.org/wiki/File:Tsim_Sha_Tsui_Star_Ferry_Pier_and_a_star_ferry.jpg) | 500px e27c4af9f57c650d | 临水翼、船舷和层间比例 |
| [2012 年湾仔入口](https://commons.wikimedia.org/wiki/File:HK_TST_Star_Ferry_Piers_Logo_n_upper_deck_entrance_5-Dec-2012_to_Wan_Chai.JPG) | 960px fc0cc26db3a0e3eb | 星徽、浅色底板与蓝色吊牌的相对位置，非中环入口站位 |
| [有盖行人通道](https://commons.wikimedia.org/wiki/File:HK_TST_Star_Ferry_有蓋行人通道_Covered_Walkway.JPG) | 960px 613d2d2057da4ad9 | 中环上层入口中英文字样与蓝底白字 |
| [中环楼梯](https://commons.wikimedia.org/wiki/File:HK_TST_Star_Ferry_Piers_stairs_to_Central_Dec-2012.JPG) | 500px 64c393f5e731dbb5 | 绿色梯段与黄色踏步前缘 |
| [2021 年验票设施](https://commons.wikimedia.org/wiki/File:HK_TST_尖沙咀_Tsim_Sha_Tsui_梳士巴利道_Salisbury_Road_天星小輪碼頭_Star_Ferry_Pier_pay_gates_July_2021_SS2.jpg) | 500px 604b459c1e952243 | 成排金属机柱、验票读头与侧方值班窗 |
| [2020 年候船厅](https://commons.wikimedia.org/wiki/File:HK_尖沙咀_Tsim_Sha_Tsui_天星小輪碼頭_Star_Ferry_Piers_interior_waiting_zone_evening_March_2020_SS2.jpg) | 500px a513e352d6f98c40 | 绿色座椅、通风窗和悬吊式请稍候灯牌 |
| [候船队列](https://commons.wikimedia.org/wiki/File:Tsim_Sha_Tsui_ferry_boarding_1.jpg) | 500px f915a829d3efc3de | 候船闸前人群和放行范围 |
| [2021 年靠岸斜道](https://commons.wikimedia.org/wiki/File:HK_TST_尖沙咀_Tsim_Sha_Tsui_梳士巴利道_Salisbury_Road_天星小輪碼頭_Star_Ferry_Pier_gangplank_July_2021_SS2_01.jpg) | 500px ff6f7cc036bb3c51 | 红色斜坡、金黄色防滑带和侧栏 |
| [2021 年警告牌与闸门](https://commons.wikimedia.org/wiki/File:HK_TST_尖沙咀_Tsim_Sha_Tsui_梳士巴利道_Salisbury_Road_天星小輪碼頭_Star_Ferry_Pier_gangplank_n_warning_sign_July_2021_SS2_02.jpg) | 500px bac33a16d0d0444f | 绿色闸门、黄色交叉地线 |
| [2021 年同组照片](https://commons.wikimedia.org/wiki/File:HK_TST_尖沙咀_Tsim_Sha_Tsui_梳士巴利道_Salisbury_Road_天星小輪碼頭_Star_Ferry_Pier_July_2021_SS2_02.jpg) | 500px 65784411a26eaae0 | 可见往湾仔指示，因此不据同组照片为中环编闸号 |
| [登船走道](https://commons.wikimedia.org/wiki/File:Tsim_Sha_Tsui_Ferry_Pier,_boarding_walkway_%28Hong_Kong%29.jpg) | 500px 4f13c426cfa42f2c | 岸侧分隔与斜坡相接 |
| [岸船接驳板](https://commons.wikimedia.org/wiki/File:Shoregangway,_Tsim_Sha_Tsui_Ferry_Pier_%28Hong_Kong%29.jpg) | 500px e410363df1d7dc45 | 中门、横向短板和栏杆的衔接 |

## 现场依据与游戏调整的边界

[布局](../../../web/src/starTstLayout.ts)单独保留 16 个投影点 `surveyedTstCentral`，按尖沙咀出发倒排。行驶按[航程](../../../web/src/starSailing.ts)处理，靠泊作以下调整。

- 保留旧海滨观景点 (265,46) 和沿街通道。经 (255.11,46) 接地面廊道，前地铺平成 Y=0.22。楼梯沿 240022617 两端，游戏抬升五米至 Y=5.22，28 级、扶手位置和上部平台按压缩横距配合人物。搭船和抵达共用这段楼梯。现场另有出口楼梯，本段在回程验票机外汇流，只建一段双向楼梯。没有建立轮椅通行保证或下层换上层的路径。
- 原岸线铺到 Z=84。保留 36.43 米船长和既有步道，将船心外移至 (267.04,104.60)，航向 −0.83 弧度，+u 指向中环，+v 指向站房，开门侧 +1。将上层长廊延至 (246.75,96.70) 后转入斜翼，站内相应延长。运营商未提供船心、闸距、潮位、斜率实测值。
- 进站经闸外厅 (245.485,101.005) 到候船点 (266.803,120.211)。候船闸 (265.989,117.053) 后从 +u 方向沿固定红坡下行，中央平台 Y=2.95，跳板从 v=7.95 伸至 4.30。舷门 (263.867,107.502) 对齐[上层中门](../../../web/src/starVesselLayout.ts)。下船由 −u 另一坡上行，从闸机侧方离开。厅内验票机为布景，自动登离船范围始于候船点，平时不可步行越过候船闸。跳板转轴、闸门平移、放行灯及 14 名候船与穿行角色均为游戏安排。
- [站体](../../../web/src/starTstHouse.ts)、[靠岸设施](../../../web/src/starTstLanding.ts)、[标志与零件](../../../web/src/starTstParts.ts)和[分层与活动](../../../web/src/starTst.ts)独立生成。[旧水岸](../../../web/src/waterfront.ts)默认保留钟楼、文化设施和星光大道，停用原封闭码头及观景船。需要比较历史版本时，只在不调用新站和新船的场景中用 `waterfront(scene,art,true)` 取回旧动画。

## 验证与遗留

在 `web` 运行 `node --test tests/starTst.test.mjs tests/star-ride.test.mjs tests/city-life.test.mjs`，本批 13 项通过。[码头专项](../../../web/tests/starTst.test.mjs)覆盖钟楼往返、两层分离、上下船与旧步道支撑、收桥联锁、正反航程距泊位 90 米内每 0.1 秒的船体包络检查，以及步行和上下船两种镜头各三个方向的白帽射线。岸景裁剪距离 735 米，另检 665 米处保持显示。

Chrome 合装图 `take-14` 暴露红坡下行时，包含坡道开口的整块包围盒会连同地板与桩柱切除，造成视觉上的乘客悬空。`take-109` 暴露归岸时檐口压住上部视野。已保留承重层和中央平台，拆分两侧拱架、弧形端墙、验票机、长椅与扶手的剔除范围。再以同侧登离船近景检查坡道、跳板和回程厅，白帽与脚下支撑均可见。船舷外的檐口仍会随取景进入画面上缘。独立场景和几何测试不替代双岸联测与美术验收。
