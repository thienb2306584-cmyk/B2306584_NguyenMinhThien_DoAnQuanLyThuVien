import TheoDoiMuonSach from '../models/TheoDoiMuonSach.js';
import Sach from '../models/Sach.js';
import DocGia from '../models/DocGia.js';
import CaiDat from '../models/CaiDat.js';

const getActiveSettings = async () => {
  let settings = await CaiDat.findOne();
  if (!settings) {
    settings = await CaiDat.create({});
  }
  return settings;
};

const calculateOverdueDays = (dueDate, compareDate = new Date()) => {
  if (!dueDate) return 0;
  const dueStart = new Date(dueDate);
  dueStart.setHours(0, 0, 0, 0);
  const compareStart = new Date(compareDate);
  compareStart.setHours(0, 0, 0, 0);
  const diffMs = compareStart.getTime() - dueStart.getTime();
  if (diffMs <= 0) return 0;
  return Math.floor(diffMs / 86400000);
};

const attachEstimatedFine = (record, finePerDay) => {
  const obj = record.toObject ? record.toObject() : { ...record };
  if (obj.TrangThai === 'DANG_MUON' && obj.NgayTraDuKien) {
    const overdueDays = calculateOverdueDays(obj.NgayTraDuKien);
    obj.soNgayTre = overdueDays;
    obj.tienPhatTamTinh = overdueDays * finePerDay;
  } else {
    obj.soNgayTre = 0;
    obj.tienPhatTamTinh = obj.TienPhat || 0;
  }
  return obj;
};

export const createBorrowRequest = async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Giỏ sách đang trống.' });
    }

    const settings = await getActiveSettings();
    const reader = await DocGia.findById(req.user.id);
    if (!reader || !reader.TrangThai) {
      return res.status(403).json({ message: 'Tài khoản của bạn không khả dụng để mượn sách.' });
    }

    if (reader.DiemUyTin < settings.diemUyTinToiThieu) {
      return res.status(400).json({
        message: `Điểm uy tín của bạn (${reader.DiemUyTin}) thấp hơn mức tối thiểu (${settings.diemUyTinToiThieu}) để đăng ký mượn sách.`
      });
    }

    const requestedTotal = items.reduce((sum, item) => sum + (Number(item.soLuong) || 1), 0);
    if (requestedTotal <= 0) {
      return res.status(400).json({ message: 'Số lượng sách đăng ký không hợp lệ.' });
    }

    const activeCount = await TheoDoiMuonSach.countDocuments({
      MaDocGia: reader._id,
      TrangThai: { $in: ['CHO_DUYET', 'DANG_MUON'] }
    });

    if (activeCount + requestedTotal > settings.gioiHanSachMuon) {
      return res.status(400).json({
        message: `Vượt quá giới hạn mượn tối đa (${settings.gioiHanSachMuon} cuốn). Bạn đang có ${activeCount} phiếu chờ duyệt hoặc đang mượn.`
      });
    }

    const recordsToCreate = [];
    for (const item of items) {
      const qty = Number(item.soLuong) || 1;
      if (qty <= 0) {
        return res.status(400).json({ message: 'Số lượng mỗi đầu sách phải lớn hơn 0.' });
      }
      const book = await Sach.findById(item.maSach);
      if (!book || !book.TrangThai) {
        return res.status(404).json({ message: 'Có đầu sách không tồn tại hoặc đang bị ẩn.' });
      }
      if (book.SoQuyenConLai < qty) {
        return res.status(400).json({
          message: `Sách "${book.TenSach}" chỉ còn ${book.SoQuyenConLai} cuốn trong kho.`
        });
      }
      for (let i = 0; i < qty; i += 1) {
        recordsToCreate.push({
          MaDocGia: reader._id,
          MaSach: book._id,
          MSNV: null,
          TrangThai: 'CHO_DUYET',
          TienPhat: 0,
          DaThanhToanPhat: false,
          SoLanGiaHan: 0,
          TrangThaiGiaHan: 'KHONG'
        });
      }
    }

    const created = await TheoDoiMuonSach.insertMany(recordsToCreate);
    return res.status(201).json({
      message: 'Gửi yêu cầu mượn sách thành công.',
      borrows: created
    });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi gửi yêu cầu mượn sách.' });
  }
};

export const getMyBorrows = async (req, res) => {
  try {
    const settings = await getActiveSettings();
    const records = await TheoDoiMuonSach.find({ MaDocGia: req.user.id })
      .populate({
        path: 'MaSach',
        populate: { path: 'MaNXB', select: 'TenNXB' }
      })
      .sort({ createdAt: -1 });

    const result = records.map((r) => attachEstimatedFine(r, settings.phiPhatTreHan));
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi tải lịch sử mượn sách.' });
  }
};

