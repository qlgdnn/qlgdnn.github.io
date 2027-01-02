// Mô-đun Giao diện Menu Sổ Xuống Chuẩn Windows 11 (Phương án 10 + Cột trái 10C Accordion) — QL-GDNN Hoài Ân v1.0
// Thuần HTML/CSS/JS tĩnh, không can thiệp logic nghiệp vụ, giữ nguyên 100% quyền phân hệ & chuẩn GitHub Pages / .MSI.
window.GDNN_UI_MENU = (function () {
  const LS_SB_THEME = "ql_gdnn_ui_sb_theme_v3917";
  const LS_SB_COLLAPSED = "ql_gdnn_ui_sb_collapsed_v3917";
  const MODULE_LABELS = {
    thongbaocq: "Thông báo cơ quan",
    dashboard: "Tổng quan",
    tracuu: "Tra cứu",
    tuyensinh: "Tuyển sinh",
    bantuyensinh: "Ban Tuyển sinh",
    hoso: "Hồ sơ GV",
    thuvien: "Chuyên môn",
    hosotrungtam: "Hồ sơ Trung tâm",
    hoatdongcm: "Hoạt động chuyên môn",
    inbang: "Giáo vụ & In Bằng",
    chiphi: "Kế toán & Dự toán",
    vienchuc: "Hồ sơ Viên chức",
    thuvien_cn: "Thư viện cá nhân",
    admin_users: "Tài khoản",
    caidat: "Cài đặt"
  };


  // Hệ thống Icon SVG nét mảnh đơn sắc kiểu Facebook (v1.5 — Phương án 2F Kính Sương Aurora)
  const MONO_SVGS = {
    folder:   '<svg class="fb2f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    book:     '<svg class="fb2f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
    doc:      '<svg class="fb2f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',
    check:    '<svg class="fb2f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    users:    '<svg class="fb2f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg>',
    calendar: '<svg class="fb2f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    spark:    '<svg class="fb2f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/></svg>',
    shield:   '<svg class="fb2f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    printer:  '<svg class="fb2f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    chart:    '<svg class="fb2f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    clock:    '<svg class="fb2f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>',
    gear:     '<svg class="fb2f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    wallet:   '<svg class="fb2f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="14" rx="2"/><path d="M16 13h2"/><path d="M2 10h20"/></svg>',
    award:    '<svg class="fb2f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
    pen:      '<svg class="fb2f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    grid:     '<svg class="fb2f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>'
  };

  function pickMonoIcon(specKey, title) {
    const k = String(specKey || "").toLowerCase();
    const t = normVi(title || "");
    if (k.includes("thuvien") || t.includes("thu vien") || t.includes("thu muc")) return MONO_SVGS.folder;
    if (k.includes("all") || t.includes("kho luu tru")) return MONO_SVGS.grid;
    if (k.includes("chuyenmon") || k.includes("giaotrinh") || k.includes("sosach") || k.includes("soccc") || k.includes("dm21")) return MONO_SVGS.book;
    if (k.includes("ppct") || k.includes("chamcong")) return MONO_SVGS.calendar;
    if (k.includes("giaoan") || k.includes("dekt")) return MONO_SVGS.spark;
    if (k.includes("nhatky") || k.includes("security") || t.includes("ky so") || t.includes("2fa")) return MONO_SVGS.shield;
    if (k.includes("print") || t.includes("in chung chi")) return MONO_SVGS.printer;
    if (k.includes("chungtu") || k.includes("dangky") || k.includes("mauhoso") || k.includes("hoigiang")) return MONO_SVGS.doc;
    if (k.includes("quotas") || k.includes("tracking") || k.includes("bangdiem") || k.includes("table12")) return MONO_SVGS.chart;
    if (k.includes("ketoan") || k.includes("dutoan") || k.includes("khoitao_dt") || t.includes("luong")) return MONO_SVGS.wallet;
    if (k.includes("history") || t.includes("lich su") || t.includes("viec lam")) return MONO_SVGS.clock;
    if (k.includes("chuky") || k.includes("vpp") || t.includes("chu ky")) return MONO_SVGS.pen;
    if (k.includes("hocvien") || k.includes("dauvao") || k.includes("donvi") || k.includes("users") || t.includes("ca nhan")) return MONO_SVGS.users;
    if (k.includes("settings") || k.includes("hethong") || k.includes("giaodien")) return MONO_SVGS.gear;
    if (t.includes("danh gia") || t.includes("xep loai")) return MONO_SVGS.award;
    return MONO_SVGS.check;
  }

  // Các thẻ có >= 2 thẻ con / chế độ thực tế: xổ trực tiếp kiểu Facebook (1 chạm nhảy thẳng ngay cả từ thẻ khác!)
  const REAL_CHILD_SPECS = {
    "hosotrungtam:all": {
      header: "KHO LƯU TRỮ TRUNG TÂM (5 MỤC CON)",
      items: [
        { label: "0. Pháp lý, CTĐT & Hợp đồng (B0, B3, B4)", badge: "B0–B4", cls: "teal", jump: ["hosotrungtam", "all", "tham_dinh_hd"] },
        { label: "1. Khởi tạo Thông số & Tạo Hồ sơ (a → e)", badge: "Bước 1", cls: "blue", jump: ["hosotrungtam", "all", "kho"] },
        { label: "2. Duyệt & Lưu trữ Hồ sơ Mở lớp (7 mẫu)", badge: "7 mẫu", cls: "blue", jump: ["hosotrungtam", "all", "molop"] },
        { label: "3. Duyệt & Lưu trữ Hồ sơ Kết thúc (5 mẫu)", badge: "5 mẫu", cls: "ok", jump: ["hosotrungtam", "all", "ketthuc"] },
        { label: "4. Kiểm tra đột xuất lớp (Bước 7)", badge: "B7", cls: "warn", jump: ["hosotrungtam", "all", "kiemtra_dx"] }
      ]
    },
    "hosotrungtam:chuyenmon": {
      header: "HỒ SƠ CHUYÊN MÔN (4 MỤC CON)",
      items: [
        { label: "1. Đề kiểm tra (Theo Lớp & Ngành)", badge: "2 cấp", cls: "blue", jump: ["hosotrungtam", "chuyenmon", "tv:dekt"] },
        { label: "2. Giáo án & Sổ sách (Kiểm duyệt 2 cấp)", badge: "Duyệt", cls: "blue", jump: ["hosotrungtam", "chuyenmon", "tv:giaoan"] },
        { label: "3. Tiến độ & Hạn nộp (Báo đỏ trễ hạn)", badge: "Báo đỏ", cls: "warn", jump: ["hosotrungtam", "chuyenmon", "tv:tiendo"] },
        { label: "4. Lịch sử Hồ sơ Chuyên môn", badge: "Nhật ký", cls: "", jump: ["hosotrungtam", "chuyenmon", "tv:lichsu"] }
      ]
    },
    "bantuyensinh:quotas": {
      header: "KHẢO SÁT & CHỈ TIÊU 9 XÃ (B1–B2)",
      items: [
        { label: "Chỉ tiêu 9 Xã (Nông nghiệp & Phi NN)", badge: "9 Xã", cls: "blue", jump: ["bantuyensinh", "quotas", "bts_quota"] },
        { label: "Khảo sát 9 Xã & Danh mục tỉnh (Cổng 1)", badge: "B1–B2", cls: "teal", jump: ["bantuyensinh", "quotas", "bts_survey"] }
      ]
    },
    "inbang:history": {
      header: "LỊCH SỬ IN & THEO DÕI VIỆC LÀM (B10)",
      items: [
        { label: "Lịch sử Đợt in & Thư viện DS_Inbang", badge: "Lịch sử", cls: "blue", jump: ["inbang", "history", "ib_history"] },
        { label: "Theo dõi Việc làm 3–6T & Phản hồi (B10)", badge: "KPI ≥85%", cls: "ok", jump: ["inbang", "history", "ib_vieclam"] }
      ]
    },
    "chiphi:ketoan": {
      header: "HỒ SƠ KẾ TOÁN & KIỂM TOÁN 3 LỚP (B9)",
      items: [
        { label: "Giải ngân 9 Xã & 9 Chứng từ lớp", badge: "9 Xã", cls: "blue", jump: ["chiphi", "ketoan", "acc_giaingan"] },
        { label: "Kiểm toán 3 lớp NĐ 338 & Nghiệm thu – Thanh lý", badge: "Bước 9", cls: "ok", jump: ["chiphi", "ketoan", "acc_audit"] }
      ]
    },
    "hoso:thuvien_cn": {
      header: "THƯ VIỆN CÁ NHÂN (2 CHẾ ĐỘ XEM)",
      items: [
        { label: "Dạng Lưới (Kéo thả tệp trực quan)", badge: "Lưới", cls: "blue", jump: ["hoso", "thuvien_cn", "pv:grid"] },
        { label: "Dạng Bảng danh sách gọn", badge: "Bảng", cls: "teal", jump: ["hoso", "thuvien_cn", "pv:list"] }
      ]
    },
    "hosotrungtam:thuvien_bgd": {
      header: "THƯ VIỆN HỒ SƠ TRUNG TÂM (3 KHO)",
      items: [
        { label: "1. Kho HS Mở lớp & Hồ sơ Kết thúc", badge: "Mở/KT", cls: "blue", jump: ["hosotrungtam", "thuvien_bgd", "clib:molop_ketthuc"] },
        { label: "2. Hồ sơ Chuyên môn", badge: "Chuyên môn", cls: "teal", jump: ["hosotrungtam", "thuvien_bgd", "clib:chuyen_mon"] },
        { label: "3. Kho Hồ sơ Chứng từ", badge: "Chứng từ", cls: "ok", jump: ["hosotrungtam", "thuvien_bgd", "clib:chung_tu"] }
      ]
    },
    "caidat:giaodien": {
      header: "GIAO DIỆN CỔNG ĐĂNG NHẬP (4 THẺ RIÊNG)",
      items: [
        { label: "1. Banner Đăng nhập (GIF / PNG / JPG)", badge: "Thẻ 1", cls: "blue", jump: ["caidat", "giaodien", "gd:banner"] },
        { label: "2. Ảnh Trình chiếu (Slides 4s)", badge: "Thẻ 2", cls: "teal", jump: ["caidat", "giaodien", "gd:slides"] },
        { label: "3. Quản lý Kho Tiện ích (Menu chính)", badge: "Thẻ 3", cls: "ok", jump: ["caidat", "giaodien", "gd:tienich"] },
        { label: "4. Quản lý Kho Pháp lý GDNN", badge: "Thẻ 4", cls: "warn", jump: ["caidat", "giaodien", "gd:phaply"] }
      ]
    },
    "inbang:thuvien_cn": {
      header: "THƯ VIỆN CÁ NHÂN (2 CHẾ ĐỘ XEM)",
      items: [
        { label: "Dạng Lưới (Kéo thả tệp trực quan)", badge: "Lưới", cls: "blue", jump: ["inbang", "thuvien_cn", "pv:grid"] },
        { label: "Dạng Bảng danh sách gọn", badge: "Bảng", cls: "teal", jump: ["inbang", "thuvien_cn", "pv:list"] }
      ]
    },
    "chiphi:thuvien_cn": {
      header: "THƯ VIỆN CÁ NHÂN (2 CHẾ ĐỘ XEM)",
      items: [
        { label: "Dạng Lưới (Kéo thả tệp trực quan)", badge: "Lưới", cls: "blue", jump: ["chiphi", "thuvien_cn", "pv:grid"] },
        { label: "Dạng Bảng danh sách gọn", badge: "Bảng", cls: "teal", jump: ["chiphi", "thuvien_cn", "pv:list"] }
      ]
    }
  };

  const SUBMENU_SPECS = {
    "caidat:donvi": {
      header: "ĐƠN VỊ & BAN LÃNH ĐẠO",
      items: [
        { label: "Thông tin Trung tâm & Cơ quan chủ quản", badge: "NĐ 30", cls: "blue", find: "Thông tin đơn vị" },
        { label: "Ban Giám đốc & Đầu mối hỗ trợ kỹ thuật", badge: "Zalo", cls: "ok", find: "Ban Lãnh đạo" },
        { sep: true },
        { label: "Danh sách Chức vụ & Nhân sự ký duyệt", badge: "Tùy chỉnh", cls: "", find: "Chức vụ" }
      ]
    },
    "caidat:chuky": {
      header: "KHO CHỮ KÝ ĐIỆN TỬ",
      items: [
        { label: "Tải ảnh chữ ký & Tự động tách nền PNG", badge: "PNG", cls: "blue", find: "Kho Chữ ký" },
        { label: "Ký tay trực tiếp trên màn hình cảm ứng", badge: "Ký tay", cls: "teal", find: "Ký tay" }
      ]
    },
    "caidat:mauhoso": {
      header: "KHO 5 NHÓM MẪU HỒ SƠ CHUẨN",
      items: [
        { label: "Mẫu Hồ sơ Mở lớp (7 biểu mẫu NĐ 30)", badge: "Mở lớp", cls: "blue", find: "Mở lớp" },
        { label: "Mẫu Hồ sơ Kết thúc lớp (5 biểu mẫu)", badge: "Kết thúc", cls: "ok", find: "Kết thúc" },
        { sep: true },
        { label: "Mẫu Chuyên môn, Chứng từ & Phiếu đánh giá", badge: "5 loại", cls: "", find: "Mẫu" }
      ]
    },
    "caidat:giaodien": {
      header: "GIAO DIỆN CỔNG ĐĂNG NHẬP",
      items: [
        { label: "Banner thương hiệu Trung tâm GDNN-GDTX", badge: "Banner", cls: "blue", find: "Banner" },
        { label: "Bộ ảnh trình chiếu tự lướt 4 giây (Slides)", badge: "Slides", cls: "teal", find: "ảnh" }
      ]
    },
    "caidat:hethong": {
      header: "KẾT NỐI AI, SAO LƯU & NHẬT KÝ",
      items: [
        { label: "Kho 3 API Key AI tự động xoay vòng", badge: "Gemini/Groq", cls: "ok", find: "Kho 3 API Key" },
        { label: "Đồng bộ 2 chiều Supabase (hỗ trợ khóa 2027)", badge: "Cloud", cls: "blue", find: "Supabase" },
        { label: "Copy Link Zalo / Nhập mã Cloud (.MSI)", badge: "15 máy", cls: "", find: "Copy Link" },
        { sep: true },
        { label: "Sao lưu toàn bộ dữ liệu (.json)", badge: "JSON", cls: "plain", find: "Sao lưu toàn bộ" },
        { label: "Khôi phục dữ liệu & Làm sạch nháp", badge: "An toàn", cls: "plain", find: "Khôi phục dữ liệu" },
        { sep: true },
        { label: "Nhật ký Ký số & Kiểm duyệt (SHA-256)", badge: "SHA-256", cls: "teal", find: "Nhật ký hành động" }
      ]
    },
    "tuyensinh:hocvien": {
      header: "1. KHỞI TẠO HỌC VIÊN & CHECKLIST 6/6",
      items: [
        { label: "Khởi tạo lớp mới, Nạp file thô & Mẫu 30 cột", badge: "Khởi tạo", cls: "blue", find: "Khởi tạo" },
        { label: "Danh sách học viên & Kiểm tra Checklist 6/6", badge: "6/6", cls: "ok", find: "Checklist" }
      ]
    },
    "tuyensinh:dauvao": {
      header: "2. NẠP DANH SÁCH ĐẦU VÀO (DUYỆT & GỬI BAN TS)",
      items: [
        { label: "Rà soát thẻ lớp & Tiến độ Chỉ tiêu 9 Xã", badge: "9 Xã", cls: "blue", find: "Đầu vào" },
        { label: "GV Duyệt & Gửi danh sách lên Ban Tuyển sinh", badge: "Gửi BTS", cls: "ok", find: "Ban Tuyển sinh" }
      ]
    },
    "tuyensinh:dangky": {
      header: "BỘ HỒ SƠ ĐĂNG KÝ (0 → 4)",
      items: [
        { label: "Đơn đăng ký học nghề & Sơ yếu lý lịch", badge: "0 → 4", cls: "blue", find: "Đăng ký" },
        { label: "Cam kết học nghề & Xuất bộ in A4 đóng quyển", badge: "In A4", cls: "teal", find: "In" }
      ]
    },
    "bantuyensinh:quotas": {
      header: "CHỈ TIÊU TUYỂN SINH 9 XÃ",
      items: [
        { label: "Bảng phân bổ chỉ tiêu NN & Phi NN (9 Xã)", badge: "CS1 & CS2", cls: "blue", find: "Chỉ tiêu" },
        { label: "Đối soát kế hoạch Trung tâm ↔ UBND Xã", badge: "UBND Xã", cls: "ok", find: "UBND" }
      ]
    },
    "bantuyensinh:folder": {
      header: "THƯ MỤC LỚP BAN TUYỂN SINH",
      items: [
        { label: "Tiếp nhận, đối soát & duyệt hồ sơ lớp mới", badge: "Duyệt ký", cls: "blue", find: "Thư mục" },
        { label: "Ban hành Danh sách Trúng tuyển chính thức", badge: "DS TT", cls: "ok", find: "Trúng tuyển" }
      ]
    },
    "bantuyensinh:khaosat_nd338": {
      header: "KHẢO SÁT 9 XÃ, DANH MỤC TỈNH & SOI TRÙNG CCCD (B1, B2, B5)",
      items: [
        { label: "Phiếu khảo sát nhu cầu 9 Xã & Doanh nghiệp (B1)", badge: "B1", cls: "blue", find: "Khảo sát" },
        { label: "Soi trùng CCCD đa năm NĐ 338 & Nhánh Thiếu sĩ số (B5)", badge: "Cổng 2", cls: "warn", find: "Soi trùng" }
      ]
    },
    "bantuyensinh:tracking": {
      header: "THEO DÕI & BÁO CÁO TUYỂN SINH",
      items: [
        { label: "Thống kê tiến độ theo xã & người tuyển sinh", badge: "Thống kê", cls: "blue", find: "Thống kê" },
        { label: "Xuất bảng tổng hợp & In báo cáo A4", badge: "In A4", cls: "teal", find: "Báo cáo" }
      ]
    },
    "hoso:giaotrinh": {
      header: "KHO GIÁO TRÌNH GỐC",
      items: [
        { label: "6 tệp PDF Giáo trình gốc (MD01 → MD05 + Full)", badge: "187 trang", cls: "ok", find: "Giáo trình" },
        { label: "Xem toàn màn hình & Tải tài liệu giảng dạy", badge: "PDF", cls: "blue", find: "PDF" }
      ]
    },
    "hoso:ppct": {
      header: "2. TẠO PPCT / KẾ HOẠCH GIẢNG DẠY (TT 05/2026)",
      items: [
        { label: "Lập PPCT tự động (Form 1 ca 12 cột & 2 ca 15 cột)", badge: "TT 05", cls: "blue", find: "Tạo PPCT" },
        { label: "Kho PPCT & Nạp đồng bộ sang TKB, Giáo án", badge: "Kho PPCT", cls: "ok", find: "Kho PPCT" }
      ]
    },
    "hoso:giaoan": {
      header: "3. TẠO GIÁO ÁN AI & KÝ SỐ",
      items: [
        { label: "Soạn Giáo án kiểu NotebookLM (Offline + Gemini AI)", badge: "AI", cls: "ok", find: "Tạo Giáo án" },
        { label: "Kho Giáo án, Ký số miễn phí & Nộp duyệt CM", badge: "Ký số", cls: "blue", find: "Kho Giáo án" }
      ]
    },
    "hoso:sosach": {
      header: "SỔ SÁCH GIÁO VIÊN (6 FILE + 3 SỔ)",
      items: [
        { label: "Phân phối chương trình (PPCT) & Lịch 60 ngày", badge: "PPCT", cls: "blue", find: "PPCT" },
        { label: "Bộ 6 file Kết thúc lớp & 3 Sổ theo dõi", badge: "6 file", cls: "ok", find: "Sổ" }
      ]
    },
    "hoso:dekt": {
      header: "NGÂN HÀNG ĐỀ KIỂM TRA (CÂN BẰNG 25%)",
      items: [
        { label: "Soạn đề cương & Trộn mã đề cân bằng 25% A/B/C/D", badge: "25%", cls: "blue", find: "Đề" },
        { label: "Tạo mã QR đáp án & Xuất Word / Excel chấm thi", badge: "QR", cls: "teal", find: "QR" }
      ]
    },
    "hoso:bangdiem": {
      header: "BẢNG ĐIỂM 5 MÔ-ĐUN",
      items: [
        { label: "Nhập điểm kiểm tra từng Mô-đun (MĐ01 → MĐ05)", badge: "5 MĐ", cls: "blue", find: "Điểm" },
        { label: "Tổng hợp ĐTB, Xếp loại & Xuất Excel kết thúc", badge: "Excel", cls: "ok", find: "Tổng hợp" }
      ]
    },
    "hoso:hoigiang": {
      header: "PHIẾU ĐÁNH GIÁ & GIẤY ĐI ĐƯỜNG",
      items: [
        { label: "Mẫu phiếu đánh giá giờ giảng / Hội giảng", badge: "Đánh giá", cls: "blue", find: "Phiếu" },
        { label: "Giấy đi đường công tác cơ sở (Hoài Ân ↔ An Lão)", badge: "A4", cls: "teal", find: "Giấy đi đường" }
      ]
    },
    "hoso:chamcong": {
      header: "CHẤM CÔNG 60 NGÀY THỰC HỌC",
      items: [
        { label: "Bảng điểm danh & Chấm công 60 ngày", badge: "60 ngày", cls: "blue", find: "Chấm công" },
        { label: "Tổng hợp ngày công hỗ trợ học viên", badge: "Hỗ trợ", cls: "ok", find: "Ngày công" }
      ]
    },
    "hoso:vpp": {
      header: "KÝ NHẬN VĂN PHÒNG PHẨM",
      items: [
        { label: "Danh sách cấp phát & Ký nhận VPP học viên", badge: "VPP", cls: "blue", find: "VPP" }
      ]
    },
    "hoso:thuvien_cn": {
      header: "THƯ VIỆN CÁ NHÂN GIÁO VIÊN",
      items: [
        { label: "Kho tài liệu riêng theo tài khoản đăng nhập", badge: "Riêng tư", cls: "teal", find: "Thư viện" }
      ]
    },
    "hosotrungtam:all": {
      header: "KHO LƯU TRỮ TRUNG TÂM (TT 79/2026)",
      items: [
        { label: "Khởi tạo & Kho Lưu trữ Hồ sơ theo lớp", badge: "Mở/KT lớp", cls: "blue", find: "Kho Lưu trữ" },
        { label: "Bộ 7 mẫu Mở lớp & 5 mẫu Kết thúc lớp", badge: "NĐ 30", cls: "ok", find: "Mẫu Hồ sơ" }
      ]
    },
    "hosotrungtam:chuyenmon": {
      header: "HỒ SƠ CHUYÊN MÔN (TỔ TRƯỞNG → BGD)",
      items: [
        { label: "Duyệt Đề kiểm tra & Giáo án sổ sách 2 cấp", badge: "2 cấp", cls: "blue", find: "Đề kiểm tra" },
        { label: "Theo dõi Tiến độ báo đỏ & Lịch sử duyệt", badge: "Tiến độ", cls: "warn", find: "Tiến độ" }
      ]
    },
    "hosotrungtam:chungtu": {
      header: "DUYỆT HỒ SƠ CHỨNG TỪ LỚP",
      items: [
        { label: "Kiểm tra, duyệt mở khóa In hoặc phản hồi sai sót", badge: "Chứng từ", cls: "blue", find: "Chứng từ" }
      ]
    },
    "hosotrungtam:thuvien_bgd": {
      header: "THƯ VIỆN CÁ NHÂN THEO TÀI KHOẢN",
      items: [
        { label: "Kho lưu trữ riêng từng tài khoản đăng nhập", badge: "Riêng tư", cls: "teal", find: "Thư viện" }
      ]
    },
    "hosotrungtam:kiemtra_dx": {
      header: "KIỂM TRA ĐỘT XUẤT LỚP HỌC (BƯỚC 7)",
      items: [
        { label: "Biên bản kiểm tra đột xuất sĩ số thực (BGĐ / Xã)", badge: "B7", cls: "warn", find: "Kiểm tra đột xuất" }
      ]
    },
    "hosotrungtam:nhatky_kyso": {
      header: "NHẬT KÝ KÝ SỐ & KIỂM DUYỆT (SHA-256)",
      items: [
        { label: "Tra cứu toàn bộ vết ký số & kiểm duyệt hồ sơ", badge: "SHA-256", cls: "blue", find: "Nhật ký" },
        { label: "Xuất Nhật ký ký số ra bảng tính Excel (.xlsx)", badge: "Excel", cls: "ok", find: "Xuất Nhật ký" }
      ]
    },
    "inbang:vpp": {
      header: "KÝ NHẬN VĂN PHÒNG PHẨM",
      items: [
        { label: "Lập danh sách & In phiếu ký nhận VPP", badge: "VPP", cls: "blue", find: "VPP" }
      ]
    },
    "inbang:chungtu": {
      header: "HỒ SƠ CHỨNG TỪ LỚP",
      items: [
        { label: "Hoàn thiện hồ sơ chứng từ trình Ban GĐ duyệt", badge: "Chứng từ", cls: "blue", find: "Chứng từ" }
      ]
    },
    "inbang:print": {
      header: "IN CHỨNG CHỈ SƠ CẤP (TT 34/2018)",
      items: [
        { label: "Xem trước phôi chứng chỉ & Xuất Word .docx", badge: "TT 34", cls: "ok", find: "Chứng chỉ" },
        { label: "Canh tọa độ máy in EPSON L310 / Canon 2900", badge: "In phôi", cls: "blue", find: "Máy in" }
      ]
    },
    "inbang:table12": {
      header: "BẢNG 12 CỘT & KIỂM TOÁN CHÉO QA",
      items: [
        { label: "Bảng tổng hợp 12 cột cấp chứng chỉ", badge: "12 cột", cls: "blue", find: "12 cột" }
      ]
    },
    "inbang:soccc": {
      header: "SỔ CẤP CHỨNG CHỈ (SOCCC)",
      items: [
        { label: "Sổ gốc cấp phát chứng chỉ đào tạo sơ cấp", badge: "SOCCC", cls: "teal", find: "Sổ cấp" }
      ]
    },
    "inbang:history": {
      header: "LỊCH SỬ IN & CẤP PHÁT",
      items: [
        { label: "Tra cứu nhật ký đợt in chứng chỉ đã thực hiện", badge: "Lịch sử", cls: "", find: "Lịch sử" }
      ]
    },
    "inbang:settings": {
      header: "FORM, TT77 & CẤU HÌNH MÁY IN",
      items: [
        { label: "Danh mục mã nghề TT77 & Căn lề máy in riêng", badge: "TT77", cls: "blue", find: "Máy in" }
      ]
    },
    "inbang:vieclam": {
      header: "THEO DÕI VIỆC LÀM 3–6 THÁNG & PHẢN HỒI B10 → B1",
      items: [
        { label: "Sổ theo dõi việc làm & KPI ≥85% (Đề án 3123)", badge: "≥85%", cls: "ok", find: "Việc làm" },
        { label: "Gửi phản hồi vòng lặp về Bước 1 kỳ sau", badge: "10 → 1", cls: "blue", find: "Phản hồi" }
      ]
    },
    "inbang:thuvien_cn": {
      header: "THƯ VIỆN CÁ NHÂN GIÁO VỤ",
      items: [
        { label: "Kho lưu file chứng chỉ & tài liệu cá nhân", badge: "Riêng tư", cls: "teal", find: "Thư viện" }
      ]
    },
    "chiphi:khoitao_dt": {
      header: "KHỞI TẠO DỰ TOÁN LỚP NGHỀ",
      items: [
        { label: "Tự động lập dự toán theo nghề & sĩ số lớp", badge: "Tự động", cls: "ok", find: "Khởi tạo" }
      ]
    },
    "chiphi:ketoan": {
      header: "HỒ SƠ KẾ TOÁN GIẢI NGÂN 9 XÃ",
      items: [
        { label: "Quản lý chứng từ & hồ sơ giải ngân theo lớp", badge: "Kế toán", cls: "blue", find: "Kế toán" }
      ]
    },
    "chiphi:dutoan": {
      header: "DỰ TOÁN 3 PHẦN & QUYẾT TOÁN",
      items: [
        { label: "Dự toán 3 phần & Quyết toán tiền ăn (NQ 39)", badge: "NQ 39", cls: "blue", find: "Dự toán" }
      ]
    },
    "chiphi:dm21": {
      header: "ĐỊNH MỨC KT-KT 21 NGHỀ (QĐ 3966)",
      items: [
        { label: "Tra cứu 16 tệp PDF Định mức KT-KT gốc tỉnh", badge: "16 PDF", cls: "teal", find: "Định mức" }
      ]
    },
    "chiphi:nghiemthu": {
      header: "KIỂM TOÁN 3 LỚP NĐ 338 & NGHIỆM THU – THANH LÝ (BƯỚC 9)",
      items: [
        { label: "Đối chiếu Điểm danh ↔ Kiểm tra đột xuất ↔ Tiền ăn", badge: "3 lớp", cls: "blue", find: "Kiểm toán chéo" },
        { label: "Biên bản Nghiệm thu & Thanh lý HĐ / Giao NV", badge: "B9", cls: "ok", find: "Nghiệm thu" }
      ]
    },
    "chiphi:thuvien_cn": {
      header: "THƯ VIỆN CÁ NHÂN KẾ TOÁN",
      items: [
        { label: "Lưu trữ biểu mẫu tài chính cá nhân", badge: "Riêng tư", cls: "", find: "Thư viện" }
      ]
    },
    "admin_users:users": {
      header: "TÀI KHOẢN & PHÂN QUYỀN (15+ MÁY)",
      items: [
        { label: "Tạo / Sửa / Khóa tài khoản Giáo viên & BGD", badge: "Phân quyền", cls: "blue", find: "Tài khoản" }
      ]
    },
    "admin_users:security2fa": {
      header: "BẢO MẬT 2 LỚP (2FA ADMIN)",
      items: [
        { label: "Cấu hình mã xác thực TOTP & Mã khôi phục", badge: "2FA", cls: "teal", find: "2FA" }
      ]
    },
    "admin_users:msi": {
      header: "MÃ BẢN QUYỀN WINDOWS (.MSI)",
      items: [
        { label: "Cấp & Kiểm tra mã kích hoạt máy cài .MSI", badge: ".MSI", cls: "blue", find: "MSI" }
      ]
    },
    "admin_users:cloud": {
      header: "CLOUD SUPABASE & NHẬT KÝ ĐĂNG NHẬP",
      items: [
        { label: "Cấu hình Supabase (sb_publishable / Anon)", badge: "2027", cls: "ok", find: "Supabase" },
        { label: "Nhật ký Đăng nhập & Xuất Excel kiểm tra", badge: "Excel", cls: "blue", find: "Nhật ký" }
      ]
    }
  };

  const QUICK_JUMP_INDEX = [
    { mod: "caidat", sub: "hethong", title: "Kho 3 API Key AI & Supabase Cloud", group: "Cài đặt", kw: "ai api key gemini groq supabase cloud sync sb_publishable sao luu json sha256" },
    { mod: "caidat", sub: "donvi", title: "Đơn vị, Ban Lãnh đạo & Chức vụ", group: "Cài đặt", kw: "don vi ban lanh dao giam doc ho tro chuc vu" },
    { mod: "caidat", sub: "chuky", title: "Kho Chữ ký điện tử (PNG tách nền)", group: "Cài đặt", kw: "chu ky dien tu png tach nen ky tay" },
    { mod: "caidat", sub: "mauhoso", title: "Mẫu hồ sơ (5 loại chuẩn NĐ 30)", group: "Cài đặt", kw: "mau ho so mo lop ket thuc chuyen mon chung tu" },
    { mod: "caidat", sub: "giaodien", title: "Giao diện Cổng Đăng nhập & Banner", group: "Cài đặt", kw: "giao dien cong dang nhap banner slide" },
    { mod: "tuyensinh", sub: "hocvien", title: "1. Khởi tạo học viên & Checklist 6/6", group: "Tuyển sinh", kw: "khoi tao hoc vien danh sach hoc vien nap file tho mau 30 cot checklist 6/6" },
    { mod: "tuyensinh", sub: "dauvao", title: "2. Nạp danh sách đầu vào (9 Xã)", group: "Tuyển sinh", kw: "nap danh sach dau vao tuyen sinh 9 xa gv duyet gui ban ts" },
    { mod: "tuyensinh", sub: "dangky", title: "3. Bộ Hồ sơ Đăng ký (0 → 4)", group: "Tuyển sinh", kw: "bo ho so dang ky syll cam ket" },
    { mod: "bantuyensinh", sub: "quotas", title: "1. Khảo sát & Chỉ tiêu 9 Xã (NN & Phi NN)", group: "Ban Tuyển sinh", kw: "khao sat nhu cau chi tieu 9 xa nong nghiep phi nong nghiep danh muc tinh" },
    { mod: "bantuyensinh", sub: "tracking", title: "2. Bảng Theo dõi & Báo cáo Tuyển sinh", group: "Ban Tuyển sinh", kw: "theo doi bao cao tuyen sinh thong ke duyet danh sach" },
    { mod: "bantuyensinh", sub: "folder", title: "3. Thư mục Lớp Ban TS (Soi CCCD & Duyệt)", group: "Ban Tuyển sinh", kw: "thu muc lop ban tuyen sinh soi trung cccd nd338 thieu si so duyet ky" },
    { mod: "hoatdongcm", sub: "", title: "Hoạt động Chuyên môn (Nhóm trao đổi • Bỏ phiếu • Lịch VN)", group: "Chuyên môn", kw: "hoat dong chuyen mon nhom facebook chat bo phieu lich van nien" },
    { mod: "hoso", sub: "giaotrinh", title: "1. Kho Giáo trình (6 PDF gốc)", group: "Hồ sơ GV", kw: "kho giao trinh pdf md01 md02 md03 md04 md05" },
    { mod: "hoso", sub: "ppct", title: "2. Tạo PPCT / Kế hoạch giảng dạy (TT 05)", group: "Hồ sơ GV", kw: "tao ppct ke hoach giang day 12 cot 15 cot 60 ngay khdt" },
    { mod: "hoso", sub: "giaoan", title: "3. Tạo Giáo án AI & Ký số", group: "Hồ sơ GV", kw: "tao giao an ai ky so notebooklm" },
    { mod: "hoso", sub: "sosach", title: "4. Sổ sách GV (6 file + 3 Sổ)", group: "Hồ sơ GV", kw: "so sach gv 6 file ket thuc lop 3 so" },
    { mod: "hoso", sub: "dekt", title: "5. Ngân hàng Đề KT (Cân bằng 25%)", group: "Hồ sơ GV", kw: "ngan hang de kiem tra trac nghiem 25% qr" },
    { mod: "hoso", sub: "bangdiem", title: "6. Bảng Điểm 5 Mô-đun", group: "Hồ sơ GV", kw: "bang diem 5 mo dun dtb xep loai" },
    { mod: "hoso", sub: "hoigiang", title: "7. Phiếu đánh giá & Giấy đi đường", group: "Hồ sơ GV", kw: "phieu danh gia hoi giang giay di duong" },
    { mod: "hoso", sub: "chamcong", title: "8. Chấm công 60 ngày", group: "Hồ sơ GV", kw: "cham cong 60 ngay diem danh ngay cong" },
    { mod: "hoso", sub: "vpp", title: "9. Ký nhận VPP", group: "Hồ sơ GV", kw: "ky nhan vpp van phong pham" },
    { mod: "hosotrungtam", sub: "all", title: "Kho Lưu trữ Trung tâm (Mở & Kết thúc)", group: "Hồ sơ TT", kw: "kho luu tru trung tam mo lop ket thuc tt79" },
    { mod: "hosotrungtam", sub: "chuyenmon", title: "Hồ sơ Chuyên môn (Duyệt Đề & GA)", group: "Hồ sơ TT", kw: "ho so chuyen mon duyet de giao an bao do" },
    { mod: "hosotrungtam", sub: "chungtu", title: "Duyệt Hồ sơ Chứng từ lớp", group: "Hồ sơ TT", kw: "duyet ho so chung tu mo khoa in" },
    { mod: "hosotrungtam", sub: "thuvien_bgd", title: "Thư viện cá nhân (Theo tài khoản)", group: "Hồ sơ TT", kw: "thu vien ca nhan ban giam doc pho giam doc" },
    { mod: "hosotrungtam", sub: "nhatky_kyso", title: "Nhật ký Ký số & Kiểm duyệt (SHA-256)", group: "Hồ sơ TT", kw: "nhat ky ky so kiem duyet sha256 ban giam doc" },
    { mod: "hosotrungtam", sub: "all", title: "Pháp lý Bước 0, Thẩm định CTĐT & Kiểm tra đột xuất", group: "Hồ sơ TT", kw: "phap ly quy che tt79 tham dinh ctdt hop dong kiem tra dot xuat buoc 0 3 4 7" },
    { mod: "inbang", sub: "print", title: "In Chứng chỉ Sơ cấp (TT 34/2018)", group: "Giáo vụ & In Bằng", kw: "in chung chi in bang phoi tt34 epson canon" },
    { mod: "inbang", sub: "table12", title: "Bảng 12 cột & Kiểm toán QA", group: "Giáo vụ & In Bằng", kw: "bang 12 cot qa" },
    { mod: "inbang", sub: "soccc", title: "Sổ cấp Chứng chỉ (SOCCC)", group: "Giáo vụ & In Bằng", kw: "so cap chung chi soccc" },
    { mod: "inbang", sub: "settings", title: "Form, TT77 & Cấu hình Máy in", group: "Giáo vụ & In Bằng", kw: "form tt77 may in toa do" },
    { mod: "inbang", sub: "history", title: "6. Lịch sử & Theo dõi Việc làm (Bước 10)", group: "Giáo vụ & In Bằng", kw: "lich su in bang theo doi viec lam sau dao tao 85% phan hoi buoc 10" },
    { mod: "chiphi", sub: "khoitao_dt", title: "1. Khởi tạo Dự toán lớp", group: "Kế toán", kw: "khoi tao du toan" },
    { mod: "chiphi", sub: "ketoan", title: "2. Hồ sơ Kế toán giải ngân", group: "Kế toán", kw: "ho so ke toan giai ngan" },
    { mod: "chiphi", sub: "dutoan", title: "3. Dự toán 3 phần & Quyết toán", group: "Kế toán", kw: "du toan 3 phan quyet toan tien an nq39" },
    { mod: "chiphi", sub: "dm21", title: "4. Định mức 21 nghề (QĐ 3966)", group: "Kế toán", kw: "dinh muc 21 nghe qd 3966 pdf" },
    { mod: "chiphi", sub: "ketoan", title: "2. Hồ sơ Kế toán, Kiểm toán 3 lớp & Nghiệm thu", group: "Kế toán", kw: "kiem toan 3 lop nghiem thu thanh ly hop dong nd338 di lai 300k giai ngan" },
    { mod: "admin_users", sub: "users", title: "Tài khoản & Phân quyền (15 máy)", group: "Quản trị", kw: "tai khoan phan quyen giao vien admin" },
    { mod: "admin_users", sub: "security2fa", title: "Bảo mật 2 lớp (2FA)", group: "Quản trị", kw: "bao mat 2 lop 2fa totp" },
    { mod: "admin_users", sub: "msi", title: "Mã bản quyền Windows (.MSI)", group: "Quản trị", kw: "ma ban quyen msi windows" },
    { mod: "admin_users", sub: "cloud", title: "Cloud Supabase & Nhật ký đăng nhập", group: "Quản trị", kw: "cloud supabase nhat ky dang nhap" },
    { mod: "vienchuc", sub: "", title: "Hồ sơ Viên chức & Chữ ký số cá nhân", group: "Nhân sự", kw: "ho so vien chuc nhan su luong phu cap" },
    { mod: "tracuu", sub: "", title: "Tra cứu toàn hệ thống đa năm học", group: "Tra cứu", kw: "tra cuu tim kiem cccd hoc vien" },
    { mod: "thongbaocq", sub: "", title: "Thông báo Cơ quan", group: "Thông báo", kw: "thong bao co quan lich hop chi dao" }
  ];

  let initialized = false;
  let currentActiveModule = "dashboard";
  let pendingFocusHint = "";
  let refreshTimer = null;
  let isEnhancing = false;
  let bodyObserver = null;
  let bodyElRef = null;

  function normVi(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/\s+/g, " ")
      .trim();
  }

  function escHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function applySidebarPrefs() {
    let theme = "navy";
    let collapsed = false;
    try {
      theme = localStorage.getItem(LS_SB_THEME) || "navy";
      collapsed = localStorage.getItem(LS_SB_COLLAPSED) === "1";
    } catch {}
    document.body.classList.toggle("ui-sb-light", theme === "light");
    document.body.classList.toggle("ui-sb-collapsed", collapsed);
    updateSidebarControlLabels();
  }

  function updateSidebarControlLabels() {
    const isLight = document.body.classList.contains("ui-sb-light");
    const isCol = document.body.classList.contains("ui-sb-collapsed");
    const themeBtn = document.getElementById("btn-ui-sidebar-theme");
    const colBtn = document.getElementById("btn-ui-sidebar-collapse");
    if (themeBtn) {
      themeBtn.title = isLight ? "Đang dùng tông Sáng Lụa Trắng — bấm để chuyển sang Navy Giáo dục" : "Đang dùng tông Navy Giáo dục — bấm để chuyển sang Sáng Lụa Trắng";
      themeBtn.innerHTML = isLight
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg><span class="w11-ctrl-txt">Tông Navy</span>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg><span class="w11-ctrl-txt">Tông Sáng</span>`;
    }
    if (colBtn) {
      colBtn.title = isCol ? "Mở rộng cột menu trái (262px)" : "Thu gọn cột menu trái (64px) để xem bảng biểu rộng hơn";
      colBtn.innerHTML = isCol
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg><span class="w11-ctrl-txt">Mở rộng</span>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="11 17 6 12 11 7"/><polyline points="18 17 13 12 18 7"/></svg><span class="w11-ctrl-txt">Thu gọn</span>`;
    }
  }

  function initSidebarAccordion10C() {
    const sidebar = document.querySelector(".sidebar");
    if (!sidebar) return;

    const brand = sidebar.querySelector(".sidebar-brand");
    if (brand && !document.getElementById("w11-sb-controls")) {
      const ctrl = document.createElement("div");
      ctrl.id = "w11-sb-controls";
      ctrl.className = "w11-sb-controls";
      ctrl.innerHTML = `
        <button id="btn-ui-sidebar-theme" type="button" class="w11-sb-ctrl-btn"></button>
        <button id="btn-ui-sidebar-collapse" type="button" class="w11-sb-ctrl-btn"></button>
      `;
      brand.insertAdjacentElement("afterend", ctrl);

      document.getElementById("btn-ui-sidebar-theme").addEventListener("click", () => {
        const nextLight = !document.body.classList.contains("ui-sb-light");
        document.body.classList.toggle("ui-sb-light", nextLight);
        try { localStorage.setItem(LS_SB_THEME, nextLight ? "light" : "navy"); } catch {}
        updateSidebarControlLabels();
      });

      document.getElementById("btn-ui-sidebar-collapse").addEventListener("click", () => {
        const nextCol = !document.body.classList.contains("ui-sb-collapsed");
        document.body.classList.toggle("ui-sb-collapsed", nextCol);
        try { localStorage.setItem(LS_SB_COLLAPSED, nextCol ? "1" : "0"); } catch {}
        updateSidebarControlLabels();
        window.dispatchEvent(new Event("resize"));
      });
    }

    const groups = Array.from(sidebar.querySelectorAll(".nav-fly-group"));
    groups.forEach((grp) => {
      const trigger = grp.querySelector(".nav-fly-trigger");
      const panel = grp.querySelector(".nav-fly-panel");
      if (!trigger || !panel) return;

      if (!panel.querySelector(".w11-acc-inner")) {
        const inner = document.createElement("div");
        inner.className = "w11-acc-inner";
        const children = Array.from(panel.children);
        children.forEach((ch) => {
          if (!ch.classList.contains("nav-fly-panel-title")) {
            inner.appendChild(ch);
          }
        });
        panel.appendChild(inner);
      }

      if (!trigger.dataset.w11Bound) {
        trigger.dataset.w11Bound = "1";
        trigger.setAttribute("role", "button");
        trigger.setAttribute("tabindex", "0");
        const toggleGrp = (e) => {
          if (document.body.classList.contains("ui-sb-collapsed")) {
            const firstBtn = panel.querySelector(".nav-item:not(.hidden)");
            if (firstBtn) firstBtn.click();
            return;
          }
          e.preventDefault();
          const willOpen = !grp.classList.contains("is-open");
          groups.forEach((other) => {
            if (other !== grp) other.classList.remove("is-open");
          });
          grp.classList.toggle("is-open", willOpen);
          trigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
        };
        trigger.addEventListener("click", toggleGrp);
        trigger.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") toggleGrp(e);
        });
      }
    });

    applySidebarPrefs();
    syncAccordionActiveGroup();
  }

  function syncAccordionActiveGroup() {
    const groups = document.querySelectorAll(".sidebar .nav-fly-group");
    groups.forEach((g) => {
      const hasAct = Boolean(g.querySelector(".nav-item.active"));
      if (g.classList.contains("has-active") !== hasAct) {
        g.classList.toggle("has-active", hasAct);
      }
      if (hasAct && !g.classList.contains("is-open")) {
        g.classList.add("is-open");
        const tr = g.querySelector(".nav-fly-trigger");
        if (tr && tr.getAttribute("aria-expanded") !== "true") {
          tr.setAttribute("aria-expanded", "true");
        }
      }
    });
  }

  function parseButtonMeta(btn, idx) {
    const onclickStr = btn.getAttribute("onclick") || "";
    let modKey = "";
    let subKey = "";
    const mSub = onclickStr.match(/setSub\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]\s*\)/);
    if (mSub) {
      modKey = mSub[1];
      subKey = mSub[2];
    }

    const numEl = btn.querySelector(".ts-wf-num, .kho-inner-tab-num");
    const titleEl = btn.querySelector(".ts-wf-title, b");
    const subEl = btn.querySelector(".ts-wf-sub, .kho-inner-tab-sub");

    let num = numEl ? numEl.textContent.trim() : "";
    let rawTitle = titleEl ? titleEl.textContent.trim() : btn.textContent.trim();
    rawTitle = rawTitle.replace(/\s+/g, " ").trim();

    if (!num) {
      const mNum = rawTitle.match(/^(\d+)\.\s*(.+)$/);
      if (mNum) {
        num = mNum[1];
        rawTitle = mNum[2].trim();
      }
    }

    let badgeText = "";
    let isAlert = false;
    const mParen = rawTitle.match(/\s*\(([^()]{1,18})\)\s*$/);
    if (mParen) {
      badgeText = mParen[1].trim();
      if (/đỏ|chờ|lỗi/i.test(badgeText)) isAlert = true;
      rawTitle = rawTitle.slice(0, mParen.index).trim();
    }

    const subDesc = subEl ? subEl.textContent.replace(/\s+/g, " ").trim() : "";
    const isActive = btn.classList.contains("active");
    const isLocked = btn.classList.contains("is-perm-locked") || btn.getAttribute("data-perm-locked") === "1";

    return {
      index: idx,
      btn,
      modKey,
      subKey,
      specKey: modKey && subKey ? `${modKey}:${subKey}` : "",
      num: num || String(idx + 1),
      title: rawTitle,
      badgeText,
      isAlert,
      subDesc,
      isActive,
      isLocked
    };
  }

  function buildDropdownItems(meta) {
    const spec = meta.specKey ? SUBMENU_SPECS[meta.specKey] : null;
    if (spec) {
      return { header: spec.header, items: spec.items };
    }
    const items = [];
    if (meta.subDesc) {
      const parts = meta.subDesc.split(/\s*[•|]\s*/).filter(Boolean);
      parts.forEach((p, pi) => {
        items.push({
          label: p,
          badge: pi === 0 && meta.badgeText ? meta.badgeText : "",
          cls: pi === 0 ? "blue" : "",
          find: p.slice(0, 18)
        });
      });
    } else {
      items.push({
        label: `Mở mục ${meta.title}`,
        badge: meta.badgeText || `Alt+${meta.index + 1}`,
        cls: meta.badgeText ? "blue" : "plain",
        find: ""
      });
    }
    return { header: meta.title.toUpperCase(), items };
  }

  function closeAllDropdowns(exceptSlot) {
    document.querySelectorAll(".w11-menu-slot.is-open").forEach((slot) => {
      if (slot !== exceptSlot) slot.classList.remove("is-open");
    });
    document.querySelectorAll(".w11-filter-pop.is-open").forEach((p) => {
      if (!exceptSlot || !exceptSlot.contains(p)) p.classList.remove("is-open");
    });
  }

  function positionDropdown(slot) {
    const dd = slot.querySelector(".w11-dropdown");
    if (!dd) return;
    dd.classList.remove("align-right");
    const rect = slot.getBoundingClientRect();
    const vw = window.innerWidth || 1280;
    if (rect.left + 330 > vw - 14) {
      dd.classList.add("align-right");
    }
  }

  function focusSectionHint(hint) {
    if (!hint) return;
    const body = document.getElementById("content-body");
    if (!body) return;
    const needle = normVi(hint);
    const candidates = body.querySelectorAll(".card, .card-title, h3, h4, label.field-label, .btn");
    for (let i = 0; i < candidates.length; i++) {
      const el = candidates[i];
      if (el.closest(".w11-menubar") || el.closest(".w11-orig-tabs-hidden")) continue;
      if (normVi(el.textContent).includes(needle)) {
        const target = el.closest(".card") || el;
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        target.classList.remove("w11-target-flash");
        void target.offsetWidth;
        target.classList.add("w11-target-flash");
        return;
      }
    }
  }

  function renderFilterResults(pop, query, currentBarMetas) {
    const q = normVi(query);
    const matches = [];
    const seen = new Set();

    (currentBarMetas || []).forEach((m) => {
      const hay = normVi(`${m.title} ${m.subDesc} ${m.badgeText}`);
      if (!q || hay.includes(q)) {
        const key = `cur:${m.index}`;
        if (!seen.has(key)) {
          seen.add(key);
          matches.push({
            kind: "local",
            title: `${m.num}. ${m.title}`,
            badge: m.isActive ? "Đang mở" : "Mục này",
            cls: m.isActive ? "ok" : "blue",
            action: () => m.btn.click()
          });
        }
      }
    });

    if (q.length >= 1) {
      QUICK_JUMP_INDEX.forEach((item) => {
        const hay = normVi(`${item.title} ${item.group} ${item.kw}`);
        if (hay.includes(q)) {
          const key = `glob:${item.mod}:${item.sub}`;
          if (!seen.has(key)) {
            seen.add(key);
            matches.push({
              kind: "global",
              title: item.title,
              badge: item.group,
              cls: "",
              action: () => {
                if (window.GDNN_APP && typeof window.GDNN_APP.go === "function") {
                  window.GDNN_APP.go(item.mod, item.sub || null);
                }
              }
            });
          }
        }
      });
    }

    if (!matches.length) {
      pop.innerHTML = `<div class="w11-filter-empty">Không tìm thấy mục con phù hợp với "<b>${escHtml(query)}</b>"</div>`;
      return [];
    }

    const top = matches.slice(0, 10);
    pop.innerHTML =
      `<div class="w11-dd-header"><span>KẾT QUẢ LỌC NHANH (${matches.length})</span><span class="w11-dd-shortcut-top">Enter mở</span></div>` +
      top.map((it, idx) => `
        <button type="button" class="w11-dd-item ${idx === 0 ? "is-selected" : ""}" data-fidx="${idx}">
          <span class="w11-dd-left">
            <span class="w11-dd-mark">${idx === 0 ? "➜" : "<span class=\"w11-dd-dot\"></span>"}</span>
            <span>${escHtml(it.title)}</span>
          </span>
          <span class="w11-dd-badge ${escHtml(it.cls)}">${escHtml(it.badge)}</span>
        </button>
      `).join("");

    pop.querySelectorAll(".w11-dd-item").forEach((b) => {
      b.addEventListener("mousedown", (e) => {
        e.preventDefault();
        const i = Number(b.getAttribute("data-fidx"));
        if (top[i]) {
          pop.classList.remove("is-open");
          top[i].action();
        }
      });
    });
    return top;
  }

  function parseSecondaryStripItems(secStrip) {
    if (!secStrip) return [];
    const btns = Array.from(secStrip.querySelectorAll("button")).filter((b) => !b.closest(".w11-menubar"));
    return btns.map((b, idx) => {
      const m = parseButtonMeta(b, idx);
      const isModeActive = b.classList.contains("active") || b.classList.contains("btn-primary");
      const cleanLabel = m.title.replace(/^[📋📊💼🛡️🗂️🏛️📂⚙️📘📄🔎✅]+\s*/u, "").trim() || m.title;
      return {
        label: cleanLabel,
        shortLabel: cleanLabel.length > 26 ? cleanLabel.slice(0, 25) + "…" : cleanLabel,
        badge: m.badgeText || "",
        cls: m.isAlert ? "warn" : (isModeActive ? "blue" : ""),
        isSelected: isModeActive,
        isLocked: m.isLocked,
        realBtn: b
      };
    });
  }

  function enhanceSingleStrip(strip, isPrimaryBar, absorbedSecondaryStrip = null) {
    if (!strip || strip.dataset.w11Enhanced === "1") return;
    if (strip.closest(".w11-menubar") || strip.closest("#modal-root") || strip.closest("#print-stage")) return;

    const origBtns = Array.from(strip.children).filter((el) => el.tagName === "BUTTON");
    if (origBtns.length < 2) return;

    const extraLinks = Array.from(strip.children).filter((el) => el.tagName === "A");

    strip.dataset.w11Enhanced = "1";
    strip.classList.add("w11-orig-tabs-hidden");

    const absorbedItems = absorbedSecondaryStrip ? parseSecondaryStripItems(absorbedSecondaryStrip) : [];
    if (absorbedSecondaryStrip && absorbedItems.length >= 2) {
      absorbedSecondaryStrip.dataset.w11Enhanced = "1";
      absorbedSecondaryStrip.classList.add("w11-orig-tabs-hidden");
    }

    const metas = origBtns.map((b, i) => parseButtonMeta(b, i));
    const activeMeta = metas.find((m) => m.isActive) || metas[0];
    const activeChildItem = absorbedItems.find((x) => x.isSelected) || null;

    const bar = document.createElement("div");
    bar.className = "w11-menubar fb2f-menubar no-print" +
      (isPrimaryBar ? " is-primary" : " is-secondary") +
      (metas.length >= 7 ? " is-compact-row" : "");

    const itemsWrap = document.createElement("div");
    itemsWrap.className = "w11-menu-items";

    metas.forEach((meta) => {
      const slot = document.createElement("div");
      slot.className = "w11-menu-slot";

      // Ưu tiên 1: Thẻ đang active có dải thẻ con thật (>=2 nút) vừa gộp trực tiếp vào dropdown kiểu Facebook!
      // Ưu tiên 2: REAL_CHILD_SPECS (>=2 mục con thực tế có 1-click jump, kể cả khi thẻ chưa active)
      // Ưu tiên 3: SUBMENU_SPECS có >=2 mục cuộn nhanh bên trong
      let ddHeader = meta.title.toUpperCase();
      let ddItems = [];
      let isRealChildren = false;

      if (meta.isActive && absorbedItems.length >= 2) {
        ddHeader = `${meta.title.toUpperCase()} (${absorbedItems.length} MỤC CON)`;
        ddItems = absorbedItems;
        isRealChildren = true;
      } else if (meta.specKey && REAL_CHILD_SPECS[meta.specKey]) {
        const rc = REAL_CHILD_SPECS[meta.specKey];
        ddHeader = rc.header;
        ddItems = rc.items.map((it) => Object.assign({}, it));
        isRealChildren = true;
      } else {
        const fallback = buildDropdownItems(meta);
        const usable = (fallback.items || []).filter((x) => !x.sep && x.find);
        if (usable.length >= 2) {
          ddHeader = fallback.header;
          ddItems = fallback.items;
        }
      }

      const hasDropdown = !meta.isLocked && ddItems.filter((x) => !x.sep).length >= 2;

      const ddItemsHtml = hasDropdown ? ddItems.map((di, didx) => {
        if (di.sep) return `<div class="w11-dd-sep"></div>`;
        const isSel = isRealChildren ? Boolean(di.isSelected) : (meta.isActive && didx === 0);
        const badgeHtml = di.badge
          ? `<span class="w11-dd-badge ${escHtml(di.cls || "")}">${escHtml(di.badge)}</span>`
          : "";
        return `
          <button type="button" class="w11-dd-item ${isSel ? "is-selected" : ""} ${di.isLocked ? "is-perm-locked" : ""}" data-didx="${didx}" data-find="${escHtml(di.find || "")}" style="--stagger:${Math.min(didx, 8)};">
            <span class="w11-dd-left">
              <span class="w11-dd-mark">${isSel ? "✓" : "<span class=\"w11-dd-dot\"></span>"}</span>
              <span>${escHtml(di.label)}</span>
            </span>
            ${badgeHtml}
          </button>
        `;
      }).join("") : "";

      const activeSubPillHtml = (meta.isActive && activeChildItem)
        ? `<span class="fb2f-sub-pill" title="Đang mở: ${escHtml(activeChildItem.label)}">${escHtml(activeChildItem.shortLabel)}</span>`
        : "";
      const countHtml = (!activeSubPillHtml && meta.badgeText)
        ? `<span class="w11-menu-count ${meta.isAlert ? "is-alert" : ""}">${escHtml(meta.badgeText)}</span>`
        : "";
      const monoIcoHtml = pickMonoIcon(meta.specKey, meta.title);
      const btnTitleStr = meta.isLocked
        ? "🔒 Bạn không có quyền truy cập mục này"
        : (escHtml(meta.subDesc || meta.title) + " (Alt+" + (meta.index + 1) + ")");
      const rightAddonHtml = meta.isLocked
        ? '<span class="w11-lock-ico" aria-hidden="true">🔒</span>'
        : (activeSubPillHtml + countHtml + (hasDropdown
            ? '<span class="w11-chev-btn" data-toggle-dd="1" title="Mở menu xổ xuống mục con"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg></span>'
            : ""));

      slot.innerHTML = `
        <button type="button" class="w11-menu-btn ${meta.isActive ? "is-active" : ""} ${meta.isLocked ? "is-perm-locked" : ""} ${hasDropdown ? "has-fb-dd" : ""}" title="${btnTitleStr}">
          ${monoIcoHtml}
          <span class="w11-menu-label">${escHtml(meta.num ? `${meta.num}. ${meta.title}` : meta.title)}</span>
          ${rightAddonHtml}
        </button>
        ${hasDropdown ? `
        <div class="w11-dropdown fb2f-dropdown" role="menu">
          <div class="w11-dd-header">
            <span>${escHtml(ddHeader)}</span>
            <span class="w11-dd-shortcut-top">Alt+${meta.index + 1}</span>
          </div>
          ${ddItemsHtml}
        </div>` : ""}
      `;

      const mainBtn = slot.querySelector(".w11-menu-btn");
      const chevBtn = slot.querySelector(".w11-chev-btn");

      if (chevBtn) {
        chevBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const willOpen = !slot.classList.contains("is-open");
          closeAllDropdowns(slot);
          if (willOpen) {
            positionDropdown(slot);
            slot.classList.add("is-open");
          } else {
            slot.classList.remove("is-open");
          }
        });
      }

      mainBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (meta.isLocked) {
          closeAllDropdowns();
          meta.btn.click();
          return;
        }
        if (!meta.isActive) {
          closeAllDropdowns();
          meta.btn.click();
        } else if (hasDropdown) {
          const willOpen = !slot.classList.contains("is-open");
          closeAllDropdowns(slot);
          if (willOpen) {
            positionDropdown(slot);
            slot.classList.add("is-open");
          } else {
            slot.classList.remove("is-open");
          }
        }
      });

      slot.addEventListener("mouseenter", () => {
        if (!hasDropdown) return;
        const anyOpen = bar.querySelector(".w11-menu-slot.is-open");
        if (anyOpen && anyOpen !== slot) {
          closeAllDropdowns(slot);
          positionDropdown(slot);
          slot.classList.add("is-open");
        }
      });

      slot.querySelectorAll(".w11-dd-item").forEach((ddBtn) => {
        ddBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const didx = Number(ddBtn.getAttribute("data-didx"));
          const di = ddItems[didx];
          const hint = ddBtn.getAttribute("data-find") || "";
          closeAllDropdowns();
          if (di && di.realBtn) {
            di.realBtn.click();
            return;
          }
          if (di && Array.isArray(di.jump) && window.GDNN_APP && typeof window.GDNN_APP.flowJump === "function") {
            window.GDNN_APP.flowJump(di.jump[0], di.jump[1], di.jump[2] || "");
            return;
          }
          if (!meta.isActive) {
            pendingFocusHint = hint;
            meta.btn.click();
          } else if (hint) {
            focusSectionHint(hint);
          }
        });
      });

      itemsWrap.appendChild(slot);
    });

    bar.appendChild(itemsWrap);

    if (isPrimaryBar || extraLinks.length) {
      const rightWrap = document.createElement("div");
      rightWrap.className = "w11-menu-right";

      if (isPrimaryBar) {
        const modLabel = MODULE_LABELS[currentActiveModule] || "Phân hệ";
        const crumbSub = activeChildItem ? `${activeMeta ? activeMeta.title : ""} › ${activeChildItem.shortLabel}` : (activeMeta ? activeMeta.title : "");
        const crumb = document.createElement("div");
        crumb.className = "w11-crumb";
        crumb.title = `${modLabel} › ${crumbSub}`;
        crumb.innerHTML = `<span>${escHtml(modLabel)}</span><span>›</span><b>${escHtml(crumbSub)}</b>`;
        rightWrap.appendChild(crumb);

        const filterWrap = document.createElement("div");
        filterWrap.className = "w11-filter-wrap";
        filterWrap.innerHTML = `
          <svg class="w11-filter-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input type="text" class="w11-filter-input" placeholder="Lọc nhanh mục con..." aria-label="Lọc nhanh mục con" autocomplete="off"/>
          <div class="w11-filter-pop"></div>
        `;
        const fInput = filterWrap.querySelector(".w11-filter-input");
        const fPop = filterWrap.querySelector(".w11-filter-pop");
        let lastResults = [];

        fInput.addEventListener("focus", () => {
          closeAllDropdowns();
          lastResults = renderFilterResults(fPop, fInput.value, metas);
          fPop.classList.add("is-open");
        });
        fInput.addEventListener("input", () => {
          lastResults = renderFilterResults(fPop, fInput.value, metas);
          fPop.classList.add("is-open");
        });
        fInput.addEventListener("keydown", (e) => {
          if (e.key === "Escape") {
            fPop.classList.remove("is-open");
            fInput.blur();
          } else if (e.key === "Enter" && lastResults.length) {
            e.preventDefault();
            fPop.classList.remove("is-open");
            fInput.value = "";
            lastResults[0].action();
          }
        });
        fInput.addEventListener("blur", () => {
          setTimeout(() => fPop.classList.remove("is-open"), 160);
        });
        rightWrap.appendChild(filterWrap);
      }

      extraLinks.forEach((aEl) => {
        const cloneA = aEl.cloneNode(true);
        cloneA.style.marginLeft = "0";
        rightWrap.appendChild(cloneA);
      });

      bar.appendChild(rightWrap);
    }

    strip.insertAdjacentElement("beforebegin", bar);
  }

  function enhanceAllSubMenus() {
    if (isEnhancing) return;
    const body = document.getElementById("content-body");
    if (!body) return;

    const strips = Array.from(body.querySelectorAll(".ts-workflow-strip, .sub-tabs.sub-tabs-tiles, .sub-tabs, .kho-inner-tabs"))
      .filter((el) => !el.dataset.w11Enhanced && !el.closest(".w11-menubar") && !el.closest("#modal-root"));

    const modeStrip = body.querySelector(".v14-mode-strip:not([data-w11-enhanced='1'])");

    if (!strips.length) {
      if (pendingFocusHint) {
        const hint = pendingFocusHint;
        pendingFocusHint = "";
        setTimeout(() => focusSectionHint(hint), 70);
      }
      return;
    }

    isEnhancing = true;
    if (bodyObserver) bodyObserver.disconnect();
    try {
      let hasPrimary = Boolean(body.querySelector(".w11-menubar.is-primary"));
      if (!hasPrimary && strips.length >= 1) {
        const primaryStrip = strips[0];
        // Nếu có dải con thứ 2 (.kho-inner-tabs, hoặc .ts-workflow-strip lồng bên trong, hoặc .v14-mode-strip), GỘP THẲNG vào Dropdown kiểu Facebook của thẻ đang chọn!
        const secStrip = strips.length >= 2 ? strips[1] : (modeStrip || null);
        enhanceSingleStrip(primaryStrip, true, secStrip);
        hasPrimary = true;
        // Các dải phụ còn lại (nếu có từ thứ 3 trở đi) vẫn hiển thị bình thường
        for (let i = 2; i < strips.length; i++) {
          enhanceSingleStrip(strips[i], false, null);
        }
      } else {
        strips.forEach((strip) => enhanceSingleStrip(strip, false, null));
      }
    } finally {
      isEnhancing = false;
      if (bodyObserver && bodyElRef) {
        bodyObserver.observe(bodyElRef, { childList: true, subtree: true });
      }
    }

    if (pendingFocusHint) {
      const hint = pendingFocusHint;
      pendingFocusHint = "";
      setTimeout(() => focusSectionHint(hint), 70);
    }
  }

  function scheduleRefresh(modName) {
    if (modName) currentActiveModule = modName;
    syncAccordionActiveGroup();
    if (refreshTimer) clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
      refreshTimer = null;
      enhanceAllSubMenus();
    }, 10);
  }

  function bindGlobalEvents() {
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".w11-menu-slot") && !e.target.closest(".w11-filter-wrap")) {
        closeAllDropdowns();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllDropdowns();
        return;
      }
      if (e.altKey && !e.ctrlKey && !e.metaKey && /^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        const primaryStrip = document.querySelector("#content-body .w11-orig-tabs-hidden");
        if (primaryStrip) {
          const btns = Array.from(primaryStrip.children).filter((el) => el.tagName === "BUTTON");
          if (btns[idx]) {
            e.preventDefault();
            closeAllDropdowns();
            btns[idx].click();
          }
        }
      }
    });
  }

  function init() {
    if (initialized) return;
    initialized = true;
    initSidebarAccordion10C();
    bindGlobalEvents();

    bodyElRef = document.getElementById("content-body");
    if (bodyElRef && typeof MutationObserver !== "undefined") {
      bodyObserver = new MutationObserver(() => {
        if (isEnhancing) return;
        if (refreshTimer) clearTimeout(refreshTimer);
        refreshTimer = setTimeout(() => {
          refreshTimer = null;
          enhanceAllSubMenus();
        }, 16);
      });
      bodyObserver.observe(bodyElRef, { childList: true, subtree: true });
    }

    enhanceAllSubMenus();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  const refresh = scheduleRefresh;

  return {
    init,
    refresh,
    closeAllDropdowns
  };
})();
