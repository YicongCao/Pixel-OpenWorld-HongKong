# 广东道南延与海港城 · 街侧核对和建模取舍

2026-12-27 香港时间核对，起始提交 `be3c632`。本批按 WF-BLOCK 2.1、WF-HD2D 2.1 浏览器分支、WF-BUILDING 1.4 及 WF-PROPS 1.1 执行街侧核查、旧照比对、分件建模和几何检查。[可编辑源码](../../../web/src/cantonSouth.ts)与[原段资料](README.md)及[北段](north-extension.md)衔接。运行画面、候车活动、车窗和整线通行测试归街区集成记录。

## 地理依据和游戏坐标

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，Geofabrik 2026-10-22 快照，ODbL。下列数字按[建筑](../../../data/hong-kong/osm/buildings.geojson)、[道路](../../../data/hong-kong/osm/roads.geojson)、[地点](../../../data/hong-kong/osm/pois.geojson)中对应图层的 `osm_id` 复查。地点仅辅助判断相对次序，当前店铺另以官方门店目录核对。

- 站点沿用[路线档案](../../../data/blocks/tst-canton-demo/tour-v1.json)的 EPSG:2326 沿路量距。南行为 +X，东为 −Z。按（里程 − 455.374）× 0.45 换算，[城巴北京道 001402 快照](../../../data/blocks/tst-canton-demo/transport-v1/stop-001402.json)对应站门 X 164.34。H2 与九巴 271 门位分开，九巴资料见[线路档案](kmb-271.md)。
- 建筑先按本段近似轴核对先后。以 (114.16861, 22.298966) 为参考点，将经度差 × 103056、向南纬度差 × 110745 记为局部米数 E、S，取 0.45 × (0.979 S + 0.203 E) 作沿街初值。海防道约 49.6 对齐旧街口 26.0655，北京道约 141.4 对齐 141.35。两点之间线性插值，之后沿初值取整。两侧楼体按路口、旧段端点和门面辨识度手工分配宽度。表中 X 仅为游戏区间，不用来反推地址或公交里程。
- [道路图层](../../../data/hong-kong/osm/roads.geojson)中的 102821113 是 layer 1 行人天桥。取 X 41.7 跨接新港中心与港威一侧，独立组 `Bridge · Silvercord – Harbour City`，桥底 Y 6.30。玻璃、梁距和净高均为设计。桥面未连接地面行走层。地面过街采用路线档案中 1169655223、1169655226、964906492 对应的 X −4、25、150，未将另一个投影接近的 1169655228 自动连为通路。

## 从北往南的街面

高度以人行面 Y 0.22 为基准。塔楼可见部分约 20 米，1881 商业平台约 10 至 16 米。结构、层高、室内陈列、颜色、门楣位置和材料均有简化。表内将照片可见特征与布景设计分开，只有部分楼身有同栋旧照。