export const cancelMyBorrow = async (req, res) => {
  try {
    const record = await TheoDoiMuonSach.findOne({
      _id: req.params.id,
      MaDocGia: req.user.id
    });
    if (!record) {
      return res.status(404).json({ message: 'Không tìm thấy phiếu mượn.' });
    }
    if (record.TrangThai !== 'CHO_DUYET') {
      return res.status(400).json({ message: 'Chỉ có thể hủy phiếu đang chờ duyệt.' });
    }
    record.TrangThai = 'DA_HUY';
    await record.save();
    return res.json({ message: 'Đã hủy yêu cầu mượn sách.', borrow: record });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi hủy phiếu mượn.' });
  }
};

export const requestRenewal = async (req, res) => {
  try {
    const settings = await getActiveSettings();
    const record = await TheoDoiMuonSach.findOne({
      _id: req.params.id,
      MaDocGia: req.user.id
    });
    if (!record) {
      return res.status(404).json({ message: 'Không tìm thấy phiếu mượn.' });
    }
    if (record.TrangThai !== 'DANG_MUON') {
      return res.status(400).json({ message: 'Chỉ có thể gia hạn phiếu đang mượn.' });
    }
    if (calculateOverdueDays(record.NgayTraDuKien) > 0) {
      return res.status(400).json({ message: 'Phiếu đã quá hạn không thể xin gia hạn.' });
    }
    if (record.SoLanGiaHan >= settings.soLanGiaHanToiDa) {
      return res.status(400).json({
        message: `Đã đạt số lần gia hạn tối đa (${settings.soLanGiaHanToiDa} lần).`
      });
    }
    if (record.TrangThaiGiaHan === 'CHO_DUYET_GIA_HAN') {
      return res.status(400).json({ message: 'Yêu cầu gia hạn đang chờ thủ thư xét duyệt.' });
    }

    record.TrangThaiGiaHan = 'CHO_DUYET_GIA_HAN';
    await record.save();
    return res.json({ message: 'Đã gửi yêu cầu gia hạn thành công.', borrow: record });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi gửi yêu cầu gia hạn.' });
  }
};

export const getAllBorrows = async (req, res) => {
  try {
    const { trangThai, trangThaiGiaHan, search } = req.query;
    const settings = await getActiveSettings();
    const filter = {};

    if (trangThai) {
      filter.TrangThai = trangThai;
    }
    if (trangThaiGiaHan) {
      filter.TrangThaiGiaHan = trangThaiGiaHan;
    }

    let records = await TheoDoiMuonSach.find(filter)
      .populate('MaDocGia', 'HoLot Ten SoDienThoai DiemUyTin TrangThai')
      .populate({
        path: 'MaSach',
        select: 'TenSach TacGia HinhAnh SoQuyenConLai DonGia',
        populate: { path: 'MaNXB', select: 'TenNXB' }
      })
      .populate('MSNV', 'HoTenNV')
      .sort({ createdAt: -1 });

    if (search && search.trim()) {
      const keyword = search.trim().toLowerCase();
      records = records.filter((r) => {
        const readerName = r.MaDocGia
          ? `${r.MaDocGia.HoLot} ${r.MaDocGia.Ten}`.toLowerCase()
          : '';
        const phone = r.MaDocGia ? r.MaDocGia.SoDienThoai.toLowerCase() : '';
        const bookTitle = r.MaSach ? r.MaSach.TenSach.toLowerCase() : '';
        return (
          readerName.includes(keyword) ||
          phone.includes(keyword) ||
          bookTitle.includes(keyword) ||
          r._id.toString().toLowerCase().includes(keyword)
        );
      });
    }

    const result = records.map((r) => attachEstimatedFine(r, settings.phiPhatTreHan));
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi tải danh sách phiếu mượn.' });
  }
};

export const approveBorrow = async (req, res) => {
  try {
    const settings = await getActiveSettings();
    const record = await TheoDoiMuonSach.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Không tìm thấy phiếu mượn.' });
    }
    if (record.TrangThai !== 'CHO_DUYET') {
      return res.status(400).json({ message: 'Phiếu mượn không ở trạng thái chờ duyệt.' });
    }

    const book = await Sach.findById(record.MaSach);
    if (!book || book.SoQuyenConLai <= 0) {
      return res.status(400).json({ message: 'Sách trong kho đã hết, không thể duyệt mượn.' });
    }

    book.SoQuyenConLai -= 1;
    await book.save();

    const now = new Date();
    const dueDate = new Date(now.getTime() + settings.thoiGianMuonToiDa * 86400000);

    record.TrangThai = 'DANG_MUON';
    record.NgayMuon = now;
    record.NgayTraDuKien = dueDate;
    record.MSNV = req.user.id;
    await record.save();

    return res.json({ message: 'Đã duyệt phiếu mượn sách.', borrow: record });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi duyệt phiếu mượn.' });
  }
};

