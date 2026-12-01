import mongoose from 'mongoose';

const lienHeSchema = new mongoose.Schema(
  {
    HoTen: { type: String, required: true, trim: true },
    Email: { type: String, required: true, trim: true },
    TieuDe: { type: String, required: true, trim: true },
    NoiDung: { type: String, required: true, trim: true },
    DaXem: { type: Boolean, default: false }
  },
  {
    timestamps: true
  }
);

const LienHe = mongoose.model('LienHe', lienHeSchema, 'LIENHE');

export default LienHe;
