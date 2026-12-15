## 目錄結構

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
│   │   └── index.js                    # 路由設定、Nested Routes、登入及角色權限驗證
│   ├── services/
│   │   ├── authService.js              # 模擬身分驗證及 localStorage 登入紀錄管理
│   │   ├── http.js                     # 共用 Axios Instance
│   │   └── demoService.js              # Axios 測試 Service
│   ├── stores/
│   │   └── authStore.js                # 全域登入狀態、會員角色及登入登出操作
│   │   └── counterStore.js             # Pinia 測試 Store
│   ├── views/
│   │   ├── auth/
│   │   │   └── LoginView.vue           # 登入占位頁面
│   │   └── error/
│   │       └── ForbiddenView.vue       # 403 權限不足頁面，依登入身分提供返回連結
│   │       └── NotFoundView.vue        # 404 頁面
│   ├── App.vue                         # 根元件
│   ├── main.js                         # 應用程式進入點
│   └── style.css                       # 自訂全域樣式
├── tests/
│   └── unit/
│       ├── counterStore.test.js        # 計數器單元測試
│       └── members.test.js             # 模擬會員資料驗證
│       └── authStore.test.js           # 登入驗證、角色判斷、登入恢復及登出測試
├── .env.development                    # 本機開發環境變數
├── .env.example                        # 環境變數範本
├── .gitignore                          # Git 忽略規則
├── index.html                          # HTML 進入點
├── package.json                        # 專案資訊、指令與依賴
├── package-lock.json                   # npm 依賴版本鎖定
├── vite.config.js                      # Vite 建構設定
├── README.md                           # 專案介紹文件（若仍存在）
└── FILE_GUIDE.md                       # 本檔案用途索引
```