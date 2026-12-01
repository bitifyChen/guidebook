---
name: guidebook-itinerary
description: Convert a confirmed trip plan from a conversation, Notion itinerary, or document into Guidebook itinerary JSON with cover and gallery image references. Use when preparing data for Guidebook's AI Fill importer.
---

# Guidebook 行程匯入

讀取使用者已確認的行程、附件及更新。以使用者提供的旅程日期、時區和正式行程為準，將結果交給 Guidebook 後台的「行程 → JSON 模式 → AI 填入」預覽。輸出一份純 JSON 陣列，或一個內容為該陣列的 JSON 檔案。若對話介面無法讀取此網址，可請使用者貼上 Skill 全文。

若來源是 Notion「行程計畫」，用「活動」作為名稱、「第」作為天數，「時間」換算開始與停留分鐘，「類型」對應 Guidebook 的分類，「地點」與「備註」提供導航和詳情。略過標記「跳過」與尚未納入正式計畫的候選項目。全天自由行可保留為一筆自由時間，將可選地點寫在備註。

## 行程

- 一次提供 1 至 200 筆。每筆新增行程必填 `day`（從 1 開始的旅程天數）和 `location`（旅客可辨識的活動名稱）。
- 每天按預定順序排列。已知排序位置可用正整數 `order`；在已有行程的日期省略 `order` 時會接在末尾。不要重複安排同一活動。
- `type` 可用 `point`（地點行程）、`transport`（交通移動）或 `free`（自由時間）。`category` 可用「景點、餐飲、交通、住宿、購物、活動、集合、備註」。
- 固定時段使用旅程時區的 `fixedStartTime`（24 小時制 `HH:mm`）及 `duration`（非負整數分鐘）。對照原始時間範圍，將跨時區的起訖各自換算，再計算經過分鐘，並在 `detail` 保留旅客需要的兩地當地時間。沒有固定時間的活動可省略 `fixedStartTime`。
- 獨立列為 `transport` 的移動時間填在該筆的 `duration`。只有未獨立列出的已知車程才填前一站的 `nextDrive`（`time` 為整數分鐘，`km` 為字串）。有轉機、空檔或候機時，以原行程的時段為準。
- `description` 放一段短簡介，`detail` 放已確認的旅客須知，兩欄都使用純文字。地址未確定或時間仍為暫定時如實標註；不要補造事實。不要輸出訂單編號、旅客證件或私人憑證。
- `map` 使用可導航的 HTTPS 連結。已確認的座標放在 `geo`，含數字 `lat`、`lng` 與選填字串 `placeId`。未知時省略這些欄位。
- 更新既有行程時，使用 Guidebook 提供的 `id` 並只輸出要更新的欄位。沿用原日期。省略欄位會保留原值，`cover: ""` 或 `images: []` 則會清空對應欄位。未列出的行程會保留。
- 新行程通常省略 `id`。若要連結新的主行程，可給主行程暫用 `id: "new:識別碼"`（識別碼使用英數字、底線或連字號），同一天的子行程使用相同字串作為 `parentId`。也可用已知的既有主行程 ID。只支援一層子行程。
- `delay` 為非負整數分鐘，只有來源明確記錄延遲時填入。省略 `startTime`、`endTime`、`updatedAt`、`tripId` 等系統欄位。

## 圖片

- `cover` 為單一封面，`images` 為依顯示順序排列的圖片字串陣列。優先使用使用者提供或可轉存的圖片。
- 公開圖片使用可直接下載的 HTTPS 圖片網址。請提供指向圖片檔的網址，避免搜尋結果、分享頁、需要登入的連結或短效授權網址。Guidebook 套用時會把圖轉存至現有圖床。
- AI 生成的圖片、對話附件或只有私人連結的圖片，應一起交付可下載的原檔，並在 JSON 用 `file:檔名.ext` 引用。使用不同檔名區分不同圖片。選取檔案後，Guidebook 會依檔名配對。如果工具拿不到原檔，請保留待補欄位，避免捏造檔名或網址。
- 本機圖片可使用 JPG、PNG、WebP、GIF 或 BMP，每張最多 10 MB。省略 Base64、Blob URL、AI 平台暫存路徑與需要帳號授權的 URL。
- 沒有可靠圖片時省略圖片欄位。需要補圖可請 AI 搜尋可轉存的資料或生成圖片，並將實際檔案和 JSON 同時交付。

```json
[
  {
    "day": 2,
    "order": 1,
    "type": "point",
    "location": "札幌早餐",
    "category": "餐飲",
    "fixedStartTime": "08:30",
    "duration": 45,
    "description": "用餐後在店外集合",
    "cover": "file:sapporo-breakfast.webp",
    "images": ["file:sapporo-breakfast-entrance.jpg"]
  },
  {
    "day": 2,
    "order": 2,
    "type": "transport",
    "location": "前往下一站",
    "category": "交通",
    "fixedStartTime": "09:15",
    "duration": 30
  }
]
```