export const rejectBorrow = async (req, res) => {
  try {
    const record = await TheoDoiMuonSach.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Không tìm thấy phiếu mượn.' });
    }
    if (record.TrangThai !== 'CHO_DUYET') {
      return res.status(400).json({ message: 'Chỉ có thể từ chối phiếu ở trạng thái chờ duyệt.' });
    }

    record.TrangThai = 'DA_HUY';
    record.MSNV = req.user.id;
    await record.save();

    return res.json({ message: 'Đã từ chối yêu cầu mượn sách.', borrow: record });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi từ chối phiếu mượn.' });
  }
};

export const handleRenewal = async (req, res) => {
  try {
    const { action } = req.body;
    const settings = await getActiveSettings();
    const record = await TheoDoiMuonSach.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ message: 'Không tìm thấy phiếu mượn.' });
    }
    if (record.TrangThai !== 'DANG_MUON' || record.TrangThaiGiaHan !== 'CHO_DUYET_GIA_HAN') {
      return res.status(400).json({ message: 'Phiếu mượn không có yêu cầu gia hạn đang chờ duyệt.' });
    }

    if (action === 'approve') {
      const currentDue = record.NgayTraDuKien ? new Date(record.NgayTraDuKien) : new Date();
      record.NgayTraDuKien = new Date(currentDue.getTime() + settings.soNgayGiaHan * 86400000);
      record.SoLanGiaHan += 1;
      record.TrangThaiGiaHan = 'DA_GIA_HAN';
      record.MSNV = req.user.id;
      await record.save();
      return res.json({ message: 'Đã duyệt gia hạn thời gian mượn.', borrow: record });
    }

    if (action === 'reject') {
      record.TrangThaiGiaHan = 'TU_CHOI_GIA_HAN';
      record.MSNV = req.user.id;
      await record.save();
      return res.json({ message: 'Đã từ chối yêu cầu gia hạn.', borrow: record });
    }

    return res.status(400).json({ message: 'Hành động xử lý gia hạn không hợp lệ.' });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi xử lý yêu cầu gia hạn.' });
  }
};

export const confirmReturn = async (req, res) => {
  try {
    const settings = await getActiveSettings();
    const record = await TheoDoiMuonSach.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Không tìm thấy phiếu mượn.' });
    }
    if (record.TrangThai !== 'DANG_MUON') {
      return res.status(400).json({ message: 'Phiếu mượn không ở trạng thái đang mượn.' });
    }

    const now = new Date();
    const overdueDays = calculateOverdueDays(record.NgayTraDuKien, now);
    const fineAmount = overdueDays * settings.phiPhatTreHan;

    record.NgayTra = now;
    record.TrangThai = 'DA_TRA';
    record.TienPhat = fineAmount;
    record.DaThanhToanPhat = fineAmount === 0 ? true : Boolean(req.body?.daThanhToanPhat);
    record.MSNV = req.user.id;
    await record.save();

    const book = await Sach.findById(record.MaSach);
    if (book) {
      book.SoQuyenConLai = Math.min(book.SoQuyen, book.SoQuyenConLai + 1);
      await book.save();
    }

    const reader = await DocGia.findById(record.MaDocGia);
    if (reader) {
      if (overdueDays > 0) {
        const penalty = Math.min(20, Math.max(5, overdueDays * 2));
        reader.DiemUyTin = Math.max(0, reader.DiemUyTin - penalty);
      } else {
        reader.DiemUyTin = Math.min(100, reader.DiemUyTin + 2);
      }
      await reader.save();
    }

    return res.json({
      message:
        fineAmount > 0
          ? `Xác nhận trả sách thành công. Trễ ${overdueDays} ngày, phí phạt: ${fineAmount.toLocaleString('vi-VN')} đ.`
          : 'Xác nhận trả sách đúng hạn thành công.',
      borrow: record
    });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi xác nhận trả sách.' });
  }
};

export const markFinePaid = async (req, res) => {
  try {
    const record = await TheoDoiMuonSach.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Không tìm thấy phiếu mượn.' });
    }
    record.DaThanhToanPhat = true;
    await record.save();
    return res.json({ message: 'Đã xác nhận thanh toán tiền phạt.', borrow: record });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi cập nhật trạng thái tiền phạt.' });
  }
};
