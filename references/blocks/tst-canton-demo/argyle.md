# 西洋菜南街北段、旺角站 D3 与惠丰中心

2026-12-27 核对。[港铁旺角站出口资料](https://exit.mtrmb.mtr.com.hk/stations/mok)把惠丰中心与 D3 对应。[港铁车站街道图](https://www.mtr.com.hk/archive/en/services/maps/mok.pdf)用于确认 D3、E2、E1 与弥敦道两侧的关系。[惠丰中心楼宇资料](https://www.rp.com.hk/building/Wai-Fung-Plaza-1002495)和历史街景共同核对建筑名。地点名用作导航，未据此指定当前地面商户。

## 原始位置和行人连接

从仓库内的铁路出入口候选、三维行人网络和建筑归档[离线提取](../../../scripts/build_mong_kok_backdrop.py)。OSM 经纬度先转 EPSG:2326，地政总署点直接读米制平面，按 harbour-links 投到同一舞台。来源指纹、各点坐标、地块编号和分部见[派生表](../../../data/blocks/tst-canton-demo/mong-kok-backdrop.json)。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。地政总署网络沿用[资料包说明](../../../data/hong-kong/README.md)。

- D3 的 OSM 节点为 `1277848672`，舞台投影 (−986.79, −218.21)。旧街区已有压缩车道，东侧入口行走点保持 X，移到 Z −221.65。
- 记录 `240007476/477/475` 和 `240006157`、`240007224/223` 和 `240006053` 构成两侧行人路。代码逐对核对端点、可用状态和双向属性。东侧走向 D3，西侧到惠丰中心。公众步道只在奶路臣街路口过街。
- 远景按 160 个建筑外包框生成。屋顶高度、窗灯、服务道路宽度、橱窗开合和卸货纸箱为游戏构图。近景另建门楣、分隔栏、站口侧柱与梯段、骑楼、设备和内退门厅。

## 历史照片

- [2022 年 5 月，亚皆老街 51 号附近入口](https://commons.wikimedia.org/wiki/File%3AHK_MK_%E6%97%BA%E8%A7%92_Mong_Kok_%E8%A5%BF%E6%B4%8B%E8%8F%9C%E5%8D%97%E8%A1%97_Sai_Yeung_Choi_Street_South_May_2022_Px3_51_Argyle_Street_MTR_Station_exit_and_entrance.jpg)用于核对钢框、出口牌和站名。检查用 500 像素缩略图 SHA-256 为 `a33dab99407d94c28ba4360265a72f9dcff590da05b33d2f7c920a0bb1efd645`。
- [2022 年 11 月，站口与惠丰中心夜景](https://commons.wikimedia.org/wiki/File%3AHK_MK_%E6%97%BA%E8%A7%92_Mong_Kok_%E8%A5%BF%E6%B4%8B%E8%8F%9C%E5%8D%97%E8%A1%97_Sai_Yeung_Choi_Street_South_%E4%BA%9E%E7%9A%86%E8%80%81%E8%A1%97_Argyle_Street_%E6%97%BA%E8%A7%92%E7%AB%99_Mong_Kok_MTR_Station_exit_n_%E6%83%A0%E8%B1%90%E4%B8%AD%E5%BF%83_Wai_Fung_Plaza_night_November_2022_Px3.jpg)用于核对相对位置、门头、街灯与路栏。缩略图 SHA-256 为 `9912afa7a8714f39773f23321f4d1f78b55ab2300d859b380756fcd25644a1f4`。

只保留检索地址和观察，照片未复制进游戏。站徽、建筑名及标记的权利属于各权利人。街区实施和运行记录见[旺角](../../../docs/08-blocks/tst-canton-demo/mong-kok.md)。
