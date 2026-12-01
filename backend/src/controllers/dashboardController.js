import DocGia from '../models/DocGia.js';
import Sach from '../models/Sach.js';
import TheoDoiMuonSach from '../models/TheoDoiMuonSach.js';
import NhaXuatBan from '../models/NhaXuatBan.js';

export const getDashboardStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const end = endDate ? new Date(endDate) : new Date();
    end.setHours(23, 59, 59, 999);

    const start = startDate
      ? new Date(startDate)
      : new Date(end.getTime() - 29 * 86400000);
    start.setHours(0, 0, 0, 0);

    const [
      totalReaders,
      totalPublishers,
      books,
      pendingRequests,
      pendingRenewals,
      activeBorrows,
      periodBorrows,
      topBooksRaw
    ] = await Promise.all([
      DocGia.countDocuments(),
      NhaXuatBan.countDocuments(),
      Sach.find({}, 'SoQuyen SoQuyenConLai TrangThai'),
      TheoDoiMuonSach.countDocuments({ TrangThai: 'CHO_DUYET' }),
      TheoDoiMuonSach.countDocuments({ TrangThai: 'DANG_MUON', TrangThaiGiaHan: 'CHO_DUYET_GIA_HAN' }),
      TheoDoiMuonSach.find({ TrangThai: 'DANG_MUON' }, 'NgayTraDuKien'),
      TheoDoiMuonSach.find({
        createdAt: { $gte: start, $lte: end }
      }, 'createdAt NgayMuon NgayTra TrangThai TienPhat DaThanhToanPhat'),
      TheoDoiMuonSach.aggregate([
        { $match: { TrangThai: { $in: ['DANG_MUON', 'DA_TRA'] } } },
        { $group: { _id: '$MaSach', borrowCount: { $sum: 1 } } },
        { $sort: { borrowCount: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'SACH',
            localField: '_id',
            foreignField: '_id',
            as: 'book'
          }
        },
        { $unwind: '$book' }
      ])
    ]);

    const totalBookTitles = books.length;
    const totalBooksInStock = books.reduce((sum, b) => sum + (b.SoQuyen || 0), 0);
    const availableBooksInStock = books.reduce((sum, b) => sum + (b.SoQuyenConLai || 0), 0);

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const overdueCount = activeBorrows.filter((b) => {
      if (!b.NgayTraDuKien) return false;
      const due = new Date(b.NgayTraDuKien);
      due.setHours(0, 0, 0, 0);
      return now.getTime() > due.getTime();
    }).length;

    const borrowsInPeriod = periodBorrows.filter(
      (b) => b.TrangThai === 'DANG_MUON' || b.TrangThai === 'DA_TRA'
    ).length;

    const fineRevenue = periodBorrows.reduce((sum, b) => sum + (b.TienPhat || 0), 0);

    const dailyMap = {};
    const cursor = new Date(start);
    while (cursor <= end) {
      const key = cursor.toISOString().slice(0, 10);
      dailyMap[key] = 0;
      cursor.setDate(cursor.getDate() + 1);
    }

    periodBorrows.forEach((b) => {
      const refDate = b.NgayMuon || b.createdAt;
      if (refDate) {
        const key = new Date(refDate).toISOString().slice(0, 10);
        if (dailyMap[key] !== undefined && b.TrangThai !== 'DA_HUY') {
          dailyMap[key] += 1;
        }
      }
    });

    const dailyBorrows = Object.entries(dailyMap).map(([date, count]) => ({
      date,
      count
    }));

    const topBooks = topBooksRaw.map((item) => ({
      _id: item.book._id,
      TenSach: item.book.TenSach,
      TacGia: item.book.TacGia,
      borrowCount: item.borrowCount
    }));

    return res.json({
      totalReaders,
      totalPublishers,
      totalBookTitles,
      totalBooksInStock,
      availableBooksInStock,
      pendingRequests,
      pendingRenewals,
      overdueCount,
      borrowsInPeriod,
      fineRevenue,
      dailyBorrows,
      topBooks
    });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi tải dữ liệu thống kê.' });
  }
};
