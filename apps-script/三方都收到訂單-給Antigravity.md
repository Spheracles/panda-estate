# 三方都收到訂單：試算表＋雲端 PDF＋店家 LINE

## 你目前的測試結果代表什麼

| 測試方式 | 試算表 | 雲端 PDF | 店家 LINE | 說明 |
|---|---|---|---|---|
| 編輯器執行 `testOwnerNotify` | ✗ | ✓ | ✓ | **正常**。這個測試只測「PDF＋LINE」，本來就不會寫入試算表，也不會產生真的訂單。它證明 Token、User ID、雲端權限都設定正確。 |
| 不連結 LINE 直接下單 | ✓ | ✓ | ✗ | 試算表和 PDF 是系統原本的流程做的；店家 LINE 沒收到，代表 `submitOrder` **沒有呼叫**店家通知（或只在客人連結 LINE 時才呼叫）。 |

所以 LINE 設定沒問題，只差 `submitOrder` 裡少了一行，讓**每一筆**訂單都通知店家。

## 要加在哪裡（重點）

**不是**加在 OwnerNotify.gs 檔頭的那段說明文字裡，那段只是註解，OwnerNotify.gs 本身不用改。
要改的是系統裡**另一個檔案**（通常是 `Code.gs` 或 `程式碼.gs`）裡的 `function submitOrder(payload)`。

1. 在 Apps Script 編輯器按 `Ctrl + F`，搜尋 `function submitOrder`，找到這個函式。
2. 在這個函式裡，找每一個回傳 `success: true` 的 `return`。網頁端就是靠 `success: true` 判斷訂單成功，所以每一條成功的路徑都會有一個。
3. 把每一個這樣的 `return` 改成下面的樣子：

```javascript
// ── 改之前（範例，大括號裡的內容以你的程式為準）──
return { success: true, orderId: orderId, date: date, time: time, totalAmount: total, lineStatus: lineStatus, pdfStatus: pdfStatus };

// ── 改之後 ──
const result = { success: true, orderId: orderId, date: date, time: time, totalAmount: total, lineStatus: lineStatus, pdfStatus: pdfStatus };  // ← 大括號內容完全照舊
result.ownerNotify = pandaNotifyOwnerOnly_(Object.assign({}, payload, result), result.pdfUrl);   // ← 新增這一行
return result;
```

- `payload` 就是網頁送來的訂單（姓名、電話、人數、品項…），`result` 是你原本要回傳的結果（訂單編號、金額…）。兩個合在一起，通知內容就完整了，不用一個一個對欄位。
- 如果原本的回傳寫成 `return out;` 這種已經是變數的形式，只要在它前一行加：
  `out.ownerNotify = pandaNotifyOwnerOnly_(Object.assign({}, payload, out), out.pdfUrl);`
- **每一個** `success: true` 的 return 都要加，包含「客人沒連結 LINE」那條路徑。
- `success: false`（失敗、資料錯誤）的 return 不要加。

## 給 Antigravity 的指令（整段複製貼上）

> 1. 用我提供的新版 `OwnerNotify.gs` 整份覆蓋原本的 OwnerNotify.gs。
> 2. 在 `submitOrder(payload)` 中，每一個回傳 `success: true` 的 return 前，都把回傳物件存成變數 `result`，加上
>    `result.ownerNotify = pandaNotifyOwnerOnly_(Object.assign({}, payload, result), result.pdfUrl);`
>    再 `return result;`。不論客人是否連結 LINE 都要執行；`success: false` 的 return 不要加。
> 3. 不要改用 `pandaAfterOrder_`（系統已有自己的 PDF，避免重複產生），也不要修改其他邏輯。
> 4. 用「新版本」重新部署，網址不變。

## 驗收

改完並用「新版本」重新部署後，請各下一筆單：
1. **不連結 LINE**，訂位與點餐 → 試算表 ✓、雲端 PDF ✓、店家 LINE ✓
2. **不連結 LINE**，僅訂位 → 三方都要收到
3. **有連結 LINE** → 三方都收到，客人自己的 LINE 也收到通知

如果某一筆店家 LINE 沒收到：Apps Script 左側「執行項目」→ 點開那次的 `submitOrder` → 看有沒有「店家 LINE 通知：…」這一行。
- 完全沒有這一行 → 那條路徑沒呼叫到，請 Antigravity 再檢查第 3 點。
- 有這一行但寫「通知失敗（429）」 → 本月免費訊息額度用完。
- 寫「未設定」 → 指令碼屬性名稱有誤。
