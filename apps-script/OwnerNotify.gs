/**
 * 熊貓的釀酒莊園｜店家通知模組 OwnerNotify.gs
 *
 * 目的：客人「不需要」連結 LINE、也不需要加官方帳號好友，就能訂位與點餐。
 *       每一筆訂單送出後，一律：
 *         1. 在 Google 雲端硬碟產生一份訂單 PDF（依月份分資料夾）
 *         2. 用 LINE 官方帳號（Messaging API）推播給「店家自己」，內含訂單摘要與 PDF 連結
 *       兩件事都失敗也不會擋住訂單，訂單照常成立。
 *
 * 安裝（目前的系統已經有自己的試算表與 PDF，只需要補上店家 LINE 通知）：
 *   1. 在 Apps Script 新增檔案 OwnerNotify.gs，貼上本檔全部內容（已有舊版就整份覆蓋）。
 *   2. 在「專案設定 → 指令碼屬性」新增：
 *        LINE_CHANNEL_TOKEN  ＝ Messaging API 頻道的 Channel access token（長期）
 *        LINE_OWNER_TO       ＝ 要收通知的對象：店家自己的 User ID（U 開頭）
 *   3. ⚠️ 本檔不用改任何東西。要改的是「另一個檔案」裡呼叫 submitInternal_ 的兩個地方（各改一個字）：
 *        submitOrder 裡： return submitInternal_(orderData,false);
 *                   改成 return pandaSubmitWithOwnerNotify_(orderData,false);
 *        doPost 裡：      var result=submitInternal_(payload,true);
 *                   改成 var result=pandaSubmitWithOwnerNotify_(payload,true);
 *      submitInternal_ 本身不要改。這樣不論客人有沒有連結 LINE、從網頁或官網送單，店家都會收到；
 *      同一筆訂單重試也只通知一次。
 *   4. 執行一次 diagnoseOwnerLine()（或 testOwnerNotify()），確認店家 LINE 收得到。
 *   5. 「部署 → 管理部署作業 → 編輯 → 新版本 → 部署」，再實際下一筆不連結 LINE 的訂單驗收。
 *
 *   （若系統沒有自己的 PDF，才改用 pandaAfterOrder_(order)，它會同時產生 PDF 並通知店家。）
 */

function pandaItems_(o) {
  const list = Array.isArray(o && o.items) ? o.items : [];
  return list.map(it => {
    const qty = Number(it.qty || it.quantity || 1), price = Number(it.price || it.unitPrice || 0);
    return {
      name: it.name || it.itemName || '', en: it.en || '', type: it.type || it.category || '',
      qty: qty, price: price, subtotal: it.subtotal != null ? Number(it.subtotal) : price * qty,
      spec: it.spec || it.specialRequest || ''
    };
  });
}

const PANDA_NOTIFY = {
  shopName: '熊貓的釀酒莊園 The Panda Estate',
  folderName: '熊貓的釀酒莊園｜訂單PDF',
  tz: 'Asia/Taipei'
};

/**
 * 訂單成立後呼叫。任何錯誤都只記錄、不丟出，避免影響訂單。
 * @param {Object} order 訂單資料，可用欄位（有就帶，沒有可省略）：
 *   orderId, orderMode（訂位與點餐／僅訂位）, date, time, pax, seating,
 *   customerName, phone, note, lineStatus,
 *   items: [{ name, en, type, qty, price, subtotal, spec }], totalAmount, createdAt
 * @return {{pdfStatus:string, pdfUrl:string, ownerLine:string}}
 */
function pandaAfterOrder_(order) {
  const result = { pdfStatus: '待管理者確認', pdfUrl: '', ownerLine: '未設定' };
  order = order || {};
  try {
    const file = pandaMakeOrderPdf_(order);
    result.pdfStatus = '已歸檔';
    result.pdfUrl = file.getUrl();
  } catch (err) {
    console.error('PDF 產生失敗', order.orderId, err);
  }
  try {
    result.ownerLine = pandaPushOwner_(pandaOwnerText_(order, result.pdfUrl));
  } catch (err) {
    result.ownerLine = '通知失敗';
    console.error('店家 LINE 通知失敗', order.orderId, err);
  }
  return result;
}

/* ---------- PDF ---------- */

function pandaMakeOrderPdf_(order) {
  const now = new Date();
  const month = Utilities.formatDate(now, PANDA_NOTIFY.tz, 'yyyy-MM');
  const folder = pandaSubFolder_(pandaRootFolder_(), month);
  const id = String(order.orderId || ('PE' + Utilities.formatDate(now, PANDA_NOTIFY.tz, 'yyyyMMddHHmmss')));
  const name = id + '｜' + (order.date || '') + '｜' + (order.customerName || '訂單');
  const blob = Utilities.newBlob(pandaOrderHtml_(order, id, now), 'text/html', name + '.html')
    .getAs('application/pdf').setName(name + '.pdf');
  return folder.createFile(blob);
}

