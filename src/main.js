
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import zhTw from 'element-plus/es/locale/lang/zh-tw'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'element-plus/dist/index.css'
import './style.css'

import { useAuthStore } from './stores/authStore'

import App from './App.vue'
import router from './router'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
const authStore = useAuthStore()
authStore.restoreSession()
app.use(router)

app.use(ElementPlus, {
  locale: zhTw,
})

app.mount('#app')
