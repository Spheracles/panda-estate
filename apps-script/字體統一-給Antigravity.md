# 莊園預約系統：字體統一粗體＋清晰邊框（第 2 版）

> 第 1 版的作法是所有字一律加淺色邊，結果深色底上的淺色字（例如提示訊息）、金色按鈕上的字看起來會霧霧的。
> 第 2 版改成**依文字顏色自動判斷**：淺色字（放在深色底上）才加清晰的深色 1px 細邊，深色字（米色、金色底）只用粗體、不加邊，
> 所以哪裡都不會糊。已在本機用系統頁面實測：提示訊息、冊別切換按鈕、「加入購物車」金色按鈕都清楚。

## 修正方式（三步）

**如果之前已經貼過第 1 版的「字體統一」CSS，請先把那一段整段刪掉**（以 `/* ===== 字體統一：粗體＋清晰細邊框（不模糊） ===== */` 開頭的那段）。
「手機版修正」那段請保留。

**第 1 步**：`<head>` 裡的 Google Fonts 連結（第 1 版已加過就不用重複）：

```html
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@600;700;900&display=swap" rel="stylesheet">
```

**第 2 步**：在 `<style>` 最後的 `</style>` **前面**貼上：

```css
/* ===== 字體統一：粗體＋清晰邊框（自動依文字顏色決定，不霧化） ===== */
:root { --serif: "Noto Serif TC", "Songti TC", serif; --sans: "Noto Serif TC", "PingFang TC", "Microsoft JhengHei", sans-serif;
  --tol-dark: 1px 0 0 rgba(0,0,0,.88), -1px 0 0 rgba(0,0,0,.88), 0 1px 0 rgba(0,0,0,.88), 0 -1px 0 rgba(0,0,0,.88); }
body { font-weight: 600; letter-spacing: .02em; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
body, body * { text-shadow: none; }
input, select, textarea, button { font-family: inherit; font-weight: 600; }
/* 淺色字（深色底）才加深色細邊；深色字（米色、金色底）只用粗體，不加邊以免霧化 */
.tol-d { text-shadow: var(--tol-dark) !important; }
```

**第 3 步**：在檔案最後的 `</body>` **前面**貼上：

```html
<script>
/* 字體邊框自動判斷：文字顏色偏亮（放在深色底上）時，加上清晰的深色細邊 */
(function () {
  function lum(c) { var m = c.match(/\d+(\.\d+)?/g); if (!m) return 0; var a = m.length > 3 ? +m[3] : 1; if (a < .2) return 0;
    return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; }
  function hasText(el) { for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) return true; return false; }
  function run() {
    var all = document.body ? document.body.getElementsByTagName('*') : [];
    for (var i = 0; i < all.length; i++) { var el = all[i];
      if (/^(SCRIPT|STYLE|SVG|PATH|INPUT|SELECT|TEXTAREA|OPTION)$/i.test(el.tagName) || !hasText(el)) continue;
      var on = lum(getComputedStyle(el).color) > 0.62;
      if (on !== el.classList.contains('tol-d')) el.classList.toggle('tol-d', on); }
  }
  var t; function later() { clearTimeout(t); t = setTimeout(run, 60); }
  document.addEventListener('DOMContentLoaded', run); window.addEventListener('load', run);
  new MutationObserver(later).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style'] });
})();
</script>
```

存檔後「部署」→「管理部署作業」→ 編輯 → 版本選「新版本」→「部署」。

## 給 Antigravity 的一句話版本

> 請刪除 Index.html 中先前加入的「字體統一：粗體＋清晰細邊框（不模糊）」CSS 段落，改加入本文件第 2 步的 CSS（放在 `</style>` 前）與第 3 步的 script（放在 `</body>` 前），保留 Google Fonts 連結與「手機版修正」CSS，不要修改其他程式，然後用「新版本」重新部署。
