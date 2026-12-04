<template>
  <div class="max-w-3xl mx-auto space-y-6">
    <h1 class="text-xl font-bold border-b border-[#DEC9AE] pb-3">Hồ sơ cá nhân Độc giả</h1>

    <!-- Thẻ thông tin tóm tắt + Avatar + Điểm uy tín -->
    <section class="biscuit-panel p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div class="flex items-center gap-4">
        <div class="w-16 h-16 rounded-full border border-[#DEC9AE] bg-[#FFFDF9] overflow-hidden flex items-center justify-center shrink-0">
          <img
            v-if="avatarPreview || auth.user?.HinhAnh"
            :src="avatarPreview || auth.user?.HinhAnh"
            alt="Avatar"
            class="w-full h-full object-cover"
          />
          <span v-else class="text-lg font-bold text-[#785531]">
            {{ auth.user?.Ten?.[0]?.toUpperCase() || 'Đ' }}
          </span>
        </div>
        <div class="space-y-1">
          <div class="text-lg font-semibold">{{ auth.displayName }}</div>
          <div class="text-xs text-[#715842]">SĐT: {{ auth.user?.SoDienThoai }}</div>
          <label class="inline-block text-xs text-[#785531] underline cursor-pointer">
            Đổi ảnh đại diện
            <input type="file" accept="image/*" class="hidden" @change="onAvatarSelect" />
          </label>
        </div>
      </div>

      <div class="w-full sm:w-56 space-y-1.5">
        <div class="flex items-center justify-between text-xs font-medium">
          <span>Điểm uy tín</span>
          <span>{{ auth.user?.DiemUyTin ?? 100 }} / 100</span>
        </div>
        <div class="w-full h-2.5 bg-[#EFE0CA] border border-[#DEC9AE] rounded overflow-hidden">
          <div
            class="h-full bg-[#B88B58]"
            :style="{ width: `${auth.user?.DiemUyTin ?? 100}%` }"
          ></div>
        </div>
        <div class="text-[11px] text-[#715842]">
          Trả sách đúng hạn để duy trì quyền mượn sách.
        </div>
      </div>
    </section>

    <!-- Thông báo chung theo tab đang chọn -->
    <div
      v-if="currentNotice"
      class="px-4 py-2.5 rounded border text-sm"
      :class="
        currentNoticeType === 'error'
          ? 'bg-[#F3D9D4] border-[#DFB3AB] text-[#8A2E26]'
          : 'bg-[#E2EDD9] border-[#BBD0AA] text-[#2F5B27]'
      "
    >
      {{ currentNotice }}
    </div>

    <!-- Khung gộp 2 chức năng với thanh chuyển Tab -->
    <section class="biscuit-card overflow-hidden">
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
          Cập nhật thông tin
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

      <!-- Nội dung Tab 1: Cập nhật thông tin -->
      <form v-if="activeTab === 'profile'" @submit.prevent="saveProfile" class="p-5 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Họ lót</label>
            <input v-model="profileForm.HoLot" type="text" required class="biscuit-input w-full px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Tên</label>
            <input v-model="profileForm.Ten" type="text" required class="biscuit-input w-full px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Giới tính</label>
            <div class="relative">
              <select
                v-model="profileForm.Phai"
                class="biscuit-input w-full appearance-none pl-3 pr-9 py-2 text-sm cursor-pointer"
              >
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
                <option value="Khác">Khác</option>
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
            <label class="block text-sm font-medium mb-1">Ngày sinh</label>
            <input v-model="profileForm.NgaySinh" type="date" class="biscuit-input w-full px-3 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Địa chỉ</label>
          <input v-model="profileForm.DiaChi" type="text" class="biscuit-input w-full px-3 py-2 text-sm" />
        </div>
        <div class="flex justify-end pt-1">
          <button type="submit" :disabled="savingProfile" class="biscuit-btn-primary px-4 py-2 text-sm">
            {{ savingProfile ? 'Đang lưu...' : 'Lưu thông tin' }}
          </button>
        </div>
      </form>

      <!-- Nội dung Tab 2: Đổi mật khẩu -->
      <form v-else @submit.prevent="savePassword" class="p-5 space-y-4">
        <div>
          <label class="block text-sm font-medium mb-1">Mật khẩu hiện tại</label>
          <input v-model="pwdForm.matKhauCu" type="password" required class="biscuit-input w-full px-3 py-2 text-sm" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Mật khẩu mới</label>
            <input v-model="pwdForm.matKhauMoi" type="password" required class="biscuit-input w-full px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Xác nhận mật khẩu mới</label>
            <input v-model="pwdForm.xacNhanMatKhauMoi" type="password" required class="biscuit-input w-full px-3 py-2 text-sm" />
          </div>
        </div>
        <div class="flex justify-end pt-1">
          <button type="submit" :disabled="savingPwd" class="biscuit-btn-primary px-4 py-2 text-sm">
            {{ savingPwd ? 'Đang cập nhật...' : 'Cập nhật mật khẩu' }}
          </button>
        </div>
      </form>
    </section>
  </div>
