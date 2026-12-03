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
                active-class="bg-[#EFE0CA] text-[#785531] font-semibold"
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
              <RouterLink
                to="/contact"
                class="px-2.5 py-1.5 rounded hover:bg-[#EFE0CA]"
                active-class="bg-[#EFE0CA] text-[#785531] font-semibold"
              >
                Liên hệ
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
              active-class="bg-[#EFE0CA] text-[#785531] font-semibold"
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
            <RouterLink
              to="/contact"
              @click="isMenuOpen = false"
              class="px-3 py-2 rounded hover:bg-[#EFE0CA]"
              active-class="bg-[#EFE0CA] text-[#785531] font-semibold"
            >
              Liên hệ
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

    <footer class="bg-[#EFE0CA] border-t border-[#DEC9AE] py-4 text-center text-xs md:text-sm text-[#715842]">
      <div class="max-w-6xl mx-auto px-4">
        Hệ thống Quản lý Mượn Sách Thư Viện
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