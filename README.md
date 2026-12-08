# Photo Sharing App – Final Project

- `photo-sharing-server/`: backend (Node.js, Express, MongoDB/Mongoose, express-session)
- `photo-sharing-v1/`: frontend (React, MUI, React Router)

## Chạy trên GitHub Codespaces

1. **Code → Codespaces → Create codespace on main.**
2. File `photo-sharing-server/.env` đã có sẵn `DB_URL` (database MongoDB Atlas dùng cho bài) và `SESSION_SECRET`, nên không cần cấu hình thêm. Muốn dùng database khác thì sửa `DB_URL` trong file này.
3. Terminal 1 – backend:
   ```
   cd photo-sharing-server
   npm install
   node ./db/dbLoad.js
   npm start
   ```
4. Terminal 2 – frontend:
   ```
   cd photo-sharing-v1
   npm install
   npm start
   ```
5. Mở cổng **3000** (tab PORTS).

## Chạy trên máy

Làm bước 3–4, rồi mở `http://localhost:3000`.

## Tài khoản mẫu

Login name là họ viết thường: `malcolm`, `ripley`, `took`, `kenobi`, `ludgate`, `ousterhout`. Mật khẩu: `weak`.

## API

| Method | URL | Mô tả |
|---|---|---|
| POST | `/api/admin/login` | Đăng nhập (`login_name`, `password`) |
| POST | `/api/admin/logout` | Đăng xuất |
| POST | `/api/user` | Đăng ký |
| GET | `/api/user/list` | Danh sách user |
| GET | `/api/user/:id` | Chi tiết user |
| GET | `/api/photosOfUser/:id` | Ảnh và comment của user |
| POST | `/api/commentsOfPhoto/:photo_id` | Thêm comment |
| POST | `/api/photos/new` | Upload ảnh (field `uploadedphoto`) |

Mọi API trừ login, logout và đăng ký đều trả 401 nếu chưa đăng nhập.
