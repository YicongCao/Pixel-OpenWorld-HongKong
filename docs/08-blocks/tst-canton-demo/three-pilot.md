# 广东道 Three.js 试走 v1

2026-12-26 · 起点 `7c2f4c0` · [运行与操作](../../../web/README.md) · [技术决策与数据核查](../../07-validation/three-feasibility.md)。本批回应建模单调与程序化制作可行性。保留原版，独立实现同一设计街段，供横向检查和美术评审。

## 输入与合同

- 复用 [广东道设计](../../../data/blocks/tst-canton-demo/layout.json) 与[交通摆位](../../../data/blocks/tst-canton-demo/transport-v1/design-instances.json)。OSM 中心线约 151.4 米压缩至 68.131 游戏米。1 单位为 1 游戏米，北为 −X、东为 −Z，高度 Y。原 z 在入口翻转一次。主角出生于 X=−5、Z=−2，地面 Y=0.22。海防道方向支路 X≈26.07，走至 Z=−19。地面通行带和固定物足迹在 [walk.ts](../../../web/src/walk.ts)，几何与碰撞都引用该配置。车道、店内和支路尽头之外不开放。
- 对照 [Unity 既有实机](transport-validation/player/start.png) 与 [Web 基准镜头](validation/three-v1/baseline.png)。透视垂直 24°、俯角 25°，方位固定。基准距离 49 米，普通 41 米，近景 28 米。1920×1080 视口内部上限宽 1100 像素，随画幅调整。普通视角白帽约占画高 9%。F 关闭深度虚化与调色，保留实时阴影。两版目标偏移、比例细节、交通相位不同，不能逐像素评判。
- [白帽四向 28 帧](../../../assets/blocks/tst-nathan-haiphong/generated/hero/manifest.json) 用原始左下矩形转顶部坐标，1.9 米、足底锚点、按移动距离换帧。[市民、街物、四格材质](../../../assets/blocks/tst-canton-demo/generated/polish-v1/manifest.json) 以真实 alpha 包围盒取行人和街物，避免跨格带入旁人脚部。行人只有侧向。材质改编自 [LN9267](https://commons.wikimedia.org/wiki/File:Haiphong_Road_13-04-2024.jpg)，图集取样和缩放沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。
- [Apple 标识](../../../assets/blocks/tst-canton-demo/generated/brands-v1/manifest.json) 为生成近似，[莎莎标识](../../../assets/blocks/tst-canton-demo/authored/brands-v1/manifest.json) 为原站图形的区域取样。品牌权利各自保留。[门店](../../../references/blocks/tst-canton-demo/README.md)与[交通](../../../references/blocks/tst-canton-demo/transport-v1/README.md)沿用 2026-11-01 核对记录。地址与店铺相邻关系的设计压缩分开理解，普通铺面无新增商户认定。
- 可编辑源和实例参数在 [建筑](../../../web/src/shops.ts)、[街面](../../../web/src/street.ts)、[车辆和人流](../../../web/src/life.ts)。每栋沿本地 +Z 展示，转角侧模旋转 ±90°。展示室内不可进入。巴士和的士以地面中心为轴心，+X 前进、车轮独立旋转。H2 经过港威酒店站，不靠站。时序、搬运、路灯和陈列均为设计。

## 执行与反馈

主流程 WF-MAINTAIN 1.0。按 WF-BLOCK 2.0 的范围、既有证据与设计边界，调用 WF-HD2D 2.0 → 2.1 浏览器小样分支、WF-ITERATE 1.0、WF-BUILDING 1.2 → 1.3、WF-CHAR 2.0、WF-PROPS 1.1、WF-SCENE 1.1 与 WF-LIGHT 2.0 的适用部分。复用街区取证、角色及概念，不重跑数据提取或出图。本批以程序生成网格，跳过外部模型导入、Unity 烘焙与独立 Player 重建。

首次试走发现前景树挡路，侧墙跨入主墙盖住窗格，灯箱只露背板。调整前景位置、转角接缝和侧向发光面，加入前景遮挡时的局部点阵裁切，按相同路线复验。WF-BUILDING 增加转角与遮挡检查，WF-HD2D 明确换运行时的验证边界。玻璃为绘制反射纹理，地面有接触阴影与明暗渐变，未做真实反射捕捉或全局照明。楼上窗格和次要商铺仍有复用痕迹。

## 实机证据

[普通视角](validation/three-v1/start.png) · [近景无后处理](validation/three-v1/close.png) · [路口](validation/three-v1/route-2.png) · [支路](validation/three-v1/route-3.png) · [H2 经过](validation/three-v1/pass.png) · [自动回归记录](validation/three-v1/result.json)

在 Node 26.13.1、Three.js 0.188.0、Vite 8.4.6、TypeScript 7.1.2 上通过生产构建和 8 项测试。Playwright Core 1.66.1 启动本机 Chrome，实际按键以 1920×1080 视口完成 6 个路线点的正反共 12 次检查，另测暂停冻结、返回起点、按键切镜、关闭效果和 390×844 竖屏鼠标拖动。未在实体手机测试。以 1280×720 视口、1100×619 内部画幅驻足 120.01 秒，记录 7,201 个 requestAnimationFrame 间隔，P50 为 16.7 ms，P95 为 16.8 ms，结束 JS 堆约 15.1 MB。浏览器未报告脚本、控制台错误或资源请求失败。上述间隔包含浏览器调度，不代表 GPU 耗时或 Unity 对比跑分，JS 堆不包括全部纹理和显存。

状态为局部技术验证，待美术评审。本次不覆盖多层地形、真实人群寻路、声景、夜景、存档或十分钟性能。未修改 Unity 资产和原始地图。提交与推送以本批 Git 记录为准。
