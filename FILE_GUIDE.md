# 專案檔案用途索引（File Guide）

> 專案：`group-buying-system`｜團購訂單管理系統
> MVP 範圍：階段 01～18；16～18 程式與自動化驗收完成，人工驗收依使用者指示跳過。正式營運、Supabase 與公開部署不在範圍。
> 已依本機 Repository 更新階段 16～18 相關索引；Supabase 草稿僅供參考。

## 1. 目錄結構

```text
group-buying-system/
├── .git/                              # Git 本地版本管理
├── node_modules/                      # npm 安裝的依賴套件
├── dist/                              # Production Build 產物
├── public/
│   ├── demo/
│   │   └── axios-test.json             # Axios 測試資料
│   └── vite.svg                        # Vite 預設圖片（若仍存在）
├── src/
│   ├── assets/
│   │   └── vue.svg                     # Vue 預設圖片（若仍存在）
│   ├── components/
│   │   ├── demo/
│   │   │   ├── BootstrapDemo.vue       # 前台整合測試
│   │   │   └── ElementPlusDemo.vue     # 後台整合測試
│   │   └── HelloWorld.vue              # Vite 預設元件（若仍存在）
│   ├── constants/
│   │   └── member.js                   # 會員角色與狀態常數
│   ├── layouts/
│   │   ├── MemberLayout.vue            # 會員前台版型
│   │   ├── AdminLayout.vue             # 管理後台版型
│   │   └── AuthLayout.vue              # 登入頁面版型
│   ├── mocks/
│   │   └── members.json                # 本地模擬會員資料
│   ├── router/
│   │   └── index.js                    # 路由設定
│   ├── services/
│   │   ├── http.js                     # 共用 Axios Instance
│   │   ├── demoService.js              # Axios 測試 Service
│   │   ├── authService.js              # 模擬登入與 Session
│   │   ├── memberService.js            # 會員及邀請資料
│   │   ├── productService.js           # 商品 CRUD 與訂單關聯刪除檢查
│   │   ├── campaignService.js          # 活動管理
│   │   ├── orderRules.js               # 訂單數量、金額及額度規則
│   │   ├── orderService.js             # 訂單讀寫及權限檢查
│   │   ├── fulfillmentRules.js         # 到貨、待取貨與結帳規則
│   │   └── fulfillmentService.js       # 到貨、缺貨、取貨及付款操作
│   ├── stores/
│   │   ├── counterStore.js             # Pinia 測試 Store
│   │   └── authStore.js                # 全域登入狀態
│   ├── views/
│   │   ├── admin/
│   │   │   ├── MemberManageView.vue    # 會員管理與邀請
│   │   │   ├── ProductListView.vue     # 商品與規格管理
│   │   │   ├── CampaignManageView.vue  # 團購活動管理
│   │   │   ├── OrderManageView.vue     # 訂單統計與管理者調整
│   │   │   ├── ArrivalManageView.vue   # 到貨登記與缺貨調整
│   │   │   └── PickupManageView.vue    # 會員合併取貨與收款
│   │   ├── member/
│   │   │   ├── StorefrontView.vue      # 團購商城與訂購 Dialog
│   │   │   └── MyOrdersView.vue        # 個人訂單與修改取消
│   │   ├── auth/
│   │   │   ├── LoginView.vue           # 模擬登入
│   │   │   └── InvitationView.vue      # 接受邀請
│   │   └── error/
│   │       ├── ForbiddenView.vue       # 403 頁面
│   │       └── NotFoundView.vue        # 404 頁面
│   ├── App.vue                         # 根元件
│   ├── main.js                         # 應用程式進入點
│   └── style.css                       # 自訂全域樣式
├── tests/
│   └── unit/
│       ├── counterStore.test.js        # 計數器單元測試
│       ├── members.test.js             # 模擬會員資料驗證
│       ├── authStore.test.js           # 登入與 Session 測試
│       ├── memberService.test.js       # 會員與邀請測試
│       ├── fulfillmentRules.test.js    # 到貨、逾期及結帳規則測試
│       ├── orderRules.test.js          # 訂單數量、金額與限量規則測試
│       ├── campaignRules.test.js       # 團購截止時間規則測試
│       └── commerceWorkflow.test.js    # 訂購至取貨付款流程測試
├── .env.development                    # 本機開發環境變數
├── .env.example                        # 環境變數範本
├── .gitignore                          # Git 忽略規則
├── index.html                          # HTML 進入點
├── package.json                        # 專案資訊、指令與依賴
├── package-lock.json                   # npm 依賴版本鎖定
├── vite.config.js                      # Vite 建構設定
├── README.md                           # 專案介紹文件（若仍存在）
├── FILE_GUIDE.md                       # 本檔案用途索引
├── PROJECT_CONTEXT.md                  # 交接文件（建議放置，未確認本機存在）
└── DEVELOPMENT_PROGRESS.md             # 進度文件（建議放置，未確認本機存在）
```

