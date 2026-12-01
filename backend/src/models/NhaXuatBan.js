import mongoose from 'mongoose';

const nhaXuatBanSchema = new mongoose.Schema(
  {
    TenNXB: { type: String, required: true, unique: true, trim: true },
    DiaChi: { type: String, trim: true, default: '' }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

nhaXuatBanSchema.virtual('MaNXB').get(function () {
  return this._id;
});

const NhaXuatBan = mongoose.model('NhaXuatBan', nhaXuatBanSchema, 'NHAXUATBAN');

export default NhaXuatBan;