function pandaRootFolder_() {
  const props = PropertiesService.getScriptProperties();
  const saved = props.getProperty('PDF_FOLDER_ID');
  if (saved) {
    try { return DriveApp.getFolderById(saved); } catch (e) { /* 資料夾被刪除時重新建立 */ }
  }
  const it = DriveApp.getFoldersByName(PANDA_NOTIFY.folderName);
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(PANDA_NOTIFY.folderName);
  props.setProperty('PDF_FOLDER_ID', folder.getId());
  return folder;
}

function pandaSubFolder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function pandaEsc_(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function pandaMoney_(n) {
  return 'NT$ ' + Number(n || 0).toLocaleString('en-US');
}

function pandaOrderHtml_(o, id, now) {
  const items = pandaItems_(o);
  const rows = items.map(it => `<tr>
      <td>${pandaEsc_(it.name)}${it.en ? `<br><small>${pandaEsc_(it.en)}</small>` : ''}${it.spec ? `<br><small>${pandaEsc_(it.spec)}</small>` : ''}</td>
      <td class="c">${pandaEsc_(it.type || '')}</td>
      <td class="c">${pandaEsc_(it.qty || 1)}</td>
      <td class="r">${pandaMoney_(it.price)}</td>
      <td class="r">${pandaMoney_(it.subtotal != null ? it.subtotal : (it.price || 0) * (it.qty || 1))}</td></tr>`).join('');
  const total = o.totalAmount != null ? o.totalAmount
    : items.reduce((a, it) => a + Number(it.subtotal != null ? it.subtotal : (it.price || 0) * (it.qty || 1)), 0);
  const printed = Utilities.formatDate(now, PANDA_NOTIFY.tz, 'yyyy-MM-dd HH:mm');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    body{font-family:"Noto Serif TC","Noto Sans TC",serif;color:#1d1712;margin:28px}
    h1{font-size:22px;margin:0;color:#0f281d;letter-spacing:2px}
    .sub{color:#9d7222;font-size:12px;letter-spacing:3px;margin-bottom:14px}
    .box{border:2px solid #c5973b;border-radius:8px;padding:14px 18px;margin:12px 0}
    .grid td{padding:3px 10px 3px 0;font-size:13px;vertical-align:top}.grid td:first-child{color:#786552;white-space:nowrap}
    table.items{width:100%;border-collapse:collapse;font-size:13px;margin-top:6px}
    table.items th{background:#0f281d;color:#f6e7b8;padding:6px;font-weight:600}
    table.items td{border-bottom:1px solid #e5d2aa;padding:6px}.c{text-align:center}.r{text-align:right;white-space:nowrap}
    small{color:#786552}.total{text-align:right;font-size:16px;font-weight:700;color:#661c2a;margin-top:10px}
    .foot{margin-top:18px;font-size:11px;color:#786552;text-align:center}
  </style></head><body>
    <h1>${pandaEsc_(PANDA_NOTIFY.shopName)}</h1>
    <div class="sub">訂單確認單 ORDER RECEIPT</div>
    <div class="box"><table class="grid">
      <tr><td>訂單編號</td><td><b>${pandaEsc_(id)}</b></td></tr>
      <tr><td>訂單類型</td><td>${pandaEsc_(o.orderMode || (items.length ? '訂位與點餐' : '僅訂位'))}</td></tr>
      <tr><td>預約日期時間</td><td>${pandaEsc_(o.date)} ${pandaEsc_(o.time)}</td></tr>
      <tr><td>人數／座位</td><td>${pandaEsc_(o.pax)} 位｜${pandaEsc_(o.seating || '不指定')}</td></tr>
      <tr><td>訂購人</td><td>${pandaEsc_(o.customerName || o.name)}（${pandaEsc_(o.phone)}）</td></tr>
      <tr><td>LINE 通知</td><td>${pandaEsc_(o.lineStatus || '客人未連結（不影響訂單）')}</td></tr>
      ${o.note ? `<tr><td>備註</td><td>${pandaEsc_(o.note)}</td></tr>` : ''}
    </table></div>
    ${items.length ? `<table class="items"><tr><th>品項</th><th>類別</th><th>數量</th><th>單價</th><th>小計</th></tr>${rows}</table>
      <div class="total">合計 ${pandaMoney_(total)}</div>` : '<p>本筆為「僅訂位」，餐點現場點選。</p>'}
    <div class="foot">產生時間 ${printed}（台灣時間）・本文件由莊園預約系統自動產生</div>
  </body></html>`;
}

/* ---------- 店家 LINE 推播 ---------- */

function pandaOwnerText_(o, pdfUrl) {
  const items = pandaItems_(o);
  const lines = [
    '🐼 新訂單｜' + (o.orderMode || (items.length ? '訂位與點餐' : '僅訂位')),
    '編號：' + (o.orderId || ''),
    '時間：' + (o.date || '') + ' ' + (o.time || ''),
    '人數：' + (o.pax || '') + ' 位｜' + (o.seating || '不指定'),
    '訂購人：' + (o.customerName || o.name || '') + '（' + (o.phone || '') + '）'
  ];
  if (items.length) {
    lines.push('—— 品項 ——');
    items.slice(0, 30).forEach(it => lines.push('・' + it.name + (it.spec ? '（' + it.spec + '）' : '') + ' ×' + (it.qty || 1)));
    if (items.length > 30) lines.push('…其餘 ' + (items.length - 30) + ' 項見 PDF');
    const sum = o.totalAmount != null ? o.totalAmount : items.reduce((a, it) => a + Number(it.subtotal || 0), 0);
    if (sum) lines.push('合計：' + pandaMoney_(sum));
  }
  if (o.note) lines.push('備註：' + o.note);
  lines.push('客人 LINE：' + (o.lineStatus || '未連結（不影響訂單）'));
  if (pdfUrl) lines.push('PDF：' + pdfUrl);
  return lines.join('\n').slice(0, 4900);
}

function pandaPushOwner_(text) {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('LINE_CHANNEL_TOKEN');
  const to = props.getProperty('LINE_OWNER_TO');
  if (!token || !to) return '未設定';
  const res = UrlFetchApp.fetch('https://api.line.me/v2/bot/message/push', {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify({ to: to, messages: [{ type: 'text', text: text }] }),
    muteHttpExceptions: true
  });
  const code = res.getResponseCode();
  if (code >= 200 && code < 300) return '已通知店家';
  console.error('LINE push 回應', code, res.getContentText());
  return '通知失敗（' + code + '）';
}

/* ---------- 測試 ---------- */

/** 在編輯器選擇此函式並按「執行」：店家 LINE 會收到一則測試通知，雲端會出現一份測試 PDF。 */
function testOwnerNotify() {
  const r = pandaAfterOrder_({
    orderId: 'TEST-' + Utilities.formatDate(new Date(), PANDA_NOTIFY.tz, 'MMddHHmm'),
    orderMode: '訂位與點餐', date: Utilities.formatDate(new Date(), PANDA_NOTIFY.tz, 'yyyy-MM-dd'), time: '18:30',
    pax: 2, seating: '不指定', customerName: '測試（請忽略）', phone: '0900-000-000', note: '這是測試訂單',
    lineStatus: '未綁定',
    items: [{ name: '琥珀古典', en: 'Old Fashioned', type: '酒品', qty: 1, price: 380, subtotal: 380 },
            { name: '法式油封鴨腿', en: 'Confit de Canard', type: '餐點', qty: 1, price: 720, subtotal: 720 }],
    totalAmount: 1100
  });
  console.log(JSON.stringify(r));
  return r;
}

/* ---------- 診斷：店家 LINE 收不到時執行 ---------- */

/**
 * 在編輯器選擇 diagnoseOwnerLine 並按「執行」，再到下方「執行記錄」看結果。
 * 會依序檢查：指令碼屬性 → Token 是否有效（是哪個官方帳號）→ 本月訊息額度 → 實際推播一則測試訊息。
 */
function diagnoseOwnerLine() {
  const props = PropertiesService.getScriptProperties();
  const token = (props.getProperty('LINE_CHANNEL_TOKEN') || '').trim();
  const to = (props.getProperty('LINE_OWNER_TO') || '').trim();
  const say = m => console.log(m);
  if (!token) return say('❌ 找不到指令碼屬性 LINE_CHANNEL_TOKEN（名稱要完全一樣，全大寫）。');
  if (!to) return say('❌ 找不到指令碼屬性 LINE_OWNER_TO。');
  if (!/^[UCR][0-9a-f]{32}$/.test(to)) say('⚠️ LINE_OWNER_TO 格式看起來不對：應為 U 開頭＋32 個英數字（共 33 字），目前是「' + to + '」。請確認沒有多貼空白或少字。');
  const get = url => UrlFetchApp.fetch(url, { headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true });

  const info = get('https://api.line.me/v2/bot/info');
  if (info.getResponseCode() === 401) return say('❌ Token 無效（401）。請到 LINE Developers →「Messaging API」頻道 → Messaging API 分頁 → Channel access token (long-lived) 重新 Issue 並貼上。注意不要拿 LINE Login 頻道的資料。');
  if (info.getResponseCode() !== 200) return say('❌ 讀取官方帳號資訊失敗：' + info.getResponseCode() + ' ' + info.getContentText());
  const bot = JSON.parse(info.getContentText());
  say('✅ Token 有效，對應的官方帳號：' + bot.displayName + '（' + (bot.basicId || '') + '）。請確認這就是你要用的官方帳號。');

  const quota = get('https://api.line.me/v2/bot/message/quota');
  const used = get('https://api.line.me/v2/bot/message/quota/consumption');
  if (quota.getResponseCode() === 200 && used.getResponseCode() === 200) {
    const q = JSON.parse(quota.getContentText()), u = JSON.parse(used.getContentText());
    say('ℹ️ 本月訊息額度：' + (q.type === 'limited' ? q.value + ' 則' : '不限') + '，已使用 ' + u.totalUsage + ' 則。' + (q.type === 'limited' && u.totalUsage >= q.value ? ' ❌ 額度已用完，本月推播會失敗。' : ''));
  }

  const res = UrlFetchApp.fetch('https://api.line.me/v2/bot/message/push', {
    method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify({ to: to, messages: [{ type: 'text', text: '🐼 熊貓的釀酒莊園：店家通知測試成功！' }] }), muteHttpExceptions: true
  });
  const code = res.getResponseCode(), body = res.getContentText();
  if (code === 200) return say('✅ 測試推播已送出。若手機仍沒收到：請確認你的 LINE 已加「' + bot.displayName + '」為好友且沒有封鎖。若這裡成功、但實際下單仍沒通知，代表 submitOrder 還沒有呼叫 pandaAfterOrder_，請請 Antigravity 檢查。');
  if (code === 400 && /to/i.test(body)) return say('❌ 收件人 ID 不屬於這個官方帳號（400）。User ID 依「Provider」而不同：請到 LINE Developers，打開「' + bot.displayName + '」所在 Provider 底下的 Messaging API 頻道 → Basic settings →「Your user ID」重新複製。LINE Login 頻道若在另一個 Provider，那裡的 User ID 不能用。原始回應：' + body);
  if (code === 403) return say('❌ 沒有推播權限（403）：請到 LINE 官方帳號管理後台 → 設定 → Messaging API，確認已啟用 Messaging API，且 Token 來自同一個官方帳號的頻道。原始回應：' + body);
  if (code === 429) return say('❌ 本月訊息額度已用完或發送過於頻繁（429）。原始回應：' + body);
  say('❌ 推播失敗：' + code + ' ' + body);
}

/* ---------- 只通知店家（已有自己的 PDF／試算表流程時使用） ---------- */

/**
 * 已經有自己的試算表寫入與 PDF 產生程式時，用這個函式「只補上店家 LINE 通知」，不會重複產生 PDF。
 * 在 submitOrder 寫入試算表、產生 PDF 之後、return 之前呼叫（不論客人有沒有連結 LINE）：
 *   const ownerLine = pandaNotifyOwnerOnly_(order, pdfUrl);
 * @param {Object} order 與 pandaAfterOrder_ 相同的訂單欄位
 * @param {string=} pdfUrl 已產生的 PDF 網址（沒有可省略）
 * @return {string} 已通知店家／未設定／通知失敗（代碼）
 */
function pandaNotifyOwnerOnly_(order, pdfUrl) {
  try {
    const r = pandaPushOwner_(pandaOwnerText_(order || {}, pdfUrl || ''));
    console.log('店家 LINE 通知：', (order && order.orderId) || '', r);
    return r;
  } catch (err) {
    console.error('店家 LINE 通知失敗', order && order.orderId, err);
    return '通知失敗';
  }
}

/* ---------- 接在 submitInternal_ 外面：兩個入口（submitOrder、doPost）一次搞定 ---------- */

/**
 * 取代原本對 submitInternal_ 的呼叫：先照常送單，成功後通知店家 LINE。
 *   submitOrder 裡：return pandaSubmitWithOwnerNotify_(orderData, false);
 *   doPost 裡：    var result = pandaSubmitWithOwnerNotify_(payload, true);
 * 同一筆訂單（相同訂單編號）重試時只會通知一次（6 小時內）。
 */
function pandaSubmitWithOwnerNotify_(data, external) {
  const result = submitInternal_(data, external);   // 原本的送單流程完全不變
  try {
    if (result && result.success && result.orderId) {
      const cache = CacheService.getScriptCache(), key = 'pe_owner_' + result.orderId;
      const lock = LockService.getScriptLock();
      let first = false;
      if (lock.tryLock(5000)) {
        try { if (!cache.get(key)) { cache.put(key, '1', 21600); first = true; } } finally { lock.releaseLock(); }
      }
      if (first) result.ownerNotify = pandaNotifyOwnerOnly_(Object.assign({}, data || {}, result), result.pdfUrl || '');
      else result.ownerNotify = '已通知過';
    }
  } catch (err) {
    console.error('店家通知包裝失敗', err);   // 任何錯誤都不影響訂單
  }
  return result;
}
