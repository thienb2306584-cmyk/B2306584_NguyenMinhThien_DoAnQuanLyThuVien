<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEC9AE] pb-3">
      <h1 class="text-xl font-bold">Quản lý Mượn / Trả Sách</h1>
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

    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          @click="activeTab = tab.key"
          class="px-3 py-1.5 rounded text-xs font-medium border"
          :class="
            activeTab === tab.key
              ? 'bg-[#B88B58] text-[#FFFDF9] border-[#9A7042]'
              : 'bg-[#F5E9D8] text-[#3E2C1C] border-[#DEC9AE] hover:bg-[#EFE0CA]'
          "
        >
          {{ tab.label }} ({{ tab.count }})
        </button>
      </div>

      <input
        v-model="search"
        type="text"
        placeholder="Tìm mã phiếu, độc giả, sách..."
        class="biscuit-input px-3 py-1.5 text-sm w-full sm:w-64"
        @input="loadBorrows"
      />
    </div>

    <div class="biscuit-card overflow-x-auto">
      <table class="w-full text-sm text-left">
        <thead class="bg-[#EFE0CA] border-b border-[#DEC9AE] text-xs uppercase text-[#533B22]">
          <tr>
            <th class="px-4 py-3">Mã phiếu</th>
            <th class="px-4 py-3">Độc giả</th>
            <th class="px-4 py-3">Sách mượn</th>
            <th class="px-4 py-3">Hạn trả / Ngày trả</th>
            <th class="px-4 py-3">Trạng thái / Phạt</th>
            <th class="px-4 py-3 text-right">Xử lý</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#DEC9AE]">
          <tr v-for="item in filteredBorrows" :key="item._id">
            <td class="px-4 py-3 font-mono text-xs">#{{ item._id.slice(-6).toUpperCase() }}</td>
            <td class="px-4 py-3">
              <div class="font-medium">
                {{ item.MaDocGia ? `${item.MaDocGia.HoLot} ${item.MaDocGia.Ten}` : '-' }}
              </div>
              <div class="text-xs text-[#715842]">{{ item.MaDocGia?.SoDienThoai || '' }}</div>
            </td>
            <td class="px-4 py-3">
              <div class="font-medium">{{ item.MaSach?.TenSach || 'Sách đã xóa' }}</div>
              <div class="text-xs text-[#715842]">{{ item.MaSach?.TacGia || '' }}</div>
            </td>
            <td class="px-4 py-3 text-xs">
              <div v-if="item.NgayTraDuKien">Hạn: {{ formatDate(item.NgayTraDuKien) }}</div>
              <div v-else class="text-[#715842]">Chưa duyệt</div>
              <div v-if="item.NgayTra" class="text-[#2F5B27]">Đã trả: {{ formatDate(item.NgayTra) }}</div>
            </td>
            <td class="px-4 py-3">
              <span
                class="text-xs px-2 py-0.5 rounded border inline-block"
                :class="borrowStatusClass(item.TrangThai)"
              >
                {{ borrowStatusLabel(item.TrangThai) }}
              </span>
              <div v-if="item.TrangThaiGiaHan === 'CHO_DUYET_GIA_HAN'" class="text-[11px] text-[#7C5819] mt-1">
                Xin gia hạn
              </div>
              <div v-if="item.tienPhatTamTinh > 0" class="text-xs text-[#8A2E26] font-semibold mt-1">
                Phạt: {{ formatCurrency(item.tienPhatTamTinh) }}
                <span v-if="item.TrangThai === 'DA_TRA'" class="font-normal">
                  ({{ item.DaThanhToanPhat ? 'Đã đóng' : 'Chưa đóng' }})
                </span>
              </div>
            </td>
            <td class="px-4 py-3 text-right space-x-2 whitespace-nowrap">
              <template v-if="item.TrangThai === 'CHO_DUYET'">
                <button
                  type="button"
                  @click="approve(item._id)"
                  class="text-xs px-2.5 py-1 rounded biscuit-btn-primary"
                >
                  Duyệt
                </button>
                <button
                  type="button"
                  @click="reject(item._id)"
                  class="text-xs px-2.5 py-1 rounded border border-[#DFB3AB] bg-[#F3D9D4] text-[#8A2E26]"
                >
                  Từ chối
                </button>
              </template>

              <template v-else-if="item.TrangThai === 'DANG_MUON'">
                <button
                  type="button"
                  @click="confirmReturn(item._id)"
                  class="text-xs px-2.5 py-1 rounded biscuit-btn-primary"
                >
                  Nhận trả sách
                </button>
                <template v-if="item.TrangThaiGiaHan === 'CHO_DUYET_GIA_HAN'">
                  <button
                    type="button"
                    @click="handleRenew(item._id, 'approve')"
                    class="text-xs px-2.5 py-1 rounded biscuit-btn-secondary"
                  >
                    Duyệt gia hạn
                  </button>
                  <button
                    type="button"
                    @click="handleRenew(item._id, 'reject')"
                    class="text-xs px-2 py-1 rounded border border-[#DFB3AB] bg-[#F3D9D4] text-[#8A2E26]"
                  >
                    Từ chối GH
                  </button>
                </template>
              </template>

              <template v-else-if="item.TrangThai === 'DA_TRA' && item.TienPhat > 0 && !item.DaThanhToanPhat">
                <button
                  type="button"
                  @click="payFine(item._id)"
                  class="text-xs px-2.5 py-1 rounded biscuit-btn-secondary"
                >
                  Xác nhận đóng phạt
                </button>
              </template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import http from '../../api/http';
import {
  formatDate,
  formatCurrency,
  borrowStatusLabel,
  borrowStatusClass
} from '../../utils/format';

const borrows = ref([]);
const activeTab = ref('ALL');
const search = ref('');
const notice = ref('');
const noticeType = ref('success');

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
    key: 'RENEW',
    label: 'Chờ duyệt gia hạn',
    count: borrows.value.filter(
      (b) => b.TrangThai === 'DANG_MUON' && b.TrangThaiGiaHan === 'CHO_DUYET_GIA_HAN'
    ).length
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
  if (activeTab.value === 'RENEW') {
    return borrows.value.filter(
      (b) => b.TrangThai === 'DANG_MUON' && b.TrangThaiGiaHan === 'CHO_DUYET_GIA_HAN'
    );
  }
  return borrows.value.filter((b) => b.TrangThai === activeTab.value);
});

const loadBorrows = async () => {
  const { data } = await http.get('/borrows', {
    params: { search: search.value.trim() || undefined }
  });
  borrows.value = data;
};

const runAction = async (fn) => {
  try {
    const { data } = await fn();
    noticeType.value = 'success';
    notice.value = data.message;
    await loadBorrows();
  } catch (error) {
    noticeType.value = 'error';
    notice.value = error.response?.data?.message || 'Thao tác thất bại.';
  }
};

const approve = (id) => runAction(() => http.patch(`/borrows/${id}/approve`));
const reject = (id) => runAction(() => http.patch(`/borrows/${id}/reject`));
const handleRenew = (id, action) =>
  runAction(() => http.patch(`/borrows/${id}/handle-renewal`, { action }));
const confirmReturn = (id) => runAction(() => http.patch(`/borrows/${id}/return`));
const payFine = (id) => runAction(() => http.patch(`/borrows/${id}/pay-fine`));

onMounted(loadBorrows);
</script>
