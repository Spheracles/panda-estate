/**
 * 熊貓的釀酒莊園｜官網訂位與點餐接收端
 * 把這段加進現有的 Apps Script 專案（與 doGet 放在一起），
 * 然後「部署 → 管理部署作業 → 編輯 → 版本：新版本 → 部署」，網址會維持不變。
 *
 * 官網會用 POST 送來一段 JSON（Content-Type: text/plain），內容如下：
 * {
 *   source: "website", type: "訂位與點餐" | "僅訂位",
 *   date: "2026-12-20", time: "18:30", session: "晚宴場", pax: 2,
 *   name: "林小姐", phone: "0912345678", note: "慶生蠟燭",
 *   music: "搖擺爵士之夜",
 *   items: [{ name, en, category: "酒品"|"餐點", price, qty, subtotal }],
 *   total: 1240, submittedAt: "2026-12-20T10:00:00.000Z"
 * }
 */

// 若此腳本不是綁定在試算表上，請把訂單試算表的 ID 填在這裡
const ORDER_SHEET_ID = '';            // 例如 '1AbC...xyz'，綁定試算表則留空
const WEBSITE_SHEET_NAME = '官網訂單';

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    const required = ['date', 'time', 'name', 'phone'];
    for (const k of required) {
      if (!data[k] || String(data[k]).trim() === '') {
        return json_({ ok: false, error: '缺少欄位：' + k });
      }
    }
    const items = Array.isArray(data.items) ? data.items.slice(0, 100) : [];

    // 建議：改用 Apps Script 端的價目表重新計算單價，避免網頁送來的價格被竄改
    const total = items.reduce((sum, it) => sum + (Number(it.price) || 0) * (Number(it.qty) || 0), 0);

    const ss = ORDER_SHEET_ID ? SpreadsheetApp.openById(ORDER_SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(WEBSITE_SHEET_NAME);
    if (!sh) {
      sh = ss.insertSheet(WEBSITE_SHEET_NAME);
      sh.appendRow(['編號', '送出時間', '類型', '日期', '時間', '場次', '人數', '姓名', '電話',
                    '品項明細', '合計', '備註', '當天樂章']);
      sh.setFrozenRows(1);
    }

    const id = 'PE-' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'MMdd') + '-' +
               Math.random().toString(36).slice(2, 6).toUpperCase();
    const detail = items.map(it => `${it.category}｜${it.name} ×${it.qty}（NT$${it.price}）`).join('\n');

    sh.appendRow([
      id,
      Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm'),
      items.length ? '訂位與點餐' : '僅訂位',
      String(data.date), String(data.time), String(data.session || ''), Number(data.pax) || '',
      String(data.name).slice(0, 50), "'" + String(data.phone).slice(0, 30),
      detail, total, String(data.note || '').slice(0, 500), String(data.music || '')
    ]);

    return json_({ ok: true, id: id, total: total });
  } catch (err) {
    return json_({ ok: false, error: '系統忙碌，請稍後再試' });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
