# Foreverlove · Thiệp cưới online

<p>
  <a href="README.md"><b>Tiếng Việt</b></a> · <a href="README_EN.md">English</a>
</p>

Trang làm thiệp cưới online: cặp đôi chọn mẫu, điền thông tin, gửi cho mỗi khách một link riêng có tên khách trên thiệp.

**Trang thật:** https://foreverlove.info.vn

---

## Tính năng

**Cho khách mời**
- Thiệp mở trên điện thoại, có bìa và hiệu ứng mở thiệp, nhạc nền, album ảnh, lịch cưới, đếm ngược, bản đồ chỉ đường.
- Link riêng từng khách (`/ten-thiep?to=anh-nam`): thiệp hiện “Kính mời Anh Nam” thay cho “Quý Khách”.
- Xác nhận tham dự (RSVP), gửi lời chúc hiện như bình luận livestream.
- Hộp mừng cưới: mã VietQR tự tạo từ số tài khoản, hoặc ảnh QR riêng (MoMo, ngân hàng khác).

**Cho cặp đôi** (`/my-weddings`)
- 68 mẫu thiệp, ô chọn mẫu có ảnh bìa và tìm kiếm không dấu; một số mẫu có nhiều tông màu.
- Xem thử trực tiếp trong khung điện thoại; bấm vào ảnh trên thiệp để đổi ảnh.
- Sửa thẳng chữ trên thiệp (lời mời, tiêu đề, nhãn…), lưu riêng cho từng thiệp.
- Nhạc nền: bài có sẵn, link MP3 hoặc tải tệp lên, chọn đoạn nhạc muốn phát.
- Tạo link từng khách, tải danh sách ra file Excel.
- Bật/tắt live lời chúc trên thiệp.

**Cho quản trị** (`/admin`)
- Quản lý thiệp, yêu cầu làm thiệp, tài khoản.
- Sửa thiệp bất kỳ, tạo link khách hàng loạt, xem và xuất danh sách xác nhận tham dự ra Excel.
- Thêm CSS riêng cho từng thiệp.
- Báo đơn mới qua email và Telegram.

## Công nghệ

| Phần | Dùng |
|---|---|
| Khung | Next.js 16 (App Router), React 18, TypeScript |
| Chạy và đóng gói | Bun |
| Dữ liệu, đăng nhập | Firebase (Firestore, Auth) với firebase-admin ở máy chủ; đăng nhập Google, Facebook |
| Ảnh, nhạc | Cloudinary |
| Hiệu ứng 3D | Three.js (đóng gói riêng vào `public/three/`) |
| Thông báo | Gmail (Nodemailer), Telegram Bot |
| Triển khai | Vercel, tên miền tại Tenten |

## Chạy trên máy

Cần [Bun](https://bun.sh) và một project Firebase.

```bash
bun install
```

Tạo file `.env.local` ở thư mục gốc với các biến dưới đây, rồi chạy:

```bash
bun run dev
```

Mở http://localhost:3000.

### Biến môi trường

| Biến | Dùng cho |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Tên miền chính, dùng cho link chia sẻ, sitemap, SEO |
| `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`, `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` | Firebase phía trình duyệt |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | Khoá service account (JSON) cho firebase-admin |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Tải ảnh, nhạc |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Đăng nhập Google |
| `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET` | Đăng nhập Facebook |
| `ADMIN_PASSWORD` | Mật khẩu vào trang quản trị |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `ADMIN_NOTIFY_EMAIL` | Gửi email báo đơn mới |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Báo đơn mới qua Telegram |

Không đưa `.env.local` lên git.

### Lệnh

| Lệnh | Việc |
|---|---|
| `bun run dev` | Chạy máy chủ phát triển |
| `bun run build` | Đóng gói cảnh 3D rồi build Next.js |
| `bun run start` | Chạy bản đã build |

## Cấu trúc

```
app/                 Trang và API (App Router)
  page.tsx           Trang chủ
  [slug]/, w/[slug]/ Trang thiệp của từng cặp đôi (?to=<mã khách>)
  create/            Đặt làm thiệp
  my-weddings/       Cặp đôi sửa thiệp của mình
  admin/             Trang quản trị
  api/               Đăng nhập, lưu thiệp, tải ảnh, RSVP, dựng thiệp xem thử
components/          Giao diện React (home/, my/, admin/…)
lib/
  templates/         Các mẫu thiệp (file *Template.ts), mỗi mẫu dựng ra HTML
  textEdits.ts       Sửa chữ trên thiệp
  myWedding.ts       Dữ liệu thiệp cặp đôi sửa được, kiểm tra đầu vào
  xlsx.ts            Xuất file Excel
  three/             Cảnh 3D (build ra public/three/)
public/home/         Ảnh bìa và trang mẫu ở trang chủ
docs/trien-khai.md   Hướng dẫn triển khai lên Vercel và gắn tên miền
DESIGN.md            Quy chuẩn giao diện
firestore.rules, storage.rules   Luật bảo mật Firebase
```

## Triển khai

Xem [docs/trien-khai.md](docs/trien-khai.md): tạo project Vercel từ repo, nhập biến môi trường, gắn tên miền ở Tenten.

## Bản quyền

Phát hành theo giấy phép [MIT](LICENSE). © 2026 Pham Xuan Hau.
