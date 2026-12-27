# 女人街 · 手袋档样件

2026-12-27 香港时间核对。[旺角的一场雨](../../../docs/06-production/city-next.md)从 `dd7fae3` 开始，按 WF-BLOCK 2.1 第 0–2 步、WF-HD2D 2.1 浏览器分支、WF-PROPS 1.1、WF-BUILDING 1.4 及 WF-SCENE 2.2 的单件检查执行。复用[旺角街区](mong-kok.md)的交通、街道、透视和人物小样。只替换一个已分配的卖货位置，不提取新道路、制作新角色或进行 Unity 烘焙。实景图片均只作观察，未贴图或随项目再分发。

## 位置、时段和实景

[运输署](https://www.td.gov.hk/tc/transport_in_hong_kong/pedestrians/pedestrianisation/mong_kok/index.html)列部分时间行人专用的通菜街范围为亚皆老街至登打士街。[香港旅游发展局](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-ladies-market.html)和[文创产业发展处电影推广服务科 601 号拍摄场地](https://fpf.ccidahk.gov.hk/tc/location/detail.php?id=601)支持服饰、手袋、配件及两列摊档。游戏段在奶路臣街与山东街之间，沿用 OSM 102640459 和[三条步道](../../../web/src/mongKokLayout.ts)，东排向西面对主购物通道。地图没有将一名手袋档主定位到第几个摊位。本样件是该街所见类型的组合，不冠真实摊名。

- 食环署对油尖旺区议会的[2019 年回复，第 59 页](https://www.districtcouncils.gov.hk/ytm/doc/2016_2019/en/committee_meetings_minutes/FEHPWC/YTMDC_FEHPWC_Minutes_20th_mtg_23.5.2019__e.pdf#page=59)提到通菜街朝行晚拆、货物及摊架在营业时间外离场，以及搬运小车和夜间存放地点。[2023 年回复，第 44 页](https://www.districtcouncils.gov.hk/ytm/doc/2020_2023/tc/committee_meetings_minutes/FEHPWC/YTMDC_FEHPWC_Minutes_22nd_meeting_5.9.2023_TC__.pdf#page=44)亦列出 12:00–23:00。电影推广服务科列常见营业时间 12:00–22:30。资料各有时间和用途。游戏中 12:00–12:06 搭档、12:06–22:30 陈列、22:30–23:00 收车，场外只留地面痕迹。当前个别牌照的核准时间未知。
- [食环署小贩摊档规格](https://www.fehd.gov.hk/tc_chi/pleasant_environment/hawker/hawker_construction_spec.html)的带篷带电朝行晚拆类型列金属支架、半身储物箱、灭火器及收市移离要求。造型参考档高 2.5 米及储物箱 1.25 米的上限。模型以手推式半身柜承托台面，卷闸位于柜子正面，夜间架、柜和货一起移走。卷闸做法、接缝细节、车轮、挂钩、档位及排水口位置均未实测，不能作为施工或安全说明。

下表为实际查阅图像和文件 SHA-256。政府照片未注明拍摄时间，不能据此分配具体街侧。Commons 使用 960 px 预览，作者及原图授权见链接。

| 图源 | 观察 |
| --- | --- |
| [电影推广 601b](https://fpf.ccidahk.gov.hk/common/images/location/00601/00601b.webp) · `f79e2345ba816e49ef4a145c71bef8f18f98244ba2c2794ac9fda8f7212d1260` | 面向街内，右边手袋层叠悬挂，前排低台与侧面竖架。 |
| [601d](https://fpf.ccidahk.gov.hk/common/images/location/00601/00601d.webp) · `d3a70cf85d89c830ad22c1a33fbc70bc98ce48f2fe7e3089941dde5bbdd9aed5` | 由横街望进双排档，蓝白篷布，近地面摆旅行箱。 |
| [601e](https://fpf.ccidahk.gov.hk/common/images/location/00601/00601e.webp) · `2f84f7ecfc0c128e4e6d02a28c58e6fde6a11cde88766f67541f7c6b011fddbf` | 仰看篷下细杆、折角、横向扎带与吊灯。 |
| [601g](https://fpf.ccidahk.gov.hk/common/images/location/00601/00601g.webp) · `95cebdbbebe6eedf244950bbdcff7f9741922b8b18b7d97dab598956ce8f4d71` | 蓝白侧布、竖向格架、细杆及内退的小件陈列。 |
| [Honelongra，2012-10-29，通菜街手袋夜档](https://commons.wikimedia.org/wiki/File:HK_Mongkok_Tung_Choi_Street_night_stall_handbags_Oct-2012.JPG) · CC BY-SA 3.0 · `b59b758fdf93892c65aece12577c0c7ed89d9795b16f916873f38d396ff4e484` | 暖色、青蓝、深紫袋身与下层钱包呈密集色块。只取陈列逻辑，不沿用具体商标或商品图案。 |
| [Halkam Luia，2022-05-07 09:36，通菜街](https://commons.wikimedia.org/wiki/File:HK_MK_旺角_Mong_Kok_通菜街_Tung_Choi_Street_女人街_shopping_zone_May_2022_Px3_26.jpg) · CC BY-SA 4.0 · `6481d32e736e310886ccd4c9c3268a997590a9e89abb15ea3972189705c25987` | 早市篷布、散放支架及划线，卷闸本身位于后方店铺。 |
| [Halkam Luia，2022-05-07 12:21，通菜街](https://commons.wikimedia.org/wiki/File:HK_MK_旺角_Mong_Kok_通菜街_Tung_Choi_Street_女人街_shopping_zone_May_2022_Px3_58.jpg) · CC BY-SA 4.0 · `d88730c5a3464603a3df56b01c2b32dbb15ebd5b17e5d36ddc07c966f9ce825a` | 同街另一档仰视金属横杆、钩挂区及篷边。 |

## 模型与位置合同

[锚点](../../../web/src/stallLayout.ts)和[程序模型](../../../web/src/marketStall.ts)为可编辑源。原 `mongKokMarket` 的 side = −1、j = 4 档中心 X −929.946、Z −245.908，档口朝 +Z，地面 Y 0.22。篷宽约 3.64 游戏米，卷柜、支脚和凹入货架全部在主街可走带之外。玩家位于背后支路且与档重叠时只切掉上层，保留下层托盘、价格夹和活动柜。两种价卡 `$38`、`$88`、四只不同几何的手袋与颜色均为游戏编排，未挂未核实的品牌。

- 两个活动柜带轮、带滑片的收纳格和卷闸。搭拆期保留捆扎篷杆，撤场后隐藏柜体。空挂架后有暗色格网，两侧垂直条架，上货区与矮台钱包分离。
- `marketStall(parent)` 返回 `(p, yaw, time, open, rain, stock, packing=false)`。雨量 0–1 令篷缘绕后梁下降、撑杆缩短、角布落下。雨水由左端缺口落到坑渠盖，一批实例按绝对时钟重算。灯条、价卡和受灯光照亮的袋面单独着色，无新增点光。
- `marketBag(parent, index)` 的枢轴在提手顶部。四个挂点世界 Y 2.085、Z −245.586，X 按档心偏移 −1.095、−0.365、0.365、1.095。货量 0–4 来自外部任务记录。携带中与上架后的手袋调用同一份几何，档口自身不推进游戏时钟或重置档案。静态小钱包不计入四件到货。

## 独立验收

在 web 执行 `node --test tests/marketStall.test.mjs`。[三个测试](../../../web/tests/marketStall.test.mjs)覆盖撤场、搭档、空架与上货重放，雨量五档的篷边、落点和挂件可见性，三带行走、摊主 1.99 米净空以及 20、27、36 米镜头的原角和 ±20° 白帽及躯干视线。首轮最大雨量下角布干涉摊主头顶，收短后重新通过。可见批次上限 24，水滴一批。不将实例数等同于绘制调用数。

另用独立 Vite 预览和 Chrome 在 1152×648 观察未加后处理的晴、雨、空架、收架、撤场、两侧巷道及手推车进场。修复柜内暗板挡住卷闸、雨夜袋面难辨及切开前景时矮台货物消失。最终版在相同视距另需验证搬货时人物遮挡、存档、完整后处理和玩法。此记录只证明样件已自查，未作用户美术验收。
