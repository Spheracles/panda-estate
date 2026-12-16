請幫我在這個 Google Apps Script 專案加上一個 doPost(e) 函式，讓官網（https://spheracles.github.io/panda-estate/）可以直接送出訂位與點餐。

需求：
1. 官網會用 fetch POST，Content-Type 是 text/plain，body 是 JSON 字串。欄位有：source, type, date, time, session, pax, name, phone, note, music, items[{name, en, category, price, qty, subtotal}], total, submittedAt。
2. 收到資料後，請沿用現有訂購單按下「確認送出訂單至莊園」時的儲存邏輯（寫入同一個試算表、使用同樣的欄位格式），讓店家可以在同一個地方看到官網和訂購單送來的訂單。如果現有邏輯不適合直接共用，就另外新增一個「官網訂單」工作表。
3. 金額請用 Apps Script 端的價目表，依品項名稱重新計算，不要直接採用網頁送來的 price 和 total。
4. date、time、name、phone 為必填。items 可以是空陣列，代表客人只訂位。
5. 用 LockService 避免同時寫入時發生衝突。
6. 回傳 ContentService 的 JSON：成功時回傳 {"ok": true, "id": "訂單編號"}，失敗時回傳 {"ok": false, "error": "原因"}。
7. 不要改動現有的 doGet 和訂購單頁面。
8. 完成後，請從「管理部署作業 → 編輯 → 版本：新版本」重新部署，維持原本的網址不變，存取權維持「所有人」。

參考實作放在同資料夾的 doPost.gs，可以照它調整。
