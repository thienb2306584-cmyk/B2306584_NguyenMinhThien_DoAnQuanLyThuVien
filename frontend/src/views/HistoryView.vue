<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEC9AE] pb-3">
      <h1 class="text-xl font-bold">Lịch sử mượn trả sách</h1>
      <button type="button" @click="loadBorrows" class="biscuit-btn-secondary px-3 py-1.5 text-xs">
        Làm mới
      </button>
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

    <div class="flex flex-wrap gap-2">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        @click="activeTab = tab.key"
        class="px-3 py-1.5 rounded text-sm border"
        :class="
          activeTab === tab.key
            ? 'bg-[#B88B58] text-[#FFFDF9] border-[#9A7042]'
            : 'bg-[#F5E9D8] text-[#3E2C1C] border-[#DEC9AE] hover:bg-[#EFE0CA]'
        "
      >
        {{ tab.label }} ({{ tab.count }})
      </button>
    </div>

    <div v-if="loading" class="biscuit-card p-6 text-sm text-[#715842]">
      Đang tải lịch sử mượn...
    </div>

    <div v-else-if="filteredBorrows.length === 0" class="biscuit-card p-6 text-sm text-[#715842]">
      Không có phiếu mượn nào trong mục này.
    </div>

    <div v-else class="biscuit-card overflow-x-auto">
      <table class="w-full text-sm text-left">
        <thead class="bg-[#EFE0CA] border-b border-[#DEC9AE] text-xs uppercase text-[#533B22]">
          <tr>
            <th class="px-4 py-3">Mã phiếu</th>
            <th class="px-4 py-3">Sách</th>
            <th class="px-4 py-3">Ngày mượn</th>
            <th class="px-4 py-3">Hạn trả</th>
            <th class="px-4 py-3">Ngày trả</th>
            <th class="px-4 py-3">Trạng thái</th>
            <th class="px-4 py-3">Tiền phạt</th>
            <th class="px-4 py-3 text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#DEC9AE]">
          <tr v-for="item in filteredBorrows" :key="item._id">
            <td class="px-4 py-3 font-mono text-xs">#{{ item._id.slice(-6).toUpperCase() }}</td>
            <td class="px-4 py-3">
              <div class="font-medium">{{ item.MaSach?.TenSach || 'Sách đã xóa' }}</div>
              <div class="text-xs text-[#715842]">{{ item.MaSach?.TacGia || '' }}</div>
            </td>
            <td class="px-4 py-3 text-xs">
              {{ item.NgayMuon ? formatDate(item.NgayMuon) : formatDate(item.createdAt) }}
            </td>
            <td class="px-4 py-3 text-xs">{{ formatDate(item.NgayTraDuKien) }}</td>
            <td class="px-4 py-3 text-xs">{{ formatDate(item.NgayTra) }}</td>
            <td class="px-4 py-3">
              <span
                class="text-xs px-2 py-0.5 rounded border inline-block"
                :class="borrowStatusClass(item.TrangThai)"
              >
                {{ borrowStatusLabel(item.TrangThai) }}
              </span>
              <div v-if="item.TrangThai === 'DANG_MUON' && item.soNgayTre > 0" class="text-[11px] text-[#8A2E26] mt-1">
                Quá hạn {{ item.soNgayTre }} ngày
              </div>
              <div
                v-if="item.TrangThaiGiaHan !== 'KHONG'"
                class="text-[11px] text-[#715842] mt-1"
              >
                {{ renewalStatusLabel(item.TrangThaiGiaHan) }}
              </div>
            </td>
            <td class="px-4 py-3 text-xs">
              <template v-if="item.tienPhatTamTinh > 0">
                <div class="font-semibold text-[#8A2E26]">
                  {{ formatCurrency(item.tienPhatTamTinh) }}
                </div>
                <div v-if="item.TrangThai === 'DA_TRA'" class="text-[11px] text-[#715842]">
                  {{ item.DaThanhToanPhat ? 'Đã đóng' : 'Chưa đóng' }}
                </div>
              </template>
              <span v-else>-</span>
            </td>
            <td class="px-4 py-3 text-right space-x-2">
              <button
                v-if="item.TrangThai === 'CHO_DUYET'"
                type="button"
                @click="cancelBorrow(item._id)"
                class="text-xs px-2.5 py-1 rounded border border-[#DFB3AB] bg-[#F3D9D4] text-[#8A2E26]"
              >
                Hủy phiếu
              </button>
              <button
                v-if="canRenew(item)"
                type="button"
                @click="renewBorrow(item._id)"
                class="text-xs px-2.5 py-1 rounded biscuit-btn-secondary"
              >
                Xin gia hạn
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import http from '../api/http';
import {
  formatDate,
  formatCurrency,
  borrowStatusLabel,
  borrowStatusClass,
  renewalStatusLabel
} from '../utils/format';

