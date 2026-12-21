# 訂購單與菜單畫冊左右並列（給 Antigravity 的指令）

## 為什麼要改
預約系統原本的規則是：畫面寬度在 1120px 以下時，右邊的「莊園線上訂購單」會整塊掉到菜單畫冊的**下方**。
官網把系統內嵌在頁面裡，筆電（例如 1024～1150px 寬的螢幕或瀏覽器視窗）看到的寬度剛好落在這個範圍，
所以客人要捲很長一段才看得到訂購單。

改完之後：
- 861～1120px：菜單畫冊在左、訂購單在右（固定跟著捲動），畫冊左右頁改成上下排，文字不會被擠窄。
- 1121px 以上：維持原本的左右並列，不受影響。
- 860px 以下（手機）：維持原本的上下排列，不受影響。

## 請 Antigravity 照做（只改 Index.html 一處）

> 請打開 Apps Script 專案的 **Index.html**，找到 `<head>` 裡面**最後一個** `</style>`，
> 在它的**正上方**貼上下面整段 CSS，其他地方都不要動。存檔後到「部署 → 管理部署作業 → 編輯 → 版本：新版本 → 部署」。

```css
    /* 熊貓：中寬度（官網內嵌）時，訂購單與菜單畫冊左右並列 */
    @media (min-width: 861px) and (max-width: 1120px) {
      .workspace {
        grid-template-columns: minmax(0, 1fr) minmax(330px, 390px);
        gap: 16px;
        padding: 14px;
      }
      .order-panel {
        position: sticky;
        top: 12px;
        max-height: calc(100vh - 24px);
        padding: 16px;
      }
      .book-spread {
        grid-template-columns: 1fr;
        min-height: auto;
      }
      .book-spread::after {
        display: none;
      }
      .book-page-left {
        border-right: none;
        border-bottom: 1.5px dashed rgba(157, 114, 34, 0.35);
      }
    }
```

## 怎麼確認成功
1. 用電腦打開官網，把瀏覽器視窗縮到約 1000px 寬（或按 Ctrl/⌘ + 放大到 125%）。
2. 捲到「訂位與點餐」，畫冊在左、「莊園線上訂購單」在右，往下捲時訂購單會跟著留在畫面上。
3. 手機打開，排列和以前一樣。

## 想還原
把剛剛貼上的那整段 CSS 刪掉，再部署一次新版本即可。
