# 開發進度與現有程式碼契約

> 基準：2026-12-16。MVP 共 18 階段；01–15 已由使用者回報完成，16–18 程式與自動化驗收完成。使用者指示跳過 16–19 人工驗收，正式營運與 Supabase 已移出 MVP 範圍。依此範圍計為 18/18（100%）。

## 1. 階段紀錄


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


## 2. 已完成基礎設定（01–08）

- `group-buying-system`：npm create vite@latest ... -- --template vue；JavaScript、Vue 3 Composition API、script setup。實際 Vite/Node/其他套件版本未取得，請以 package.json、package-lock.json 及本機為準。
- Git：本地 Repository、main、Conventional Commits；遠端未確認。忽略 node_modules、dist、dist-ssr、.env、.env.*、*.local、logs、*.log、OS 檔案；`!.env.example` 例外；package-lock.json 納入 Git。
- Bootstrap：6.0.0-alpha.2（指定版本），建議精確鎖定，CSS only，`bootstrap/dist/css/bootstrap.min.css`。已驗收的示例使用 `row g-3`、`col-12 md:col-6`、`btn-solid theme-primary`、`btn-text theme-primary`、`card card-body`。不混用 Bootstrap 5。先前無法直接讀取官方 llms.txt；不把先前未重新驗證的發布日期、瀏覽器版本、其餘語法當作確定事實。
- Element Plus：完整引入 `element-plus`、`element-plus/dist/index.css`、`element-plus/es/locale/lang/zh-tw`；全域 locale: zhTw。CSS 依序 Bootstrap、Element Plus、style.css；scoped 自訂樣式不代表隔離第三方 CSS。未引入自動元件插件。
- `src/main.js`：`createApp(App)`、`createPinia()`；先 `app.use(pinia)`，呼叫 `useAuthStore().restoreSession()`，再 `app.use(router)`，`app.use(ElementPlus, { locale: zhTw })`，最後 `app.mount('#app')`。保留上述 CSS import。
- `src/App.vue`：僅 `<RouterView />`；`src/style.css` 已清除 Vite 預設 CSS；index.html 建議 zh-Hant、團購訂單管理系統標題、保留 viewport。
- Router：Vue Router 4、`createWebHashHistory(import.meta.env.BASE_URL)`，集中設定、具名路由、Nested Routes；目前 Static Import。
- Pinia：Setup Store；直接 `store.field` 存取，沒有 persistence plugin。階段 06 安裝指令為 `npm install pinia @vue/devtools-api`，不據此推定實際版本。
- Axios：`src/services/http.js` default export `http`，`axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || undefined, timeout: 10000, headers: { Accept: 'application/json' } })`。無 Interceptors、Retry。Service 取出 response.data，不讓 Component 直接呼叫 Axios。
- `.env.example`、`.env.development` 皆以 `VITE_API_BASE_URL=` 建立；後者已於階段 14 設定實際網址。未建立正式環境設定。VITE_ 不是機密保護。
- `src/services/demoService.js`：`async getDemoProducts()`，`http.get(`${import.meta.env.BASE_URL}demo/axios-test.json`, { baseURL: window.location.origin })`；驗證 response.data?.products 為 Array，否則 throw Error('測試資料格式不正確')，回傳 products。`public/demo/axios-test.json`：message='Axios request successful'，products 為 P001/測試商品 A/150、P002/B/200、P003/C/250（欄位 id/name/price，完整名稱均有「測試商品」前綴）。
- `counterStore.js`：`useCounterStore = defineStore('counter', setup)`，count=ref(0)、doubleCount=computed(count*2)、increment()、decrement()、reset()。跨路由保留，重新整理歸零。
- `BootstrapDemo.vue` 使用上述 store、Bootstrap 6 卡片與 RWD、前往 admin；`ElementPlusDemo.vue` 保留表單輸入、ElMessage、表格、Dialog、計數器、Axios 測試卡片。API 測試狀態 `apiProducts`、`isLoading`、`errorMessage`，`fetchDemoProducts()` 防重複、try/catch/finally。Demo 尚有路由相依，不直接刪除。
- Vitest：devDependency、預設 Node 環境，沿用 vite.config.js；`test: vitest run`、`test:watch: vitest`。無 jsdom/Vue Test Utils/E2E。其他 scripts 為 dev/build/preview。

## 3. 現有路由及 Layout（09–13）

