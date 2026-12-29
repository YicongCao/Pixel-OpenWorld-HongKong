# H2 自动巡游 · 从广东道到维港黄昏

[54 秒实机短片](cruise-review-validation/showcase.mp4) · [14 段剪辑的游戏时刻](cruise-review-validation/cuts.json) · [沿线 41 个复查点](cruise-review-validation/review.jpg) · [地图、站口和历史街景](../../../references/blocks/tst-canton-demo/cruise-review.md)

## 先看招牌

收到的截图里，H2 二层很清楚，对面的店铺却只剩色块。回看[前一版录像](autoplay-validation/cruise.mp4)，在 1594 × 1062 的同一画幅回到新太阳广场。旧版把车后第一排店面判为远景，车身又占约 66% 的画宽。新版保留步行的 25° 俯角，侧视基准距离由 28 调到 37，车宽约占 48%。让对街行人、橱窗和店招与乘客共享清晰范围，微缩感留给近景和深处的建筑。竖屏按车长另行适配。

| 观察点 | 实机证据 |
| --- | --- |
| 新太阳广场，约 14 时 03 分 | [原版复现](cruise-review-validation/before.jpg) · [新版移轴开](cruise-review-validation/arcade-on.jpg) · [同帧移轴关](cruise-review-validation/arcade-off.jpg) |
| 新游戏的傍晚和第二圈的夜间 | [傍晚发车](cruise-review-validation/sun-arcade.jpg) · [夜景回程](cruise-review-validation/night.jpg) · [竖屏](cruise-review-validation/portrait-ui.jpg) |
| 梳士巴利道 | [尖东站 J](cruise-review-validation/ets-j.jpg) · [城巴 001587](cruise-review-validation/bus-stop.jpg) |
| 过海和返程 | [红隧坡段](cruise-review-validation/tunnel.jpg) · [天星小轮](cruise-review-validation/harbour.jpg) · [钟楼](cruise-review-validation/clock.jpg) · [旺角站 E1](cruise-review-validation/mong-kok.jpg) |

[浏览器回归](../../../web/tests/autoplay-play.mjs)按 30 Hz 走到 57.2 秒，读档稳定后在 57.51 秒暂停。直接比较同一画布的 RGB 数据，测试区域和阈值均写入脚本。分别计算亮度的水平、垂直一阶差分平方和均值，移轴开除以关，1 表示该区域的边缘能量没有下降。旧图与新图取景不同，数值只比新版同帧的开关，肉眼另查两种取景和原速运动。测试样本通过不代表每栋楼都能辨字。

| H2 侧视 | 新太阳广场门楣 | 首排橱窗 | 车身 | 左下近景 | 红通道变化超过 5 的像素占比 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 下午 | 1.000 | 1.000 | 1.000 | 0.383 | 1.20% |
| 傍晚 | 1.000 | 1.000 | 1.000 | 0.360 | 1.07% |
| 回归条件 | ≥ 0.85 | ≥ 0.80 | ≥ 0.95 | < 0.86 | 0.3% 至 50% |

## 一次自动行程

新开自动巡游从 17 时 15 分起步。手动开局仍是 14 时，读档和途中重启巡游沿用玩家时钟。按 P 接管，乘车时按 V 换镜头，暂停菜单可单独切换「移軸景深」。[上车与联程操作](autoplay.md)保持不变。短片只剪掉行程间隔，没有为每个场景指定太阳位置。长候车时游戏自带的快进仍会推进城市时钟。

| 成片时间 | 复核与改动 |
| --- | --- |
| 00–12 秒 | 从[戏曲中心站对面的校舍](../../../references/blocks/tst-canton-demo/xiqu-ride.md)走近 H2，经梯级到露天层。近侧灯杆和树木按整件退场，避免截断树干。 |
| 12–24 秒 | 经海防道与新太阳广场，沿既有 J 斜道补齐朝车道的标识。候车棚有乘客停留，行人经过花坛和玻璃门廊。 |
| 24–30 秒 | [红隧](../../../references/blocks/tst-canton-demo/cross-tunnel.md)补回远侧灯带、风道和救援设施，避免坡段水面盖住车道。检查[港岛](../../../references/blocks/tst-canton-demo/wan-cruise.md)会展近墙、演艺学院、添马和中环码头。 |
| 30–44 秒 | 小轮离岸后镜头渐远，转向时水面根据画面内的天际线、日照方向和波纹取色。走到钟楼时，自动巡游默认镜头抬高，四个钟面按游戏时间走针，随后回到跟随视角。 |
| 44–54 秒 | [弥敦道](../../../references/blocks/tst-canton-demo/nathan-cruise.md)分开近侧楼墙、路面与对街。沿途看油麻地 C 和旺角 E1，再回广东道夜景。[上层和梯级照明](../../../references/blocks/tst-canton-demo/h2-saloon.md)随天色渐亮。 |

## 复验记录

2026-12-29，起始提交 `fcf7db8`，实机代码 `51a9fe9`，剪辑 `351f9e7`。WF-LIGHT 2.2 按此次反馈修订为 2.3，沿 WF-HD2D 2.1 Web 分支调用 WF-ITERATE 1.1、WF-SCENE 2.7、WF-BUILDING 1.4、WF-PROPS 1.1。输入为既有路线、港铁和街道资料、像素图集、程序建筑及用户反馈。保留地理和时刻表，不需重跑原始数据提取、Unity 烘焙或角色生产。

- 复查前版 53 秒录像及沿线取样。除首街外，初查 74 个位置，再以 1280 × 720 抽查 111 帧。对贴墙画面用 3 × 3 取样射线反查几何。重点回看约第 152 秒尖东近墙、181 秒高架、342 秒隧道水面、503 秒会展、951 秒码头回程及弥敦道。汇总图按行程取样，短片按秒解码复看。抽查时间为正常速度播放秒数，与快进后的模拟时间有别。
- 在 `web` 运行 `npm run build`、`npm test`（378 项通过）、`npm run autoplay`、`npm run seat-cameras`、`npm run harbour` 和 `npm run daylight`。另从发布页确认自动行走、接管及第 81 条联程仍可用。
- 在同目录依次执行 `node tests/city-film.mjs --showcase --review`、`node tests/city-film.mjs --showcase --film --ambience` 和 `node tests/planner-film.mjs --showcase`。使用实际游戏帧与环境音，固定 30 Hz，1280 × 720，1,620 帧，48 kHz 双声道。固定步长录制不代表设备实时帧率。
- 站棚、花坛摆位和隧道顶板上方是缩尺编排。水面反射依赖屏幕内图像，画面外建筑不会完整倒映。部分转弯边缘仍可见建筑截面，小字也可能被真实的树冠和灯杆短暂挡住。未做全线路 GPU 长测，仍待玩家美术评审。