</template>

<script setup>
import { computed, reactive, ref, onMounted } from 'vue';
import http from '../api/http';
import { useAuthStore } from '../stores/auth';
import { formatDateInput } from '../utils/format';

const auth = useAuthStore();
const activeTab = ref('profile');

const profileForm = reactive({
  HoLot: '',
  Ten: '',
  Phai: 'Nam',
  NgaySinh: '',
  DiaChi: ''
});

const pwdForm = reactive({
  matKhauCu: '',
  matKhauMoi: '',
  xacNhanMatKhauMoi: ''
});

const avatarFile = ref(null);
const avatarPreview = ref('');
const savingProfile = ref(false);
const savingPwd = ref(false);
const profileNotice = ref('');
const profileNoticeType = ref('success');
const passwordNotice = ref('');
const passwordNoticeType = ref('success');

const currentNotice = computed(() =>
  activeTab.value === 'profile' ? profileNotice.value : passwordNotice.value
);

const currentNoticeType = computed(() =>
  activeTab.value === 'profile' ? profileNoticeType.value : passwordNoticeType.value
);

const switchTab = (tab) => {
  activeTab.value = tab;
  profileNotice.value = '';
  passwordNotice.value = '';
};

const syncFormFromUser = () => {
  if (!auth.user) return;
  profileForm.HoLot = auth.user.HoLot || '';
  profileForm.Ten = auth.user.Ten || '';
  profileForm.Phai = auth.user.Phai || 'Nam';
  profileForm.NgaySinh = formatDateInput(auth.user.NgaySinh);
  profileForm.DiaChi = auth.user.DiaChi || '';
};

const onAvatarSelect = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  avatarFile.value = file;
  avatarPreview.value = URL.createObjectURL(file);
  activeTab.value = 'profile';
};

const saveProfile = async () => {
  savingProfile.value = true;
  profileNotice.value = '';
  try {
    const fd = new FormData();
    fd.append('HoLot', profileForm.HoLot);
    fd.append('Ten', profileForm.Ten);
    fd.append('Phai', profileForm.Phai);
    fd.append('NgaySinh', profileForm.NgaySinh);
    fd.append('DiaChi', profileForm.DiaChi);
    if (avatarFile.value) {
      fd.append('HinhAnh', avatarFile.value);
    }
    const { data } = await http.put('/auth/profile', fd);
    auth.setUser(data.user);
    avatarFile.value = null;
    profileNoticeType.value = 'success';
    profileNotice.value = data.message;
  } catch (error) {
    profileNoticeType.value = 'error';
    profileNotice.value = error.response?.data?.message || 'Cập nhật thất bại.';
  } finally {
    savingProfile.value = false;
  }
};

const savePassword = async () => {
  savingPwd.value = true;
  passwordNotice.value = '';
  try {
    const { data } = await http.put('/auth/change-password', pwdForm);
    passwordNoticeType.value = 'success';
    passwordNotice.value = data.message;
    pwdForm.matKhauCu = '';
    pwdForm.matKhauMoi = '';
    pwdForm.xacNhanMatKhauMoi = '';
  } catch (error) {
    passwordNoticeType.value = 'error';
    passwordNotice.value = error.response?.data?.message || 'Đổi mật khẩu thất bại.';
  } finally {
    savingPwd.value = false;
  }
};

onMounted(async () => {
  await auth.fetchMe();
  syncFormFromUser();
});
</script>