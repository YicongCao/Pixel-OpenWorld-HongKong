# 广东道能否转到 Three.js

2026-12-26，起点 `7c2f4c0`。建议保留可回归的 Unity 工程，下一批街面制作优先用 [Web 小样](../../web/README.md) 验证。当前证据支持通过代码独立制作、试走和回归一个街段。整城分块、多层通行、长时间帧预算和最终美术尚无结论。[实机记录](../08-blocks/tst-canton-demo/three-pilot.md)

## 问题在哪

[现有精修场景](../../unity/HongKong/Assets/HongKong/Authored/CantonPolish/CantonRoadPolish.unity) 直接序列化了 1,053 个 MeshFilter。按 m_Mesh 引用统计，568 个指向内置 Cube（10202），388 个指向 [UV2 0.asset](../../unity/HongKong/Assets/HongKong/Authored/CantonPolish/Meshes/UV2%200.asset)（带光照 UV 的单位立方体），共 956 个。该数字只描述组件引用次数，无法代表屏幕覆盖率、三角形数或渲染调用数。基础体适合桌腿和立柱，视觉缺口集中在[重复开窗、过浅的室内、玻璃与道具的明暗接近](../08-blocks/tst-canton-demo/concept-gap-v1.md)。[最后一张楼体参考](../../assets/blocks/tst-canton-demo/generated/tripo-pilot-v1/manifest.json) 也只有图片，尚无可直接导入的完整通用楼模。

保留旧场景和代码作行为、比例与画面参照。Unity C#、Cinemachine、URP、探针、烘焙和物理组件仍需对应实现。把引擎替换和美术投入分开评估，本轮同时改了两者，不能把画面变化归因于引擎。

## 已有资料能承担哪些工作

| 输入 | 核对结果 | 用法与边界 |
| --- | --- | --- |
| [选区快照](../../data/hong-kong/README.md) | 12,497 条道路、6,729 个建筑面。逐项检查建筑属性，未含 height 或 building:levels | 提供位置、脚印与街侧。需另做楼高、入口和立面。当前试走读取派生街段，不加载整个选区 |
| [三维行人网](../../data/hong-kong/manifest.json) | 34,282 条路径，XY 为 EPSG:2326，Z 为 HKPD | 离线投影、减原点、分层查连通。天桥与地面在平面相交不产生通路 |
| [交通](../../data/hong-kong/transport/bus.json) 与[站图](../../data/hong-kong/mtr/index.json) | 320 个巴士站、334 个小巴站、4 个渡轮站。8 个港铁站有街道图和站内图共 16 份 PDF | 站序仅含选区。按模式、方向、站点和路线核实，不能补出完整行车轨迹。PDF 供核对站口 |
| [城建及环境资料](../../data/hong-kong/street-life/reference-index.json) | 69 项来源索引 | 可核对设施和标准，索引中没有整套可直接加载的建筑模型 |
| [弥敦道派生骨架](../../data/blocks/tst-nathan-haiphong/implementation/README.md) | 25 个路线点、26 个轮廓，水平投影约 179.34 米 | 适合做第二块。与广东道有不同原点、比例和轴向，需独立变换并复核连接口 |

来源、日期和缺漏以各资料包清单为准。只读核对已有快照，未更新实时交通、门店或楼高资料。

## 技术决策与下一批门槛

这批用 TypeScript 隔离移动规则与渲染，Vite 打包，Three.js WebGL 2 渲染。按材质、几何和街面模块使用 [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html)，合并静态车辆几何并保留车轴。无须启动 Unity，也不要求每一栋楼都经人工建模。流程是 [WF-MAINTAIN 1.0](../../workflows/00-project/workflow-maintenance.md) 的评估和反馈闭环，试做范围与失败回退已记在街区档案。

- 可重复窗跨、栏杆和街面套件继续以参数生成。先在同一机位验收一组转角、侧返、灯光和人物尺度，保留覆盖个别铺位的接口。
- 为立面差异和角色缺帧补制分层像素材质时可用 ImageGen。异形街角、标志性建筑与需要独立 UV 的复杂构件可在 Blender 精修，交付 GLB，单独检查尺寸、枢轴、材料与碰撞。这两项为后续建议，本轮复用既有图集。
- 下一项空间试验优先做弥敦道 A1 的入口、台阶和路缘。保留 level_id，先验证分层胶囊碰撞和坡面，再考虑 Rapier 与分块加载。当前地面约束没有跨层能力。达到移动和视觉门槛后再扩大模型库，避免将同一窗跨复制到全区。
