# 團購訂單管理系統 — 專案交接文件 v2.2

更新基準：2026-12-16。本文件整合原始 v1.0 與後續階段紀錄。MVP 範圍為階段 01–18；01–15 由使用者確認完成，16–18 程式與自動化驗收完成。使用者指示跳過 16–19 人工驗收；正式營運、Supabase 遷移與公開部署不納入 MVP。

## 0. 新對話銜接與協作規則

- 使用繁體中文；不重新進行 `/grill-me`，不重問已確認需求，不擅改 38 項決策（#22 已由使用者改為 Bootstrap）。
- MVP First，Vue 3 Composition API、JavaScript；剩餘 26 個原始階段整併為 5 個階段開發，不安排固定天數或週數。
- 最新指令優先：從階段 07 起，實作回覆只保留當階段目標、必要指令、檔案位置、程式碼、必要職責說明、驗收及 Git Commit；不要基礎教學、額外示意或其他階段內容。
- 區分已確認需求、建議實作、待確認事項；重大架構衝突或業務矛盾須提出原因及方案，不自行改需求。
- 每階段完成由使用者確認，不擅自提前開發；同步更新 FILE_GUIDE.md、DEVELOPMENT_PROGRESS.md、PROJECT_CONTEXT.md；回覆僅顯示 FILE_GUIDE.md 異動，不展開其他文件。
- 從階段 16 會員商城與訂單管理接續，不重新初始化；後續不教學，只保留必要實作、驗收、Git Commit；優先提供可整合的程式碼檔案，不展開長篇教學。
- 原始規格中未被覆蓋的業務規則保持有效；初步 Schema、路由、方法名及狀態機仍非正式資料庫定案。
- 另見 DEVELOPMENT_PROGRESS.md（實作契約與驗收）、FILE_GUIDE.md（目前檔案用途）、NEW_CHAT_PROMPT.md（銜接指令）。

---

# 1. 專案背景

## 1.1 開發者背景

- 開發者：CC。
- 職業：Junior Front-end Engineer。
- 主要使用 Vue。
- 使用 Vite 作為前端建構工具。
- 希望透過本專案學習 Vue 3 Composition API，並累積完整專案開發經驗。
- 偏好分階段完成目標，而非使用天數或週數規劃進度。

## 1.2 專案基本資訊

- 中文暫定名稱：團購訂單管理系統。
- 英文暫定名稱：Group Buying Management System。
- Repository 暫定名稱：`group-buying-system`。
- 專案定位：封閉式團購電商網站。
- 開發目的：學習及實際營運。
- 營運對象：朋友目前經營的 LINE 團購社群。
- 營運模式：單一團購主。
- 開發原則：MVP First。

## 1.3 現有營運痛點

目前團購主透過 LINE 群組發布商品，由會員留言 +1 或指定訂購數量。

團購主需要人工處理：

- 統計會員訂購數量。
- 確認會員修改或取消的數量。
- 統計各規格訂購量。
- 向供應商訂貨。
- 紀錄到貨情況。
- 處理供應商缺貨。
- 通知會員取貨。
- 統計會員待取貨商品。
- 計算應收金額。
- 紀錄取貨及付款狀態。

本系統的主要目標是取代上述人工統計及紀錄工作，而不是完全取代 LINE。

## 1.4 LINE 與網站的職責

LINE 負責：

- 商品宣傳。
- 會員溝通。
- 發送會員邀請連結。
- 發布到貨通知。
- 處理特殊訂購需求。

網站負責：

- 商品與團購活動管理。
- 會員訂購。
- 訂購數量統計。
- 到貨與缺貨管理。
- 取貨與付款管理。
- 歷史交易紀錄。

---

# 2. Grill-me 已確認的 38 項設計決策

以下為本專案的核心需求基準。

| 編號 | 決策主題 | 已確認結果 |
|---|---|---|
| 01 | 營運模式 | 單一團購主，區分管理者與會員 |
| 02 | 開發目的 | 學習與實際營運兼具 |
| 03 | 業務流程 | 依現有 LINE 團購流程設計 |
| 04 | 訂購模式 | 單一商品直接訂購，不建立購物車 |
| 05 | 團購類型 | 限量及期限制，不設定最低成團數量 |
| 06 | 商品與團購活動 | Product 與 Campaign 邏輯分離 |
| 07 | 商品規格 | 各規格獨立價格、限量及到貨管理 |
| 08 | 售完與取消 | 截單前可取消或減少，並自動釋出額度 |
| 09 | 後端選型 | 展示 MVP 使用 MockAPI；Supabase 遷移不在目前範圍 |
| 10 | MockAPI Resources | 使用 `/products` 與 `/orders`，會員資料本地模擬 |
| 11 | 正式登入 | LINE Login |
| 12 | 會員制度 | 封閉式會員，不開放自由註冊 |
| 13 | 會員邀請 | 團購主透過 LINE 發送一次性邀請連結 |
| 14 | 到貨規則 | 同一團購規格需全部有效訂購量到齊才能取貨 |
| 15 | 供應商缺貨 | 管理者人工取消部分訂購數量並保留原因 |
| 16 | 取貨方式 | 可選擇多筆訂購合併取貨，但不能拆分單筆數量 |
| 17 | 付款方式 | 取貨時付款，手動記錄付款方式與收款結果 |
| 18 | 取貨結帳 | 同一會員選擇可取貨訂單合併結帳，手動記錄付款 |
| 19 | 訂單統計 | 基本數量與會員統計，不建立匯出及進階報表 |
| 20 | 前端架構 | 單一 Vue 專案，區分會員前台與管理後台 |
| 21 | 程式語言 | JavaScript，不使用 TypeScript |
| 22 | UI 技術 | 會員前台 Bootstrap 6.0.0-alpha.2，管理後台 Element Plus |
| 23 | 狀態管理 | Pinia + Composables |
| 24 | HTTP Client | MockAPI 階段使用 Axios |
| 25 | API 架構 | 輕量 Service Layer，不導入完整 Repository Pattern |
| 26 | RWD | 前台全面支援，後台以桌面及平板為主，取貨等操作支援手機 |
| 27 | 重複訂購 | 同一會員、同一團購規格合併至同一筆訂購 |
| 28 | 商品資料鎖定 | 產生訂購後鎖定核心交易欄位 |
| 29 | 資料刪除 | 無關聯資料可刪除，有交易關聯則停用、取消或封存 |
| 30 | 測試策略 | 人工測試 + Vitest 核心邏輯單元測試 |
| 31 | MVP 部署 | 本階段不執行公開展示部署 |
| 32 | 商品圖片 | 手動輸入圖片 URL |
| 33 | 狀態管理 | 手動與自動混合管理 |
| 34 | 截單後異動 | 管理者具有特殊異動權限，須記錄原因 |
| 35 | 逾期取貨 | 設定取貨期限、自動標示逾期、人工處理 |
| 36 | 商品瀏覽權限 | 完全封閉，僅正式會員可瀏覽 |
| 37 | MockAPI 結構 | 巢狀 JSON |
| 38 | 會員首頁 | 商城與會員摘要混合型 |

