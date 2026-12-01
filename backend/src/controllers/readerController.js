import DocGia from '../models/DocGia.js';
import TheoDoiMuonSach from '../models/TheoDoiMuonSach.js';

export const getReaders = async (req, res) => {
  try {
    const { search } = req.query;
    const filter = {};
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ HoLot: regex }, { Ten: regex }, { SoDienThoai: regex }];
    }
    const readers = await DocGia.find(filter).select('-MatKhau').sort({ createdAt: -1 });
    return res.json(readers);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi tải danh sách độc giả.' });
  }
};

export const updateReader = async (req, res) => {
  try {
    const { HoLot, Ten, Phai, DiaChi, NgaySinh, DiemUyTin, TrangThai } = req.body;
    const reader = await DocGia.findById(req.params.id);
    if (!reader) {
      return res.status(404).json({ message: 'Không tìm thấy độc giả.' });
    }

    if (HoLot !== undefined) reader.HoLot = HoLot.trim();
    if (Ten !== undefined) reader.Ten = Ten.trim();
    if (Phai !== undefined) reader.Phai = Phai;
    if (DiaChi !== undefined) reader.DiaChi = DiaChi.trim();
    if (NgaySinh !== undefined) reader.NgaySinh = NgaySinh ? new Date(NgaySinh) : null;
    if (DiemUyTin !== undefined) {
      reader.DiemUyTin = Math.min(100, Math.max(0, Number(DiemUyTin)));
    }
    if (TrangThai !== undefined) {
      reader.TrangThai = Boolean(TrangThai);
    }

    await reader.save();
    const readerObj = reader.toJSON();
    delete readerObj.MatKhau;
    return res.json({ message: 'Cập nhật thông tin độc giả thành công.', reader: readerObj });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi cập nhật thông tin độc giả.' });
  }
};

export const toggleReaderStatus = async (req, res) => {
  try {
    const reader = await DocGia.findById(req.params.id);
    if (!reader) {
      return res.status(404).json({ message: 'Không tìm thấy độc giả.' });
    }
    reader.TrangThai = !reader.TrangThai;
    await reader.save();
    const readerObj = reader.toJSON();
    delete readerObj.MatKhau;
    return res.json({
      message: reader.TrangThai ? 'Đã mở khóa tài khoản độc giả.' : 'Đã khóa tài khoản độc giả.',
      reader: readerObj
    });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi thay đổi trạng thái độc giả.' });
  }
};

export const deleteReader = async (req, res) => {
  try {
    const activeBorrows = await TheoDoiMuonSach.countDocuments({
      MaDocGia: req.params.id,
      TrangThai: { $in: ['CHO_DUYET', 'DANG_MUON'] }
    });
    if (activeBorrows > 0) {
      return res.status(400).json({
        message: 'Không thể xóa độc giả đang có sách mượn hoặc phiếu chờ duyệt.'
      });
    }

    const deleted = await DocGia.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Không tìm thấy độc giả.' });
    }
    return res.json({ message: 'Đã xóa tài khoản độc giả.' });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi xóa tài khoản độc giả.' });
  }
};
