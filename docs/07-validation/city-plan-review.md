# 香港六阶段规划的依据与核查记录

2026-12-27 · 起始提交 `82e2104` · [六阶段计划](../06-production/city-expansion.md)

## 范围变更

用户认可广东道第二轮的建模方向，并明确提出扩大立体城市、纳入公交与港铁、允许玩家到双层巴士二层露天座位随车游历、分期延长自动行程和加强日常生活。历史步行规划把交通限定为环境表现，缺少车上镜头、乘客状态和站到站的交付标准。本批将后续乘车作为独立扩展，保留原 v0.1 的步行基准。阶段划分与路线顺序为设计建议。

[广东道 v2](../08-blocks/tst-canton-demo/three-frontages.md) 已有八栋可见街面。现行 [bus.ts](../../web/src/bus.ts) 车门保持关闭，座椅和栏杆为外观件。[life.ts](../../web/src/life.ts) 的巴士按时间循环通过，[walk.ts](../../web/src/walk.ts) 在单层步行区约束移动。二层登车、换层、港铁乘坐、街区加载、动态天气和存档都需后续开发。此前两分钟驻足的结果仅适用于该切片。

## 巴士站序与方向

[城巴 2026-11-01 入向快照](../../data/blocks/tst-canton-demo/transport-v1/h2-inbound.json)及[来源与哈希](../../data/blocks/tst-canton-demo/transport-v1/manifest.json)作为 H2 常态规划基线。[运营方线路介绍](https://www.hkcitysightseeing.com/faq)、[城巴服务通告](https://mobile.citybus.com.hk/pdf/E202600814a03.pdf#page=1)说明 H1、H2、H2K 的服务差别。下表只是同一方向逐步放开的站序。编号指快照内位置，首尾是当前游戏开放范围，不表示实际班次从该处始发或终止。

| 阶段 | H2 快照区间 | 这次增加的站点或区段 | 累计站数／区间数 |
| --- | --- | --- | --- |
| 近一 | 7–8 | [戏曲中心 001403](https://rt.data.gov.hk/v2/transport/citybus/stop/001403) → [北京道 001402](https://rt.data.gov.hk/v2/transport/citybus/stop/001402) | 2／1 |
| 近二 | 7–9 | 北京道 → [尖东站 001587](https://rt.data.gov.hk/v2/transport/citybus/stop/001587) | 3／2 |
| 近三 | 6–9 | 在北端增加 [西九文化区 003772](https://rt.data.gov.hk/v2/transport/citybus/stop/003772) → 戏曲中心 | 4／3 |
| 远一 | 1–9 | 半岛酒店 → 栢丽购物大道 → 九龙中央邮政局 → 雅兰中心 → 环球贸易广场 → 西九文化区 | 9／8 |
| 远二 | 1–13 | 尖东站 → 海底隧道巴士转乘站 → 伊利莎伯大厦 → 香港会议展览中心 → 中环码头 | 13／12 |
| 远三 | 多线组合 | [H1 往尖沙咀方向](https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/H1/outbound)、H2K、H3 和 H4 单独查证 | 每条方向独立计数 |

- 根据[两站快照](../../data/blocks/tst-canton-demo/transport-v1/README.md)的 WGS84 坐标，用球面距离估算直线相距约 655 米。两站纬度超出[当前采样窗](../../data/blocks/tst-canton-demo/manifest.json)南北界。不得把直线距离作为车道长度，也不能缩进当前八栋街面。现有 [港威酒店站 13364](../08-blocks/tst-canton-demo/transport-v1.md) 对应九巴 271 系列。H2 只经过。戏曲中心的[城巴站点资料](https://www.hkcitysightseeing.com/sightseeing/attractions/125)还需与路缘和行车侧实景配准。
- 2026-12-27 香港时间约 00:36 只读核对[城巴入向接口](https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/H2/inbound)。当次响应有 14 条，首项为[柯士甸站 001399](https://rt.data.gov.hk/v2/transport/citybus/stop/001399)，两站顺移至 8、9。[运输署圣诞特别通告第 40 页](https://www.td.gov.hk/filemanager/en/content_13/2026%20Xmas%20TDN%20chi.pdf#page=40)另列临时起点及停用站。接口会变化，不能据此断定常态新增一站或所有列出站同时服务。未覆盖归档原件。
- [运输署选区完整表派生](../../data/hong-kong/transport/bus.json)中 H2 的 ROUTE_ID 8221 在窗口内只保留部分站序。城巴与运输署的 ID 和方向命名空间分开，保留前导零。只有常态、改道时段、上下客权限、转弯、车道和站点实景均核对后，区间才具备开放依据。未认定实时班次、票价或全程可上下客。

## 港铁与垂直空间

[选区资料](../../data/hong-kong/README.md)涵盖 320 个巴士站点、34,282 条三维行人路径及八站共 16 份港铁 PDF。[港铁站图索引](../../data/hong-kong/mtr/index.json)中尖沙咀与尖东共用街道图和布局图，逐对 SHA-256 相同。依[港铁路网与站图](https://www.mtr.com.hk/ch/customer/services/system_map.html)以及[两站联合布局](../../data/hong-kong/mtr/mtr-layouts-tst.pdf)区分荃湾线尖沙咀、屯马线尖东与闸外通道。巴士尖东站、铁路出入口和具体月台各有独立位置。

[行人网](../../data/hong-kong/pedestrian/paths-hk1980.json)中 `3dpn:240021303` 为尖东 J 出口升降机候选，须复核[时段和楼层关系](../../data/hong-kong/pedestrian/relations.json)及端点。XY 为 EPSG:2326，Z 为 HKPD 高程。天桥、地面和地下按实际垂直连接通行。站图与高程只能辅助核查，仍需站内步行路线和现场尺度。港岛、新界、跨海完整行车线均需补采。选区的 OSM 建筑面缺楼高属性，车上视线需要单独取证。

## 执行与验证

- 主流程 WF-MAINTAIN 1.0。调用 WF-BLOCK 2.0 → 2.1 的范围与交通取证，WF-SCENE 1.1 → 1.2 的乘客和街道活动验收。[街道生活](../05-street-life/street-life.md)与 WF-HD2D 2.1 提供生活及机位基准。改动限于规划、项目入口、工作流和生成文档。
- 核对路线输入、站号、顺序和选区边界，检查六阶段的区间递增、乘客退出和换乘条件。按目录构建章节并运行 `python3 scripts/validate_docs.py` 和 `git diff --check`。用同一份计划生成本机交互站序图，在 1240 与 390 像素宽度分别检查六阶段切换、键盘操作、站数及图像加载。文档证据见[校验记录](docs-validation.json)。提交与推送见 Git 记录。
- 本批状态为规划。没有变更游戏代码、地理数据或模型，不重建 Unity 和 Three.js，也不把路线核对当作可乘验证。首个实机门槛是两站之间的登车、上楼、坐稳、随车、下车与步行返回。
