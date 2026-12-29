# 芳和里輪椅生活圈

臺北市大安區芳和里的輪椅生活圈專題：給長者用的大字導航、分析地圖，以及給政府的改善建議。

## 內容

- `index.html`：專題網站
- `map.html`：互動地圖與輪椅導航（`map.html#easy` 是大字導航）
- `walk.html`：3D 街道走訪，可以自由走動，也有導航（原始碼在 `src/walk.js`）
- `qgis/`：QGIS 專案 `fanghe_15min.qgz`、圖層 `fanghe_layers.gpkg` 和輸出的地圖

下載後用瀏覽器開啟 `index.html` 就能使用，不用安裝。

## 限制

路線只避開圖資中已登錄的階梯，不保證輪椅一定能通行。公開資料沒有人行道寬度、坡度和路緣斜坡。推行速度每秒 0.7 公尺是假設值。3D 走訪裡約一半的建築高度是推估的，外牆和公園的樹是示意，地面沒有坡度。

## 資料來源

- 地圖資料 © OpenStreetMap 貢獻者（ODbL）、Overture Maps Foundation（2026-12-16 版）
- 地圖套件 Leaflet，授權見 `leaflet-LICENSE.txt`
- 3D 套件 three.js，授權見 `three-LICENSE.txt`
- 訪談與問卷：2026 年 12 月 9 日，受訪者不具名
- 插圖由 AI 協助繪製