---

# 3. 技術選型（Tech Stack）

## 3.1 前端

- Vue 3。
- Composition API。
- JavaScript。
- Vite（建議）。
- Vue Router（建議）。
- Hash Mode（建議）。
- Pinia。
- Composables。
- Axios。
- Service Layer。

Vue SFC 建議使用 `<script setup>`。

## 3.2 UI

會員前台：

- Bootstrap 6.0.0-alpha.2（使用者指定已安裝版本；精確版本鎖定為建議且納入階段 03 驗收）。
- 預編譯 CSS 全域引入，不引入 Bootstrap JavaScript、Sass 或 Icons；沿用階段 03 已驗收的 Bootstrap 6 語法，例如 `md:col-6`、`btn-solid theme-primary`。
- Mobile First。
- 支援手機、平板及電腦。

管理後台：

- Element Plus（Full Import，zh-tw 語系）。
- Desktop First。
- 支援桌面及平板操作。
- 到貨登記、會員查詢、取貨結算等功能須適合手機使用。

Bootstrap 與 Element Plus 全域 CSS 可能互相影響；階段 04 已由使用者回報完成相容性驗收。引入順序 Bootstrap → Element Plus → style.css；元件自訂樣式 scoped，遇到具體衝突再修正。

## 3.3 後端

### MockAPI 開發階段

- 使用 MockAPI 免費方案。
- 預計使用兩個 Resources。
- 商品、團購及規格採巢狀 JSON。
- 會員與管理者使用 Local JSON 模擬。
- localStorage 保存模擬登入狀態。
- 不使用真實會員或交易資料。

### Supabase 正式營運階段

預計使用：

- PostgreSQL。
- Supabase Auth 或適合 LINE Login 的身分驗證整合方式。
- Row Level Security（RLS）。
- Database Functions。
- Database Transactions。
- Database Constraints。
- Supabase JavaScript SDK。
- 未來可評估 Supabase Storage。

LINE Login 與 Supabase 的實際整合方式尚未驗證，不應假設存在可直接使用的原生 LINE Provider。

## 3.4 測試與部署

- Vitest：核心業務邏輯單元測試。
- Manual Testing：UI、RWD 及完整業務流程。
- Git + GitHub：建議的版本管理方式。
- 正式營運平台：尚未決定。
Stage 18 範圍不含 GitHub Pages 或其他公開部署。

---

# 4. 核心業務流程

完整流程如下：

1. 團購主建立商品主檔。
2. 建立商品規格。
3. 建立團購活動。
4. 設定各規格價格、限量及截單時間。
5. 正式開團。
6. 透過 LINE 宣傳商品。
7. 會員登入網站。
8. 會員選擇規格並直接訂購。
9. 會員在截單前追加、減少或取消訂購。
10. 系統到期截單，或團購主提前截單。
11. 系統統計各商品規格的有效訂購數量。
12. 團購主向供應商訂貨。
13. 團購主登記實際到貨數量。
14. 如供應商永久缺貨，人工取消不足數量。
15. 當單一規格的全部有效訂購需求均已到貨，開放取貨。
16. 會員查看待取貨商品。
17. 團購主選擇本次領取的訂購紀錄。
18. 系統計算合併取貨應付金額。
19. 團購主確認付款及取貨。
20. 系統更新交易狀態並保留歷史紀錄。

---

# 5. 使用者角色與權限

系統具有 Guest、Member、Admin 三種身分，其中 Guest 為未登入狀態。

## Guest

- 可以進入登入頁面。
- 可以使用會員邀請連結。
- 不可以瀏覽商品。
- 不可以查看商品價格。
- 不可以訂購。
- 不可以存取會員或管理者資料。

## Member

- 瀏覽團購商品。
- 查看商品規格、價格及剩餘額度。
- 直接訂購商品。
- 截單前修改及取消個人訂購。
- 查詢個人訂購紀錄。
- 查詢到貨、待取貨及付款狀態。
- 查看個人歷史交易。

## Admin

- 商品管理。
- 商品規格管理。
- 團購活動管理。
- 訂單管理與統計。
- 到貨及缺貨管理。
- 取貨與付款管理。
- 會員管理與邀請。
- 查詢歷史紀錄。
- 在符合業務規則時協助會員修改訂購。

開發階段透過 Vue Router Navigation Guards 與 Pinia 模擬權限。

正式營運階段必須由後端執行真正的權限驗證，不能將 Router Guard 視為安全機制。

---

# 6. 核心業務規則

## 6.1 商品與團購活動

