# 熊貓的釀酒莊園 The Panda Estate 網站更新紀錄

這份文件記錄官網每一次更新的內容與流程。每次更新後都會一起打包成備份 zip，
存放於專案資料夾 `backups/`，檔名格式為 `panda-estate-backup-YYYYMMDD-HHMM.zip`（台灣時間）。

- 線上預覽（Claude Artifact）：https://claude.ai/artifact/HKL9gAixdnMUU3yw2atnMq
- GitHub 原始碼：https://github.com/Spheracles/panda-estate
- GitHub Pages 網址（開啟 Pages 後生效）：https://spheracles.github.io/panda-estate/
- 莊園預約系統（Google Apps Script，官網內嵌）：https://script.google.com/macros/s/AKfycbwRWKNyYKoLiGnnGHKerymYLDntGnXeAmHvf2SaC1WSMOeyd78_C2ROkL8ETVvRw7IE/exec
- 舊版莊園訂購單：https://script.google.com/macros/s/AKfycbyZ5w8V6ns2Ytmq96_t2FRlh6Q8CVMMHOxc3N7QtRk7NxgUG4miMS4LDydUSuYuCkHSOg/exec

## 標準更新流程

1. 在工作資料夾修改 `index.html`、`data.js`、`data2.js`、`butler.js` 或 `img/`。
2. 以本機伺服器與無頭 Chrome 截圖檢查桌機與手機畫面、動畫與功能。
3. 發佈到 Claude Artifact 線上預覽。
4. 同步到 GitHub 儲存庫 `Spheracles/panda-estate`（`main` 分支）並推送。
5. 在本檔新增一筆紀錄，並打包整站備份 zip 到 `backups/`。

## 備份 zip 內容

| 路徑 | 說明 |
|---|---|
| `site/` | 可直接部署的完整網站（index.html、data.js、data2.js、butler.js、three.min.js、img/） |
| `site/brand/` | 正式 Logo 原始檔 |
| `site/apps-script/` | Google Apps Script `doPost` 參考程式與給 Antigravity 的指令 |
| `CHANGELOG.md` | 本更新紀錄 |

---

## 2026-12-16 21:27 ・ 菜單畫冊縮放、內文描邊
- 菜單畫冊放大檢視改為縮放檢視器：滑鼠滾輪以游標為中心放大縮小，拖曳移動，雙擊放大／還原，手機支援雙指縮放；上方有 −、100%、＋ 按鈕，鍵盤 + − 0 也可操作。
- 新增 65 頁高解析度頁面（原圖 1055×1491，`img/pages/hd/`、`img/v2/hd/`，WebP），開啟時先顯示預覽圖、再自動換成高解析度；放大上限約為原圖 2.4 倍，避免超過原圖解析度而模糊。
- 襯線內文（新細明體風格）統一加上描邊：深色背景用深色描邊，菜單紙色背景用淡金描邊並略加粗，金屬漸層標題與按鈕維持原樣。

## 2026-12-16 21:22 ・ 預約系統內嵌完整呈現
- 莊園預約系統改為接近全螢幕寬度（最寬 1480px）、高度配合視窗，系統原本的翻頁菜單與訂購面板能並排完整顯示，不再被擠在窄欄裡。
- 新增「全螢幕操作」按鈕：系統鋪滿整個畫面，上方保留「結束全螢幕」按鈕，也可按 Esc 返回；全螢幕時熊貓管家暫時隱藏。
- 官網挑選的清單改為可展開的抽屜（「我在官網挑的清單」按鈕），平常收起，讓出空間給預約系統。
- 訂位區「下一步」直接捲到預約系統。
- 店主已在 Apps Script 設定「所有人」可存取並加入 setXFrameOptionsMode(ALLOWALL)，內嵌確認可載入。

## 2026-12-16 20:21 ・ 官網內嵌莊園預約系統
- 「訂位與點餐」區改為直接內嵌店主提供、已測試的新版莊園預約系統（Apps Script），客人不必另開分頁就能訂位與點餐：
  https://script.google.com/macros/s/AKfycbwRWKNyYKoLiGnnGHKerymYLDntGnXeAmHvf2SaC1WSMOeyd78_C2ROkL8ETVvRw7IE/exec
- 原本官網自製的訂位表單移除，改由預約系統統一處理；左側保留「我的點餐清單」、所選日期場次與當天樂章，可一鍵複製清單。
- 系統在捲動接近時才載入，載入中顯示提示；若無法顯示，提供在新分頁開啟的備用連結。
- 訂位區「下一步」、頁尾快速連結與熊貓管家的訂位／結帳回答都改為導向新系統。
- 新增 `apps-script/嵌入官網設定.md`：Apps Script 需設定「誰可以存取：所有人」並允許嵌入（XFrameOptionsMode.ALLOWALL），內嵌才會顯示。

