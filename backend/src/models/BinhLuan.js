import mongoose from 'mongoose';

const binhLuanSchema = new mongoose.Schema(
  {
    MaDocGia: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DocGia',
      required: true
    },
    MaSach: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sach',
      required: true
    },
    NoiDung: { type: String, required: true, trim: true },
    NgayTao: { type: Date, required: true, default: Date.now }
  },
  {
    timestamps: true
  }
);

const BinhLuan = mongoose.model('BinhLuan', binhLuanSchema, 'BINH_LUAN');

export default BinhLuan;
