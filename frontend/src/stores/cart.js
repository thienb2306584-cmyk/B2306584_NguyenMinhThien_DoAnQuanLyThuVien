import { defineStore } from 'pinia';

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: JSON.parse(localStorage.getItem('lib_cart') || '[]')
  }),
  getters: {
    totalItems: (state) => state.items.reduce((sum, item) => sum + item.soLuong, 0)
  },
  actions: {
    persist() {
      localStorage.setItem('lib_cart', JSON.stringify(this.items));
    },
    addBook(book, qty = 1) {
      if (!book || book.SoQuyenConLai <= 0) {
        return { ok: false, message: 'Sách hiện đã hết trong kho.' };
      }
      const existing = this.items.find((i) => i.maSach === book._id);
      if (existing) {
        if (existing.soLuong + qty > book.SoQuyenConLai) {
          return {
            ok: false,
            message: `Số lượng vượt quá sách còn lại (${book.SoQuyenConLai} cuốn).`
          };
        }
        existing.soLuong += qty;
      } else {
        this.items.push({
          maSach: book._id,
          TenSach: book.TenSach,
          TacGia: book.TacGia,
          TenNXB: book.MaNXB?.TenNXB || '',
          HinhAnh: book.HinhAnh || '',
          SoQuyenConLai: book.SoQuyenConLai,
          soLuong: qty
        });
      }
      this.persist();
      return { ok: true, message: 'Đã thêm sách vào giỏ mượn.' };
    },
    updateQuantity(maSach, newQty) {
      const target = this.items.find((i) => i.maSach === maSach);
      if (!target) return;
      if (newQty <= 0) {
        this.removeBook(maSach);
        return;
      }
      target.soLuong = Math.min(newQty, target.SoQuyenConLai || newQty);
      this.persist();
    },
    removeBook(maSach) {
      this.items = this.items.filter((i) => i.maSach !== maSach);
      this.persist();
    },
    clearCart() {
      this.items = [];
      this.persist();
    }
  }
});
