# Hướng dẫn Quản trị Tài khoản, Bảo mật Web (Miễn phí) & Đóng gói Bản `.MSI` (QL-GDNN Hoài Ân v3.0)

Tài liệu dành cho người mới bắt đầu quản trị hệ thống phân cấp **Admin → Giáo viên** trên cả **Web GitHub Pages** và **Bản cài đặt Windows (.MSI)**.

---

## 1. Đăng nhập lần đầu & Đổi mật khẩu Admin (Bắt buộc làm ngay)
- **Tài khoản Admin mặc định:** `admin` | **Mật khẩu mặc định:** `HoaiAn@2026`.
- Sau khi đăng nhập lần đầu, bấm **`🔑 Đổi MK`** ở góc dưới bên trái (hoặc vào **`🛡️ Quản trị Tài khoản`**) để đổi ngay sang mật khẩu riêng của bạn (tối thiểu 8 ký tự gồm chữ Hoa + số + ký tự đặc biệt).
- Toàn bộ mật khẩu được băm **SHA-256 lặp nhiều vòng kèm Salt ngẫu nhiên**, không bao giờ lưu mật khẩu dạng văn bản thường; nhập sai 5 lần liên tiếp hệ thống tự động khóa tạm 5 phút để chống dò mật khẩu.

---

## 2. Cách tạo tài khoản con & cấp cho Giáo viên tự đăng nhập (0đ, không cần thuê server)
1. Vào mục **`🛡️ Quản trị Tài khoản`** ở thanh menu trái.
2. Điền **Tên đăng nhập** (VD: `nguyenvana` hoặc `lethinhigv`), **Họ và tên**, chọn **Mật khẩu khởi tạo** (có nút `🎲 Sinh MK mạnh`), chọn **Phạm vi lớp được phép quản lý** (*Tất cả các lớp* hoặc chỉ lớp của giáo viên đó) và **Hạn dùng** (nếu cần).
3. Bấm **`+ Tạo tài khoản Giáo viên`**.
4. Trên hộp thoại **Phiếu bàn giao tài khoản**, bấm **`📋 Copy tin nhắn gửi Zalo`** (gồm sẵn Link kích hoạt 1 chạm `?invite=GDNN-ACC-...`, Tên đăng nhập và Mật khẩu khởi tạo) gửi cho giáo viên.
5. **Phía Giáo viên:** chỉ cần mở đường link trên máy tính hoặc điện thoại → hệ thống tự nạp an toàn bản băm tài khoản → giáo viên gõ Tên đăng nhập + Mật khẩu để vào làm việc (hệ thống tự nhắc đổi mật khẩu riêng ở lần đầu và tự gắn tên giáo viên vào mọi chữ ký số & Nhật ký).

---

## 3. Nâng cấp đồng bộ nhiều máy miễn phí 100% bằng Supabase (khi có 5–50 giáo viên)
GitHub Pages là web tĩnh nên gói cấp quyền ở Mục 2 chạy theo từng máy. Khi muốn **khóa tài khoản từ xa ngay lập tức** và **đồng bộ dữ liệu lớp giữa nhiều máy theo thời gian thực** với chi phí **0đ/tháng**:
1. Đăng ký tài khoản miễn phí tại [supabase.com](https://supabase.com) (Gói Free hỗ trợ 50.000 người dùng/tháng, 500MB database, HTTPS chuẩn ngân hàng).
2. Tạo 1 dự án mới tên `ql-gdnn-hoaian` (Region: Singapore).
3. Vào **SQL Editor**, chạy đoạn lệnh tạo bảng người dùng & đồng bộ có sẵn trong mục **`🛡️ Quản trị Tài khoản → ☁️ Đồng bộ Cloud miễn phí`**.
4. Vào **Project Settings → API**, sao chép **`Project URL`** và **`anon public key`** dán vào phần mềm.

---

## 4. Phương án bản cài đặt Windows `.MSI` (Chạy Offline trên máy tính giáo viên)
Khuyên dùng **2 cơ chế bảo vệ kết hợp** cho bản `.MSI`:
- **Cách 1 — Cấp Mã bản quyền Offline ký số (`GDNN-MSI-...`) — Khuyên dùng cho vùng sâu mất mạng (xã An Toàn, An Lão):**
  1. Đóng gói mã nguồn web này thành `.msi` miễn phí trên GitHub Actions (giống dự án `HKN-ScanTN` bằng **Electron + WiX** hoặc **Tauri v2 MSI**).
  2. Admin mở **`🛡️ Quản trị Tài khoản → 💿 Cấp Mã bản quyền .MSI`**, nhập *Tên giáo viên*, *Mã máy (hoặc ANY)* và *Hạn dùng* → bấm **Sinh mã `GDNN-MSI-...`** gửi cho giáo viên nhập 1 lần để mở khóa bản cài đặt (xác thực chữ ký SHA-256 hoàn toàn Offline, không cần Internet).
- **Cách 2 — Kết hợp Online + Offline 30 ngày (khi đã gắn Supabase):**
  - Giáo viên cài file `.msi`, đăng nhập lần đầu khi có Internet bằng đúng tài khoản Web; ứng dụng lưu phiên đã ký số để dùng Offline suốt 30 ngày; khi có mạng lại tự kiểm tra xem Admin có khóa hay gia hạn tài khoản không.
