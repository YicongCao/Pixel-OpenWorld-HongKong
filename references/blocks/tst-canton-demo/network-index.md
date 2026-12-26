# 全港交通目录 · 快照与口径

2026-12-27 在既有[方向表](sightseeing.md)之外核对以下三组开放数据。清单中的来源 URL、XML 生成时间与各文件 SHA-256 随[查询目录](../../../data/blocks/tst-canton-demo/network-index.json)保存。查询时仅在本地检索，未接实时班次或票价。各资料及商标沿用来源方的权利与条款。

| 提供方 | 本次输入 | 统计单位 |
| --- | --- | --- |
| [运输署巴士路线及收费](https://data.gov.hk/tc-data/dataset/hk-td-tis_14-routes-fares-xml) | 2026-12-21 全量 [路线](https://static.data.gov.hk/td/routes-fares-xml/ROUTE_BUS.xml)、[车站](https://static.data.gov.hk/td/routes-fares-xml/STOP_BUS.xml)、[停站](https://static.data.gov.hk/td/routes-fares-xml/RSTOP_BUS.xml) | 1,621 个路线 ID、2,366 个方向、4,493 个车站 ID、56,138 条停站记录 |
| [港铁路线及车站](https://data.gov.hk/tc-data/dataset/mtr-data-routes-fares-barrier-free-facilities) | [重铁 CSV](https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv)，存为 mtr.csv | 10 线、24 个方向或分支、270 条记录、100 个站 ID、97 个站码 |
| [港铁轻铁路线及车站](https://data.gov.hk/en-data/dataset/mtr-data-routes-fares-barrier-free-facilities/resource/d0662909-9919-4f01-b4f9-eccc4b2acbb5) | [轻铁 CSV](https://opendata.mtr.com.hk/data/light_rail_routes_and_stops.csv)，存为 lrt.csv | 11 线、22 个方向、382 条记录、68 站 |

公交的 busPoles 以车站 ID 存香港 1980 方格网东距、北距（EPSG:2326，米）。aliases 保留 7,589 组 ID、繁中、简中、英文名称组合，同站不同运营方可用不同名称。bus 每行存路线 ID、方向、公司、线路显示号码与顺序数组。顺序数组内的整数除十取整是 aliases 下标，个位为原表上下客代码，1 只落、2 只上、3 可上可落。以线路 ID 加方向和完整表中的序号关联实机区间。公开名称相同的两个 H1 要分开。

mtr 与 lrt 各存一组 stops 和 routes。站码、数值 ID 字符串、繁中名及英文名构成站表项。routes 保存线路、方向原值和站表下标。港铁 HOK、KOW、TSY 在不同线有各自的 ID。站序只说明线路关系，不提供垂直位置、付费区互通或站口位置。

[西九文化区的 2022 年自由爵士音乐节记录](https://digital.westk.hk/tc/video-stories/freespace-jazz-fest-2022-highlight-video)提供艺术公园草地及市集活动的历史参照。游戏中的周末摊位时间表、临时球场、人物去向、天气触发均为虚构。街景的开放与通过记录见[自由行](../../../docs/08-blocks/tst-canton-demo/day-trip.md)。
