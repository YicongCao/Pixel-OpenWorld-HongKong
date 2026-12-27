# 淺水灣道至泳灘與麗海堤岸路

2026-12-27，起點 `c563b34`。WF-BLOCK 2.1 的地理取證及步網核對，延續[港島南](south.md)。[派生檔](../../../data/blocks/tst-canton-demo/repulse-walk.json)保留原始頂點、屬性與參考投影，未套用遊戲的站台寬度、階高、路線動畫或班次。場景、效果及實機驗收另計。

## 兩側車站

[運輸署完整表](https://data.gov.hk/tc-data/dataset/hk-td-tis_14-routes-fares-xml)生成時間 2026-12-21 13:47:14。按[觀光巴士記錄](sightseeing.md)核對[城巴 H3](https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/H3/outbound)及 [H4](https://rt.data.gov.hk/v2/transport/citybus/route-stop/CTB/H4/outbound)，均用 outbound 及運輸署方向 1。兩側中英文站名相同「淺水灣海灘, 淺水灣道」及 Repulse Bay Beach, Repulse Bay Road，均為用途 3，可上落。沿用[歸檔站表](../../../data/blocks/tst-canton-demo/sightseeing.json)及[資料條款](https://data.gov.hk/tc/terms-and-conditions)。

| 路線與運輸署路線號 | 前站 → 本站站序 → 後站 | TD ／ CTB | 城巴投影 (u, v) | 步網接法 |
|---|---|---|---|---|
| H3 1000608 | 深水灣 → 6 → 赤柱廣場 | 436 ／ 002252 | 2.13, 5.18 | 內陸側 `h3Path` 逆 270008868、逆 270009074 至 v0 |
| H4 1000609 | 赤柱廣場 → 3 → 深水灣 | 411 ／ 002241 | −14.05, 10.52 | 泳灘側 `h4Path` 逆 270008911 至 v2，無須再橫過淺水灣道 |

兩份站點投影分別相距 4.917、28.099 米。H4 的 TD (−1.4, 10.19) 偏向橫道，保留兩者，不根據共名或鄰近站柱合站。兩側引路均保存包含站位的整條人行路，站柱、下客門與人行路之間的短接由舞台處理。不能將引路全長算成乘客從車門起的步程。

## 步道取證與高程

地政總署 [3DPN](https://portal.csdi.gov.hk/csdi-webpage/dataset/landsd_rcd_1637222018065_52265) 2026-09-16 [GeoJSON](https://static.csdi.gov.hk/csdi-webpage/download/common/4f1f5cadaaf4a1a7464fb71086f2a7395a0feda3f373003cb2fb4ac38d39032a)，按 [CSDI 條款](https://portal.csdi.gov.hk/csdi-webpage/doc/TNC)及[字典 v2.2](../../../data/hong-kong/reference/3DPN_DataDictionary_v2.2.pdf#page=22)。以三維原點精確相等串接，`routes.beach` 共 20 段、29 點、367.1021 米，淨降 16.0583 米。下表負號為逆原資料方向，v 為從零開始的頂點編號。

| 頂點 | PedestrianRouteID | 實測資料與場景限制 |
|---|---|---|
| 0–2 | −270009076、−270009075 | 淺水灣道燈控 30 只佔 v0–1，10.5445 米，(9.02, 5.05) 至 (9.17, 9.79)，無另列安全島。v2 接 H4 側人行路 |
| 2–5 | −270008991、270008920、−270008994 | v4–5 第一段樓梯，18.6621 降至 14.9231 mHKPD |
| 5–11 | −270008944、−270008956、−270008864 | 斜行人路仍有落差。v10–11 海灘道樓梯由 10.5268 降至 5.4821 mHKPD |
| 11–15 | −270008985、270013341、−270009046 | v14–15 海灘道小心過路 32，4.3979 米，(34.21, 30.42) 至 (33.67, 32.33)，無燈控依據 |
| 15–19 | −270009045、−270013340、−270008897、270008973 | v18–19 斜道 11，5.2933 降至 4.6674 mHKPD。上游兩段樓梯限制全程無障礙通行 |
| 19–22 | 270008919、270008979 | 入泳灘外部步網，v20 局部抬升，保留實際點序 |
| 22–25 | 270008853 | 沿內側繞行 108.369 米。另一條 `parallel` 270008900 沿海側直達同兩端，58.0333 米，不能直接刪除中段頂點替代 |
| 25–28 | 270008901、270008884 | 止於 (−38.37, 48.35)，3.8458 mHKPD。接 `seaview` 逆 270008863 轉入麗海堤岸路，另計 28.1898 米，至 6.1526 mHKPD |

[Geofabrik 香港 PBF](https://download.geofabrik.de/asia/china/hong-kong.html) 2026-12-25T21:21:35Z，© [OpenStreetMap 貢獻者](https://www.openstreetmap.org/copyright)，ODbL 1.0。以 1055099649、93357594、227778944 核對樓梯／中段／樓梯，1125775729 佐證海灘道無燈橫道。鄰近的 node 6705051571 為 H127 交通燈，不能由此推定相位。舊參考 node 9695235908 (−38.69, 2.58) 位於支路 93073607，不在淺水灣道 95473824 上，不能支持在舊場景 u=−34.6 處橫越幹道。站群、影灣園商場 227779866、淺水灣泳灘大樓 227778952 和麗海堤岸路 93073566 僅作方位參照。所有步網連接仍以 3DPN 為準。

## 時段性質

- 五條鏈全部 25 段均為啟用、戶外、雙向，無 AccessTimeID。資料未記錄固定通行時段，不能保證現場 24 小時開放、天氣影響或臨時封路。過路燈時序另作遊戲設計。
- [觀光城巴常見問題](https://www.hkcitysightseeing.com/faq)列每日 H3 中環首末班為 10:00、17:00，H4 赤柱為 11:00、18:00，均為起站時間。FAQ 以赤柱村概稱，站序採用城巴與運輸署對照表。沒有將起站時間當作淺水灣到站時間。
- [康文署南區泳灘](https://www.lcsd.gov.hk/tc/beach/index/beach-location-hk/beach-address-south.html)及[救生員當值時間表](https://www.lcsd.gov.hk/tc/beach/index/beach-life.html)列淺水灣泳灘位於海灘道。3 月及 11 月 08:00–17:00，4–10 月 09:00–18:00，6–8 月週末及公眾假期延至 08:00–19:00，12–2 月暫停救生服務。這些時段只規管救生當值，不用來關閉人行路或判斷可否下水。

## 離線復驗

使用 [Python 腳本](../../../scripts/build_repulse_walk.py)及既有 pyproj、osmium 環境。預設讀取 `.local/bbi/3dpn.zip` 和 `.local/island-rail/hk.pbf`，可用 `--archive`、`--pbf` 指向同版檔案。完整雜湊見派生檔 sources。

```sh
python3 scripts/build_repulse_walk.py --check
```

移除 `--check` 只重建該 JSON。實跑檢查輸入版本、465892 筆 GeoJSON 框架、雙向逐點相等、支路接點、站序用途與 OSM 道路歸屬，再按位元組比較，結果 SHA-256 前 16 位 `0b78a30851db64b5`。經緯度為 OGC:CRS84，平面轉 EPSG:2326，HKPD 高程 EPSG:5738 獨立保存。三維路長先以米計算。`xz` 套用[海港基準](harbour-links.md)的 0.45 倍平面投影，`uv` 再以 [H3 站](../../../web/src/southLayout.ts)的 (3161.99, −724.42, yaw 1.181) 為原點，向前及向右為正。高程未映射遊戲 Y。
