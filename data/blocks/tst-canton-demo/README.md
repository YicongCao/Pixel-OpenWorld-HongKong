# 广东道 demo 数据

[太子至深水埗步行线](ssp.json)及[来源](../../../references/blocks/tst-canton-demo/ssp.md) · [城门河至大围步行线](taiwai-walk.json)及[来源](../../../references/blocks/tst-canton-demo/taiwai.md)

机场接机大堂 B、迪欣路和湖区入口 · [air-lake.json](air-lake.json) · [来源及复算](../../../references/blocks/tst-canton-demo/air-lake.md)

浅水湾两侧车站、梯道和海旁 · [repulse-walk.json](repulse-walk.json) · [来源及复算](../../../references/blocks/tst-canton-demo/repulse-walk.md)

沙田公园、沥源桥和大围方向比选 · [sha-river.json](sha-river.json) · [来源及复算](../../../references/blocks/tst-canton-demo/sha-river.md)

旺角东、太子站外和花园街支路 · [prince-walk.json](prince-walk.json) · [来源及复算](../../../references/blocks/tst-canton-demo/prince-walk.md)

[会展、金钟与中环](north-walk.json) · [来源与复算](../../../references/blocks/tst-canton-demo/north-walk.md)。原 68 与 99 段调查、添马平台回绕、海边支线、夏悫道室外绕行分别保留。开放进度见[计划](../../../docs/06-production/map-expansion.md)。

[波斯富街至菲林明道步线](lockhart-walk.json) · [骨架详图](lockhart-walk.svg) · [原始来源与复算](../../../references/blocks/tst-canton-demo/lockhart-walk.md)。118 段原始行人路径与 45E 站岛接驳分开，保留香港 1980 方格网与高程，未替换游戏坐标。

[红磡户外步线](hung-hom-walk.json)与[香岛道行人网](deep-water-walk.json)分别由 [build_hung_hom_walk.py](../../../scripts/build_hung_hom_walk.py) 和 [build_deep_water_walk.py](../../../scripts/build_deep_water_walk.py) 生成。使用 `--check` 可只读复验。[红磡来源](../../../references/blocks/tst-canton-demo/hung-hom-walk.md) · [深水湾来源](../../../references/blocks/tst-canton-demo/deep-water-walk.md)

[车窗和码头轮廓](window-edges.json) · OSM 2026-12-25，派生舞台 XZ、楼层和非通行车道。见[来源及复算](../../../references/blocks/tst-canton-demo/window-edges.md)。

[西九公共通道](west-walk.json)收录站口和分层折线。运行 [build_west_walk.py](../../../scripts/build_west_walk.py) 的 `--check` 可离线校核。

[尖东步行](mody-walk.json)含 33 段行人网、两端短接和核对编号。用 [build_mody_walk.py](../../../scripts/build_mody_walk.py) 的 `--check` 离线复算。

本包从本仓库已归档的 `game-research` 香港快照中提取；不修改上游。`manifest.json` 记录来源哈希、窗口、原始几何与输出哈希。OSM 经纬度为 CRS84，行人网为 EPSG:2326 / HKPD；公交来自完整表，站序仍仅为局部。港铁街道图存 `tst-street.pdf`。

`layout.json` 是独立游戏设计：取广东道 OSM 564217668 约 151.4 米中心线，拉直并缩放为 68.1 游戏米，北向屏幕左、东向纵深。人行道宽度、楼高、店面摆放、平地及海防道连接口是快速 demo 编排，不是测绘还原。原始道路与建筑没有被改写。

这次没有把 400 条行人路径自动连成导航网，也没有将 4 个公交站代表点当成精确停靠车道。演示站位未验证，车辆不冒充真实线路。A1 在海防道东端／弥敦道，本场景不凭空增加广东道港铁口。Apple 100 号地址和立面已查官网；店面精确 footprint 对齐仍待补。

重建：`../game-research/.venv-hk-data/bin/python scripts/build_canton_demo_data.py`。仅生成本包与 Unity 的 CantonDemo.json，不覆盖已保存场景。来源署名沿用 [香港数据包](../../hong-kong/README.md)。

[乘车派生 v1](tour-v1.json) 由 [脚本](../../../scripts/build_canton_tour.py) 在仓库根运行生成。输入指纹、CRS、路段、正常站序和游戏变换分列。方向及距离见[实机记录](../../../docs/08-blocks/tst-canton-demo/three-ride.md)。

