<template>
  <div class="space-y-6">
    <div>
      <RouterLink to="/books" class="text-sm text-[#785531] hover:underline">
        Quay lại danh mục sách
      </RouterLink>
    </div>

    <div v-if="loading" class="biscuit-card p-6 text-sm text-[#715842]">
      Đang tải thông tin sách...
    </div>

    <div v-else-if="notFound" class="biscuit-card p-6 space-y-3">
      <h1 class="text-lg font-bold">Không tìm thấy đầu sách</h1>
      <p class="text-sm text-[#715842]">Đầu sách này không tồn tại hoặc đã ngừng hiển thị.</p>
      <RouterLink to="/books" class="inline-block biscuit-btn-primary px-4 py-2 text-sm">
        Về danh mục sách
      </RouterLink>
    </div>

    <template v-else>
      <section class="biscuit-card p-6 flex flex-col md:flex-row gap-6">
        <BookCover :src="book.HinhAnh" :title="book.TenSach" box-class="w-44 h-64 rounded" />

        <div class="flex-1 space-y-4">
          <div>
            <div class="text-xs font-medium text-[#715842]">
              {{ book.MaNXB?.TenNXB || 'Chưa rõ nhà xuất bản' }} • {{ book.MaLoai?.TenLoai || 'Chưa phân loại' }}
            </div>
            <h1 class="text-2xl font-bold mt-1">{{ book.TenSach }}</h1>
            <div class="text-sm text-[#533B22] mt-1">Tác giả: {{ book.TacGia }}</div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 biscuit-panel p-4 text-sm">
            <div>
              <div class="text-xs text-[#715842]">Đơn giá tham khảo</div>
              <div class="font-semibold">{{ formatCurrency(book.DonGia) }}</div>
            </div>
            <div>
              <div class="text-xs text-[#715842]">Số lượng trong kho</div>
              <div class="font-semibold">
                {{ book.SoQuyenConLai }} / {{ book.SoQuyen }} cuốn
              </div>
            </div>
            <div>
              <div class="text-xs text-[#715842]">Năm xuất bản</div>
              <div class="font-semibold">{{ book.NamXuatBan || '-' }}</div>
            </div>
          </div>

          <div v-if="book.MoTa" class="text-sm text-[#533B22] leading-relaxed">
            {{ book.MoTa }}
          </div>

          <div
            v-if="notice"
            class="px-3 py-2 rounded border text-sm"
            :class="
              noticeType === 'error'
                ? 'bg-[#F3D9D4] border-[#DFB3AB] text-[#8A2E26]'
                : 'bg-[#E2EDD9] border-[#BBD0AA] text-[#2F5B27]'
            "
          >
            {{ notice }}
          </div>

          <div class="flex flex-wrap items-center gap-3 pt-1">
            <button
              v-if="auth.isReader"
              type="button"
              :disabled="book.SoQuyenConLai <= 0"
              @click="handleAddToCart"
              class="biscuit-btn-primary px-5 py-2.5 text-sm"
            >
              {{ book.SoQuyenConLai > 0 ? 'Thêm vào giỏ sách' : 'Sách đã hết' }}
            </button>
            <RouterLink
              v-else-if="!auth.isAuthenticated"
              to="/login"
              class="biscuit-btn-primary px-5 py-2.5 text-sm"
            >
              Đăng nhập để mượn sách
            </RouterLink>
            <RouterLink
              v-if="auth.isReader && cart.totalItems > 0"
              to="/cart"
              class="biscuit-btn-secondary px-4 py-2.5 text-sm"
            >
              Xem giỏ sách ({{ cart.totalItems }})
            </RouterLink>
          </div>
        </div>
      </section>

      <section class="biscuit-card p-6 space-y-4">
        <h2 class="text-lg font-semibold border-b border-[#DEC9AE] pb-2">
          Bình luận về sách ({{ comments.length }})
        </h2>

        <form v-if="auth.isReader" @submit.prevent="submitComment" class="space-y-2">
          <textarea
            v-model="newComment"
            rows="3"
            placeholder="Nhập bình luận của bạn về quyển sách này..."
            class="biscuit-input w-full p-3 text-sm"
          ></textarea>
          <div class="flex justify-end">
            <button
              type="submit"
              :disabled="submittingComment || !newComment.trim()"
              class="biscuit-btn-primary px-4 py-2 text-sm"
            >
              Gửi bình luận
            </button>
          </div>
        </form>
        <div v-else-if="!auth.isAuthenticated" class="text-sm text-[#715842]">
          <RouterLink to="/login" class="text-[#785531] underline">Đăng nhập</RouterLink>
          với tài khoản độc giả để viết bình luận.
        </div>

        <div v-if="comments.length === 0" class="text-sm text-[#715842]">
          Chưa có bình luận nào cho đầu sách này.
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="comment in comments"
            :key="comment._id"
            class="biscuit-panel p-3.5 space-y-1"
          >
            <div class="flex items-center justify-between text-xs text-[#715842]">
              <span class="font-semibold text-[#3E2C1C]">
                {{ comment.MaDocGia ? `${comment.MaDocGia.HoLot} ${comment.MaDocGia.Ten}` : 'Độc giả' }}
              </span>
              <div class="flex items-center gap-3">
                <span>{{ formatDate(comment.NgayTao) }}</span>
                <button
                  v-if="canDeleteComment(comment)"
                  type="button"
                  @click="removeComment(comment._id)"
                  class="text-[#8A2E26] hover:underline"
                >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 lucide lucide-trash-icon lucide-trash"><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
            </div>
            <p class="text-sm text-[#3E2C1C]">{{ comment.NoiDung }}</p>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import http from '../api/http';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';
import { formatCurrency, formatDate } from '../utils/format';
import BookCover from '../components/BookCover.vue';

const route = useRoute();
const auth = useAuthStore();
const cart = useCartStore();

const book = ref(null);
const comments = ref([]);
const loading = ref(true);
const notFound = ref(false);
const notice = ref('');
const noticeType = ref('success');
const newComment = ref('');
const submittingComment = ref(false);

const loadComments = async () => {
  const { data } = await http.get(`/comments/book/${route.params.id}`);
  comments.value = data;
};

const handleAddToCart = () => {
  const result = cart.addBook(book.value, 1);
  noticeType.value = result.ok ? 'success' : 'error';
  notice.value = result.message;
};

const submitComment = async () => {
  if (!newComment.value.trim()) return;
  submittingComment.value = true;
  try {
    await http.post(`/comments/book/${route.params.id}`, {
      NoiDung: newComment.value.trim()
    });
    newComment.value = '';
    await loadComments();
  } catch (error) {
    noticeType.value = 'error';
    notice.value = error.response?.data?.message || 'Không thể gửi bình luận.';
  } finally {
    submittingComment.value = false;
  }
};

const canDeleteComment = (comment) => {
  if (auth.isAdmin) return true;
  return auth.isReader && comment.MaDocGia?._id === auth.user?._id;
};

const removeComment = async (id) => {
  await http.delete(`/comments/${id}`);
  await loadComments();
};

onMounted(async () => {
  try {
    const { data } = await http.get(`/books/${route.params.id}`);
    book.value = data;
    await loadComments();
  } catch (error) {
    notFound.value = true;
  } finally {
    loading.value = false;
  }
});
</script>
