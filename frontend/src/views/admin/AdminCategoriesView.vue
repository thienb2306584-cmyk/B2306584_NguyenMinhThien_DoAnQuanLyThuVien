<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEC9AE] pb-3">
      <h1 class="text-xl font-bold">Quản lý thể loại sách</h1>
      <button type="button" @click="openCreate" class="biscuit-btn-primary px-4 py-1.5 text-sm">
        + Thêm thể loại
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

    <div class="biscuit-card overflow-x-auto">
      <table class="w-full text-sm text-left">
        <thead class="bg-[#EFE0CA] border-b border-[#DEC9AE] text-xs uppercase text-[#533B22]">
          <tr>
            <th class="px-4 py-3">STT</th>
            <th class="px-4 py-3">Tên thể loại</th>
            <th class="px-4 py-3">Mô tả</th>
            <th class="px-4 py-3 text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#DEC9AE]">
          <tr v-for="(cat, idx) in categories" :key="cat._id">
            <td class="px-4 py-3">{{ idx + 1 }}</td>
            <td class="px-4 py-3 font-medium">{{ cat.TenLoai }}</td>
            <td class="px-4 py-3 text-[#715842]">{{ cat.MoTa || '-' }}</td>
            <td class="px-4 py-3 text-right space-x-3">
              <button type="button" @click="openEdit(cat)" class="text-xs text-[#785531] hover:underline">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 lucide lucide-pen-icon lucide-pen"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/></svg>
              </button>
              <button type="button" @click="removeCategory(cat._id)" class="text-xs text-[#8A2E26] hover:underline">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 lucide lucide-trash-icon lucide-trash"><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50 !mt-0">
      <div class="biscuit-card max-w-md w-full p-5 space-y-4">
        <h2 class="text-base font-bold">{{ editingId ? 'Cập nhật thể loại' : 'Thêm thể loại mới' }}</h2>
        <div
          v-if="modalError"
          class="px-3 py-2 rounded border bg-[#F3D9D4] border-[#DFB3AB] text-[#8A2E26] text-sm"
        >
          {{ modalError }}
        </div>
        <form @submit.prevent="saveCategory" class="space-y-3">
          <div>
            <label class="block text-sm font-medium mb-1">Tên thể loại *</label>
            <input v-model="form.TenLoai" type="text" required class="biscuit-input w-full px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Mô tả</label>
            <textarea v-model="form.MoTa" rows="3" class="biscuit-input w-full p-2.5 text-sm"></textarea>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="showModal = false" class="biscuit-btn-secondary px-4 py-1.5 text-sm">
              Hủy
            </button>
            <button type="submit" class="biscuit-btn-primary px-4 py-1.5 text-sm">Lưu</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import http from '../../api/http';

const categories = ref([]);
const notice = ref('');
const noticeType = ref('success');
const showModal = ref(false);
const editingId = ref('');
const modalError = ref('');

const form = reactive({
  TenLoai: '',
  MoTa: ''
});

const loadCategories = async () => {
  const { data } = await http.get('/categories');
  categories.value = data;
};

const openCreate = () => {
  editingId.value = '';
  modalError.value = '';
  form.TenLoai = '';
  form.MoTa = '';
  showModal.value = true;
};

const openEdit = (cat) => {
  editingId.value = cat._id;
  modalError.value = '';
  form.TenLoai = cat.TenLoai;
  form.MoTa = cat.MoTa || '';
  showModal.value = true;
};

const saveCategory = async () => {
  modalError.value = '';
  try {
    if (editingId.value) {
      const { data } = await http.put(`/categories/${editingId.value}`, form);
      notice.value = data.message;
    } else {
      const { data } = await http.post('/categories', form);
      notice.value = data.message;
    }
    noticeType.value = 'success';
    showModal.value = false;
    await loadCategories();
  } catch (error) {
    modalError.value = error.response?.data?.message || 'Lỗi khi lưu thể loại.';
  }
};

const removeCategory = async (id) => {
  try {
    const { data } = await http.delete(`/categories/${id}`);
    noticeType.value = 'success';
    notice.value = data.message;
    await loadCategories();
  } catch (error) {
    noticeType.value = 'error';
    notice.value = error.response?.data?.message || 'Không thể xóa thể loại.';
  }
};

onMounted(loadCategories);
</script>
