# 太子到深水埗的街市步行线

2026-12-29 · [路径与历史照片](../../../references/blocks/tst-canton-demo/ssp.md) · [游戏路线](../../../web/src/sspLayout.ts) · [回归测试](../../../web/tests/ssp.test.mjs)

用 `?walk=ssp` 从太子站 B2 外直接走到深水埗站 C2 外，`?walk=ssp-return` 傍晚反向走。

从广东道选「太子 → 鴨寮街 → 深水埗」联程。走到中间道，乘九巴 2 号至旺角，沿既有步行网到太子 B2 外。过[彌敦道安全岛](ssp-validation/island.jpg)，沿長沙灣道到[南昌街](ssp-validation/nam.jpg)再转入[鴨寮街排档](ssp-validation/ap.jpg)。北河街的 [A2 口](ssp-validation/a2.jpg)是一条短支路，主路通到桂林街的 [C2 口](ssp-validation/c2.jpg)。两处均止于站外。九巴 2 号沿用有顶双层巴士。

- 新增十个可选点，直行由 B2 外至 C2 外约 553 游戏米。原图约 1,240 米，沿用整体压缩并局部摆正转角，统一游戏地面高 0.22。13 段过街有九段使用模拟信号，四段采用观察通行。
- 31 个排档分列两侧。摊主举钻示范，买家靠近后离开。[傍晚雨中](ssp-validation/ap19.jpg)伸长棚布，[夜间](ssp-validation/radio22.jpg)卷帘收摊。时段、价格、人物工作和车辆均为编排。店面未核实现营品牌，仍留待美术精修。
- 从太子开始的街角、两排排档背面、立面和站口采用程序模型。初检发现斜街的世界坐标包围盒覆盖站前，令港铁入口消失。改为将视线变换到模型局部空间，整摊一起切隐，后退站口以留出站前空地。固定机位复查两处站名和白帽可见。

## 复验

起点 `8e04ac9`。WF-BLOCK 2.1 调用 WF-HD2D 2.1、WF-BUILDING 1.4、WF-PROPS 1.1、WF-SCENE 2.6、WF-LIGHT 2.1、WF-ITERATE 1.1。复算行人网，核对站口和旧照，搭建路面、街侧和活动，复验连续通行与遮挡。沿用 Three.js 图集、已有公交和角色动作，无需新增图集或重建 Unity。照片仅作观察，用户美术验收待定。

在 web 目录执行 `node --test tests/ssp.test.mjs tests/prince.test.mjs tests/island-journey.test.mjs`，14 项通过。逐段查路面、双肩净空和正中及左右 20 度视线。实跑 B2 至 C2 往返，每次过街中途编解码存档，另检验手动双向过街、出口显隐、举钻、雨棚和收档。

用 `npm run build` 后运行下列命令定位联程。独立副本在界限街过街中途保存，重载后抵达 C2，乘车记录仅有 n2。主仓合并版另用 Chrome 1152 × 648 视口检查移轴，按游戏时间 11 时晴、19 时雨和 22 时晴从存档点逐帧取图。功能回放不用于测帧率。

```sh
npm run city-walk -- "$(node --input-type=module -e "import {routes} from './src/packages.ts'; console.log(routes.findIndex(r => r.title === '太子 → 鴨寮街 → 深水埗'))")"
```
