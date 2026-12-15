# 瀏覽器測試

用 Playwright（Chromium）實際開網站來檢查。先在 repo 根目錄開兩個本機伺服器：

```sh
python3 -m http.server 8765 &                       # 一般測試
mkdir -p /tmp/swroot && ln -sfn "$PWD" /tmp/swroot/japanese-reading
(cd /tmp/swroot && python3 -m http.server 8766 &)    # v4：模擬 GitHub Pages 的子路徑
```

然後執行 `node tools/tests/<檔名>.js`，每支最後印出 `errors []` 或 `ERRORS []` 代表沒有錯誤。

| 檔案 | 檢查內容 |
| --- | --- |
| `verify.js` | 首頁、閱讀頁、單字本、英文介面等基本流程 |
| `v3.js` | 壞掉的 localStorage、上一頁／下一頁、亮暗色對比 |
| `v4.js` | 慢速網路下的版面位移（CLS）、service worker 離線與子路徑 |
| `fix2.js` | 測驗、剪票、首頁進度 |
| `contrast2.js` | 文字對比是否達 WCAG AA |
| `lv.js` | 各級別站數，用「下一站」走完整條路線 |
| `features.js` | 單字複習卡、文法總覽、學習紀錄、聽力模式 |
| `gsheet.js` | 文法卡的「文中句子」是否和文章一字不差 |
| `cov2.js` | 振假名覆蓋：列出沒有讀音的漢字 |
| `practice.js` | 文法練習、考前複習：出題、作答、交卷、換級別、回原文 |
| `furi.js` | N2、N1 預設隱藏讀音、點詞顯示讀音、開關分開記住 |
| `mockhist.js` | 考前複習時間到自動交卷（離開頁面也會交）、分數紀錄 |
