# 车窗与码头 · 轮廓依据

核对日 2026-12-27，基线 `210c8ba`。本次复用项目已归档的 2026-12-25 香港 [Geofabrik](https://download.geofabrik.de/asia/china/hong-kong.html) 提取，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。道路与建筑数据沿用原许可。没有下载或重新分发参考照片，没有新增品牌授权。

## 输入与坐标

- [window-edges.json](../../../data/blocks/tst-canton-demo/window-edges.json)保留来源 SHA-256、way 编号和字段。沿用 [A21 投影](../../../scripts/build_airport_bus.py)，CRS84 先转 EPSG:2326，再以项目原点、街轴和 0.45 比例投影到游戏 XZ。此处的投影近似只用来定位沿岸可见物，尖沙咀近景仍采用既有街面和泊位坐标。竖向尺寸为美术值，缺失的层数记为 0，不用作高程。
- 海运码头 [1444260598](https://www.openstreetmap.org/way/1444260598)、太平洋会 [1443753442](https://www.openstreetmap.org/way/1443753442)、三号码头停车区 [583453339](https://www.openstreetmap.org/way/583453339) 为三组不同轮廓。长边确定局部轴，分别制作甲板、楼层、廊檐或车辆。152073851、152073809、152073864 定位港威一侧三处临水楼背。楼层节奏、屋顶设备、泊车和夜灯为设计。现有店招仍在原街侧。
- [尖沙咀泊位](star-tst.md)、[中环泊位](star-central.md)、[航线](star-ferry.md)和[港岛陆侧](island.md)提供跳板、路径、海堤、摩天轮与步行街区的相对位置。中环沿岸采用原有楼址的简化外壳。工作船、园艺、候船设施及其活动时间是游戏编排，不能用来推断真实航道、通行范围或班次。
- [机场巴士](airport-bus.md)、[青屿干线](lantau-link.md)、[竹篙湾](penny-bay.md)、[R8](resort-bus.md)与[进城沿线](flyover-city.md)提供道路、庭院、铁路、坡地与地块约束。机场与北大屿山选取 28 处建筑、屋面或停车场的最小外接矩形，按可见面简化。另取机场和口岸两个选区内 168 条没有桥隧或分层标记的支路和服务道路，仅作低位景物。外接矩形、灯杆、停车位和种植带均经过舞台化，未额外开放通道。
- 沿用[香港资料清单](../../../data/hong-kong/README.md)中的本地资料包作为旧范围参考。每次复算须传入上述固定版本的香港 PBF，脚本拒绝摘要不符的输入。源 PBF、现场图片及缓存不随此批次提交。

## 复算

在有 osmium、pyproj、shapely 的研究环境运行。去掉 `--check` 仅更新派生 JSON，不改手工几何。

```sh
python scripts/build_window_edges.py /path/to/hong-kong.osm.pbf --check
cd web
node --test tests/windowEdges.test.mjs
```

[本批实机与缺口记录](../../../docs/08-blocks/tst-canton-demo/window-streets.md)