| path（Hash 前綴 #） | name | component | Layout | Meta / 權限 |
|---|---|---|---|---|
| / | home | BootstrapDemo | MemberLayout | requiresAuth；Member/Admin |
| /admin | admin | ElementPlusDemo | AdminLayout | requiresAuth、requiresAdmin |
| /admin/members | admin-members | MemberManageView | AdminLayout | 繼承父層 Meta；Admin |
| /login | login | LoginView | AuthLayout | guestOnly |
| /invite?token=... | invite | InvitationView | AuthLayout | guestOnly |
| /403 | forbidden | ForbiddenView | 無 | 所有人 |
| /:pathMatch(.*)* | not-found | NotFoundView | 無 | 所有人 |

路由父層 `/`、`/admin`、`/login`、`/invite` 各含空 path 子路由；members 是 admin 的相對子路由。Catch-all 最後。`router.beforeEach(to => ...)` 先取得 `useAuthStore()` 並 `restoreSession()`，依序判斷 requiresAuth 未登入→login；requiresAdmin 非管理者→forbidden；guestOnly 已登入→admin 或 home；其餘 return true。前端 Guard 不是 API 安全機制。

- MemberLayout：Header、Footer、RouterView；顯示登入者名稱，Admin 才有管理後台連結；登入/登出；登出呼叫 store.logout() 再 router.replace({name:'login'})。
- AdminLayout：Element Plus Container/Aside/Header/Main、Sidebar 200px、el-menu router、`:default-active="$route.path"`，選單 index `/admin` 與 `/admin/members`；手機 <768px 隱藏 Sidebar，Header 可換行。可回會員前台、顯示登入者與登出。
- AuthLayout：置中內容、max-width 420px、RouterView。
- LoginView：從 getMembers() 取得選單，selectedMemberId、errorMessage、handleLogin()；空值拒絕、store.login(id)，router.replace 到 admin 或 home，顯示錯誤。
- ForbiddenView：computed returnRoute，Admin→admin、Member→home、Guest→login。NotFoundView：404、返回 home（Guest 將被 Guard 導向 login）。

## 4. 現有會員資料及方法契約（10–13）

`src/constants/member.js`：`MEMBER_ROLE = { ADMIN: 'admin', MEMBER: 'member' }`、`MEMBER_STATUS = { ACTIVE: 'active', SUSPENDED: 'suspended' }`。Guest 非持久化角色。

`src/mocks/members.json` 初始資料（非真實個資）：

```json
[
  {"id":"admin-001","name":"團購管理者","role":"admin","status":"active"},
  {"id":"member-001","name":"測試會員 A","role":"member","status":"active"},
  {"id":"member-002","name":"測試會員 B","role":"member","status":"active"},
  {"id":"member-003","name":"測試會員 C（停權）","role":"member","status":"suspended"}
]
```

### localStorage 契約

| Key | 格式 | 管理者 |
|---|---|---|
| group-buying:session | 原始會員 ID 字串，未登入時移除 | authService |
| group-buying:members-data | JSON 字串：`{members: Member[], invitations: Invitation[]}` | memberService |

Member = `{id, name, role, status}`；Invitation = `{token, createdAt, usedAt, memberId}`。token、新會員 id 用 crypto.randomUUID()，日期 ISO 字串；未使用邀請 usedAt/memberId 為 null。getData() 若無 storage 則複製初始 JSON 並設 invitations=[]；saveData(data) 以 JSON.stringify 寫入；初始資料在第一次寫入前不必保存。修改 mock JSON 不會覆蓋既有 storage。無跨裝置同步、無可靠併發防護、無 JSON 損壞復原；不擅自清除本機資料。

### `src/services/memberService.js`（同步 named exports）

| 方法 | 回傳／行為 |
|---|---|
| getMembers() | Member[]，本地資料來源 |
| getMember(memberId) | Member 或 undefined |
| getInvitations() | Invitation[] |
| getInvitation(token) | Invitation 或 undefined |
| updateMemberStatus(memberId, status) | 更新並回傳 Member；找不到會員、管理者、非法狀態均 throw Error |
| createInvitation() | 新增 Invitation 並保存、回傳 Invitation |
| acceptInvitation(token, name) | 驗證 token 存在、未使用、名稱 trim 後非空；建立 active/member、標記邀請 usedAt/memberId、一次 saveData、回傳 Member |

