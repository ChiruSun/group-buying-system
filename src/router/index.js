
import {
  createRouter,
  createWebHashHistory,
} from 'vue-router'

import BootstrapDemo from '../components/demo/BootstrapDemo.vue'
import ElementPlusDemo from '../components/demo/ElementPlusDemo.vue'
import NotFoundView from '../views/error/NotFoundView.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: BootstrapDemo,
  },
  {
    path: '/admin',
    name: 'admin',
    component: ElementPlusDemo,
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView,
  },
]

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
