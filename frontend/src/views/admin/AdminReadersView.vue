<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEC9AE] pb-3">
      <h1 class="text-xl font-bold">Quản lý Độc giả</h1>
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

    <div class="flex gap-2">
      <input
        v-model="search"
        type="text"
        placeholder="Tìm kiếm tên nhà xuất bản..."
        class="biscuit-input px-3 py-2 text-sm flex-1"
        @keyup.enter="loadReaders"
      />
      <button
        type="button"
        @click="loadReaders"
        class="biscuit-btn-secondary inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-1.5 text-sm"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="w-4 h-4 shrink-0 lucide lucide-search-icon lucide-search"
        >
          <path d="m21 21-4.34-4.34" />
          <circle cx="11" cy="11" r="8" />
        </svg>
        <span>Tìm kiếm</span>
      </button>
    </div>

    <div class="biscuit-card overflow-x-auto">
      <table class="w-full text-sm text-left">
        <thead class="bg-[#EFE0CA] border-b border-[#DEC9AE] text-xs uppercase text-[#533B22]">
          <tr>
            <th class="px-4 py-3">Độc giả</th>
            <th class="px-4 py-3">Số điện thoại</th>
            <th class="px-4 py-3">Giới tính</th>
            <th class="px-4 py-3">Điểm uy tín</th>
            <th class="px-4 py-3">Trạng thái</th>
            <th class="px-4 py-3 text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#DEC9AE]">
          <tr v-for="reader in readers" :key="reader._id">
            <td class="px-4 py-3">
              <div class="font-medium">{{ reader.HoLot }} {{ reader.Ten }}</div>
              <div class="text-xs text-[#715842]">{{ reader.DiaChi || 'Chưa cập nhật địa chỉ' }}</div>
            </td>
            <td class="px-4 py-3">{{ reader.SoDienThoai }}</td>
            <td class="px-4 py-3">{{ reader.Phai || '-' }}</td>
            <td class="px-4 py-3">
              <span class="px-2 py-0.5 rounded border bg-[#FAF4EC] border-[#DEC9AE] text-xs font-medium">
                {{ reader.DiemUyTin }} điểm
              </span>
            </td>
            <td class="px-4 py-3">
              <span
                class="text-xs px-2 py-0.5 rounded border"
                :class="
                  reader.TrangThai
                    ? 'bg-[#E2EDD9] text-[#2F5B27] border-[#BBD0AA]'
                    : 'bg-[#F3D9D4] text-[#8A2E26] border-[#DFB3AB]'
                "
              >
                {{ reader.TrangThai ? 'Hoạt động' : 'Đã khóa' }}
              </span>
            </td>
            <td class="px-4 py-3 text-right space-x-2 whitespace-nowrap">
              <button type="button" @click="openEdit(reader)" class="text-xs text-[#785531] hover:underline">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 lucide lucide-pen-icon lucide-pen"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/></svg>
              </button>
              <button type="button" @click="toggleStatus(reader._id)" class="text-xs text-[#533B22] hover:underline">
                <svg v-if ='reader.TrangThai' xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 lucide lucide-lock-icon lucide-lock"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 lucide lucide-lock-open-icon lucide-lock-open"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>
              </button>
              <button type="button" @click="removeReader(reader._id)" class="text-xs text-[#8A2E26] hover:underline">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 lucide lucide-trash-icon lucide-trash"><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50 !mt-0">
      <div class="biscuit-card max-w-lg w-full p-5 space-y-4">
        <h2 class="text-base font-bold">Chỉnh sửa thông tin Độc giả</h2>
        <form @submit.prevent="saveReader" class="space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium mb-1">Họ lót *</label>
              <input v-model="form.HoLot" type="text" required class="biscuit-input w-full px-3 py-2 text-sm" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Tên *</label>
              <input v-model="form.Ten" type="text" required class="biscuit-input w-full px-3 py-2 text-sm" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Giới tính</label>
              <select v-model="form.Phai" class="biscuit-input w-full px-3 py-2 text-sm">
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
                <option value="Khác">Khác</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Điểm uy tín (0-100)</label>
              <input v-model.number="form.DiemUyTin" type="number" min="0" max="100" class="biscuit-input w-full px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Địa chỉ</label>
            <input v-model="form.DiaChi" type="text" class="biscuit-input w-full px-3 py-2 text-sm" />
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="showModal = false" class="biscuit-btn-secondary px-4 py-1.5 text-sm">
              Hủy
            </button>
            <button type="submit" class="biscuit-btn-primary px-4 py-1.5 text-sm">Lưu thay đổi</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import http from '../../api/http';

const readers = ref([]);
const search = ref('');
const notice = ref('');
const noticeType = ref('success');
const showModal = ref(false);
const editingId = ref('');

const form = reactive({
  HoLot: '',
  Ten: '',
  Phai: 'Nam',
  DiaChi: '',
  DiemUyTin: 100
});

const loadReaders = async () => {
  const { data } = await http.get('/readers', {
    params: { search: search.value.trim() || undefined }
  });
  readers.value = data;
};

const openEdit = (reader) => {
  editingId.value = reader._id;
  form.HoLot = reader.HoLot;
  form.Ten = reader.Ten;
  form.Phai = reader.Phai || 'Nam';
  form.DiaChi = reader.DiaChi || '';
  form.DiemUyTin = reader.DiemUyTin;
  showModal.value = true;
};

const saveReader = async () => {
  try {
    const { data } = await http.put(`/readers/${editingId.value}`, form);
    noticeType.value = 'success';
    notice.value = data.message;
    showModal.value = false;
    await loadReaders();
  } catch (error) {
    noticeType.value = 'error';
    notice.value = error.response?.data?.message || 'Cập nhật thất bại.';
  }
};

const toggleStatus = async (id) => {
  const { data } = await http.patch(`/readers/${id}/toggle`);
  noticeType.value = 'success';
  notice.value = data.message;
  await loadReaders();
};

const removeReader = async (id) => {
  try {
    const { data } = await http.delete(`/readers/${id}`);
    noticeType.value = 'success';
    notice.value = data.message;
    await loadReaders();
  } catch (error) {
    noticeType.value = 'error';
    notice.value = error.response?.data?.message || 'Không thể xóa độc giả.';
  }
};

onMounted(loadReaders);
</script>
