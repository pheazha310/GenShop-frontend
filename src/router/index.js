import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
const Home = () => import('../pages/Home.vue');
const Products = () => import('../pages/Products.vue');
const Categories = () => import('../pages/Categories.vue');
const ProductDetail = () => import('../pages/ProductDetail.vue');
const Login = () => import('../pages/Login.vue');
const Register = () => import('../pages/Register.vue');
const Wishlist = () => import('../pages/WishlistView.vue');
const Cart = () => import('../pages/CartView.vue');
const Checkout = () => import('../pages/CheckoutView.vue');
const Orders = () => import('../pages/OrdersView.vue');
const Profile = () => import('../pages/ProfileView.vue');
const Logout = () => import('../pages/Logout.vue');
const AdminLogin = () => import('../pages/admin/Login.vue');
const AdminDashboard = () => import('../pages/admin/DashboardModern.vue');
const AdminCategories = () => import('../pages/admin/Categories.vue');
const AdminProducts = () => import('../pages/admin/Products.vue');
const AdminOrders = () => import('../pages/admin/Orders.vue');
const AdminUsers = () => import('../pages/admin/Users.vue');
const AdminLogout = () => import('../pages/admin/Logout.vue');
const NotFound = () => import('../pages/NotFound.vue');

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
