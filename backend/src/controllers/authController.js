import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import DocGia from '../models/DocGia.js';
import NhanVien from '../models/NhanVien.js';

const PHONE_REGEX = /^(0|\+84)[0-9]{9,10}$/;

const signToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'qlthu_vien_secret_key_2026',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

export const registerReader = async (req, res) => {
  try {
    const { HoLot, Ten, SoDienThoai, MatKhau, XacNhanMatKhau, NgaySinh, Phai, DiaChi } = req.body;

    if (!HoLot || !Ten || !SoDienThoai || !MatKhau || !XacNhanMatKhau) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin bắt buộc.' });
    }

    if (!PHONE_REGEX.test(SoDienThoai.trim())) {
      return res.status(400).json({ message: 'Số điện thoại không hợp lệ.' });
    }

    if (MatKhau.length < 6) {
      return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 6 ký tự.' });
    }

    if (MatKhau !== XacNhanMatKhau) {
      return res.status(400).json({ message: 'Mật khẩu và xác nhận mật khẩu không trùng khớp.' });
    }

    const existing = await DocGia.findOne({ SoDienThoai: SoDienThoai.trim() });
    if (existing) {
      return res.status(409).json({ message: 'Số điện thoại đã được đăng ký trong hệ thống.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(MatKhau, salt);

    const newReader = await DocGia.create({
      HoLot: HoLot.trim(),
      Ten: Ten.trim(),
      SoDienThoai: SoDienThoai.trim(),
      MatKhau: hashedPassword,
      NgaySinh: NgaySinh ? new Date(NgaySinh) : undefined,
      Phai: Phai || 'Nam',
      DiaChi: DiaChi ? DiaChi.trim() : '',
      DiemUyTin: 100,
      TrangThai: true
    });

    const readerObj = newReader.toJSON();
    delete readerObj.MatKhau;

    return res.status(201).json({
      message: 'Đăng ký tài khoản thành công.',
      user: readerObj
    });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi máy chủ khi đăng ký tài khoản.' });
  }
};
export const adminLogin = async (req, res) => {
  try {
    const { SoDienThoai, MatKhau, role } = req.body;
    if (!SoDienThoai || !MatKhau) {
      return res.status(400).json({ message: 'Vui lòng nhập số điện thoại và mật khẩu.' });
    }

    if (!PHONE_REGEX.test(SoDienThoai.trim())) {
      return res.status(400).json({ message: 'Số điện thoại không hợp lệ.' });
    }
    if (role !== 'admin') {
      return res.status(400).json({ message: 'Yêu cầu nhập tài khoản admin.' });
    }
    const staff = await NhanVien.findOne({ SoDienThoai: SoDienThoai.trim() });
    if (!staff) {
      return res.status(401).json({ message: 'Số điện thoại hoặc mật khẩu không chính xác.' });
    }
    const isMatch = await bcrypt.compare(MatKhau, staff.Password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Số điện thoại hoặc mật khẩu không chính xác.' });
    }
    const token = signToken(staff._id.toString(), 'admin');
    const staffObj = staff.toJSON();
    delete staffObj.Password;
    return res.json({ token, role: 'admin', user: staffObj });

  } catch (error) {
    return res.status(500).json({ message: 'Lỗi máy chủ khi đăng nhập.' });
  }
}
export const login = async (req, res) => {
  try {
    const { SoDienThoai, MatKhau, role } = req.body;

    if (!SoDienThoai || !MatKhau) {
      return res.status(400).json({ message: 'Vui lòng nhập số điện thoại và mật khẩu.' });
    }

    if (!PHONE_REGEX.test(SoDienThoai.trim())) {
      return res.status(400).json({ message: 'Số điện thoại không hợp lệ.' });
    }

    if (role === 'admin') {
      return res.status(400).json({ message: 'Không tồn tại tài khoản admin.' });
    }

    const reader = await DocGia.findOne({ SoDienThoai: SoDienThoai.trim() });
    if (!reader) {
      return res.status(401).json({ message: 'Số điện thoại hoặc mật khẩu không chính xác.' });
    }
    const isMatch = await bcrypt.compare(MatKhau, reader.MatKhau);
    if (!isMatch) {
      return res.status(401).json({ message: 'Số điện thoại hoặc mật khẩu không chính xác.' });
    }
    if (!reader.TrangThai) {
      return res.status(403).json({ message: 'Tài khoản của bạn đã bị khóa bởi quản trị viên.' });
    }

    const token = signToken(reader._id.toString(), 'reader');
    const readerObj = reader.toJSON();
    delete readerObj.MatKhau;
    return res.json({ token, role: 'reader', user: readerObj });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi máy chủ khi đăng nhập.' });
  }
};

export const getMe = async (req, res) => {
  return res.json({ role: req.user.role, user: req.user.profile });
};

export const updateProfile = async (req, res) => {
  try {
    const uploadedPath = req.file ? `/uploads/${req.file.filename}` : null;

    if (req.user.role === 'admin') {
      const { HoTenNV, DiaChi, ChucVu } = req.body;
      const updateData = {};
      if (HoTenNV !== undefined && HoTenNV.trim()) updateData.HoTenNV = HoTenNV.trim();
      if (DiaChi !== undefined) updateData.DiaChi = DiaChi.trim();
      if (ChucVu !== undefined && ChucVu.trim()) updateData.ChucVu = ChucVu.trim();
      if (uploadedPath) updateData.HinhAnh = uploadedPath;

      const updated = await NhanVien.findByIdAndUpdate(req.user.id, updateData, { new: true }).select('-Password');
      return res.json({ message: 'Cập nhật hồ sơ quản trị thành công.', user: updated });
    }

    const { HoLot, Ten, NgaySinh, Phai, DiaChi } = req.body;
    const updateData = {};
    if (HoLot !== undefined && HoLot.trim()) updateData.HoLot = HoLot.trim();
    if (Ten !== undefined && Ten.trim()) updateData.Ten = Ten.trim();
    if (NgaySinh !== undefined) updateData.NgaySinh = NgaySinh ? new Date(NgaySinh) : null;
    if (Phai !== undefined) updateData.Phai = Phai;
    if (DiaChi !== undefined) updateData.DiaChi = DiaChi.trim();
    if (uploadedPath) updateData.HinhAnh = uploadedPath;

    const updated = await DocGia.findByIdAndUpdate(req.user.id, updateData, { new: true }).select('-MatKhau');
    return res.json({ message: 'Cập nhật thông tin cá nhân thành công.', user: updated });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi cập nhật thông tin cá nhân.' });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { matKhauCu, matKhauMoi, xacNhanMatKhauMoi } = req.body;

    if (!matKhauCu || !matKhauMoi || !xacNhanMatKhauMoi) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ thông tin mật khẩu.' });
    }

    if (matKhauMoi.length < 6) {
      return res.status(400).json({ message: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
    }

    if (matKhauMoi !== xacNhanMatKhauMoi) {
      return res.status(400).json({ message: 'Xác nhận mật khẩu mới không trùng khớp.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(matKhauMoi, salt);

    if (req.user.role === 'admin') {
      const staff = await NhanVien.findById(req.user.id);
      const isMatch = await bcrypt.compare(matKhauCu, staff.Password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Mật khẩu hiện tại không chính xác.' });
      }
      staff.Password = hashed;
      await staff.save();
      return res.json({ message: 'Đổi mật khẩu thành công.' });
    }

    const reader = await DocGia.findById(req.user.id);
    const isMatch = await bcrypt.compare(matKhauCu, reader.MatKhau);
    if (!isMatch) {
      return res.status(400).json({ message: 'Mật khẩu hiện tại không chính xác.' });
    }
    reader.MatKhau = hashed;
    await reader.save();
    return res.json({ message: 'Đổi mật khẩu thành công.' });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi đổi mật khẩu.' });
  }
};
