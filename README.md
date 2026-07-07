# T1 Fan Project Archive

Dashboard công khai + trang admin quản lý các fan project của T1, dữ liệu gốc từ Google Sheet.

## Chạy local

```bash
npm install
npm run db:push   # tạo file SQLite dev.db theo schema
npm run db:seed    # nạp dữ liệu mẫu
npm run dev
```

Truy cập:
- Dashboard: http://localhost:3000
- Admin: http://localhost:3000/admin/login (email/mật khẩu lấy từ `.env`, mặc định `admin@t1.local` / `changeme123`)

## Trước khi deploy lên Vercel

1. Vào Vercel Dashboard → Storage → **Create Database** → chọn Postgres (Neon). Vercel tự inject `DATABASE_URL`.
2. Mở `prisma/schema.prisma`, đổi `provider = "sqlite"` thành `provider = "postgresql"`.
3. Vào Vercel Dashboard → Storage → **Create Blob Store** để bật upload ảnh thật (nếu không có, ảnh sẽ lưu tạm vào ổ đĩa local — không dùng được trên Vercel).
4. Set biến môi trường trong Vercel Project Settings: `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET` (chuỗi ngẫu nhiên dài), `BLOB_READ_WRITE_TOKEN` (Vercel tự tạo khi bạn tạo Blob Store).
5. Chạy `npx prisma db push` một lần để tạo bảng trên Postgres (có thể chạy qua Vercel CLI hoặc trong post-deploy).

## Cấu trúc dữ liệu

Xem `prisma/schema.prisma` — mỗi project có: tên, organizer, member (Faker/Oner/Keria/Doran/Peyz/DUO/TRIO/T1), category (LED/BOOTH/PROMO/GOM — chọn tay), status (RUNNING/UPCOMING/END — tự tính theo ngày), khu vực, country tab (Vietnam/KR/China/USA), địa chỉ, ảnh.
