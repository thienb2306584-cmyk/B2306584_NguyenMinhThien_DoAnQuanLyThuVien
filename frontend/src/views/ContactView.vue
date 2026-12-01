<template>
  <div class="max-w-3xl mx-auto space-y-6">
    <h1 class="text-2xl font-bold border-b border-[#DEC9AE] pb-3">Liên hệ Thư viện</h1>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
      <div class="biscuit-panel p-4 space-y-1">
        <div class="font-semibold">Địa chỉ</div>
        <div class="text-xs text-[#715842]">123 Đường 3/2, P. Tân An, TP. Cần Thơ</div>
      </div>
      <div class="biscuit-panel p-4 space-y-1">
        <div class="font-semibold">Email</div>
        <div class="text-xs text-[#715842]">thuvien@online.vn</div>
      </div>
      <div class="biscuit-panel p-4 space-y-1">
        <div class="font-semibold">Điện thoại</div>
        <div class="text-xs text-[#715842]">+84 123 456 789</div>
      </div>
    </div>

    <section class="biscuit-card p-6 space-y-4">
      <h2 class="text-base font-semibold">Gửi góp ý / Lời nhắn</h2>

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

      <form @submit.prevent="submit" class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1">Họ và tên *</label>
            <input v-model="form.HoTen" type="text" required class="biscuit-input w-full px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Email *</label>
            <input v-model="form.Email" type="email" required class="biscuit-input w-full px-3 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Tiêu đề *</label>
          <input v-model="form.TieuDe" type="text" required class="biscuit-input w-full px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Nội dung *</label>
          <textarea v-model="form.NoiDung" rows="4" required class="biscuit-input w-full p-3 text-sm"></textarea>
        </div>
        <button type="submit" :disabled="submitting" class="biscuit-btn-primary px-5 py-2 text-sm">
          {{ submitting ? 'Đang gửi...' : 'Gửi thông tin' }}
        </button>
      </form>
    </section>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import http from '../api/http';

const form = reactive({
  HoTen: '',
  Email: '',
  TieuDe: '',
  NoiDung: ''
});
const submitting = ref(false);
const notice = ref('');
const noticeType = ref('success');

const submit = async () => {
  submitting.value = true;
  notice.value = '';
  try {
    const { data } = await http.post('/contacts', form);
    noticeType.value = 'success';
    notice.value = data.message;
    form.HoTen = '';
    form.Email = '';
    form.TieuDe = '';
    form.NoiDung = '';
  } catch (error) {
    noticeType.value = 'error';
    notice.value = error.response?.data?.message || 'Gửi thông tin thất bại.';
  } finally {
    submitting.value = false;
  }
};
</script>
