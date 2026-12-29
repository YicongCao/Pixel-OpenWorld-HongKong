# 城门河上游 · 从沙田公园到大围 A 口的路径依据

2026-12-29 · [上轮两条候选](sha-river.md) · [派生数据与坐标](../../../data/blocks/tst-canton-demo/taiwai-walk.json) · [游戏实施与实拍](../../../docs/08-blocks/tst-canton-demo/taiwai.md)

## 为什么能缩短旧路线

[原筛选](../../../scripts/build_sha_river.py)限定在户外路径。排除限时边后，从 150014338 末点到 150032271 起点要绕行 3,567.69 米。检查狮子山隧道公路旁[三维行人道路网](https://portal.csdi.gov.hk/csdi-webpage/dataset/landsd_rcd_1637222018065_52265)后，发现行人隧道 150031089 的 Location 为 2。该段启用、双向、无 AccessTimeID，类型为 4，首尾的三维坐标均在原图的节点中。

[复算脚本](../../../scripts/build_taiwai_walk.py)只增加这段长 35.54 米的双向边。最短路第 24 段逆向使用它，共 64 段、1,887.79 米。反向求解长度相同。未合并上方车道、桥梁及交叉但高度不同的行人线。原始过路特征有六条，游戏压缩成三组过街。图端点和 OSM 出口仍相距 2.019 米，测绘长度计至图端点。

地政总署归档为 2026-09-16，另用 [Geofabrik 香港](https://download.geofabrik.de/asia/china/hong-kong.html) 2026-12-25 提取作独立校核。© OpenStreetMap contributors，遵循 [ODbL](https://www.openstreetmap.org/copyright)。两份原始文件及投影输入的 SHA-256 已存入派生文件。lonLatH 是经纬度及 HKPD 高程，enh 是香港 1980 方格网与 HKPD，uvh 为沙田局部平面与原高程。游戏舞台另设高差。

```sh
python3 scripts/build_taiwai_walk.py --archive .local/bbi/3dpn.zip --pbf .local/island-rail/hk.pbf --check
```

## 沿线定位

- 大涌桥 693943247、狮子山隧道公路 48745009／48745523 和文礼路 136991405 用来区分桥、车道和步道。桥端沿用[沥源桥实景](sha-river.md)的石栏、砖色与灯柱关系。
- 香港文化博物馆 859119425、文礼阁 149908116、大围明渠 281480470、大围游乐场 390465978 及村南道 261065205／261065206 用于确定沿途可见物和先后关系。外立面、门窗细节和景深取舍为场景设计，未逐栋实测。
- [港铁大围站位置图](https://www.mtr.com.hk/archive/ch/services/layouts/taw.pdf)与[既有东铁核对](east-rail.md)用于车站层次，出口采用 [A 口节点](https://www.openstreetmap.org/node/3035882934)。本轮查看的站图摘要为 `74a12ecec01bef268c577b4549991a213309d4edf9cd519f6bd8aae8e4cd6b93`。保留站外边界，未据此推断站内通道或开放时间。未再分发站图原件。
