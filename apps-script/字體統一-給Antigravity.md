# 莊園預約系統：字體統一粗體＋清晰邊框

## 為什麼預約系統裡會出現「新細明體」

系統的字型設定是 `"Noto Serif TC", "Songti TC", "PMingLiU"`，但頁面本身沒有載入 Noto Serif TC 網路字型。
Windows 電腦大多沒有安裝這套字，就會退回到 **PMingLiU（新細明體）**，筆畫很細，也沒有邊框。
官網本身已經載入 Noto Serif TC，所以不會這樣。

下面的修正會讓系統也載入同一套字型，並統一使用粗體加上清晰的細邊框，和官網一致。
邊框只用上下左右各 1px、完全不模糊的陰影，字不會糊在一起。米色紙底用米白邊，深色底用深色邊。

## 修正方式（兩步）

**第 1 步**：在 `Index.html` 的 `<head>` 裡（`<meta charset="UTF-8" />` 下一行）貼上：

```html
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@600;700;900&display=swap" rel="stylesheet">
```

**第 2 步**：在 `<style>` 區塊最後的 `</style>` **前面**貼上（如果已經貼過「手機版修正」那段，貼在它後面即可）：

```css
/* ===== 字體統一：粗體＋清晰細邊框（不模糊） ===== */
:root { --serif: "Noto Serif TC", "Songti TC", serif; --sans: "Noto Serif TC", "PingFang TC", "Microsoft JhengHei", sans-serif;
  --tol-light: 1px 0 0 rgba(255,251,240,.9), -1px 0 0 rgba(255,251,240,.9), 0 1px 0 rgba(255,251,240,.9), 0 -1px 0 rgba(255,251,240,.9);
  --tol-dark: 1px 0 0 rgba(0,0,0,.9), -1px 0 0 rgba(0,0,0,.9), 0 1px 0 rgba(0,0,0,.9), 0 -1px 0 rgba(0,0,0,.9); }
body { font-weight: 600; letter-spacing: .02em; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; text-shadow: var(--tol-light); }
input, select, textarea, button { font-family: inherit; font-weight: 600; }
input, select, textarea { text-shadow: none; }
.estate-header, .book-controls, .chapter-ribbon, .total-summary-bar, .chapter-badge, .story-meta-label,
.menu-card-price, .btn-mini-primary, .btn-submit-order, .tag-drink, .tag-food, .type-btn.active[data-type], .opt-chip.selected,
.book-tab-btn.active.food-active, .header-cart-pill, #pandaLinePanel #lineStart { text-shadow: var(--tol-dark); }
.book-tab-btn.active:not(.food-active), .btn-add-cart, .cart-badge, .chapter-chip.active { text-shadow: var(--tol-light); }
```

存檔後到「部署」→「管理部署作業」→ 編輯 → 版本選「新版本」→「部署」。

## 給 Antigravity 的一句話版本

> 請在 Index.html 的 `<head>` 加入上面第 1 步的 Google Fonts 連結，並在 `<style>` 結尾（`</style>` 之前）加入第 2 步的 CSS，不要修改其他程式，然後用「新版本」重新部署，網址保持不變。目的是讓系統統一使用 Noto Serif TC 粗體加清晰細邊框，避免 Windows 退回新細明體。
