<template>
  <div class="min-h-screen flex flex-col bg-[#FAF4EC] text-[#3E2C1C]">
    <header class="bg-[#F5E9D8] border-b border-[#DEC9AE] sticky top-0 z-40">
      <div class="max-w-6xl mx-auto px-4 py-3">
        <div class="flex items-center justify-between gap-4">
          <div class="flex items-center gap-6">
            <RouterLink
              to="/"
              @click="isMenuOpen = false"
              class="text-lg font-bold tracking-tight text-[#3E2C1C] shrink-0"
            >
              <div class="flex flex-col items-center justify-center text-center gap-1">
                <img
                  src="../../assets/logo.png"
                  alt="Book Logo"
                  class="w-10 h-10 md:w-12 md:h-12 rounded-xl object-cover border border-[#DEC9AE]"
                />
                <span class="font-bold text-sm md:text-base tracking-tight text-[#3E2C1C]">
                  Thư Viện Sách
                </span>
              </div>
            </RouterLink>
            <nav class="hidden md:flex items-center gap-2 lg:gap-4 text-sm font-medium">
              <RouterLink
                to="/"
                class="px-2.5 py-1.5 rounded hover:bg-[#EFE0CA]"
                exact-active-class="bg-[#EFE0CA] text-[#785531] font-semibold"
              >
                Trang chủ
              </RouterLink>
              <RouterLink
                to="/books"
                class="px-2.5 py-1.5 rounded hover:bg-[#EFE0CA]"
                active-class="bg-[#EFE0CA] text-[#785531] font-semibold"
              >
                Danh mục sách
              </RouterLink>
              <RouterLink
                to="/about"
                class="px-2.5 py-1.5 rounded hover:bg-[#EFE0CA]"
                active-class="bg-[#EFE0CA] text-[#785531] font-semibold"
              >
                Giới thiệu
              </RouterLink>
            </nav>
          </div>
          <div class="hidden md:flex items-center gap-2.5 text-sm">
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
              <RouterLink to="/admin" class="px-3 py-1.5 rounded biscuit-btn-primary">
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
              <RouterLink to="/login" class="px-3 py-1.5 rounded biscuit-btn-secondary">
                Đăng nhập
              </RouterLink>
              <RouterLink to="/register" class="px-3 py-1.5 rounded biscuit-btn-primary">
                Đăng ký
              </RouterLink>
            </template>
          </div>
          <div class="flex items-center gap-2 md:hidden">
            <RouterLink
              v-if="auth.isReader"
              to="/cart"
              class="px-2.5 py-1.5 rounded border border-[#D6B78E] bg-[#FFFDF9] text-xs font-medium"
            >
              Giỏ ({{ cart.totalItems }})
            </RouterLink>

            <button
              type="button"
              @click="isMenuOpen = !isMenuOpen"
              aria-label="Mở menu"
              class="p-2 rounded border border-[#DEC9AE] bg-[#EFE0CA] hover:bg-[#E5CEAF] text-[#3E2C1C]"
            >
              <svg v-if="isMenuOpen" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
              <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
        <div
          v-show="isMenuOpen"
          class="md:hidden mt-3 pt-3 border-t border-[#DEC9AE] space-y-3 text-sm"
        >
          <nav class="flex flex-col space-y-1 font-medium">
            <RouterLink
              to="/"
              @click="isMenuOpen = false"
              class="px-3 py-2 rounded hover:bg-[#EFE0CA]"
              exact-active-class="bg-[#EFE0CA] text-[#785531] font-semibold"
            >
              Trang chủ
            </RouterLink>
            <RouterLink
              to="/books"
              @click="isMenuOpen = false"
              class="px-3 py-2 rounded hover:bg-[#EFE0CA]"
              active-class="bg-[#EFE0CA] text-[#785531] font-semibold"
            >
              Danh mục sách
            </RouterLink>
            <RouterLink
              to="/about"
              @click="isMenuOpen = false"
              class="px-3 py-2 rounded hover:bg-[#EFE0CA]"
              active-class="bg-[#EFE0CA] text-[#785531] font-semibold"
            >
              Giới thiệu
            </RouterLink>
          </nav>

          <div class="pt-2 border-t border-[#DEC9AE] flex flex-col gap-2">
            <template v-if="auth.isReader">
              <RouterLink
                to="/history"
                @click="isMenuOpen = false"
                class="px-3 py-2 rounded hover:bg-[#EFE0CA]"
                active-class="bg-[#EFE0CA] font-semibold"
              >
                Lịch sử mượn
              </RouterLink>
              <RouterLink
                to="/profile"
                @click="isMenuOpen = false"
                class="px-3 py-2 rounded hover:bg-[#EFE0CA] font-medium"
                active-class="bg-[#EFE0CA] font-semibold"
              >
                Tài khoản: {{ auth.displayName }}
              </RouterLink>
              <button
                type="button"
                @click="handleLogout"
                class="w-full text-left px-3 py-2 rounded border border-[#DEC9AE] bg-[#EFE0CA] hover:bg-[#E5CEAF]"
              >
                Đăng xuất
              </button>
            </template>

            <template v-else-if="auth.isAdmin">
              <RouterLink
                to="/admin"
                @click="isMenuOpen = false"
                class="px-3 py-2 rounded text-center biscuit-btn-primary"
              >
                Trang quản trị
              </RouterLink>
              <button
                type="button"
                @click="handleLogout"
                class="w-full px-3 py-2 rounded border border-[#DEC9AE] bg-[#EFE0CA] hover:bg-[#E5CEAF]"
              >
                Đăng xuất
              </button>
            </template>

            <template v-else>
              <div class="grid grid-cols-2 gap-2">
                <RouterLink
                  to="/login"
                  @click="isMenuOpen = false"
                  class="px-3 py-2 rounded text-center biscuit-btn-secondary"
                >
                  Đăng nhập
                </RouterLink>
                <RouterLink
                  to="/register"
                  @click="isMenuOpen = false"
                  class="px-3 py-2 rounded text-center biscuit-btn-primary"
                >
                  Đăng ký
                </RouterLink>
              </div>
            </template>
          </div>
        </div>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 py-4 md:py-6">
      <RouterView />
    </main>

    <footer class="bg-[#EFE0CA] border-t border-[#DEC9AE] text-[#533B22] mt-10">
      <div class="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
          <div class="flex items-start gap-3">
            <div class="p-2 rounded-lg bg-[#FAF4EC] border border-[#DEC9AE] text-[#B88B58] shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4">
                <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </div>
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-[#3E2C1C]">Địa chỉ</div>
              <div class="text-xs sm:text-sm text-[#715842] mt-0.5 leading-relaxed">
                123 Đường 3/2, P. Tân An, TP. Cần Thơ
              </div>
            </div>
          </div>
          <div class="flex items-start gap-3">
            <div class="p-2 rounded-lg bg-[#FAF4EC] border border-[#DEC9AE] text-[#B88B58] shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4">
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </div>
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-[#3E2C1C]">Email hỗ trợ</div>
              <a href="mailto:thuvien@online.vn" class="inline-block text-xs sm:text-sm text-[#715842] hover:text-[#3E2C1C] hover:underline mt-0.5">
                thuvien@online.vn
              </a>
            </div>
          </div>
          <div class="flex items-start gap-3">
            <div class="p-2 rounded-lg bg-[#FAF4EC] border border-[#DEC9AE] text-[#B88B58] shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
            </div>
            <div>
              <div class="text-xs font-bold uppercase tracking-wider text-[#3E2C1C]">Điện thoại</div>
              <a href="tel:+84123456789" class="inline-block text-xs sm:text-sm text-[#715842] hover:text-[#3E2C1C] hover:underline mt-0.5">
                +84 123 456 789
              </a>
            </div>
          </div>
        </div>
        <div class="pt-4 border-t border-[#DEC9AE] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#715842]">
          <span class="font-semibold text-[#3E2C1C]">Hệ thống Quản lý Mượn Sách Thư Viện</span>
          <span>© 2026 Thư Viện Sách. Mọi quyền được bảo lưu.</span>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';

const router = useRouter();
const auth = useAuthStore();
const cart = useCartStore();
const isMenuOpen = ref(false);

const handleLogout = () => {
  isMenuOpen.value = false;
  auth.logout();
  cart.clearCart();
  router.push('/');
};
</script>