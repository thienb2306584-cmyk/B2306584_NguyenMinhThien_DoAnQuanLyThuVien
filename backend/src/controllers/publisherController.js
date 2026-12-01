import NhaXuatBan from '../models/NhaXuatBan.js';
import Sach from '../models/Sach.js';

export const getPublishers = async (req, res) => {
  try {
    const { search } = req.query;
    const filter = {};
    if (search && search.trim()) {
      filter.TenNXB = new RegExp(search.trim(), 'i');
    }
    const publishers = await NhaXuatBan.find(filter).sort({ TenNXB: 1 });
    return res.json(publishers);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi tải danh sách nhà xuất bản.' });
  }
};

export const createPublisher = async (req, res) => {
  try {
    const { TenNXB, DiaChi } = req.body;
    if (!TenNXB || !TenNXB.trim()) {
      return res.status(400).json({ message: 'Tên nhà xuất bản không được để trống.' });
    }

    const existing = await NhaXuatBan.findOne({
      TenNXB: { $regex: `^${TenNXB.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' }
    });
    if (existing) {
      return res.status(409).json({ message: 'Tên nhà xuất bản đã tồn tại.' });
    }

    const created = await NhaXuatBan.create({
      TenNXB: TenNXB.trim(),
      DiaChi: DiaChi ? DiaChi.trim() : ''
    });

    return res.status(201).json({ message: 'Thêm nhà xuất bản thành công.', publisher: created });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi thêm nhà xuất bản.' });
  }
};

export const updatePublisher = async (req, res) => {
  try {
    const { TenNXB, DiaChi } = req.body;
    if (!TenNXB || !TenNXB.trim()) {
      return res.status(400).json({ message: 'Tên nhà xuất bản không được để trống.' });
    }

    const existing = await NhaXuatBan.findOne({
      _id: { $ne: req.params.id },
      TenNXB: { $regex: `^${TenNXB.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' }
    });
    if (existing) {
      return res.status(409).json({ message: 'Tên nhà xuất bản đã tồn tại.' });
    }

    const updated = await NhaXuatBan.findByIdAndUpdate(
      req.params.id,
      { TenNXB: TenNXB.trim(), DiaChi: DiaChi ? DiaChi.trim() : '' },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Không tìm thấy nhà xuất bản.' });
    }

    return res.json({ message: 'Cập nhật nhà xuất bản thành công.', publisher: updated });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi cập nhật nhà xuất bản.' });
  }
};

export const deletePublisher = async (req, res) => {
  try {
    const bookCount = await Sach.countDocuments({ MaNXB: req.params.id });
    if (bookCount > 0) {
      return res.status(400).json({
        message: 'Không thể xóa nhà xuất bản đang có đầu sách liên kết.'
      });
    }

    const deleted = await NhaXuatBan.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Không tìm thấy nhà xuất bản.' });
    }

    return res.json({ message: 'Xóa nhà xuất bản thành công.' });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi xóa nhà xuất bản.' });
  }
};
