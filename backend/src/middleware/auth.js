import jwt from 'jsonwebtoken';
import DocGia from '../models/DocGia.js';
import NhanVien from '../models/NhanVien.js';

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Vui lòng đăng nhập để tiếp tục.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'qlthu_vien_secret_key_2026');

    if (decoded.role === 'admin') {
      const staff = await NhanVien.findById(decoded.id).select('-Password');
      if (!staff) {
        return res.status(401).json({ message: 'Tài khoản quản trị không tồn tại.' });
      }
      req.user = { id: staff._id.toString(), role: 'admin', profile: staff };
      return next();
    }

    if (decoded.role === 'reader') {
      const reader = await DocGia.findById(decoded.id).select('-MatKhau');
      if (!reader) {
        return res.status(401).json({ message: 'Tài khoản độc giả không tồn tại.' });
      }
      if (!reader.TrangThai) {
        return res.status(403).json({ message: 'Tài khoản của bạn đã bị khóa bởi quản trị viên.' });
      }
      req.user = { id: reader._id.toString(), role: 'reader', profile: reader };
      return next();
    }

    return res.status(401).json({ message: 'Phiên đăng nhập không hợp lệ.' });
  } catch (error) {
    return res.status(401).json({ message: 'Phiên đăng nhập đã hết hạn hoặc không hợp lệ.' });
  }
};

export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'qlthu_vien_secret_key_2026');
    req.user = { id: decoded.id, role: decoded.role };
    return next();
  } catch (error) {
    return next();
  }
};

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Bạn không có quyền quản trị để thực hiện thao tác này.' });
  }
  return next();
};

export const requireReader = (req, res, next) => {
  if (!req.user || req.user.role !== 'reader') {
    return res.status(403).json({ message: 'Chức năng này chỉ dành cho độc giả.' });
  }
  return next();
};
