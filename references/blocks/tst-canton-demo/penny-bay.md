# R8 竹篙湾公路、神奇道及环湖背景

2026-12-27 核对。F8 调查起点 `8d36ac9`，与 A21 交接基线 `ded3ac7`。按 WF-BLOCK 2.1 执行，调用 WF-HD2D 2.1 的 Web 分支、WF-BUILDING 1.4、WF-PROPS 1.1 和 WF-SCENE 2.1。此次以巴士乘客及湖边步行视点为准，复用 [度假区](resort.md) 的棕榈、码头、船艇和像素行人。新增景物为程序几何，无须照片贴图、离线烘焙或 Unity 导入。未制作园内角色、游乐设施及主题图案。

## 位置与来源

以 [R8 派生线路](../../../data/blocks/tst-canton-demo/resort-bus.json) 对照 [OSM 关系 6896285](https://www.openstreetmap.org/relation/6896285)。道路位置和坡度统一读 `resortPoint(s)`，s 表示归档线的水平里程。两方向在桥上分别经过轨道，行动路线只取已有的路面、出口和换层边。环湖背景不开放玩家导航。

采样来自 2026-12-25 [Geofabrik 香港 PBF](https://download.geofabrik.de/asia/china/hong-kong.html)，SHA-256 为 `18d1953d00d87d316c9161b23215e33b310bbb657f1b6fc0f86de5872daf17d9`。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。经纬度从 OGC:CRS84 转 EPSG:2326，沿用 `build_airport_bus.projection` 的原点、旋转、0.45 比例及 X −5.4、Z +11.09 的平移。+X 向南，−Z 向东。Y、植被株距、建筑和桥底高度均为游戏值。

| 位置 | 依据和观察 | 本次实现 |
| --- | --- | --- |
| 神奇道及公路坡地 | [土木工程拓展署 2004 年报，第 39、40 页](https://www.cedd.gov.hk/filemanager/environmentalreport/eng/upload/1/en2004.pdf#page=10) 记载主要道路选用大冠乔木、花卉及园林山丘。参照 [神奇道近竹篙湾公路](https://commons.wikimedia.org/wiki/File:Magic_Road_near_Penny%27s_Bay_Highway.jpg)、[公路近北大屿山公路](https://commons.wikimedia.org/wiki/File:Penny%27s_Bay_Highway_near_North_Lantau_Highway.jpg) 的场景范围及 [度假区现场索引](resort.md)。 | 14 块林地、13 条崖线，种植带分 39 游戏米一段。高架前保留湖面视窗，弯位加低矮花带，坡地以岩面、排水带和植被分层。树种组合、坡度、色彩和局部退界为画面设计。 |
| 迪欣湖 | [发展局步行图](https://www.greening.gov.hk/filemanager/greening/en/content_132/Stroll_Along_Inspiration_Lake-Leaflet_in_Chinese.pdf) 与 [地区介绍](https://www.gohk.gov.hk/tc/spots/spot_detail.php?spot=Inspiration+Lake+Recreation+Centre)。OSM 湖体 31858183、岛 119860700、码头 953270482–484 和 953271808、屋顶 164315220。 | 完整湖体挖岛洞，湖水 Y −0.404。沿 100781816、164315232、164315248、100439320 连成环道，保留活动中心的既有步道和船艇。新增远侧步道由 (−2023.25,5793.13) 至 (−2054.72,5878.9)。访客按时段和雨况稀疏，灯和伞随之切换。 |
| 竹篙湾发电厂 | [中电厂址和机组资料](https://www.clp.com.hk/en/about-clp/power-generation/pennys-bay-power-station) 和 [香港社会发展回顾项目历史影像](https://www.hongkongheritage.org/nodes/view/19637)。场地 160085555、厂屋 164315204、208、213，烟囱 1414105208–210。 | 只做车窗可见的三支烟囱、浅灰厂屋、储罐和围墙。岸边旧照仅作轮廓参考，沿线采用现有填海后道路及林地。阴澳泵房一带采用 449054276、449054277，向 +Z 退 3.5 游戏米避开桥缘。 |
| 公路下的港铁 | 运行线 31975849、636569538、636569539、219997166，侧线 636569540、220247469。其中两段有覆盖物标记，公路跨越处以现有桥面表现。 | 以伸入山体的隧道口、弯轨、枕木、接触网和四节短车表示地面线。列车跟随转向架弦线，使用矩形窗和深蓝腰线。发车节奏配合游戏中的 R8 行程，非港铁运营班次。 |

## 生成及复验

在仓库根目录运行，脚本依赖 osmium、pyproj、shapely。移除 `--check` 只重建 [penny-bay.json](../../../data/blocks/tst-canton-demo/penny-bay.json) 中的 57 个 OSM 对象，保留人工调整。PBF 与浏览器截图存于本地忽略目录。

```sh
python scripts/build_penny_bay.py /path/to/hong-kong.osm.pbf --check
cd web
./node_modules/.bin/tsc --noEmit
node --test tests/pennyBay.test.mjs tests/resortRoad.test.mjs tests/lantauLink.test.mjs tests/resort.test.mjs
```

- `pennyBayLayout.ts` 将两条实驶曲线、转乘站两侧、湖盆和铁路投影到共享山坡。`lantauLinkTerrain.ts` 将旧远景 Z=6070 的截面改到北岸瓦片 Z=6065，两侧降至 Y=−0.39，不沿人工分界挤出海堤。原先 X=−1880 的边墙曾穿入幻想道。两块地形使用同一段平坦边线，保留各自的山体采样精度。
- `pennyBay.test.mjs` 检查派生散列、岛在湖内、道路中心左右各 8 游戏米的净空、两端转乘站的地形净空、度假区步道和斜坡、四席的跟拍中心视线及正负 20° 转角。另检验共享边坐标、双向列车车身、桥面、桥墩及跨线位置。完整车体、后视镜和道路承托由 `resortRoad.test.mjs` 联合检查。
- Chrome 1024×576 复核公路侧窗、坡地和湖岸。首轮发现北岸山体边界悬空、隧道口回填切到高架、道旁护坡成直墙。分别统一接缝、按双向道路距离约束土方并重做岩层，复查原视点。Chrome 1152×648 检查游戏乘客视角，往转乘站 s≈1015–1045、往湖 s≈7835 可见桥下列车，s≈948、987 可见山脚和湖岸。未验证全部自由镜头，建筑细部和沿线美术仍待用户验收。
