<template>
  <div class="max-w-lg mx-auto biscuit-card p-6 space-y-5">
    <div class="space-y-1 border-b border-[#DEC9AE] pb-3">
      <h1 class="text-xl font-bold">Đăng ký tài khoản Độc giả</h1>
      <p class="text-xs text-[#715842]">Điền thông tin cá nhân để trở thành thành viên thư viện.</p>
    </div>

    <div
      v-if="errorMsg"
      class="px-3 py-2 rounded border bg-[#F3D9D4] border-[#DFB3AB] text-[#8A2E26] text-sm"
    >
      {{ errorMsg }}
    </div>

    <div
      v-if="successMsg"
      class="px-3 py-2 rounded border bg-[#E2EDD9] border-[#BBD0AA] text-[#2F5B27] text-sm"
    >
      {{ successMsg }}
    </div>

    <form @submit.prevent="handleRegister" class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-sm font-medium mb-1">Họ lót *</label>
          <input v-model="form.HoLot" type="text" required class="biscuit-input w-full px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Tên *</label>
          <input v-model="form.Ten" type="text" required class="biscuit-input w-full px-3 py-2 text-sm" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-sm font-medium mb-1">Số điện thoại *</label>
          <input v-model="form.SoDienThoai" type="text" required class="biscuit-input w-full px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Giới tính</label>
          <select v-model="form.Phai" class="biscuit-input w-full px-3 py-2 text-sm">
            <option value="Nam">Nam</option>
            <option value="Nữ">Nữ</option>
            <option value="Khác">Khác</option>
          </select>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-sm font-medium mb-1">Ngày sinh</label>
          <input v-model="form.NgaySinh" type="date" class="biscuit-input w-full px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Địa chỉ</label>
          <input v-model="form.DiaChi" type="text" class="biscuit-input w-full px-3 py-2 text-sm" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-sm font-medium mb-1">Mật khẩu *</label>
          <input
            v-model="form.MatKhau"
            type="password"
            required
            placeholder="Tối thiểu 6 ký tự"
            class="biscuit-input w-full px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Xác nhận mật khẩu *</label>
          <input
            v-model="form.XacNhanMatKhau"
            type="password"
            required
            class="biscuit-input w-full px-3 py-2 text-sm"
          />
        </div>
      </div>

      <button
        type="submit"
        :disabled="submitting"
        class="biscuit-btn-primary w-full py-2.5 text-sm"
      >
        {{ submitting ? 'Đang tạo tài khoản...' : 'Đăng ký' }}
      </button>
    </form>

    <div class="text-center text-sm text-[#715842] border-t border-[#DEC9AE] pt-3">
      Đã có tài khoản?
      <RouterLink to="/login" class="text-[#785531] font-medium hover:underline">
        Đăng nhập
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import http from '../api/http';

const router = useRouter();
const errorMsg = ref('');
const successMsg = ref('');
const submitting = ref(false);

const form = reactive({
  HoLot: '',
  Ten: '',
  SoDienThoai: '',
  Phai: 'Nam',
  NgaySinh: '',
  DiaChi: '',
  MatKhau: '',
  XacNhanMatKhau: ''
});

const handleRegister = async () => {
  errorMsg.value = '';
  successMsg.value = '';

  if (form.MatKhau !== form.XacNhanMatKhau) {
    errorMsg.value = 'Mật khẩu và xác nhận mật khẩu không trùng khớp.';
    return;
  }

  submitting.value = true;
  try {
    await http.post('/auth/register', form);
    successMsg.value = 'Đăng ký thành công! Đang chuyển sang trang đăng nhập...';
    setTimeout(() => {
      router.push('/login');
    }, 900);
  } catch (error) {
    errorMsg.value = error.response?.data?.message || 'Đăng ký thất bại.';
  } finally {
    submitting.value = false;
  }
};
</script>
