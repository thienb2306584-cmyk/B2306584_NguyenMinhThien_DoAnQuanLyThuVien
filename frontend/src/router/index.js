import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import PublicLayout from '../layouts/PublicLayout.vue';
import AdminLayout from '../layouts/AdminLayout.vue';
import HomeView from '../views/HomeView.vue';
import BooksView from '../views/BooksView.vue';
import BookDetailView from '../views/BookDetailView.vue';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import ProfileView from '../views/ProfileView.vue';
import CartView from '../views/CartView.vue';
import HistoryView from '../views/HistoryView.vue';
import AboutView from '../views/AboutView.vue';
import ContactView from '../views/ContactView.vue';
import NotFoundView from '../views/NotFoundView.vue';
import AdminDashboardView from '../views/admin/AdminDashboardView.vue';
import AdminBooksView from '../views/admin/AdminBooksView.vue';
import AdminCategoriesView from '../views/admin/AdminCategoriesView.vue';
import AdminPublishersView from '../views/admin/AdminPublishersView.vue';
import AdminReadersView from '../views/admin/AdminReadersView.vue';
import AdminBorrowsView from '../views/admin/AdminBorrowsView.vue';
import AdminSettingsView from '../views/admin/AdminSettingsView.vue';
import AdminProfileView from '../views/admin/AdminProfileView.vue';
import AdminLoginView from '../views/admin/AdminLoginView.vue';
const routes = [
  {
    path: '/',
    component: PublicLayout,
    children: [
      { path: '', name: 'home', component: HomeView },
      { path: 'books', name: 'books', component: BooksView },
      { path: 'books/:id', name: 'book-detail', component: BookDetailView },
      { path: 'about', name: 'about', component: AboutView },
      { path: 'contact', name: 'contact', component: ContactView },
      { path: 'login', name: 'login', component: LoginView, meta: { guestOnly: true } },
      { path: 'register', name: 'register', component: RegisterView, meta: { guestOnly: true } },
      { path: 'profile', name: 'profile', component: ProfileView, meta: { requiresReader: true } },
      { path: 'cart', name: 'cart', component: CartView, meta: { requiresReader: true } },
      { path: 'history', name: 'history', component: HistoryView, meta: { requiresReader: true } },
      { path: ':pathMatch(.*)*', name: 'not-found', component: NotFoundView }
    ]
  },
  {
    path: '/admin/login', name: 'admin-login', component: AdminLoginView, meta: { guestOnly: true }
  },
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAdmin: true },
    children: [
      { path: '', name: 'admin-dashboard', component: AdminDashboardView },
      { path: 'books', name: 'admin-books', component: AdminBooksView },
      { path: 'categories', name: 'admin-categories', component: AdminCategoriesView },
      { path: 'publishers', name: 'admin-publishers', component: AdminPublishersView },
      { path: 'readers', name: 'admin-readers', component: AdminReadersView },
      { path: 'borrows', name: 'admin-borrows', component: AdminBorrowsView },
      { path: 'settings', name: 'admin-settings', component: AdminSettingsView },
      { path: 'profile', name: 'admin-profile', component: AdminProfileView }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to, from, next) => {
  const auth = useAuthStore();
  if (to.meta.guestOnly && auth.isAuthenticated) {
    return next(auth.isAdmin ? '/admin' : '/');
  }
  if (to.meta.requiresReader && !auth.isReader) {
    return next('/login');
  }
  if (to.meta.requiresAdmin && !auth.isAdmin) {
    return next('/admin/login');
  }
  return next();
});

export default router;
