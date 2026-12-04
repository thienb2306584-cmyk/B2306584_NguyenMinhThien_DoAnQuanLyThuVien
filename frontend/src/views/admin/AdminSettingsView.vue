<template>
  <div class="space-y-5">
    <h1 class="text-xl font-bold border-b border-[#DEC9AE] pb-3">Cài đặt quy định thư viện</h1>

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

    <form @submit.prevent="saveSettings" class="biscuit-card p-6 space-y-4 max-w-3xl mx-auto">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 ">
        <div>
          <label class="block text-sm font-medium mb-1">Thời gian mượn tối đa (ngày)</label>
          <input v-model.number="form.thoiGianMuonToiDa" type="number" min="1" required class="biscuit-input w-full px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Giới hạn sách mượn (cuốn)</label>
          <input v-model.number="form.gioiHanSachMuon" type="number" min="1" required class="biscuit-input w-full px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Phí phạt trễ hạn (đ/ngày)</label>
          <input v-model.number="form.phiPhatTreHan" type="number" min="0" required class="biscuit-input w-full px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Điểm uy tín tối thiểu để mượn</label>
          <input v-model.number="form.diemUyTinToiThieu" type="number" min="0" max="100" required class="biscuit-input w-full px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Số ngày cộng thêm khi gia hạn</label>
          <input v-model.number="form.soNgayGiaHan" type="number" min="1" required class="biscuit-input w-full px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Số lần gia hạn tối đa</label>
          <input v-model.number="form.soLanGiaHanToiDa" type="number" min="0" required class="biscuit-input w-full px-3 py-2 text-sm" />
        </div>
      </div>

      <div class="flex justify-end gap-2 pt-2">
        <button type="button" @click="loadSettings" class="biscuit-btn-secondary px-4 py-2 text-sm">
          Tải lại
        </button>
        <button type="submit" :disabled="saving" class="biscuit-btn-primary px-4 py-2 text-sm">
          {{ saving ? 'Đang lưu...' : 'Lưu quy định' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import http from '../../api/http';

const form = reactive({
  thoiGianMuonToiDa: 14,
  gioiHanSachMuon: 5,
  phiPhatTreHan: 5000,
  diemUyTinToiThieu: 50,
  soNgayGiaHan: 7,
  soLanGiaHanToiDa: 2
});

const saving = ref(false);
const notice = ref('');
const noticeType = ref('success');

const loadSettings = async () => {
  const { data } = await http.get('/settings');
  form.thoiGianMuonToiDa = data.thoiGianMuonToiDa;
  form.gioiHanSachMuon = data.gioiHanSachMuon;
  form.phiPhatTreHan = data.phiPhatTreHan;
  form.diemUyTinToiThieu = data.diemUyTinToiThieu;
  form.soNgayGiaHan = data.soNgayGiaHan;
  form.soLanGiaHanToiDa = data.soLanGiaHanToiDa;
};

const saveSettings = async () => {
  saving.value = true;
  notice.value = '';
  try {
    const { data } = await http.put('/settings', form);
    noticeType.value = 'success';
    notice.value = data.message;
  } catch (error) {
    noticeType.value = 'error';
    notice.value = error.response?.data?.message || 'Lỗi khi lưu cài đặt.';
  } finally {
    saving.value = false;
  }
};

onMounted(loadSettings);
</script>
