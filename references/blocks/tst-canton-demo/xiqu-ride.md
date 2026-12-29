# 戲曲中心南行站至九龍公園徑

2026-12-29 核对，起点 `fcf7db8`。本批执行 WF-BUILDING 1.4 的可见面定位、街景拆件与材质调整，按 WF-ITERATE 1.1、WF-SCENE 2.7 做同机位复核。仅修改 Three.js 原有街块，沿用 WF-HD2D 2.1 浏览器分支，未重建 Unity、改交通数据或采集可再分发的照片。

## 位置与核验

沿用[广东道北段实景与 OSM 投影记录](north-extension.md)和[城巴 001403](../../../data/blocks/tst-canton-demo/transport-v1/stop-001403.json)。站点坐标在东侧学校前，戏曲中心建筑在西侧更北处。默认线路先北行上车再南行。按游戏 X 依次检查以下立面。

- −140 至 −116 对应 180、178 号，OSM 建筑 185139091、185139081。[中学概览](https://www.chsc.hk/ssp2025/sch_detail.php?lang_id=2&sch_id=190)与[校方地址](https://www.laichack.edu.hk/CustomPage/2/ContactUs.htm)用于核对 180 号。对照[2026 年 6 月街角实拍](https://commons.wikimedia.org/wiki/File:HK_-_Lai_Chack_Middle_School_-_麗澤中學_%282026_JUN%29_-_img_03.jpg)及[2020 年双校街墙](https://commons.wikimedia.org/wiki/File:HK_尖沙咀_TST_廣東道_Canton_Road_Government_Primary_School_n_Lai_Chack_Middle_School_morning_March_2020_SS2_03.jpg)，保留浅蓝圆角竖肋和米色塔身，补双侧网门、窗梃、遮檐与树荫。178 号只留门牌，考虑[立法会教育事务委员会资料](https://www.legco.gov.hk/yr2025/chinese/panels/ed/papers/ed20251003cb3-1369-2-c.pdf#page=7)中的校舍变动，未沿用旧照片中的小学校名。公告栏色块、门牌版式、校名高度和后勤巷细节按镜头设计。
- −116 至 −108 对应广东道游乐场，OSM 面 725443869。核查[康文署设施](https://www.lcsd.gov.hk/clpss/en/webApp/Facility/Details.do?ftid=8)与[油尖旺区议会 2024 年资料第 2 页](https://www.districtcouncils.gov.hk/ytm/doc/2024_2027/en/committee_meetings_doc/DFWC/25132/YTMDC_DFWC_Paper_2024_21.pdf#page=2)。采用蓝绿色羽毛球场、长椅、红色活动铺地和彩色游戏板。位置及尺寸经过压缩，器材以历史照片为造型参考，未确认现状。
- −108 至 −36.9 对应九龙公园，OSM 面 4977404。依[北望实景](https://commons.wikimedia.org/wiki/File:HK_TST_Kln_Park_Drive_view_north.JPG)表现石砌挡墙、绿色铁网、乔木及花槽。将连续几何球改为有接缝和排水孔的砌石墙，用项目既有树冠切片做错层植被。桥墩分别归入车桥和天桥，使侧视剖切时桥面和支撑同时隐去。真实桥位及层级沿用原记录。

## 实机复验

反馈为巡游中街景难辨。对照减弱移轴后的同路段，仍有地面连续暗窗、入口空白、林冠呈多面体、桥面隐去但桥墩孤立等问题。修改 [cantonNorth.ts](../../../web/src/cantonNorth.ts) 与 [xiquFront.ts](../../../web/src/xiquFront.ts)。在 web 目录执行 `npx tsc --noEmit`、`node --test tests/austin.test.mjs tests/xiqu-front.test.mjs` 和独立 Vite 构建。几何检查发现一簇下垂植物侵入步行净空，已后退并复测。

Chrome 1594×1062，检查模式，自动巡游以 1/30 秒模拟推进并读回状态，白天抽取 0、1、5、7、13、20、23、26、27、29、32、34、36 秒，21 时复验 1、5、23、29、36 秒。5 秒校门与站牌能分辨，23 秒竖排校名完整，29 秒挡墙和网栏有层次，36 秒桥墩随桥面隐藏。近景路灯和树冠仍会短暂掠过游乐场小字。以上为固定帧抽检，未验收连续过桥的遮挡过渡或整段美术。照片只作对照，未导入游戏。
