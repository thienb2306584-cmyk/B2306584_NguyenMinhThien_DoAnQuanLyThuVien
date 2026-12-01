import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';
import DocGia from '../models/DocGia.js';
import NhanVien from '../models/NhanVien.js';
import NhaXuatBan from '../models/NhaXuatBan.js';
import TheLoai from '../models/TheLoai.js';
import Sach from '../models/Sach.js';
import TheoDoiMuonSach from '../models/TheoDoiMuonSach.js';
import BinhLuan from '../models/BinhLuan.js';
import CaiDat from '../models/CaiDat.js';

dotenv.config();

export const ensureDefaultSettings = async () => {
  const existing = await CaiDat.findOne();
  if (!existing) {
    await CaiDat.create({
      thoiGianMuonToiDa: 14,
      gioiHanSachMuon: 5,
      phiPhatTreHan: 5000,
      diemUyTinToiThieu: 50,
      soNgayGiaHan: 7,
      soLanGiaHanToiDa: 2
    });
  }
};

export const seedDatabase = async (force = false) => {
  await ensureDefaultSettings();

  const existingStaffCount = await NhanVien.countDocuments();
  const existingBookCount = await Sach.countDocuments();
  if (!force && existingStaffCount > 0 && existingBookCount > 0) {
    return;
  }

  if (force) {
    await Promise.all([
      BinhLuan.deleteMany({}),
      TheoDoiMuonSach.deleteMany({}),
      Sach.deleteMany({}),
      TheLoai.deleteMany({}),
      NhaXuatBan.deleteMany({}),
      DocGia.deleteMany({}),
      NhanVien.deleteMany({})
    ]);
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('123456', salt);

  const admin = await NhanVien.create({
    HoTenNV: 'Nguyễn Minh Trung',
    ChucVu: 'Quản trị viên',
    SoDienThoai: '0999999999',
    Password: hashedPassword,
    DiaChi: 'Khu II, Đường 3/2, P. Xuân Khánh, Q. Ninh Kiều, TP. Cần Thơ'
  });

  const readers = await DocGia.insertMany([
    {
      HoLot: 'Nguyễn Minh',
      Ten: 'Thiện',
      NgaySinh: new Date('2005-10-18'),
      Phai: 'Nam',
      DiaChi: 'An Giang',
      SoDienThoai: '0912345678',
      MatKhau: hashedPassword,
      DiemUyTin: 100,
      TrangThai: true
    },
    {
      HoLot: 'Trần Thị',
      Ten: 'Mai',
      NgaySinh: new Date('2004-05-12'),
      Phai: 'Nữ',
      DiaChi: '456 Nguyễn Thị Minh Khai, Quận 3, TP.HCM',
      SoDienThoai: '0987654321',
      MatKhau: hashedPassword,
      DiemUyTin: 100,
      TrangThai: true
    },
    {
      HoLot: 'Lê Hoàng',
      Ten: 'Long',
      NgaySinh: new Date('2003-09-21'),
      Phai: 'Nam',
      DiaChi: '78 Lê Duẩn, Hải Châu, Đà Nẵng',
      SoDienThoai: '0905111222',
      MatKhau: hashedPassword,
      DiemUyTin: 95,
      TrangThai: true
    },
    {
      HoLot: 'Phạm Minh',
      Ten: 'Thư',
      NgaySinh: new Date('2005-02-14'),
      Phai: 'Nữ',
      DiaChi: '12 Đại lộ Hòa Bình, Ninh Kiều, Cần Thơ',
      SoDienThoai: '0933444555',
      MatKhau: hashedPassword,
      DiemUyTin: 90,
      TrangThai: true
    },
    {
      HoLot: 'Đỗ Anh',
      Ten: 'Tuấn',
      NgaySinh: new Date('2002-11-08'),
      Phai: 'Nam',
      DiaChi: '89 Lạch Tray, Ngô Quyền, Hải Phòng',
      SoDienThoai: '0977888999',
      MatKhau: hashedPassword,
      DiemUyTin: 85,
      TrangThai: true
    },
    {
      HoLot: 'Bùi Phương',
      Ten: 'Thảo',
      NgaySinh: new Date('2004-07-19'),
      Phai: 'Nữ',
      DiaChi: '102 Đồng Khởi, Biên Hòa, Đồng Nai',
      SoDienThoai: '0911222333',
      MatKhau: hashedPassword,
      DiemUyTin: 40,
      TrangThai: false
    }
  ]);

  const publishers = await NhaXuatBan.insertMany([
    { TenNXB: 'NXB Trẻ', DiaChi: '161B Lý Chính Thắng, Quận 3, TP.HCM' },
    { TenNXB: 'NXB Kim Đồng', DiaChi: '55 Quang Trung, Hai Bà Trưng, Hà Nội' },
    { TenNXB: 'NXB Giáo Dục', DiaChi: '81 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội' },
    { TenNXB: 'NXB Văn Học', DiaChi: '18 Nguyễn Trường Tộ, Ba Đình, Hà Nội' },
    { TenNXB: 'NXB Tổng Hợp TP.HCM', DiaChi: '62 Nguyễn Thị Minh Khai, Quận 1, TP.HCM' }
  ]);

  const categories = await TheLoai.insertMany([
    { TenLoai: 'Văn học Việt Nam', MoTa: 'Tác phẩm văn học trong nước hiện đại và kinh điển' },
    { TenLoai: 'Văn học Nước ngoài', MoTa: 'Tiểu thuyết và truyện dịch nổi tiếng thế giới' },
    { TenLoai: 'Khoa học & Lịch sử', MoTa: 'Tài liệu nghiên cứu khoa học, vũ trụ và lịch sử nhân loại' },
    { TenLoai: 'Kinh tế & Khởi nghiệp', MoTa: 'Sách quản trị, kinh doanh và tư duy khởi nghiệp' },
    { TenLoai: 'Kỹ năng sống', MoTa: 'Sách phát triển bản thân và giao tiếp ứng xử' }
  ]);

  const books = await Sach.insertMany([
    {
      TenSach: 'Dế Mèn Phiêu Lưu Ký',
      DonGia: 45000,
      SoQuyen: 50,
      SoQuyenConLai: 49,
      NamXuatBan: 2012,
      MaNXB: publishers[1]._id,
      MaLoai: categories[0]._id,
      TacGia: 'Tô Hoài',
      MoTa: 'Tác phẩm văn học thiếu nhi kinh điển kể về hành trình phiêu lưu đầy bài học của chú Dế Mèn.',
      TrangThai: true
    },
    {
      TenSach: 'Đất Rừng Phương Nam',
      DonGia: 65000,
      SoQuyen: 20,
      SoQuyenConLai: 20,
      NamXuatBan: 2014,
      MaNXB: publishers[0]._id,
      MaLoai: categories[0]._id,
      TacGia: 'Đoàn Giỏi',
      MoTa: 'Bức tranh thiên nhiên và con người Nam Bộ hào sảng qua góc nhìn cậu bé An.',
      TrangThai: true
    },
    {
      TenSach: 'Kính Vạn Hoa',
      DonGia: 95000,
      SoQuyen: 30,
      SoQuyenConLai: 29,
      NamXuatBan: 2018,
      MaNXB: publishers[1]._id,
      MaLoai: categories[0]._id,
      TacGia: 'Nguyễn Nhật Ánh',
      MoTa: 'Bộ truyện dài gắn liền với tuổi học trò của nhiều thế hệ bạn đọc Việt Nam.',
      TrangThai: true
    },
    {
      TenSach: 'Suối Nguồn',
      DonGia: 165000,
      SoQuyen: 10,
      SoQuyenConLai: 10,
      NamXuatBan: 2017,
      MaNXB: publishers[3]._id,
      MaLoai: categories[1]._id,
      TacGia: 'Ayn Rand',
      MoTa: 'Tiểu thuyết triết lý sâu sắc về chủ nghĩa cá nhân và tinh thần sáng tạo kiên định.',
      TrangThai: true
    },
    {
      TenSach: 'Lược Sử Thời Gian',
      DonGia: 125000,
      SoQuyen: 8,
      SoQuyenConLai: 8,
      NamXuatBan: 2015,
      MaNXB: publishers[2]._id,
      MaLoai: categories[2]._id,
      TacGia: 'Stephen Hawking',
      MoTa: 'Giải thích những khái niệm vũ trụ học từ Vụ Nổ Lớn đến hố đen một cách dễ hiểu.',
      TrangThai: true
    },
    {
      TenSach: 'Bố Già',
      DonGia: 115000,
      SoQuyen: 15,
      SoQuyenConLai: 15,
      NamXuatBan: 2016,
      MaNXB: publishers[3]._id,
      MaLoai: categories[1]._id,
      TacGia: 'Mario Puzo',
      MoTa: 'Kiệt tác tiểu thuyết về gia đình Corleone và những quy luật ngầm của quyền lực.',
      TrangThai: true
    },
    {
      TenSach: 'Nhà Giả Kim',
      DonGia: 70000,
      SoQuyen: 25,
      SoQuyenConLai: 24,
      NamXuatBan: 2019,
      MaNXB: publishers[1]._id,
      MaLoai: categories[1]._id,
      TacGia: 'Paulo Coelho',
      MoTa: 'Hành trình đi tìm kho báu và lắng nghe tiếng gọi của trái tim cậu bé chăn cừu Santiago.',
      TrangThai: true
    },
    {
      TenSach: 'Đắc Nhân Tâm',
      DonGia: 85000,
      SoQuyen: 18,
      SoQuyenConLai: 18,
      NamXuatBan: 2020,
      MaNXB: publishers[0]._id,
      MaLoai: categories[4]._id,
      TacGia: 'Dale Carnegie',
      MoTa: 'Nghệ thuật thu phục lòng người và giao tiếp ứng xử hiệu quả trong cuộc sống.',
      TrangThai: true
    },
    {
      TenSach: 'Hoàng Tử Bé',
      DonGia: 55000,
      SoQuyen: 22,
      SoQuyenConLai: 22,
      NamXuatBan: 2021,
      MaNXB: publishers[1]._id,
      MaLoai: categories[1]._id,
      TacGia: 'Antoine De Saint-Exupéry',
      MoTa: 'Câu chuyện ngụ ngôn thơ mộng về tình bạn, tình yêu và ý nghĩa thực sự của cuộc sống.',
      TrangThai: true
    },
    {
      TenSach: 'Súng, Vi Trùng Và Thép',
      DonGia: 185000,
      SoQuyen: 12,
      SoQuyenConLai: 11,
      NamXuatBan: 2020,
      MaNXB: publishers[2]._id,
      MaLoai: categories[2]._id,
      TacGia: 'Jared Diamond',
      MoTa: 'Công trình nghiên cứu lý giải sự phát triển không đồng đều của các nền văn minh nhân loại.',
      TrangThai: true
    },
    {
      TenSach: 'Khởi Nghiệp Tinh Gọn',
      DonGia: 145000,
      SoQuyen: 15,
      SoQuyenConLai: 15,
      NamXuatBan: 2021,
      MaNXB: publishers[4]._id,
      MaLoai: categories[3]._id,
      TacGia: 'Eric Ries',
      MoTa: 'Phương pháp xây dựng doanh nghiệp linh hoạt thông qua thử nghiệm và học hỏi liên tục.',
      TrangThai: true
    },
    {
      TenSach: 'Tôi Thấy Hoa Vàng Trên Cỏ Xanh',
      DonGia: 92000,
      SoQuyen: 22,
      SoQuyenConLai: 22,
      NamXuatBan: 2019,
      MaNXB: publishers[0]._id,
      MaLoai: categories[0]._id,
      TacGia: 'Nguyễn Nhật Ánh',
      MoTa: 'Những ký ức tuổi thơ trong trẻo, hồn nhiên tại một vùng quê nghèo miền Trung.',
      TrangThai: true
    }
  ]);

  const now = new Date();
  const daysAgo = (d) => new Date(now.getTime() - d * 86400000);
  const daysAhead = (d) => new Date(now.getTime() + d * 86400000);

  await TheoDoiMuonSach.insertMany([
    {
      MaDocGia: readers[0]._id,
      MaSach: books[2]._id,
      MSNV: null,
      TrangThai: 'CHO_DUYET',
      TienPhat: 0,
      DaThanhToanPhat: false,
      SoLanGiaHan: 0,
      TrangThaiGiaHan: 'KHONG'
    },
    {
      MaDocGia: readers[0]._id,
      MaSach: books[9]._id,
      MSNV: admin._id,
      NgayMuon: daysAgo(5),
      NgayTraDuKien: daysAhead(9),
      TrangThai: 'DANG_MUON',
      TienPhat: 0,
      DaThanhToanPhat: false,
      SoLanGiaHan: 0,
      TrangThaiGiaHan: 'KHONG'
    },
    {
      MaDocGia: readers[0]._id,
      MaSach: books[0]._id,
      MSNV: admin._id,
      NgayMuon: daysAgo(25),
      NgayTraDuKien: daysAgo(11),
      NgayTra: daysAgo(7),
      TrangThai: 'DA_TRA',
      TienPhat: 20000,
      DaThanhToanPhat: true,
      SoLanGiaHan: 0,
      TrangThaiGiaHan: 'KHONG'
    },
    {
      MaDocGia: readers[1]._id,
      MaSach: books[6]._id,
      MSNV: admin._id,
      NgayMuon: daysAgo(10),
      NgayTraDuKien: daysAhead(4),
      TrangThai: 'DANG_MUON',
      TienPhat: 0,
      DaThanhToanPhat: false,
      SoLanGiaHan: 0,
      TrangThaiGiaHan: 'CHO_DUYET_GIA_HAN'
    },
    {
      MaDocGia: readers[2]._id,
      MaSach: books[4]._id,
      MSNV: admin._id,
      NgayMuon: daysAgo(18),
      NgayTraDuKien: daysAgo(4),
      NgayTra: daysAgo(5),
      TrangThai: 'DA_TRA',
      TienPhat: 0,
      DaThanhToanPhat: false,
      SoLanGiaHan: 1,
      TrangThaiGiaHan: 'DA_GIA_HAN'
    },
    {
      MaDocGia: readers[3]._id,
      MaSach: books[7]._id,
      MSNV: admin._id,
      NgayMuon: daysAgo(22),
      NgayTraDuKien: daysAgo(8),
      NgayTra: daysAgo(3),
      TrangThai: 'DA_TRA',
      TienPhat: 25000,
      DaThanhToanPhat: false,
      SoLanGiaHan: 0,
      TrangThaiGiaHan: 'KHONG'
    }
  ]);

  await BinhLuan.insertMany([
    {
      MaDocGia: readers[0]._id,
      MaSach: books[0]._id,
      NoiDung: 'Cuốn sách gắn liền với tuổi thơ, rất đáng đọc lại nhiều lần.',
      NgayTao: daysAgo(6)
    },
    {
      MaDocGia: readers[1]._id,
      MaSach: books[6]._id,
      NoiDung: 'Nội dung nhẹ nhàng nhưng truyền cảm hứng sâu sắc.',
      NgayTao: daysAgo(3)
    },
    {
      MaDocGia: readers[2]._id,
      MaSach: books[4]._id,
      NoiDung: 'Giải thích các khái niệm vật lý thiên văn rất dễ tiếp cận.',
      NgayTao: daysAgo(2)
    }
  ]);

  console.log('Seeded database successfully');
};

const isDirectExecution = process.argv[1] && process.argv[1].endsWith('seedData.js');

if (isDirectExecution) {
  connectDB()
    .then(() => seedDatabase(true))
    .then(() => {
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}
