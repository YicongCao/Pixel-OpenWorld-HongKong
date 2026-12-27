# 步行西九 · 三部升降机与 H2 回程

2026-12-27 · [第二轮 02](../../06-production/city-next.md) · [实机短片](west-walk-validation/west.mp4) · [浏览器事件](west-walk-validation/run.json)

从新游戏按 B，在组合行程里选择「戲曲中心 → 圓方 → M+ → 北京道」。想看球场，把日期拨到周六或周日，选午后出发。三处换层也能走到门口操作。游戏允许全天通行，现实中的车站、商场和升降机有各自的服务时间。这是游玩路线，不能作为出行或无障碍指引。

## 路线和视野

- 戏曲中心旁沿斜道下到柯士甸站 F 的行人隧道层，乘[第一部升降机](west-walk-validation/f.jpg)到[闸外大堂](west-walk-validation/aus.jpg)。引导砖通到 C 口，F 和 E 分开。游戏没有在这里开放高铁、跨境或柯士甸站付费区。
- A 口进入[西九龙站 B1](west-walk-validation/concourse.jpg)，看弧顶、分叉柱、候车椅和挑廊。乘[西侧升降机](west-walk-validation/lift.jpg)上 L1，穿 M 口到[有盖天桥](west-walk-validation/bridge.jpg)。在轿厢内读档保留方向、楼层、时间和行程。
- [圆方一楼](west-walk-validation/elements.jpg)的橱窗与中庭转角通到[商场升降机](west-walk-validation/mall.jpg)。从[二楼金区](west-walk-validation/gold.jpg)接回[艺术广场天桥](west-walk-validation/art.jpg)，步行到 M+ 前地和艺术公园。
- 周末[临时球场](west-walk-validation/park.jpg)晴天 18:30 散场时，原来场边的 12 名观众分批步行到西九文化区站，排在各自位置。活动为游戏编排，旁观者不计入车内载客。乘 [H2 后排](west-walk-validation/h2.jpg)经戏曲中心回广东道，在[北京道](west-walk-validation/end.png)下车。另见[相同路段的雨夜回望](west-walk-validation/rain.jpg)。

## 制作与取舍

起始提交 `dd7fae3`，沿用 `572fd90` 的照明及可见面基线。按 WF-BLOCK 2.1 做范围、候选、分层、装配和交付，调用 WF-BUILDING 1.4、WF-PROPS 1.1、WF-LIGHT 2.1、WF-ITERATE 1.0 和 WF-SCENE 2.2。将检查多层连接、两端视野与原名单的做法写入 [WF-SCENE 2.3](../../../workflows/10-hd2d/scene-assembly-validation.md)。沿用已有角色、户外西九和 H2，未新增角色图集或重烘 Unity。

[选线及限制](../../../references/blocks/tst-canton-demo/west-walk.md)、[站厅实景](../../../references/blocks/tst-canton-demo/west-kowloon-hall.md)、[独立地理数据](../../../data/blocks/tst-canton-demo/west-walk.json)与[游戏换层](../../../web/src/westWalkLayout.ts)分开。8 条 OSM 折线与 4 组双向行人网校核，复算用 `python3 scripts/build_west_walk.py --check`。F 隧道、闸外层、M 口及商场二楼的 −4.1、−8.1、6.22、12.22 均为游戏高程。B1 中庭内部点、轿厢和商铺尺寸属手绘适配。保留室内稳定照明，降低雨声，复用室外日夜变化。招牌权利归各商标所有人。

首次检查时柯士甸站部分墙面被反向剔除，出口 C 的墙角侵入通道，升降机中段有背景穿入，圆方门框抢在桥头前显示。调整面向和转角、隔离楼层、后移入口后复查同一组机位。余下限制是地下剖面仍能看见边界、商场陈列和旅客动作经过简化，艺术广场天桥远景密度偏低。保留美术评审。

## 复验

1. 以原 118 个地点、56 条预设冻结统计，46 个地点能从广东道步行往返，34 条可直接起步。原先须在外区出发的圆方到 M+、艺术公园至草地球场、圆方经中环回尖沙咀现均从出生点完整跑通。另加 6 个目的地与两轮新预设，合计 124 个地点、58 条预设，其中 36 条可直接起步。
2. 在 `web` 中运行 `npm test`、`npm run build`。分别用 `node tests/route-times.mjs times`、`wet`、`night` 做 174 次终点验证。自动往返 F 和艺术公园 20 次，每个方向三次车厢途中读档，另按方向键等效输入逐段走完所有室内通道。分层与净空见[测试](../../../web/tests/west-walk.test.mjs)。
3. `npm run city-walk -- 57` 选择真实组合行程，升降机[中途存读](west-walk-validation/above.png)，到站后实按方向键。用 `node tests/city-film.mjs --west --review` 拍 39 个位置的晴天、雨夜对照，用 `--west --film` 拍连续片段。影片按章节选时和剪辑，静音，未用于帧率统计。
