# 線上典藏訂購：熊貓頭換成正式 Logo（給 Antigravity）

要改的檔案是 Apps Script 的 **Index.html**。一共改兩處，其他地方都不用動。
Logo 圖檔直接使用官網上的檔案（GitHub Pages，已確認可以公開讀取）：
- 小圖：https://spheracles.github.io/panda-estate/img/logo/panda-estate-logo-256.webp
- 大圖：https://spheracles.github.io/panda-estate/img/logo/panda-estate-logo-512.webp

## 第 1 處：頁首左上角的熊貓頭
找到開頭是 `<svg class="brand-crest" viewBox="0 0 64 64" aria-hidden="true">` 的這一整段，從這一行一直到對應的 `</svg>` 為止（裡面有好幾個 circle、ellipse），整段刪掉，換成下面這一行：

```html
<img class="brand-crest" src="https://spheracles.github.io/panda-estate/img/logo/panda-estate-logo-256.webp" alt="熊貓的釀酒莊園" width="52" height="52" style="width:52px;height:52px;object-fit:contain;filter:drop-shadow(0 1px 3px rgba(0,0,0,.55))">
```

## 第 2 處：第一冊封面圓框裡的熊貓頭
在 `function getIllustrationSvg(iconType, bookKey)` 裡，找到以 `crest: \`<svg width="115" height="115"` 開頭的那一行（整行到 `</svg>\`,` 結束），整行換成：

```javascript
        crest: `<img src="https://spheracles.github.io/panda-estate/img/logo/panda-estate-logo-512.webp" alt="熊貓的釀酒莊園" style="width:148px;height:148px;object-fit:contain;display:block;filter:drop-shadow(0 4px 8px rgba(60,40,10,.35))">`,
```

注意結尾的反引號和逗號要保留，其他圖示（coupe、barrel…）不要動。

## 完成後
1. Ctrl+S 存檔。
2. 「部署 → 管理部署作業 → 編輯 → 版本：新版本 → 部署」。
3. 打開官網的訂位與點餐，確認左上角和第一冊封面都換成正式 Logo。

本機以系統頁面副本實測：電腦版與手機版的頁首 Logo 都很清晰，封面圓框裡的 Logo 置中，不會超出圓框。
