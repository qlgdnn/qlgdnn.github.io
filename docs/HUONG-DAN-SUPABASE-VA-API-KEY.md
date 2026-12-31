# Hướng dẫn Cài đặt Đồng bộ 2 chiều Supabase (0đ) & 3 API Key Xoay vòng — QL-GDNN Hoài Ân v1.0.1

## 1. Tạo dự án Supabase miễn phí (3 phút)
1. Truy cập https://supabase.com -> đăng nhập bằng tài khoản Google (Gmail).
2. Bấm **New project** -> đặt tên `ql-gdnn-hoaian` -> chọn Region **Southeast Asia (Singapore)** -> đặt mật khẩu Database -> bấm **Create new project** (chờ ~1 phút).

## 2. Chạy 1 đoạn lệnh SQL duy nhất
1. Ở thanh trái Supabase, bấm **SQL Editor** -> **New query**.
2. Mở phần mềm **QL-GDNN Hoài Ân v1.0.1** -> **Cài đặt & Đồng bộ** -> bấm **📋 Copy lệnh SQL (chạy 1 lần)**.
3. Dán vào ô SQL Editor trên Supabase -> bấm nút xanh **RUN**. Khi thấy `Success. No rows returned` là xong!

## 3. Lấy 2 mã kết nối dán vào Phần mềm
1. Ở thanh trái Supabase, bấm **Project Settings** (bánh răng dưới cùng) -> chọn **API** (hoặc **Data API / API Keys**).
2. Copy **Project URL** (`https://xxxx.supabase.co`) và **Publishable Key chuẩn 2027** (`sb_publishable_...`) hoặc **Legacy anon public key** (`eyJhbGci...`). Tuyệt đối không dùng Secret Key (`sb_secret_...`).
3. Dán vào mục **Cài đặt & Đồng bộ** trên QL-GDNN Hoài Ân -> bấm **💾 Lưu kết nối** -> bấm **🔍 Kiểm tra 3 bảng** -> bấm **☁️ Đồng bộ 2 chiều ngay**.

## 4. Kết nối nhanh cho 15 máy giáo viên & Ban Giám đốc (1 chạm)
- Sau khi máy Admin kết nối thành công, bấm nút **📲 Copy Link gửi Zalo (15 máy)** gửi vào nhóm Zalo Trung tâm.
- Giáo viên mở đường link đó là máy tự cấu hình Supabase ngay, cả bản **Web** lẫn bản **Windows `.MSI`** đều đồng bộ chung dữ liệu 2 chiều theo từng bản ghi (không bao giờ ghi đè mất bài của nhau).

## 5. Thiết lập 2–3 API Key AI tự động xoay vòng
- Vào https://aistudio.google.com/apikey lấy 1–2 mã Gemini (`AIza...`) từ 2 Gmail khác nhau (hoặc thêm 1 mã Groq `gsk_...` tại https://console.groq.com/keys).
- Dán vào **Key 1 (Chính)**, **Key 2 (Dự phòng 1)**, **Key 3 (Dự phòng 2)** trong **Cài đặt & Đồng bộ** -> bấm **🔍 Kiểm tra & Lưu cả 3 Key**.