[西九、尖东和海防道接入派生](harbour-links.json)由 [build_harbour_links.py](../../../scripts/build_harbour_links.py) 使用归档和[来源索引](../../../references/blocks/tst-canton-demo/harbour-links.md)重算。用 `--check` 比较，不覆盖现有数据。

[九龙行车与行人层](kowloon-drive.json)和[九巴 2 号沿线站柱](nathan-bus.json)的离线检查分别为 `python3 scripts/build_kowloon_drive.py --check`、`python3 scripts/build_nathan_bus.py --check`。在仓库根目录运行。九巴的离线检查对照运输署及归档的营办方编号。重新从九巴核对时，将[来源](../../../references/blocks/tst-canton-demo/hankow.md)中的三份完整回应保存为 outbound.json、inbound.json、stop.json，再将其目录传给 `--snapshot`。更新时间与站序须一道复核。

## 红隧与港岛

[cross-harbour.json](cross-harbour.json) 来自[红隧段](../../../references/blocks/tst-canton-demo/cross-harbour.md)的站序、道路、桥梯与方向，运行 `python3 scripts/build_cross_harbour.py --check` 核对。[sightseeing.json](sightseeing.json) 另存 H1、H2K、H3、H4 及运营方别名。执行 `python3 scripts/build_sightseeing.py --check` 离线检查，传 `--source` 加目录按清单内文件名、地址和时间版复算。保留运营方经纬度和图层平面坐标两列。换期后人工复核方向与差异项，不把新表覆盖到旧的线路实例。见[方向记录](../../../references/blocks/tst-canton-demo/sightseeing.md)。

## 全港查询

[network-index.json](network-index.json)按[交通资料来源与字段](../../../references/blocks/tst-canton-demo/network-index.md)保存运输署巴士站、港铁及轻铁站序。与游戏开放区段按线路与方向关联。离线运行 `python3 scripts/build_transit_catalogue.py --check`，提供同版原件再加 `--source 目录` 逐字节核对。换期时先比对清单、站序和取值变化，再单独验乘车段及上下客规则。完整表不与增量表叠加。

## 亞皆老街南侧

[mong-kok-backdrop.json](mong-kok-backdrop.json)保存 D3 投影、两条行人路的端点和 160 个建筑外包框。使用香港方格网投影和 [harbour-links.json](harbour-links.json) 的设计基准，纵向尺寸由场景决定。运行 `python3 scripts/build_mong_kok_backdrop.py --check` 从已归档的 OSM 和三维行人网络复核。详见[西洋菜南街北段依据](../../../references/blocks/tst-canton-demo/argyle.md)。

## 湾仔地面与地下

[站口与球场](../../../references/blocks/tst-canton-demo/wan-chai.md)、[路轨和候车岛](../../../references/blocks/tst-canton-demo/wan-tram.md)、[街市与地下街](../../../references/blocks/tst-canton-demo/wan-market.md)保留 3DPN 行人段和 OSM 对象索引。本批沿用 harbour-links.json 的原点与倾角，压缩与平移见来源表。街道轴线、行人端点与球场各层的场景值单独维护，不覆盖地图。

## 机场至旺角

[机场巴士](airport-bus.json)、[沿岸](lantau-shore.json)、[货柜码头与街面](flyover-city.json)使用同一投影。见[来源与误差](../../../references/blocks/tst-canton-demo/airport-bus.md)。在根目录依次运行 `python scripts/build_airport_bus.py hk.pbf --check`、`python scripts/build_lantau_shore.py hk.pbf --check`、`python scripts/build_flyover_city.py hk.pbf --check`，需匹配 SHA256 的外部快照、osmium、pyproj 与 shapely。保持 --check 只验证，去掉后只更新对应 JSON。

## 青屿干线至迪士尼巴士总站

[R8 行车线](resort-bus.json)、[沿街轮廓](resort-verges.json)、[竹篙湾交通与景物](penny-bay.json)共用 A21 投影与香港 PBF 快照。见[来源与车门偏差](../../../references/blocks/tst-canton-demo/resort-bus.md)。在根目录按顺序执行 `python scripts/build_resort_bus.py hk.pbf --check`、`python scripts/build_resort_verges.py hk.pbf --check`、`python scripts/build_penny_bay.py hk.pbf --check`。依赖同上，去掉 --check 仅更新各自 JSON。竹篙湾还会核对前一步的 R8 路线输入。
