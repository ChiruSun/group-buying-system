import { createRouter, createWebHashHistory } from "vue-router";

import { useAuthStore } from "../stores/authStore";

import MemberLayout from "../layouts/MemberLayout.vue";
import AdminLayout from "../layouts/AdminLayout.vue";
import AuthLayout from "../layouts/AuthLayout.vue";
import MemberManageView from "../views/admin/MemberManageView.vue";
import InvitationView from "../views/auth/InvitationView.vue";

import ElementPlusDemo from "../components/demo/ElementPlusDemo.vue";
import LoginView from "../views/auth/LoginView.vue";
import ForbiddenView from "../views/error/ForbiddenView.vue";
import NotFoundView from "../views/error/NotFoundView.vue";

import ProductListView from "../views/admin/ProductListView.vue";
import CampaignManageView from "../views/admin/CampaignManageView.vue";

import StorefrontView from "../views/member/StorefrontView.vue";
import MyOrdersView from "../views/member/MyOrdersView.vue";
import OrderManageView from "../views/admin/OrderManageView.vue";
import ArrivalManageView from "../views/admin/ArrivalManageView.vue";
import PickupManageView from "../views/admin/PickupManageView.vue";

const routes = [
  {
    path: "/",
    component: MemberLayout,
    meta: {
      requiresAuth: true,
    },
    children: [
      {
        path: "",
        name: "home",
        component: StorefrontView,
      },
      { path: "my-orders", name: "my-orders", component: MyOrdersView },
    ],
  },
  {
    path: "/admin",
    component: AdminLayout,
    meta: {
      requiresAuth: true,
      requiresAdmin: true,
    },
    children: [
      {
        path: "",
        name: "admin",
        component: ElementPlusDemo,
      },
      {
        path: "members",
        name: "admin-members",
        component: MemberManageView,
      },
      { path: "products", name: "admin-products", component: ProductListView },
      {
        path: "campaigns",
        name: "admin-campaigns",
        component: CampaignManageView,
      },
      { path: "orders", name: "admin-orders", component: OrderManageView },
      { path: "arrivals", name: "admin-arrivals", component: ArrivalManageView },
      { path: "pickups", name: "admin-pickups", component: PickupManageView },
    ],
  },
  {
    path: "/login",
    component: AuthLayout,
    meta: {
      guestOnly: true,
    },
    children: [
      {
        path: "",
        name: "login",
        component: LoginView,
      },
    ],
  },
  {
    path: "/403",
    name: "forbidden",
    component: ForbiddenView,
  },
  {
    path: "/:pathMatch(.*)*",
    name: "not-found",
    component: NotFoundView,
  },
  {
    path: "/invite",
    component: AuthLayout,
    meta: {
      guestOnly: true,
    },
    children: [
      {
        path: "",
        name: "invite",
        component: InvitationView,
      },
    ],
  },
];

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach((to) => {
  const authStore = useAuthStore();
  authStore.restoreSession();
  if (to.meta.requiresAuth && !authStore.isLoggedIn) {
    return { name: "login" };
  }

  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    return { name: "forbidden" };
  }

  if (to.meta.guestOnly && authStore.isLoggedIn) {
    return {
      name: authStore.isAdmin ? "admin" : "home",
    };
  }

  return true;
});

export default router;
