import mongoose from 'mongoose';

const nhanVienSchema = new mongoose.Schema(
  {
    HoTenNV: { type: String, required: true, trim: true },
    ChucVu: { type: String, required: true, trim: true, default: 'Quản trị viên' },
    SoDienThoai: { type: String, required: true, unique: true, trim: true },
    Password: { type: String, required: true },
    DiaChi: { type: String, trim: true, default: '' },
    HinhAnh: { type: String, default: '' }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

nhanVienSchema.virtual('MSNV').get(function () {
  return this._id;
});

const NhanVien = mongoose.model('NhanVien', nhanVienSchema, 'NHANVIEN');

export default NhanVien;
