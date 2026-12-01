import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import PublicLayout from '../layouts/PublicLayout.vue';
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
    return next('/login');
  }
  return next();
});

export default router;
