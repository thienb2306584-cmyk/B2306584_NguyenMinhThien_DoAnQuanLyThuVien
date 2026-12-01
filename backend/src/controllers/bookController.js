import * as XLSX from 'xlsx';
import Sach from '../models/Sach.js';
import TheoDoiMuonSach from '../models/TheoDoiMuonSach.js';
import BinhLuan from '../models/BinhLuan.js';

export const getBooks = async (req, res) => {
  try {
    const { search, maNXB, maLoai, includeHidden } = req.query;
    const filter = {};

    const isAdmin = req.user && req.user.role === 'admin';
    if (!(isAdmin && includeHidden === 'true')) {
      filter.TrangThai = true;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ TenSach: regex }, { TacGia: regex }];
    }

    if (maNXB) {
      filter.MaNXB = maNXB;
    }

    if (maLoai) {
      filter.MaLoai = maLoai;
    }

    const books = await Sach.find(filter)
      .populate('MaNXB', 'TenNXB DiaChi')
      .populate('MaLoai', 'TenLoai MoTa')
      .sort({ createdAt: -1 });

    return res.json(books);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi tải danh sách sách.' });
  }
};

export const getBookById = async (req, res) => {
  try {
    const book = await Sach.findById(req.params.id)
      .populate('MaNXB', 'TenNXB DiaChi')
      .populate('MaLoai', 'TenLoai MoTa');

    if (!book) {
      return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });
    }

    const isAdmin = req.user && req.user.role === 'admin';
    if (!book.TrangThai && !isAdmin) {
      return res.status(404).json({ message: 'Đầu sách hiện không khả dụng.' });
    }

    return res.json(book);
  } catch (error) {
    return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });
  }
};

export const createBook = async (req, res) => {
  try {
    const { TenSach, DonGia, SoQuyen, NamXuatBan, MaNXB, MaLoai, TacGia, MoTa, TrangThai } = req.body;

    if (!TenSach || DonGia === undefined || SoQuyen === undefined || !MaNXB || !MaLoai || !TacGia) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ các trường bắt buộc của sách.' });
    }

    const parsedSoQuyen = Number(SoQuyen);
    const parsedDonGia = Number(DonGia);
    if (Number.isNaN(parsedSoQuyen) || parsedSoQuyen < 0 || Number.isNaN(parsedDonGia) || parsedDonGia < 0) {
      return res.status(400).json({ message: 'Đơn giá và số lượng sách phải là số không âm.' });
    }

    const HinhAnh = req.file ? `/uploads/${req.file.filename}` : (req.body.HinhAnh || '');

    const created = await Sach.create({
      TenSach: TenSach.trim(),
      DonGia: parsedDonGia,
      SoQuyen: parsedSoQuyen,
      SoQuyenConLai: parsedSoQuyen,
      NamXuatBan: NamXuatBan ? Number(NamXuatBan) : undefined,
      MaNXB,
      MaLoai,
      TacGia: TacGia.trim(),
      MoTa: MoTa ? MoTa.trim() : '',
      HinhAnh,
      TrangThai: TrangThai === 'false' || TrangThai === false ? false : true
    });

    const populated = await Sach.findById(created._id)
      .populate('MaNXB', 'TenNXB DiaChi')
      .populate('MaLoai', 'TenLoai MoTa');

    return res.status(201).json({ message: 'Thêm sách mới thành công.', book: populated });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi thêm sách mới.' });
  }
};

export const updateBook = async (req, res) => {
  try {
    const book = await Sach.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });
    }

    const { TenSach, DonGia, SoQuyen, NamXuatBan, MaNXB, MaLoai, TacGia, MoTa, TrangThai } = req.body;

    if (TenSach !== undefined) book.TenSach = TenSach.trim();
    if (DonGia !== undefined) book.DonGia = Number(DonGia);
    if (NamXuatBan !== undefined) book.NamXuatBan = NamXuatBan ? Number(NamXuatBan) : undefined;
    if (MaNXB !== undefined) book.MaNXB = MaNXB;
    if (MaLoai !== undefined) book.MaLoai = MaLoai;
    if (TacGia !== undefined) book.TacGia = TacGia.trim();
    if (MoTa !== undefined) book.MoTa = MoTa.trim();
    if (TrangThai !== undefined) {
      book.TrangThai = TrangThai === 'false' || TrangThai === false ? false : true;
    }

    if (SoQuyen !== undefined) {
      const newTotal = Number(SoQuyen);
      const borrowedOut = Math.max(0, book.SoQuyen - book.SoQuyenConLai);
      if (newTotal < borrowedOut) {
        return res.status(400).json({
          message: `Tổng số quyển không thể nhỏ hơn số sách đang được mượn (${borrowedOut} cuốn).`
        });
      }
      book.SoQuyen = newTotal;
      book.SoQuyenConLai = newTotal - borrowedOut;
    }

    if (req.file) {
      book.HinhAnh = `/uploads/${req.file.filename}`;
    }

    await book.save();

    const populated = await Sach.findById(book._id)
      .populate('MaNXB', 'TenNXB DiaChi')
      .populate('MaLoai', 'TenLoai MoTa');

    return res.json({ message: 'Cập nhật thông tin sách thành công.', book: populated });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi cập nhật thông tin sách.' });
  }
};

export const toggleBookStatus = async (req, res) => {
  try {
    const book = await Sach.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });
    }
    book.TrangThai = !book.TrangThai;
    await book.save();
    return res.json({
      message: book.TrangThai ? 'Đã hiển thị đầu sách.' : 'Đã ẩn đầu sách.',
      book
    });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi thay đổi trạng thái sách.' });
  }
};

export const deleteBook = async (req, res) => {
  try {
    const activeBorrows = await TheoDoiMuonSach.countDocuments({
      MaSach: req.params.id,
      TrangThai: { $in: ['CHO_DUYET', 'DANG_MUON'] }
    });

    if (activeBorrows > 0) {
      return res.status(400).json({
        message: 'Không thể xóa sách đang có phiếu chờ duyệt hoặc đang được mượn.'
      });
    }

    const deleted = await Sach.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Không tìm thấy đầu sách.' });
    }

    await BinhLuan.deleteMany({ MaSach: req.params.id });
    return res.json({ message: 'Xóa đầu sách thành công.' });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi xóa đầu sách.' });
  }
};

export const exportBooksExcel = async (req, res) => {
  try {
    const books = await Sach.find()
      .populate('MaNXB', 'TenNXB')
      .populate('MaLoai', 'TenLoai')
      .sort({ createdAt: -1 });

    const rows = books.map((book, index) => ({
      STT: index + 1,
      'Mã Sách': book._id.toString(),
      'Tên Sách': book.TenSach,
      'Tác Giả': book.TacGia,
      'Nhà Xuất Bản': book.MaNXB ? book.MaNXB.TenNXB : '',
      'Thể Loại': book.MaLoai ? book.MaLoai.TenLoai : '',
      'Năm Xuất Bản': book.NamXuatBan || '',
      'Đơn Giá (VNĐ)': book.DonGia,
      'Tổng Số Quyển': book.SoQuyen,
      'Số Quyển Còn Lại': book.SoQuyenConLai,
      'Trạng Thái': book.TrangThai ? 'Đang hiển thị' : 'Đã ẩn'
    }));

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'DanhMucSach');

    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename="danh-muc-sach.xlsx"');
    return res.send(buffer);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi xuất tệp Excel.' });
  }
};
