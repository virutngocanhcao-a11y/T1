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
2. Vào Vercel Dashboard → Storage → **Create Blob Store** để bật upload ảnh thật (nếu không có, ảnh sẽ lưu tạm vào ổ đĩa local — không dùng được trên Vercel vì filesystem không thường trực). Sau khi tạo, thêm biến `BLOB_READ_WRITE_TOKEN` nếu chưa tự động có.
3. Push code lên `main`, Vercel tự build và deploy.

## Cấu trúc dữ liệu

Xem `prisma/schema.prisma` — mỗi project có: tên, organizer, member (Faker/Oner/Keria/Doran/Peyz/DUO/TRIO/T1), category (LED/BOOTH/PROMO), promoType (chỉ khi category = PROMO), status (RUNNING/UPCOMING/END — tự tính theo ngày, không sửa tay), khu vực, country tab (có thể chọn nhiều: Vietnam/KR/China/USA), địa chỉ, ảnh.