## 2. 專案根目錄

| 檔案／目錄 | 用途 |
| --- | --- |
| `.git/` | 儲存 Git Commit、分支及版本管理資訊；不手動修改。 |
| `node_modules/` | npm 安裝的套件，包含 Vue、Bootstrap、Element Plus、Vue Router、Pinia、Axios、Vitest 等；不手動修改或提交 Git。 |
| `dist/` | `npm run build` 產生的部署用靜態檔案；不直接修改或提交 Git。 |
| `.env.development` | 開發環境設定，`VITE_API_BASE_URL` 已設定 MockAPI 開發環境網址（實際值未提供）；不提交 Git。 |
| `.env.example` | 列出專案需要的環境變數，供建立本機設定時參考；應提交 Git。 |
| `.gitignore` | 定義 Git 不追蹤的檔案，例如依賴、建構產物及本機環境變數。 |
| `index.html` | 網站 HTML 進入點，包含頁面語言、標題、viewport、Vue 掛載節點及入口 script。 |
| `package.json` | 管理專案資訊、npm scripts、dependencies 與 devDependencies。 |
| `package-lock.json` | 鎖定實際安裝的 npm 依賴版本；應提交 Git。 |
| `vite.config.js` | Vite 建構工具設定，例如 Vue 插件及建構相關選項。 |
| `README.md` | 專案介紹、啟動方式等說明；目前可能仍為 Vite 預設內容。 |
| `FILE_GUIDE.md` | 記錄每個檔案的用途及目前架構，方便快速查找。 |

注意：`VITE_` 環境變數可能暴露於前端建構產物，不可存放機密金鑰。

## 3. 前端入口與靜態資源

| 檔案／目錄 | 用途 |
| --- | --- |
| `src/main.js` | 建立 Vue App，註冊 Pinia、Vue Router、Element Plus（繁體中文語系），引入 Bootstrap 6、Element Plus 與自訂全域 CSS，掛載至 `#app`；Pinia 註冊後先恢復 Auth Store Session，再註冊 Router。 |
| `src/App.vue` | 根元件，目前只保留 `RouterView`，由路由決定顯示哪個 Layout 或頁面。 |
| `src/style.css` | 專案自訂全域 CSS；已移除 Vite 預設樣式，供必要的共用樣式與相容性修正使用。 |
| `src/assets/` | 需要由 Vite 處理的圖片等靜態資源。 |
| `public/` | 可透過網站 URL 直接存取的靜態檔案，建構時複製至輸出目錄。 |
| `public/demo/axios-test.json` | 提供三筆測試商品，供 Axios GET Request 驗證使用，非正式商品資料。 |

## 4. 路由、Layout 與頁面

| 檔案 | 用途 |
| --- | --- |
| `src/router/index.js` | 集中定義 Vue Router 4 路由、Hash Mode、Named Routes、Nested Routes 與 Catch-all 404 路由；Route Meta、beforeEach 權限及 Session 重新驗證。 |
| `src/layouts/MemberLayout.vue` | 會員前台共用 Header、Footer 及子路由內容區；使用 Bootstrap 6.0.0-alpha.2；登入者名稱、登入登出、管理者連結。 |
| `src/layouts/AdminLayout.vue` | 管理後台共用 Sidebar、Header、主內容區；使用 Element Plus，手機尺寸暫時隱藏 Sidebar；管理首頁與會員管理選單、登入者名稱及登出。 |
| `src/layouts/AuthLayout.vue` | 登入類頁面的共用置中版型。 |
| `src/views/auth/LoginView.vue` | 模擬帳號下拉選單、登入驗證、錯誤訊息、依角色導向。 |
| `src/views/auth/InvitationView.vue` | 驗證一次性邀請 token、輸入會員名稱、接受邀請後返回登入。 |
| `src/views/admin/MemberManageView.vue` | 搜尋會員、停權／恢復、產生及複製邀請連結。 |
| `src/views/error/ForbiddenView.vue` | 403 權限不足，依角色返回適當頁面。 |
| `src/views/error/NotFoundView.vue` | 路由未匹配時顯示的 404 頁面，提供返回首頁功能。 |

