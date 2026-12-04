<template>
  <div class="space-y-6">
    <h1 class="text-xl font-bold border-b border-[#DEC9AE] pb-3">Hồ sơ Quản trị viên</h1>

    <!-- Thẻ thông tin tóm tắt + Avatar -->
    <section class="biscuit-panel p-5 flex items-center gap-4 max-w-3xl mx-auto">
      <div class="w-16 h-16 rounded-full border border-[#DEC9AE] bg-[#FFFDF9] overflow-hidden flex items-center justify-center shrink-0">
        <img
          v-if="avatarPreview || auth.user?.HinhAnh"
          :src="avatarPreview || auth.user?.HinhAnh"
          alt="Admin Avatar"
          class="w-full h-full object-cover"
        />
        <span v-else class="text-lg font-bold text-[#785531]">AD</span>
      </div>
      <div class="space-y-1">
        <div class="text-lg font-semibold">{{ auth.user?.HoTenNV }}</div>
        <div class="text-xs text-[#715842]">
          {{ auth.user?.ChucVu }} • SĐT: {{ auth.user?.SoDienThoai }}
        </div>
        <label class="inline-block text-xs text-[#785531] underline cursor-pointer">
          Đổi ảnh đại diện
          <input type="file" accept="image/*" class="hidden" @change="onAvatarSelect" />
        </label>
      </div>
    </section>

    <!-- Thông báo -->
    <div
      v-if="notice"
      class="max-w-3xl mx-auto px-4 py-2.5 rounded border text-sm"
      :class="
        noticeType === 'error'
          ? 'bg-[#F3D9D4] border-[#DFB3AB] text-[#8A2E26]'
          : 'bg-[#E2EDD9] border-[#BBD0AA] text-[#2F5B27]'
      "
    >
      {{ notice }}
    </div>

    <!-- Khung gộp 2 chức năng với thanh chuyển Tab -->
    <section class="biscuit-card max-w-3xl mx-auto overflow-hidden">
      <!-- Thanh Tab chuyển đổi -->
      <div class="flex border-b border-[#DEC9AE] bg-[#EFE0CA]/60">
        <button
          type="button"
          @click="switchTab('profile')"
          class="flex-1 py-3 px-4 text-sm font-semibold text-center transition-colors cursor-pointer border-b-2"
          :class="
            activeTab === 'profile'
              ? 'bg-[#FFFDF9] text-[#3E2C1C] border-[#B88B58]'
              : 'text-[#715842] border-transparent hover:bg-[#EFE0CA]'
          "
        >
          Chỉnh sửa thông tin
        </button>
        <button
          type="button"
          @click="switchTab('password')"
          class="flex-1 py-3 px-4 text-sm font-semibold text-center transition-colors cursor-pointer border-b-2"
          :class="
            activeTab === 'password'
              ? 'bg-[#FFFDF9] text-[#3E2C1C] border-[#B88B58]'
              : 'text-[#715842] border-transparent hover:bg-[#EFE0CA]'
          "
        >
          Đổi mật khẩu
        </button>
      </div>

      <!-- Nội dung Tab 1: Chỉnh sửa thông tin -->
      <form v-if="activeTab === 'profile'" @submit.prevent="saveProfile" class="p-5 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Họ và tên</label>
            <input v-model="form.HoTenNV" type="text" required class="biscuit-input w-full px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Chức vụ</label>
            <input v-model="form.ChucVu" type="text" required class="biscuit-input w-full px-3 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Địa chỉ</label>
          <input v-model="form.DiaChi" type="text" class="biscuit-input w-full px-3 py-2 text-sm" />
        </div>
        <div class="flex justify-end pt-1">
          <button type="submit" class="biscuit-btn-primary px-4 py-2 text-sm">Lưu thông tin</button>
        </div>
      </form>

      <!-- Nội dung Tab 2: Đổi mật khẩu -->
      <form v-else @submit.prevent="savePassword" class="p-5 space-y-4">
        <div>
          <label class="block text-sm font-medium mb-1">Mật khẩu hiện tại</label>
          <input v-model="pwd.matKhauCu" type="password" required class="biscuit-input w-full px-3 py-2 text-sm" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Mật khẩu mới</label>
            <input v-model="pwd.matKhauMoi" type="password" required class="biscuit-input w-full px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Xác nhận mật khẩu mới</label>
            <input v-model="pwd.xacNhanMatKhauMoi" type="password" required class="biscuit-input w-full px-3 py-2 text-sm" />
          </div>
        </div>
        <div class="flex justify-end pt-1">
          <button type="submit" class="biscuit-btn-primary px-4 py-2 text-sm">Cập nhật mật khẩu</button>
        </div>
      </form>
    </section>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import http from '../../api/http';
import { useAuthStore } from '../../stores/auth';

const auth = useAuthStore();
const activeTab = ref('profile');

const form = reactive({
  HoTenNV: '',
  ChucVu: '',
  DiaChi: ''
});
const pwd = reactive({
  matKhauCu: '',
  matKhauMoi: '',
  xacNhanMatKhauMoi: ''
});
const avatarFile = ref(null);
const avatarPreview = ref('');
const notice = ref('');
const noticeType = ref('success');

const switchTab = (tab) => {
  activeTab.value = tab;
  notice.value = '';
};

const onAvatarSelect = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  avatarFile.value = file;
  avatarPreview.value = URL.createObjectURL(file);
  activeTab.value = 'profile';
};

const saveProfile = async () => {
  notice.value = '';
  try {
    const fd = new FormData();
    fd.append('HoTenNV', form.HoTenNV);
    fd.append('ChucVu', form.ChucVu);
    fd.append('DiaChi', form.DiaChi);
    if (avatarFile.value) fd.append('HinhAnh', avatarFile.value);
    const { data } = await http.put('/auth/profile', fd);
    auth.setUser(data.user);
    avatarFile.value = null;
    noticeType.value = 'success';
    notice.value = data.message;
  } catch (error) {
    noticeType.value = 'error';
    notice.value = error.response?.data?.message || 'Cập nhật thất bại.';
  }
};

const savePassword = async () => {
  notice.value = '';
  try {
    const { data } = await http.put('/auth/change-password', pwd);
    noticeType.value = 'success';
    notice.value = data.message;
    pwd.matKhauCu = '';
    pwd.matKhauMoi = '';
    pwd.xacNhanMatKhauMoi = '';
  } catch (error) {
    noticeType.value = 'error';
    notice.value = error.response?.data?.message || 'Đổi mật khẩu thất bại.';
  }
};

onMounted(async () => {
  await auth.fetchMe();
  if (auth.user) {
    form.HoTenNV = auth.user.HoTenNV || '';
    form.ChucVu = auth.user.ChucVu || '';
    form.DiaChi = auth.user.DiaChi || '';
  }
});
</script>