- Product 為可重複使用的商品主檔。
- ProductVariant 為商品規格。
- Campaign 為某一次團購活動。
- CampaignVariant 為該次團購活動的規格設定。
- 同一商品可以重複建立不同團購活動。
- 不同活動可以設定不同價格及限量。
- 不同規格獨立管理到貨狀態。

## 6.2 訂購規則

- 不提供購物車。
- 選擇商品規格及數量後直接訂購。
- 同一會員對同一 CampaignVariant 僅保留一筆訂購主紀錄。
- 重複訂購時增加既有訂購數量。
- 不同團購活動的訂購分開紀錄。
- 不得超過規格訂購上限。
- 不設定最低成團數量。
- 到期或售完後停止接受新增訂購。
- 售完但尚未截單時，仍允許減少及取消訂購。
- 取消或減少後自動釋出訂購額度。
- 截單後禁止會員自行修改。

取消後重新訂購時，建議重新啟用原有紀錄並保留異動歷史；詳細欄位及操作規則尚未定案。

## 6.3 商品資料鎖定

一旦產生訂購紀錄：

- 不得任意更改該次交易的商品名稱。
- 不得任意更改商品規格。
- 不得任意更改成交價格。
- 訂購上限不得低於目前有效訂購量。
- 商品圖片、描述及預計到貨日期可視情況修改，但不得實質變更原交易內容。
- 訂購紀錄建議保存商品名稱、規格及成交單價快照。

## 6.4 管理者訂單異動

管理者可以在截單後協助會員調整訂購，但必須：

- 符合當前團購狀態。
- 記錄異動原因。
- 保存必要的異動前後資訊。
- 不得透過一般編輯功能更改已完成的取貨及付款紀錄。

建議在向供應商訂貨後禁止任意增加數量。

MVP 不需要完整 Audit Log 系統。

## 6.5 到貨與缺貨

- 各 CampaignVariant 獨立登記到貨數量。
- 同一規格部分到貨時，會員不得先領取。
- 不同規格可以在不同時間開放取貨。
- 供應商永久缺貨時，由管理者決定取消哪些會員的訂購數量。
- 必須保留取消原因及異動紀錄。
- 重新計算有效訂購數量及金額。
- 實際到貨量足以履行全部有效訂購量時，由管理者確認開放取貨。

不實作先到先取、依訂購順序分批分配或同規格部分取貨。

## 6.6 取貨與付款

- 同一會員可以合併領取不同團購活動的商品。
- 管理者可選擇本次領取的訂購紀錄。
- 不可拆分單筆訂購的有效數量。
- 系統計算本次應付總金額。
- 會員取貨時付款。
- 管理者手動確認收款。
- 系統記錄付款方式及付款時間。
- 避免重複結算。
- 不串接第三方金流。
- 不實作預付款、部分付款及線上退款。

建議付款方式包含現金、銀行轉帳及其他。

## 6.7 逾期未取貨

- 可以設定取貨截止時間。
- 系統自動判斷是否逾期。
- 逾期不會自動取消訂購。
- 逾期不代表免除應付金額。
- 團購主人工聯繫及處理。
- 不實作違約金、自動催收及信用評分。

## 6.8 資料刪除

- 尚未被交易引用的資料，可視情況刪除。
- 已被交易引用的資料，應採取停用、封存或取消。
- 已完成的交易紀錄不得任意刪除。
- 不實作完整資源回收桶或完整稽核日誌。

---

# 7. MVP 功能範圍

## 7.1 會員前台

- 模擬登入及登出。
- 模擬一次性會員邀請。
- 商城首頁。
- 個人待取貨摘要。
- 待取貨應付金額。
- 商品列表。
- 商品關鍵字搜尋。
- 團購商品詳情。
- 商品規格選擇。
- 訂購數量選擇。
- 直接訂購。
- 截單前修改及取消。
- 我的團購。
- 到貨查詢。
- 待取貨查詢。
- 已完成及已取消歷史紀錄。
- 基本會員中心。

## 7.2 管理後台

- 基本管理首頁。
- 商品 CRUD。
- 商品規格管理。
- 商品圖片 URL 管理。
- 團購活動管理。
- 開團及截單。
- 規格價格與限量管理。
- 訂單查詢。
- 訂單異動。
- 訂購會員及數量統計。
- 到貨登記。
- 缺貨取消。
- 開放取貨。
- 會員待取貨清單。
- 合併取貨。
- 收款確認。
- 付款方式紀錄。
- 逾期取貨管理。
- 會員管理及邀請。
- 歷史交易查詢。

## 7.3 MVP 不實作項目（Out of Scope）

- 多團購主平台。
- 公開會員註冊。
- 公開商品瀏覽。
- 購物車。
- 第三方金流。
- 線上退款。
- 物流配送串接。
- LINE Messaging API 自動推播。
- 最低成團數量。
- 同規格分批分配。
- 單筆訂購拆分取貨。
- CSV 或 Excel 匯出。
- 進階營收及分析報表。
- 商品圖片上傳。
- 完整 Audit Log。
- 自動催收。
- 違約金。
- 信用評分。
- 完整 E2E 自動化測試。

不要為上述功能提前建立複雜架構。

---

# 8. UI／UX 設計方向

## 8.1 會員前台

已確認採用商城與會員摘要混合型首頁。

建議首頁結構：

1. Header：網站名稱及會員資訊。
2. MemberSummary：待取貨商品數量及應付金額。
3. ProductSearch：關鍵字搜尋。
4. CampaignList：目前開放訂購的團購活動。
5. CampaignCard：商品圖片、價格、剩餘數量及截單日期。
6. BottomNavigation：首頁、我的團購、會員中心。

商品詳情頁面應包含：

- 商品圖片。
- 商品名稱及描述。
- 規格選擇。
- 成交單價。
- 剩餘訂購數量。
- 截單時間。
- 數量選擇器。
- 即時計算訂購金額。
- 確認參團操作。