### 目前路由對照

| Hash URL | 路由名稱 | Layout | 顯示元件 | 權限 |
| --- | --- | --- | --- | --- |
| `/#/` | `home` | MemberLayout | BootstrapDemo | Member/Admin |
| `/#/admin` | `admin` | AdminLayout | ElementPlusDemo | Admin |
| `/#/admin/products` | `admin-products` | AdminLayout | ProductListView | Admin |
| `/#/admin/campaigns` | `admin-campaigns` | AdminLayout | CampaignManageView | Admin |
| `/#/admin/members` | `admin-members` | AdminLayout | MemberManageView | Admin |
| `/#/login` | `login` | AuthLayout | LoginView | Guest |
| `/#/invite?token=...` | `invite` | AuthLayout | InvitationView | Guest |
| `/#/403` | `forbidden` | 無 | ForbiddenView | 所有人 |
| 其他未匹配路徑 | `not-found` | 無 | NotFoundView | 所有人 |

未登入進受保護頁面→login；非 Admin 進後台→403；已登入進 guestOnly→角色首頁。僅模擬前端權限。

## 5. 共用元件與測試畫面

| 檔案 | 用途 |
| --- | --- |
| `src/components/demo/BootstrapDemo.vue` | 驗證 Bootstrap 6 元件、RWD、Pinia 共用計數器及前後台路由切換。 |
| `src/components/demo/ElementPlusDemo.vue` | 驗證 Element Plus 表單、輸入框、表格、Dialog、Message，以及 Pinia 共用計數器、Axios 請求與 Loading/Error 狀態；包含 MockAPI 商品讀取、巢狀陣列驗證與 Loading/Error 測試。 |
| `src/components/HelloWorld.vue`（若存在） | Vite 預設範例元件，目前架構已不使用。 |
| `src/assets/vue.svg`（若存在） | Vue 預設 Logo，目前測試畫面已不使用。 |
| `public/vite.svg`（若存在） | Vite 預設 Logo，可能仍被 `index.html` 的 favicon 引用。 |

## 6. 狀態管理、API 與模擬會員

| 檔案 | 用途 |
| --- | --- |
| `src/stores/counterStore.js` | Pinia Setup Store 測試，管理 `count`、`doubleCount` 與 `increment()`、`decrement()`、`reset()`，驗證跨頁面共用狀態。 |
| `src/services/http.js` | 共用 Axios Instance，集中設定 `VITE_API_BASE_URL`、10 秒 Timeout 與 Accept Header。 |
| `src/services/demoService.js` | 透過 `http.js` 取得本地測試 JSON，驗證 `products` 為陣列並回傳商品資料。 |
| `src/constants/member.js` | 集中定義 `MEMBER_ROLE`（admin、member）與 `MEMBER_STATUS`（active、suspended）。 |
| `src/mocks/members.json` | 本地模擬會員資料，包含一位管理者、兩位正常會員及一位停權測試會員；不含真實個資。 |
| `src/stores/authStore.js` | 全域 currentUser、isLoggedIn、isAdmin、isMember；login/logout/restoreSession。 |
| `src/services/authService.js` | 透過 Member Service 驗證會員、管理 localStorage Session。 |
| `src/services/memberService.js` | 會員查詢、停權恢復、一次性邀請產生／接受及本地資料保存。 |
| `src/services/productService.js` | 商品讀取、建立、更新、刪除及關聯限制。 |

本地資料 Key：`group-buying:session`（會員 ID）；`group-buying:members-data`（members、invitations JSON）。修改初始 JSON 不會覆蓋已保存資料。

## 7. 單元測試

