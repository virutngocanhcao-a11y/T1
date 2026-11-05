# T1 Fan Project Archive

Dashboard công khai + trang admin quản lý các fan project của T1, dữ liệu gốc từ Google Sheet.

Database: Postgres (Supabase), dùng chung một DB cho cả local dev và production trên Vercel.

## Chạy local

```bash
npm install
npm run dev
```

`.env` trỏ tới DB Supabase dùng chung với production — không cần cài Postgres local. Nếu cần tạo lại bảng hoặc seed lại dữ liệu:

```bash
npx prisma db push   # đồng bộ schema lên Postgres
npm run db:seed       # xoá sạch và nạp lại 303 project từ prisma/seed-data/*.csv
```

Truy cập:
- Dashboard: http://localhost:3000
- Admin: http://localhost:3000/admin/login (email/mật khẩu lấy từ `.env`, mặc định `admin@t1.local` / `changeme123`)

Sau khi pull code có thay đổi schema (ví dụ bảng `AdSlot` cho quảng cáo), chạy `npx prisma db push` một lần.

## Quảng cáo hai bên lề

Admin → **Quản lý quảng cáo** (`/admin/ads`): 4 vị trí, vị trí 1–2 ở lề trái, 3–4 ở lề phải. Mỗi vị trí gồm 1 ảnh banner + link chuyển tiếp. Banner hiển thị cố định (sticky) khi cuộn trên trang chủ và trang chi tiết project, chỉ ở màn hình rộng ≥ 1440px; vị trí không có ảnh sẽ tự ẩn.

## Khởi tạo database Supabase (không cần máy tính)

1. Tạo project trên supabase.com (region Singapore).
2. Supabase → **SQL Editor** → dán toàn bộ nội dung `prisma/supabase-init.sql` → **Run**. File này tạo bảng và nạp 303 project gốc; chỉ chạy 1 lần trên database trống.
3. Supabase → **Connect** → lấy chuỗi *Transaction pooler* (cổng 6543) và *Session pooler* (cổng 5432), điền vào `DATABASE_URL` / `DATABASE_URL_UNPOOLED` theo mẫu trong `.env.example`.

## Deploy lên Vercel

1. Trong Vercel Project Settings → Environment Variables, đảm bảo có: `DATABASE_URL`, `DATABASE_URL_UNPOOLED` (chuỗi kết nối Supabase, xem `.env.example`), cùng `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET`.
2. Ảnh upload lưu trên **Cloudflare R2** (không tính phí Data Transfer, tránh lặp lại sự cố Vercel Blob bị khoá do vượt quota). Cần set 5 biến môi trường trong Vercel: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL` — lấy từ Cloudflare Dashboard → R2 → bucket đã tạo (bật Public Access lấy `R2_PUBLIC_URL`) → Manage R2 API Tokens (lấy Access Key ID/Secret).
3. Push code lên `main`, Vercel tự build và deploy.

## Cấu trúc dữ liệu

Xem `prisma/schema.prisma` — mỗi project có: tên, organizer, member (Faker/Oner/Keria/Doran/Peyz/DUO/TRIO/T1), category (LED/BOOTH/PROMO), promoType (chỉ khi category = PROMO), status (RUNNING/UPCOMING/END — tự tính theo ngày, không sửa tay), khu vực, country tab (có thể chọn nhiều: Vietnam/KR/China/USA), địa chỉ, ảnh.