邀請錯誤訊息：無效的邀請連結、此邀請連結已使用、請輸入會員名稱。會員狀態錯誤：找不到會員、不得變更管理者狀態、無效的會員狀態。模擬邀請無期限；正式期限、撤銷、原子驗證仍未定。

### `src/services/authService.js`（同步 named exports）

階段 13 已改用 memberService.getMember，不再直接讀 members.json。

- `login(memberId)`：查詢會員，不存在 throw Error('找不到會員')；非 active throw Error('此帳號已停權')；保存 session ID；回傳 `{ ...member }`。
- `logout()`：移除 session key。
- `getSession()`：無 ID 回 null；依 getMember 查詢，不存在或非 active 則 logout 並回 null；有效則回 `{ ...member }`。

### `src/stores/authStore.js`

`useAuthStore = defineStore('auth', () => ...)`：currentUser=ref(null)；isLoggedIn=computed(currentUser !== null)；isAdmin/isMember 根據 MEMBER_ROLE；`login(memberId)` 以 service 回傳值設定 currentUser；`logout()` 清除 Session 與 currentUser；`restoreSession()` 以 getSession() 更新 currentUser。回傳上述所有 State、Getters、Actions。同步方法，沒有額外 token 或後端 Authentication。

### 會員管理與邀請 UI

- `MemberManageView.vue`：members=ref(getMembers())、keyword、invitationUrl；filteredMembers 依名稱 trim/lowercase 查詢。toggleStatus(member) 呼叫 updateMemberStatus，刷新列表，ElMessage；Admin 不顯示操作。generateInvitation() 呼叫 createInvitation，router.resolve({name:'invite',query:{token}})，new URL(route.href, window.location.href).href；copyInvitation() navigator.clipboard.writeText，失敗提示手動複製。
- `InvitationView.vue`：route.query.token 必須為 string；computed invitation=getInvitation(token)；name、errorMessage、handleAccept() 呼叫 acceptInvitation 後 replace login，錯誤顯示。邀請只能同一瀏覽器/來源模擬，建立者先登出再開啟連結，不使用無痕或其他裝置。getInvitation computed 非 storage 響應式、跨分頁即時同步未保證。
- 停權於登入、重新整理及路由導覽重新驗證，未實作既有訂購處理或跨分頁即時撤權；保留交易規則待確認。

## 5. 測試與版本紀錄

| 測試檔案（tests/unit） | 數量 | 測試範圍 |
|---|---:|---|
| counterStore.test.js | 5 | 初始、增加、減少、雙倍、重設；每測試 createPinia/setActivePinia |
| members.test.js | 5 | ID 唯一、必要欄位、角色、狀態、單一 Admin |
| authStore.test.js | 8 | 初始、Member/Admin 登入、停權、不存在、恢復、無效 session 清除、登出 |
| memberService.test.js | 8 | 初始四筆、停權恢復、禁止停權 Admin、停權拒登入、新會員邀請與登入、拒重複、無效 token、空白名稱 |
| fulfillmentRules.test.js | 6 | 到貨需求與足量、待取貨、逾期及同會員合併結帳驗證 |
| orderRules.test.js | 6 | 有效數量、交易金額、規格匹配、額度與數量驗證 |
| campaignRules.test.js | 3 | 活動開團截止時間的狀態推導 |
| commerceWorkflow.test.js | 2 | 訂購至到貨、取貨付款的 Service 流程與管理者權限 |
| 合計 | 43 | Stage 18 本機實測 43/43 通過 |

Auth/Member Service 測試以 Map 模擬 localStorage，vi.stubGlobal、afterEach vi.unstubAllGlobals。每階段驗收 `npm run test`、`npm run build`，人工測試對應功能、Git status clean。已建議的 Commit 命名為 Conventional Commits（實際 hash/message 未查驗）。

## 6. 階段 14 MockAPI 商品資料（已完成，使用者回報）

### 14.1 Resource 建立紀錄

使用者提供的 MockAPI 截圖顯示 Resource name、Schema、Object template（Requires subscription）、Endpoints（Requires subscription）、Create。使用者已驗收免費方案基本 Schema 與 Data 巢狀 JSON 保存。

