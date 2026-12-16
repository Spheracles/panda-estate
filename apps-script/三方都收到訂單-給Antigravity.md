# 三方都收到訂單：試算表＋雲端 PDF＋店家 LINE

## 你目前的測試結果代表什麼

| 測試方式 | 試算表 | 雲端 PDF | 店家 LINE | 說明 |
|---|---|---|---|---|
| 編輯器執行 `testOwnerNotify` | ✗ | ✓ | ✓ | **正常**。這個測試只測「PDF＋LINE」，本來就不會寫入試算表，也不會產生真的訂單。它證明 Token、User ID、雲端權限都設定正確。 |
| 不連結 LINE 直接下單 | ✓ | ✓ | ✗ | 試算表和 PDF 是系統原本的流程做的；店家 LINE 沒收到，代表 `submitOrder` **沒有呼叫**店家通知（或只在客人連結 LINE 時才呼叫）。 |

所以 LINE 設定沒問題，只差 `submitOrder` 裡少了一行，讓**每一筆**訂單都通知店家。

## 要加在哪裡（依你的實際程式，只改兩個字）

你的系統有兩個送單入口，最後都交給 `submitInternal_` 處理：
- `submitOrder(orderData)`：客人在預約系統頁面按送出
- `doPost(e)`：官網或外部用 POST 送單

所以**不用**改 `submitInternal_`，只要把這兩個地方呼叫的函式名稱換掉。新版 OwnerNotify.gs 裡的 `pandaSubmitWithOwnerNotify_` 會先照原本流程送單（試算表、PDF、客人 LINE 都照舊），成功後再通知店家 LINE。

**第 1 處：`submitOrder` 裡**
```javascript
// 改之前
try { return submitInternal_(orderData,false); }
// 改之後
try { return pandaSubmitWithOwnerNotify_(orderData,false); }
```

**第 2 處：`doPost` 裡**
```javascript
// 改之前
var result=submitInternal_(payload,true);
// 改之後
var result=pandaSubmitWithOwnerNotify_(payload,true);
```

其他程式（包含 `submitInternal_`、`jsonResponse_`、catch 區塊）都不用動。

**會不會重複通知？**
- 同一筆訂單在送出結果不明時重試，訂單編號相同，6 小時內只會通知店家一次。
- 送單失敗（success: false）不會通知。
- 客人自己的 LINE 通知由原本的程式處理，這裡只通知店家，兩者不重複。只有一個例外：**你用自己的 LINE 連結後下測試單**，你同時是客人也是店家，所以會收到兩則（客人通知＋店家通知），這是正常的。真正的客人下單時，你只會收到一則店家通知。

## 給 Antigravity 的指令（整段複製貼上）

> 1. 用我提供的新版 `OwnerNotify.gs` 整份覆蓋原本的 OwnerNotify.gs。
> 2. 在 `submitOrder` 中把 `submitInternal_(orderData,false)` 改成 `pandaSubmitWithOwnerNotify_(orderData,false)`；在 `doPost` 中把 `submitInternal_(payload,true)` 改成 `pandaSubmitWithOwnerNotify_(payload,true)`。
> 3. 不要修改 `submitInternal_` 與其他任何程式。
> 4. 用「新版本」重新部署，網址不變。

## 驗收

改完並用「新版本」重新部署後，請各下一筆單：
1. **不連結 LINE**，訂位與點餐 → 試算表 ✓、雲端 PDF ✓、店家 LINE ✓
2. **不連結 LINE**，僅訂位 → 三方都要收到
3. **有連結 LINE** → 三方都收到，客人自己的 LINE 也收到通知

如果某一筆店家 LINE 沒收到：Apps Script 左側「執行項目」→ 點開那次的 `submitOrder`（或 `doPost`）→ 看有沒有「店家 LINE 通知：…」這一行。
- 完全沒有這一行 → 那條路徑沒呼叫到，請 Antigravity 再檢查第 3 點。
- 有這一行但寫「通知失敗（429）」 → 本月免費訊息額度用完。
- 寫「未設定」 → 指令碼屬性名稱有誤。
