# 尖沙咀海滨 · 梳士巴利道南侧

2026-12-27 香港时间核对。按 WF-BUILDING 1.4、WF-PROPS 1.1 的程序建模分支，在 [waterfront.ts](../../../web/src/waterfront.ts) 直接保留几何、材质、标牌和动画参数。无需 Blender 或外部模型。引用图片仅供比对，未打包或采样为纹理。名称、标志和原始资料权利各归权利人，代码许可不覆盖品牌和照片。整合与街区验收由 WF-SCENE 记录。

地理参考为 [建筑](../../../data/hong-kong/osm/buildings.geojson)和 [POI](../../../data/hong-kong/osm/pois.geojson) 的 2026-10-22 Geofabrik 快照，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。表中数字为对应图层的 `osm_id`。根据街侧和相对次序压缩编排，尤其把原处于南北不同深度的艺术馆和太空馆沿岸错开，跳过丽晶酒店等中间建筑，未将道路间距、方向、地籍轮廓或楼高当作实测值。

## 参照物及取舍

| 主体 | 依据 | 实施 |
| --- | --- | --- |
| 天星码头 14941145 | [海滨事务委员会的码头资料](https://www.hfc.org.hk/filemanager/files/TFKLN_20110531_ppt_item3b.pdf)、[旅发局双层码头介绍](https://www.discoverhongkong.com/tc/place-to-go/travel.guide-star-ferry-pier.html) | 白灰色低矮双层楼、绿色窗框、两翼连廊、高低坡道和旗杆。前地指示「天星小輪」「中環」「灣仔」为双语重排，未核实各闸口的当前左右次序。 |
| 天星小轮 | [营办者历史与船队说明](https://www.starferry.com.hk/tc/theCompany) | 双头船形、上白下绿、烟囱四星、两端驾驶室、外露座椅、救生圈、橡胶护舷。无船号、广告或售票功能。沿岸往返、起伏与尾流为环境动画，164 秒是程序周期。 |
| 九广铁路钟楼 37664321 | [古迹办图册](https://www.amo.gov.hk/filemanager/amo/common/download-area/pamphlet/clock_tower.pdf)、[历史说明](https://www.amo.gov.hk/tc/historic-buildings/monuments/kowloon/monuments_43/index.html) | 资料中的塔身约 44 米，避雷针 7 米。模型塔身缩至约 36 米，另设尖杆。红砖、花岗岩转角、三角窗楣、四个固定钟面、八角敞廊和圆顶分开制作。水池及棕榈移至西侧，钟盘时刻为构图安排。 |
| 香港文化中心 37664345 | [香港文化中心双年报外观](https://www.hkculturalcentre.gov.hk/en/hkcc/aboutus/reports/2014-2016_Biennial%20Report_eng.pdf)、[场地及鸟瞰资料](https://www.harbourfront.org.hk/hec/eng/meetings/doc/agenda090223/20090223_dhk_iqp_final.pdf#page=165) | 亮色面砖、弧形高墙、下沉曲线屋面与斜撑连廊。三色旗和前地展板是布景，未声称有实际演出。 |
| 香港太空馆 37664428、184731572 | [馆方建筑介绍](https://hk.space.museum/en/web/spm/about-us.html) | 西翼低层展馆与东翼蛋形穹顶并列。官网 23 米指内部投影幕，外壳另作游戏比例，未按该数字反推外径。 |
| 香港艺术馆 POI 10578103641 | [发展局翻新说明](https://www.devb.gov.hk/en/home/my_blog/index_id_373.html) | 以海浪为意象的折板单元，地面及上层玻璃带，三组展厅体量和屋面植被。折面按光线形成明暗，省略展品及室内。 |
| K11 MUSEA 1044263638 | [官方地址](https://www.k11musea.com/en/visit/)、[幕墙设计方第 47 页](https://inhabitgroup.com/wp-content/uploads/2024/05/IN-PSW-MU00302-ProfileSelectedWorks-HKMacau.pdf#page=47)、[建筑师的 Victoria Dockside 介绍](https://www.kpf.com/project/victoria-dockside) | 主要表现裙楼。石灰岩色板面、种植墙、凹入玻璃、铜色收边、西侧入口与屋顶花园。西侧圆环和玻璃温室按游戏尺度设计，未复刻完整上盖酒店及住宅。 |
| 星光大道 | [政府绿化专栏](https://www.greening.gov.hk/en/greening-landscape/landscape-corner/index_id_6.html)、[营办方介绍](https://www.avenueofstars.com.hk/en/about-aos/) | 四处绿荫花架、长椅、木色扶手、铜色纪念牌及救生圈。栏杆随游戏岸线拉直，四条通道处留空。未复制演员掌印、人物、角色或雕塑。 |

馆名、K11 MUSEA 与天星小轮标牌按可见距离分别绘制为透明或带底色的独立面片，字形取系统字体，安装位置、颜色和字距为游戏设计。前地铺砖复用项目原有 `art.paving`，其余砖缝、石面、表盘由程序生成。

## 接入与检查

+X 向南、−Z 向东，地坪 Y=0.22，水面 Y=−0.65。各根对象接近建筑中心，地标使用局部 +X 向东、+Z 向海。下表是实际合批实例的包围盒，单位为游戏米。除天星小轮与尾流，各组为静态外观。

| 组 | X | Z |
| --- | --- | --- |
| 天星码头 | 247.80–284.20 | 51.09–78.03 |
| 钟楼 | 266.86–275.14 | 9.86–18.14 |
| 水池与前地 | 247.70–280.30 | 19.55–35.45 |
| 文化中心 | 251.01–280.99 | −81.24 至 −4.76 |
| 太空馆 | 250.80–279.20 | −123.74 至 −85.01 |
| 艺术馆 | 249.16–280.04 | −179.93 至 −134.07 |
| K11 MUSEA | 252.20–281.80 | −278.46 至 −193.54 |
| 星光大道花架 | 273.92–281.08 | −311.01 至 −282.75 |

单独在 Node 中遍历每个实例，应用根矩阵与实例矩阵后检查正行列式及走廊相交。十段栏杆在 X=295.73–296.13。X=247–299 范围内，Z 的 2–9、42–50、−132 至 −125、−191 至 −183 四条走廊均留空。Chrome 另检查钟楼、各馆、K11 两侧、码头、花架、小轮九个单景机位。游戏道路、海面及人流由街区负责，单景测试未覆盖整条游线。
