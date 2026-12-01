import TheLoai from '../models/TheLoai.js';
import Sach from '../models/Sach.js';

export const getCategories = async (req, res) => {
  try {
    const categories = await TheLoai.find().sort({ TenLoai: 1 });
    return res.json(categories);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi tải danh sách thể loại.' });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { TenLoai, MoTa } = req.body;
    if (!TenLoai || !TenLoai.trim()) {
      return res.status(400).json({ message: 'Tên thể loại không được để trống.' });
    }

    const existing = await TheLoai.findOne({
      TenLoai: { $regex: `^${TenLoai.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' }
    });
    if (existing) {
      return res.status(409).json({ message: 'Thể loại đã tồn tại.' });
    }

    const created = await TheLoai.create({
      TenLoai: TenLoai.trim(),
      MoTa: MoTa ? MoTa.trim() : ''
    });

    return res.status(201).json({ message: 'Thêm thể loại thành công.', category: created });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi thêm thể loại.' });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { TenLoai, MoTa } = req.body;
    if (!TenLoai || !TenLoai.trim()) {
      return res.status(400).json({ message: 'Tên thể loại không được để trống.' });
    }

    const existing = await TheLoai.findOne({
      _id: { $ne: req.params.id },
      TenLoai: { $regex: `^${TenLoai.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' }
    });
    if (existing) {
      return res.status(409).json({ message: 'Tên thể loại đã tồn tại.' });
    }

    const updated = await TheLoai.findByIdAndUpdate(
      req.params.id,
      { TenLoai: TenLoai.trim(), MoTa: MoTa ? MoTa.trim() : '' },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Không tìm thấy thể loại.' });
    }

    return res.json({ message: 'Cập nhật thể loại thành công.', category: updated });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi cập nhật thể loại.' });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const bookCount = await Sach.countDocuments({ MaLoai: req.params.id });
    if (bookCount > 0) {
      return res.status(400).json({
        message: 'Không thể xóa thể loại đang có đầu sách liên kết.'
      });
    }

    const deleted = await TheLoai.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Không tìm thấy thể loại.' });
    }

    return res.json({ message: 'Xóa thể loại thành công.' });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi xóa thể loại.' });
  }
};
