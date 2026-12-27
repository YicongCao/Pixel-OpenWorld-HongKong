# 坚拿道桥下与骆克道路面

2026-12-27 · 基线 `b99cc4d` · [步行网](lockhart-walk.md) · [街屋](lockhart-front.md) · [人物活动](lockhart-life.md) · [实机记录](../../../docs/08-blocks/tst-canton-demo/lockhart-walk.md)

## 照片与使用范围

这三张 Wikimedia Commons 原图摄于 2019 年 6 月。2026-12-27 目视核查，表列原文件 SHA-256 的前 16 位。只从照片观察构造与相对位置，不包含照片贴图或品牌剪裁。作者、许可及完整元数据由链接指向各原图页。

| 照片 | 文件摘要 | 采用的观察与未采用的内容 |
|---|---|---|
| [桥底正面](https://commons.wikimedia.org/wiki/File:HK_CWB_銅鑼灣_Causeway_Bay_駱克道_Lockhart_Road_堅拿道_Canal_Road_flyover_June_2019_SSG_01.jpg) | `3ca1479d508bdcce` | 平行深梁、横向盖梁、混凝土立柱、排水管、路中金属栏和单车。过街口前保留通道，车道字样方向按游戏镜头调整。 |
| [路口侧视](https://commons.wikimedia.org/wiki/File:HK_CWB_銅鑼灣_Causeway_Bay_駱克道_Lockhart_Road_堅拿道_Canal_Road_flyover_June_2019_SSG_02.jpg) | `4fa74156622580eb` | 中英街名、侧街纵深和桥缘阴影。围墙颜色只能证明当年状态，未据此认定当前开放的入口。 |
| [公厕侧面](https://commons.wikimedia.org/wiki/File:HK_CWB_銅鑼灣_Causeway_Bay_駱克道_Lockhart_Road_堅拿道_Canal_Road_flyover_public_toilet_June_2019_SSG_03.jpg) | `035cbb49113ebe46` | 浅砖分段、深色格栅与入口照明。与 OSM 1013426289 的用途交叉核对，仅做桥下外观。 |

## 游戏取舍

- [桥体](../../../web/src/lockhartCanal.ts)按桥面和路缘分段，镜头进桥下时移开近侧遮挡，保留对侧柱、梁、设施和阴影。桥上车流与桥下步道独立，不能从地面直接跳上桥。示意梁数、桥面高度、单车数量和车流均未实测。
- [街面](../../../web/src/lockhartStreet.ts)与[街道控制点](../../../web/src/lockhartLayout.ts)共用中心线和法向。以地面 0.22、车道约 0.10 的场景单位对接旧铺地，波斯富街端向原较高的路面过渡。3DPN 的 14 段过路按连续同类合并成 11 处互动，保留安全岛和岔路。5 处灯控按 28 秒游戏周期走，实际交通灯时序和当地通行规则未导入。
- [轩尼诗道交叉口](../../../web/src/lockhartJunction.ts)两股车流与行人灯共用时钟。岛上乘客分两个绿灯过街。两条电车轨道沿用旧莊士敦道线形，站岛接驳另算。对街沿用同一区域的窗、雨篷、门厅比例，未确认的铺面不挂商标。
- [环境声](../../../web/src/ambience.ts)复用原有 Web Audio 噪声与衰减，桥下低频、经过的引擎声、配送时段的车轮碰响分别跟随位置、交通钟和手推车周期。没有录制或冒充现场音频。
