---
name: guidebook-itinerary
description: Prepare a confirmed trip plan for Guidebook as versioned itinerary JSON or one ZIP containing the JSON and photo files, preferably optimized WebP. Verify Google Maps links and destination coordinates for physical stops, and stage the package for review in an authenticated Guidebook session when available.
---

# Guidebook 行程匯入

讀取使用者已確認的行程、附件及更新，以旅程日期、時區和每日設定為準。優先產出單一 `guidebook-itinerary.zip`，並在回覆摘要中列出需使用者核對的地點、時間與圖片。

## 交付與上傳

- 將 `itinerary.json` 放在 ZIP 根目錄，要上傳的圖片檔放在 `images/`。例如 `images/stop-d2-01.webp` 在 JSON 中用 `file:stop-d2-01.webp` 引用。檔名須與 ZIP 內的檔案完全一致，並為各圖片使用不同的檔名。
- JSON 建議使用 `{"formatVersion":1,"items":[...]}`。若「複製旅程指令」提供 `tripId`，沿用該值，網站會核對匯入目標。既有的純 JSON 陣列仍可使用。輸出 UTF-8。
- ZIP 和解壓後可匯入檔案各限 50 MB，最多 300 個可匯入檔案。JSON 以 2 MB 為限。使用一般未加密 ZIP。沒有圖片時可直接回傳或上傳 `itinerary.json`。
- 有已登入且具編輯權限的 Guidebook 瀏覽器時，開啟後台「旅程管理」，在指定旅程列選「行程 → 匯入行程」，用「選擇匯入包或附件」送入 ZIP。核對預覽中的旅程、日期、筆數、時間與圖檔配對，保留在預覽等使用者確認。確認套用後網站會自動上傳已配對的圖片並儲存行程。
- 只有產出檔案的能力時，交付可下載的 ZIP 或 JSON 與圖片檔。對話工具讀不到公開 Skill 時，使用「複製旅程指令」帶入完整內容。

若來源是 Notion「行程計畫」，用「活動」作為名稱、「第」作為天數，「時間」換算開始與停留分鐘，「類型」對應 Guidebook 的分類，「地點」與「備註」提供導航和詳情。略過標記「跳過」與尚未納入正式計畫的候選項目。全天自由行可保留為一筆自由時間，將可選地點寫在備註。

## 行程

- 一次提供 1 至 200 筆。每筆新增行程必填 `day`（從 1 開始的旅程天數）和 `location`（旅客可辨識的活動名稱）。
- 每天按預定順序排列。已知排序位置可用正整數 `order`；在已有行程的日期省略 `order` 時會接在末尾。不要重複安排同一活動。
- `type` 可用 `point`（地點行程）、`transport`（交通移動）或 `free`（自由時間）。`category` 可用「景點、餐飲、交通、住宿、購物、活動、集合、備註」。
- 固定時段使用旅程時區的 `fixedStartTime`（24 小時制 `HH:mm`）及 `duration`（非負整數分鐘）。對照原始時間範圍，將跨時區的起訖各自換算，再計算經過分鐘，並在 `detail` 保留旅客需要的兩地當地時間。沒有固定時間的活動可省略 `fixedStartTime`。
- 獨立列為 `transport` 的移動時間填在該筆的 `duration`。只有未獨立列出的已知車程才填前一站的 `nextDrive`（`time` 為整數分鐘，`km` 為字串）。有轉機、空檔或候機時，以原行程的時段為準。
- `description` 放一段短簡介，`detail` 放已確認的旅客須知，兩欄都使用純文字。地址未確定或時間仍為暫定時如實標註；不要補造事實。不要輸出訂單編號、旅客證件或私人憑證。
- 更新既有行程時，使用 Guidebook 提供的 `id` 並只輸出要更新的欄位。沿用原日期。省略欄位會保留原值，`cover: ""` 或 `images: []` 則會清空對應欄位。未列出的行程會保留。
- 新行程通常省略 `id`。若要連結新的主行程，可給主行程暫用 `id: "new:識別碼"`（識別碼使用英數字、底線或連字號），同一天的子行程使用相同字串作為 `parentId`。也可用已知的既有主行程 ID。只支援一層子行程。
- `delay` 為非負整數分鐘，只有來源明確記錄延遲時填入。每筆行程省略 `startTime`、`endTime`、`updatedAt`、`tripId` 等系統欄位。

## Google 地圖與座標

- 有明確實體地點的活動，包含景點、餐廳、旅館、機場、車站與集合點，交付前逐站核對地點名稱、城市、地址及分店。以已確認的入口或集合位置為標記點。
- 在 `map` 放可開啟該地點的 Google Maps HTTPS 連結。可使用已核對的分享連結，或用已確認座標建立 `https://www.google.com/maps/search/?api=1&query=LAT%2CLNG`。有確定的 Google Place ID 時，可以加上 `query_place_id`。[Google Maps 連結規格](https://developers.google.com/maps/documentation/urls/get-started#search-action)
- 同時在 `geo` 寫入數字 `lat`、`lng`，欄位順序為緯度、經度。`placeId` 只填已核對且屬於同一地點的 Google Place ID。地圖連結若只有搜尋文字或縮網址，仍要另外核對地點的經緯度。
- 使用地點圖釘或可靠資料所提供的座標。網址中的地圖視窗中心、區域中心、路線中點與私人住宿位置皆須另外核對。無法確認者在交付摘要列為待補；已有正式座標的行程保留既有值。純移動、全天自由行與無地點的備註可省略 `geo`。

## 圖片

- `cover` 為單一封面，`images` 為依顯示順序排列的圖片字串陣列。優先使用使用者提供或可轉存的圖片。
- 新增或替換照片時優先輸出 `.webp`。請實際轉檔，保留比例並校正方向。封面長邊可用 1,440 至 1,600 像素，相簿可用 1,200 至 1,440 像素，原圖較小就維持原尺寸。可從 WebP 品質 80 開始，在畫質可接受時將每張照片壓到約 150–300 KB。
- 公開圖片使用可直接下載的 HTTPS 圖片網址。請提供指向圖片檔的網址，避免搜尋結果、分享頁、需要登入的連結或短效授權網址。Guidebook 套用時會把圖轉存至現有圖床。
- AI 生成的圖片、對話附件或只有私人連結的圖片，取得檔案後，優先轉成 WebP 再放入 ZIP 的 `images/`。在 `cover` 或 `images` 使用 `file:檔名.webp` 引用。無法轉檔時可使用支援的原格式，取不到圖片則省略欄位並在交付摘要列為待補。
- 本機圖片可使用 JPG、PNG、WebP、GIF 或 BMP，每張最多 10 MB。WebM 是影片格式，行程封面與相簿無法匯入。省略 Base64、Blob URL、AI 平台暫存路徑與需要帳號授權的 URL。
- 只優化既有照片時，用原活動 `id`，只更新需要替換的 `cover` 或 `images`。`images` 會取代整個相簿，請依顯示順序一起列入要保留的舊圖。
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
    "description": "用餐後在店外集合。以下座標僅供格式示範。",
    "map": "https://www.google.com/maps/search/?api=1&query=43.0642%2C141.3469",
    "geo": { "lat": 43.0642, "lng": 141.3469 },
    "cover": "file:sapporo-breakfast.webp",
    "images": ["file:sapporo-breakfast-entrance.webp"]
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

補齊已存在的景點時，用旅程指令中提供的 ID，填入新增的 `map` 與 `geo`。若同時追加圖庫，`images` 應包含要保留的舊圖和新圖，照顯示順序排列。保留原本的時間、分類與其他未編輯欄位。
