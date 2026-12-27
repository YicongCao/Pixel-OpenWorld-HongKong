# 第二轮规划核查 · 换乘与步行

2026-12-27 · 起始提交 `44959cbce038e75d4c6eacd33b86169125607496` · [第二轮计划](../06-production/city-next.md) · [上轮实机证据](../08-blocks/tst-canton-demo/resort-bus.md)

## 哪些地点能走到

对当前 [118 个具名地点](../../web/src/harbourLayout.ts)，分别测试起点至目的地与反方向的 [planWalk](../../web/src/network.ts)。两向都有路径才计入。对每条[联程](../../web/src/packages.ts)调用现有 available 判断能否从起点选择。下面是现有程序查询结果，包含起点本身，不代表真实步行距离、实际站点数量或游戏内已走完的次数。

| 独立起点 | 双向可达地点 | 可选联程 | 前几行地点去重 | 前几行联程去重 |
|---|---:|---:|---:|---:|
| 广东道新游戏出生位置 | 35 | 31 | 35 | 31 |
| 尖沙咀东 · 麼地道 | 1 | 0 | 36 | 31 |
| 西九文化区站 | 10 | 3 | 46 | 34 |

这三个起点覆盖的集合互不重叠。最后两列只求并集，用于推算两处补路的潜在收益，未修改路网。新增可选的候选行程为「圓方 → 藝術廣場 → M+」「藝術公園 → 草地球場」「圓方 → 中環 → 尖沙咀」。开放后需从出生位置逐条实际复测。两端均可走到各自街区，不足以证明中间能接通。

在仓库根目录以 Node.js 24+ 复算。下列对照程序依赖上述提交的路网和地点清单，复验旧名单时须固定同一组名称及行程。

```js
import {ports} from './web/src/harbourLayout.ts'
import {newGame} from './web/src/journey.ts'
import {planWalk} from './web/src/network.ts'
import {routes,available} from './web/src/packages.ts'

const g=newGame(), places=new Set(), plans=new Set()
for(const p of [g.p,ports.get('尖沙咀東 · 麼地道'),ports.get('西九文化區站')]){
  const both=[...ports].filter(([,q])=>planWalk(p,q).length && planWalk(q,p).length)
  const usable=routes.filter((_,i)=>available({...g,p},i))
  both.forEach(([name])=>places.add(name))
  usable.forEach(r=>plans.add(r.title))
  console.log(both.length,usable.length,places.size,plans.size)
}
```

## 为什么这样排

- **尖东**。[H2K 站序存档](../../references/blocks/tst-canton-demo/east-links.md)和[现有测试](../../web/tests/east-links.test.mjs)表明，003887 站边步道与其他街道分开。按 2026-11-01 [快照](../../data/hong-kong/manifest.json)的[三维行人网](../../data/hong-kong/pedestrian/paths-hk1980.json)，只用 Enabled 为 1、Direction 为 0、单条折线且三维端点相同的边。从 240019753 与 240019385 共端点到 240019377 的较近端点，排除 FeatureType 10 后，按折线三维长度求得 33 段候选，约 429.7 米，经过楼梯 240019462、天桥 240019597 与楼梯 240019430。XY 是 EPSG:2326，Z 是 HKPD。此数不含站柱两端短接，不直接作为游戏长度。另一候选中的升降机 240020367 在[关联表](../../data/hong-kong/pedestrian/relations.json)对应 290000974，快照列有周二 08:30 至 11:30 关闭。开工时须另查现况，未承诺全时无障碍。
- **西九**。[柯士甸 F](../../references/blocks/tst-canton-demo/austin.md)与[文化区](../../references/blocks/tst-canton-demo/west-kowloon.md)两端已有出处。现有寻路中，文利大厦与西九文化区站均无法直接步行至对方。尚未选定中段，没有核准新的公共通道、跨层连接及开放时段。
- **旺角**。用网络内 distance 沿现有寻路点累加，女人街到空中花园约 97 游戏米，含一次过街和两段换层。[旺角档案](../08-blocks/tst-canton-demo/mong-kok.md)已有卸货和雨天基础。[沿街立面](../../web/src/nathanBlocks.ts)部分楼层招牌仍采用重复样式。[城市时钟](../../web/src/day.ts)可支撑活动分段。货件状态在上楼折返后保持一致是拟议验收项。
- **电车与渡轮**。[电车资料](../../references/blocks/tst-canton-demo/wan-tram.md)与[站岛布局](../../web/src/wanTramLayout.ts)已有五个方向性站位，但[现有巴士服务](../../web/src/transit.ts)不含电车。[渡轮表](../../data/hong-kong/transport/ferry.json)版本 2026-10-14 含 7030 尖沙咀至中环，缺完整航线几何、票价和班表。[海旁活动](../../web/src/harbourLife.ts)中的 164 秒为游戏观景循环。电车先试乘，渡轮另立登船、航行与靠泊验证。
- **自由行**。现有[行程逻辑](../../web/src/leisure.ts)支持截短预设、按铃续乘，以及满足文利大厦终点条件的追加行程。[菜单](../../web/src/pass.ts)按可达起点过滤。任意地点间重排、漏乘后改道和全程步行比例偏好仍待设计。

## 执行记录

本轮用户要求制定下一步计划。主流程 WF-MAINTAIN 1.0，参考 WF-BLOCK 2.1 的取证边界、WF-ITERATE 1.0 的同机位样段和 WF-SCENE 2.2 的乘客、楼层与旧档验收。按需读取街道生活、通行与性能目标、地图归档和既有实机记录。上轮覆盖数据已较广，本轮把验收单位收窄到真实能走、能停、能返回的街段。既有流程可覆盖此次规划，无通用流程修订。

交付物为第二轮计划、依据、本轮索引和章节页。验证范围包括上述只读复算、章节构建、[资料校验](docs-validation.json)、变更检查与本机图文计划预览。按文中程序复算得到表内三行结果。图文预览以 1280、820、390 和 320 像素宽度检查六个阶段切换、键盘操作、图片加载、折叠段落与横向溢出。状态为规划完成、六阶段待实施。图片沿用不同阶段的实机记录。未建立新游戏资产、改地图、运行或重建 Unity／Three.js，也未做新功能或美术验收。首个实施批次以尖东两端取证、桥梯样段与回程验证为准。提交与推送见 Git 记录。