我的團購頁面建議以 Tabs 區分：

- 全部。
- 訂購中。
- 等待到貨。
- 待取貨。
- 已完成。
- 已取消。

## 8.2 管理後台

建議採用：

- Header。
- Sidebar。
- Main Content。
- Element Plus Table。
- Element Plus Form。
- Element Plus Dialog。
- Element Plus Message。

後台首頁只顯示基本營運摘要，不實作複雜 Dashboard 或圖表分析。

取貨結算頁面應適合手機操作。

品牌名稱、色彩及正式視覺風格尚未決定。

---

# 9. 頁面與路由規劃

以下為完整 MVP 建議路由，不代表已全部建立。現有路由及名稱見 DEVELOPMENT_PROGRESS.md。

## 9.1 公開頁面

| Route | View |
|---|---|
| `/login` | LoginView.vue |
| `/invite` | InvitationView.vue |
| `/403` | ForbiddenView.vue |
| `/:pathMatch(.*)*` | NotFoundView.vue |

## 9.2 會員前台

| Route | View |
|---|---|
| `/` | HomeView.vue |
| `/campaigns` | CampaignListView.vue |
| `/campaigns/:id` | CampaignDetailView.vue |
| `/my-orders` | MyOrdersView.vue |
| `/profile` | ProfileView.vue |

使用 MemberLayout。

我的團購可透過 Query Parameters 及 Tabs 切換不同訂購狀態。

## 9.3 管理後台

| Route | View |
|---|---|
| `/admin` | DashboardView.vue |
| `/admin/products` | ProductListView.vue（新增／編輯共用 Dialog，階段 15 建議） |

| `/admin/campaigns` | CampaignManageView.vue |
| `/admin/campaigns/new` | CampaignCreateView.vue |
| `/admin/campaigns/:id/edit` | CampaignEditView.vue |
| `/admin/campaigns/:id/orders` | CampaignOrdersView.vue |
| `/admin/orders` | OrderManageView.vue |
| `/admin/arrivals` | ArrivalManageView.vue |
| `/admin/pickups` | PickupManageView.vue |
| `/admin/pickups/:memberId` | PickupCheckoutView.vue |
| `/admin/members` | MemberManageView.vue |

使用 AdminLayout。

目前使用 Vue Router Hash Mode，保留既有前端路由行為。

---

# 10. 系統架構

採用單一 Vue 3 SPA。

建議資料流：

```text
View / Component
       ↓
Composable / Pinia
       ↓
Service Layer
       ↓
Axios
       ↓
MockAPI
```

正式遷移後：

```text
View / Component
       ↓
Composable / Pinia
       ↓
Service Layer
       ↓
MockAPI
```

架構原則：

- Vue Component 不直接呼叫 Axios。
- API 操作集中在 Service Layer。
- Service Layer 處理遠端資料格式及查詢邏輯。
- Composables 處理共用響應式邏輯。
- Pinia 管理跨頁面全域狀態。
- 頁面專屬狀態使用 ref 或 reactive。
- 衍生狀態使用 computed。
- 純業務計算函式放在 utils。
- 不導入完整 Repository Pattern。
- 不導入 TanStack Query。
- 不建立無必要的抽象層。

---

# 11. 資料模型

## 11.1 核心邏輯實體

| Entity | 職責 |
|---|---|
| Product | 商品主檔 |
| ProductVariant | 商品規格 |
| Campaign | 團購活動 |
| CampaignVariant | 當次團購規格 |
| Member | 會員及管理者 |
| Order | 單一會員對單一團購規格的訂購 |
| MemberInvitation | 會員邀請 |
| Pickup | 合併取貨紀錄 |
| Payment | 付款紀錄 |
| ArrivalRecord | 到貨紀錄 |
| OrderAdjustment | 訂購異動紀錄 |

## 11.2 邏輯關聯

```text
Product 1:N ProductVariant
Product 1:N Campaign
Campaign 1:N CampaignVariant
ProductVariant 1:N CampaignVariant
CampaignVariant 1:N Order
Member 1:N Order
Member 1:N Pickup
Pickup 1:N Order
Pickup 1:1 Payment
CampaignVariant 1:N ArrivalRecord
Order 1:N OrderAdjustment
```

尚未取貨的 Order 不具備 Pickup 關聯。

上述關聯是初步建議，正式資料庫 Schema、外鍵及 Constraints 尚未實作。

---

# 12. MockAPI 資料結構

使用兩個 Resources：

```text
/products
/orders
```

商品、規格及團購活動在邏輯上分離，但在 MockAPI 中使用巢狀 JSON 儲存。

## 12.1 products Resource

建議結構：

```json
{
  "id": "1",
  "name": "手工水餃",
  "description": "每包30顆，冷凍保存",
  "imageUrl": "https://example.com/dumpling.jpg",
  "isActive": true,
  "createdAt": null,
  "updatedAt": null,
  "variants": [
    {
      "id": "variant-001",
      "name": "高麗菜",
      "isActive": true
    }
  ],
  "campaigns": [
    {
      "id": "campaign-001",
      "name": "手工水餃第一團",
      "productName": "手工水餃",
      "status": "draft",
      "openedAt": null,
      "deadline": null,
      "expectedArrivalAt": null,
      "supplierOrderedAt": null,
      "closedAt": null,
      "archivedAt": null,
      "variants": [
        {
          "id": "campaign-variant-001",
          "productVariantId": "variant-001",
          "variantName": "高麗菜",
          "unitPrice": 150,
          "quantityLimit": 100,
          "arrivedQuantity": 0,
          "arrivalStatus": "pending",
          "readyAt": null,
          "pickupDeadline": null,
          "arrivals": []
        }
      ]
    }
  ]
}
```

