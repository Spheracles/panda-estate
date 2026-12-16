# 三方都收到訂單：試算表＋雲端 PDF＋店家 LINE

## 你目前的測試結果代表什麼

| 測試方式 | 試算表 | 雲端 PDF | 店家 LINE | 說明 |
|---|---|---|---|---|
| 編輯器執行 `testOwnerNotify` | ✗ | ✓ | ✓ | **正常**。這個測試只測「PDF＋LINE」，本來就不會寫入試算表，也不會產生真的訂單。它證明 Token、User ID、雲端權限都設定正確。 |
| 不連結 LINE 直接下單 | ✓ | ✓ | ✗ | 試算表和 PDF 是系統原本的流程做的；店家 LINE 沒收到，代表 `submitOrder` **沒有呼叫**店家通知（或只在客人連結 LINE 時才呼叫）。 |

所以 LINE 設定沒問題，只差 `submitOrder` 裡少了一行，讓**每一筆**訂單都通知店家。

## 給 Antigravity 的指令（整段複製貼上）

> 請修改 `submitOrder(payload)`，讓每一筆訂單都通知店家 LINE：
>
> 1. 先用我提供的新版 `OwnerNotify.gs` 整份覆蓋原本的 OwnerNotify.gs（新增了 `pandaNotifyOwnerOnly_`）。
> 2. 在 `submitOrder` 中，找到「訂單已寫入試算表、PDF 已產生（取得 pdfUrl）」之後、`return` 之前的位置，加入：
>    ```javascript
>    const ownerLine = pandaNotifyOwnerOnly_({
>      orderId, orderMode, date, time, pax, seating, customerName, phone, note, lineStatus,
>      items,        // 每項 { name, en, type, qty, price, subtotal, spec }
>      totalAmount
>    }, pdfUrl);
>    ```
>    變數名稱請對應到 submitOrder 裡實際使用的名稱。
> 3. 這一行**必須在任何「客人是否連結 LINE」的判斷之外**，不論 lineStatus 是「未綁定」、「LINE 已受理」或失敗，都要執行。若 submitOrder 中有提早 `return` 的成功路徑（例如未綁定 LINE 就直接回傳），每一條成功路徑都要先呼叫它。
> 4. 系統原本已經在產生 PDF，請**不要**改用 `pandaAfterOrder_`（避免同一筆訂單產生兩份 PDF），只加 `pandaNotifyOwnerOnly_`。若找不到原本的 pdfUrl，第二個參數可以省略。
> 5. 把 `ownerLine` 加進回傳結果（例如 `ownerNotify: ownerLine`），也可以寫進試算表的備註欄方便查詢。
> 6. `pandaNotifyOwnerOnly_` 內已處理錯誤，不會讓 submitOrder 失敗。

## 驗收

改完並用「新版本」重新部署後，請各下一筆單：
1. **不連結 LINE**，訂位與點餐 → 試算表 ✓、雲端 PDF ✓、店家 LINE ✓
2. **不連結 LINE**，僅訂位 → 三方都要收到
3. **有連結 LINE** → 三方都收到，客人自己的 LINE 也收到通知

如果某一筆店家 LINE 沒收到：Apps Script 左側「執行項目」→ 點開那次的 `submitOrder` → 看有沒有「店家 LINE 通知：…」這一行。
- 完全沒有這一行 → 那條路徑沒呼叫到，請 Antigravity 再檢查第 3 點。
- 有這一行但寫「通知失敗（429）」 → 本月免費訊息額度用完。
- 寫「未設定」 → 指令碼屬性名稱有誤。
