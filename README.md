# Hệ thống Quản lý Mượn Sách Thư viện

Ứng dụng web quản lý mượn trả sách xây dựng theo kiến trúc MEVN Stack (MongoDB, Express.js, Vue 3, Node.js) kết hợp Pinia và Tailwind CSS.

## Công nghệ sử dụng

- **Frontend**: Vue 3, Vite, Vue Router, Pinia, Axios, Tailwind CSS
- **Backend**: Node.js, Express.js, JWT, bcryptjs, Multer, SheetJS (`xlsx`)
- **Cơ sở dữ liệu**: MongoDB, Mongoose

## Cấu trúc thư mục

- `backend/`: RESTful API, models Mongoose (`DOCGIA`, `NHANVIEN`, `SACH`, `NHAXUATBAN`, `THE_LOAI`, `THEODOIMUONSACH`, `BINH_LUAN`, `CAIDAT`, `LIENHE`) và dữ liệu mẫu (`src/seed/seedData.js`)
- `frontend/`: Ứng dụng SPA Vue 3 dành cho Người dùng vãng lai, Độc giả và Quản trị viên

## Cài đặt và Khởi chạy

1. Khởi động MongoDB tại `mongodb://127.0.0.1:27017/qlthu_vien`.
2. Cài đặt và chạy Backend:
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run seed
   npm start
   ```
3. Cài đặt và chạy Frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Tài khoản mẫu sau khi seed

- **Quản trị viên**: SĐT `0999999999` / Mật khẩu `123456`
- **Độc giả**: SĐT `0912345678` / Mật khẩu `123456`
- **Độc giả bị khóa (kiểm thử)**: SĐT `0911222333` / Mật khẩu `123456`
