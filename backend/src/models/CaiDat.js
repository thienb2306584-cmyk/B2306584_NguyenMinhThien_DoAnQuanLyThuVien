import mongoose from 'mongoose';

const caiDatSchema = new mongoose.Schema(
  {
    thoiGianMuonToiDa: { type: Number, required: true, default: 14, min: 1 },
    gioiHanSachMuon: { type: Number, required: true, default: 5, min: 1 },
    phiPhatTreHan: { type: Number, required: true, default: 5000, min: 0 },
    diemUyTinToiThieu: { type: Number, required: true, default: 50, min: 0, max: 100 },
    soNgayGiaHan: { type: Number, required: true, default: 7, min: 1 },
    soLanGiaHanToiDa: { type: Number, required: true, default: 2, min: 0 }
  },
  {
    timestamps: true
  }
);

const CaiDat = mongoose.model('CaiDat', caiDatSchema, 'CAIDAT');

export default CaiDat;