## 12.2 orders Resource

建議結構：

```json
{
  "id": "1",
  "memberId": "member-001",
  "productId": "1",
  "campaignId": "campaign-001",
  "campaignVariantId": "campaign-variant-001",
  "productName": "手工水餃",
  "variantName": "高麗菜",
  "initialQuantity": 2,
  "quantity": 5,
  "cancelledQuantity": 1,
  "unitPrice": 150,
  "status": "active",
  "createdAt": null,
  "updatedAt": null,
  "cancelledAt": null,
  "cancelReason": null,
  "adjustments": [],
  "pickup": null,
  "payment": null
}
```

合併取貨建議使用共同的 Pickup ID 或 Settlement ID 關聯多筆訂購，避免重複計算付款金額。

MockAPI 的取貨及付款資料具體儲存方式仍需在對應開發階段確認。

## 12.3 本地會員模擬資料

建議使用 `src/mocks/members.json`：

```json
[
  {
    "id": "admin-001",
    "name": "團購管理者",
    "role": "admin",
    "status": "active"
  },
  {
    "id": "member-001",
    "name": "測試會員 A",
    "role": "member",
    "status": "active"
  },
  {
    "id": "member-002",
    "name": "測試會員 B",
    "role": "member",
    "status": "active"
  }
]
```

localStorage 用於模擬登入狀態及本地會員異動。

本地資料不保證跨裝置同步，也不具有真正的身分驗證安全性。

## 12.4 資料設計原則

- 每個邏輯資料實體具有獨立且穩定的 ID。
- MockAPI 頂層 Resource ID 由服務管理。
- 巢狀資料 ID 建議使用 UUID。
- `orders` 為有效訂購量的主要資料來源。
- 避免重複儲存可動態計算的數量及金額。
- 保存必要的成交價格及商品資訊快照。
- 不使用真實會員資料。

上述 JSON 為初步欄位結構示例，不是已定案或已建立的 Schema。

---

# 13. 狀態管理（State Machine）

以下為建議的狀態名稱及資料模型。

## 13.1 Campaign Status

```text
draft
  ↓
open
  ↓
closed
  ↓
awaiting_arrival
  ↓
fulfilling
  ↓
completed
```

另外包含 `cancelled`。

| Value | 說明 |
|---|---|
| draft | 草稿 |
| open | 開放訂購 |
| closed | 已截單 |
| awaiting_arrival | 已向供應商訂貨，等待到貨 |
| fulfilling | 已有規格開放取貨 |
| completed | 所有有效交易均已處理 |
| cancelled | 整團取消 |

## 13.2 Arrival Status

- pending：等待到貨。
- partial：部分到貨。
- ready：可取貨。
- cancelled：已取消。

需要區分實際到貨量已足夠，以及管理者已正式開放取貨的情況。

## 13.3 Order Status

- active：有效訂購。
- completed：已完成。
- cancelled：已取消。

會員前台顯示的訂購中、等待到貨、待取貨等狀態，透過 Order、Campaign 與 CampaignVariant 共同推導。

## 13.4 Payment Status

- 未付款。
- 已付款。

付款與取貨在 MVP 中建議作為同一結算操作。

## 13.5 衍生狀態

以下狀態建議動態計算：

- 已售完。
- 已到期。
- 是否可訂購。
- 是否可修改。
- 是否可取貨。
- 是否逾期。
- 是否完成團購。
- 剩餘訂購數量。
- 應付金額。

## 13.6 手動與自動管理

系統自動處理：

- 售完判斷。
- 剩餘額度。
- 取消後釋出額度。
- 到期截單判斷。
- 金額計算。
- 逾期判斷。
- 完成條件判斷。

管理者手動處理：

- 正式開團。
- 提前截單。
- 確認供應商訂貨。
- 確認到貨。
- 缺貨取消。
- 開放取貨。
- 確認付款。

MockAPI 階段不建立排程服務。

日期判斷需要在畫面載入及操作提交時重新驗證，不能只依靠不會隨時間自行更新的 computed。

正式環境必須由後端強制驗證截單時間。

---

# 14. 核心業務計算

## 14.1 有效訂購數量

```javascript
effectiveQuantity = quantity - cancelledQuantity
```

## 14.2 應付金額

```javascript
orderAmount = effectiveQuantity * unitPrice
```

## 14.3 剩餘訂購額度

```javascript
remainingQuantity =
  quantityLimit - totalEffectiveQuantity
```

已完成取貨的有效成交數量仍應計入該次團購總量，不可誤認為取消而釋出額度。

## 14.4 開放取貨條件

```javascript
arrivedQuantity >= totalEffectiveQuantity
```

除此之外，仍須符合團購狀態並經管理者確認。

同一規格不可因部分到貨而提前開放部分會員取貨。

## 14.5 合併取貨金額

將本次選取的所有有效訂購金額加總。

必須避免：

- 重複結算。
- 選取已取消訂購。
- 選取已完成訂購。
- 選取尚未開放取貨的訂購。
- 混合不同會員的訂購。
- 重複計算共同付款紀錄。

上述核心邏輯應集中為可測試的純函式，並使用 Vitest 驗證。

---

# 15. 建議專案目錄結構