| 檔案 | 用途 |
| --- | --- |
| `tests/unit/counterStore.test.js` | 5 項 Vitest 測試：初始值、增加、減少、雙倍數值及重設。 |
| `tests/unit/members.test.js` | 5 項 Vitest 測試：ID 唯一性、必要欄位、角色有效性、狀態有效性、單一管理者限制。 |
| `tests/unit/authStore.test.js` | 8 項：登入、角色、停權、無效帳號、Session 恢復與清除、登出等。 |
| `tests/unit/memberService.test.js` | 8 項：初始會員、停權恢復、管理者限制、邀請建立及一次性驗證。 |

截至 Stage 18 本機實測 43 項通過（8 個測試檔）。

## 8. 快速查找：需要修改什麼？

| 需求 | 優先查看 |
| --- | --- |
| 調整網站標題、HTML 語言 | `index.html` |
| 註冊 Vue 插件或引入全域 CSS | `src/main.js` |
| 調整專案全域樣式 | `src/style.css` |
| 新增或修改頁面路由 | `src/router/index.js` |
| 調整會員前台 Header / Footer | `src/layouts/MemberLayout.vue` |
| 調整後台 Sidebar / Header | `src/layouts/AdminLayout.vue` |
| 調整登入頁面版型 | `src/layouts/AuthLayout.vue` |
| 調整登入介面 | `src/views/auth/LoginView.vue` |
| 調整 404 頁面 | `src/views/error/NotFoundView.vue` |
| 調整共用 HTTP 請求設定 | `src/services/http.js` |
| 設定開發環境 API 網址 | `.env.development` |
| 修改初始模擬會員資料 | `src/mocks/members.json`（既有 localStorage 優先） |
| 調整會員管理、邀請 | `memberService.js`、`MemberManageView.vue`、`InvitationView.vue` |
| 調整登入驗證／Session | `authService.js`、`authStore.js`、`LoginView.vue` |
| 調整角色存取權限 | `src/router/index.js`、`ForbiddenView.vue` |
| 讀取 MockAPI 商品 | `src/services/productService.js` |
| 修改角色或狀態定義 | `src/constants/member.js` |
| 驗證會員資料規格 | `tests/unit/members.test.js` |
| 修改 npm 指令或檢查套件版本 | `package.json` |

## 9. 暫時性檔案辨識

以下檔案僅供初始化及技術整合驗證，不是正式團購業務功能：

- `src/components/demo/BootstrapDemo.vue`
- `src/components/demo/ElementPlusDemo.vue`
- `src/stores/counterStore.js`
- `src/services/demoService.js`
- `public/demo/axios-test.json`
- `tests/unit/counterStore.test.js`

這些檔案目前仍有路由、元件或測試相依關係，不要直接刪除。`LoginView.vue` 已為模擬登入頁面；模擬會員資料、Auth/Member Service 及其測試屬目前 MVP 架構，並非可直接刪除的 Demo。

## 10. 交接文件與階段 15 已完成：異動

| 文件／檔案 | 用途及狀態 |
|---|---|
| `PROJECT_CONTEXT.md` | v2.2 需求及 18 階段 MVP 計畫。 |
| `DEVELOPMENT_PROGRESS.md` | 完成紀錄、程式介面、驗收。 |
| `NEW_CHAT_PROMPT.md` | 新對話銜接指令（本次未提供）。 |
| `src/services/productService.js` | 階段 15 已完成：擴充商品 CRUD。 |
| `src/views/admin/ProductListView.vue` | 階段 15 已完成：新增商品列表、商品與規格編輯 Dialog。 |
| `src/services/campaignService.js` | 階段 15 已完成：新增團購活動讀取、草稿儲存與狀態轉換。 |
| `src/views/admin/CampaignManageView.vue` | 階段 15 已完成：新增團購活動列表、價格限量與草稿編輯 Dialog。 |
| `src/router/index.js` | 階段 15 已完成：新增 admin-products、admin-campaigns 路由。 |
| `src/layouts/AdminLayout.vue` | 階段 15 已完成：新增商品管理、團購活動管理選單。 |

階段 15 已由使用者確認驗收。階段 16–18 程式與自動化驗收完成；使用者指示跳過人工驗收。階段 17 不包含 LINE 通知。

### 階段 16 實作（本機測試與 Build 通過；人工驗收依指示跳過）

