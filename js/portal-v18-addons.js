// Mô-đun Nâng cấp QL-GDNN Hoài Ân v2.0
// 1. Kho Văn bản Pháp lý GDNN + QĐ 3966 & Định mức 21/21 nghề (Xem toàn văn & Tải về trên cả Ổ D & GitHub)
// 2. Quản trị Tiện ích Menu chính (Mục 3) & Quản trị Văn bản Pháp lý (Mục 4) trong Cài đặt -> Giao diện
// 3. Thư viện Hồ sơ Trung tâm (Ban Giám đốc) chia 3 kho chuẩn (1. Mở lớp & Kết thúc • 2. Chuyên môn • 3. Chứng từ) dạng List chữ to rõ có Xem • Tải về • Xóa
window.GDNN_V18 = (function () {
  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // =========================================================================
  // 1. DANH MỤC VĂN BẢN PHÁP LÝ & ĐỊNH MỨC 21 NGHỀ MẶC ĐỊNH
  // =========================================================================
  const DEFAULT_LEGAL_DOCS = [
    {
      id: "luat_124_2025",
      group: "phap_ly",
      code: "Luật 124/2025/QH15",
      title: "Luật Giáo dục nghề nghiệp (sửa đổi)",
      desc: "Khung pháp lý cao nhất quy định tổ chức đào tạo trình độ Sơ cấp, dưới 3 tháng, liên kết đào tạo và chuyển đổi số GDNN (hiệu lực 01/01/2026).",
      pdfUrl: "./assets/pdf-phap-ly/Luat-124-2025-QH15-GDNN.pdf",
      officialUrl: "https://vanban.chinhphu.vn",
      fileName: "Luat-124-2025-QH15-GDNN.pdf",
      badge: "Quốc hội"
    },
    {
      id: "nd_338_2025",
      group: "phap_ly",
      code: "Nghị định 338/2025/NĐ-CP",
      title: "Chính sách hỗ trợ tạo việc làm & đào tạo nghề",
      desc: "Quy định hỗ trợ chi phí đào tạo, tiền ăn, tiền đi lại cho lao động nông thôn, thanh niên, đối tượng chính sách và gắn kết việc làm.",
      pdfUrl: "./assets/pdf-phap-ly/ND-338-2025-ND-CP-HoTroDaoTaoNghe.pdf",
      officialUrl: "https://vanban.chinhphu.vn",
      fileName: "ND-338-2025-ND-CP-HoTroDaoTaoNghe.pdf",
      badge: "Chính phủ"
    },
    {
      id: "nd_279_2026",
      group: "phap_ly",
      code: "Nghị định 279/2026/NĐ-CP",
      title: "Chức năng, nhiệm vụ & cơ cấu tổ chức Bộ GD&ĐT",
      desc: "Bản scan ký số chính thức (8 trang) quy định chức năng quản lý nhà nước của Bộ Giáo dục và Đào tạo bao gồm lĩnh vực GDNN.",
      pdfUrl: "./assets/pdf-phap-ly/ND-279-2026-ND-CP.pdf",
      fileName: "ND-279-2026-ND-CP.pdf",
      badge: "Bản gốc ký số"
    },
    {
      id: "tt_79_2026",
      group: "phap_ly",
      code: "Thông tư 79/2026/TT-BGDĐT",
      title: "Quy chế đào tạo trong Giáo dục nghề nghiệp",
      desc: "Ban hành ngày 25/9/2026 — Quy định tổ chức đào tạo, kiểm tra mô-đun, xét công nhận tốt nghiệp, sổ sách điện tử và quy chế nội bộ.",
      pdfUrl: "./assets/pdf-phap-ly/TT-79-2026-TT-BGDDT.pdf",
      docxUrl: "./assets/pdf-phap-ly/TT-79-2026-TT-BGDDT.docx",
      fileName: "TT-79-2026-TT-BGDDT.pdf",
      badge: "Toàn văn PDF + Word"
    },
    {
      id: "tt_77_2026",
      group: "phap_ly",
      code: "Thông tư 77/2026/TT-BGDĐT",
      title: "Danh mục ngành, nghề đào tạo trong GDNN",
      desc: "Ban hành ngày 25/9/2026 — Chuẩn hóa mã ngành, tên nghề nhóm Nông nghiệp & Phi nông nghiệp (22+ nghề tại Hoài Ân – An Lão).",
      pdfUrl: "./assets/pdf-phap-ly/TT-77-2026-TT-BGDDT.pdf",
      docxUrl: "./assets/pdf-phap-ly/TT-77-2026-TT-BGDDT.docx",
      fileName: "TT-77-2026-TT-BGDDT.pdf",
      badge: "Toàn văn PDF + Word"
    },
    {
      id: "tt_38_2026",
      group: "phap_ly",
      code: "Thông tư 38/2026/TT-BGDĐT",
      title: "Ban hành Chuẩn cơ sở Giáo dục nghề nghiệp",
      desc: "Ban hành ngày 29/4/2026 — Quy định tiêu chuẩn cơ sở vật chất, đội ngũ nhà giáo, quản lý chất lượng và hồ sơ hoạt động cơ sở GDNN.",
      pdfUrl: "./assets/pdf-phap-ly/TT-38-2026-TT-BGDDT.pdf",
      docxUrl: "./assets/pdf-phap-ly/TT-38-2026-TT-BGDDT.docx",
      fileName: "TT-38-2026-TT-BGDDT.pdf",
      badge: "Toàn văn PDF + Word"
    },
    {
      id: "tt_39_2026",
      group: "phap_ly",
      code: "Thông tư 39/2026/TT-BGDĐT",
      title: "Biên soạn, thẩm định & ban hành Giáo trình GDQP&AN GDNN",
      desc: "Bản scan dấu đỏ chính thức của Bộ GD&ĐT (7 trang) quy định quy trình biên soạn, thẩm định giáo trình trong cơ sở GDNN.",
      pdfUrl: "./assets/pdf-phap-ly/TT-39-2026-TT-BGDDT.pdf",
      fileName: "TT-39-2026-TT-BGDDT.pdf",
      badge: "Bản gốc dấu đỏ"
    },
    {
      id: "nq_39_2025",
      group: "phap_ly",
      code: "Nghị quyết 39/2025/NQ-HĐND",
      title: "Chính sách hỗ trợ tiền ăn 50.000đ/ngày & đi lại (Gia Lai)",
      desc: "HĐND tỉnh Gia Lai ban hành 09/12/2025 — Hỗ trợ tiền ăn 50.000đ/ngày thực học (60 ngày = 3.000.000đ/HV) và tiền đi lại 200.000–300.000đ/khóa.",
      pdfUrl: "./assets/pdf-phap-ly/NQ-39-2025-NQ-HDND-GiaLai-HoTroHocNghe.pdf",
      fileName: "NQ-39-2025-NQ-HDND-GiaLai-HoTroHocNghe.pdf",
      badge: "Tỉnh Gia Lai"
    },
    {
      id: "tt_05_2026",
      group: "phap_ly",
      code: "Thông tư 05/2026/TT-BGDĐT",
      title: "Chế độ làm việc đối với nhà giáo GDNN",
      desc: "Ban hành 12/02/2026 — Định mức 46 tuần sơ cấp (450–580 giờ chuẩn), giờ chuẩn 45p lý thuyết / 60p thực hành–tích hợp, trần 8h/ngày – 40h/tuần.",
      pdfUrl: "./assets/pdf-phap-ly/TT-05-2026-TT-BGDDT-CheDoLamViecNhaGiao.pdf",
      fileName: "TT-05-2026-TT-BGDDT-CheDoLamViecNhaGiao.pdf",
      badge: "Bộ GD&ĐT"
    },
    {
      id: "tt_34_2018",
      group: "phap_ly",
      code: "Thông tư 34/2018/TT-BLĐTBXH",
      title: "Quản lý, in ấn & cấp phát phôi Chứng chỉ Sơ cấp",
      desc: "Bản Công báo chính thức (24 trang) — Quy chuẩn mẫu phôi Chứng chỉ đào tạo sơ cấp, số hiệu, số vào sổ gốc SOCCC và biểu mẫu quản lý.",
      pdfUrl: "./assets/pdf-phap-ly/TT-34-2018-TT-BLDTBXH.pdf",
      fileName: "TT-34-2018-TT-BLDTBXH.pdf",
      badge: "Công báo 24 trang"
    },
    {
      id: "tt_42_2015_cb",
      group: "phap_ly",
      code: "Thông tư 42/2015/TT-BLĐTBXH",
      title: "Quy định về đào tạo trình độ sơ cấp (Công báo 69 trang)",
      desc: "Bản Công báo đầy đủ 69 trang quy định chuẩn chương trình, tỷ lệ ≥70% thực hành, điều kiện mở lớp, kiểm tra đánh giá và cấp chứng chỉ sơ cấp.",
      pdfUrl: "./assets/pdf-phap-ly/TT-42-2015-TT-BLDTBXH-CongBao.pdf",
      docxUrl: "./assets/pdf-phap-ly/TT-42-2015-TT-BLDTBXH-BieuMau.docx",
      fileName: "TT-42-2015-TT-BLDTBXH-CongBao.pdf",
      badge: "Công báo 69 trang + Word"
    },
    {
      id: "tt_42_2015_bm",
      group: "phap_ly",
      code: "Biểu mẫu TT 42/2015",
      title: "Hệ thống sổ sách, biểu mẫu quản lý đào tạo sơ cấp",
      desc: "Tổng hợp chi tiết Điều 32 và các mẫu sổ sách quản lý đào tạo trình độ sơ cấp (Tiến độ đào tạo, Kế hoạch giáo viên, Sổ theo dõi...).",
      pdfUrl: "./assets/pdf-phap-ly/TT-42-2015-TT-BLDTBXH-BieuMau.pdf",
      docxUrl: "./assets/pdf-phap-ly/TT-42-2015-TT-BLDTBXH-BieuMau.docx",
      fileName: "TT-42-2015-TT-BLDTBXH-BieuMau.pdf",
      badge: "PDF + Word"
    },
    {
      id: "tt_43_2015",
      group: "phap_ly",
      code: "Thông tư 43/2015/TT-BLĐTBXH",
      title: "Quy định về đào tạo thường xuyên (dưới 3 tháng)",
      desc: "Quy định tổ chức đào tạo thường xuyên, chương trình dưới 03 tháng và hệ thống sổ sách biểu mẫu quản lý (Điều 13 & các phụ lục).",
      pdfUrl: "./assets/pdf-phap-ly/TT-43-2015-TT-BLDTBXH.pdf",
      docxUrl: "./assets/pdf-phap-ly/TT-43-2015-TT-BLDTBXH.docx",
      fileName: "TT-43-2015-TT-BLDTBXH.pdf",
      badge: "Toàn văn PDF + Word"
    },
    // --- NHÓM QĐ 3966 & ĐỊNH MỨC KINH TẾ - KỸ THUẬT 21 NGHỀ ---
    {
      id: "qd_3966_main",
      group: "dinh_muc",
      code: "QĐ 3966/QĐ-UBND",
      title: "Quyết định ban hành Định mức chi phí đào tạo 21 nghề sơ cấp",
      desc: "Quyết định chính thức ban hành Định mức kinh tế – kỹ thuật và đơn giá chi phí đào tạo trình độ sơ cấp cho 21 nghề (kèm Tờ trình 177).",
      pdfUrl: "./assets/pdf-dinh-muc/QD-3966-DM-21-nghe.pdf",
      fileName: "QD-3966-DM-21-nghe.pdf",
      badge: "Quyết định gốc"
    },
    {
      id: "dm_tong_hop_21",
      group: "dinh_muc",
      code: "Bảng tổng hợp 21 nghề",
      title: "Danh mục tổng hợp Định mức chi phí đào tạo 21 nghề sơ cấp",
      desc: "Bảng tra cứu nhanh toàn bộ 21 nghề sơ cấp (tại cơ sở & lưu động) theo QĐ 3966/QĐ-UBND để lập dự toán kinh phí lớp học.",
      pdfUrl: "./assets/pdf-dinh-muc/Danh-muc-tong-hop-21-nghe.pdf",
      fileName: "Danh-muc-tong-hop-21-nghe.pdf",
      badge: "Bảng tổng hợp"
    },
    { id: "dm_pl01", group: "dinh_muc", code: "PL01 / 21 nghề", title: "Định mức nghề Kỹ thuật làm bánh", desc: "Phụ lục 01 — Định mức kinh tế kỹ thuật và đơn giá chi phí đào tạo sơ cấp nghề Kỹ thuật làm bánh.", pdfUrl: "./assets/pdf-dinh-muc/PL01-Ky-thuat-lam-banh.pdf", fileName: "PL01-Ky-thuat-lam-banh.pdf", badge: "Chuẩn QĐ 3966" },
    { id: "dm_pl02", group: "dinh_muc", code: "PL02 / 21 nghề", title: "Định mức nghề Nghiệp vụ lưu trú", desc: "Phụ lục 02 — Định mức kinh tế kỹ thuật và đơn giá chi phí đào tạo sơ cấp nghề Nghiệp vụ lưu trú.", pdfUrl: "./assets/pdf-dinh-muc/PL02-Nghiep-vu-luu-tru.pdf", fileName: "PL02-Nghiep-vu-luu-tru.pdf", badge: "Chuẩn QĐ 3966" },
    { id: "dm_pl03", group: "dinh_muc", code: "PL03 / 21 nghề", title: "Định mức nghề Nghiệp vụ nhà hàng", desc: "Phụ lục 03 — Định mức kinh tế kỹ thuật và đơn giá chi phí đào tạo sơ cấp nghề Nghiệp vụ nhà hàng.", pdfUrl: "./assets/pdf-dinh-muc/PL03-Nghiep-vu-nha-hang.pdf", fileName: "PL03-Nghiep-vu-nha-hang.pdf", badge: "Chuẩn QĐ 3966" },
    { id: "dm_pl04", group: "dinh_muc", code: "PL04 / 21 nghề", title: "Định mức nghề Kỹ thuật pha chế đồ uống", desc: "Phụ lục 04 — Định mức kinh tế kỹ thuật và đơn giá chi phí đào tạo sơ cấp nghề Kỹ thuật pha chế đồ uống.", pdfUrl: "./assets/pdf-dinh-muc/PL04-Ky-thuat-pha-che-do-uong.pdf", fileName: "PL04-Ky-thuat-pha-che-do-uong.pdf", badge: "Chuẩn QĐ 3966" },
    { id: "dm_pl05", group: "dinh_muc", code: "PL05 / 21 nghề", title: "Định mức nghề Sửa chữa lắp ráp máy tính", desc: "Phụ lục 05 gốc — Định mức chi phí đào tạo sơ cấp nghề Sửa chữa lắp ráp máy tính.", pdfUrl: "./assets/pdf-dinh-muc/PL05-Sua-chua-lap-rap-may-tinh.pdf", fileName: "PL05-Sua-chua-lap-rap-may-tinh.pdf", badge: "PDF gốc" },
    { id: "dm_pl06", group: "dinh_muc", code: "PL06 / 21 nghề", title: "Định mức nghề Công nghệ thông tin (Ứng dụng PM)", desc: "Phụ lục 06 gốc — Định mức chi phí đào tạo nghề CNTT (Tin học ứng dụng, Kỹ năng sử dụng CNTT cơ bản).", pdfUrl: "./assets/pdf-dinh-muc/PL06-Cong-nghe-thong-tin.pdf", fileName: "PL06-Cong-nghe-thong-tin.pdf", badge: "PDF gốc" },
    { id: "dm_pl07", group: "dinh_muc", code: "PL07 / 21 nghề", title: "Định mức nghề Điện dân dụng", desc: "Phụ lục 07 gốc — Định mức chi phí đào tạo sơ cấp nghề Điện dân dụng.", pdfUrl: "./assets/pdf-dinh-muc/PL07-Dien-dan-dung.pdf", fileName: "PL07-Dien-dan-dung.pdf", badge: "PDF gốc" },
    { id: "dm_pl08", group: "dinh_muc", code: "PL08 / 21 nghề", title: "Định mức nghề Kỹ thuật chế biến món ăn", desc: "Phụ lục 08 gốc — Định mức chi phí đào tạo sơ cấp nghề Kỹ thuật chế biến món ăn.", pdfUrl: "./assets/pdf-dinh-muc/PL08-Ky-thuat-che-bien-mon-an.pdf", fileName: "PL08-Ky-thuat-che-bien-mon-an.pdf", badge: "PDF gốc" },
    { id: "dm_pl09", group: "dinh_muc", code: "PL09 / 21 nghề", title: "Định mức nghề Sản xuất mây tre đan", desc: "Phụ lục 09 — Định mức kinh tế kỹ thuật và đơn giá chi phí đào tạo nghề Đan lát thủ công / Mây tre đan.", pdfUrl: "./assets/pdf-dinh-muc/PL09-San-xuat-may-tre-dan.pdf", fileName: "PL09-San-xuat-may-tre-dan.pdf", badge: "Chuẩn QĐ 3966" },
    { id: "dm_pl10", group: "dinh_muc", code: "PL10 / 21 nghề", title: "Định mức nghề May công nghiệp", desc: "Phụ lục 10 gốc — Định mức chi phí đào tạo sơ cấp nghề May công nghiệp (JUKI).", pdfUrl: "./assets/pdf-dinh-muc/PL10-May-cong-nghiep.pdf", fileName: "PL10-May-cong-nghiep.pdf", badge: "PDF gốc" },
    { id: "dm_pl11", group: "dinh_muc", code: "PL11 / 21 nghề", title: "Định mức nghề Trồng cây có múi", desc: "Phụ lục 11 gốc — Định mức chi phí đào tạo sơ cấp nghề Trồng cây có múi.", pdfUrl: "./assets/pdf-dinh-muc/PL11-Trong-cay-co-mui.pdf", fileName: "PL11-Trong-cay-co-mui.pdf", badge: "PDF gốc" },
    { id: "dm_pl12", group: "dinh_muc", code: "PL12 / 21 nghề", title: "Định mức nghề Trồng dâu – nuôi tằm", desc: "Phụ lục 12 gốc — Định mức chi phí đào tạo sơ cấp nghề Trồng dâu – nuôi tằm.", pdfUrl: "./assets/pdf-dinh-muc/PL12-Trong-dau-nuoi-tam.pdf", fileName: "PL12-Trong-dau-nuoi-tam.pdf", badge: "PDF gốc" },
    { id: "dm_pl13", group: "dinh_muc", code: "PL13 / 21 nghề", title: "Định mức nghề Nuôi lợn rừng, lợn nuôi thả", desc: "Phụ lục 13 gốc — Định mức chi phí đào tạo sơ cấp nghề Nuôi lợn rừng, lợn nuôi thả.", pdfUrl: "./assets/pdf-dinh-muc/PL13-Nuoi-lon-rung.pdf", fileName: "PL13-Nuoi-lon-rung.pdf", badge: "PDF gốc" },
    { id: "dm_pl14", group: "dinh_muc", code: "PL14 / 21 nghề", title: "Định mức nghề Nuôi và phòng trị bệnh Trâu, bò", desc: "Phụ lục 14 gốc — Định mức chi phí đào tạo sơ cấp nghề Nuôi và phòng trị bệnh cho Trâu, bò.", pdfUrl: "./assets/pdf-dinh-muc/PL14-Nuoi-trau-bo.pdf", fileName: "PL14-Nuoi-trau-bo.pdf", badge: "PDF gốc" },
    { id: "dm_pl15", group: "dinh_muc", code: "PL15 / 21 nghề", title: "Định mức nghề Nuôi và phòng trị bệnh cho Gà", desc: "Phụ lục 15 gốc — Định mức chi phí đào tạo sơ cấp nghề Nuôi gà.", pdfUrl: "./assets/pdf-dinh-muc/PL15-Nuoi-ga.pdf", fileName: "PL15-Nuoi-ga.pdf", badge: "PDF gốc" },
    { id: "dm_pl16", group: "dinh_muc", code: "PL16 / 21 nghề", title: "Định mức nghề Sửa chữa máy nông nghiệp", desc: "Phụ lục 16 — Định mức kinh tế kỹ thuật và đơn giá chi phí đào tạo sơ cấp nghề Sửa chữa máy nông nghiệp.", pdfUrl: "./assets/pdf-dinh-muc/PL16-Sua-chua-may-nong-nghiep.pdf", fileName: "PL16-Sua-chua-may-nong-nghiep.pdf", badge: "Chuẩn QĐ 3966" },
    { id: "dm_pl17", group: "dinh_muc", code: "PL17 / 21 nghề", title: "Định mức nghề Điện tử dân dụng", desc: "Phụ lục 17 gốc — Định mức chi phí đào tạo sơ cấp nghề Điện tử dân dụng.", pdfUrl: "./assets/pdf-dinh-muc/PL17-Dien-tu-dan-dung.pdf", fileName: "PL17-Dien-tu-dan-dung.pdf", badge: "PDF gốc" },
    { id: "dm_pl18", group: "dinh_muc", code: "PL18 / 21 nghề", title: "Định mức nghề Hàn điện (Kỹ thuật Hàn)", desc: "Phụ lục 18 gốc — Định mức chi phí đào tạo sơ cấp nghề Hàn điện.", pdfUrl: "./assets/pdf-dinh-muc/PL18-Han-dien.pdf", fileName: "PL18-Han-dien.pdf", badge: "PDF gốc" },
    { id: "dm_pl19", group: "dinh_muc", code: "PL19 / 21 nghề", title: "Định mức nghề Trồng và nhân giống nấm", desc: "Phụ lục 19 gốc — Định mức chi phí đào tạo sơ cấp nghề Trồng nấm.", pdfUrl: "./assets/pdf-dinh-muc/PL19-Trong-nam.pdf", fileName: "PL19-Trong-nam.pdf", badge: "PDF gốc" },
    { id: "dm_pl20", group: "dinh_muc", code: "PL20 / 21 nghề", title: "Định mức nghề Trồng rau an toàn", desc: "Phụ lục 20 gốc — Định mức chi phí đào tạo sơ cấp nghề Trồng rau an toàn.", pdfUrl: "./assets/pdf-dinh-muc/PL20-Trong-rau-an-toan.pdf", fileName: "PL20-Trong-rau-an-toan.pdf", badge: "PDF gốc" },
    { id: "dm_pl21", group: "dinh_muc", code: "PL21 / 21 nghề", title: "Định mức nghề Lắp đặt điện nội thất", desc: "Phụ lục 21 — Định mức kinh tế kỹ thuật và đơn giá chi phí đào tạo sơ cấp nghề Lắp đặt điện nội thất.", pdfUrl: "./assets/pdf-dinh-muc/PL21-Lap-dat-dien-noi-that.pdf", fileName: "PL21-Lap-dat-dien-noi-that.pdf", badge: "Chuẩn QĐ 3966" }
  ];

  const UTILITY_EMOJIS = [
    "🛠️", "✍️", "💻", "📦", "📄", "🔧", "📐", "🖨️", "📊", "🌐",
    "🧠", "🎯", "📁", "⚡", "🔒", "🎓", "📘", "🧮", "🎨", "🚀"
  ];
  let portalSettingsTab = "banner"; // banner | slides | tienich | phaply
  let legalFilterTab = "all";
  let legalSearchQ = "";
  let centerLibTab = "molop_ketthuc";
  let centerLibSubFilter = "ALL"; // ALL | mo_lop | ket_thuc
  let centerLibSearch = "";
  let centerLibClassFilter = "ALL";

  function ensureSettingsArrays(settings) {
    if (!settings) return;
    if (!Array.isArray(settings.portalUtilities)) settings.portalUtilities = [];
    if (!Array.isArray(settings.customLegalDocs)) settings.customLegalDocs = [];
    if (!Array.isArray(settings.hiddenLegalDocIds)) settings.hiddenLegalDocIds = [];
    if (!settings.legalDocOverrides || typeof settings.legalDocOverrides !== "object") settings.legalDocOverrides = {};
  }

  function getMergedLegalDocs(settings) {
    ensureSettingsArrays(settings);
    const hidden = new Set(settings ? settings.hiddenLegalDocIds : []);
    const overrides = (settings && settings.legalDocOverrides) || {};
    const builtIn = DEFAULT_LEGAL_DOCS
      .filter(d => !hidden.has(d.id))
      .map(d => {
        const ov = overrides[d.id];
        return ov ? Object.assign({}, d, ov, { isOverridden: true }) : Object.assign({}, d);
      });
    const custom = ((settings && settings.customLegalDocs) || []).map(d => Object.assign({ isCustom: true, group: d.group || "bo_sung" }, d));
    return custom.concat(builtIn);
  }

  function renderLegalModalBody(settings, appVersion) {
    const allDocs = getMergedLegalDocs(settings);
    const cntPhapLy = allDocs.filter(d => d.group === "phap_ly").length;
    const cntDinhMuc = allDocs.filter(d => d.group === "dinh_muc").length;
    const cntCustom = allDocs.filter(d => d.isCustom || d.group === "bo_sung").length;
    const q = String(legalSearchQ || "").trim().toLowerCase();
    const filtered = allDocs.filter(d => {
      if (legalFilterTab === "phap_ly" && d.group !== "phap_ly") return false;
      if (legalFilterTab === "dinh_muc" && d.group !== "dinh_muc") return false;
      if (legalFilterTab === "bo_sung" && !(d.isCustom || d.group === "bo_sung")) return false;
      if (q && !`${d.code} ${d.title} ${d.desc}`.toLowerCase().includes(q)) return false;
      return true;
    });

    return `
      <div id="v18-legal-modal-host">
        <div style="font-size:13.5px;color:#1e293b;margin-bottom:11px;line-height:1.55;background:#f0f7ff;border:1px solid #c7dff5;border-radius:10px;padding:10px 14px;">
          📚 Toàn bộ <b>${allDocs.length} văn bản pháp lý GDNN &amp; Định mức 21 nghề (QĐ 3966/QĐ-UBND)</b> trên hệ thống <b>QL-GDNN Hoài Ân ${esc(appVersion || "v2.0")}</b> — bấm trực tiếp vào bất kỳ thẻ nào để <b>👁️ Xem toàn văn</b> hoặc <b>⬇️ Tải tệp gốc</b> (chạy ổn định trên cả Ổ D &amp; GitHub).
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:11px;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm ${legalFilterTab === "all" ? "btn-primary" : "btn-outline"}" style="font-size:13px;" onclick="GDNN_APP.v18SetLegalTab('all')">Tất cả (${allDocs.length})</button>
            <button type="button" class="btn btn-sm ${legalFilterTab === "phap_ly" ? "btn-primary" : "btn-outline"}" style="font-size:13px;" onclick="GDNN_APP.v18SetLegalTab('phap_ly')">⚖️ Luật – NĐ – Thông tư (${cntPhapLy})</button>
            <button type="button" class="btn btn-sm ${legalFilterTab === "dinh_muc" ? "btn-primary" : "btn-outline"}" style="font-size:13px;" onclick="GDNN_APP.v18SetLegalTab('dinh_muc')">📊 QĐ 3966 &amp; Định mức 21 nghề (${cntDinhMuc})</button>
            ${cntCustom > 0 ? `<button type="button" class="btn btn-sm ${legalFilterTab === "bo_sung" ? "btn-primary" : "btn-outline"}" style="font-size:13px;" onclick="GDNN_APP.v18SetLegalTab('bo_sung')">📁 Văn bản Trung tâm (${cntCustom})</button>` : ""}
          </div>
          <input class="input" style="width:250px;padding:6px 10px;font-size:13px;" value="${esc(legalSearchQ)}" placeholder="🔍 Tìm số hiệu, tên nghề..." oninput="GDNN_APP.v18SetLegalSearch(this.value)"/>
        </div>
        <div class="v17-legal-grid v19-legal-grid-big">
          ${filtered.length === 0
            ? `<div style="grid-column:1/-1;text-align:center;padding:24px;color:#64748b;font-size:14px;">Không tìm thấy văn bản nào khớp từ khóa "${esc(legalSearchQ)}".</div>`
            : filtered.map(d => `
              <div class="v17-legal-card v18-legal-card-click" onclick="GDNN_APP.v18ViewLegalDoc('${esc(d.id)}')">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
                  <span class="badge ${d.group === "dinh_muc" ? "badge-ok" : "badge-blue"}" style="font-size:12px;font-weight:800;">${esc(d.code)}</span>
                  ${d.badge ? `<span style="font-size:11.5px;color:#475569;font-weight:600;background:#f1f5f9;padding:2px 8px;border-radius:999px;">${esc(d.badge)}</span>` : ""}
                </div>
                <div style="font-size:14px;font-weight:800;color:#0e2652;margin-bottom:5px;line-height:1.38;">${esc(d.title)}</div>
                <div style="font-size:12.8px;color:#334155;line-height:1.5;margin-bottom:10px;">${esc(d.desc)}</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;" onclick="event.stopPropagation()">
                  <button type="button" class="btn btn-primary btn-sm" style="padding:4px 10px;font-size:12.2px;" onclick="GDNN_APP.v18ViewLegalDoc('${esc(d.id)}')">👁️ Xem toàn văn</button>
                  <button type="button" class="btn btn-outline btn-sm" style="padding:4px 10px;font-size:12.2px;" onclick="GDNN_APP.v18DownloadLegalDoc('${esc(d.id)}','pdf')">⬇️ Tải PDF</button>
                  ${d.docxUrl ? `<button type="button" class="btn btn-outline btn-sm" style="padding:4px 10px;font-size:12.2px;" onclick="GDNN_APP.v18DownloadLegalDoc('${esc(d.id)}','docx')">📄 Tải Word</button>` : ""}
                </div>
              </div>`).join("")}
        </div>
      </div>`;
  }

  function setLegalTab(tab) { legalFilterTab = tab || "all"; }
  function setLegalSearch(q) { legalSearchQ = String(q || ""); }

  function renderLegalViewerBody(doc) {
    const src = doc.dataUrl || doc.pdfUrl || doc.externalUrl || "";
    const isPdf = !src ? false : (/\.pdf(\?|$)/i.test(src) || /^data:application\/pdf/i.test(src));
    const isImg = /^data:image\//i.test(src) || /\.(png|jpe?g|gif|webp)$/i.test(src);
    const isTextHtml = /^data:text\/html/i.test(src);
    return `
      <div style="display:flex;flex-direction:column;gap:9px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;background:#f8fafc;border:1px solid #dbe5f0;border-radius:10px;padding:9px 13px;font-size:13px;">
          <div>
            <span class="badge badge-blue" style="font-size:12px;">${esc(doc.code)}</span>
            <b style="color:#0e2652;margin-left:6px;font-size:14px;">${esc(doc.title)}</b>
            <div style="font-size:12.3px;color:#475569;margin-top:3px;">${esc(doc.desc || "")}</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" style="font-size:12.8px;" onclick="GDNN_APP.openLegalFrameworkModal()">← Danh mục pháp lý</button>
            <button type="button" class="btn btn-outline btn-sm" style="font-size:12.8px;" onclick="GDNN_APP.v18ToggleModalFullscreen()">⛶ Phóng to / Thu gọn</button>
            ${src ? `<a href="${esc(src)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="text-decoration:none;font-size:12.5px;">↗️ Mở tab mới</a>` : ""}
            <button type="button" class="btn btn-primary btn-sm" style="font-size:12.5px;" onclick="GDNN_APP.v18DownloadLegalDoc('${esc(doc.id)}','pdf')">⬇️ Tải PDF</button>
            ${doc.docxUrl ? `<button type="button" class="btn btn-success btn-sm" style="font-size:12.5px;" onclick="GDNN_APP.v18DownloadLegalDoc('${esc(doc.id)}','docx')">📄 Tải Word</button>` : ""}
          </div>
        </div>
        ${!src
          ? `<div style="padding:20px;text-align:center;color:#64748b;font-size:14px;">Chưa gắn tệp cho văn bản này.</div>`
          : isImg
            ? `<div style="text-align:center;max-height:68vh;overflow:auto;background:#f1f5f9;padding:10px;border-radius:9px;"><img src="${src}" style="max-width:100%;border-radius:6px;"/></div>`
            : (isPdf || isTextHtml || /^https?:\/\//i.test(src))
              ? `<iframe src="${esc(src)}" class="v19-pdf-iframe" style="width:100%;height:74vh;min-height:460px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;"></iframe>`
              : `<div style="padding:24px;text-align:center;background:#f8fafc;border:1px solid #dbe5f0;border-radius:10px;">
                   <div style="font-size:15px;font-weight:700;color:#0e2652;margin-bottom:6px;">📄 Tệp đính kèm: ${esc(doc.fileName || doc.title)}</div>
                   <div style="font-size:13px;color:#475569;margin-bottom:12px;">Định dạng tệp này cần tải xuống máy để mở bằng ứng dụng tương ứng (Word / Excel / Phần mềm chuyên dụng).</div>
                   <button type="button" class="btn btn-primary btn-sm" onclick="GDNN_APP.v18DownloadLegalDoc('${esc(doc.id)}','pdf')">⬇️ Tải tệp xuống ngay</button>
                 </div>`}
      </div>`;
  }

  // =========================================================================
  // 2. GIAO DIỆN QUẢN TRỊ MỤC 3 (TIỆN ÍCH MENU CHÍNH) & MỤC 4 (VĂN BẢN PHÁP LÝ)
  //    HIỂN THỊ TRONG CÀI ĐẶT -> 4. GIAO DIỆN CỔNG ĐĂNG NHẬP
  // =========================================================================
  function getPortalSettingsTab() { return portalSettingsTab || "banner"; }
  function setPortalSettingsTab(tab) {
    portalSettingsTab = ["banner", "slides", "tienich", "phaply"].includes(tab) ? tab : "banner";
  }

  function renderPortalSettingsTabStrip(settings, slidesCount = 0) {
    ensureSettingsArrays(settings);
    const utilsCnt = (settings.portalUtilities || []).length;
    const legalCnt = getMergedLegalDocs(settings).length;
    const cur = getPortalSettingsTab();
    const tabs = [
      { key: "banner",  num: "1", ico: "🎬", title: "1. Banner Đăng nhập",    sub: settings.loginBannerDataUrl ? "Đã gắn Banner" : "Nền mặc định" },
      { key: "slides",  num: "2", ico: "🎞️", title: "2. Ảnh Trình chiếu",      sub: `${slidesCount} ảnh tự lướt 4s` },
      { key: "tienich", num: "3", ico: "🧰", title: "3. Quản lý Tiện ích",     sub: `${utilsCnt} phần mềm / web` },
      { key: "phaply",  num: "4", ico: "⚖️", title: "4. Kho Pháp lý GDNN",     sub: `${legalCnt} văn bản đồng bộ` }
    ];
    return `
      <div class="v19-gd-subtabs">
        ${tabs.map(t => `
          <button type="button" class="v19-gd-subtab ${cur === t.key ? "is-active" : ""}" onclick="GDNN_APP.v18SetPortalSettingsTab('${t.key}')">
            <div style="display:flex;align-items:center;gap:8px;">
              <span style="font-size:19px;">${t.ico}</span>
              <div style="text-align:left;">
                <div class="v19-gd-subtab-title">${esc(t.title)}</div>
                <div class="v19-gd-subtab-sub">${esc(t.sub)}</div>
              </div>
            </div>
          </button>`).join("")}
      </div>`;
  }

  function renderSettingsUtilitiesTab(settings) {
    ensureSettingsArrays(settings);
    const utils = settings.portalUtilities || [];
    return `
      <div class="card v18-admin-card" style="border-top:3px solid #0284c7;">
        <div class="card-header">
          <div>
            <h3 class="card-title" style="font-size:16.5px;">🧰 3. Quản lý Kho Tiện ích &amp; Phần mềm ở Menu chính (${utils.length} tiện ích)</h3>
            <div style="font-size:13.2px;color:#475569;margin-top:3px;line-height:1.5;">Admin chọn biểu tượng, tải lên <b>ảnh minh họa giao diện phần mềm</b>, nạp tệp cài đặt (<b>.exe, .zip, .msi, .rar</b>) hoặc gắn <b>liên kết web ứng dụng</b> kèm hướng dẫn cài đặt từng bước — hiển thị ngay ngoài mục <b>• TIỆN ÍCH &amp; TRA CỨU</b> ở Menu chính.</div>
          </div>
          <div style="display:flex;gap:7px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" style="font-size:13.2px;padding:7px 14px;font-weight:700;" onclick="GDNN_APP.v18OpenUtilityFormModal()">➕ Thêm Tiện ích / Phần mềm</button>
            <button type="button" class="btn btn-outline btn-sm" style="font-size:13px;padding:7px 12px;" onclick="GDNN_APP.v18OpenUtilitiesHubModal()">👁️ Xem Kho Tiện ích</button>
          </div>
        </div>
        ${utils.length === 0
          ? `<div style="padding:18px 20px;border-radius:10px;background:#f8fbff;border:1.5px dashed #93c5fd;font-size:13.8px;color:#334155;line-height:1.6;">
               Chưa có tiện ích tùy chỉnh nào. Bấm <b>➕ Thêm Tiện ích / Phần mềm</b> ở góc phải để nạp tệp (<code>.exe</code>, <code>.zip</code>, <code>.msi</code>) hoặc dán link web kèm ảnh minh họa &amp; hướng dẫn cài đặt!
             </div>`
          : `<div class="tbl-wrap">
              <table class="data-table v18-big-table">
                <thead>
                  <tr>
                    <th style="width:48px;text-align:center;">STT</th>
                    <th style="width:110px;text-align:center;">Ảnh mô phỏng</th>
                    <th>Tiêu đề Tiện ích (Menu chính)</th>
                    <th>Tệp cài đặt / Liên kết Web</th>
                    <th>Chú thích &amp; Hướng dẫn cài đặt</th>
                    <th style="width:225px;text-align:center;">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  ${utils.map((u, idx) => `
                    <tr>
                      <td style="text-align:center;font-weight:800;">${idx + 1}</td>
                      <td style="text-align:center;">
                        ${u.previewImgDataUrl
                          ? `<img src="${u.previewImgDataUrl}" alt="${esc(u.title)}" style="width:90px;height:56px;object-fit:cover;border-radius:7px;border:1px solid #cbd5e1;cursor:pointer;" onclick="GDNN_APP.v18OpenUtilityPreview('${esc(u.id)}')"/>`
                          : `<div style="width:90px;height:56px;margin:0 auto;border-radius:7px;background:#eef5fc;border:1px dashed #bfd4ec;display:flex;align-items:center;justify-content:center;font-size:24px;">${esc(u.icon || "🛠️")}</div>`}
                      </td>
                      <td>
                        <div style="font-weight:800;color:#0e2652;font-size:14px;">${esc(u.icon || "🛠️")} ${esc(u.title)}</div>
                        <div style="font-size:12px;color:#64748b;margin-top:2px;">Cập nhật: ${esc(u.updatedAt || "")}</div>
                      </td>
                      <td style="font-size:13px;">
                        ${u.fileName ? `<div><span class="badge badge-ok" style="font-size:12px;">📦 ${esc(u.fileName)}</span> ${u.fileSizeText ? `<small>(${esc(u.fileSizeText)})</small>` : ""}</div>` : ""}
                        ${u.webUrl ? `<div style="margin-top:4px;"><a href="${esc(u.webUrl)}" target="_blank" rel="noopener" style="color:#1d4ed8;word-break:break-all;font-weight:600;">🔗 ${esc(u.webUrl)}</a></div>` : ""}
                      </td>
                      <td style="font-size:13px;color:#334155;max-width:270px;white-space:pre-line;line-height:1.45;">${esc((u.guide || "").slice(0, 150))}${(u.guide || "").length > 150 ? "..." : ""}</td>
                      <td style="text-align:center;">
                        <div style="display:flex;gap:5px;justify-content:center;flex-wrap:wrap;">
                          <button type="button" class="btn btn-outline btn-sm" style="padding:4px 9px;font-size:12.5px;" onclick="GDNN_APP.v18OpenUtilityPreview('${esc(u.id)}')">👁️ Xem</button>
                          <button type="button" class="btn btn-outline btn-sm" style="padding:4px 9px;font-size:12.5px;" onclick="GDNN_APP.v18OpenUtilityFormModal('${esc(u.id)}')">✏️ Sửa</button>
                          <button type="button" class="btn btn-danger btn-sm" style="padding:4px 9px;font-size:12.5px;" onclick="GDNN_APP.v18DeleteUtility('${esc(u.id)}')">🗑️ Xóa</button>
                        </div>
                      </td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>`}
      </div>`;
  }

  function renderSettingsLegalTab(settings) {
    ensureSettingsArrays(settings);
    const legalDocs = getMergedLegalDocs(settings);
    const hiddenCnt = (settings.hiddenLegalDocIds || []).length;
    return `
      <div class="card v18-admin-card" style="border-top:3px solid #0f766e;">
        <div class="card-header">
          <div>
            <h3 class="card-title" style="font-size:16.5px;">⚖️ 4. Quản lý Kho Văn bản Pháp lý &amp; Định mức (${legalDocs.length} văn bản — Đồng bộ Menu chính)</h3>
            <div style="font-size:13.2px;color:#475569;margin-top:3px;line-height:1.5;">Admin có thể <b>Thêm văn bản mới</b> (PDF / Word / Link), <b>Tải lại tệp</b> để cập nhật phiên bản mới hoặc <b>Xóa</b> — tự động đồng bộ hiển thị ngay ngoài mục <b>⚖️ Pháp lý GDNN</b> trên Cổng chính cho mọi người xem và tải về.</div>
          </div>
          <div style="display:flex;gap:7px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" style="font-size:13.2px;padding:7px 14px;font-weight:700;" onclick="GDNN_APP.v18OpenAddLegalDocModal()">➕ Thêm văn bản pháp lý</button>
            <button type="button" class="btn btn-outline btn-sm" style="font-size:13px;padding:7px 12px;" onclick="GDNN_APP.openLegalFrameworkModal()">👁️ Xem thử ngoài Cổng</button>
            ${hiddenCnt > 0 ? `<button type="button" class="btn btn-outline btn-sm" style="font-size:13px;" onclick="GDNN_APP.v18RestoreHiddenLegalDocs()">↺ Khôi phục ${hiddenCnt} văn bản đã xóa</button>` : ""}
          </div>
        </div>
        <div class="tbl-wrap" style="max-height:54vh;overflow-y:auto;">
          <table class="data-table v18-big-table">
            <thead>
              <tr>
                <th style="width:48px;text-align:center;">STT</th>
                <th style="width:175px;">Số hiệu / Mã</th>
                <th>Tên văn bản &amp; Tóm tắt</th>
                <th style="width:130px;">Phân loại</th>
                <th style="width:265px;text-align:center;">Thao tác (Xem • Tải lại • Xóa)</th>
              </tr>
            </thead>
            <tbody>
              ${legalDocs.map((d, idx) => `
                <tr>
                  <td style="text-align:center;font-weight:800;">${idx + 1}</td>
                  <td><span class="badge ${d.group === "dinh_muc" ? "badge-ok" : "badge-blue"}" style="font-size:12px;">${esc(d.code)}</span></td>
                  <td>
                    <div style="font-weight:800;color:#0e2652;font-size:13.8px;">${esc(d.title)}</div>
                    <div style="font-size:12.4px;color:#64748b;margin-top:2px;">${esc((d.desc || "").slice(0, 125))}${(d.desc || "").length > 125 ? "..." : ""}</div>
                  </td>
                  <td style="font-size:12.5px;">${d.isCustom ? '<span class="badge badge-warn">Tự thêm</span>' : (d.group === "dinh_muc" ? "Định mức 21 nghề" : "Văn bản GDNN")}</td>
                  <td style="text-align:center;">
                    <div style="display:flex;gap:5px;justify-content:center;flex-wrap:wrap;">
                      <button type="button" class="btn btn-outline btn-sm" style="padding:4px 9px;font-size:12.5px;" onclick="GDNN_APP.v18ViewLegalDoc('${esc(d.id)}')">👁️ Xem</button>
                      <label class="btn btn-outline btn-sm" style="padding:4px 9px;font-size:12.5px;cursor:pointer;" title="Tải lại tệp mới cho văn bản này">🔄 Tải lại<input type="file" accept=".pdf,.doc,.docx,.html,.htm" style="display:none;" onchange="GDNN_APP.v18ReplaceLegalDocFile('${esc(d.id)}', event)"/></label>
                      <button type="button" class="btn btn-danger btn-sm" style="padding:4px 9px;font-size:12.5px;" onclick="GDNN_APP.v18DeleteLegalDoc('${esc(d.id)}')">🗑️ Xóa</button>
                    </div>
                  </td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderSettingsPortalAddons(settings) {
    return renderSettingsUtilitiesTab(settings) + renderSettingsLegalTab(settings);
  }

  // =========================================================================
  // 3. MENU TIỆN ÍCH CỔNG NGOÀI (RENDER KHO TIỆN ÍCH + CÁC TIỆN ÍCH ADMIN THÊM)
  // =========================================================================
  function renderPortalUtilitiesMenuItems(settings) {
    ensureSettingsArrays(settings);
    const utils = settings.portalUtilities || [];
    const hubBtn = `
      <button type="button" class="v16-p-item" onclick="GDNN_APP.v18OpenUtilitiesHubModal()" title="Mở Kho Tiện ích &amp; Phần mềm do Trung tâm chia sẻ">
        <span class="v16-p-ico">🧰</span><span>Kho Tiện ích &amp; Phần mềm${utils.length ? ` (${utils.length})` : ""}</span>
      </button>`;
    const itemBtns = utils.map(u => `
      <button type="button" class="v16-p-item" onclick="GDNN_APP.v18OpenUtilityPreview('${esc(u.id)}')" title="${esc(u.title)} — Bấm để xem hướng dẫn &amp; tải về">
        <span class="v16-p-ico">${esc(u.icon || "🛠️")}</span><span>${esc(u.title)}</span>
      </button>`).join("");
    return hubBtn + itemBtns;
  }

  function renderUtilitiesHubBody(settings) {
    ensureSettingsArrays(settings);
    const utils = settings.portalUtilities || [];
    if (!utils.length) {
      return `
        <div style="padding:26px 20px;text-align:center;background:#f8fbff;border:1.5px dashed #93c5fd;border-radius:12px;">
          <div style="font-size:32px;margin-bottom:6px;">🧰</div>
          <div style="font-size:16px;font-weight:800;color:#0e2652;margin-bottom:6px;">Kho Tiện ích &amp; Phần mềm Trung tâm đang sẵn sàng</div>
          <div style="font-size:13.5px;color:#475569;line-height:1.6;max-width:560px;margin:0 auto;">
            Quản trị viên (Admin) vào mục <b>Cài đặt &amp; Đồng bộ → 4. Giao diện Cổng Đăng nhập → Mục 3. Thêm &amp; Quản lý Kho Tiện ích</b> để tải lên tệp cài đặt (<code>.exe</code>, <code>.zip</code>, <code>.msi</code>) hoặc gắn liên kết web kèm hướng dẫn cài đặt.<br/>
            Sau khi lưu, các tiện ích sẽ hiển thị ngay tại đây và ngoài menu <b>• TIỆN ÍCH &amp; TRA CỨU</b>!
          </div>
        </div>`;
    }
    return `
      <div style="font-size:13.5px;color:#334155;margin-bottom:10px;background:#f0f7ff;border:1px solid #c7dff5;border-radius:10px;padding:9px 13px;">
        🧰 Danh sách <b>${utils.length} tiện ích &amp; phần mềm</b> do Trung tâm GDNN – GDTX Hoài Ân chia sẻ. Bấm <b>👁️ Xem hướng dẫn</b> để đọc các bước cài đặt hoặc bấm <b>⬇️ Tải về / 🌐 Mở Web</b>.
      </div>
      <div class="v17-legal-grid" style="max-height:58vh;overflow-y:auto;">
        ${utils.map(u => `
          <div class="v17-legal-card v18-legal-card-click" onclick="GDNN_APP.v18OpenUtilityPreview('${esc(u.id)}')">
            ${u.previewImgDataUrl ? `<div style="margin-bottom:8px;border-radius:8px;overflow:hidden;border:1px solid #dbe6f4;background:#f8fafc;"><img src="${u.previewImgDataUrl}" alt="${esc(u.title)}" style="width:100%;height:150px;object-fit:cover;display:block;"/></div>` : ""}
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
              <span style="font-size:15px;font-weight:800;color:#0e2652;">${esc(u.icon || "🛠️")} ${esc(u.title)}</span>
              ${u.fileSizeText ? `<span class="badge badge-ok" style="font-size:11.5px;">${esc(u.fileSizeText)}</span>` : ""}
            </div>
            <div style="font-size:13px;color:#334155;line-height:1.5;margin-bottom:10px;white-space:pre-line;">${esc((u.guide || "Bấm để xem hướng dẫn chi tiết và tải về máy.").slice(0, 180))}${(u.guide || "").length > 180 ? "..." : ""}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;" onclick="event.stopPropagation()">
              <button type="button" class="btn btn-outline btn-sm" style="font-size:12.5px;" onclick="GDNN_APP.v18OpenUtilityPreview('${esc(u.id)}')">📖 Hướng dẫn</button>
              ${u.fileDataUrl ? `<button type="button" class="btn btn-primary btn-sm" style="font-size:12.5px;" onclick="GDNN_APP.v18DownloadUtility('${esc(u.id)}')">⬇️ Tải về</button>` : ""}
              ${u.webUrl ? `<a href="${esc(u.webUrl)}" target="_blank" rel="noopener" class="btn btn-success btn-sm" style="text-decoration:none;font-size:12.5px;">🌐 Mở ứng dụng ↗</a>` : ""}
            </div>
          </div>`).join("")}
      </div>`;
  }

  function renderUtilityPreviewBody(u) {
    return `
      <div style="display:flex;flex-direction:column;gap:12px;font-size:14px;color:#1e293b;">
        <div style="background:linear-gradient(135deg,#eff6ff 0%,#f0fdf4 100%);border:1px solid #bfdbfe;border-radius:11px;padding:13px 16px;">
          <div style="font-size:17px;font-weight:800;color:#0e2652;">${esc(u.icon || "🛠️")} ${esc(u.title)}</div>
          <div style="font-size:13px;color:#475569;margin-top:4px;">
            ${u.fileName ? `📦 Tệp cài đặt: <b>${esc(u.fileName)}</b> ${u.fileSizeText ? `(${esc(u.fileSizeText)})` : ""}` : ""}
            ${u.webUrl ? `${u.fileName ? " • " : ""}🌐 Ứng dụng web: <a href="${esc(u.webUrl)}" target="_blank" rel="noopener" style="color:#1d4ed8;font-weight:700;">${esc(u.webUrl)}</a>` : ""}
          </div>
        </div>
        ${u.previewImgDataUrl ? `
          <div>
            <div style="font-weight:800;color:#0e2652;font-size:14.2px;margin-bottom:6px;">🖼️ Ảnh minh họa / Giao diện mô phỏng ban đầu của phần mềm:</div>
            <div style="border-radius:10px;overflow:hidden;border:1px solid #cbd5e1;background:#f8fafc;text-align:center;padding:8px;">
              <img src="${u.previewImgDataUrl}" alt="${esc(u.title)}" style="max-width:100%;max-height:340px;object-fit:contain;border-radius:6px;"/>
            </div>
          </div>` : ""}
        <div>
          <div style="font-weight:800;color:#0e2652;font-size:14.5px;margin-bottom:6px;">📖 Chú thích &amp; Hướng dẫn cài đặt / Các bước thực hiện:</div>
          <div style="padding:14px 16px;border-radius:10px;background:#f8fafc;border:1px solid #cbd5e1;white-space:pre-line;line-height:1.68;max-height:360px;overflow-y:auto;font-size:13.8px;">${esc(u.guide || "Chưa có hướng dẫn chi tiết. Vui lòng bấm nút tải về hoặc mở ứng dụng bên dưới để sử dụng.")}</div>
        </div>
      </div>`;
  }

  // =========================================================================
  // 4. THƯ VIỆN HỒ SƠ TRUNG TÂM (BAN GIÁM ĐỐC — CHIA ĐÚNG 3 THẺ / KHO NHỎ DẠNG LIST CHỮ TO RÕ)
  //    1. Kho Hồ sơ Mở lớp & Hồ sơ Kết thúc
  //    2. Hồ sơ Chuyên môn
  //    3. Kho Hồ sơ Chứng từ
  // =========================================================================
  const CENTER_LIB_GROUPS = [
    {
      key: "molop_ketthuc",
      num: "1",
      icon: "📂",
      label: "Kho Hồ sơ Mở lớp & Hồ sơ Kết thúc",
      shortLabel: "1. Kho HS Mở lớp & Kết thúc",
      desc: "Hồ sơ Mở lớp (7 mẫu) và Hồ sơ Kết thúc lớp (5 mẫu) Ban GĐ đã duyệt & kết chuyển"
    },
    {
      key: "chuyen_mon",
      num: "2",
      icon: "📘",
      label: "Hồ sơ Chuyên môn",
      shortLabel: "2. Hồ sơ Chuyên môn",
      desc: "Giáo án, Sổ sách giáo viên, PPCT, Đề kiểm tra đã duyệt & kết chuyển"
    },
    {
      key: "chung_tu",
      num: "3",
      icon: "💰",
      label: "Kho Hồ sơ Chứng từ",
      shortLabel: "3. Kho Hồ sơ Chứng từ",
      desc: "Dự toán 3 phần, VPP, Tiền ăn 50.000đ/ngày, Quyết toán chứng từ lớp học"
    }
  ];

  function normalizeGroup(raw) {
    if (raw === "mo_lop" || raw === "ket_thuc" || raw === "molop_ketthuc") return "molop_ketthuc";
    if (raw === "chuyen_mon") return "chuyen_mon";
    if (raw === "chung_tu") return "chung_tu";
    return "molop_ketthuc";
  }

  function ensureCenterDocLibrary(state) {
    if (!state) return [];
    if (!Array.isArray(state.centerDocLibrary)) state.centerDocLibrary = [];
    return state.centerDocLibrary;
  }

  function addOrUpdateCenterLibDoc(state, entry) {
    const list = ensureCenterDocLibrary(state);
    const id = entry.id || ("CTLIB-" + Date.now() + "-" + Math.floor(Math.random() * 1000));
    const nowStr = new Date().toLocaleString("vi-VN");
    const rawGroup = entry.group || "mo_lop";
    const subKind = (rawGroup === "mo_lop" || rawGroup === "ket_thuc") ? rawGroup : (entry.subKind || (rawGroup === "molop_ketthuc" ? "mo_lop" : ""));
    const normGroup = normalizeGroup(rawGroup);

    const rec = {
      id,
      group: normGroup,
      subKind,
      maLop: String(entry.maLop || ""),
      tenNghe: String(entry.tenNghe || ""),
      docKey: String(entry.docKey || ""),
      title: String(entry.title || "Văn bản hồ sơ Trung tâm"),
      fileName: String(entry.fileName || ((entry.title || "ho-so") + ".doc")),
      htmlContent: entry.htmlContent || "",
      dataUrl: entry.dataUrl || "",
      mimeType: entry.mimeType || (entry.htmlContent ? "text/html" : "application/octet-stream"),
      savedAt: entry.savedAt || nowStr,
      savedBy: entry.savedBy || "Ban Giám đốc",
      forwardedTo: entry.forwardedTo || "Các bộ phận liên quan",
      note: entry.note || "",
      yearId: entry.yearId || (state.activeYearId || ""),
      landscape: !!entry.landscape
    };
    const existIdx = rec.docKey
      ? list.findIndex(x => normalizeGroup(x.group) === rec.group && x.maLop === rec.maLop && x.docKey === rec.docKey && x.yearId === rec.yearId)
      : -1;
    if (existIdx >= 0) {
      rec.id = list[existIdx].id;
      list[existIdx] = rec;
    } else {
      list.unshift(rec);
    }
    return rec;
  }

  function setCenterLibTab(g) {
    centerLibTab = normalizeGroup(g);
    centerLibSubFilter = "ALL";
  }
  function setCenterLibSubFilter(sf) { centerLibSubFilter = sf || "ALL"; }
  function setCenterLibSearch(q) { centerLibSearch = String(q || ""); }
  function setCenterLibClassFilter(c) { centerLibClassFilter = c || "ALL"; }

  function renderCenterDocLibraryView(state, activeYear) {
    const allItems = ensureCenterDocLibrary(state);
    const yId = activeYear ? activeYear.id : (state.activeYearId || "");
    const yearItems = allItems.filter(it => !yId || !it.yearId || it.yearId === yId);

    const counts = { molop_ketthuc: 0, chuyen_mon: 0, chung_tu: 0 };
    let cntMoLop = 0, cntKetThuc = 0;
    yearItems.forEach(it => {
      const g = normalizeGroup(it.group);
      counts[g] = (counts[g] || 0) + 1;
      if (g === "molop_ketthuc") {
        if (it.subKind === "ket_thuc" || it.group === "ket_thuc") cntKetThuc++;
        else cntMoLop++;
      }
    });

    const curTab = normalizeGroup(centerLibTab);
    const curGroup = CENTER_LIB_GROUPS.find(g => g.key === curTab) || CENTER_LIB_GROUPS[0];
    const classes = Array.from(new Set(yearItems.map(it => it.maLop).filter(Boolean))).sort();
    const q = String(centerLibSearch || "").trim().toLowerCase();

    const list = yearItems.filter(it => {
      const g = normalizeGroup(it.group);
      if (g !== curTab) return false;
      if (curTab === "molop_ketthuc" && centerLibSubFilter !== "ALL") {
        const sk = (it.subKind === "ket_thuc" || it.group === "ket_thuc") ? "ket_thuc" : "mo_lop";
        if (sk !== centerLibSubFilter) return false;
      }
      if (centerLibClassFilter !== "ALL" && it.maLop !== centerLibClassFilter) return false;
      if (q && !`${it.title} ${it.maLop} ${it.tenNghe} ${it.savedBy} ${it.forwardedTo} ${it.note}`.toLowerCase().includes(q)) return false;
      return true;
    });

    return `
      <div class="card v18-clib-shell" style="border-top:3px solid #1d4ed8;">
        <div class="card-header" style="padding-bottom:12px;">
          <div>
            <h3 class="card-title" style="font-size:17.5px;color:#0e2652;">🏛️ Thư viện Hồ sơ Trung tâm — Ban Giám đốc (${yearItems.length} văn bản)</h3>
            <div style="font-size:13.5px;color:#334155;margin-top:4px;line-height:1.5;">
              Tự động chia <b>2 luồng</b> mỗi khi Ban Giám đốc Lưu &amp; Kết chuyển hoặc duyệt hồ sơ: <b>Luồng 1</b> gửi các bộ phận thực hiện, <b>Luồng 2</b> lưu trữ tự động vào đúng <b>3 kho hồ sơ</b> bên dưới dạng danh sách (List) để <b>Xem • Tải về • Xóa</b>.
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <label class="btn btn-primary btn-sm" style="cursor:pointer;font-size:13.5px;padding:8px 14px;font-weight:700;">⬆️ Tải tệp lên kho này<input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.html,.png,.jpg" style="display:none;" onchange="GDNN_APP.v18UploadCenterLibFile('${curGroup.key}', event)"/></label>
          </div>
        </div>

        <!-- 3 THẺ NHỎ CHÍNH (CHỮ TO ĐẬM RÕ RÀNG) -->
        <div class="v18-clib-tabs3">
          ${CENTER_LIB_GROUPS.map(g => `
            <button type="button" class="v18-clib-tab ${curTab === g.key ? "is-active" : ""}" onclick="GDNN_APP.v18SetCenterLibTab('${g.key}')">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <span class="v18-clib-tab-title">${g.icon} ${g.num}. ${esc(g.label)}</span>
                <span class="badge ${curTab === g.key ? "badge-blue" : ""}" style="font-size:13px;padding:3px 9px;">${counts[g.key]}</span>
              </div>
              <div class="v18-clib-tab-desc">${esc(g.desc)}</div>
            </button>`).join("")}
        </div>

        <!-- BỐ CỤC 2 CỘT CHUẨN THƯ VIỆN (TRÁI: 3 THƯ MỤC KHO | PHẢI: DANH SÁCH LIST) -->
        <div class="v18-clib-layout">
          <aside class="v18-clib-sidebar">
            <div class="v18-clib-side-head">📁 3 Kho Hồ sơ Trung tâm</div>
            ${CENTER_LIB_GROUPS.map(g => `
              <button type="button" class="v18-clib-folder-btn ${curTab === g.key ? "is-active" : ""}" onclick="GDNN_APP.v18SetCenterLibTab('${g.key}')">
                <span style="display:flex;align-items:center;gap:8px;text-align:left;">
                  <span style="font-size:17px;">${g.icon}</span>
                  <span>${g.num}. ${esc(g.label)}</span>
                </span>
                <span class="v18-clib-folder-cnt">${counts[g.key]}</span>
              </button>`).join("")}
            <div style="margin-top:10px;padding:10px 11px;border-radius:10px;background:#f0f7ff;border:1px solid #cce0f5;font-size:12.8px;color:#1e3a5f;line-height:1.5;">
              💡 <b>Tự động đồng bộ:</b> Khi Ban GĐ bấm <b>Lưu &amp; Kết chuyển</b> hoặc duyệt hồ sơ Mở lớp / Kết thúc / Chuyên môn / Chứng từ, hệ thống tự động nạp vào đúng kho tương ứng.
            </div>
          </aside>

          <div class="v18-clib-main">
            <!-- THANH KÉO THẢ / TẢI LÊN + LỌC NHANH -->
            <div class="v18-clib-toolbar">
              <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                <span style="font-size:15px;font-weight:800;color:#0e2652;">${curGroup.icon} ${curGroup.num}. ${esc(curGroup.label)} (${list.length})</span>
                ${curTab === "molop_ketthuc" ? `
                  <div style="display:flex;gap:5px;margin-left:6px;">
                    <button type="button" class="btn btn-sm ${centerLibSubFilter === "ALL" ? "btn-primary" : "btn-outline"}" style="font-size:12.5px;padding:4px 10px;" onclick="GDNN_APP.v18SetCenterLibSubFilter('ALL')">Tất cả (${counts.molop_ketthuc})</button>
                    <button type="button" class="btn btn-sm ${centerLibSubFilter === "mo_lop" ? "btn-primary" : "btn-outline"}" style="font-size:12.5px;padding:4px 10px;" onclick="GDNN_APP.v18SetCenterLibSubFilter('mo_lop')">📂 Mở lớp (${cntMoLop})</button>
                    <button type="button" class="btn btn-sm ${centerLibSubFilter === "ket_thuc" ? "btn-primary" : "btn-outline"}" style="font-size:12.5px;padding:4px 10px;" onclick="GDNN_APP.v18SetCenterLibSubFilter('ket_thuc')">🎓 Kết thúc (${cntKetThuc})</button>
                  </div>` : ""}
              </div>
              <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
                <select class="select" style="width:auto;padding:6px 10px;font-size:13.2px;" onchange="GDNN_APP.v18SetCenterLibClass(this.value)">
                  <option value="ALL" ${centerLibClassFilter === "ALL" ? "selected" : ""}>Tất cả các lớp</option>
                  ${classes.map(c => `<option value="${esc(c)}" ${centerLibClassFilter === c ? "selected" : ""}>Lớp ${esc(c)}</option>`).join("")}
                </select>
                <input class="input" style="width:245px;padding:6px 10px;font-size:13.2px;" value="${esc(centerLibSearch)}" placeholder="🔍 Tìm tên văn bản, lớp, ghi chú..." oninput="GDNN_APP.v18SetCenterLibSearch(this.value)"/>
              </div>
            </div>

            <!-- BẢNG DANH SÁCH DẠNG LIST CHỮ TO RÕ (XEM • TẢI VỀ • XÓA) -->
            <div class="tbl-wrap">
              <table class="data-table v18-big-table">
                <thead>
                  <tr>
                    <th style="width:48px;text-align:center;">TT</th>
                    <th style="width:120px;">Mã lớp / Loại</th>
                    <th>Tên tài liệu &amp; Tệp đính kèm</th>
                    <th style="width:175px;">Đã kết chuyển tới</th>
                    <th style="width:150px;">Cập nhật</th>
                    <th style="width:225px;text-align:center;">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  ${list.length === 0
                    ? `<tr><td colspan="6" style="text-align:center;padding:30px 18px;color:#475569;font-size:14px;line-height:1.6;">
                         Kho <b>${esc(curGroup.label)}</b> hiện đang trống.<br/>
                         Bấm <b>⬆️ Tải tệp lên kho này</b> hoặc thực hiện <b>Lưu &amp; Kết chuyển / Duyệt hồ sơ</b> ở mục tương ứng để hệ thống tự động lưu bản sao vào danh sách này.
                       </td></tr>`
                    : list.map((it, idx) => {
                        const subTag = (curTab === "molop_ketthuc")
                          ? ((it.subKind === "ket_thuc" || it.group === "ket_thuc")
                            ? `<div style="margin-top:4px;"><span class="badge badge-ok" style="font-size:11.5px;">🎓 Kết thúc</span></div>`
                            : `<div style="margin-top:4px;"><span class="badge badge-blue" style="font-size:11.5px;">📂 Mở lớp</span></div>`)
                          : "";
                        return `
                        <tr>
                          <td style="text-align:center;font-weight:800;font-size:13.8px;">${idx + 1}</td>
                          <td>
                            ${it.maLop ? `<span class="badge badge-blue" style="font-size:12.5px;">${esc(it.maLop)}</span>` : `<span style="color:#64748b;font-size:13px;">Chung</span>`}
                            ${subTag}
                          </td>
                          <td>
                            <div style="font-weight:800;color:#0e2652;font-size:14px;line-height:1.4;">${esc(it.title)}</div>
                            ${it.tenNghe ? `<div style="font-size:12.8px;color:#334155;margin-top:2px;">Nghề: ${esc(it.tenNghe)}</div>` : ""}
                            ${it.note ? `<div style="font-size:12.3px;color:#0f766e;margin-top:2px;">📌 ${esc(it.note)}</div>` : ""}
                          </td>
                          <td style="font-size:13px;color:#334155;line-height:1.45;">${esc(it.forwardedTo || "Các bộ phận liên quan")}</td>
                          <td style="font-size:12.8px;color:#475569;line-height:1.45;">
                            <div><b>${esc(it.savedBy || "Ban Giám đốc")}</b></div>
                            <div>${esc(it.savedAt || "")}</div>
                          </td>
                          <td style="text-align:center;">
                            <div style="display:flex;gap:5px;justify-content:center;flex-wrap:wrap;">
                              <button type="button" class="btn btn-outline btn-sm" style="padding:5px 10px;font-size:12.8px;font-weight:700;" onclick="GDNN_APP.v18ViewCenterLibDoc('${esc(it.id)}')">👁️ Xem</button>
                              <button type="button" class="btn btn-primary btn-sm" style="padding:5px 10px;font-size:12.8px;font-weight:700;" onclick="GDNN_APP.v18DownloadCenterLibDoc('${esc(it.id)}')">⬇️ Tải về</button>
                              <button type="button" class="btn btn-danger btn-sm" style="padding:5px 10px;font-size:12.8px;font-weight:700;" onclick="GDNN_APP.v18DeleteCenterLibDoc('${esc(it.id)}')">🗑️ Xóa</button>
                            </div>
                          </td>
                        </tr>`;
                      }).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>`;
  }

  return {
    UTILITY_EMOJIS,
    DEFAULT_LEGAL_DOCS,
    getPortalSettingsTab,
    setPortalSettingsTab,
    renderPortalSettingsTabStrip,
    renderSettingsUtilitiesTab,
    renderSettingsLegalTab,
    CENTER_LIB_GROUPS,
    ensureSettingsArrays,
    getMergedLegalDocs,
    renderLegalModalBody,
    setLegalTab,
    setLegalSearch,
    renderLegalViewerBody,
    renderSettingsPortalAddons,
    renderPortalUtilitiesMenuItems,
    renderUtilitiesHubBody,
    renderUtilityPreviewBody,
    ensureCenterDocLibrary,
    addOrUpdateCenterLibDoc,
    setCenterLibTab,
    setCenterLibSubFilter,
    setCenterLibSearch,
    setCenterLibClassFilter,
    renderCenterDocLibraryView
  };
})();
