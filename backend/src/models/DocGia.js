import mongoose from 'mongoose';

const docGiaSchema = new mongoose.Schema(
  {
    HoLot: { type: String, required: true, trim: true },
    Ten: { type: String, required: true, trim: true },
    NgaySinh: { type: Date },
    Phai: { type: String, enum: ['Nam', 'Nữ', 'Khác'], default: 'Nam' },
    DiaChi: { type: String, trim: true, default: '' },
    SoDienThoai: { type: String, required: true, unique: true, trim: true },
    MatKhau: { type: String, required: true },
    HinhAnh: { type: String, default: '' },
    DiemUyTin: { type: Number, required: true, default: 100, min: 0, max: 100 },
    TrangThai: { type: Boolean, required: true, default: true }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

docGiaSchema.virtual('MaDocGia').get(function () {
  return this._id;
});

const DocGia = mongoose.model('DocGia', docGiaSchema, 'DOCGIA');

export default DocGia;
