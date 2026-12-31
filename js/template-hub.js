// Trung tâm Quản lý & Phân phối Mẫu Hồ sơ Tập trung (Cài đặt & Đồng bộ -> 5. Mẫu hồ sơ — v3.8.0)
// Quy ước duy nhất: Mọi thao tác Tải mẫu / Cập nhật mẫu / Xóa mẫu / Gửi mẫu lên hệ thống chỉ thực hiện tại đây;
// các bộ phận khác chỉ sử dụng mẫu đã phát hành và không có quyền cập nhật mẫu!
window.GDNN_TEMPLATES = (function () {
  const CATEGORIES = [
    {
      key: "molop",
      num: "1",
      icon: "📁",
      title: "Mẫu Hồ sơ Mở lớp",
      shortTitle: "Hồ sơ Mở lớp",
      desc: "7 biểu mẫu Mở lớp chuẩn NĐ 30, Form 30 cột đầu vào, Bộ ĐK 0→4 & Chỉ tiêu 9 Xã.",
      targetDepts: ["Tuyển sinh & Hồ sơ ĐK", "Ban Tuyển sinh", "Hồ sơ Trung tâm", "Hồ sơ Kế toán"]
    },
    {
      key: "ketthuc",
      num: "2",
      icon: "🏅",
      title: "Mẫu Hồ sơ Kết thúc lớp",
      shortTitle: "Hồ sơ Kết thúc",
      desc: "5 biểu mẫu Xét tốt nghiệp (QĐ 171, Biên bản, QĐ 172, BC 239) & DS Ký nhận Tiền ăn NQ 39.",
      targetDepts: ["Hồ sơ Trung tâm", "Hồ sơ Kế toán", "Giáo vụ, VPP & In Bằng"]
    },
    {
      key: "chuyenmon",
      num: "3",
      icon: "📚",
      title: "Mẫu Hồ sơ Chuyên môn",
      shortTitle: "Hồ sơ Chuyên môn",
      desc: "Mẫu Giáo án Tích hợp/KT, Ngân hàng Đề KT 25%, 4 File Sổ sách GV, VPP & Hồ sơ Viên chức.",
      targetDepts: ["Hồ sơ Giáo viên", "Thư viện & HS Chuyên môn", "Giáo vụ, VPP & In Bằng", "Hồ sơ Viên chức"]
    },
    {
      key: "chungtu",
      num: "4",
      icon: "🧾",
      title: "Mẫu Hồ sơ chứng từ lớp",
      shortTitle: "Hồ sơ chứng từ lớp",
      desc: "Trọn bộ 8 nhóm — 41 chứng từ lớp (KG & VPP, Bế giảng, Địa điểm, NVL, Vận chuyển & 3 nhóm Nông nghiệp).",
      targetDepts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Trung tâm", "Hồ sơ Kế toán"]
    },
    {
      key: "phieudg",
      num: "5",
      icon: "🏆",
      title: "Mẫu Phiếu đánh giá & Giấy đi đường",
      shortTitle: "Phiếu đánh giá & Giấy đi đường",
      desc: "3 Phụ lục Phiếu đánh giá bài giảng Hội giảng + Phiếu bổ sung LLVC HS03 + Giấy đi đường C16-HD + Tự báo công tác phí.",
      targetDepts: ["Hồ sơ Giáo viên (Mục 6)", "Hồ sơ Viên chức"]
    }
  ];

  const BUILTIN_TEMPLATES = [
    // === NHÓM 1: MẪU HỒ SƠ MỞ LỚP ===
    { key: "pl17_ctdt",      cat: "molop",     ext: "DOC",  storeBucket: "customOpeningForms", title: "0. Chương trình nghề (Phụ lục 17)", desc: "Chương trình đào tạo sơ cấp nghề 5 mô-đun, phân bổ LT/TH/KT kèm khối ký ban hành.", depts: ["Tuyển sinh", "Hồ sơ Trung tâm"] },
    { key: "qd_hdts",        cat: "molop",     ext: "DOC",  storeBucket: "customOpeningForms", title: "1. QĐ Thành lập Hội đồng tuyển sinh", desc: "Quyết định thành lập Hội đồng tuyển sinh lớp nghề theo TT 79/2026 & NĐ 30.", depts: ["Tuyển sinh", "Hồ sơ Trung tâm"] },
    { key: "bb_xettuyen",    cat: "molop",     ext: "DOC",  storeBucket: "customOpeningForms", title: "1b. Biên bản xét tuyển học viên", desc: "Biên bản họp Hội đồng tuyển sinh, rà soát sĩ số, đối tượng QĐ 46 và hồ sơ 6/6.", depts: ["Tuyển sinh", "Ban Tuyển sinh", "Hồ sơ Trung tâm"] },
    { key: "qd_molop",       cat: "molop",     ext: "DOC",  storeBucket: "customOpeningForms", title: "2. QĐ Mở lớp, BQL & GV (3 trang)", desc: "Quyết định mở lớp, thành lập Ban quản lý, phân công giáo viên giảng dạy & chủ nhiệm.", depts: ["Tuyển sinh", "Hồ sơ Trung tâm", "Hồ sơ Kế toán"] },
    { key: "kh_daotao",      cat: "molop",     ext: "DOC",  storeBucket: "customOpeningForms", title: "3. Kế hoạch đào tạo nghề (4 phần)", desc: "Kế hoạch đào tạo, Tiến độ 14 tuần, Danh sách GV (565h + 65h CN) & Phân phối chương trình.", depts: ["Tuyển sinh", "Hồ sơ Giáo viên", "Hồ sơ Trung tâm"] },
    { key: "tkb_lop",        cat: "molop",     ext: "DOC",  storeBucket: "customOpeningForms", title: "4. Thời khóa biểu lớp", desc: "Thời khóa biểu chi tiết theo tuần chuẩn Trung tâm GDNN-GDTX Hoài Ân.", depts: ["Tuyển sinh", "Hồ sơ Giáo viên", "Hồ sơ Trung tâm"] },
    { key: "ds_trungtuyen",  cat: "molop",     ext: "XLSX", storeBucket: "customOpeningForms", title: "5. Danh sách trúng tuyển lớp (2 sheet)", desc: "Mẫu Excel 2 sheet (Tin + DS_DuTuyen) đủ 11 cột, thống kê Nam/Nữ/Đối tượng & ký Giám đốc.", depts: ["Tuyển sinh", "Ban Tuyển sinh", "Hồ sơ Kế toán"] },
    { key: "form_30cot",     cat: "molop",     ext: "XLSX", storeBucket: "customProfForms",    title: "6. Form Mẫu Đầu vào Chuẩn 30 cột (TNR 12pt)", desc: "Bảng Excel bôi màu 4 nhóm trường (Cá nhân • CCCD • QĐ 46 • Gia đình SYLL) cho Giáo viên nhập đầu vào.", depts: ["Tuyển sinh"] },
    { key: "reg_pack",       cat: "molop",     ext: "DOC",  storeBucket: "customRegForms",     title: "7. Bộ Hồ sơ Đăng ký học nghề (Tờ 0 → Mẫu 4)", desc: "Đơn ĐK học nghề, Sơ yếu lý lịch, Cam kết giải quyết việc làm & Đơn hưởng trợ cấp QĐ 46.", depts: ["Tuyển sinh"] },
    { key: "chitieu_9xa",    cat: "molop",     ext: "XLSX", storeBucket: "customProfForms",    title: "8. Mẫu Kế hoạch Chỉ tiêu 9 Xã (Hoài Ân & An Lão)", desc: "Mẫu Excel 3 sheet phân bổ chỉ tiêu Nông nghiệp & Phi nông nghiệp cho 9 Xã.", depts: ["Ban Tuyển sinh"] },

    // === NHÓM 2: MẪU HỒ SƠ KẾT THÚC LỚP ===
    { key: "qd_hdtn",        cat: "ketthuc",   ext: "DOC",  storeBucket: "customClosingForms", title: "1. QĐ 171 — Hội đồng xét tốt nghiệp", desc: "Quyết định thành lập Hội đồng xét công nhận tốt nghiệp cuối khóa.", depts: ["Hồ sơ Trung tâm"] },
    { key: "bb_xettn",       cat: "ketthuc",   ext: "DOC",  storeBucket: "customClosingForms", title: "2. Biên bản xét công nhận tốt nghiệp", desc: "Tổng hợp tự động tỷ lệ đạt & phân loại kết quả tốt nghiệp của lớp.", depts: ["Hồ sơ Trung tâm"] },
    { key: "qd_cntn",        cat: "ketthuc",   ext: "DOC",  storeBucket: "customClosingForms", title: "3. QĐ 172 & Danh sách công nhận TN", desc: "Quyết định cấp chứng chỉ kèm bảng danh sách 13 cột & khối ký 3 cấp.", depts: ["Hồ sơ Trung tâm", "Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "bc_ketthuc",     cat: "ketthuc",   ext: "DOC",  storeBucket: "customClosingForms", title: "4. Báo cáo 239 & Danh sách Việc làm", desc: "Báo cáo kết thúc khóa học và Danh sách người học có việc làm sau đào tạo.", depts: ["Hồ sơ Trung tâm", "Hồ sơ Kế toán"] },
    { key: "tien_an",        cat: "ketthuc",   ext: "XLSX", storeBucket: "customClosingForms", title: "5. DS Ký nhận Tiền ăn (NQ 39 — 50.000đ/ngày)", desc: "Mẫu Excel 2 sheet (DS_Lop + Kynhan) chuẩn thanh quyết toán ngân sách Xã.", depts: ["Hồ sơ Giáo viên", "Hồ sơ Trung tâm", "Hồ sơ Kế toán"] },

    // === NHÓM 3: MẪU HỒ SƠ CHUYÊN MÔN ===
    { key: "ga_tichhop",     cat: "chuyenmon", ext: "DOC",  storeBucket: "customProfForms",    title: "1. Mẫu Giáo án Tích hợp (5 bước + 4 Phụ lục)", desc: "Chuẩn Table Normal ẩn khung đầu trang, 5 bước thực hiện (3.1→3.5) & 4 Phụ lục + Đáp án.", depts: ["Hồ sơ Giáo viên", "Thư viện Sổ sách"] },
    { key: "ga_kiemtra",     cat: "chuyenmon", ext: "DOC",  storeBucket: "customProfForms",    title: "2. Mẫu Giáo án Bài kiểm tra (ĐK1 / ĐK2 / KTMĐ)", desc: "Mẫu giáo án tổ chức kiểm tra định kỳ & kết thúc mô-đun kèm Rubric chấm điểm.", depts: ["Hồ sơ Giáo viên", "Thư viện Sổ sách"] },
    { key: "dekt_25",        cat: "chuyenmon", ext: "XLSX", storeBucket: "customProfForms",    title: "3. Mẫu File Ngân hàng Đề kiểm tra (25%)", desc: "Mẫu Excel nạp ngân hàng câu hỏi trắc nghiệm & thực hành trộn cân bằng 25% A/B/C/D.", depts: ["Hồ sơ Giáo viên", "Hồ sơ Trung tâm (Chuyên môn)"] },
    { key: "f1_giangday",    cat: "chuyenmon", ext: "XLSX", storeBucket: "customProfForms",    title: "4. File 1 — Bảng theo dõi thời gian giảng dạy", desc: "Chấm giờ giảng theo tháng, tổng hợp LT–TH–KT toàn khóa (565 giờ).", depts: ["Hồ sơ Giáo viên", "Hồ sơ Kế toán"] },
    { key: "f2_hoctap",      cat: "chuyenmon", ext: "XLSX", storeBucket: "customProfForms",    title: "5. File 2 — Bảng theo dõi học tập toàn khóa (60N)", desc: "Điểm danh từng tháng X/P/K (COUNTIF), Bảng tổng hợp & Ký nhận tiền ăn chuẩn A4 ngang.", depts: ["Hồ sơ Giáo viên", "Hồ sơ Kế toán"] },
    { key: "f3_khgd",        cat: "chuyenmon", ext: "XLSX", storeBucket: "customProfForms",    title: "6. File 3 — Kế hoạch giảng dạy chi tiết (60 ngày)", desc: "Phân bổ 60 ngày học LT/TH 2 ca N1–N2, KTĐK & KTMĐ kèm khối ký 3 cấp.", depts: ["Hồ sơ Giáo viên", "Thư viện Sổ sách"] },
    { key: "f4_diem",        cat: "chuyenmon", ext: "XLSX", storeBucket: "customProfForms",    title: "7. File 4 — Bảng tổng hợp điểm lớp (11 sheet)", desc: "Điểm 5 Mô-đun, điểm toàn khóa, QĐ_CNTN, DS(BCKT) & Sổ gốc SOCCC.", depts: ["Hồ sơ Giáo viên", "Giáo vụ, VPP & In Bằng"] },
    { key: "vpp_kynhan",     cat: "chuyenmon", ext: "XLSX", storeBucket: "customProfForms",    title: "8. Mẫu Ký nhận Văn phòng phẩm (VPP)", desc: "Danh sách học viên ký nhận tài liệu, vở, bút, hồ sơ (Giáo vụ – VP lập gửi Kế toán).", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "hs_vienchuc",    cat: "chuyenmon", ext: "XLSX", storeBucket: "customProfForms",    title: "9. Mẫu Danh sách Hồ sơ Viên chức & Nhân sự", desc: "Mẫu Excel chuẩn nhập lý lịch cán bộ, giáo viên, nhân viên toàn Trung tâm.", depts: ["Hồ sơ Viên chức"] },

    // === NHÓM 4: MẪU HỒ SƠ CHỨNG TỪ LỚP (ĐỦ 8 NHÓM A → H — 41 BIỂU MẪU CHUẨN HOÀI ÂN 2026) ===
    // A. Khai giảng & VPP (6)
    { key: "dx_kg_vpp",        cat: "chungtu", vGroup: "A", vSector: "phi_nong_nghiep", ext: "XLSX", storeBucket: "customVoucherForms", title: "A1. Đề xuất mua sắm (Khai giảng & VPP)",         desc: "Chuẩn Trung tâm GDNN - GDTX Hoài Ân năm 2026 (BP Giáo vụ • BP Chuyên môn • Giám đốc).", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Trung tâm"] },
    { key: "dt_kg_vpp",        cat: "chungtu", vGroup: "A", vSector: "phi_nong_nghiep", ext: "XLSX", storeBucket: "customVoucherForms", title: "A2. Dự trù kinh phí (Khai giảng & VPP)",          desc: "Bảng dự trù SL × Đơn giá tự tính thành tiền & số tiền bằng chữ.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "bg_kg_vpp",        cat: "chungtu", vGroup: "A", vSector: "phi_nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "A3. Bộ 04 Phiếu Báo giá (Khai giảng & VPP)",      desc: "4 phiếu báo giá đối chiếu (Tuyết Trinh, Thị Thật, Lý Việt, Nguyễn Thị Vân) năm 2026.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Trung tâm"] },
    { key: "ds_kn_vpp",        cat: "chungtu", vGroup: "A", vSector: "phi_nong_nghiep", ext: "XLSX", storeBucket: "customVoucherForms", title: "A4. Danh sách HV Ký nhận VPP, Hồ sơ & Giáo trình",desc: "Bảng 10 cột ký nhận bút, vở, hồ sơ, giáo trình tự nạp sĩ số lớp ABC.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "bk_dntt_vpp",      cat: "chungtu", vGroup: "A", vSector: "phi_nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "A5. Bảng kê ĐNTT (VPP)",                          desc: "Bảng kê ĐNTT kèm số hóa đơn, số tiền bằng chữ & 4 chữ ký.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "gdntt_kg_vpp",     cat: "chungtu", vGroup: "A", vSector: "phi_nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "A6. Giấy ĐNTT (Khai giảng & VPP)",                desc: "Giấy ĐNTT gửi Lãnh đạo Trung tâm GDNN-GDTX Hoài Ân.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    // B. Bế giảng & In Chứng chỉ (4)
    { key: "dt_bg_incc",       cat: "chungtu", vGroup: "B", vSector: "phi_nong_nghiep", ext: "XLSX", storeBucket: "customVoucherForms", title: "B1. Dự trù Bế giảng & In Chứng chỉ",              desc: "Dự trù phôi chứng chỉ sơ cấp 190×135mm hai mặt (50.000đ/cái).", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "bg_bg_incc",       cat: "chungtu", vGroup: "B", vSector: "phi_nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "B2. Bộ 04 Phiếu Báo giá In Chứng chỉ",            desc: "4 phiếu báo giá cạnh tranh (Cẩm Nhung, Mai Minh, Nhung Sâm, Thị Thật).", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Trung tâm"] },
    { key: "bk_dntt_bg",       cat: "chungtu", vGroup: "B", vSector: "phi_nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "B3. Bảng kê ĐNTT Bế giảng & In Chứng chỉ",        desc: "Bảng kê ĐNTT kèm số hóa đơn, tổng tiền & 4 chữ ký.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "gdntt_bg_incc",    cat: "chungtu", vGroup: "B", vSector: "phi_nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "B4. Giấy ĐNTT Bế giảng & In Chứng chỉ",           desc: "Giấy ĐNTT gửi Lãnh đạo Trung tâm kèm 3 chữ ký.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    // C. Thuê địa điểm học (4)
    { key: "dt_thue_dd",       cat: "chungtu", vGroup: "C", vSector: "phi_nong_nghiep", ext: "XLSX", storeBucket: "customVoucherForms", title: "C1. Dự trù kinh phí Thuê địa điểm học",           desc: "Dự trù thuê địa điểm dạy học 03 tháng/khóa.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "hd_thue_dd",       cat: "chungtu", vGroup: "C", vSector: "phi_nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "C2. Hợp đồng & BB Thanh lý Thuê địa điểm",        desc: "Bộ 4 trang Hợp đồng thuê địa điểm học & Biên bản thanh lý.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Trung tâm"] },
    { key: "bk_thue_dd",       cat: "chungtu", vGroup: "C", vSector: "phi_nong_nghiep", ext: "XLSX", storeBucket: "customVoucherForms", title: "C3. Bảng kê Thanh toán Thuê địa điểm (CK)",       desc: "Bảng kê 7 cột chuyển khoản kèm CCCD & STK ngân hàng.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "gdntt_thue_dd",    cat: "chungtu", vGroup: "C", vSector: "phi_nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "C4. Giấy ĐNTT Thuê địa điểm học",                 desc: "Giấy ĐNTT gửi Lãnh đạo Trung tâm kèm 3 chữ ký.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    // D. Vật tư, NVL & Phôi liệu (7)
    { key: "dx_nvl",           cat: "chungtu", vGroup: "D", vSector: "phi_nong_nghiep", ext: "XLSX", storeBucket: "customVoucherForms", title: "D1. Đề xuất mua sắm Vật tư, NVL & Phôi liệu",     desc: "Đề xuất danh mục vật tư thực hành theo định mức QĐ 3966.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Trung tâm"] },
    { key: "dt_nvl",           cat: "chungtu", vGroup: "D", vSector: "phi_nong_nghiep", ext: "XLSX", storeBucket: "customVoucherForms", title: "D2. Dự trù kinh phí Vật tư, NVL & Phôi liệu",     desc: "Bảng dự trù 8 cột (Định mức/HV × Sĩ số → SL mua × Đơn giá).", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "bg_nvl",           cat: "chungtu", vGroup: "D", vSector: "phi_nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "D3. Bộ 04 Phiếu Báo giá cạnh tranh NVL",          desc: "4 phiếu báo giá đối chiếu (Khánh Ngân, Hoàng Vũ, Minh Tuấn, Anh Thư).", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Trung tâm"] },
    { key: "hd_nvl",           cat: "chungtu", vGroup: "D", vSector: "phi_nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "D4. Hợp đồng Kinh tế mua NVL & BB Hoàn thành",    desc: "Bộ 4 trang Hợp đồng kinh tế mua vật tư + Biên bản hoàn thành.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Trung tâm"] },
    { key: "bb_bg_nvl",        cat: "chungtu", vGroup: "D", vSector: "phi_nong_nghiep", ext: "XLSX", storeBucket: "customVoucherForms", title: "D5. Biên bản Giao nhận hàng hóa nội bộ (NVL)",    desc: "Bàn giao vật tư thực hành từ Giáo vụ sang Giáo viên chủ nhiệm.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Giáo viên"] },
    { key: "bk_dntt_nvl",      cat: "chungtu", vGroup: "D", vSector: "phi_nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "D6. Bảng kê ĐNTT Vật tư, NVL & Phôi liệu",        desc: "Bảng kê ĐNTT kèm số hóa đơn & 4 chữ ký.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "gdntt_nvl",        cat: "chungtu", vGroup: "D", vSector: "phi_nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "D7. Giấy ĐNTT Vật tư, NVL & Phôi liệu",           desc: "Giấy ĐNTT gửi Lãnh đạo Trung tâm kèm 3 chữ ký.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    // E. Thuê xe Vận chuyển (4)
    { key: "dt_vc",            cat: "chungtu", vGroup: "E", vSector: "phi_nong_nghiep", ext: "XLSX", storeBucket: "customVoucherForms", title: "E1. Dự trù kinh phí Vận chuyển thiết bị",         desc: "Dự trù 02 chuyến vận chuyển đi & về phục vụ lớp lưu động.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "hd_vc",            cat: "chungtu", vGroup: "E", vSector: "phi_nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "E2. Hợp đồng Trách nhiệm & BB Thanh lý VC",       desc: "Bộ 4 trang Hợp đồng thuê xe vận chuyển + Biên bản thanh lý.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Trung tâm"] },
    { key: "bk_dntt_vc",       cat: "chungtu", vGroup: "E", vSector: "phi_nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "E3. Bảng kê ĐNTT Thuê xe Vận chuyển",             desc: "Bảng kê ĐNTT kèm số hóa đơn & 4 chữ ký.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "gdntt_vc",         cat: "chungtu", vGroup: "E", vSector: "phi_nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "E4. Giấy ĐNTT Thuê xe Vận chuyển",                desc: "Giấy ĐNTT gửi Lãnh đạo Trung tâm kèm 3 chữ ký.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    // F. Thuê đất vườn — Nông nghiệp (4)
    { key: "dt_thue_dat",      cat: "chungtu", vGroup: "F", vSector: "nong_nghiep", ext: "XLSX", storeBucket: "customVoucherForms", title: "F1. Dự trù Thuê đất vườn thực hành (NN)",         desc: "Dự trù thuê đất vườn 03 tháng/khóa (Nghề Nông nghiệp).", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "hd_thue_dat_vuon", cat: "chungtu", vGroup: "F", vSector: "nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "F2. Hợp đồng & BB Thanh lý Thuê đất vườn (NN)",   desc: "Bộ 4 trang Hợp đồng thuê đất vườn thực hành + Thanh lý.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Trung tâm"] },
    { key: "bk_thue_dat",      cat: "chungtu", vGroup: "F", vSector: "nong_nghiep", ext: "XLSX", storeBucket: "customVoucherForms", title: "F3. Bảng kê Thanh toán Thuê đất vườn CK (NN)",    desc: "Bảng kê 7 cột chuyển khoản thuê đất vườn kèm CCCD & STK.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "gdntt_thue_dat",   cat: "chungtu", vGroup: "F", vSector: "nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "F4. Giấy ĐNTT Thuê đất vườn thực hành (NN)",      desc: "Giấy ĐNTT gửi Lãnh đạo Trung tâm kèm 3 chữ ký.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    // G. Thuê trâu, bò — Nông nghiệp (4)
    { key: "dt_thue_bo",       cat: "chungtu", vGroup: "G", vSector: "nong_nghiep", ext: "XLSX", storeBucket: "customVoucherForms", title: "G1. Dự trù Thuê trâu, bò & chuồng trại (NN)",     desc: "Dự trù thuê trâu, bò thực hành theo từng nhóm con (NN).", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "hd_thue_bo",       cat: "chungtu", vGroup: "G", vSector: "nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "G2. Hợp đồng & BB Thanh lý Thuê trâu, bò (NN)",   desc: "Bộ 4 trang Hợp đồng thuê trâu, bò & chuồng trại + Thanh lý.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Trung tâm"] },
    { key: "bk_thue_bo",       cat: "chungtu", vGroup: "G", vSector: "nong_nghiep", ext: "XLSX", storeBucket: "customVoucherForms", title: "G3. Bảng kê Thanh toán Thuê trâu, bò CK (NN)",    desc: "Bảng kê 7 cột chuyển khoản thuê trâu, bò kèm CCCD & STK.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "gdntt_thue_bo",    cat: "chungtu", vGroup: "G", vSector: "nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "G4. Giấy ĐNTT Thuê trâu, bò & chuồng trại (NN)",  desc: "Giấy ĐNTT gửi Lãnh đạo Trung tâm kèm 3 chữ ký.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    // H. Mua lợn giống & Xử lý SP — Nông nghiệp (8)
    { key: "dt_mua_lon",       cat: "chungtu", vGroup: "H", vSector: "nong_nghiep", ext: "XLSX", storeBucket: "customVoucherForms", title: "H1. Dự trù Mua lợn giống thực hành (NN)",         desc: "Dự trù mua lợn giống thực hành (Nghề Nông nghiệp).", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "hd_mua_lon",       cat: "chungtu", vGroup: "H", vSector: "nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "H2. HĐ Mua lợn, BB Nghiệm thu & Giấy nhận tiền",  desc: "Trọn bộ 3 phần: Hợp đồng mua lợn + Nghiệm thu + Giấy nhận tiền.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Trung tâm"] },
    { key: "bk_khd_lon",       cat: "chungtu", vGroup: "H", vSector: "nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "H3. Bảng kê Thu mua không có hóa đơn (NN)",       desc: "Bảng kê thu mua con giống của hộ dân không có hóa đơn.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "bk_mua_lon",       cat: "chungtu", vGroup: "H", vSector: "nong_nghiep", ext: "XLSX", storeBucket: "customVoucherForms", title: "H4. Bảng kê Thanh toán Mua con giống CK (NN)",    desc: "Bảng kê 7 cột chuyển khoản mua con giống kèm CCCD & STK.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "gdntt_mua_lon",    cat: "chungtu", vGroup: "H", vSector: "nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "H5. Giấy ĐNTT Mua con giống — Mẫu C37-HD (NN)",   desc: "Giấy ĐNTT Mẫu C37-HD (TT 107/2017/TT-BTC) 1 trang chuẩn.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "pc_mua_lon",       cat: "chungtu", vGroup: "H", vSector: "nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "H6. Phiếu chi Mua con giống — Mẫu C41-BB (NN)",   desc: "Phiếu chi Mẫu C41-BB đầy đủ 5 chữ ký xác nhận.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Kế toán"] },
    { key: "bb_thuhoi_sp",     cat: "chungtu", vGroup: "H", vSector: "nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "H7. Biên bản Thu hồi & Xử lý SP sau TH (NN)",     desc: "Biên bản thu hồi 100% sản phẩm mô hình (4 bên ký).", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Trung tâm"] },
    { key: "bb_tang_sp",       cat: "chungtu", vGroup: "H", vSector: "nong_nghiep", ext: "DOC",  storeBucket: "customVoucherForms", title: "H8. Biên bản Cho tặng & Đơn xin nhận lại SP (NN)",desc: "Biên bản cho tặng tập thể lớp kèm Đơn xin nhận lại SP.", depts: ["Giáo vụ, VPP & In Bằng", "Hồ sơ Trung tâm"] },

    // === NHÓM 5: MẪU PHIẾU ĐÁNH GIÁ & GIẤY ĐI ĐƯỜNG (QUẢN TRỊ VIÊN ĐẨY LÊN CHO GIÁO VIÊN DÙNG — v3.9.4) ===
    { key: "pl1_lythuyet",     cat: "phieudg", ext: "DOC", storeBucket: "customFormHubForms", title: "1. Phụ lục 1 — Phiếu đánh giá bài giảng Lý thuyết (24 tiêu chí)", desc: "Thang 100 điểm (15–40–30–10–5) kèm trang Theo dõi thực hiện bài giảng.", depts: ["Hồ sơ Giáo viên (Mục 6)"] },
    { key: "pl2_thuchanh",     cat: "phieudg", ext: "DOC", storeBucket: "customFormHubForms", title: "2. Phụ lục 2 — Phiếu đánh giá bài giảng Thực hành (23 tiêu chí)", desc: "Phần hướng dẫn ban đầu — Thang 100 điểm (15–45–35–5) kèm trang theo dõi.", depts: ["Hồ sơ Giáo viên (Mục 6)"] },
    { key: "pl3_tichhop",      cat: "phieudg", ext: "DOC", storeBucket: "customFormHubForms", title: "3. Phụ lục 3 — Phiếu đánh giá bài giảng Tích hợp (29 tiêu chí)", desc: "Thang 100 điểm (15–40–30–10–5) kèm bảng quy định tiêu chí tối đa xếp loại.", depts: ["Hồ sơ Giáo viên (Mục 6)"] },
    { key: "hs03_lylich",      cat: "phieudg", ext: "DOC", storeBucket: "customFormHubForms", title: "4. Phiếu bổ sung Lý lịch Viên chức (Mẫu HS03-VC/BNV)", desc: "Ban hành kèm TT 07/2019/TT-BNV — tự lấy dữ liệu từ Hồ sơ Viên chức.", depts: ["Hồ sơ Giáo viên (Mục 6)", "Hồ sơ Viên chức"] },
    { key: "c16_giaydiduong",  cat: "phieudg", ext: "DOC", storeBucket: "customFormHubForms", title: "5. Giấy đi đường (Mẫu số C16-HD)", desc: "Chuẩn 1 trang A4 Trung tâm GDNN-GDTX Hoài Ân tự lấy Kế toán & Thủ trưởng.", depts: ["Hồ sơ Giáo viên (Mục 6)"] },
    { key: "ctphi_tubao",      cat: "phieudg", ext: "DOC", storeBucket: "customFormHubForms", title: "6. Giấy đề nghị thanh toán công tác phí (Tự báo)", desc: "Tự tính tàu xe 2 chiều, lưu trú, phòng nghỉ & số tiền bằng chữ.", depts: ["Hồ sơ Giáo viên (Mục 6)"] }
  ];

  function ensureTemplateHub(settings) {
    if (!settings) return { records: {}, extraTemplates: [] };
    if (!settings.templateHub || typeof settings.templateHub !== "object") {
      settings.templateHub = { records: {}, extraTemplates: [], hiddenKeys: [] };
    }
    if (!settings.templateHub.records) settings.templateHub.records = {};
    if (!Array.isArray(settings.templateHub.extraTemplates)) settings.templateHub.extraTemplates = [];
    if (!Array.isArray(settings.templateHub.hiddenKeys)) settings.templateHub.hiddenKeys = [];
    if (!settings.customOpeningForms) settings.customOpeningForms = {};
    if (!settings.customClosingForms) settings.customClosingForms = {};
    if (!settings.customProfForms) settings.customProfForms = {};
    if (!settings.customVoucherForms) settings.customVoucherForms = {};
    if (!settings.customFormHubForms) settings.customFormHubForms = {};
    if (!settings.customRegForms) settings.customRegForms = {};
    return settings.templateHub;
  }

  function getAllTemplatesForCategory(settings, catKey) {
    const hub = ensureTemplateHub(settings);
    const hidden = new Set(hub.hiddenKeys || []);
    const base = BUILTIN_TEMPLATES.filter(t => t.cat === catKey && !hidden.has(t.key));
    const extras = (hub.extraTemplates || []).filter(t => t.cat === catKey && !hidden.has(t.key));
    return base.concat(extras);
  }

  function findTemplateDef(settings, key) {
    const hub = ensureTemplateHub(settings);
    return BUILTIN_TEMPLATES.find(t => t.key === key) || (hub.extraTemplates || []).find(t => t.key === key) || null;
  }

  function getRecordState(settings, key) {
    const hub = ensureTemplateHub(settings);
    const rec = hub.records[key] || null;
    const hasDraft = Boolean(rec && rec.draft);
    const hasPublished = Boolean(rec && rec.published);
    return {
      rec,
      hasDraft,
      hasPublished,
      status: hasDraft ? "draft" : (hasPublished ? "published" : "builtin")
    };
  }

  // Lưu file mẫu mới tải lên ở trạng thái Bản nháp (chờ Admin bấm Gửi lên hệ thống)
  function stageTemplateUpload(settings, key, payload = {}) {
    const hub = ensureTemplateHub(settings);
    const def = findTemplateDef(settings, key);
    if (!def) return { ok: false, message: "Không tìm thấy định nghĩa mẫu hồ sơ!" };
    const nowStr = new Date().toLocaleString("vi-VN");
    if (!hub.records[key]) hub.records[key] = { key, cat: def.cat, draft: null, published: null, history: [] };
    const rec = hub.records[key];
    rec.draft = {
      fileName: String(payload.fileName || "Mau_cap_nhat"),
      ext: String(payload.ext || def.ext || "DOC").toUpperCase(),
      html: String(payload.html || ""),
      rawDataUrl: String(payload.rawDataUrl || ""),
      sizeBytes: Number(payload.sizeBytes || 0),
      updatedAt: nowStr,
      updatedBy: payload.actorName || "Admin"
    };
    rec.history = rec.history || [];
    rec.history.unshift({
      action: "⬆️ Cập nhật mẫu mới (Lưu nháp — chưa gửi lên hệ thống)",
      actor: rec.draft.updatedBy,
      note: rec.draft.fileName,
      time: nowStr
    });
    return { ok: true, rec, def };
  }

  // Phát hành / Gửi mẫu lên hệ thống -> Tự động chuyển nguồn mẫu mới đến đúng các bộ phận liên quan!
  function publishTemplateToSystem(settings, key, actorName = "Admin") {
    const hub = ensureTemplateHub(settings);
    const def = findTemplateDef(settings, key);
    if (!def) return { ok: false, message: "Không tìm thấy mẫu hồ sơ!" };
    const rec = hub.records[key];
    if (!rec || (!rec.draft && !rec.published)) {
      return { ok: false, message: "Mẫu này đang là mẫu chuẩn gốc của hệ thống. Hãy bấm '⬆️ Cập nhật mẫu' nạp tệp mới trước khi gửi!" };
    }
    const source = rec.draft || rec.published;
    const nowStr = new Date().toLocaleString("vi-VN");
    const nextVer = Number((rec.published && rec.published.version) || 0) + (rec.draft ? 1 : 0) || 1;
    rec.published = {
      fileName: source.fileName,
      ext: source.ext,
      html: source.html,
      rawDataUrl: source.rawDataUrl,
      sizeBytes: source.sizeBytes,
      version: nextVer,
      publishedAt: nowStr,
      publishedBy: actorName,
      targetDepts: def.depts || []
    };
    rec.draft = null;

    // Ánh xạ đồng bộ tức thì vào các kho mẫu dùng bởi các phân hệ liên quan!
    if (def.storeBucket === "customOpeningForms") {
      settings.customOpeningForms[key] = rec.published.html || "";
    } else if (def.storeBucket === "customClosingForms") {
      settings.customClosingForms[key] = rec.published.html || "";
    } else if (def.storeBucket === "customRegForms") {
      settings.customRegForms["full_pack"] = rec.published.html || "";
    } else if (def.storeBucket === "customVoucherForms") {
      settings.customVoucherForms[key] = { fileName: rec.published.fileName, html: rec.published.html || "", rawDataUrl: rec.published.rawDataUrl || "", version: nextVer, publishedAt: nowStr };
    } else if (def.storeBucket === "customFormHubForms") {
      settings.customFormHubForms[key] = { fileName: rec.published.fileName, html: rec.published.html || "", rawDataUrl: rec.published.rawDataUrl || "", version: nextVer, publishedAt: nowStr };
    } else {
      settings.customProfForms[key] = {
        fileName: rec.published.fileName,
        html: rec.published.html || "",
        rawDataUrl: rec.published.rawDataUrl || "",
        version: nextVer,
        publishedAt: nowStr
      };
    }

    rec.history = rec.history || [];
    rec.history.unshift({
      action: `📤 Gửi mẫu v${nextVer} lên hệ thống (${(def.depts || []).join(", ")})`,
      actor: actorName,
      note: rec.published.fileName,
      time: nowStr
    });
    return { ok: true, rec, def };
  }

  // Gửi đồng loạt toàn bộ các mẫu đang ở trạng thái Bản nháp (theo nhóm hoặc toàn bộ 3 nhóm)
  function publishAllDrafts(settings, catKey = "", actorName = "Admin") {
    const hub = ensureTemplateHub(settings);
    const list = catKey ? getAllTemplatesForCategory(settings, catKey) : BUILTIN_TEMPLATES.concat(hub.extraTemplates || []);
    const publishedList = [];
    list.forEach(def => {
      const rec = hub.records[def.key];
      if (rec && rec.draft) {
        const res = publishTemplateToSystem(settings, def.key, actorName);
        if (res.ok) publishedList.push(def);
      }
    });
    return publishedList;
  }

  // Cập nhật mẫu & TỰ ĐỘNG chuyển thẳng dữ liệu mẫu mới đến tất cả các vị trí / bộ phận liên quan (1 chạm!)
  function uploadAndAutoPublishTemplate(settings, key, payload = {}) {
    const stg = stageTemplateUpload(settings, key, payload);
    if (!stg.ok) return stg;
    return publishTemplateToSystem(settings, key, payload.actorName || "Admin");
  }

  // Xóa mẫu: nếu có mẫu tải đè -> xóa bản tải đè (hoặc nếu removeCard=true / chưa có bản tải đè -> ẩn/xóa hẳn mẫu khỏi danh sách sử dụng)
  function deleteCustomTemplate(settings, key, actorName = "Admin", removeFromList = false) {
    const hub = ensureTemplateHub(settings);
    const def = findTemplateDef(settings, key);
    if (!def) return { ok: false, message: "Không tìm thấy mẫu!" };
    const isExtra = !BUILTIN_TEMPLATES.some(t => t.key === key);
    const hadCustom = Boolean(hub.records[key] && (hub.records[key].draft || hub.records[key].published));
    delete hub.records[key];
    if (settings.customOpeningForms) delete settings.customOpeningForms[key];
    if (settings.customClosingForms) delete settings.customClosingForms[key];
    if (settings.customProfForms) delete settings.customProfForms[key];
    if (settings.customVoucherForms) delete settings.customVoucherForms[key];
    if (settings.customFormHubForms) delete settings.customFormHubForms[key];
    if (key === "reg_pack" && settings.customRegForms) delete settings.customRegForms["full_pack"];
    let removedCard = false;
    if (isExtra) {
      hub.extraTemplates = (hub.extraTemplates || []).filter(t => t.key !== key);
      removedCard = true;
    } else if (removeFromList || !hadCustom) {
      if (!hub.hiddenKeys.includes(key)) hub.hiddenKeys.push(key);
      removedCard = true;
    }
    return { ok: true, isExtra, hadCustom, removedCard, def };
  }

  function restoreHiddenTemplates(settings) {
    const hub = ensureTemplateHub(settings);
    const count = (hub.hiddenKeys || []).length;
    hub.hiddenKeys = [];
    return count;
  }

  // Thêm mẫu biểu bổ sung mới vào 1 trong 3 nhóm
  function addExtraTemplate(settings, catKey, title, desc, ext = "DOC", depts = []) {
    const hub = ensureTemplateHub(settings);
    const cat = CATEGORIES.find(c => c.key === catKey) || CATEGORIES[0];
    const cleanTitle = String(title || "").trim();
    if (!cleanTitle) return { ok: false, message: "Vui lòng nhập tên mẫu hồ sơ mới!" };
    const item = {
      key: `extra_${cat.key}_${Date.now()}`,
      cat: cat.key,
      ext: String(ext || "DOC").toUpperCase(),
      storeBucket: "customProfForms",
      title: cleanTitle,
      desc: String(desc || "Biểu mẫu bổ sung của Trung tâm GDNN-GDTX Hoài Ân.").trim(),
      depts: depts.length ? depts : cat.targetDepts.slice(),
      isExtra: true
    };
    hub.extraTemplates.push(item);
    return { ok: true, item };
  }

  function getHubStats(settings) {
    const hub = ensureTemplateHub(settings);
    const hidden = new Set(hub.hiddenKeys || []);
    const all = BUILTIN_TEMPLATES.concat(hub.extraTemplates || []).filter(t => !hidden.has(t.key));
    let draftCnt = 0, pubCnt = 0;
    const byCat = { molop: { total: 0, draft: 0, pub: 0 }, ketthuc: { total: 0, draft: 0, pub: 0 }, chuyenmon: { total: 0, draft: 0, pub: 0 }, chungtu: { total: 0, draft: 0, pub: 0 }, phieudg: { total: 0, draft: 0, pub: 0 } };
    all.forEach(t => {
      const st = getRecordState(settings, t.key);
      if (byCat[t.cat]) byCat[t.cat].total++;
      if (st.hasDraft) { draftCnt++; if (byCat[t.cat]) byCat[t.cat].draft++; }
      if (st.hasPublished) { pubCnt++; if (byCat[t.cat]) byCat[t.cat].pub++; }
    });
    return { total: all.length, draftCnt, pubCnt, hiddenCnt: hidden.size, byCat };
  }

  return {
    CATEGORIES,
    BUILTIN_TEMPLATES,
    ensureTemplateHub,
    getAllTemplatesForCategory,
    findTemplateDef,
    getRecordState,
    stageTemplateUpload,
    publishTemplateToSystem,
    uploadAndAutoPublishTemplate,
    publishAllDrafts,
    deleteCustomTemplate,
    restoreHiddenTemplates,
    addExtraTemplate,
    getHubStats
  };
})();
