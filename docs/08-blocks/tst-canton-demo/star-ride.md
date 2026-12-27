# 从海面看两岸 · 天星小轮上层

[两向实机短片，125 秒，无声](star-ride-validation/star.mp4) · [航线与双头渡轮资料](../../../references/blocks/tst-canton-demo/star-ferry.md) · [尖沙咀站房](../../../references/blocks/tst-canton-demo/star-tst.md) · [中环 7 号码头](../../../references/blocks/tst-canton-demo/star-central.md)

## 两种走法

按 B 打开「自動遊歷」，选「聯程」。

- 「鐘樓 → 天星小輪 → 中環」从广东道走到钟楼，沿主楼梯上[候船廊](star-ride-validation/wait.jpg)。默认新局到达时会看见上一班船离开。可在候船时换座或快进。沿[坡道](star-ride-validation/slope.jpg)走过[舷门](star-ride-validation/gate.jpg)，从中间通道走到[窗旁长凳](star-ride-validation/seat.jpg)。开船后先[回望钟楼](star-ride-validation/tower.jpg)，再转向[中环摩天轮](star-ride-validation/quay.jpg)。按 V 在跟船、[窗边](star-ride-validation/window.jpg)和[远景](star-ride-validation/sea.jpg)之间切换，Q、E 转头。
- [靠稳后离座](star-ride-validation/arrival.jpg)，经过[出闸大厅](star-ride-validation/hall.jpg)上[行人天桥](star-ride-validation/bridge.jpg)，由[中环 A 口](star-ride-validation/metro.jpg)搭港铁返尖沙咀。「中環7號碼頭 → 尖沙咀」可先走铁路再[乘船回九龙](star-ride-validation/returning.jpg)。也可步行至任一上层候船点按空格上船，出闸后自行探索。

## 复现与设计边界

2026-12-27，整合始于 `cec645e`。WF-BLOCK 2.1 选岸线、核对两侧公共路径与照片，调用 WF-HD2D 2.1、WF-BUILDING 1.4、WF-PROPS 1.1 建站房、船与栏杆，WF-SCENE 2.3 连接时钟、人群、声源和存档，WF-ITERATE 1.0、WF-LIGHT 2.1 复查近岸可见面与日夜。沿用 Web 像素人物和天空，跳过新人物、Unity 导入、全港数据重提与整区烘焙。使用项目实景索引和程序几何，原始参考图不入库。

- 运输署全表线号 7030 和运营方资料用于方向与票层。OSM 224759247 的 16 个投影点在 `starTstLayout.ts` 独立保存。船身保留约 36 米长度，场景两岸已有压缩。直接沿旧线到终点会切入海堤。保留航道中段五个节点，按码头轴线外移泊位，留出船身长度再转弯。弧长表约 444.76 个游戏米，沿原线双向行驶，不原地掉头。靠岸前减速，波动随航速归零。
- 游戏只开放上层。两岸各停 60 秒，单向航行 120 秒，全程 360 秒循环。停靠后第 4.5 秒才下客，26 秒起上客，随后锁定下一班。旅客上船走到座位，航行时使用船体局部坐标，恢复时重算船位。航速同时驱动尾流、轮机与水声，跳板落定和开航各触发一次声音。未模拟票价、真实班次、停航、潮汐或临时换泊，尖沙咀共用主楼梯，票机只作布景。
- 首次回看，外墙挡住登船过程，中央钟楼遮住下船路线。改从海侧看中间通道，进出舱时剖开近舷与顶棚，地板和支撑单独保留。远景保持两岸地标可见，沿航线转镜。背景轮廓、远岸街区与码头内部仍有设计简化，悬檐会占用部分画面上缘。保留原观景船的独立开关，回退整段可取 `cec645e`。技术复验不替代美术验收。

## 验证

- `web` 下 `npm run build`、`npm test`。原 265 项通过，补入三处码头楼梯往返用例后单跑 `node --test tests/star-ride.test.mjs` 6 项通过。钟楼、中环天桥、中环地面各往返 20 次，进楼梯读档至少 120 次。两岸船身扫掠以 0.1 秒为步长，包含护舷及桅杆。全航道另以 0.01 秒检查姿态连续、反向重合和开门速度。
- 两向各四座，错过一班、取消、再登船。每座在等候、登船、关门、离岸、航行、减速、靠岸和离船恢复，共 64 次。步行过舷门时船速为零且门全开。保存格式 4.5，继续读取 4.1–4.4。
- `node tests/route-times.mjs times`、`wet`、`night` 对 63 条预设共跑 189 次。Chrome 1152 × 648 实际菜单双向 [61](star-ride-validation/run.json) 和 [62](star-ride-validation/back-run.json) 分别在[去程](star-ride-validation/above.png)、[回程](star-ride-validation/back-above.png)航行中刷新后继续，均到达文利大厦，无页面错误。加速回放只验证功能。`node tests/city-film.mjs --star --review` 留 56 组日夜对照，`--film` 按 30 fps 取帧，剪辑有跳时。
