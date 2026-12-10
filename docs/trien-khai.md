# Triển khai lên foreverlove.info.vn

Hosting: Vercel. Tên miền đăng ký ở Tenten (DNS `ns-b1/b2/b3.tenten.vn`).

## 1. Tạo project trên Vercel

1. vercel.com → **Add New → Project** → chọn repo `hautee99/wedding-online`.
2. Framework: Next.js. Install Command: `bun install`. Build Command: `bun run build`.
3. Nhập biến môi trường (mục 3) rồi bấm **Deploy**.

## 2. Gắn tên miền

Trên Vercel: **Project → Settings → Domains**, thêm:

- `foreverlove.info.vn` (tên miền chính)
- `www.foreverlove.info.vn` → chọn **Redirect to foreverlove.info.vn**
- `staging.foreverlove.info.vn` → gắn vào nhánh `staging` (tuỳ chọn)

Trên Tenten: **Quản lý tên miền → foreverlove.info.vn → Quản lý DNS**, thêm:

| Loại | Host | Giá trị |
|---|---|---|
| A | `@` | `76.76.21.21` |
| CNAME | `www` | `cname.vercel-dns.com` |
| CNAME | `staging` | `cname.vercel-dns.com` |

Nếu Vercel hiện giá trị khác trong trang Domains thì dùng giá trị của Vercel. Xoá bản ghi A/CNAME mặc định trùng host (trang đỗ của Tenten). Chờ Vercel báo **Valid Configuration**; HTTPS được cấp tự động.

Kiểm tra từ máy:

```bash
dig +short foreverlove.info.vn
dig +short www.foreverlove.info.vn
```

## 3. Biến môi trường

**Settings → Environment Variables.** Biến `NEXT_PUBLIC_*` gắn vào lúc build: đổi xong phải **Redeploy**.

| Biến | Production | Preview |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://foreverlove.info.vn` | `https://staging.foreverlove.info.vn` |
| `SESSION_SECRET` | chuỗi riêng, ≥ 32 ký tự | chuỗi riêng khác |
| `NEXT_PUBLIC_FIREBASE_*` (6 biến), `FIREBASE_SERVICE_ACCOUNT_KEY` | project Firebase thật | nên dùng project Firebase thử nghiệm |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | như nhau | như nhau |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET` | như nhau | như nhau |
| `NEXT_PUBLIC_CONTACT_ZALO`, `_PHONE`, `_FACEBOOK` | như nhau | như nhau |

Tạo `SESSION_SECRET`: `openssl rand -base64 48`. Đánh dấu **Sensitive** cho mọi secret. Không đưa `ALLOW_DEMO_SOCIAL_LOGIN` lên Vercel.

Quyền quản trị gắn cố định với tài khoản Google `ADMIN_EMAIL` trong `lib/auth.ts`, chỉ có khi đăng nhập bằng Google; không cần biến môi trường.

Thiếu `NEXT_PUBLIC_SITE_URL` thì bản build production vẫn dùng `https://foreverlove.info.vn` (xem `lib/site.ts`).

## 4. Đăng nhập Google / Facebook

- Google Cloud Console → Credentials → OAuth client:
  - Authorized JavaScript origins: `https://foreverlove.info.vn`
  - Authorized redirect URIs: `https://foreverlove.info.vn/api/auth/callback/google` (thêm bản `staging.` nếu dùng)
- Meta for Developers → Facebook Login → Settings:
  - Valid OAuth Redirect URIs: `https://foreverlove.info.vn/api/auth/callback/facebook`
  - App Domains: `foreverlove.info.vn`
- Firebase Console → Authentication → Settings → Authorized domains: thêm `foreverlove.info.vn`.

## 5. Kiểm tra sau khi lên

- `https://foreverlove.info.vn` mở được, `www.` chuyển về tên miền chính.
- `https://foreverlove.info.vn/robots.txt` và `/sitemap.xml` dùng tên miền mới.
- Đăng nhập Google/Facebook, mở một thiệp thật, gửi xác nhận tham dự và lời chúc.
- Thêm tên miền vào Google Search Console.
