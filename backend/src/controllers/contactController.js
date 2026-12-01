import LienHe from '../models/LienHe.js';

export const submitContact = async (req, res) => {
  try {
    const { HoTen, Email, TieuDe, NoiDung } = req.body;
    if (!HoTen || !Email || !TieuDe || !NoiDung) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin liên hệ.' });
    }
    const created = await LienHe.create({
      HoTen: HoTen.trim(),
      Email: Email.trim(),
      TieuDe: TieuDe.trim(),
      NoiDung: NoiDung.trim()
    });
    return res.status(201).json({
      message: 'Đã gửi tin nhắn liên hệ thành công. Chúng tôi sẽ phản hồi sớm nhất.',
      contact: created
    });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi gửi thông tin liên hệ.' });
  }
};

export const getContacts = async (req, res) => {
  try {
    const contacts = await LienHe.find().sort({ createdAt: -1 });
    return res.json(contacts);
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi khi tải danh sách liên hệ.' });
  }
};
