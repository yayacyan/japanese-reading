# 散步貓貓 App（Expo）

走路累積步數、解鎖貓貓，散步時拍下風景做成明信片。

## 在自己手機上試用（最快）

1. 手機安裝 **Expo Go**（App Store／Google Play）。
2. 電腦需要 Node.js 20 以上：
   ```bash
   cd walk-cat-app
   npm install
   npx expo start
   ```
3. 用手機掃畫面上的 QR code（iPhone 用相機掃，Android 用 Expo Go 掃），手機和電腦要在同一個 Wi-Fi。

## 功能

| 分頁 | 內容 |
|---|---|
| 今天 | 今日步數圓環、下一隻貓的進度、最近 7 天長條圖、補登步數、每日目標 |
| 貓貓圖鑑 | 12 隻貓，累積步數到了就解鎖（會跳出解鎖動畫、震動） |
| 明信片 | 拍照或從相簿選 → 寫一句話、選郵戳貓、自動標城市 → 收進明信片冊 |

## 步數從哪裡來

- **iPhone**：讀手機內建的計步紀錄，App 關著也有記；每次打開會補抓最近 7 天。
- **Android**：目前只有 App 開著時會計步。背景計步要接 Health Connect（需要自己 build，Expo Go 不支援），是下一步。
- 從開始使用那天算起，之前的步數不算。

## 隱私

- 照片只存在手機裡（`documents/postcards/`），不會上傳。
- 拍照時不保留 EXIF（包含 GPS 座標）。
- 城市名稱只記「城市」，不存座標；可以在做明信片時關掉。

## 換成 AI 生成的貓貓圖

1. 把圖放進 `assets/cats/`，命名 `cat-01.png` ～ `cat-12.png`（建議透明背景、512×512）。
2. 打開 `src/lib/catImages.ts`，把對應那行的 `//` 拿掉。

## 程式結構

```
src/app/            畫面（Expo Router，每個檔案是一個分頁）
  _layout.tsx       分頁列、解鎖視窗
  index.tsx         今天
  cats.tsx          貓貓圖鑑
  postcards.tsx     明信片
src/lib/
  cats.ts           貓貓資料與 SVG 畫法
  store.tsx         存檔（AsyncStorage）
  steps.tsx         步數同步
  postcards.ts      拍照、存照片、取得城市
src/components/     共用元件
```

## 上架前還要做

- 在 `app.json` 填 `ios.bundleIdentifier` 和 `android.package`（例如 `com.你的名字.walkcat`）。
- 用 EAS 打包：`npx eas-cli@latest build`（需要 Apple 開發者帳號 US$99/年、Google Play US$25）。
- Android 接 Health Connect 做背景計步。