```text
group-buying-system/
├── .github/
│   └── workflows/
├── public/
│   └── images/
├── src/
│   ├── assets/
│   │   ├── styles/
│   │   └── images/
│   ├── components/
│   │   ├── common/
│   │   ├── member/
│   │   └── admin/
│   ├── composables/
│   ├── constants/
│   ├── layouts/
│   │   ├── MemberLayout.vue
│   │   ├── AdminLayout.vue
│   │   └── AuthLayout.vue
│   ├── mocks/
│   ├── router/
│   ├── services/
│   ├── stores/
│   ├── utils/
│   ├── views/
│   │   ├── auth/
│   │   ├── member/
│   │   ├── admin/
│   │   └── error/
│   ├── App.vue
│   └── main.js
├── tests/
│   └── unit/
├── .env.example
├── .env.development
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

這是建議的最終 MVP 目錄結構。

不應在初始化時建立大量尚未使用的空檔案，應隨開發階段逐步新增。

---

# 16. Service Layer 規劃

建議 Services：

```text
services/
├── http.js
├── authService.js
├── productService.js
├── campaignService.js
├── orderService.js
├── memberService.js
└── pickupService.js
```

## MockAPI Endpoints

```text
GET     /products
GET     /products/:id
POST    /products
PUT     /products/:id
DELETE  /products/:id