## 2026-12-16 18:20 ・ 管家對話框可拖曳、可拉伸，換上正式 Logo
- 管家對話框：電腦版可按住深綠色標題列拖曳到任意位置；四邊與四角都能用滑鼠拉伸調整大小（右下角有握把）。位置與大小會被記住，雙擊標題列可恢復預設。
- 輸入框改為可多行輸入，Enter 送出、Shift+Enter 換行，打長句也看得清楚、方便修改。
- 商標改用店主提供的正式 Logo（熊貓舉杯、皇冠、葡萄藤、莊園風景、VINUM · MUSICA · AMICITIA 緞帶），套用在頁首、開場大門、頁尾、瀏覽器分頁圖示與手機桌面圖示。原始檔放在 `brand/panda-estate-logo.png`。
- 先前由 Claude 繪製的 SVG Logo 已從網站移除（仍保留在 15:40 那份備份中）。
- 修正手機版開場大門上的店名換行。

## 2026-12-16 15:40 ・ 專屬 Logo
- 依網站的深綠、金色、酒紅與巴洛克元素設計專屬 Logo：皇冠、金色徽章環、
  戴單邊眼鏡與八字鬍的熊貓執事、葡萄串、渦卷飾與酒紅緞帶（VINUM · MUSICA · AMICITIA，意為「美酒・音樂・情誼」）。
- 共四款：徽章 `logo-emblem`、直式組合 `logo-full`、橫式組合 `logo-horizontal`、簡化圖示 `logo-icon`，各有 SVG 與透明背景 PNG。
- 文字已轉為向量路徑，在任何電腦上都不會跑掉字型。
- 網站套用：網頁頂端品牌標誌、開場大門中央徽章、頁尾、瀏覽器分頁圖示（favicon）與手機桌面圖示。
- 開始建立每次更新的備份 zip 與本更新紀錄。

## 2026-12-16 14:02 ・ 開場大門動畫
- 進站時顯示兩扇深色木門（金色雕花鑲板、黃銅門把），約 1 秒後以 3D 透視向左右推開，門縫透出暖金光，大廳畫面同時微微拉近，整段約 3 秒。
- 點擊畫面或按 Enter／空白鍵可立即開門，「略過」按鈕直接進站；系統開啟「減少動態效果」時改為淡入。

## 2026-12-16 13:55 ・ 3D 熊貓管家
- 以 three.js 建模三頭身熊貓管家（單邊眼鏡、八字鬍、執事燕尾服）。
- 閒置動作：揮手、扶眼鏡、捻鬍子、張望、鞠躬、舉杯。
- 進入各區域的對應動作：首頁歡迎、樂章區指揮、菜單區呈上菜單、訂位區看懷錶、點餐區記筆記、畫冊區翻書。
- 可用滑鼠或手指拖曳到任意位置（記住位置），可用自然語言對話導覽、推薦酒款並直接加入點餐。

## 2026-12-16 13:34 ・ 標題更明亮
- 「熊貓的釀酒莊園」改為象牙白字搭配金色描邊與光暈，在背景圖上更清晰。

## 2026-12-16 13:32 ・ 巴洛克華麗邊框
- 移除首頁深色牌匾，改用巴洛克／洛可可金色角飾與飾條框住文字，不遮擋背景圖。

## 2026-12-16 13:19 ・ 官網直接訂位＋點餐
- 點餐清單與訂位資訊合併為單一結帳表單（日期、場次、人數、姓名、電話、備註、年滿 18 歲確認）。
- 送出時以 JSON 傳到莊園訂購單的 Apps Script；若無法送達，會提供開啟 Google 訂購單的連結。
- 附 `apps-script/doPost.gs` 參考程式，需在 Apps Script 端加入後才能接收官網訂單。

## 2026-12-16 13:14 ・ 金屬質感描邊文字
- 標題與重點文字加上深色描邊與金屬漸層，避免背景圖影響閱讀。

## 2026-12-16 13:04 ・ 網站上線到 GitHub
- 建立 GitHub 儲存庫 `Spheracles/panda-estate` 並推送完整網站。
- 待辦：將儲存庫設為公開，並在 Settings → Pages 選擇 `main` 分支根目錄以啟用 GitHub Pages。

## 2026-12-16 稍早 ・ 網站初版與兩冊菜單
- 建立音樂餐酒館官網：今夜樂章、每週音樂排程、菜單、線上訂位、線上點餐、菜單畫冊。
- 每週音樂：週日花園小夜曲（輕音樂）、週一月光鋼琴（輕音樂）、週二酷派爵士、週三巴洛克沙龍、
  週四弦樂午後（輕音樂）、週五搖擺爵士之夜、週六洛可可盛裝舞會；每天 14:30 午茶、18:30 晚宴、22:00 酒廊三個場次。
- 第一冊《世界美酒典藏 — The Grand Cellar》：45 頁、29 個分類、154 款酒，價格以原參考價為正式售價並移除「參考價」字樣。
- 第二冊《歐陸佳餚盛宴 — The Grand Table》：20 頁、12 個分類、102 道餐點，並附餐酒搭配建議。
- 所有品項名稱與價格皆與 Google 莊園訂購單核對一致。
