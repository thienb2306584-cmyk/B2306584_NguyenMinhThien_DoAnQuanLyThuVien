import mongoose from 'mongoose';

const sachSchema = new mongoose.Schema(
  {
    TenSach: { type: String, required: true, trim: true },
    DonGia: { type: Number, required: true, min: 0 },
    SoQuyen: { type: Number, required: true, min: 0 },
    SoQuyenConLai: { type: Number, required: true, min: 0 },
    NamXuatBan: { type: Number },
    MaNXB: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NhaXuatBan',
      required: true
    },
    MaLoai: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TheLoai',
      required: true
    },
    TacGia: { type: String, required: true, trim: true },
    MoTa: { type: String, trim: true, default: '' },
    HinhAnh: { type: String, default: '' },
    TrangThai: { type: Boolean, required: true, default: true }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

sachSchema.virtual('MaSach').get(function () {
  return this._id;
});

const Sach = mongoose.model('Sach', sachSchema, 'SACH');

export default Sach;
