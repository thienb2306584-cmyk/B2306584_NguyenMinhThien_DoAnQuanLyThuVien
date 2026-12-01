import mongoose from 'mongoose';

const theoDoiMuonSachSchema = new mongoose.Schema(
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
    MSNV: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NhanVien',
      default: null
    },
    NgayMuon: { type: Date, default: null },
    NgayTraDuKien: { type: Date, default: null },
    NgayTra: { type: Date, default: null },
    TrangThai: {
      type: String,
      required: true,
      enum: ['CHO_DUYET', 'DANG_MUON', 'DA_TRA', 'DA_HUY'],
      default: 'CHO_DUYET'
    },
    TienPhat: { type: Number, required: true, default: 0, min: 0 },
    DaThanhToanPhat: { type: Boolean, required: true, default: false },
    SoLanGiaHan: { type: Number, required: true, default: 0, min: 0 },
    TrangThaiGiaHan: {
      type: String,
      required: true,
      enum: ['KHONG', 'CHO_DUYET_GIA_HAN', 'DA_GIA_HAN', 'TU_CHOI_GIA_HAN'],
      default: 'KHONG'
    }
  },
  {
    timestamps: true
  }
);

const TheoDoiMuonSach = mongoose.model(
  'TheoDoiMuonSach',
  theoDoiMuonSachSchema,
  'THEODOIMUONSACH'
);

export default TheoDoiMuonSach;
