group-buying-system/
├── .git/ # Git 本地版本管理
├── node_modules/ # npm 安裝的依賴套件
├── dist/ # Production Build 產物
├── public/
│ ├── demo/
│ │ └── axios-test.json # Axios 測試資料
│ └── vite.svg # Vite 預設圖片（若仍存在）
├── src/
│ ├── assets/
│ │ └── vue.svg # Vue 預設圖片（若仍存在）
│ ├── components/
│ │ ├── demo/
│ │ │ ├── BootstrapDemo.vue # 前台整合測試
│ │ │ └── ElementPlusDemo.vue # 後台整合測試
│ │ └── HelloWorld.vue # Vite 預設元件（若仍存在）
│ ├── constants/
│ │ └── member.js # 會員角色與狀態常數
│ ├── layouts/
│ │ ├── MemberLayout.vue # 會員前台版型
│ │ ├── AdminLayout.vue # 管理後台版型
│ │ └── AuthLayout.vue # 登入頁面版型
│ ├── mocks/
│ │ └── members.json # 本地模擬會員資料
│ ├── router/
│ │ └── index.js # 路由設定
│ ├── services/
│ │ ├── http.js # 共用 Axios Instance
│ │ ├── demoService.js # Axios 測試 Service
│ │ ├── authService.js # 模擬登入與 Session
│ │ ├── memberService.js # 會員及邀請資料
│ │ └── productService.js # 商品 API Service
│ ├── stores/
│ │ ├── counterStore.js # Pinia 測試 Store
│ │ └── authStore.js # 全域登入狀態
│ ├── views/
│ │ ├── admin/
│ │ │ └── MemberManageView.vue # 會員管理與邀請
│ │ ├── auth/
│ │ │ ├── LoginView.vue # 模擬登入
│ │ │ └── InvitationView.vue # 接受邀請
│ │ └── error/
│ │ ├── ForbiddenView.vue # 403 頁面
│ │ └── NotFoundView.vue # 404 頁面
│ ├── App.vue # 根元件
│ ├── main.js # 應用程式進入點
│ └── style.css # 自訂全域樣式
├── tests/
│ └── unit/
│ ├── counterStore.test.js # 計數器單元測試
│ ├── members.test.js # 模擬會員資料驗證
│ ├── authStore.test.js # 登入與 Session 測試
│ └── memberService.test.js # 會員與邀請測試
├── .env.development # 本機開發環境變數
├── .env.example # 環境變數範本
├── .gitignore # Git 忽略規則
├── index.html # HTML 進入點
├── package.json # 專案資訊、指令與依賴
├── package-lock.json # npm 依賴版本鎖定
├── vite.config.js # Vite 建構設定
├── README.md # 專案介紹文件（若仍存在）
├── FILE_GUIDE.md # 本檔案用途索引
├── PROJECT_CONTEXT.md # 交接文件（建議放置，未確認本機存在）
└── DEVELOPMENT_PROGRESS.md # 進度文件（建議放置，未確認本機存在）
