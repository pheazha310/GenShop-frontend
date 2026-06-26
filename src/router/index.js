import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import Home from '../pages/Home.vue';
import Products from '../pages/Products.vue';
import Categories from '../pages/Categories.vue';
import ProductDetail from '../pages/ProductDetail.vue';
import Login from '../pages/Login.vue';
import Register from '../pages/Register.vue';
import Wishlist from '../pages/WishlistView.vue';
import Cart from '../pages/CartView.vue';
import Checkout from '../pages/CheckoutView.vue';
import Orders from '../pages/OrdersView.vue';
import Profile from '../pages/ProfileView.vue';
import Logout from '../pages/Logout.vue';
import AdminLogin from '../pages/admin/Login.vue';
import AdminDashboard from '../pages/admin/DashboardModern.vue';
import AdminCategories from '../pages/admin/Categories.vue';
import AdminProducts from '../pages/admin/Products.vue';
import AdminOrders from '../pages/admin/Orders.vue';
import AdminUsers from '../pages/admin/Users.vue';
import AdminLogout from '../pages/admin/Logout.vue';
import NotFound from '../pages/NotFound.vue';

const routes = [
  { path: '/', name: 'home', component: Home },
  { path: '/products', name: 'products', component: Products },
  { path: '/categories', name: 'categories', component: Categories },
  { path: '/products/:id', name: 'product-detail', component: ProductDetail, props: true },
  { path: '/login', name: 'login', component: Login },
  { path: '/register', name: 'register', component: Register },
  { path: '/wishlist', name: 'wishlist', component: Wishlist, meta: { requiresAuth: true } },
  { path: '/cart', name: 'cart', component: Cart, meta: { requiresAuth: true } },
  { path: '/checkout', name: 'checkout', component: Checkout, meta: { requiresAuth: true } },
  { path: '/orders', name: 'orders', component: Orders, meta: { requiresAuth: true } },
  { path: '/profile', name: 'profile', component: Profile, meta: { requiresAuth: true } },
  { path: '/logout', name: 'logout', component: Logout },
  { path: '/admin/login', name: 'admin-login', component: AdminLogin, meta: { hideNavbar: true } },
  { path: '/admin', redirect: '/admin/dashboard' },
  { path: '/admin/dashboard', name: 'admin-dashboard', component: AdminDashboard, meta: { requiresAuth: true, adminOnly: true, hideNavbar: true } },
  { path: '/admin/categories', name: 'admin-categories', component: AdminCategories, meta: { requiresAuth: true, adminOnly: true, hideNavbar: true } },
  { path: '/admin/products', name: 'admin-products', component: AdminProducts, meta: { requiresAuth: true, adminOnly: true, hideNavbar: true } },
  { path: '/admin/orders', name: 'admin-orders', component: AdminOrders, meta: { requiresAuth: true, adminOnly: true, hideNavbar: true } },
  { path: '/admin/users', name: 'admin-users', component: AdminUsers, meta: { requiresAuth: true, adminOnly: true, hideNavbar: true } },
  { path: '/admin/logout', name: 'admin-logout', component: AdminLogout, meta: { requiresAuth: true, adminOnly: true, hideNavbar: true } },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFound },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach((to) => {
  const auth = useAuthStore();
  auth.bootstrap();

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }

  if (to.meta.adminOnly) {
    if (!auth.user?.is_admin) {
      return auth.isAuthenticated ? { name: 'home' } : { name: 'admin-login', query: { redirect: to.fullPath } };
    }
  }

  if ((to.name === 'login' || to.name === 'register') && auth.isAuthenticated) {
    return auth.user?.is_admin ? { name: 'admin-dashboard' } : { name: 'home' };
  }

  if (to.name === 'admin-login' && auth.isAuthenticated && auth.user?.is_admin) {
    return { name: 'admin-dashboard' };
  }

  return true;
});

export default router;
