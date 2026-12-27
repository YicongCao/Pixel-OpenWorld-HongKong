# 旺角的一场雨 · 通菜街、花园街与空中花园

[第二轮 03](../../06-production/city-next.md) · [93 秒实机片段](market-day-validation/market.mp4) · [雨中存档与到达记录](market-day-validation/run.json)

按 B 选「旺角過雲雨 → 空中花園 → 女人街」，以新游戏午后出发。港铁到旺角站 E2，经银行中心、山东街入通菜街。镜头移近后看摊主接货，第二个包挂好不久开始下雨。沿店铺去波鞋街，搭两段扶梯上空中花园，原路下楼，在[原摊位](market-day-validation/back.jpg)检查四件货，最后步行到[旺角站 D3](market-day-validation/end.png)。

## 让路人和货品有去向

- [摊档和营业证据](../../../references/blocks/tst-canton-demo/market-stall.md)与[铺面依据](../../../references/blocks/tst-canton-demo/mong-kok-detail.md)分别记载。12:00 开始搭架，12:06 开档，22:30 收摊，23:00 撤架。时刻和进货为游戏安排，货件和顾客均为虚构。清晨依然可逛街，热闹程度与营业时段不同。
- 每个游戏日首次在营业时间进入通菜街的中央通道触发一批货，56 秒走完。车停靠，摊主逐个提起挂包，把[纸箱折平](market-day-validation/fold.jpg)留在摊边，空车离开。外出、换层和跨区仍推进同一个进度。再次到访保留结果。旧存档缺记录时由城市日和时钟推算，新档写 4.3。以 [marketDay.ts](../../../web/src/marketDay.ts) 的进度重建每件货所在位置。
- 仅这条行程停下观看时有一次过云雨。自由行走、取消停留或其他行程保留玩家的天气选择。篷边随雨量放低，雨滴落到排水口。四名顾客在两端选择檐下或中间通道，街内其他行人让过货车。轮响、挂钩碰响和收箱声按同一动作时钟合成。雨天切晴后会收篷，仍可手动切换时段。
- 同日已到货就不会重演。想再看一轮，可推进一日后午后重访。日夜快进会加快打烊，建议以正常或固定时钟观察。钟表跳时不会为已交付的包另造一批。

## 同一时刻的取景

| 位置 | 午后 | 午后雨 | 夜 | 夜雨 |
| --- | --- | --- | --- | --- |
| 挂架 | [查看](market-day-validation/stall-day.jpg) | [查看](market-day-validation/stall-wet.jpg) | [查看](market-day-validation/stall-night.jpg) | [查看](market-day-validation/stall-storm.jpg) |
| 龍豐 | [查看](market-day-validation/shop-day.jpg) | [查看](market-day-validation/shop-wet.jpg) | [查看](market-day-validation/shop-night.jpg) | [查看](market-day-validation/shop-storm.jpg) |
| 一楼入口 | [查看](market-day-validation/entrance-day.jpg) | [查看](market-day-validation/entrance-wet.jpg) | [查看](market-day-validation/entrance-night.jpg) | [查看](market-day-validation/entrance-storm.jpg) |
| 空中花园 | [查看](market-day-validation/garden-day.jpg) | [查看](market-day-validation/garden-wet.jpg) | [查看](market-day-validation/garden-night.jpg) | [查看](market-day-validation/garden-storm.jpg) |

## 执行及检查

2026-12-27 从 `7a5da14` 集成，单档预研与上一阶段取证并行。WF-BLOCK 2.1 沿用原有旺角站口、过街与两组扶梯，不重建地理骨架。调用 WF-PROPS 1.1、WF-BUILDING 1.4、WF-ITERATE 1.0、WF-SCENE 2.3 和 WF-LIGHT 2.1。同一卷闸和雨篷结构已用于信和中心与雅兰中心，信和参考 2012 和 2014 年历史照片，未核准为当前样貌。沿用已采用的角色贴图，无需重绘或 Unity 烘焙。同期按圆方官网楼层图补齐上一批两间已建金区店铺编号。

初拍时摊主与手袋重合，复查后把人移到挂钩侧面，取货至挂上时让货物在身前移动。旧录像脚本沿用上一个步行焦距，已按当前档位切到每次指定的镜头。夜间回归原先假定出发天气不变，现仅对本条游历营业时的过云雨单列断言。

在 `web` 运行 `npm test` 与 `npm run build`。用 `node tests/route-times.mjs` 的 times、wet、night 三种配置跑 59 条联程。用 `npm run city-walk -- 58` 从真实菜单进游戏，[第三件转手时存读](market-day-validation/above.png)，完成全程。用 `node tests/city-film.mjs --market --review` 复现 23 个机位与时点各四种条件，用 `--market --film` 录制。片中通菜街段连续 57 秒，其他地点做了分段和选时，无声。出生点可选 37 条预设。

仍需美术复核。演员用原像素转面和走路帧，手部借提袋位置表现，尚无独立抓握动作。实际商户编号与游戏入口摆位分开，招牌按游戏像素尺寸重绘，商标不含在代码许可中。