| 东侧 X | 对应记录 | 采用的轮廓与取舍 |
| --- | --- | --- |
| 57.0655–88.7 | 新港中心 184760516、第一座 159324346 | 延续旧段第二座 159324350。分开波纹金属、银网和上层玻璃带，只题楼名。旧照店招未沿用。 |
| 88.7–93 | 1485907562、102821060 | 两段均为 layer −1 服务道。只做向内下降的车库入口、侧灯和百叶，坡度与开口为设计。 |
| 93–117 | 新太陽廣場 693737390、力寶太陽廣場 159324345 | [新地物业页](https://www.shkp.com/zh-HK/our-business/hong-kong-properties/shopping-malls/the-sun-arcade)与[商场联络页](https://www.thesunarcade.com.hk/contact.html)核对 28 号。浅石层檐、双门、悬吊灯篷和蓝玻璃。入口日轮为装饰设计，未根据旧资料挂免税店招牌。 |
| 117–122.4 | 693737392、693737393 | 两小面宽合为一组，采用凹进金属窗与侧排管道。未核实租户。 |
| 122.4–129.5 | 松鳳商業大廈 693737395 | 红砖、绿框窗、横肋和空调。钟面为橱窗装饰，未把历史地点 4848270230 当作当前门店。 |
| 129.5–136.9 | 693737396、海星大廈 693737397，地点 4848270229 | 两楼压在同一转角段。核对[英皇钟表珠宝官方店页](https://rolex.emperorwatchjewellery.com/en/rolex/contact-us/hk-tsim-sha-tsui-canton-road/)为广东道 4–8 号 Rolex 专卖店。采用金肋、绿底冠饰和深横窗，未断定店铺占满海星大厦或整个街角。 |
| 136.9–145.8 | 北京道 100126234，行人线 1169655218、111295914 | 两侧回折至 Z −24。北侧延伸金属窗墙和雨篷，南侧为园墙，远处立面只作背景，未还原香港朗廷酒店 159324344 全貌。 |
| 145.8–160 | 退界、短支路 102821046 | 园墙、棕榈和 X 155.8–160 的服务口为布景。避免把路口后方 225366636 的轮廓移到街边。 |
| 160–191.5 | 1881 Heritage 184553177、紧急出口 1420115199 | 首跨留封闭设备门，其余采用实心拱券、木百叶、吊灯、石栏和独立首饰橱窗。[物业历史](https://www.1881heritage.com/about.php?lang=en)说明前水警总部与商业活化的关系。后方主楼 2460795 与临街商业平台分开处理，本段只做沿街平台。 |
| 191.5–207 | 1049512154、1049512155，行人空间 605236404、梯级 1049512152 | 用退台、列拱、喷水池、石阶和植栽表现接近广场的空间。水景移入展示区，楼梯宽度、水池中心与灯位均为压缩设计。报时塔 184736525 投影约 X 214.6，留给后续段。 |

西侧 Z 17.5，建筑朝 −Z。[酒店服务指南第 30 页](https://www.marcopolohotels.com/getmedia/ea0dd384-2717-4694-b2dd-9a256964fc4b/HKH-Service-Directory-2024-%28E%29.pdf#page=30)及[海港城 2026 年 2 月商场平面图](https://www.harbourcity.com.hk/media/s_HC_ShoppingGuide_FEB2026_02022026_OP-compressed.pdf#page=1)辅助核对酒店和商场分区。店铺横向位置参考地点先后，未实测各铺占用的面宽。

| 西侧 X | 对应记录 | 采用的轮廓与取舍 |
| --- | --- | --- |
| −36.9–−19 | 港威商場 19760571、第 1 座 152073862 | 起段深色商场裙房、银蓝竖片和上层水平遮阳。 |
| −19–0 | 太子酒店 152073861 | 深棕门廊、成对内退大门、铜色灯檐。简化酒店入口位置。 |
| 0–24.5 | 港威北、南座 152073870、152073871，地点 4848291204 | [Hermès 商场目录](https://www.harbourcity.com.hk/en/shop/hermes/)与[店面介绍](https://www.harbourcity.com.hk/en/article/hermes-opens-the-largest-store-in-kowloon/)核对广东道入口、波状金属片和棕调，缩排为交错片带。 |
| 24.5–50 | 港威酒店 152073859 | 银蓝色雨篷、双层竖框和连桥接入位置。酒店门与对街车站各自定位。 |
| 50–77 | 世界商業中心 152073869，地点 4848291199 | 参考横向浅色百叶与青色金属栅。[Prada 广东道店](https://www.harbourcity.com.hk/en/shop/prada-canton-road/)核对品牌。 |
| 77–103 | 九倉電訊中心 152073867，地点 4848291200 | [Gucci 目录](https://www.harbourcity.com.hk/en/shop/gucci/)核对门店。体块以深铜格面、皮具陈列和百叶区分。 |
| 103–108、117–122 | 1443753424、1443753425、1443753444 | 前两个相近服务口合并成第一组，入口后封闭。 |
| 108–117、122–146、146–166 | 海洋中心 1443753403，地点 4848291202 | 三段共用长窗层带。北段尖肋，中段深铜棋格与[Louis Vuitton 店](https://www.harbourcity.com.hk/en/shop/louis-vuitton/)，南段浅青竖片与商场入口。 |
| 166–174 | 港威大道 1443753393、1443753443 及 1443753394 | 留出无顶车道口，车道深入范围未开放。 |
| 174–199 | 馬哥孛羅香港酒店 1443753382 | 棕金大堂、内退门廊和上层横窗。 |
| 199–203、203–207 | 行人线 1443753395、星光行 1169655254 | 保留铺石小巷与侧壁灯，末端只表现下一栋的入口边缘。 |

## 核对照片

下列为实际查看的 OneDay 物业照片，摄影者及拍摄年月未详。链接指向楼宇页与所核对的原图字节 SHA-256。资料用于辨认外观，不打包、转绘原图作贴图或视为现租户名册。店名字样为独立画布，皇冠用几何近似。程序字形、比例和颜色仍待实机核验，原照片、名称和商标权利归各权利人所有。

| 楼宇 | 照片可见特征 | 图像与 SHA-256 |
| --- | --- | --- |
| [新港中心第一座](https://www.oneday.com.hk/en_US/buildings/silvercord-tower-1/) | 浅色反光带、起伏金色竖肋及银色穿孔表皮 | [`a9d9858f83a10c2d30d165ee45579db8b3225337c4e2cd3d86fe22ad0d853ff0`](https://n.oneday.com.hk/im/iQSrYItLAcT.jpg) |
| [世界商業中心](https://www.oneday.com.hk/en_US/buildings/world-commerce-centre/) | 上层横遮阳板、青绿色竖向格栅及金色字 | [`ea0af4197700c96e10ea0ab934f2bc3f9ed19bd42c801f8bdd761d0e9f001c94`](https://n.oneday.com.hk/im/dhgj_UZbpcb.jpg) |
| [海星大廈](https://www.oneday.com.hk/en_US/buildings/pacific-star-building/) | 桃色包边、深横窗和转角金属面 | [`ed553e09f6e11c2b34011483b741843a2cf875395fe60914e8e1f6bccdef2ec1`](https://n.oneday.com.hk/im/ZozMqFYA_fb.jpg) |
| [力寶太陽廣場](https://www.oneday.com.hk/en_US/buildings/lippo-sun-plaza/) | 米色横檐、发光雨篷与蓝玻璃楼身 | [`907c3200fab17e46bde28fc97e4ac3a634c7a25eee573235bbf62e445e2a22e4`](https://n.oneday.com.hk/im/fpXfWEJjxjQ.jpg) |
| [松鳳商業大廈](https://www.oneday.com.hk/en_US/buildings/chung-fung-commercial-building/) | 砖红窄楼、绿窗框和浅色横纹表面 | [`4ce9a0bb7763a148b63a0092d587e6a47f15a172aa6dbf53e9d959b19da5546a`](https://n.oneday.com.hk/im/MJNZKACzSMH.jpg) |
| [海洋中心](https://www.oneday.com.hk/en_US/buildings/ocean-centre/) | 灰色长窗带与暖金格纹下座 | [`bab041b6a4921eb05eb215e4ed69f2e17ec3927839fb5b958400fe971e270975`](https://n.oneday.com.hk/im/PJiqhPTlelk.JPG) |
| [1881 Heritage](https://www.oneday.com.hk/en_US/buildings/1881-heritage/) | 浅色拱廊、平台石栏、中央水景和棕榈 | [`1248810733ffe45da806655c79b8a0f506edd8d2d0ea2f913d30dc1f9e6710c7`](https://n.oneday.com.hk/im/whMvSHWVzvb.jpg) |

## 几何与交接

复用 [Module 实例合批与地砖](../../../web/src/art.ts)和[立面材质](../../../web/src/facade.ts)。局部 +Z 朝向街道，西侧绕 Y 旋转 π，北京道北侧绕 Y 旋转 π/2。固定种子生成窗帘、金属、石面与陈列。拱券用程序挤出，其他部件使用基础几何和画布贴图。无 DCC 输入，跳过 FBX 导出、UV2 烘焙与 Unity 导入。店内、巷内、平台与桥面不提供行走面。

严格 TypeScript 检查与独立场景构建通过。以空画布上下文实例化 `cantonSouth`，逐个实例检查变换、包围盒、法线和三角面积。28 个根组、212 个实例网格批次、6,299 个实例，最大沿街宽度 31.6345 米。未见负缩放、退化面或同组同材质重叠的相同实例。人行面上 3 米内，东侧构件不越 Z −5.92，西侧不越 Z 17.42，北京道中段 X 137–145.7、Z −6 至 −23.99 留空。批次总数不代表裁剪后的单帧绘制次数。灯光、过街视锥、车窗遮挡、文字辨识和完整美术验收以实机结果为准。