- Project Name `group-buying-system`，API Prefix `/api/v1` 為建議值；Resource name `products`。實際專案 URL 尚未提供。
- Schema：id/Object ID、createdAt/Faker.js/date.recent、name/Faker.js/commerce.productName、description/Faker.js/commerce.productDescription、imageUrl/Faker.js/image.url、isActive/Faker.js/datatype.boolean、updatedAt/Faker.js/date.recent。若函式選項不存在可用同類產生器，稍後手動覆蓋。avatar 改 imageUrl。variants/campaigns 暫不加入 Schema。
- Object template 留空；Endpoints 保持五個預設 REST 方法及 `$mockData`，不購買訂閱。Create 後選 Data 貼入下列資料；若無法存入陣列，請取得 Data 畫面或回應，先釐清限制，不自行改模型。

```json
[
  {
    "id": "1",
    "name": "手工水餃",
    "description": "每包30顆，冷凍保存",
    "imageUrl": "",
    "isActive": true,
    "createdAt": "2026-12-15T00:00:00.000Z",
    "updatedAt": "2026-12-15T00:00:00.000Z",
    "variants": [
      {"id":"variant-001","name":"高麗菜","isActive":true},
      {"id":"variant-002","name":"韭菜","isActive":true}
    ],
    "campaigns": []
  },
  {
    "id": "2",
    "name": "手工饅頭",
    "description": "每包6顆",
    "imageUrl": "",
    "isActive": true,
    "createdAt": "2026-12-15T00:00:00.000Z",
    "updatedAt": "2026-12-15T00:00:00.000Z",
    "variants": [],
    "campaigns": []
  }
]
```

先驗證 GET /products、GET /products/1，兩個巢狀欄位均為真正 Array（非字串）。MockAPI 官方參考：https://github.com/mockapi-io/docs/wiki/Quick-start-guide 。上述操作已由使用者驗收；其他版本行為未獨立查驗。不可使用真實會員及交易資料。

### 14.2 已完成實作契約

`.env.development` 設 `VITE_API_BASE_URL=https://實際專案ID.mockapi.io/api/v1`，以實際 URL 為準，移除 `/:endpoint` 或 `/products`，重新啟動 Vite。`.env.example` 保持空值，http.js 不變。

新增 `src/services/productService.js`（使用者回報完成，未獨立查驗原始碼）：

```js
import http from './http'

export async function getProducts() {
  const { data } = await http.get('/products')
  return data
}

export async function getProduct(productId) {
  const { data } = await http.get(`/products/${productId}`)
  return data
}
```

修改 `src/components/demo/ElementPlusDemo.vue`，保留原功能，新增 import `{ getProducts }` from '../../services/productService'；`mockApiProducts = ref([])`、`isProductLoading = ref(false)`、`productError = ref('')`；`fetchProducts()` 防重複、清錯誤、try `mockApiProducts.value = await getProducts()`、catch 設「無法取得商品資料」及 console.error、finally 清 Loading。新增 el-card「MockAPI 商品資料測試」、按鈕 Loading、el-alert、el-table，欄位 id/name、row.variants.length、row.campaigns.length、isActive 標籤。先驗證 JSON 陣列，避免 .length 讀取 undefined。現階段不建立商品 CRUD。

### 14.3 驗收清單（使用者回報階段完成）

- [x] MockAPI 專案、products Resource 建立
- [x] 兩筆巢狀 JSON 保存，GET /products 與 /products/:id 正常，variants/campaigns 為 Array
- [x] API Base URL 設定、Product Service 建立
- [x] Demo 讀取及錯誤處理正常
- [x] 26 項既有測試通過、Production Build 成功
- [x] FILE_GUIDE.md 更新（確認本機實際新增檔案後調整待辦標記）
- [x] Git Commit `feat: integrate MockAPI product resource`，工作目錄乾淨

## 7. 已知限制與交接注意

- 此文件為對話中已提出的介面與使用者回報之整理，不包含本機實際原始碼副本；未確認套件完整版本、實際 API URL、Git 歷史與部署。
- 前端權限、localStorage 邀請與 MockAPI 皆非正式安全機制。資料庫正規化、RLS、併發、原子交易與 LINE Login 仍未實作。
- Bootstrap 6 Alpha 版本不擅自升降級；後續若需精確新版語法須查官方版本文件。
- 原始需求與待決策事項以 PROJECT_CONTEXT.md 為準；不要因實作建議而擅改業務規則。
- 階段 15 已由使用者回報全部驗收通過。單筆商品 Service 整合驗證已納入本階段；正式環境及公開展示部署不在 Stage 18 範圍。

