import BinhLuan from '../models/BinhLuan.js';
import Sach from '../models/Sach.js';

export const getCommentsByBook = async (req, res) => {
  try {
    const comments = await BinhLuan.find({ MaSach: req.params.bookId })
      .populate('MaDocGia', 'HoLot Ten HinhAnh')
      .sort({ NgayTao: -1, createdAt: -1 });
    return res.json(comments);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi tải bình luận.' });
  }
};

export const createComment = async (req, res) => {
  try {
    const { NoiDung } = req.body;
    if (!NoiDung || !NoiDung.trim()) {
      return res.status(400).json({ message: 'Nội dung bình luận không được để trống.' });
    }

    const book = await Sach.findById(req.params.bookId);
    if (!book) {
      return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });
    }

    const created = await BinhLuan.create({
      MaDocGia: req.user.id,
      MaSach: req.params.bookId,
      NoiDung: NoiDung.trim(),
      NgayTao: new Date()
    });

    const populated = await BinhLuan.findById(created._id).populate(
      'MaDocGia',
      'HoLot Ten HinhAnh'
    );

    return res.status(201).json({ message: 'Đã gửi bình luận.', comment: populated });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi gửi bình luận.' });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const comment = await BinhLuan.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Không tìm thấy bình luận.' });
    }

    if (req.user.role !== 'admin' && comment.MaDocGia.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Bạn không có quyền xóa bình luận này.' });
    }

    await comment.deleteOne();
    return res.json({ message: 'Đã xóa bình luận.' });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi xóa bình luận.' });
  }
};
