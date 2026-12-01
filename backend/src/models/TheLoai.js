import mongoose from 'mongoose';

const theLoaiSchema = new mongoose.Schema(
  {
    TenLoai: { type: String, required: true, unique: true, trim: true },
    MoTa: { type: String, required: true, trim: true, default: '' }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

theLoaiSchema.virtual('MaLoai').get(function () {
  return this._id;
});

const TheLoai = mongoose.model('TheLoai', theLoaiSchema, 'THE_LOAI');

export default TheLoai;
