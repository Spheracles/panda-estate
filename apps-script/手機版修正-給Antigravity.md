# 莊園預約系統：手機版畫面被切掉的修正

## 原因

在手機寬度（約 390px）下，頁面上方「世界美酒典藏 — The Grand Cellar／歐陸佳餚盛宴 — The Grand Table」
這排切換按鈕設定了不換行，總寬度大約 518px，超出手機螢幕。
整個頁面因此被撐寬到 454px，右側內容（菜單、訂購單）全部被切掉。

我把系統的 Index.html 放進 390px 寬的手機模擬器逐一量測。整頁唯一超出螢幕的就是這排按鈕
（nav.book-switcher）。加上下面的修正後，再量測就沒有任何元素超出，頁面寬度剛好等於螢幕寬度。

## 修正方式

在 Apps Script 的 `Index.html` 裡，找到 `<style>` 區塊最後的 `</style>`，在它**前面**貼上下面整段，
存檔後到「部署」→「管理部署作業」→ 編輯 → 版本選「新版本」→「部署」。

```css
/* ===== 手機版修正：避免畫面被切掉 ===== */
@media (max-width: 780px) {
  html, body { max-width: 100%; overflow-x: hidden; }
  .header-inner { padding: 10px 12px; }
  .book-switcher { flex-wrap: wrap; justify-content: center; max-width: 100%; border-radius: 14px; }
  .book-tab-btn { white-space: normal; text-align: center; justify-content: center; flex: 1 1 140px; }
  .workspace { padding: 12px; gap: 14px; }
  .workspace > *, .storybook-stage, .order-panel, .book-wrapper, .book-spread, .book-page { min-width: 0; max-width: 100%; }
  .book-page { padding: 16px 14px; }
  .page-ornament-frame { padding: 12px; }
  .order-panel { padding: 14px; }
  .grid-2 { grid-template-columns: 1fr; }
  .qty-price-row { grid-template-columns: 1fr 1fr; }
  .qty-price-row > :first-child { grid-column: 1 / -1; }
  .book-controls { flex-wrap: wrap; justify-content: center; }
  img, svg, table { max-width: 100%; }
  input, select, textarea { font-size: 16px; }
}
```

這段只在螢幕寬度 780px 以下生效，電腦版完全不受影響。它做了這些事：
- 兩個冊別按鈕可以換行、平分寬度，不再撐破畫面。
- 日期／時間、姓名／人數等雙欄欄位在手機改成一欄，比較好點選。
- 數量、單價、小計改成兩列排列，不會擠在一起。
- 輸入框字體設為 16px，避免 iPhone 點輸入框時畫面自動放大。

## 給 Antigravity 的一句話版本

> 請在 Index.html 的 `<style>` 結尾（`</style>` 之前）加入以下 CSS（貼上上面整段），不要修改其他程式，
> 然後用「新版本」重新部署，網址保持不變。目的是修正手機寬度下 .book-switcher 不換行造成整頁被撐寬、右側被切掉的問題。
