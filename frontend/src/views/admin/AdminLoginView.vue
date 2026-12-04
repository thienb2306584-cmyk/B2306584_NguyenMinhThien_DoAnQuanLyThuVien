<template>
    <div class="min-h-screen flex items-center justify-center bg-[#FAF4EC] px-4">

        <div class="w-full max-w-md mx-auto biscuit-card p-6 space-y-5">
          <div class="space-y-1 border-b border-[#DEC9AE] pb-3">
            <h1 class="text-xl font-bold text-center">Đăng nhập Quản trị viên hệ thống</h1>
          </div>
          <div
            v-if="errorMsg"
            class="px-3 py-2 rounded border bg-[#F3D9D4] border-[#DFB3AB] text-[#8A2E26] text-sm"
          >
            {{ errorMsg }}
          </div>
      
          <form @submit.prevent="handleLogin" class="space-y-4">
            <div>
              <label class="block text-sm font-medium mb-1">Số điện thoại</label>
              <input
                v-model="phone"
                type="text"
                placeholder="Nhập số điện thoại..."
                class="biscuit-input w-full px-3 py-2 text-sm"
                @input="validatePhone"
              />
              <p v-if="phoneError" class="text-xs text-[#8A2E26] mt-1">{{ phoneError }}</p>
            </div>
      
            <div>
              <label class="block text-sm font-medium mb-1">Mật khẩu</label>
              <div class="flex gap-2">
                <input
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="Nhập mật khẩu..."
                  class="biscuit-input w-full px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="biscuit-btn-secondary px-3 text-xs shrink-0"
                >
                    <svg v-if="!showPassword" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
              </div>
            </div>
      
            <button
              type="submit"
              :disabled="submitting"
              class="biscuit-btn-primary w-full py-2.5 text-sm"
            >
              {{ submitting ? 'Đang xử lý...' : 'Đăng nhập' }}
            </button>
          </form>
      
          <div v-if="role === 'reader'" class="text-center text-sm text-[#715842] border-t border-[#DEC9AE] pt-3">
            Chưa có tài khoản độc giả?
            <RouterLink to="/register" class="text-[#785531] font-medium hover:underline">
              Đăng ký ngay
            </RouterLink>
          </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import http from '../../api/http';
import { useAuthStore } from '../../stores/auth';

const router = useRouter();
const auth = useAuthStore();

const role = ref('admin');
const phone = ref('');
const password = ref('');
const showPassword = ref(false);
const phoneError = ref('');
const errorMsg = ref('');
const submitting = ref(false);

const PHONE_REGEX = /^(0|\+84)[0-9]{9,10}$/;

const validatePhone = () => {
  if (!phone.value.trim()) {
    phoneError.value = '';
    return true;
  }
  if (!PHONE_REGEX.test(phone.value.trim())) {
    phoneError.value = 'Số điện thoại không hợp lệ.';
    return false;
  }
  phoneError.value = '';
  return true;
};

const handleLogin = async () => {
  errorMsg.value = '';
  if (!validatePhone()) return;
  if (!phone.value.trim() || !password.value) {
    errorMsg.value = 'Vui lòng nhập đầy đủ số điện thoại và mật khẩu.';
    return;
  }

  submitting.value = true;
  try {
    const { data } = await http.post('/auth/admin/login', {
      SoDienThoai: phone.value.trim(),
      MatKhau: password.value,
      role: role.value
    });
    auth.setSession(data.token, data.role, data.user);
    if (data.role === 'admin') {
      router.push('/admin');
    } else {
      router.push('/');
    }
  } catch (error) {
    errorMsg.value = error.response?.data?.message || 'Đăng nhập thất bại.';
  } finally {
    submitting.value = false;
  }
};
</script>
