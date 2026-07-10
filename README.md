# T1 Fan Project Archive

Dashboard công khai + trang admin quản lý các fan project của T1, dữ liệu gốc từ Google Sheet.

Database: Postgres (Neon), dùng chung một DB cho cả local dev và production trên Vercel.

## Chạy local

```bash
npm install
npm run dev
```

`.env` đã trỏ sẵn tới DB Neon dùng chung với production — không cần cài Postgres local. Nếu cần tạo lại bảng hoặc seed lại dữ liệu:

```bash
npx prisma db push   # đồng bộ schema lên Postgres
npm run db:seed       # xoá sạch và nạp lại 303 project từ prisma/seed-data/*.csv
```

Truy cập:
- Dashboard: http://localhost:3000
- Admin: http://localhost:3000/admin/login (email/mật khẩu lấy từ `.env`, mặc định `admin@t1.local` / `changeme123`)

## Deploy lên Vercel

1. Trong Vercel Project Settings → Environment Variables, đảm bảo có: `DATABASE_URL`, `DATABASE_URL_UNPOOLED` (Vercel tự thêm khi bạn tạo Postgres Storage và connect vào project), cùng `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET`.
2. Ảnh upload lưu trên **Cloudflare R2** (không tính phí Data Transfer, tránh lặp lại sự cố Vercel Blob bị khoá do vượt quota). Cần set 5 biến môi trường trong Vercel: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL` — lấy từ Cloudflare Dashboard → R2 → bucket đã tạo (bật Public Access lấy `R2_PUBLIC_URL`) → Manage R2 API Tokens (lấy Access Key ID/Secret).
3. Push code lên `main`, Vercel tự build và deploy.

## Cấu trúc dữ liệu

Xem `prisma/schema.prisma` — mỗi project có: tên, organizer, member (Faker/Oner/Keria/Doran/Peyz/DUO/TRIO/T1), category (LED/BOOTH/PROMO), promoType (chỉ khi category = PROMO), status (RUNNING/UPCOMING/END — tự tính theo ngày, không sửa tay), khu vực, country tab (có thể chọn nhiều: Vietnam/KR/China/USA), địa chỉ, ảnh.
