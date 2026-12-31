# Quy trình Liên kết Dữ liệu & Phân cấp Chức năng — QL-GDNN Hoài Ân v2.0.0

## 1. Luồng liên kết 1 chiều (Single Source of Truth)
1. **Năm học (Sidebar Dropdown)** -> tách biệt toàn bộ Lớp, Học viên, Giáo án, Lịch sử In Bằng theo từng năm học.
2. **Tuyển sinh & Lớp nghề** -> nhập danh sách 1 lần, theo dõi Checklist 6/6, sinh tự động Bộ Hồ sơ Đăng ký (0 -> 1/1.1 -> 2 -> 3 -> 4) và QĐ Mở lớp.
3. **Hồ sơ Giáo viên** -> quản lý Giáo án (Offline/NotebookLM/Gemini AI), Ký số PNG tách nền + SHA-256, Ngân hàng đề cân bằng 25% (3A-3B-3C-3D), Phiếu Hội giảng 100 điểm, Điểm 5 Mô-đun (0.4 QT + 0.6 KTKT) và Chấm công 60 ngày.
4. **In Bằng & Sổ gốc** -> nạp trực tiếp từ Lớp đang mở hoặc Import Excel/Word/PDF -> Bảng 12 cột (DS_inbang) -> Kiểm tra QA -> In phôi cứng A4 ngang (TT 34/2018) -> Sổ SOCCC(BC/BS) & Thư viện `DS_Inbang_nghe_2026.zip`.
5. **Chi phí & Định mức KT-KT** -> Tra cứu 21 nghề (QĐ 3966/QĐ-UBND, có cảnh báo kiểm toán PL 13 & PL 20) -> Lập Dự toán 3 phần (A - Trần hỗ trợ, B - 6 mục chi phí đào tạo, C - Tiền ăn 50.000đ/ngày theo NQ 39/2025/NQ-HĐND Gia Lai) -> Đối chiếu tự động Quyết toán thực chi.