GET     /orders
GET     /orders/:id
POST    /orders
PUT     /orders/:id
```

有交易關聯的商品不得直接刪除。

訂購取消使用狀態更新，而不是 DELETE Order。

## 建議 Service Methods

### authService

- login
- logout
- getSession

### productService

- getProducts
- getProduct
- createProduct
- updateProduct
- deleteProduct

### campaignService

- getCampaigns
- getCampaign
- createCampaign
- updateCampaign
- closeCampaign
- recordArrival
- markReady
- getCampaignStatistics

### orderService

- getOrders
- getMemberOrders
- createOrder
- updateOrder
- cancelOrder
- adjustOrder
- cancelShortageQuantity

### memberService

- getMembers
- createInvitation
- acceptInvitation
- updateMemberStatus

### pickupService

- getPendingPickups
- completePickup

實際函式名稱、參數及回傳值於實作階段定義。

---

# 17. Pinia 與 Composables 規劃

## Pinia

優先建立 authStore。

主要負責：

- 當前登入使用者。
- 登入狀態。
- 使用者角色。
- 管理者判斷。
- 會員判斷。
- 登入及登出。
- 模擬登入狀態恢復。

不要將所有 Server State 都放進 Pinia。

## Composables

建議：

- `useCampaign()`：團購資料及可訂購狀態。
- `useOrders()`：訂購查詢與操作。
- `usePickup()`：取貨選擇及金額計算。
- `useAsync()`：共用非同步操作狀態。

依實際重用需求建立，不提前過度抽象。

---

# 18. 測試與驗收規格

## 18.1 Vitest 測試重點

- 訂購金額計算。
- 有效訂購數量計算。
- 剩餘額度計算。
- 訂購上限驗證。
- 截單時間判斷。
- 售完及額度釋出。
- 缺貨取消計算。
- 到貨及取貨條件。
- 訂購狀態轉換。
- 合併取貨金額。
- 逾期取貨判斷。

## 18.2 MVP 人工驗收清單

### 專案基礎與會員

- [ ] Vue 3、Vite 專案可正常啟動。
- [ ] Vue Router 正確區分前後台。
- [ ] 測試會員及管理者可登入登出。
- [ ] 重新整理後維持模擬登入狀態。
- [ ] 訪客無法從 UI 進入會員頁面。
- [ ] 一般會員無法從 UI 進入管理後台。
- [ ] 可模擬一次性會員邀請。

### 商品與團購

- [ ] 管理者可新增及修改商品。
- [ ] 商品可建立多個規格。
- [ ] 同一商品可重複開團。
- [ ] 各規格具有獨立售價與限量。
- [ ] 可手動開團及提前截單。
- [ ] 到期後禁止新增訂購。
- [ ] 有交易關聯的核心欄位不可任意修改。
- [ ] 商品圖片失效時顯示替代圖片。

### 會員訂購

- [ ] 會員可直接訂購指定規格。
- [ ] 重複訂購合併至既有紀錄。
- [ ] 截單前可增加及減少數量。
- [ ] 不可超過剩餘訂購額度。
- [ ] 售完後取消可釋出額度。
- [ ] 截單後禁止會員自行修改。
- [ ] 會員可查看個人訂購。
- [ ] 訂購金額計算正確。

### 後台統計與到貨

- [ ] 可查看各團購的有效訂購數量。
- [ ] 可查看各規格及會員訂購明細。
- [ ] 可記錄各規格到貨數量。
- [ ] 同規格部分到貨時不可開放取貨。
- [ ] 可處理缺貨取消並保留原因。
- [ ] 缺貨取消後應付金額正確。
- [ ] 管理者訂單異動須保留原因。

### 取貨與付款

- [ ] 可查詢會員所有待取貨商品。
- [ ] 可選擇多筆商品合併取貨。
- [ ] 不可拆分單筆訂購數量。
- [ ] 可計算本次應收總金額。
- [ ] 可記錄付款方式及付款時間。
- [ ] 完成取貨後更新訂購狀態。
- [ ] 重複結算操作受到限制。
- [ ] 超過取貨期限時顯示逾期。

### 品質與部署

- [ ] 核心業務邏輯通過 Vitest。
- [ ] 會員前台支援手機、平板及電腦。
- [ ] 後台取貨功能支援手機。
- [ ] API 具有 Loading 與 Error 處理。
- [ ] 歷史交易紀錄受到刪除限制。
- [ ] 重新整理子路由不會出現 404。
- [ ] 展示環境不包含真實會員及交易資料。

上述為原始 MVP 初步驗收條件，非目前階段測試清單；階段 01–14 已由使用者回報完成，完整 MVP 驗收尚未執行。詳見 DEVELOPMENT_PROGRESS.md。

---

# 19. 分階段開發計畫（MVP 共 18 階段）

保留已完成的 01–14，原 15–40 整併為 15–18。展示型 MVP 以 MockAPI 為後端；正式營運、Supabase 遷移及公開部署不在目前範圍。人工驗收依使用者指示跳過。

### 專案初始化

| 階段 | 任務 | 範圍 | 狀態 |
|---|---|---|---|
| 01 | Vue 3 專案建立 | Vite Vue JavaScript 範本、npm、啟動驗證 | 已完成（使用者回報） |
| 02 | Git 與版本管理 | 本地 Git、main、.gitignore、首次 Commit | 已完成（使用者回報） |
| 03 | Bootstrap 整合 | Bootstrap 6.0.0-alpha.2、CSS、RWD | 已完成（使用者回報） |
| 04 | Element Plus 整合 | Full Import、zh-tw、兩套 UI 共存 | 已完成（使用者回報） |
| 05 | Vue Router 基礎 | Vue Router 4、Hash Mode、404 | 已完成（使用者回報） |
| 06 | Pinia 基礎 | Setup Store、跨頁面計數 | 已完成（使用者回報） |
| 07 | Axios 與環境變數 | Axios Instance、環境變數、本地 JSON | 已完成（使用者回報） |
| 08 | Vitest 與基礎驗收 | Vitest、5 項計數測試、建構驗收 | 已完成（使用者回報） |

### 共用架構與會員

| 階段 | 任務 | 範圍 | 狀態 |
|---|---|---|---|
| 09 | Layout 架構 | 三個 Layout、Nested Routes、登入占位 | 已完成（使用者回報） |
| 10 | 模擬會員資料 | 會員常數、四筆 mock 帳號、5 項測試 | 已完成（使用者回報） |
| 11 | 登入與登出 | Auth Service、Auth Store、Session、8 項測試 | 已完成（使用者回報） |
| 12 | 路由權限控制 | Route Meta、beforeEach、403 | 已完成（使用者回報） |
| 13 | 會員管理與邀請 | Member Service、停權恢復、一次性邀請、8 項測試 | 已完成（使用者回報） |

### 商品與團購管理

| 階段 | 任務 | 範圍 | 狀態 |
|---|---|---|---|
| 14 | MockAPI 商品資料 | products Resource、API Base URL、getProducts/getProduct、Demo 驗證 | 已完成（使用者回報） |

### 後續整併計畫（原階段對照）

| 階段 | 任務 | 範圍 | 原階段 | 狀態 |
|---|---|---|---|---|
| 15 | 商品、規格與團購活動 | 商品 CRUD、規格、活動草稿、價格限量、開團截單、供應商訂貨 | 15–18 | 已完成（使用者回報） |
| 16 | 會員商城與訂單管理 | 商城詳情與訂購 Dialog、orders Resource、重複訂購合併、額度金額、修改取消、我的團購、後台統計與管理者異動、交易欄位鎖定 | 19–25 | 程式與自動化驗收完成；人工驗收依指示跳過 |
| 17 | 到貨、取貨與付款 | 到貨缺貨、開放取貨、待取貨摘要、合併取貨付款、逾期歷史及手機操作（不含 LINE 通知） | 26–33 | 程式與自動化驗收完成；人工驗收依指示跳過 |
| 18 | MVP 驗收 | UI/RWD、Vitest、完整流程自動化驗收（不含公開部署） | 34–36 | 43 項測試與 Production Build 通過；人工驗收依指示跳過 |


---

# 20. 已知風險與限制

## MockAPI

- 不具備可靠的會員資料存取權限。
- 前端 Router Guard 不代表 API 安全。
- 無法可靠處理同時訂購造成的超賣。
- 無法保障跨多筆資料的原子交易。
- 巢狀 JSON 更新可能產生資料覆寫衝突。
- 合併取貨時可能發生部分 API 更新成功、部分失敗。
- 不適合儲存真實交易及個人資料。

## 會員身分驗證

- 模擬登入不是真正的 Authentication。
- 一次性邀請連結可能被轉傳。
- 正式邀請需具備有效期限、撤銷及一次性原子驗證。
- LINE Login 與 Supabase 整合可行性仍待驗證。

## 資料一致性

正式環境必須由後端處理：

- 防止超賣。
- 防止重複訂購。
- 截單時間驗證。
- 會員資料存取權限。
- 管理者特殊異動權限。
- 合併取貨及付款交易。
- 防止重複結算。

## 其他

- 外部圖片 URL 可能失效。
- Bootstrap 與 Element Plus 可能發生樣式衝突。
- 會員逾期未取貨可能造成團購主損失。
- 正式營運需要資料備份及復原方案。

---

# 21. 實作選型與尚未正式確認的事項

以下包含已採用的實作選型及待確認事項；未定事項於對應階段處理。

| 項目 | 建議或目前狀態 |
|---|---|
| 專案名稱 | group-buying-system（本地已採用；品牌名稱未定） |
| Build Tool | Vite（已採用） |
| Router | Vue Router 4（已採用） |
| Router Mode | Hash Mode（已採用） |
| Vue SFC Style | script setup（已採用） |
| 套件管理工具 | npm（已採用） |
| 版本管理 | 本地 Git 已完成；GitHub 遠端未確認 |
| 日期時區 | Asia/Taipei |
| 日期儲存 | ISO 8601 |
| 貨幣 | TWD，新臺幣整數金額 |
| 商品分類 | MVP 暫不建立複雜分類 |
| UI 品牌色彩 | 尚未決定 |
| Bootstrap 版本及樣式策略 | 6.0.0-alpha.2；預編譯 CSS、全域引入，已採用 |
| Element Plus 引入方式 | Full Import、zh-tw，已採用 |
| 路徑 Alias | 尚未設定或確認；目前相對路徑 |
| 會員邀請有效期限 | 模擬階段暫不設定；正式期限尚未決定 |
| 停權會員的既有訂購 | 保留紀錄，具體規則待確認 |
| 取消後重新訂購 | 建議重新啟用原有紀錄 |
| 已付款交易更正 | 正式營運前定義 |
| 逾期商品的最終處置 | 人工處理，細則待確認 |
| 取貨與付款 Schema | 尚未定案 |
| 正式圖片上傳 | 評估 Supabase Storage |
| 正式營運平台 | 尚未決定 |
| 正式 LINE Login 整合方式 | 尚未驗證 |
| 會員規模及 API 流量 | 正式營運前評估 |
| 資料備份及保存期限 | 尚未決定 |

所有 JSON Schema、Service Methods、路由名稱、元件名稱、狀態欄位及目錄結構皆屬初步建議實作規格，而非已完成的程式碼或不可更改的設計決策。

---

# 22. 當前專案進度

- 需求分析、38 項決策與原始 PRD 完成；第 22 項 UI 已更新。
- MVP 共 18 階段：01–15 已完成（使用者回報），16–18 程式及自動化驗收完成；人工驗收依使用者指示跳過。MVP 進度 18/18（100%）。
- 已建立 Vue/Vite、Git、Bootstrap、Element Plus、Router、Pinia、Axios、Vitest、Layout、模擬會員、登入登出、前端權限、會員管理與邀請；階段 16 訂單及階段 17 履約實作已整合，本機測試與 Build 通過；人工驗收依指示跳過。
- 32 項單元測試已於本次實測全數通過（5 個測試檔）。
- MockAPI products、巢狀 JSON、Product Service 與 Demo 已由使用者確認完成；實際 API URL、遠端 GitHub Repo、Supabase Project 或部署網址未提供。單筆 Service 元件整合驗證及正式環境 URL 尚待後續。
- 原始 v1.0 的目錄、Schema、Service 規劃是目標架構；現有介面與資料格式見 DEVELOPMENT_PROGRESS.md，現有目錄見 FILE_GUIDE.md。

# 23. 下一步銜接

階段 16–17 商城、訂單、到貨、取貨及付款功能已實作；Stage 18 的 43 項 Vitest 通過且 Production Build 成功。使用者指示跳過階段 16–19 人工驗收。LINE 通知、Supabase 正式營運與公開部署均不屬 MVP 待辦。


## 階段 16 實作交接（進行中）

- MockAPI `orders` Resource 已由使用者設定；不重建、不清除 Data。遠端 GET/POST/PUT 人工驗收依使用者指示跳過。
- stage16-adjusted-code.zip 提供 orderRules.js、orderService.js、StorefrontView.vue、MyOrdersView.vue、OrderManageView.vue、productService.js 刪除關聯檢查（不新增 Vitest 測試）；INTEGRATION.md 記載路由與選單合併。
- quantity/cancelledQuantity 為累計值，取消後重訂沿用 ID；保留成交快照、原因與前後有效量。管理者 closed 可調整，awaiting_arrival 不得增加，已履約禁止修改。
- 既有開團後全面交易欄位鎖定保留；MockAPI 非原子、前端權限非正式安全。待取貨摘要及完整履約分類於階段 17，會員中心與 UI 完整驗收於階段 18。
- 階段當時本機驗收：`npm run test` 26/26 通過，`npm run build` 成功。使用者後續指示跳過遠端及人工驗收；最新完整自動化測試 43/43 通過。Build 有大型 chunk 警告。

## 階段 17 實作（進行中；不含 LINE 通知）

- `fulfillmentRules.js` 提供需求數量、足量開放、會員待取貨摘要、逾期及合併結帳的純規則；新增 6 項 Vitest。
- `fulfillmentService.js` 沿用 products 與 orders，實作管理者登記到貨、缺貨減量、開放取貨及同會員合併取貨收款；訂單記錄共同結帳 ID、付款方式、金額、操作者及時間。
- 管理端新增到貨管理與取貨付款頁；會員商城及我的團購顯示待取貨與逾期資訊；手機版後台可見導覽。
- `npm run test` 實測 32/32 通過，`npm run build` 成功（存在大型 bundle 警告）。未做 MockAPI 寫入或人工瀏覽器驗收，Stage 17 未宣告完成。

## 階段 18 驗收工作（自動化通過；人工流程依指示跳過；不含公開部署）

- 檢查會員與管理頁面 RWD，尤其會員導覽、邀請表單、商品規格編輯及到貨／取貨操作。
- 增加訂單規則、活動截止時間與端到端 Service 流程測試；執行完整 Vitest 及 Production Build。
- 完整流程涵蓋登入、商品／活動、訂購、缺貨、到貨、待取貨、合併付款與權限限制。
- 不設定、不建置、不部署 GitHub Pages 或其他公開展示環境。
- 本機 Vitest 43/43 通過，Production Build 成功。MockAPI 和瀏覽器端完整流程人工驗收依使用者指示跳過。

## Supabase 草稿（已移出 MVP 範圍）

- 新增 `supabase/migrations/20261216000000_core_schema.sql` 與 `20261216001000_secure_workflows.sql`：正規化資料表、外鍵／歷史保護、RLS、邀請 redemption、鎖定規格的訂購 RPC、到貨／開放取貨及單交易合併收款 RPC。
- 新增 `supabase/tests/database/rls_contract.test.sql` 權限契約測試草稿與 `supabase/README.md` 設定、資料搬移、備份及部署待辦。
- `@supabase/supabase-js`、前端 Auth/Services 遷移、Migration 執行、資料匯入、backup/restore 與正式部署均已移出 MVP 待辦。
- `supabase/` 目錄內草稿未經 PostgreSQL 驗證，不是正式可用後端；若未來改做正式營運，需重新規劃及驗收。
### 階段 16 確認後需求（優先於舊版規劃）
商品詳情與訂購合併為 Dialog；不建立獨立詳情路由、獨立訂購入口或購物車。移除商品搜尋、會員訂單狀態篩選、後台訂單搜尋及篩選，不新增 Vitest 案例；既有 26 項測試保留。其餘訂購規則、統計、管理者異動及權限照舊。階段 15 已完成，16 實作已提供，尚待本機驗收。




