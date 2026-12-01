<template>
  <div class="min-h-screen flex flex-col bg-[#FAF4EC] text-[#3E2C1C]">
    <header class="bg-[#F5E9D8] border-b border-[#DEC9AE]">
      <div class="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-6">
          <RouterLink to="/" class="text-lg font-bold tracking-tight text-[#3E2C1C]">
            Thư Viện Sách
          </RouterLink>
          <nav class="flex flex-wrap items-center gap-4 text-sm font-medium">
            <RouterLink
              to="/"
              class="px-2 py-1 rounded hover:bg-[#EFE0CA]"
              active-class="bg-[#EFE0CA] text-[#785531] font-semibold"
            >
              Trang chủ
            </RouterLink>
            <RouterLink
              to="/books"
              class="px-2 py-1 rounded hover:bg-[#EFE0CA]"
              active-class="bg-[#EFE0CA] text-[#785531] font-semibold"
            >
              Danh mục sách
            </RouterLink>
            <RouterLink
              to="/about"
              class="px-2 py-1 rounded hover:bg-[#EFE0CA]"
              active-class="bg-[#EFE0CA] text-[#785531] font-semibold"
            >
              Giới thiệu
            </RouterLink>
            <RouterLink
              to="/contact"
              class="px-2 py-1 rounded hover:bg-[#EFE0CA]"
              active-class="bg-[#EFE0CA] text-[#785531] font-semibold"
            >
              Liên hệ
            </RouterLink>
          </nav>
        </div>

        <div class="flex flex-wrap items-center gap-3 text-sm">
          <template v-if="auth.isReader">
            <RouterLink
              to="/cart"
              class="px-3 py-1.5 rounded border border-[#D6B78E] bg-[#FFFDF9] hover:bg-[#EFE0CA] font-medium"
            >
              Giỏ sách ({{ cart.totalItems }})
            </RouterLink>
            <RouterLink
              to="/history"
              class="px-2.5 py-1.5 rounded hover:bg-[#EFE0CA]"
              active-class="bg-[#EFE0CA] font-semibold"
            >
              Lịch sử mượn
            </RouterLink>
            <RouterLink
              to="/profile"
              class="px-2.5 py-1.5 rounded hover:bg-[#EFE0CA] font-medium"
              active-class="bg-[#EFE0CA] font-semibold"
            >
              {{ auth.displayName }}
            </RouterLink>
            <button
              type="button"
              @click="handleLogout"
              class="px-3 py-1.5 rounded border border-[#DEC9AE] bg-[#EFE0CA] hover:bg-[#E5CEAF]"
            >
              Đăng xuất
            </button>
          </template>

          <template v-else-if="auth.isAdmin">
            <RouterLink
              to="/admin"
              class="px-3 py-1.5 rounded biscuit-btn-primary"
            >
              Trang quản trị
            </RouterLink>
            <button
              type="button"
              @click="handleLogout"
              class="px-3 py-1.5 rounded border border-[#DEC9AE] bg-[#EFE0CA] hover:bg-[#E5CEAF]"
            >
              Đăng xuất
            </button>
          </template>

          <template v-else>
            <RouterLink
              to="/login"
              class="px-3 py-1.5 rounded biscuit-btn-secondary"
            >
              Đăng nhập
            </RouterLink>
            <RouterLink
              to="/register"
              class="px-3 py-1.5 rounded biscuit-btn-primary"
            >
              Đăng ký
            </RouterLink>
          </template>
        </div>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
      <RouterView />
    </main>

    <footer class="bg-[#EFE0CA] border-t border-[#DEC9AE] py-4 text-center text-sm text-[#715842]">
      <div class="max-w-6xl mx-auto px-4">
        Hệ thống Quản lý Mượn Sách Thư Viện
      </div>
    </footer>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';

const router = useRouter();
const auth = useAuthStore();
const cart = useCartStore();

const handleLogout = () => {
  auth.logout();
  cart.clearCart();
  router.push('/');
};
</script>
