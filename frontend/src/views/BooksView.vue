<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#DEC9AE] pb-3">
      <h1 class="text-xl font-bold">Danh mục sách thư viện</h1>
      <span class="text-sm text-[#715842]">Tìm thấy {{ books.length }} đầu sách</span>
    </div>

    <div
      v-if="notice"
      class="px-4 py-2.5 rounded border text-sm"
      :class="
        noticeType === 'error'
          ? 'bg-[#F3D9D4] border-[#DFB3AB] text-[#8A2E26]'
          : 'bg-[#E2EDD9] border-[#BBD0AA] text-[#2F5B27]'
      "
    >
      {{ notice }}
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
      <aside class="biscuit-panel p-4 space-y-4">
        <div>
          <label class="block text-xs font-semibold uppercase text-[#715842] mb-1">
            Từ khóa
          </label>
          <input
            v-model="filters.search"
            type="text"
            placeholder="Tên sách hoặc tác giả..."
            class="biscuit-input w-full px-3 py-2 text-sm"
            @input="loadBooks"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold uppercase text-[#715842] mb-1">
            Nhà xuất bản
          </label>
          <div class="relative">
            <select
              v-model="filters.maNXB"
              class="biscuit-input w-full appearance-none pl-3 pr-9 py-2 text-sm cursor-pointer"
              @change="loadBooks"
            >
              <option value="">Tất cả nhà xuất bản</option>
              <option v-for="pub in publishers" :key="pub._id" :value="pub._id">
                {{ pub.TenNXB }}
              </option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-[#715842]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="w-4 h-4"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold uppercase text-[#715842] mb-1">
            Thể loại
          </label>
          <div class="relative">
            <select
              v-model="filters.maLoai"
              class="biscuit-input w-full appearance-none pl-3 pr-9 py-2 text-sm cursor-pointer"
              @change="loadBooks"
            >
              <option value="">Tất cả thể loại</option>
              <option v-for="cat in categories" :key="cat._id" :value="cat._id">
                {{ cat.TenLoai }}
              </option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-[#715842]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="w-4 h-4"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
          </div>
        </div>
        <button
          type="button"
          @click="resetFilters"
          class="biscuit-btn-secondary w-full py-2 text-sm"
        >
          Đặt lại bộ lọc
        </button>
      </aside>

      <div class="lg:col-span-3 space-y-3">
        <div v-if="loading" class="biscuit-card p-6 text-sm text-[#715842]">
          Đang tải dữ liệu sách...
        </div>

        <div v-else-if="books.length === 0" class="biscuit-card p-6 text-sm text-[#715842]">
          Không tìm thấy ấn phẩm phù hợp.
        </div>

        <div
          v-else
          v-for="book in books"
          :key="book._id"
          class="biscuit-card p-4 flex flex-col sm:flex-row gap-4 justify-between"
        >
          <div class="flex gap-4 items-start">
            <BookCover :src="book.HinhAnh" :title="book.TenSach" box-class="w-20 h-28 rounded" />
            <div class="space-y-1">
              <RouterLink
                :to="`/books/${book._id}`"
                class="text-base font-semibold text-[#3E2C1C] hover:text-[#785531]"
              >
                {{ book.TenSach }}
              </RouterLink>
              <div class="text-sm text-[#715842]">Tác giả: {{ book.TacGia }}</div>
              <div class="text-xs text-[#715842]">
                NXB: {{ book.MaNXB?.TenNXB || '-' }} | Thể loại: {{ book.MaLoai?.TenLoai || '-' }}
                <span v-if="book.NamXuatBan"> | Năm: {{ book.NamXuatBan }}</span>
              </div>
              <div class="text-xs text-[#533B22]">
                Đơn giá tham khảo: {{ formatCurrency(book.DonGia) }}
              </div>
            </div>
          </div>

          <div class="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
            <span
              class="text-xs px-2.5 py-1 rounded border"
              :class="
                book.SoQuyenConLai > 0
                  ? 'bg-[#E2EDD9] text-[#2F5B27] border-[#BBD0AA]'
                  : 'bg-[#F3D9D4] text-[#8A2E26] border-[#DFB3AB]'
              "
            >
              Còn {{ book.SoQuyenConLai }} / {{ book.SoQuyen }} cuốn
            </span>

            <div class="flex items-center gap-2">
              <RouterLink
                :to="`/books/${book._id}`"
                class="biscuit-btn-secondary px-3 py-1.5 text-xs"
              >
                Chi tiết
              </RouterLink>
              <button
                type="button"
                :disabled="book.SoQuyenConLai <= 0"
                @click="handleAddToCart(book)"
                class="biscuit-btn-primary px-3 py-1.5 text-xs"
              >
                Thêm vào giỏ
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import http from '../api/http';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';
import { formatCurrency } from '../utils/format';
import BookCover from '../components/BookCover.vue';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const cart = useCartStore();

const books = ref([]);
const publishers = ref([]);
const categories = ref([]);
const loading = ref(true);
const notice = ref('');
const noticeType = ref('success');

const filters = reactive({
  search: route.query.search || '',
  maNXB: '',
  maLoai: ''
});

const loadBooks = async () => {
  loading.value = true;
  try {
    const params = {};
    if (filters.search.trim()) params.search = filters.search.trim();
    if (filters.maNXB) params.maNXB = filters.maNXB;
    if (filters.maLoai) params.maLoai = filters.maLoai;
    const { data } = await http.get('/books', { params });
    books.value = data;
  } finally {
    loading.value = false;
  }
};

const resetFilters = () => {
  filters.search = '';
  filters.maNXB = '';
  filters.maLoai = '';
  loadBooks();
};

const handleAddToCart = (book) => {
  if (!auth.isAuthenticated) {
    router.push('/login');
    return;
  }
  if (!auth.isReader) {
    noticeType.value = 'error';
    notice.value = 'Chỉ tài khoản độc giả mới có thể thêm sách vào giỏ mượn.';
    return;
  }
  const result = cart.addBook(book, 1);
  noticeType.value = result.ok ? 'success' : 'error';
  notice.value = result.message;
};

onMounted(async () => {
  const [pubRes, catRes] = await Promise.all([
    http.get('/publishers'),
    http.get('/categories')
  ]);
  publishers.value = pubRes.data;
  categories.value = catRes.data;
  await loadBooks();
});
</script>
