# 广东道 Three.js 试走

和 [Unity 工程](../unity/README.md) 并存的浏览器小样。直接读取仓库内的街区设计和原始图集，运行和构建不需要 Unity、Blender 或在线地图服务。请保留仓库目录结构。使用 Node.js 24+、npm 和支持 WebGL 2 的浏览器。

```sh
cd web
npm ci
npm run dev
```

打开终端打印的本机地址。在嵌入页面中先点一下画面。WASD 或方向键移动，Shift 快走，拖动也能走。向右走到海防道路牌右侧的开口，向上进入支路。V 循环切换普通、近景和基准镜头。F 切换景深与调色。Esc 暂停、查看操作或回到起点。

```sh
npm test
npm run build
npm run preview
```

最后一条命令通过 HTTP 提供可独立部署的 `dist/`。另起终端在 web 下执行 `npm run smoke`，它会自行启动生产预览并使用本机 Chrome 跑路线。设置 `OBSERVE_SECONDS=120 npm run smoke` 追加两分钟驻足。输出在仓库 `.local/three-canton/`。仅带 `?inspect` 时 canvas 会暴露当前步行位置、朝向与时间，供浏览器测试读取。

## 修改入口

- [walk.ts](src/walk.ts) 统一设计坐标、通行范围、车辆路径和搬运时序。[main.ts](src/main.ts) 处理输入、暂停与 WebGL 恢复。
- [art.ts](src/art.ts) 装载图集，按材质和几何体实例化重复件。[shops.ts](src/shops.ts) 管理街面、室内、雨篷与侧墙。[street.ts](src/street.ts) 摆放地面、站牌、路牌、树木和街道家具。
- [life.ts](src/life.ts) 将角色图集、[巴士](src/bus.ts) 和[的士](src/taxi.ts) 映射到可见物。[view.ts](src/view.ts) 负责镜头、实时光影和深度后处理。[occlusion.ts](src/occlusion.ts) 只对遮住角色的小片前景做点阵裁切。
- [测试与街区记录](../docs/08-blocks/tst-canton-demo/three-pilot.md) 和[技术评估](../docs/07-validation/three-feasibility.md) 说明许可、验证范围和未完成项。贴图改编和品牌保留各自权利说明。
