<template>
  <div class="min-h-screen flex flex-col bg-[#FAF4EC] text-[#3E2C1C]">
    <header class="bg-[#F5E9D8] border-b border-[#DEC9AE]">
      <div class="max-w-7xl mx-auto px-4 py-3 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <span class="text-base font-bold text-[#3E2C1C]">Quản trị Thư viện</span>
            <span class="text-xs px-2 py-0.5 rounded bg-[#EFE0CA] border border-[#DEC9AE] text-[#715842]">
              {{ auth.displayName }}
            </span>
          </div>
          <div class="flex items-center gap-2 text-sm">
            <RouterLink to="/" class="biscuit-btn-secondary px-3 py-1.5 text-xs">
              Xem trang khách
            </RouterLink>
            <button
              type="button"
              @click="handleLogout"
              class="px-3 py-1.5 text-xs rounded border border-[#DEC9AE] bg-[#EFE0CA] hover:bg-[#E5CEAF]"
            >
              Đăng xuất
            </button>
          </div>
        </div>

        <nav class="flex flex-wrap gap-2 text-sm pt-1 border-t border-[#DEC9AE]">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            exact-active-class="bg-[#B88B58] text-[#FFFDF9] border-[#9A7042]"
            class="px-3 py-1.5 rounded border border-transparent hover:bg-[#EFE0CA] text-xs font-medium"
          >
            {{ item.label }}
          </RouterLink>
        </nav>
      </div>
    </header>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const auth = useAuthStore();

const navItems = [
  { to: '/admin', label: 'Tổng quan' },
  { to: '/admin/books', label: 'Kho sách' },
  { to: '/admin/categories', label: 'Thể loại' },
  { to: '/admin/publishers', label: 'Nhà xuất bản' },
  { to: '/admin/borrows', label: 'Mượn / Trả' },
  { to: '/admin/readers', label: 'Độc giả' },
  { to: '/admin/settings', label: 'Cài đặt quy định' },
  { to: '/admin/profile', label: 'Hồ sơ' }
];

const handleLogout = () => {
  auth.logout();
  router.push('/admin/login');
};
</script>
