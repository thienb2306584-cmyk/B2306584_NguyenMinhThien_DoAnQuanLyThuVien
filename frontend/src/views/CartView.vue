<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEC9AE] pb-3">
      <h1 class="text-xl font-bold">Giỏ sách mượn ({{ cart.totalItems }} cuốn)</h1>
      <div class="flex items-center gap-2">
        <RouterLink to="/books" class="biscuit-btn-secondary px-3 py-1.5 text-sm">
          Chọn thêm sách
        </RouterLink>
        <button
          v-if="cart.items.length > 0"
          type="button"
          @click="confirmClear = true"
          class="px-3 py-1.5 text-sm rounded border border-[#DFB3AB] bg-[#F3D9D4] text-[#8A2E26]"
        >
          Xóa tất cả
        </button>
      </div>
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

    <div v-if="cart.items.length === 0" class="biscuit-card p-6 text-sm text-[#715842] space-y-3">
      <p>Giỏ sách của bạn hiện đang trống.</p>
      <RouterLink to="/books" class="inline-block biscuit-btn-primary px-4 py-2 text-sm">
        Khám phá danh mục sách
      </RouterLink>
    </div>

    <template v-else>
      <div class="biscuit-card overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="bg-[#EFE0CA] border-b border-[#DEC9AE] text-xs uppercase text-[#533B22]">
            <tr>
              <th class="px-4 py-3">Sách</th>
              <th class="px-4 py-3">Nhà xuất bản</th>
              <th class="px-4 py-3">Còn lại</th>
              <th class="px-4 py-3">Số lượng mượn</th>
              <th class="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#DEC9AE]">
            <tr v-for="item in cart.items" :key="item.maSach">
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <BookCover :src="item.HinhAnh" :title="item.TenSach" box-class="w-10 h-14 rounded" />
                  <div>
                    <div class="font-medium">{{ item.TenSach }}</div>
                    <div class="text-xs text-[#715842]">{{ item.TacGia }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 text-[#715842]">{{ item.TenNXB || '-' }}</td>
              <td class="px-4 py-3">{{ item.SoQuyenConLai }}</td>
              <td class="px-4 py-3">
                <div class="inline-flex items-center border border-[#DEC9AE] rounded bg-[#FAF4EC]">
                  <button
                    type="button"
                    @click="cart.updateQuantity(item.maSach, item.soLuong - 1)"
                    class="px-2.5 py-1 hover:bg-[#EFE0CA]"
                  >
                    -
                  </button>
                  <span class="px-3 py-1 font-medium">{{ item.soLuong }}</span>
                  <button
                    type="button"
                    @click="cart.updateQuantity(item.maSach, item.soLuong + 1)"
                    class="px-2.5 py-1 hover:bg-[#EFE0CA]"
                  >
                    +
                  </button>
                </div>
              </td>
              <td class="px-4 py-3 text-right">
                <button
                  type="button"
                  @click="cart.removeBook(item.maSach)"
                  class="text-xs text-[#8A2E26] hover:underline"
                >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 lucide lucide-trash-icon lucide-trash"><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="biscuit-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="text-sm space-y-1">
          <div class="font-semibold">Quy định mượn sách hiện hành:</div>
          <div class="text-xs text-[#533B22]">
            Thời gian mượn tối đa: {{ settings.thoiGianMuonToiDa }} ngày | Giới hạn đang mượn: {{ settings.gioiHanSachMuon }} cuốn | Điểm uy tín tối thiểu: {{ settings.diemUyTinToiThieu }} điểm
          </div>
          <div class="text-xs text-[#715842]">
            Điểm uy tín của bạn hiện tại: <strong>{{ auth.user?.DiemUyTin ?? 100 }}</strong> điểm
          </div>
        </div>
        <button
          type="button"
          :disabled="submitting"
          @click="submitBorrow"
          class="biscuit-btn-primary px-5 py-2.5 text-sm shrink-0"
        >
          {{ submitting ? 'Đang gửi...' : 'Gửi yêu cầu mượn' }}
        </button>
      </div>
    </template>

    <div
      v-if="confirmClear"
      class="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50 !mt-0"
    >
      <div class="biscuit-card max-w-sm w-full p-5 space-y-4">
        <h2 class="text-base font-bold">Xóa toàn bộ giỏ sách?</h2>
        <p class="text-sm text-[#715842]">Bạn có chắc chắn muốn bỏ tất cả sách khỏi giỏ mượn?</p>
        <div class="flex justify-end gap-2">
          <button type="button" @click="confirmClear = false" class="biscuit-btn-secondary px-4 py-1.5 text-sm">
            Hủy
          </button>
          <button
            type="button"
            @click="clearAll"
            class="px-4 py-1.5 text-sm rounded border border-[#DFB3AB] bg-[#F3D9D4] text-[#8A2E26] font-medium"
          >
            Xóa tất cả
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import http from '../api/http';
import { useCartStore } from '../stores/cart';
import { useAuthStore } from '../stores/auth';
import BookCover from '../components/BookCover.vue';

const router = useRouter();
const cart = useCartStore();
const auth = useAuthStore();

const settings = ref({
  thoiGianMuonToiDa: 14,
  gioiHanSachMuon: 5,
  diemUyTinToiThieu: 50
});
const submitting = ref(false);
const notice = ref('');
const noticeType = ref('success');
const confirmClear = ref(false);

const clearAll = () => {
  cart.clearCart();
  confirmClear.value = false;
};

const submitBorrow = async () => {
  submitting.value = true;
  notice.value = '';
  try {
    const payload = {
      items: cart.items.map((item) => ({
        maSach: item.maSach,
        soLuong: item.soLuong
      }))
    };
    const { data } = await http.post('/borrows', payload);
    cart.clearCart();
    noticeType.value = 'success';
    notice.value = `${data.message} Đang chuyển đến lịch sử mượn...`;
    setTimeout(() => {
      router.push('/history');
    }, 1000);
  } catch (error) {
    noticeType.value = 'error';
    notice.value = error.response?.data?.message || 'Không thể gửi yêu cầu mượn.';
  } finally {
    submitting.value = false;
  }
};

onMounted(async () => {
  const { data } = await http.get('/settings');
  settings.value = data;
  await auth.fetchMe();
});
</script>
