import {
  createRouter,
  createWebHashHistory,
} from 'vue-router'

import MemberLayout from '../layouts/MemberLayout.vue'
import AdminLayout from '../layouts/AdminLayout.vue'
import AuthLayout from '../layouts/AuthLayout.vue'

import BootstrapDemo from '../components/demo/BootstrapDemo.vue'
import ElementPlusDemo from '../components/demo/ElementPlusDemo.vue'
import LoginView from '../views/auth/LoginView.vue'
import NotFoundView from '../views/error/NotFoundView.vue'

const routes = [
  {
    path: '/',
    component: MemberLayout,
    children: [
      {
        path: '',
        name: 'home',
        component: BootstrapDemo,
      },
    ],
  },
  {
    path: '/admin',
    component: AdminLayout,
    children: [
      {
        path: '',
        name: 'admin',
        component: ElementPlusDemo,
      },
    ],
  },
  {
    path: '/login',
    component: AuthLayout,
    children: [
      {
        path: '',
        name: 'login',
        component: LoginView,
      },
    ],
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