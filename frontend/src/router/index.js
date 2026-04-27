import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/',
    redirect: '/buyer/home'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: { title: '注册' }
  },
  {
    path: '/buyer',
    component: () => import('@/layouts/BuyerLayout.vue'),
    meta: { requiresAuth: true, role: 'buyer' },
    children: [
      {
        path: 'home',
        name: 'BuyerHome',
        component: () => import('@/views/buyer/Home.vue'),
        meta: { title: '商品首页' }
      },
      {
        path: 'product/:id',
        name: 'ProductDetail',
        component: () => import('@/views/buyer/ProductDetail.vue'),
        meta: { title: '商品详情' }
      },
      {
        path: 'cart',
        name: 'Cart',
        component: () => import('@/views/buyer/Cart.vue'),
        meta: { title: '购物车' }
      },
      {
        path: 'orders',
        name: 'BuyerOrders',
        component: () => import('@/views/buyer/Orders.vue'),
        meta: { title: '我的订单' }
      }
    ]
  },
  {
    path: '/seller',
    component: () => import('@/layouts/SellerLayout.vue'),
    meta: { requiresAuth: true, role: 'seller' },
    children: [
      {
        path: 'dashboard',
        name: 'SellerDashboard',
        component: () => import('@/views/seller/Dashboard.vue'),
        meta: { title: '商家概览' }
      },
      {
        path: 'products',
        name: 'SellerProducts',
        component: () => import('@/views/seller/Products.vue'),
        meta: { title: '商品管理' }
      },
      {
        path: 'orders',
        name: 'SellerOrders',
        component: () => import('@/views/seller/Orders.vue'),
        meta: { title: '订单管理' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  document.title = to.meta.title || '网购平台'
  
  const userStore = useUserStore()
  userStore.loadUser()

  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next('/login')
    return
  }

  if (to.meta.role && userStore.user?.role !== to.meta.role) {
    if (userStore.user?.role === 'buyer') {
      next('/buyer/home')
    } else if (userStore.user?.role === 'seller') {
      next('/seller/dashboard')
    } else {
      next('/login')
    }
    return
  }

  if ((to.path === '/login' || to.path === '/register') && userStore.isLoggedIn) {
    if (userStore.user?.role === 'buyer') {
      next('/buyer/home')
    } else {
      next('/seller/dashboard')
    }
    return
  }

  next()
})

export default router
