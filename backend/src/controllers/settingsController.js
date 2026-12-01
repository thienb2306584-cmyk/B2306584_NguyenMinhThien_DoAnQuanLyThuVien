import CaiDat from '../models/CaiDat.js';

export const getSettings = async (req, res) => {
  try {
    let settings = await CaiDat.findOne();
    if (!settings) {
      settings = await CaiDat.create({});
    }
    return res.json(settings);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi tải cài đặt hệ thống.' });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const {
      thoiGianMuonToiDa,
      gioiHanSachMuon,
      phiPhatTreHan,
      diemUyTinToiThieu,
      soNgayGiaHan,
      soLanGiaHanToiDa
    } = req.body;

    let settings = await CaiDat.findOne();
    if (!settings) {
      settings = new CaiDat();
    }

    if (thoiGianMuonToiDa !== undefined) settings.thoiGianMuonToiDa = Math.max(1, Number(thoiGianMuonToiDa));
    if (gioiHanSachMuon !== undefined) settings.gioiHanSachMuon = Math.max(1, Number(gioiHanSachMuon));
    if (phiPhatTreHan !== undefined) settings.phiPhatTreHan = Math.max(0, Number(phiPhatTreHan));
    if (diemUyTinToiThieu !== undefined) {
      settings.diemUyTinToiThieu = Math.min(100, Math.max(0, Number(diemUyTinToiThieu)));
    }
    if (soNgayGiaHan !== undefined) settings.soNgayGiaHan = Math.max(1, Number(soNgayGiaHan));
    if (soLanGiaHanToiDa !== undefined) settings.soLanGiaHanToiDa = Math.max(0, Number(soLanGiaHanToiDa));

    await settings.save();
    return res.json({ message: 'Lưu cài đặt quy định thành công.', settings });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi cập nhật cài đặt hệ thống.' });
  }
};
