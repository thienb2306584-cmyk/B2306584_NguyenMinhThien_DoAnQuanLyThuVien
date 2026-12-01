<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEC9AE] pb-3">
      <h1 class="text-xl font-bold">Bảng điều khiển tổng quan</h1>
      <form @submit.prevent="loadStats" class="flex flex-wrap items-center gap-2 text-xs">
        <label class="text-[#715842]">Từ</label>
        <input v-model="startDate" type="date" class="biscuit-input px-2.5 py-1.5" />
        <label class="text-[#715842]">Đến</label>
        <input v-model="endDate" type="date" class="biscuit-input px-2.5 py-1.5" />
        <button type="submit" class="biscuit-btn-primary px-3 py-1.5">Áp dụng</button>
        <button type="button" @click="resetRange" class="biscuit-btn-secondary px-3 py-1.5">
          30 ngày gần nhất
        </button>
      </form>
    </div>

    <div v-if="loading" class="text-sm text-[#715842]">Đang tải số liệu thống kê...</div>

    <template v-else>
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div class="biscuit-panel p-4 space-y-1">
          <div class="text-xs text-[#715842]">Tổng độc giả</div>
          <div class="text-2xl font-bold">{{ stats.totalReaders }}</div>
        </div>
        <div class="biscuit-panel p-4 space-y-1">
          <div class="text-xs text-[#715842]">Đầu sách / Kho</div>
          <div class="text-2xl font-bold">{{ stats.totalBookTitles }}</div>
          <div class="text-[11px] text-[#715842]">
            Còn {{ stats.availableBooksInStock }} / {{ stats.totalBooksInStock }} cuốn
          </div>
        </div>
        <div class="biscuit-panel p-4 space-y-1">
          <div class="text-xs text-[#715842]">Lượt mượn (kỳ)</div>
          <div class="text-2xl font-bold">{{ stats.borrowsInPeriod }}</div>
        </div>
        <div class="biscuit-panel p-4 space-y-1">
          <div class="text-xs text-[#715842]">Chờ duyệt / Gia hạn</div>
          <div class="text-2xl font-bold">{{ stats.pendingRequests }} / {{ stats.pendingRenewals }}</div>
        </div>
        <div class="biscuit-panel p-4 space-y-1">
          <div class="text-xs text-[#715842]">Đang trễ hạn</div>
          <div class="text-2xl font-bold text-[#8A2E26]">{{ stats.overdueCount }}</div>
        </div>
        <div class="biscuit-panel p-4 space-y-1">
          <div class="text-xs text-[#715842]">Tiền phạt (kỳ)</div>
          <div class="text-xl font-bold">{{ formatCurrency(stats.fineRevenue) }}</div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section class="lg:col-span-2 biscuit-card p-5 space-y-4">
          <div class="flex items-center justify-between border-b border-[#DEC9AE] pb-2">
            <h2 class="text-base font-semibold">Biểu đồ lượt mượn theo ngày</h2>
            <span class="text-xs text-[#715842]">{{ stats.dailyBorrows.length }} ngày</span>
          </div>

          <div v-if="stats.dailyBorrows.length === 0" class="text-sm text-[#715842] py-8 text-center">
            Không có dữ liệu trong khoảng thời gian này.
          </div>

          <div v-else class="overflow-x-auto pb-2">
            <div class="flex items-end gap-1.5 h-48 min-w-[520px] pt-4 border-b border-[#DEC9AE]">
              <div
                v-for="day in stats.dailyBorrows"
                :key="day.date"
                class="flex-1 flex flex-col items-center justify-end h-full"
                :title="`${day.date}: ${day.count} lượt`"
              >
                <span v-if="day.count > 0" class="text-[10px] text-[#533B22] mb-1">
                  {{ day.count }}
                </span>
                <div
                  class="w-full max-w-[18px] bg-[#B88B58] rounded-t border border-[#9A7042]"
                  :style="{ height: barHeight(day.count) }"
                ></div>
              </div>
            </div>
            <div class="flex justify-between text-[10px] text-[#715842] mt-1">
              <span>{{ stats.dailyBorrows[0]?.date }}</span>
              <span>{{ stats.dailyBorrows[stats.dailyBorrows.length - 1]?.date }}</span>
            </div>
          </div>
        </section>

        <section class="biscuit-card p-5 space-y-3">
          <div class="flex items-center justify-between border-b border-[#DEC9AE] pb-2">
            <h2 class="text-base font-semibold">Top 5 sách mượn nhiều</h2>
            <RouterLink to="/admin/books" class="text-xs text-[#785531] hover:underline">
              Kho sách
            </RouterLink>
          </div>
          <div v-if="stats.topBooks.length === 0" class="text-sm text-[#715842]">
            Chưa có dữ liệu lượt mượn.
          </div>
          <ol v-else class="space-y-2.5 text-sm">
            <li
              v-for="(book, idx) in stats.topBooks"
              :key="book._id"
              class="biscuit-panel p-3 flex items-center justify-between gap-2"
            >
              <div class="min-w-0">
                <div class="font-medium truncate">{{ idx + 1 }}. {{ book.TenSach }}</div>
                <div class="text-xs text-[#715842] truncate">{{ book.TacGia }}</div>
              </div>
              <span class="text-xs px-2 py-0.5 rounded bg-[#FFFDF9] border border-[#DEC9AE] shrink-0">
                {{ book.borrowCount }} lượt
              </span>
            </li>
          </ol>
        </section>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import http from '../../api/http';
import { formatCurrency } from '../../utils/format';

const today = new Date();
const thirtyAgo = new Date(today.getTime() - 29 * 86400000);

const startDate = ref(thirtyAgo.toISOString().slice(0, 10));
const endDate = ref(today.toISOString().slice(0, 10));
const loading = ref(true);

const stats = ref({
  totalReaders: 0,
  totalBookTitles: 0,
  totalBooksInStock: 0,
  availableBooksInStock: 0,
  pendingRequests: 0,
  pendingRenewals: 0,
  overdueCount: 0,
  borrowsInPeriod: 0,
  fineRevenue: 0,
  dailyBorrows: [],
  topBooks: []
});

const maxDaily = computed(() => {
  const maxVal = Math.max(...stats.value.dailyBorrows.map((d) => d.count), 1);
  return maxVal;
});

const barHeight = (count) => {
  if (!count) return '2px';
  const pct = Math.max(8, Math.round((count / maxDaily.value) * 100));
  return `${pct}%`;
};

const loadStats = async () => {
  loading.value = true;
  try {
    const { data } = await http.get('/dashboard', {
      params: { startDate: startDate.value, endDate: endDate.value }
    });
    stats.value = data;
  } finally {
    loading.value = false;
  }
};

const resetRange = () => {
  const now = new Date();
  const past = new Date(now.getTime() - 29 * 86400000);
  startDate.value = past.toISOString().slice(0, 10);
  endDate.value = now.toISOString().slice(0, 10);
  loadStats();
};

onMounted(loadStats);
</script>
