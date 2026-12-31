# 黄昏穿过博物馆道

2026-12-31，起始提交 `70b4670`，v27。WF-ITERATE 1.1 调用 WF-LIGHT 2.3、WF-SCENE 2.7 及 WF-HD2D 2.1 的浏览器分支。承接[西九文化区](west-kowloon.md)、[九龙至西九](kowloon-drive.md)和[香港西九龙站联程](west-walk.md)的道路、站点、投影、几何与通行边。仅改变实机可见面、灯光与场景活动，不改原始地理数据、路网、游戏时钟、商户、Unity 资产或全局景深。

## 本次补查

- 对照[港铁九龙站街道图](../../../data/hong-kong/mtr/mtr-maps-kow.pdf)与 [M+ 导览图第 8 页](https://webmedia.mplus.org.hk/documents/202609-mplus-map-en.pdf#page=8)（SHA-256 前缀 `e7846d6cf066b3b1`）核对雅翔道、柯士甸道西、艺术广场天桥、修复保管中心、博物馆道、艺术公园和故宫前地的相对次序。[M+ 到访说明](https://www.mplus.org.hk/en/plan-your-visit/)说明博物馆道 38 号上下客区。照片和地图只用于观察，不纳入仓库。
- [2023 年 W4 开办报道](https://english.dotdotnews.com/a/202310/14/AP652a0a86e4b0935e5020d66f.html)现场图 `3be80389bc4d6d50` 可见色块横牌、M+ 白字、深退入口和顶层绿化。[入口照片](https://img.fun-life.com.tw/HK/m-museum/1.jpg) `a24381a80e628e7f` 可见白色吊灯和分叉吊杆。[艺术广场天桥](https://www.tradelinkmedia.biz/publications/7/news/3578) 和[文化道现场](https://note.com/sophie_bl_hk/n/nd835d83ea9d8) `0e7263d072d8337e` 用于对照浅色梁柱、花槽、顶板与灯位。历史牌面不当作当前展讯。标识权利归原权利人。
- M+ 横牌与雨篷压缩在侧视可见区，使用项目现有的士和角色。桥边柱廊、检修庭院、导向牌、亮窗、装饰旗及三对驻足后折返的访客为设计编排，未将廊下投影接入天桥。柯士甸道西沿用已有的两段有盖路，只把远侧壁和灯带留在剖面里。

## 复验

以默认巡游 `launchGame()` 从第 0 秒起每步 1/30 秒推进，Chrome 1280×720 对 v27 第 1300–1585 秒每 5 秒取样。射线在 1442–1443 秒先碰西隧办公室，1500–1502 秒命中故宫外墙格栅，1519–1523 秒命中修复保管中心及管理局大楼，1525–1528 秒命中雅翔道高架。在 H2 侧视按镜头方向与建筑中心的相对位置整栋剖切，保留 1481 秒驶近时的故宫入口。车内及步行继续沿用原可见性。

修订后抽查 34 个位置。第 1435 秒路口后见柱廊，1446 秒经过 M+ 雨篷及的士，1453 秒经过灯下候车队列，1500、1520 秒车身和对岸景物不再被格栅或楼墙盖住。1442–1456.5 秒另连续录制 435 帧侧视实机，视频只作本机复查。侧向剖面仍可能在急弯处见到建筑切换。未验证所有视距、天气和节庆组合，未作用户美术验收。

在 web 下执行 `node --test tests/west-reel.test.mjs tests/kowloon-drive.test.mjs tests/west.test.mjs tests/west-walk.test.mjs tests/coach-infill.test.mjs` 和 `npx tsc --noEmit`。检查视线两侧、停站期间角色动线、12 米车辆净空、步行连接及高架桥下可见性。30 项测试和类型检查均通过。
