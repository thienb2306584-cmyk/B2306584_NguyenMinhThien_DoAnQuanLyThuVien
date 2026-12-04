<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-[#DEC9AE] pb-3">
      <h1 class="text-xl font-bold">Quản lý kho sách</h1>
      <div class="flex flex-wrap gap-2">
        <button type="button" @click="exportExcel" class="bg-emerald-300 hover:bg-emerald-400 rounded border border-emerald-500 px-3 py-1.5 text-sm">
          Xuất Excel
        </button>
        <button
          type="button"
          @click="openCreate"
          class="biscuit-btn-primary inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-1.5 text-sm"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="w-4 h-4 shrink-0"
          >
            <path d="M5 12h14" />
            <path d="M12 5v14" />
          </svg>
          <span>Thêm sách mới</span>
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

    <div class="flex flex-wrap gap-2">
      <input
        v-model="search"
        type="text"
        placeholder="Tìm theo tên sách hoặc tác giả..."
        class="biscuit-input px-3 py-2 text-sm flex-1 min-w-[220px]"
        @input="loadBooks"
      />
      <button type="button" @click="loadBooks" class="biscuit-btn-secondary inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-1.5 text-sm">
       <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 lucide lucide-search-icon lucide-search"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg>Tìm kiếm
      </button>
    </div>

    <div class="biscuit-card overflow-x-auto">
      <table class="w-full text-sm text-left">
        <thead class="bg-[#EFE0CA] border-b border-[#DEC9AE] text-xs uppercase text-[#533B22]">
          <tr>
            <th class="px-4 py-3">Sách</th>
            <th class="px-4 py-3">Tác giả</th>
            <th class="px-4 py-3">NXB / Thể loại</th>
            <th class="px-4 py-3">Đơn giá</th>
            <th class="px-4 py-3">Còn / Tổng</th>
            <th class="px-4 py-3">Trạng thái</th>
            <th class="px-4 py-3 text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[#DEC9AE]">
          <tr v-for="book in books" :key="book._id">
            <td class="px-4 py-3">
              <div class="flex items-center gap-3">
                <BookCover :src="book.HinhAnh" :title="book.TenSach" box-class="w-10 h-14 rounded" />
                <div>
                  <div class="font-medium">{{ book.TenSach }}</div>
                  <div class="text-xs text-[#715842]">Năm XB: {{ book.NamXuatBan || '-' }}</div>
                </div>
              </div>
            </td>
            <td class="px-4 py-3">{{ book.TacGia }}</td>
            <td class="px-4 py-3 text-xs">
              <div>{{ book.MaNXB?.TenNXB || '-' }}</div>
              <div class="text-[#715842]">{{ book.MaLoai?.TenLoai || '-' }}</div>
            </td>
            <td class="px-4 py-3">{{ formatCurrency(book.DonGia) }}</td>
            <td class="px-4 py-3">{{ book.SoQuyenConLai }} / {{ book.SoQuyen }}</td>
            <td class="px-4 py-3">
              <span
                class="text-xs px-2 py-0.5 rounded border"
                :class="
                  book.TrangThai
                    ? 'bg-[#E2EDD9] text-[#2F5B27] border-[#BBD0AA]'
                    : 'bg-[#F3D9D4] text-[#8A2E26] border-[#DFB3AB]'
                "
              >
                {{ book.TrangThai ? 'Hiển thị' : 'Đang ẩn' }}
              </span>
            </td>
            <td class="px-4 py-3 text-right space-x-2 whitespace-nowrap">
              <button type="button" @click="openEdit(book)" class="text-xs text-[#785531] hover:underline">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 lucide lucide-pen-icon lucide-pen"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/></svg>
              </button>
              <button type="button" @click="toggleBook(book._id)" class="text-xs text-[#533B22] hover:underline">
                <svg v-if="!book.TrangThai" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                    <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
              </button>
              <button type="button" @click="removeBook(book._id)" class="text-xs text-[#8A2E26] hover:underline">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 lucide lucide-trash-icon lucide-trash"><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50 !mt-0">
      <div class="biscuit-card max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-[#DEC9AE] pb-2">
          <h2 class="text-lg font-bold">{{ editingId ? 'Chỉnh sửa thông tin sách' : 'Thêm sách mới' }}</h2>
          <button type="button" @click="showModal = false" class="text-sm text-[#715842]">Đóng</button>
        </div>

        <div
          v-if="modalError"
          class="px-3 py-2 rounded border bg-[#F3D9D4] border-[#DFB3AB] text-[#8A2E26] text-sm"
        >
          {{ modalError }}
        </div>

        <form @submit.prevent="saveBook" class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-medium mb-1">Tên sách *</label>
              <input v-model="form.TenSach" type="text" required class="biscuit-input w-full px-3 py-2 text-sm" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Tác giả *</label>
              <input v-model="form.TacGia" type="text" required class="biscuit-input w-full px-3 py-2 text-sm" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Nhà xuất bản *</label>
              <select v-model="form.MaNXB" required class="biscuit-input w-full px-3 py-2 text-sm">
                <option value="">-- Chọn nhà xuất bản --</option>
                <option v-for="pub in publishers" :key="pub._id" :value="pub._id">
                  {{ pub.TenNXB }}
                </option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Thể loại *</label>
              <select v-model="form.MaLoai" required class="biscuit-input w-full px-3 py-2 text-sm">
                <option value="">-- Chọn thể loại --</option>
                <option v-for="cat in categories" :key="cat._id" :value="cat._id">
                  {{ cat.TenLoai }}
                </option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Đơn giá (VNĐ) *</label>
              <input v-model.number="form.DonGia" type="number" min="0" required class="biscuit-input w-full px-3 py-2 text-sm" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Tổng số quyển *</label>
              <input v-model.number="form.SoQuyen" type="number" min="0" required class="biscuit-input w-full px-3 py-2 text-sm" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Năm xuất bản</label>
              <input v-model.number="form.NamXuatBan" type="number" class="biscuit-input w-full px-3 py-2 text-sm" />
            </div>
            <div>
              <label class="block text-sm font-medium mb-1">Trạng thái</label>
              <select v-model="form.TrangThai" class="biscuit-input w-full px-3 py-2 text-sm">
                <option :value="true">Đang hiển thị</option>
                <option :value="false">Ẩn</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">Mô tả</label>
            <textarea v-model="form.MoTa" rows="3" class="biscuit-input w-full p-2.5 text-sm"></textarea>
          </div>

          <div>
            <label class="block text-sm font-medium mb-1">Ảnh bìa sách</label>
            <input type="file" accept="image/*" @change="onFileSelect" class="text-sm" />
            <div v-if="previewUrl || existingImage" class="mt-2">
              <img :src="previewUrl || existingImage" alt="Preview" class="w-20 h-28 object-cover rounded border border-[#DEC9AE]" />
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="showModal = false" class="biscuit-btn-secondary px-4 py-2 text-sm">
              Hủy
            </button>
            <button type="submit" :disabled="saving" class="biscuit-btn-primary px-4 py-2 text-sm">
              {{ saving ? 'Đang lưu...' : 'Lưu thông tin' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import http from '../../api/http';
import { formatCurrency } from '../../utils/format';
import BookCover from '../../components/BookCover.vue';

const books = ref([]);
const publishers = ref([]);
const categories = ref([]);
const search = ref('');
const notice = ref('');
const noticeType = ref('success');

const showModal = ref(false);
const editingId = ref('');
const modalError = ref('');
const saving = ref(false);
const fileInput = ref(null);
const previewUrl = ref('');
const existingImage = ref('');

const form = reactive({
  TenSach: '',
  TacGia: '',
  MaNXB: '',
  MaLoai: '',
  DonGia: 0,
  SoQuyen: 1,
  NamXuatBan: 2024,
  MoTa: '',
  TrangThai: true
});

const loadBooks = async () => {
  const { data } = await http.get('/books', {
    params: { includeHidden: 'true', search: search.value.trim() || undefined }
  });
  books.value = data;
};

const openCreate = () => {
  editingId.value = '';
  modalError.value = '';
  fileInput.value = null;
  previewUrl.value = '';
  existingImage.value = '';
  form.TenSach = '';
  form.TacGia = '';
  form.MaNXB = '';
  form.MaLoai = '';
  form.DonGia = 0;
  form.SoQuyen = 1;
  form.NamXuatBan = new Date().getFullYear();
  form.MoTa = '';
  form.TrangThai = true;
  showModal.value = true;
};

const openEdit = (book) => {
  editingId.value = book._id;
  modalError.value = '';
  fileInput.value = null;
  previewUrl.value = '';
  existingImage.value = book.HinhAnh || '';
  form.TenSach = book.TenSach;
  form.TacGia = book.TacGia;
  form.MaNXB = book.MaNXB?._id || '';
  form.MaLoai = book.MaLoai?._id || '';
  form.DonGia = book.DonGia;
  form.SoQuyen = book.SoQuyen;
  form.NamXuatBan = book.NamXuatBan || '';
  form.MoTa = book.MoTa || '';
  form.TrangThai = book.TrangThai;
  showModal.value = true;
};

const onFileSelect = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  fileInput.value = file;
  previewUrl.value = URL.createObjectURL(file);
};

const saveBook = async () => {
  saving.value = true;
  modalError.value = '';
  try {
    const fd = new FormData();
    fd.append('TenSach', form.TenSach);
    fd.append('TacGia', form.TacGia);
    fd.append('MaNXB', form.MaNXB);
    fd.append('MaLoai', form.MaLoai);
    fd.append('DonGia', String(form.DonGia));
    fd.append('SoQuyen', String(form.SoQuyen));
    if (form.NamXuatBan) fd.append('NamXuatBan', String(form.NamXuatBan));
    fd.append('MoTa', form.MoTa);
    fd.append('TrangThai', String(form.TrangThai));
    if (fileInput.value) fd.append('HinhAnh', fileInput.value);

    if (editingId.value) {
      const { data } = await http.put(`/books/${editingId.value}`, fd);
      notice.value = data.message;
    } else {
      const { data } = await http.post('/books', fd);
      notice.value = data.message;
    }
    noticeType.value = 'success';
    showModal.value = false;
    await loadBooks();
  } catch (error) {
    modalError.value = error.response?.data?.message || 'Lỗi khi lưu thông tin sách.';
  } finally {
    saving.value = false;
  }
};

const toggleBook = async (id) => {
  const { data } = await http.patch(`/books/${id}/toggle`);
  noticeType.value = 'success';
  notice.value = data.message;
  await loadBooks();
};

const removeBook = async (id) => {
  try {
    const { data } = await http.delete(`/books/${id}`);
    noticeType.value = 'success';
    notice.value = data.message;
    await loadBooks();
  } catch (error) {
    noticeType.value = 'error';
    notice.value = error.response?.data?.message || 'Không thể xóa sách.';
  }
};

const exportExcel = async () => {
  const response = await http.get('/books/export/excel', { responseType: 'blob' });
  const url = URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'danh-muc-sach.xlsx');
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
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