階段 15 實作：ProductListView.vue、CampaignManageView.vue 共用各自 Dialog，productService.js、campaignService.js，Router 與 AdminLayout 新增 products/campaigns 路由及選單。活動先限定草稿編輯、正式開團、提前或到期截單、確認訂貨、取消草稿；開團後暫時鎖定欄位，階段 16 建立 orders 後依實際引用補強交易鎖定、額度、關聯刪除及取消規則。MockAPI 巢狀更新非原子交易；正式營運安全不屬展示 MVP 範圍。


## 階段 16 實作交接（進行中）

- MockAPI `orders` Resource 已由使用者設定；不重建、不清除 Data。GET /orders 及 POST/PUT 欄位保存尚未驗收。
- stage16-adjusted-code.zip 提供 orderRules.js、orderService.js、StorefrontView.vue、MyOrdersView.vue、OrderManageView.vue、productService.js 刪除關聯檢查（不新增 Vitest 測試）；INTEGRATION.md 記載路由與選單合併。
- quantity/cancelledQuantity 為累計值，取消後重訂沿用 ID；保留成交快照、原因與前後有效量。管理者 closed 可調整，awaiting_arrival 不得增加，已履約禁止修改。
- 既有開團後全面交易欄位鎖定保留；MockAPI 非原子、前端權限非正式安全。待取貨摘要及完整履約分類於階段 17，會員中心與 UI 完整驗收於階段 18。
- 階段當時本機驗收：`npm run test` 26/26 通過，`npm run build` 成功。後續使用者指示跳過遠端及人工驗收；最新完整自動化測試 43/43 通過。Build 有大型 chunk 警告。

### 階段 16 確認後需求（優先於舊版規劃）
商品詳情與訂購合併為 Dialog；不建立獨立詳情路由、獨立訂購入口或購物車。移除商品搜尋、會員訂單狀態篩選、後台訂單搜尋及篩選，不新增 Vitest 案例；既有 26 項測試保留。其餘訂購規則、統計、管理者異動及權限照舊。階段 15 已完成，16 實作已提供，尚待本機驗收。

## 階段 17 實作（進行中；LINE 通知功能依使用者指示刪除）

- 新增 `fulfillmentRules.js` 純函式：按規格計算有效需求、判斷是否可開放取貨、待取貨摘要、逾期及合併結帳驗證。
- 新增 `fulfillmentService.js`：管理者登記到貨、缺貨減量、開放取貨；管理端按會員合併取貨並記錄付款方式、時間及共同結帳 ID。沿用 products 巢狀活動與 orders Resource，不新增或重置 Resource。
- 新增 `ArrivalManageView.vue`、`PickupManageView.vue` 與管理路由；會員商城顯示待取貨摘要，個人訂單顯示逾期、付款及取貨紀錄。後台導覽在手機寬度改為可見並可換行。
- 不含 LINE 通知文字產生、複製、自動推播或 Messaging API。
- 本次 `npm run test` 實測 32/32 通過（新增 6 個純函式測試），`npm run build` 成功；Bundle 大小警告仍存在。遠端寫入與人工 UI 流程尚未驗收，Stage 17 保持進行中。

## 階段 18 驗收工作（自動化通過；人工驗收依指示跳過；不含部署）

- 檢查會員及管理頁面窄螢幕操作，修正會員導覽、會員邀請表單與商品規格編輯列的換行行為。
- 新增訂單數量／金額／限量、活動截止時間及購買到取貨付款 Service 流程的 Vitest 回歸測試。
- 執行完整 Vitest 與 Production Build：43/43 通過、建置成功（仍有大型 chunk 警告）。使用者指示跳過遠端 API 及瀏覽器人工流程。
- 不設定、不建置、不部署 GitHub Pages。

## Supabase 草稿（已移出 MVP 範圍）

- 新增 Supabase PostgreSQL 正規化 Schema、外鍵與刪除限制、RLS policies、交易 RPC 草稿及 pgTAP 權限契約測試；未連線或套用至遠端專案。
- Supabase SDK 與前端 Service/Auth 遷移不屬 MVP 範圍，不再列為待辦。
- Supabase Project/LINE Login 設定、MockAPI 資料匯入、備份復原演練與正式部署不屬 MVP 待辦。
- SQL 尚未經 Supabase CLI／PostgreSQL 執行驗證；`supabase/` 內容僅為未驗證草稿，不是正式可用後端。

