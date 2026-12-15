
import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import zhTw from 'element-plus/es/locale/lang/zh-tw'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'element-plus/dist/index.css'
import './style.css'

import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(router)

app.use(ElementPlus, {
  locale: zhTw,
})

app.mount('#app')
