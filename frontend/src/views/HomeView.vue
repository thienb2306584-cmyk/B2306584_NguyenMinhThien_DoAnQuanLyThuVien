<template>
  <div class="space-y-8">
    <section class="biscuit-panel p-6">
      <div class="max-w-2xl space-y-3">
        <h1 class="text-2xl font-bold text-[#3E2C1C]">
          Tra cứu và Đăng ký Mượn Sách Trực tuyến
        </h1>
        <p class="text-sm text-[#715842]">
          Tìm kiếm đầu sách hiện có trong thư viện, kiểm tra số lượng còn lại và gửi yêu cầu mượn nhanh chóng.
        </p>
        <form @submit.prevent="goToSearch" class="flex flex-wrap gap-2 pt-2">
          <input
            v-model="keyword"
            type="text"
            placeholder="Nhập tên sách hoặc tác giả..."
            class="biscuit-input px-3 py-2 text-sm flex-1 min-w-[220px]"
          />
          <button type="submit" class="biscuit-btn-primary px-4 py-2 text-sm">
            Tìm sách
          </button>
          <RouterLink to="/books" class="biscuit-btn-secondary px-4 py-2 text-sm">
            Xem tất cả
          </RouterLink>
        </form>
      </div>
    </section>

    <section class="space-y-4">
      <div class="flex items-center justify-between border-b border-[#DEC9AE] pb-2">
        <h2 class="text-lg font-semibold text-[#3E2C1C]">Sách mới trong thư viện</h2>
        <RouterLink to="/books" class="text-sm text-[#785531] hover:underline">
          Xem toàn bộ danh mục
        </RouterLink>
      </div>

      <div v-if="loading" class="text-sm text-[#715842] py-6">Đang tải danh sách sách...</div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="book in recentBooks"
          :key="book._id"
          class="biscuit-card p-4 flex gap-4 items-start"
        >
          <BookCover :src="book.HinhAnh" :title="book.TenSach" box-class="w-20 h-28 rounded" />
          <div class="flex-1 min-w-0 space-y-1">
            <div class="text-xs text-[#715842]">
              {{ book.MaNXB?.TenNXB || 'Chưa rõ NXB' }}
            </div>
            <RouterLink
              :to="`/books/${book._id}`"
              class="block font-semibold text-[#3E2C1C] hover:text-[#785531] truncate"
            >
              {{ book.TenSach }}
            </RouterLink>
            <div class="text-xs text-[#715842]">Tác giả: {{ book.TacGia }}</div>
            <div class="text-xs text-[#715842]">Thể loại: {{ book.MaLoai?.TenLoai || '-' }}</div>
            <div class="pt-2 flex items-center justify-between text-xs">
              <span
                class="px-2 py-0.5 rounded border"
                :class="
                  book.SoQuyenConLai > 0
                    ? 'bg-[#E2EDD9] text-[#2F5B27] border-[#BBD0AA]'
                    : 'bg-[#F3D9D4] text-[#8A2E26] border-[#DFB3AB]'
                "
              >
                Còn {{ book.SoQuyenConLai }} cuốn
              </span>
              <RouterLink
                :to="`/books/${book._id}`"
                class="font-medium text-[#785531] hover:underline"
              >
                Chi tiết
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import http from '../api/http';
import BookCover from '../components/BookCover.vue';

const router = useRouter();
const keyword = ref('');
const recentBooks = ref([]);
const loading = ref(true);

const goToSearch = () => {
  router.push({ path: '/books', query: keyword.value ? { search: keyword.value } : {} });
};

onMounted(async () => {
  try {
    const { data } = await http.get('/books');
    recentBooks.value = data.slice(0, 6);
  } finally {
    loading.value = false;
  }
});
</script>
