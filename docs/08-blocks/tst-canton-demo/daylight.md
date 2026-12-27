# 从晨光到雨夜

2026-12-27 · 起点 `5908534a3f7075119826eb088ed87b56087e92ea` · [第二轮计划](../../06-production/city-next.md) · [50 秒实机短片](daylight-validation/daylight.mp4)

在广东道点右上角的时间或按 **T**。先选「固定時間」，拖到 06:15、12:00、18:15 或午夜。再点「一分鐘一天」，留意招牌泛光、窗灯、灯影和湿路面。上 H2 露天后排可以从街灯下驶过，按 V 在座位视角间切换。按 F 对比后处理。按 Esc 收起表盘，再按一次暂停。

| 清晨 06:30 | 午后 14:00 |
| --- | --- |
| [![清晨](daylight-validation/canton-6.5.png)](daylight-validation/canton-6.5.png) | [![午后](daylight-validation/canton-14.png)](daylight-validation/canton-14.png) |
| 日落前 18:00 | 雨夜 22:00 |
| [![日落前](daylight-validation/canton-18.png)](daylight-validation/canton-18.png) | [![雨夜](daylight-validation/canton-rain.png)](daylight-validation/canton-rain.png) |

[时钟](daylight-validation/clock.png) · [H2 露天上层](daylight-validation/upper-22.png) · [青马大桥](daylight-validation/bridge-18.75.png) · [机场快线车窗](daylight-validation/express-22.png)

## 两套时间

- 正常模式沿用每 900 个模拟秒一小时，跳过候车也走时。固定模式仅锁定日照时刻。缩时模式每 60 个游玩秒经过一昼夜，跨午夜更新星期，候车跳时和车辆倍速不放大缩时。手动拨时只改当日时刻。指定发车时段、预订夜游 H2K 时仍可能调钟。
- 巴士、港铁、乘客动作、店员搬货与雨势过渡继续按模拟秒走。通勤人流、店铺开门、夜班车可见性等既有时段条件跟随当地钟，调整时间可能即时换班。暂停菜单和游历菜单冻结时间。
- 存档保持 4.2，4.1 和原 4.2 缺字段时采用正常模式。正常浏览器需手动存读，受限预览只能在本页暂存。

## 光照实现与边界

[太阳与环境色](../../../web/src/solar.ts)以游戏坐标 +X 朝南、−Z 朝东做近春分的美术轨迹。固定日出 06:15、日落 18:15，正午附近最高 65°。不读取真实日期和气象。云层、雾、半球光、直射光与阴影共用采样，低角度影长有上限。夜间用反向月光。四分之一边长做亮部提取与两次模糊。F 同时切换原有景深与调色。

[广东道](../../../web/src/cantonLights.ts)从既有路灯与店面开口取位。楼上亮窗、地面光斑与沿视线拉长的雨夜反光按美术节奏编排。近景的士、巴士和高速交通跟随车身转向及坡度，刹车尾灯增强。[铁路](../../../web/src/railLandscape.ts)仅改地上外景，站内和车厢保留人工照明。局部车灯不照亮每个立面和路人，反光使用近似投射，离开广东道后没有全城逐店反射。独立背景车队未全部覆盖。

## 同条件复验

主流程 [WF-LIGHT 2.0 → 2.1](../../../workflows/10-hd2d/camera-lighting.md)，调用 WF-ITERATE 1.0、WF-SCENE 2.2 与 WF-MAINTAIN 1.0。复用既有地图、材质、角色、路线和 Three.js 0.188.0。完成日照、车厢与室外分离、局部光、后处理、交互、存档和实机对照。没有改地理数据、商户、角色原画或 Unity，跳过采集、角色绘制和烘焙。美术仍待玩家评审。

Chrome 159.0.8154.113，1152 × 648。把同一取景脚本放入起点和本次构建，以同一行程、位置和秒数各取 140 帧。位置、行程和镜头相同，模拟时间容差小于十亿分之一秒。见[逐帧数据](daylight-validation/views.json)。取样为画面缩至 96 × 54 后的 (R + 2G + B) / 4 均值，数值仅协助发现黑屏和过曝。

| 位置与条件 | 起点 | 本次 |
| --- | ---: | ---: |
| 广东道 14:00 | 104.8 | 105.6 |
| 广东道 18:00 | 81.6 | 85.5 |
| 广东道 22:00 | 81.7 | 81.3 |
| 广东道雨夜 | 75.5 | 83.2 |
| H2 露天上层 22:00 | 66.3 | 52.6 |
| 机场快线地上段 22:00 | 107.9 | 77.1 |
| 地下站 22:00 | 115.9 | 115.8 |

初测发现铁路外景不响应时间，现已接入。初版取景在 A21 第 838 秒还未进隧道，改为 920 秒。缩时测试从 23:59 起跨两次午夜，按实际星期增量比较，并等待下一帧再读模式。实测[跨日与保存](daylight-validation/clock.json)无页面错误。十处机位均保持角色跟踪，亮度低于 10 的画面采样比例最高 1.82%，高于 243 最高 9.24%。

在 web 下运行以下命令。短片用十段各五秒的固定帧实机采样加地点与时间，1280 × 720、30 fps、无声。地理与纹理沿用[原短片来源](resort-bus.md)。长测独立运行，计入下一批街道验证。

```sh
npm run build
npm test
npm run daylight -- --cycle
npm run solar-views
npm run menu
npm run smoke
npm run ride
for mode in times wet night; do node tests/route-times.mjs "$mode"; done
node tests/city-film.mjs --solar --film
npm run street-soak
```

201 项自动测试通过。原 56 条行程在周六清晨、周一雨天黄昏、周日晚间共 168 次模拟，抵达全部原终点。每组出生点可选 31 条。菜单、步行和 H2 上下车使用生产构建单独验证。
