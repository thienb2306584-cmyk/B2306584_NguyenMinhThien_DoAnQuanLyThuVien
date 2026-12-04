<template>
  <div class="min-h-screen flex bg-[#FAF4EC] text-[#3E2C1C]">
    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isDrawerOpen"
        @click="isDrawerOpen = false"
        class="fixed inset-0 z-30 bg-[#3E2C1C]/40 backdrop-blur-[1px] lg:hidden"
        aria-hidden="true"
      />
    </Transition>
    <aside
      :class="[
        'fixed inset-y-0 left-0 z-40 w-64 shrink-0 bg-[#F5E9D8] border-r border-[#DEC9AE] flex flex-col transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
        isDrawerOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'
      ]"
    >
      <div class="px-4 py-4 border-b border-[#DEC9AE] flex items-center justify-between">
        <div>
          <h1 class="text-base font-bold text-[#3E2C1C] leading-tight">Quản trị Thư viện</h1>
          <p class="mt-1 inline-block text-xs px-2 py-0.5 rounded bg-[#EFE0CA] border border-[#DEC9AE] text-[#715842] truncate max-w-[180px]">
            {{ auth.displayName }}
          </p>
        </div>

        <button
          type="button"
          @click="isDrawerOpen = false"
          class="lg:hidden p-1.5 rounded border border-[#DEC9AE] bg-[#EFE0CA] hover:bg-[#E5CEAF] text-[#3E2C1C]"
          aria-label="Đóng menu"
        >
          ✕
        </button>
      </div>

      <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          exact-active-class="bg-[#B88B58] text-[#FFFDF9] border-[#9A7042] shadow-xs"
          class="flex items-center px-3 py-2 rounded border border-transparent text-sm font-medium text-[#3E2C1C] hover:bg-[#EFE0CA] transition-colors"
        >
          {{ item.label }}
        </RouterLink>
      </nav>
      <div class="p-3 border-t border-[#DEC9AE] bg-[#EFE0CA]/50 space-y-2">
        <RouterLink
          to="/"
          class="biscuit-btn-secondary w-full flex items-center justify-center px-3 py-2 text-xs font-medium rounded"
        >
          Xem trang khách
        </RouterLink>
        <button
          type="button"
          @click="handleLogout"
          class="w-full px-3 py-2 text-xs font-medium rounded border border-[#DEC9AE] bg-[#EFE0CA] hover:bg-[#E5CEAF] text-[#3E2C1C] transition-colors cursor-pointer"
        >
          Đăng xuất
        </button>
      </div>
    </aside>
    <div class="flex-1 flex flex-col min-w-0">
      <header class="lg:hidden sticky top-0 z-20 bg-[#F5E9D8]/95 backdrop-blur border-b border-[#DEC9AE] px-4 py-3 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <button
            type="button"
            @click="isDrawerOpen = true"
            class="p-2 rounded border border-[#DEC9AE] bg-[#EFE0CA] hover:bg-[#E5CEAF] text-[#3E2C1C] shrink-0"
            aria-label="Mở menu"
          >
            ☰
          </button>
          <span class="text-sm font-bold truncate">{{ currentPageTitle }}</span>
        </div>

        <RouterLink
          to="/"
          class="biscuit-btn-secondary px-2.5 py-1.5 text-xs shrink-0"
        >
          Trang khách
        </RouterLink>
      </header>

      <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const isDrawerOpen = ref(false);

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

const currentPageTitle = computed(() => {
  const matched = navItems.find((item) => item.to === route.path);
  return matched ? matched.label : 'Quản trị Thư viện';
});

watch(
  () => route.fullPath,
  () => {
    isDrawerOpen.value = false;
  }
);

const handleLogout = () => {
  isDrawerOpen.value = false;
  auth.logout();
  router.push('/admin/login');
};
</script>