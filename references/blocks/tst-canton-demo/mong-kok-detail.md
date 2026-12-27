# 03 旺角雨中店面与楼上入口

核对日 2026-12-27。街廓、铺位与行人高差沿用[旺角档案](mong-kok.md)和[弥敦道档案](nathan.md)。WF-BLOCK 2.1 调用 WF-BUILDING 1.4、WF-PROPS 1.1。以 `dd7fae3` 开始，接续 `7a5da14` 验证。此次只重做可见立面和小品，保留道路、楼板与步行网。使用 Three.js 既有合批、像素画布与动态昼夜，不重跑地图提取、Unity 导入或静态烘焙。下列 SHA-256 对应核对图，Commons 取 500px 预览。原照片不分发，商标与标准字权利归各自所有人。

## 奶路臣街

- [龍豐门店目录](https://www.lungfung.hk/location/)列奶路臣街 6F、6G 地铺及通菜街 40–50 号地下连阁楼。周一至四 09:30–23:00，周五至日 09:30–23:30。游戏第 0 日为周一，开店前和关店后各用约 6.6 游戏分钟卷闸，闸片逐排收进门楣，完全关闭后停绘货架。假期例外未模拟。
- [门店官方图](https://www.lungfung.hk/wp-content/uploads/2025/08/018_shop.webp) `cf03b8d00df53ec2395b29e38a7268fe20206d697936ac8a323d97632595832a` 支持双开间、紫底红蓝标、品类栏、浅木檐灯、红垫和购物车。补用[旺角档案龍豐一栏](mong-kok.md)的 2025-10 店前图 `7f3ab04f558be528646ec66e7f986a632f69dbca6f6df56fe0b83aae5d7fe724` 和货架图 `fd321c109671b82cc63c1a1d3f157c9d946e40a3c9f6779a8c2d2a023985dd71` 核对纵列白架、金属挡条与黄价牌。包装用色块，不标具体售价。招牌背架、落水管接缝、卷闸型号和柜位深度为场景设计。
- 奶路臣街 17 号 [THE FOREST 商户目录](https://www.theforest.hk/tc/shop)核对 1/F 导览，101 ASICS、102–105 C.P.U.、109A Crocs、110–111 Starbucks、112 MIZUNO、113 StockX。[商场 101 详情](https://www.theforest.hk/tc/shop/detail/142)与[品牌门店](https://store.asics.com.hk/)均支持楼层与铺号，所列营业时间不同。未核实每铺面向，楼梯旁只列楼层导览，玻璃鞋铺没有指定品牌。模型采用约 11 至 21 时开门的楼层活动节奏。
- [2017 年夜景](https://commons.wikimedia.org/wiki/File:The_Forest_Night_view_201707.jpg) `ea7eb9ec965a201941f7cd09c4b77248ab3455a9dc3b1ede668e06c3acd1ea4d` 与[2019 年花园](https://commons.wikimedia.org/wiki/File:The_FOREST_roof_top_garden_201905.jpg) `a4a851a84d58926704c572e25120a8bc24406bf0c2deefcdccb9df22f8c3b6a0` 用于木格栅、玻璃退台、植栽及檐下光。沿用 3DPN 240022688/689 与 240022705/706 两组扶梯，入口在游戏高度 3.82 米，花园观景面 6.12 米。落点和门前退距随游戏镜头调整，上行时只切除遮帽的地铺招板。

## 信和至雅蘭

- [信和中心业主资料](https://www.kdc.com.hk/chi/hong_kong_property/properties_for_lease/11.html)核对弥敦道 582–592 号。[2014 年门口](https://commons.wikimedia.org/wiki/File:Sino_Centre_Entrance_201410.jpg) `ad8bbeab12716244fda049be93ecfeb88e3855282f22401a8389380b7dc41bfb` 与[2012 年全貌](https://commons.wikimedia.org/wiki/File:Sino_Centre_201207.jpg) `d11abb9368ea6df4de0db56c1e382b9274af1fec7e251903f5a2dc2d176308ba` 支持深石横门楣、圆标、金字、左侧扶梯和广告柱。依据历史照片替换旧版红色竖牌，现时装潢可能已有变化。
- [雅蘭中心](https://hanglungmalls.com/grand-plaza)和[外墙照片](https://n.oneday.com.hk/im/QDGErrzdynh.jpg) `28217e8c3187242e226f580c5e4812bdfa0b5088715994f1cf3f8f926952eddf` 参照竖肋与门面节奏。[2013 年办公大堂](https://commons.wikimedia.org/wiki/File:Grand_Plaza_Office_lobby_2013.jpg) `f35a053deddf13cf2ba9402783ed2b6e2ce985fcdb52762749846282493caa58`、[升降机指引墙](https://commons.wikimedia.org/wiki/File:HK_Mongkok_Grand_Tower_mall_interior_lift_box_signs_visitors.JPG) `9d72c52245d1b1df85940f97e87ba50299b5c67612ff9e6671680103953905ee` 仅用于门后玻璃、导览和排队设施的材质参考。临街入口按可见开间重排，保留既有商铺。两处门内均为有限纵深陈列，不增加可进入的室内路线。

## 复验

在 `web/` 运行 `node --test tests/mongKokFront.test.mjs tests/mongKok.test.mjs tests/nathan.test.mjs tests/argyle.test.mjs`，13 项通过，包括前后两周闭店时刻、卷闸收放、滴水与涟漪恢复、雨夜遮挡、上下层步道净空、车道和 D3 衔接。`tsc --noEmit` 通过。

Chrome 159，1152×648，周五游戏秒 31，检查 08 时晴、14 时晴雨、20 时雨。17 个机位含信和与雅蘭 6 处、龍豐到电脑中心 4 处、THE FOREST 前庭至花园 7 处，68 帧均跟踪到主角，浏览器无报错。前后对照发现龍豐反光面扩大剔除边界、上行招板挡帽、雅蘭站前树冠挡视线，分别拆开地面反光、按层隐藏近景牌、沿用街侧遮挡分组后复测。此记录只覆盖指定机位和联测，不代表美术终验。
