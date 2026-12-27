# 尖东夜行 · 从巴士上层到桥面

2026-12-27 · 第二轮 01 · 起点 `572fd9053a08b4b7e3a3cb016cb7ab8c468a91fa` · [计划](../../06-production/city-next.md) · [66 秒实机](mody-walk-validation/mody.mp4) · [地理与商户来源](../../../references/blocks/tst-canton-demo/mody-walk.md)

从新游戏按 **B**，在组合行程选「尖東夜行 → 星光大道 → 文化中心」。自动步行到尖东站，乘 H2K 至麼地道，经过信号灯和梳士巴利道天桥，沿海旁步行至星光大道站后乘 H1。H1 夜车是游戏安排。现实班次需另查运营商。

也可以单独坐 H2K 选尖沙咀东落车或在途中按铃。下车后沿站台往酒店方向走到门廊，再回头往帝國中心。两段过街和楼梯可按空格或点交互提示通过。按 T 调整时间和雨天，桥上用 Q、E 转头看过往车辆。海旁可转 H1，也能沿原有步行网回广东道。游戏里抵达桥顶时，先前乘坐的 H2K 已驶离，桥下看到的是实际经过那段道路的车流。

| 露天上层进站 | 站台白天 | 雨夜行李接待 |
| --- | --- | --- |
| [上层](mody-walk-validation/entry.jpg) | [站台](mody-walk-validation/stop.jpg) | [酒店](mody-walk-validation/hotel.jpg) |
| 麼地里安全岛 | 有盖商廊 | 桥梯 |
| [信号](mody-walk-validation/signal.jpg) | [有盖走廊](mody-walk-validation/lane.jpg) | [楼梯](mody-walk-validation/stairs.jpg) |

[梳士巴利道上方的读档位置](mody-walk-validation/above.png)

## 空间与生活

[原始派生](../../../data/blocks/tst-canton-demo/mody-walk.json)中间段按 EPSG:2326 与 HKPD 三维折线计算为 429.699 米，站位的沿路短接另计。经[游戏路线](../../../web/src/modyWalkLayout.ts)整理后两站等车位置之间约 326.18 游戏米。保留转弯次序、分段过街、安全岛与 KF35、KF35A 两侧楼梯。桥下车道和桥面没有连边。0.22 到 6.44 为游戏标高，现有运行车道决定主跨位置。站内起步的短过路折入原站台，支路车口保留步行，未模拟车口进出或替代电梯。桥头屋盖和栏杆按可见面切隐。

海景嘉福门廊、帝國中心与尖沙咀中心均有独立部件。商标和门面仍属各权利人。保留门内可见纵深，没有开放完整室内。迎宾、收伞、推车、行李交接按 58.8 秒循环编排，候车与接站跟随实际模拟到站时刻。桥上加强风声并降低路面轮胎声。拟音验证了事件触发，听感和美术仍需人工评审。

## 验证记录

主流程 WF-BLOCK 2.1，调用 WF-HD2D 2.1、WF-BUILDING 1.4、WF-PROPS 1.1、WF-CHAR 2.0、WF-ITERATE 1.0、WF-LIGHT 2.1 与 WF-SCENE 2.2。复用既有角色图集、车辆、站序、存档 4.2 与 2026-11-01 行人网。核对路线和实景后先做站台至楼梯样段，检查晴天、夜间、雨夜，再补主跨、海旁、活动、声景与联程。采用 Three.js 实体建模，跳过 Unity 烘焙和新增角色绘制。

首次检测发现旧楼、站棚立柱和花基侵入路线，海侧转角穿过护栏。已重排地面，调整楼梯与岸线间的退距，沿中心及左右 0.8、1.25 游戏米抽样检查净空和支撑。初版下楼时前景楼遮住白帽，现根据角色和相机间的视线剔除遮挡楼体。到站边界曾因浮点运算次序让接站动作偏一帧，已与车辆统一。

- [实机读档与换乘记录](mody-walk-validation/run.json)从菜单启动，桥面保存、刷新、加载，依次记录 H2K 与 H1 上车，最终在[文化中心](mody-walk-validation/end.png)恢复步行。自动回放用固定步长，另测晴雨交替 20 次往返、双向桥面存读及巴士完整包围盒。
- 新增第 57 条组合，出生点可选 32 条。原 118 个地点中能从广东道双向步行的地点由 35 增至 36。原 56 条行程及新行程均在周六清晨、周一雨天黄昏、周日晚间运行，共 171 次模拟。夜游出发按游戏预约规则进夜间。
- [光照版基准](mody-walk-validation/street-soak.json)在本批开发前独立完成。单一 Chrome、1152 × 648、3 轮冷暖启动并单列首次移动与切镜。原速步行 600.01 秒、1,320 游戏米、36,002 帧，P95 16.7 毫秒、P99 16.8 毫秒、超过 50 毫秒 0 帧。早晚两段 JS 堆中位数相差约 2.24 MB。此项只代表广东道的该次测量。

在根目录运行 `python3 scripts/build_mody_walk.py --check`。进入 web 后执行以下复验，图像及短片帧写入忽略目录。

```sh
npm run build
npm test
npm run city-walk -- 56
for mode in times wet night; do node tests/route-times.mjs "$mode"; done
node tests/city-film.mjs --mody --review
node tests/city-film.mjs --mody --film
```
