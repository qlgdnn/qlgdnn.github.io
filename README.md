# Phần mềm Quản lý Giáo dục Nghề nghiệp — Trung tâm GDNN-GDTX Hoài Ân (v1.0.1.2)

Ứng dụng web tĩnh (Offline-First PWA + GitHub Pages + CI/CD tự động kiểm thử 16 nhóm) quản lý đồng bộ **9 phân hệ nghiệp vụ GDNN** chuẩn Nghị định `30/2020/NĐ-CP`, Thông tư `42/2015`, Thông tư `34/2018` (VBHN 5830), Thông tư `43/2015`, Quyết định `3966/QĐ-UBND` (21 nghề) và Nghị quyết `39/2025/NQ-HĐND` tỉnh Gia Lai.

## Nâng cấp nổi bật bản v1.0.1.2
1. **Thông tin Hỗ trợ kỹ thuật trực tiếp**: hiển thị **`Admin: Huỳnh Khánh Nhi • ĐT / Zalo: 0567477477`** (bấm gọi trực tiếp hoặc mở Zalo 1 chạm) ngay trên màn hình Đăng nhập, Quên mật khẩu và thanh bên Sidebar.
2. **Phân hệ mới `🔍 Tra cứu toàn hệ thống`** (đặt ngay trên `📊 Tổng quan & Liên kết`, mô-đun `js/search-engine.js`):
   - Tìm kiếm tức thì có dấu / không dấu bằng bất kỳ từ khóa ngắn hơn hoặc bằng độ dài tên trên **đa năm học**.
   - **Học viên (Họ tên / CCCD / SBD):** tự liệt kê lớp đang học, Mã lớp, Ngành nghề, Trình độ đào tạo, Địa chỉ HV, Địa điểm mở lớp, Năm đào tạo, Điểm/Xếp loại, Số hiệu CC.
   - **Giáo viên & Nhân sự (Họ tên / CCCD / Tài khoản):** tự liệt kê đầy đủ hồ sơ cá nhân, trình độ, hệ số lương, các lớp phụ trách & đánh giá xếp loại theo từng năm.
   - **Văn bản & Quyết định (Tên / Số QĐ / Ngày ban hành)**, **Giáo án (Tên / Số GA / Mô-đun)** và **Tất cả File** (Giáo trình, 16 PDF Định mức, 9 Sổ sách GV, 7 Hồ sơ Mở lớp, 5 Hồ sơ Kết thúc, Thư viện vnEdu, Dự toán, Tệp mới tải).
3. **Trọn bộ 06 Giáo trình gốc nguyên bản 100% dạng PDF (187 trang A4, 290 ảnh gốc — KHÔNG tóm tắt, KHÔNG cắt xén)**:
   - Chuyển đổi nguyên văn trực tiếp từ 5 tệp Word gốc (`MD01` 10 trang, `MD02` 42 trang, `MD03` 49 trang, `MD04` 35 trang, `MD05` 51 trang) và gộp đủ 1 bản **`Toàn khóa 5 Mô-đun (187 trang)`** xem toàn màn hình mượt mà.

## Nâng cấp nổi bật bản v1.0.1.2
1. **Giao diện Menu Sổ xuống kiểu Windows 11 (Phương án 10 — Lụa Trắng Siêu Gọn ~36px)**: đồng bộ toàn bộ thanh mục con trên tất cả phân hệ, gạch chân bung mượt từ giữa, Breadcrumb, ô Lọc nhanh mục con toàn hệ thống và phím tắt `Alt+1..9` / `Esc`.
2. **Cột Menu trái Kiểu 10C (Xổ dọc Accordion mượt)**: bổ sung nút đổi nhanh tông **Sáng Lụa Trắng / Navy Giáo dục** và nút **Thu gọn Sidebar (64px)** kèm Flyout nổi.
3. **Hỗ trợ chuẩn khóa Supabase 2027 (`sb_publishable_...`) song song khóa Legacy Anon (`eyJ...`)**: tự động điều chỉnh tiêu đề xác thực `apikey`, hiển thị nhãn nhận diện loại khóa và cảnh báo chặn nếu dán nhầm `sb_secret_...`.

## Phiên bản chính thức v1.0.1 (Build 30918)
1. **Sửa triệt để lỗi phân hệ `Hồ sơ Giáo viên` & rà soát 32/32 mô-đun JS**: đưa `isOwnedByUser` vào đúng `window.GDNN_AUTH`, cô lập lớp theo giáo viên, vá thêm 2 hàm gọi thiếu (`sortStudentsVietnameseABC`, `renderFullRegistrationPack`).
2. **Phân quyền chuẩn theo chức vụ & Nhật ký ký số cho Ban Giám đốc**: khóa chặt **Cài đặt hệ thống** và **Quản trị Tài khoản** cho riêng Admin; tự ẩn nhóm menu trống trên cột trái; mở mục **`5. Nhật ký ký số (SHA-256)`** ngay trong **Hồ sơ Trung tâm** cho Ban Giám đốc & Admin.
3. **Đồng bộ tức thì quản trị tài khoản & tự đăng xuất từ xa**: tự đóng dấu `_updatedAt` và đẩy ngay lên Supabase khi Admin đổi chức vụ, phân quyền hoặc khóa tài khoản; máy giáo viên tự cập nhật quyền hoặc tự đăng xuất ngay nếu bị khóa từ xa.
4. **Đèn báo trạng thái Cloud & tự nhắc cập nhật phiên bản cho 15 máy**: hiện rõ trạng thái đang chờ đẩy Cloud kèm nút `Đẩy ngay`, tự phát thông báo cập nhật khi Trung tâm phát hành phiên bản mới hơn.
5. **Vùng Nhiệm vụ & Lời nhắc cá nhân theo chức vụ + Thông báo cơ quan chung**: tự nhận diện vai trò để sắp xếp đúng đầu việc (Giáo viên, Giáo vụ, Kế toán, Ban Tuyển sinh, Tổ CM, Ban Giám đốc; Admin xem lọc tất cả), thêm ghi chú riêng tư từng tài khoản; giữ nguyên **Thông báo cơ quan** là vùng dữ liệu chung toàn Trung tâm.
6. **Sửa triệt để `Làm sạch dữ liệu nháp` cả cục bộ lẫn Supabase Cloud** (giữ nguyên Thông báo cơ quan, Thư viện cá nhân, Tài khoản, Chỉ tiêu 9 xã, 6 Giáo trình gốc & Biểu mẫu chuẩn) và **thu hồi hoàn toàn nút `✕`** ở thanh đầu trang & các thẻ nhỏ.