const borrows = ref([]);
const loading = ref(true);
const activeTab = ref('ALL');
const notice = ref('');
const noticeType = ref('success');
const settings = ref({ soLanGiaHanToiDa: 2 });

const tabs = computed(() => [
  { key: 'ALL', label: 'Tất cả', count: borrows.value.length },
  {
    key: 'CHO_DUYET',
    label: 'Chờ duyệt',
    count: borrows.value.filter((b) => b.TrangThai === 'CHO_DUYET').length
  },
  {
    key: 'DANG_MUON',
    label: 'Đang mượn',
    count: borrows.value.filter((b) => b.TrangThai === 'DANG_MUON').length
  },
  {
    key: 'QUA_HAN',
    label: 'Quá hạn',
    count: borrows.value.filter((b) => b.TrangThai === 'DANG_MUON' && b.soNgayTre > 0).length
  },
  {
    key: 'DA_TRA',
    label: 'Đã trả',
    count: borrows.value.filter((b) => b.TrangThai === 'DA_TRA').length
  },
  {
    key: 'DA_HUY',
    label: 'Đã hủy',
    count: borrows.value.filter((b) => b.TrangThai === 'DA_HUY').length
  }
]);

const filteredBorrows = computed(() => {
  if (activeTab.value === 'ALL') return borrows.value;
  if (activeTab.value === 'QUA_HAN') {
    return borrows.value.filter((b) => b.TrangThai === 'DANG_MUON' && b.soNgayTre > 0);
  }
  return borrows.value.filter((b) => b.TrangThai === activeTab.value);
});

const canRenew = (item) => {
  return (
    item.TrangThai === 'DANG_MUON' &&
    item.soNgayTre === 0 &&
    item.TrangThaiGiaHan !== 'CHO_DUYET_GIA_HAN' &&
    item.SoLanGiaHan < settings.value.soLanGiaHanToiDa
  );
};

const loadBorrows = async () => {
  loading.value = true;
  try {
    const [borrowRes, settingRes] = await Promise.all([
      http.get('/borrows/my'),
      http.get('/settings')
    ]);
    borrows.value = borrowRes.data;
    settings.value = settingRes.data;
  } finally {
    loading.value = false;
  }
};

const cancelBorrow = async (id) => {
  try {
    const { data } = await http.patch(`/borrows/${id}/cancel`);
    noticeType.value = 'success';
    notice.value = data.message;
    await loadBorrows();
  } catch (error) {
    noticeType.value = 'error';
    notice.value = error.response?.data?.message || 'Không thể hủy phiếu.';
  }
};

const renewBorrow = async (id) => {
  try {
    const { data } = await http.patch(`/borrows/${id}/renew`);
    noticeType.value = 'success';
    notice.value = data.message;
    await loadBorrows();
  } catch (error) {
    noticeType.value = 'error';
    notice.value = error.response?.data?.message || 'Không thể gửi yêu cầu gia hạn.';
  }
};

onMounted(loadBorrows);
</script>