| 檔案 | 用途 |
|---|---|
| `src/services/orderRules.js` | 有效量、金額、額度計算 |
| `src/services/orderService.js` | 訂單 CRUD（不實體刪除）、會員及管理者異動 |
| `src/services/productService.js` | 補強訂單關聯刪除檢查 |
| `src/views/member/StorefrontView.vue` | 商城首頁與商品詳情／訂購 Dialog |
| `src/views/member/MyOrdersView.vue` | 個人訂單與修改取消 |
| `src/views/admin/OrderManageView.vue` | 訂單統計及管理者調整 |
| `src/router/index.js` | 商城首頁、我的團購及後台訂單路由；保留既有守衛與 Hash history，不新增詳情路由。 |
| `src/layouts/MemberLayout.vue`、`AdminLayout.vue` | 新增「我的團購」與「訂單管理」導覽。 |

### 階段 17 實作（本機測試與 Build 通過；人工驗收依指示跳過）

| 檔案 | 用途 |
|---|---|
| `src/services/fulfillmentRules.js` | 有效需求、到貨足量、待取貨、逾期與合併結帳規則。 |
| `src/services/fulfillmentService.js` | 管理者到貨登記、缺貨減量、開放取貨、同會員取貨及付款記錄。 |
| `src/views/admin/ArrivalManageView.vue` | 規格到貨登記、到貨紀錄、缺貨取消及開放取貨。 |
| `src/views/admin/PickupManageView.vue` | 依會員選擇完整訂單合併取貨、計算應收並確認付款。 |
| `src/views/member/StorefrontView.vue`、`MyOrdersView.vue` | 顯示待取貨摘要、取貨期限、逾期及結帳歷史。 |
| `src/router/index.js`、`src/layouts/AdminLayout.vue` | 新增到貨管理、取貨付款路由與手機可用導覽。 |
| `tests/unit/fulfillmentRules.test.js` | 6 項到貨足量、會員摘要、逾期及合併結帳規則測試。 |

Stage 17 未新增 MockAPI Resource；人工瀏覽器及遠端保存驗收尚未執行，因此尚未標示完成。

### 階段 18 驗收（自動化通過；人工驗收依指示跳過；不含公開部署）

| 檔案 | 用途 |
|---|---|
| `tests/unit/orderRules.test.js` | 6 項有效數量、交易金額、規格匹配、額度與數量驗證。 |
| `tests/unit/campaignRules.test.js` | 3 項開團期限狀態推導測試。 |
| `tests/unit/commerceWorkflow.test.js` | 訂購、合併、缺貨、到貨、取貨付款及角色權限的 Service 整合測試。 |
| `src/layouts/MemberLayout.vue` | 窄螢幕會員導覽換行。 |
| `src/views/admin/MemberManageView.vue` | 會員邀請欄位於窄螢幕換行。 |
| `src/views/admin/ProductListView.vue` | 商品規格編輯列於窄螢幕換行。 |

`npm run test`（43/43）與 `npm run build` 已執行；MockAPI 和瀏覽器人工驗收依使用者指示跳過。

### Supabase 草稿（已移出 MVP 範圍）

| 檔案 | 用途 |
|---|---|
| `supabase/migrations/20261216000000_core_schema.sql` | PostgreSQL 資料表、外鍵、RLS 及欄位保護草稿。 |
| `supabase/migrations/20261216001000_secure_workflows.sql` | 邀請、訂購、到貨與取貨付款交易 RPC 草稿。 |
| `supabase/tests/database/rls_contract.test.sql` | RLS 權限契約 pgTAP 測試草稿，尚未執行。 |
| `supabase/README.md` | Supabase/LINE Login 設定、資料搬移、備份及部署待辦。 |

Supabase SDK、資料庫遷移、資料匯入、備份復原及正式部署已移出 MVP 待辦。`supabase/` 內容是未驗證草稿，不是正式可用後端。


## 11. 常用指令

| 指令 | 用途 |
| --- | --- |
| `npm install` | 安裝專案依賴 |
| `npm run dev` | 啟動開發伺服器 |
| `npm run test` | 執行一次 Vitest 測試 |
| `npm run test:watch` | 持續監看並執行測試 |
| `npm run build` | 產生 Production Build |
| `npm run preview` | 預覽建構結果 |
| `git status` | 檢查 Git 工作目錄狀態 |

---

維護方式：每完成一個開發階段，將新增、移動、改名或移除的檔案同步更新至本文件，並調整適用階段與完成進度。
