// Mô-đun Hồ sơ Chứng từ Lớp học Đầy đủ 8 Nhóm — 41 Biểu mẫu (Đợt 1 → Đợt 6 — v3.8.4)
// Phi nông nghiệp: Nhóm A → E (25 mẫu) | Nông nghiệp: Nhóm A → H (41 mẫu: tự bổ sung Thuê đất vườn, Thuê trâu bò, Mua lợn & Xử lý SP)
// 100% đọc động từ Cài đặt Đơn vị (TRUNG TÂM GDNN - GDTX HOÀI ÂN, Giám đốc mới, Kế toán mới, Địa chỉ/MST/QHNS & năm 2026)
window.GDNN_VOUCHERS = (function () {
  const STATUS_META = {
    nhap:          { label: "Đang lập (Chưa gửi Ban GĐ)",             badge: "badge-warn", icon: "📝", canPrint: false },
    cho_bgd_duyet: { label: "Đã gửi • Chờ Ban GĐ kiểm duyệt",         badge: "badge-blue", icon: "⏳", canPrint: false },
    bgd_tra_sua:   { label: "Ban GĐ phản hồi sai • Yêu cầu sửa",      badge: "badge-err",  icon: "↩️", canPrint: false },
    bgd_da_duyet:  { label: "Ban GĐ đã duyệt đồng ý • Được phép In",  badge: "badge-ok",   icon: "✅", canPrint: true }
  };

  const GROUPS = [
    { key: "A", icon: "📂", sector: "all",         title: "Nhóm A: Khai giảng, VPP & Giáo trình",           short: "A. Khai giảng & VPP" },
    { key: "B", icon: "🎓", sector: "all",         title: "Nhóm B: Bế giảng & In Chứng chỉ nghề",            short: "B. Bế giảng & In CC" },
    { key: "C", icon: "🏫", sector: "all",         title: "Nhóm C: Thuê địa điểm học",                       short: "C. Thuê địa điểm" },
    { key: "D", icon: "🧰", sector: "all",         title: "Nhóm D: Vật tư, Nguyên vật liệu & Phôi liệu",     short: "D. Vật tư & NVL" },
    { key: "E", icon: "🚚", sector: "all",         title: "Nhóm E: Thuê xe Vận chuyển trang thiết bị",       short: "E. Vận chuyển" },
    { key: "F", icon: "🌱", sector: "nong_nghiep", title: "Nhóm F: Thuê đất vườn thực hành (Nông nghiệp)",   short: "F. Thuê đất vườn" },
    { key: "G", icon: "🐃", sector: "nong_nghiep", title: "Nhóm G: Thuê trâu, bò & chuồng trại (Nông nghiệp)",short: "G. Thuê trâu, bò" },
    { key: "H", icon: "🐖", sector: "nong_nghiep", title: "Nhóm H: Mua lợn giống & Xử lý SP sau TH (NN)",    short: "H. Mua lợn & SP" }
  ];

  const DOC_DEFS = [
    // NHÓM A: KHAI GIẢNG, VPP & GIÁO TRÌNH (6 MẪU)
    { key: "dx_kg_vpp",     group: "A", sector: "all", ext: "XLSX", title: "A1. Đề xuất mua sắm (Khai giảng & VPP)",         desc: "Đề xuất mua bút, vở 96 trang, hồ sơ học nghề, phô tô giáo trình tài liệu (BP Giáo vụ • BP Chuyên môn • Giám đốc)." },
    { key: "dt_kg_vpp",     group: "A", sector: "all", ext: "XLSX", title: "A2. Dự trù kinh phí (Khai giảng & VPP)",          desc: "Bảng dự trù SL × Đơn giá tự tính thành tiền & số tiền bằng chữ (BP Giáo vụ • BP Kế toán • Giám đốc)." },
    { key: "bg_kg_vpp",     group: "A", sector: "all", ext: "DOC",  title: "A3. Bộ 04 Phiếu Báo giá (Khai giảng & VPP)",      desc: "4 phiếu báo giá đối chiếu (Tuyết Trinh, Thị Thật, Lý Việt, Nguyễn Thị Vân) gửi Lãnh đạo Trung tâm." },
    { key: "ds_kn_vpp",     group: "A", sector: "all", ext: "XLSX", title: "A4. Danh sách HV Ký nhận VPP, Hồ sơ & Giáo trình",desc: "Bảng 10 cột (Họ tên ABC, Ngày sinh, CCCD, Bút, Vở, Hồ sơ, Giáo trình, Ký nhận) tự nạp từ sĩ số lớp." },
    { key: "bk_dntt_vpp",   group: "A", sector: "all", ext: "DOC",  title: "A5. Bảng kê Đề nghị Thanh toán (VPP)",            desc: "Bảng kê ĐNTT kèm số hóa đơn, ngày hóa đơn, số tiền bằng chữ & 4 chữ ký xác nhận." },
    { key: "gdntt_kg_vpp",  group: "A", sector: "all", ext: "DOC",  title: "A6. Giấy Đề nghị Thanh toán (Khai giảng & VPP)",  desc: "Giấy ĐNTT gửi Lãnh đạo Trung tâm kèm chứng từ gốc & 3 chữ ký." },

    // NHÓM B: BẾ GIẢNG & IN CHỨNG CHỈ NGHỀ (4 MẪU)
    { key: "dt_bg_incc",    group: "B", sector: "all", ext: "XLSX", title: "B1. Dự trù kinh phí Bế giảng & In Chứng chỉ",     desc: "Dự trù in chứng chỉ sơ cấp 190×135mm hai mặt (50.000đ/cái × sĩ số lớp) kèm 3 chữ ký." },
    { key: "bg_bg_incc",    group: "B", sector: "all", ext: "DOC",  title: "B2. Bộ 04 Phiếu Báo giá In Chứng chỉ sơ cấp",     desc: "4 phiếu báo giá cạnh tranh (Cẩm Nhung 50k, Mai Minh 52k, Nhung Sâm 55k, Thị Thật 57k)." },
    { key: "bk_dntt_bg",    group: "B", sector: "all", ext: "DOC",  title: "B3. Bảng kê ĐNTT Bế giảng & In Chứng chỉ",        desc: "Bảng kê ĐNTT kèm số hóa đơn, ngày hóa đơn, tổng tiền bằng chữ & 4 chữ ký." },
    { key: "gdntt_bg_incc", group: "B", sector: "all", ext: "DOC",  title: "B4. Giấy ĐNTT Bế giảng & In Chứng chỉ nghề",      desc: "Giấy ĐNTT gửi Lãnh đạo Trung tâm kèm chứng từ gốc & 3 chữ ký." },

    // NHÓM C: THUÊ ĐỊA ĐIỂM HỌC (4 MẪU)
    { key: "dt_thue_dd",    group: "C", sector: "all", ext: "XLSX", title: "C1. Bảng Dự trù kinh phí Thuê địa điểm học",      desc: "Dự trù thuê địa điểm dạy học 03 tháng/khóa (ký BP Giáo vụ • BP Kế toán • Giám đốc)." },
    { key: "hd_thue_dd",    group: "C", sector: "all", ext: "DOC",  title: "C2. Hợp đồng & Biên bản Thanh lý Thuê địa điểm",  desc: "Bộ 4 trang gồm Hợp đồng thuê địa điểm học (Bên A Trưởng thôn/Chủ cơ sở & Bên B Trung tâm) + BB Thanh lý." },
    { key: "bk_thue_dd",    group: "C", sector: "all", ext: "XLSX", title: "C3. Bảng kê Thanh toán Thuê địa điểm (CK)",       desc: "Bảng kê 7 cột chuyển khoản (Họ tên, CCCD, Địa chỉ, STK ngân hàng, Số tiền/khóa, Ghi chú)." },
    { key: "gdntt_thue_dd", group: "C", sector: "all", ext: "DOC",  title: "C4. Giấy ĐNTT tiền Thuê địa điểm học",            desc: "Giấy ĐNTT gửi Lãnh đạo Trung tâm kèm chứng từ gốc & 3 chữ ký." },

    // NHÓM D: VẬT TƯ, NGUYÊN VẬT LIỆU & PHÔI LIỆU THỰC HÀNH (7 MẪU)
    { key: "dx_nvl",        group: "D", sector: "all", ext: "XLSX", title: "D1. Đề xuất mua sắm Vật tư, NVL & Phôi liệu",     desc: "Đề xuất danh mục vật tư thực hành theo định mức QĐ 3966 (Người đề xuất • Phê duyệt Phó GĐ)." },
    { key: "dt_nvl",        group: "D", sector: "all", ext: "XLSX", title: "D2. Bảng Dự trù kinh phí Vật tư, NVL & Phôi liệu",desc: "Bảng dự trù 8 cột (Định mức/HV × Sĩ số → SL thực mua × Đơn giá = Thành tiền)." },
    { key: "bg_nvl",        group: "D", sector: "all", ext: "DOC",  title: "D3. Bộ 04 Phiếu Báo giá cạnh tranh NVL",          desc: "4 phiếu báo giá đối chiếu (Khánh Ngân Computer, Phạm Minh Tuấn, Hoàng Vũ, Anh Thư)." },
    { key: "hd_nvl",        group: "D", sector: "all", ext: "DOC",  title: "D4. Hợp đồng Kinh tế mua NVL & BB Hoàn thành",    desc: "Bộ 4 trang: Hợp đồng kinh tế trọn gói mua vật tư NVL + Biên bản hoàn thành công việc & thanh lý." },
    { key: "bb_bg_nvl",     group: "D", sector: "all", ext: "XLSX", title: "D5. Biên bản Giao nhận hàng hóa nội bộ (NVL)",    desc: "Biên bản bàn giao vật tư thực hành từ Giáo vụ (Bên giao) sang Giáo viên chủ nhiệm (Bên nhận)." },
    { key: "bk_dntt_nvl",   group: "D", sector: "all", ext: "DOC",  title: "D6. Bảng kê ĐNTT mua Vật tư, NVL & Phôi liệu",    desc: "Bảng kê ĐNTT kèm số hóa đơn, ngày hóa đơn, số tiền bằng chữ & 4 chữ ký." },
    { key: "gdntt_nvl",     group: "D", sector: "all", ext: "DOC",  title: "D7. Giấy ĐNTT mua Vật tư, NVL & Phôi liệu",       desc: "Giấy ĐNTT gửi Lãnh đạo Trung tâm kèm chứng từ gốc & 3 chữ ký." },

    // NHÓM E: THUÊ XE VẬN CHUYỂN TRANG THIẾT BỊ (4 MẪU)
    { key: "dt_vc",         group: "E", sector: "all", ext: "XLSX", title: "E1. Bảng Dự trù kinh phí Vận chuyển thiết bị",    desc: "Dự trù 02 chuyến vận chuyển đi & về (Trung tâm ↔ địa điểm lớp) kèm 3 chữ ký." },
    { key: "hd_vc",         group: "E", sector: "all", ext: "DOC",  title: "E2. Hợp đồng Trách nhiệm & BB Thanh lý Vận chuyển",desc: "Bộ 4 trang gồm Hợp đồng trách nhiệm thuê xe vận chuyển 2 chuyến + Biên bản thanh lý." },
    { key: "bk_dntt_vc",    group: "E", sector: "all", ext: "DOC",  title: "E3. Bảng kê ĐNTT tiền Thuê xe Vận chuyển",        desc: "Bảng kê ĐNTT kèm số hóa đơn, ngày hóa đơn, tổng tiền bằng chữ & 4 chữ ký." },
    { key: "gdntt_vc",      group: "E", sector: "all", ext: "DOC",  title: "E4. Giấy ĐNTT tiền Thuê Vận chuyển thiết bị",     desc: "Giấy ĐNTT gửi Lãnh đạo Trung tâm kèm chứng từ gốc & 3 chữ ký." },

    // NHÓM F: THUÊ ĐẤT VƯỜN THỰC HÀNH — CHUYÊN BIỆT NGHỀ NÔNG NGHIỆP (4 MẪU)
    { key: "dt_thue_dat",      group: "F", sector: "nong_nghiep", ext: "XLSX", title: "F1. Dự trù kinh phí Thuê đất vườn thực hành",    desc: "Dự trù thuê đất vườn thực hành 03 tháng/khóa cho lớp Trồng trọt (BP Giáo vụ • Kế toán • Giám đốc)." },
    { key: "hd_thue_dat_vuon", group: "F", sector: "nong_nghiep", ext: "DOC",  title: "F2. Hợp đồng & BB Thanh lý Thuê đất vườn",       desc: "Bộ 4 trang Hợp đồng thuê đất vườn thực hành + Biên bản thanh lý hợp đồng." },
    { key: "bk_thue_dat",      group: "F", sector: "nong_nghiep", ext: "XLSX", title: "F3. Bảng kê Thanh toán Thuê đất vườn (CK)",      desc: "Bảng kê 7 cột chuyển khoản tiền thuê đất vườn kèm CCCD & STK ngân hàng." },
    { key: "gdntt_thue_dat",   group: "F", sector: "nong_nghiep", ext: "DOC",  title: "F4. Giấy ĐNTT tiền Thuê đất vườn thực hành",     desc: "Giấy ĐNTT gửi Lãnh đạo Trung tâm kèm chứng từ gốc & 3 chữ ký." },

    // NHÓM G: THUÊ TRÂU, BÒ & CHUỒNG TRẠI — CHUYÊN BIỆT NGHỀ NÔNG NGHIỆP (4 MẪU)
    { key: "dt_thue_bo",    group: "G", sector: "nong_nghiep", ext: "XLSX", title: "G1. Dự trù kinh phí Thuê trâu, bò & chuồng trại",  desc: "Dự trù thuê trâu, bò & chuồng trại thực hành theo số lượng con thực tế (3 chữ ký)." },
    { key: "hd_thue_bo",    group: "G", sector: "nong_nghiep", ext: "DOC",  title: "G2. Hợp đồng & BB Thanh lý Thuê trâu, bò",         desc: "Bộ 4 trang chi tiết từng nhóm bò cái/bê/bò thịt tự khớp tổng số con & tổng tiền + BB Thanh lý." },
    { key: "bk_thue_bo",    group: "G", sector: "nong_nghiep", ext: "XLSX", title: "G3. Bảng kê Thanh toán Thuê trâu, bò (CK)",        desc: "Bảng kê 7 cột chuyển khoản tiền thuê trâu, bò & chuồng trại kèm CCCD & STK." },
    { key: "gdntt_thue_bo", group: "G", sector: "nong_nghiep", ext: "DOC",  title: "G4. Giấy ĐNTT tiền Thuê trâu, bò & chuồng trại",   desc: "Giấy ĐNTT gửi Lãnh đạo Trung tâm kèm chứng từ gốc & 3 chữ ký." },

    // NHÓM H: MUA LỢN GIỐNG & XỬ LÝ SẢN PHẨM SAU THỰC HÀNH — CHUYÊN BIỆT NGHỀ NÔNG NGHIỆP (8 MẪU)
    { key: "dt_mua_lon",    group: "H", sector: "nong_nghiep", ext: "XLSX", title: "H1. Dự trù kinh phí Mua lợn giống thực hành",      desc: "Dự trù mua lợn giống thực hành theo khảo sát giá địa phương (BP Giáo vụ • Kế toán • Giám đốc)." },
    { key: "hd_mua_lon",    group: "H", sector: "nong_nghiep", ext: "DOC",  title: "H2. HĐ Mua lợn, BB Nghiệm thu & Giấy nhận tiền",   desc: "Trọn bộ 3 phần: Hợp đồng mua lợn giống + Biên bản nghiệm thu hoàn thành + Giấy giao nhận tiền." },
    { key: "bk_khd_lon",    group: "H", sector: "nong_nghiep", ext: "DOC",  title: "H3. Bảng kê Thu mua hàng hóa không có hóa đơn",    desc: "Bảng kê thu mua con giống của hộ dân không có hóa đơn (ký Giám đốc • Kế toán trưởng • Người mua)." },
    { key: "bk_mua_lon",    group: "H", sector: "nong_nghiep", ext: "XLSX", title: "H4. Bảng kê Thanh toán Mua con giống (CK)",        desc: "Bảng kê 7 cột chuyển khoản mua con giống kèm CCCD & STK ngân hàng." },
    { key: "gdntt_mua_lon", group: "H", sector: "nong_nghiep", ext: "DOC",  title: "H5. Giấy ĐNTT Mua con giống (Mẫu C37-HD)",         desc: "Giấy đề nghị thanh toán chuẩn Mẫu C37-HD (TT 107/2017/TT-BTC) 1 trang sạch gọn." },
    { key: "pc_mua_lon",    group: "H", sector: "nong_nghiep", ext: "DOC",  title: "H6. Phiếu chi Mua con giống (Mẫu C41-BB)",         desc: "Phiếu chi chuẩn Mẫu C41-BB đầy đủ 5 chữ ký (Thủ trưởng • Kế toán trưởng • Người lập • Thủ quỹ • Người nhận)." },
    { key: "bb_thuhoi_sp",  group: "H", sector: "nong_nghiep", ext: "DOC",  title: "H7. Biên bản Thu hồi & Xử lý SP sau thực hành",    desc: "Biên bản thu hồi 100% sản phẩm mô hình (lợn thịt) & đề nghị xử lý (4 bên ký xác nhận)." },
    { key: "bb_tang_sp",    group: "H", sector: "nong_nghiep", ext: "DOC",  title: "H8. Biên bản Cho tặng SP & Đơn xin nhận lại SP",   desc: "Biên bản bàn giao cho tặng tập thể lớp (4 bên ký) kèm Đơn xin nhận lại SP của đại diện học viên." }
  ];

  function esc(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function fmtNum(n) {
    return (Number(n) || 0).toLocaleString("vi-VN");
  }

  function moneyWords(amount) {
    return (window.GDNN_WORKFLOW && window.GDNN_WORKFLOW.numberToVietnameseWords)
      ? window.GDNN_WORKFLOW.numberToVietnameseWords(amount)
      : `${fmtNum(amount)} đồng chẵn./.`;
  }

  function parseDateParts(isoOrVn) {
    const s = String(isoOrVn || "").trim();
    const mIso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (mIso) return { d: mIso[3].padStart(2, "0"), m: mIso[2].padStart(2, "0"), y: mIso[1] };
    const mVn = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (mVn) return { d: mVn[1].padStart(2, "0"), m: mVn[2].padStart(2, "0"), y: mVn[3] };
    return { d: "15", m: "10", y: "2026" };
  }

  function fmtDateVN(isoOrVn) {
    const p = parseDateParts(isoOrVn);
    return `${p.d}/${p.m}/${p.y}`;
  }

  function detectSectorForClass(lop) {
    if (!lop) return "phi_nong_nghiep";
    if (lop.sector === "nong_nghiep" || lop.sector === "phi_nong_nghiep") return lop.sector;
    if (window.GDNN_TT77 && window.GDNN_TT77.classifySectorByCode) {
      return window.GDNN_TT77.classifySectorByCode(lop.maNghe || "", lop.tenNgheVN || "");
    }
    if (window.GDNN_ADMISSION && window.GDNN_ADMISSION.classifyVocationSector) {
      return window.GDNN_ADMISSION.classifyVocationSector(lop.tenNgheVN || "");
    }
    return "phi_nong_nghiep";
  }

  function getGroupsForSector(sector) {
    return GROUPS.filter(g => g.sector === "all" || g.sector === sector);
  }

  function getDocsForSector(sector) {
    return DOC_DEFS.filter(d => d.sector === "all" || d.sector === sector);
  }

  function getStatusMeta(st) {
    return STATUS_META[st] || STATUS_META.nhap;
  }

  function defaultVppItems(lop, stCnt) {
    const qty = Math.max(1, Number(stCnt || (lop && lop.siSo) || 25));
    const nghe = (lop && lop.tenNgheVN) || "Kỹ năng sử dụng CNTT cơ bản";
    const maLop = (lop && lop.maLop) || "TIAL.26.26";
    return [
      { stt: 1, ten: "Bút bi TL 027 xanh", dvt: "Cây", sl: qty, donGia: 6000, ghiChu: "" },
      { stt: 2, ten: "Tập 96 trang", dvt: "Quyển", sl: qty, donGia: 8000, ghiChu: "" },
      { stt: 3, ten: "Hồ sơ học nghề", dvt: "Bộ", sl: qty, donGia: 10000, ghiChu: "" },
      { stt: 4, ten: `Phô tô tài liệu là giáo trình nghề ${nghe}, mã lớp ${maLop} (Tài liệu gồm 05 mô đun giảng dạy và các bài kiểm tra, tổng cộng: 90 trang/tập. Chất liệu giấy A4 thái: 400 đồng/trang × 90 trang = 36.000 đồng)`, dvt: "Tập", sl: qty, donGia: 36000, ghiChu: "" }
    ];
  }

  function defaultNvlItems(lop, stCnt) {
    const qty = Math.max(1, Number(stCnt || (lop && lop.siSo) || 25));
    return [
      { stt: 1, ten: "Hộp mực máy in Canon 15A", dvt: "Hộp", dinhMucHV: +(1 / qty).toFixed(4), sl: 1, donGia: 250000, ghiChu: "" },
      { stt: 2, ten: "Cáp mạng (Cat 5 thường)", dvt: "Mét", dinhMucHV: 1, sl: qty, donGia: 8000, ghiChu: "" },
      { stt: 3, ten: "Hạt mạng RJ45", dvt: "Hạt", dinhMucHV: 4, sl: qty * 4, donGia: 5000, ghiChu: "" }
    ];
  }

  function ensureVoucherState(yearObj) {
    if (!yearObj) return {};
    if (!yearObj.classVouchers || typeof yearObj.classVouchers !== "object") yearObj.classVouchers = {};
    return yearObj.classVouchers;
  }

  function getOrCreateClassVoucher(yearObj, lop, students = [], settings = {}) {
    const map = ensureVoucherState(yearObj);
    if (!lop) return null;
    const key = lop.id || lop.maLop;
    const sector = detectSectorForClass(lop);
    const stCnt = (students && students.length) || Number(lop.siSo || 25);
    const yr = (lop.ngayKhaiGiang || "2026").slice(0, 4) || "2026";
    const startDt = lop.ngayKhaiGiang || `${yr}-10-05`;
    const endDt = lop.ngayBeGiang || `${yr}-12-25`;

    if (!map[key]) {
      map[key] = {
        lopId: lop.id,
        maLop: lop.maLop,
        tenNgheVN: lop.tenNgheVN || "",
        trinhDo: lop.trinhDo || "Sơ cấp bậc 1",
        diaDiem: lop.diaDiem || "",
        tuNgay: startDt,
        denNgay: endDt,
        siSo: stCnt,
        sector,
        status: "nhap",
        boPhan: "Bộ phận Giáo vụ – Văn phòng",
        nguoiDeNghi: (settings && settings.toTruongVPGV) || lop.giaoVienCN || (settings && settings.giaoVienMacDinh) || "Nguyễn Diệp An",
        soQDMoLop: lop.soQDMoLop || ".../QĐ-TTGDNN-GDTX",
        ngayQDMoLop: lop.ngayQDMoLop || startDt,
        soKeHoach: lop.soKeHoach || ".../KH-TTGDNN-GDTX",
        ngayKeHoach: lop.ngayKeHoach || startDt,
        budgetSourceNote: "",
        // Nhóm A: Khai giảng & VPP
        soHoaDon: "30",
        ngayHoaDon: endDt,
        ngayLapDeXuat: startDt,
        ngayLapDuTru: startDt,
        ngayThanhToan: endDt,
        items: defaultVppItems(lop, stCnt),
        // Nhóm B: Bế giảng & In Chứng chỉ
        inCCSoLuong: stCnt,
        inCCDonGia: 50000,
        inCCSoHD: "235",
        inCCNgayHD: endDt,
        // Nhóm C: Thuê địa điểm học
        ddSoHD: `08/TĐĐ-${yr}`,
        ddSoThang: Number(lop.soThang || 3),
        ddGiaTri: 3000000,
        ddBenATen: "Đinh Văn Áp",
        ddBenANgaySinh: "01/01/1986",
        ddBenAChucVu: `Trưởng ${lop.diaDiem || "Thôn"}`,
        ddBenACCCD: "052086006630",
        ddBenANgayCap: "09/05/2021",
        ddBenASDT: "0339002451",
        ddBenASTK: "4311215019053",
        ddBenANganHang: "Agribank",
        // Nhóm D: Nguyên vật liệu thực hành
        nvlSoHD: `08/${yr}/NVL-NT`,
        nvlSoHoaDon: "35",
        nvlNgayHoaDon: endDt,
        nvlNhaCC: "CỬA HÀNG KHÁNH NGÂN COMPUTER",
        nvlDaiDien: "Lê Lực",
        nvlDiaChi: "Thôn 2, xã An Lão, tỉnh Gia Lai",
        nvlSDT: "0961479943",
        nvlMST: "052090009299",
        nvlSTK: "4311205020662",
        nvlNganHang: "Agribank",
        nvlItems: defaultNvlItems(lop, stCnt),
        // Nhóm E: Thuê xe vận chuyển thiết bị
        vcSoHD: `07/VC-${yr}`,
        vcSoChuyen: 2,
        vcDonGia: 500000,
        vcSoHoaDon: "291",
        vcNgayHoaDon: endDt,
        vcBenBTen: "Trương Thị Thật",
        vcBenBDiaChi: "36 Nguyễn Lữ, xã An Lão, tỉnh Gia Lai",
        vcBenBSDT: "0988664931",
        vcBenBMST: "052182000847",
        vcBenBSTK: "4311205021347",
        vcBenBNganHang: "Agribank",
        // Nhóm F: Thuê đất vườn (Nông nghiệp)
        datSoHD: `05/TĐV-${yr}`,
        datSoThang: 3,
        datGiaTri: 1000000,
        datBenATen: "Nguyễn Thị Sâm",
        datBenANgaySinh: "20/10/1975",
        datBenADiaChi: lop.diaDiem || "Thôn Hưng Nhơn, xã An Lão, tỉnh Gia Lai",
        datBenACCCD: "052175004176",
        datBenANgayCap: "03/05/2022",
        datBenASDT: "0344311316",
        datBenASTK: "1866159569",
        datBenANganHang: "Vietcombank",
        // Nhóm G: Thuê trâu bò & chuồng trại (Nông nghiệp)
        boSoHD: `02/TVN-${yr}`,
        boBenBTen: "Ngô Thị Bích Ngọc",
        boBenBNgaySinh: "29/07/1983",
        boBenBDiaChi: lop.diaDiem || "Thôn Hưng Nhơn, xã An Lão, tỉnh Gia Lai",
        boBenBCCCD: "052183001588",
        boBenBNgayCap: "06/02/2025",
        boBenBSDT: "0965488183",
        boBenBSTK: "4311205028296",
        boBenBNganHang: "Agribank",
        boItems: [
          { ten: "Bò cái sinh sản giống lai Sind (3 năm tuổi, 280–320kg/con)", sl: 1, donGia: 1200000 },
          { ten: "Bê giống lai bò 3B trên 02 tháng tuổi (90–100kg/con)", sl: 2, donGia: 690000 },
          { ten: "Bò thịt đưa vào vỗ béo giống lai Sind (15–18 tháng, 150–250kg/con)", sl: 1, donGia: 1000000 }
        ],
        // Nhóm H: Mua lợn giống & Xử lý SP sau thực hành (Nông nghiệp)
        lonSoHD: `11/${yr}/NVL-NT`,
        lonBenBTen: "Đinh Văn Nea",
        lonBenBNgaySinh: "01/08/1982",
        lonBenBDiaChi: lop.diaDiem || "Thôn 5, xã An Vinh, tỉnh Gia Lai",
        lonBenBCCCD: "052082001695",
        lonBenBNgayCap: "22/04/2021",
        lonBenBSTK: "4311215015913",
        lonBenBNganHang: "Agribank",
        lonTenGiong: "Lợn rừng lai",
        lonSoCon: 2,
        lonTongKg: 24,
        lonDonGiaKg: 125000,
        lonSpCanNangBQ: "56kg/con",
        lonDaiDienHV: "Đinh Văn Quynh",
        lonDaiDienThon: "Đinh Văn Nea",
        customDocHtml: {},
        sentAt: "", sentBy: "",
        approvedAt: "", approvedBy: "", approvalHash: "",
        directorFeedback: "", returnedAt: "", returnedBy: "",
        history: [{
          action: "📁 Tự động khởi tạo Hồ sơ chứng từ lớp từ dữ liệu lớp đã duyệt",
          actor: "Hệ thống",
          note: `${lop.maLop} (${sector === "nong_nghiep" ? "Nông nghiệp — 41 mẫu" : "Phi nông nghiệp — 25 mẫu"} • ${stCnt} HV)`,
          time: new Date().toLocaleString("vi-VN")
        }]
      };
    } else {
      const v = map[key];
      v.maLop = lop.maLop;
      v.tenNgheVN = lop.tenNgheVN || v.tenNgheVN;
      v.trinhDo = lop.trinhDo || v.trinhDo;
      v.diaDiem = lop.diaDiem || v.diaDiem;
      v.tuNgay = startDt;
      v.denNgay = endDt;
      v.siSo = stCnt;
      v.sector = sector;
      if (lop.soQDMoLop && (!v.soQDMoLop || v.soQDMoLop.startsWith("..."))) v.soQDMoLop = lop.soQDMoLop;
      if (!v.soKeHoach) v.soKeHoach = lop.soKeHoach || ".../KH-TTGDNN-GDTX";
      if (!v.ngayKeHoach) v.ngayKeHoach = lop.ngayKeHoach || v.ngayQDMoLop || startDt;
      if (!Array.isArray(v.items) || !v.items.length) v.items = defaultVppItems(lop, stCnt);
      if (!Array.isArray(v.nvlItems) || !v.nvlItems.length) v.nvlItems = defaultNvlItems(lop, stCnt);
      if (!Array.isArray(v.boItems) || !v.boItems.length) {
        v.boItems = [
          { ten: "Bò cái sinh sản giống lai Sind (3 năm tuổi, 280–320kg/con)", sl: 1, donGia: 1200000 },
          { ten: "Bê giống lai bò 3B trên 02 tháng tuổi (90–100kg/con)", sl: 2, donGia: 690000 },
          { ten: "Bò thịt đưa vào vỗ béo giống lai Sind (15–18 tháng, 150–250kg/con)", sl: 1, donGia: 1000000 }
        ];
      }
      if (!v.customDocHtml) v.customDocHtml = {};
    }
    return map[key];
  }

  function calcGroupTotals(v) {
    if (!v) return { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0, H: 0, total: 0 };
    const A = (v.items || []).reduce((s, it) => s + Number(it.sl || 0) * Number(it.donGia || 0), 0);
    const B = Number(v.inCCSoLuong || v.siSo || 0) * Number(v.inCCDonGia || 50000);
    const C = Number(v.ddGiaTri || 0);
    const D = (v.nvlItems || []).reduce((s, it) => s + Number(it.sl || 0) * Number(it.donGia || 0), 0);
    const E = Number(v.vcSoChuyen || 2) * Number(v.vcDonGia || 500000);
    const isAgri = v.sector === "nong_nghiep";
    const F = isAgri ? Number(v.datGiaTri || 0) : 0;
    const G = isAgri ? (v.boItems || []).reduce((s, it) => s + Number(it.sl || 0) * Number(it.donGia || 0), 0) : 0;
    const H = isAgri ? Number(v.lonTongKg || 0) * Number(v.lonDonGiaKg || 0) : 0;
    return { A, B, C, D, E, F, G, H, total: A + B + C + D + E + F + G + H };
  }

  function calcTotalAmount(v) {
    return calcGroupTotals(v).A;
  }

  function submitToDirector(yearObj, lopId, actorName = "Giáo vụ") {
    const map = ensureVoucherState(yearObj);
    const v = map[lopId];
    if (!v) return { ok: false, message: "Không tìm thấy hồ sơ chứng từ của lớp!" };
    const nowStr = new Date().toLocaleString("vi-VN");
    const totals = calcGroupTotals(v);
    v.status = "cho_bgd_duyet";
    v.sentAt = nowStr;
    v.sentBy = actorName;
    v.history = v.history || [];
    v.history.unshift({
      action: "📤 Giáo vụ gửi trọn bộ Hồ sơ chứng từ lớp lên Ban Giám đốc kiểm duyệt",
      actor: actorName,
      note: `${v.maLop} • ${getDocsForSector(v.sector).length} biểu mẫu • Tổng chứng từ: ${fmtNum(totals.total)} đ`,
      time: nowStr
    });
    return { ok: true, voucher: v };
  }

  function directorApproveVoucher(yearObj, lopId, opts = {}) {
    const map = ensureVoucherState(yearObj);
    const v = map[lopId];
    if (!v) return { ok: false, message: "Không tìm thấy hồ sơ chứng từ!" };
    const nowStr = new Date().toLocaleString("vi-VN");
    v.status = "bgd_da_duyet";
    v.approvedBy = opts.actorName || "Ban Giám đốc";
    v.approvedAt = nowStr;
    v.approvalHash = opts.hash || ("CTD-" + Date.now().toString(16).slice(-8).toUpperCase());
    v.directorFeedback = opts.note || "Hồ sơ chứng từ đầy đủ, đúng định mức. Ban Giám đốc đồng ý duyệt ban hành để Giáo vụ tổ chức in ấn.";
    v.history = v.history || [];
    v.history.unshift({
      action: "✅ Ban Giám đốc duyệt đồng ý ban hành (Mở khóa In cho Giáo vụ)",
      actor: v.approvedBy,
      note: `Mã xác thực: ${v.approvalHash}`,
      time: nowStr
    });
    return { ok: true, voucher: v };
  }

  function directorReturnVoucher(yearObj, lopId, actorName = "Ban Giám đốc", reason = "") {
    const map = ensureVoucherState(yearObj);
    const v = map[lopId];
    if (!v) return { ok: false, message: "Không tìm thấy hồ sơ chứng từ!" };
    const cleanReason = String(reason || "").trim() || "Một số thông tin chứng từ / số tiền chưa khớp — đề nghị Giáo vụ rà soát sửa lại rồi gửi duyệt lại.";
    const nowStr = new Date().toLocaleString("vi-VN");
    v.status = "bgd_tra_sua";
    v.returnedBy = actorName;
    v.returnedAt = nowStr;
    v.directorFeedback = cleanReason;
    v.approvedBy = "";
    v.approvedAt = "";
    v.approvalHash = "";
    v.history = v.history || [];
    v.history.unshift({
      action: "↩️ Ban Giám đốc phản hồi sai sót & trả về Giáo vụ chỉnh sửa",
      actor: actorName,
      note: cleanReason,
      time: nowStr
    });
    return { ok: true, voucher: v };
  }

  function getDirectorVisibleVouchers(yearObj) {
    const map = ensureVoucherState(yearObj);
    return Object.values(map).filter(v => v && (v.status === "cho_bgd_duyet" || v.status === "bgd_da_duyet" || v.status === "bgd_tra_sua"));
  }

  // =========================================================================
  // RENDER CHUẨN A4 CHO ĐỦ 41 BIỂU MẪU (NHÓM A → H)
  // 100% DÙNG TÊN ĐƠN VỊ MỚI, GIÁM ĐỐC MỚI, KẾ TOÁN MỚI & NĂM 2026 TỪ CÀI ĐẶT!
  // =========================================================================
  function renderVoucherDocHtml(settings, lop, voucher, docKey, ignoreCustom = false, students = []) {
    if (!ignoreCustom && voucher && voucher.customDocHtml && voucher.customDocHtml[docKey]) {
      return voucher.customDocHtml[docKey];
    }
    if (!ignoreCustom && settings && settings.customVoucherForms && settings.customVoucherForms[docKey]) {
      const cf = settings.customVoucherForms[docKey];
      if (cf && cf.html) return cf.html;
    }

    const cq = String((settings && settings.coQuanChuQuan) || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const tenDV = String((settings && settings.tenDonVi) || "TRUNG TÂM GDNN - GDTX HOÀI ÂN").toUpperCase();
    const tenDVTitle = (settings && settings.tenDonVi) || "Trung tâm GDNN - GDTX Hoài Ân";
    const diaDanhKy = (settings && settings.diaDanhKy) || "Hoài Ân";
    const diaChiDV = (settings && settings.diaChiDonVi) || "Xã Hoài Ân, tỉnh Gia Lai";
    const dienThoaiDV = (settings && settings.dienThoaiDonVi) || "0567477477";
    const emailDV = (settings && settings.emailDonVi) || "ttgdnngdtxhoaian@gialai.edu.vn";
    const mstDV = (settings && settings.maSoThue) || "Đang cập nhật";
    const maQHNS = (settings && settings.maQHNS) || "1113225";

    const giamDoc = (settings && settings.giamDoc) || "Nguyễn Thanh Trực";
    const phoGD = (settings && settings.phoGiamDoc) || "Nguyễn Văn Tương";
    const keToan = (settings && settings.keToan) || "Lê Thị Phước";
    const giaoVu = (voucher && voucher.nguoiDeNghi) || (settings && settings.toTruongVPGV) || "Nguyễn Diệp An";
    const thuQuy = (settings && settings.toTruongVPGV) || "Nguyễn Diệp An";
    const gvLop = (lop && lop.giaoVienCN) || (settings && settings.giaoVienMacDinh) || "Huỳnh Khánh Nhi";

    const maLop = (lop && lop.maLop) || (voucher && voucher.maLop) || "TIAL.26.26";
    const nghe = (lop && lop.tenNgheVN) || (voucher && voucher.tenNgheVN) || "Kỹ năng sử dụng CNTT cơ bản";
    const trinhDo = (lop && lop.trinhDo) || (voucher && voucher.trinhDo) || "Sơ cấp bậc 1";
    const diaDiem = (lop && lop.diaDiem) || (voucher && voucher.diaDiem) || `${diaDanhKy}, tỉnh Gia Lai`;
    const siSo = (students && students.length) || Number((voucher && voucher.siSo) || (lop && lop.siSo) || 25);
    const boPhan = (voucher && voucher.boPhan) || "Bộ phận Giáo vụ – Văn phòng";
    const soQD = (voucher && voucher.soQDMoLop) || (lop && lop.soQDMoLop) || ".../QĐ-TTGDNN-GDTX";
    const soKH = (voucher && voucher.soKeHoach) || (lop && lop.soKeHoach) || ".../KH-TTGDNN-GDTX";
    const pKH = parseDateParts((voucher && voucher.ngayKeHoach) || (voucher && voucher.ngayQDMoLop));

    const pDX = parseDateParts(voucher && voucher.ngayLapDeXuat);
    const pDT = parseDateParts(voucher && voucher.ngayLapDuTru);
    const pTT = parseDateParts(voucher && voucher.ngayThanhToan);
    const pQD = parseDateParts(voucher && voucher.ngayQDMoLop);
    const tuNgayVN = fmtDateVN(voucher && voucher.tuNgay);
    const denNgayVN = fmtDateVN(voucher && voucher.denNgay);
    const totals = calcGroupTotals(voucher);
    const GAP = `<div style="height:46pt;"></div>`;

    const hdrND30 = (pDate, leftSo = "") => `
      <table class="no-border" style="width:100%;margin-bottom:6pt;text-align:center;">
        <tr>
          <td style="width:45%;vertical-align:top;">
            <div style="font-size:11.5pt;">${esc(cq)}</div>
            <div style="font-size:11.5pt;font-weight:bold;"><u>${esc(tenDV)}</u></div>
            ${leftSo ? `<div style="font-size:11.5pt;margin-top:4pt;">Số: ${esc(leftSo)}</div>` : ""}
          </td>
          <td style="width:55%;vertical-align:top;">
            <div style="font-size:11.5pt;font-weight:bold;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
            <div style="font-size:12pt;font-weight:bold;"><u>Độc lập - Tự do - Hạnh phúc</u></div>
            <div style="font-style:italic;font-size:11.5pt;margin-top:4pt;">${esc(diaDanhKy)}, ngày ${pDate.d} tháng ${pDate.m} năm ${pDate.y}</div>
          </td>
        </tr>
      </table>`;

    const renderBangKeDNTT = (noiDung, soHD, ngayHD, amount, pDate) => `
      <div style="font-weight:bold;font-size:12pt;">Đơn vị: ${esc(tenDVTitle)}</div>
      <div style="font-size:11.5pt;">Bộ phận: ${esc(boPhan)}</div>
      <div style="font-size:11.5pt;margin-bottom:8pt;">Mã đơn vị có QHNS: ${esc(maQHNS)}</div>
      <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:6pt 0 2pt 0;">BẢNG KÊ ĐỀ NGHỊ THANH TOÁN</h2>
      <div style="text-align:center;font-style:italic;">Ngày ${pDate.d} tháng ${pDate.m} năm ${pDate.y}</div>
      <div style="text-align:center;margin-bottom:4pt;">Số: ..........</div>
      <div style="text-align:right;font-size:11.5pt;margin-bottom:6pt;">Nợ: .......................<br/>Có: .......................</div>
      <p style="margin:3pt 0;">Họ tên người đề nghị thanh toán: <b>${esc(giaoVu)}</b></p>
      <p style="margin:3pt 0 8pt 0;">Nội dung công việc: ${noiDung}</p>
      <table style="font-size:11.5pt;margin:6pt 0;">
        <thead>
          <tr><th style="width:8%;">STT</th><th>Nội dung chi</th><th style="width:20%;">Số tiền (đ)</th><th style="width:16%;">Ghi chú</th></tr>
          <tr><td style="text-align:center;">A</td><td style="text-align:center;">B</td><td style="text-align:center;">1</td><td style="text-align:center;">2</td></tr>
        </thead>
        <tbody>
          <tr>
            <td style="text-align:center;">01</td>
            <td>Theo nội dung hóa đơn số: <b>${esc(soHD)}</b> ngày <b>${esc(ngayHD)}</b></td>
            <td style="text-align:right;font-weight:bold;">${fmtNum(amount)}</td>
            <td></td>
          </tr>
          <tr style="font-weight:bold;">
            <td></td><td style="text-align:center;">Tổng cộng</td><td style="text-align:right;">${fmtNum(amount)}</td><td></td>
          </tr>
        </tbody>
      </table>
      <p style="margin:4pt 0;">Kèm theo .......... chứng từ gốc.</p>
      <p style="margin:4pt 0;"><i>Số tiền đề nghị thanh toán (viết bằng chữ): <b>${esc(moneyWords(amount))}</b></i></p>
      <div style="text-align:right;font-style:italic;margin:6pt 0;">${esc(diaDanhKy)}, ngày ${pDate.d} tháng ${pDate.m} năm ${pDate.y}</div>
      <table class="no-border" style="margin-top:8pt;text-align:center;font-size:11.5pt;">
        <tr>
          <td style="width:25%;"><b>Người đề nghị<br/>thanh toán</b><br/><i>(Ký, họ tên)</i>${GAP}<b>${esc(giaoVu)}</b></td>
          <td style="width:25%;"><b>Kế toán<br/>thanh toán</b><br/><i>(Ký, họ tên)</i>${GAP}<b>${esc(keToan)}</b></td>
          <td style="width:25%;"><b>Kế toán trưởng</b><br/><i>(Ký, họ tên)</i>${GAP}<b>${esc(keToan)}</b></td>
          <td style="width:25%;"><b>Thủ trưởng đơn vị</b><br/><i>(Ký, họ tên)</i>${GAP}<b>${esc(giamDoc)}</b></td>
        </tr>
      </table>`;

    const renderGiayDNTT = (noiDung, amount, pDate, nguoiDN = giaoVu, boPhanDN = tenDVTitle, showC37 = false) => `
      <table class="no-border" style="width:100%;margin-bottom:8pt;">
        <tr>
          <td style="width:55%;vertical-align:top;">
            <div style="font-weight:bold;font-size:12pt;">Đơn vị: ${esc(tenDVTitle)}</div>
            <div style="font-size:11.5pt;">Bộ phận: ${esc(boPhan)}</div>
            <div style="font-size:11.5pt;">Mã đơn vị có quan hệ với ngân sách: ${esc(maQHNS)}</div>
          </td>
          <td style="width:45%;text-align:center;vertical-align:top;font-size:10.5pt;">
            ${showC37 ? `<b>Mẫu số: C37-HD</b><br/><i>(Ban hành theo Thông tư số 107/2017/TT-BTC<br/>ngày 10/10/2017 của Bộ Tài chính)</i>` : ""}
          </td>
        </tr>
      </table>
      <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 2pt 0;">GIẤY ĐỀ NGHỊ THANH TOÁN</h2>
      <div style="text-align:center;font-style:italic;margin-bottom:10pt;">Ngày ${pDate.d} tháng ${pDate.m} năm ${pDate.y}</div>
      <p style="text-indent:24pt;margin:4pt 0;"><b>Kính gửi:</b> Lãnh đạo ${esc(tenDVTitle)};</p>
      <p style="text-indent:24pt;margin:4pt 0;">Họ và tên người đề nghị thanh toán: <b>${esc(nguoiDN)}</b></p>
      <p style="text-indent:24pt;margin:4pt 0;">Bộ phận (hoặc địa chỉ): ${esc(boPhanDN)}</p>
      <p style="text-indent:24pt;margin:4pt 0;">Nội dung thanh toán: ${noiDung}</p>
      <p style="text-indent:24pt;margin:4pt 0;">Số tiền: <b>${fmtNum(amount)} đ</b></p>
      <p style="text-indent:24pt;margin:4pt 0;">Số tiền đề nghị thanh toán (viết bằng chữ): <i><b>${esc(moneyWords(amount))}</b></i></p>
      <p style="text-indent:24pt;margin:4pt 0;">(Kèm theo .......... chứng từ gốc)</p>
      <table class="no-border" style="margin-top:20pt;text-align:center;">
        <tr>
          <td style="width:33%;"><b>Người đề nghị thanh toán</b>${GAP}<b>${esc(nguoiDN)}</b></td>
          <td style="width:33%;"><b>Kế toán trưởng</b>${GAP}<b>${esc(keToan)}</b></td>
          <td style="width:34%;"><b>Thủ trưởng đơn vị</b>${GAP}<b>${esc(giamDoc)}</b></td>
        </tr>
      </table>`;

    const renderBangKeCK = (titleLines, personName, cccd, addr, stk, bank, amount, colLabel, pDate) => `
      ${hdrND30(pDate)}
      <h2 style="text-align:center;font-size:13.5pt;font-weight:bold;margin:8pt 0 3pt 0;">BẢNG KÊ THANH TOÁN TIỀN<br/>${titleLines}</h2>
      <div style="text-align:center;font-style:italic;margin-bottom:2pt;">Địa điểm đào tạo: ${esc(diaDiem)}</div>
      <div style="text-align:center;font-style:italic;margin-bottom:8pt;">Thời gian đào tạo: Từ ngày ${esc(tuNgayVN)} đến ngày ${esc(denNgayVN)}</div>
      <table style="font-size:11pt;margin:6pt 0;">
        <thead><tr>
          <th style="width:5%;">TT</th><th style="width:18%;">Họ và Tên</th><th style="width:14%;">Số CCCD</th>
          <th>Địa chỉ</th><th style="width:16%;">Số tài khoản</th><th style="width:16%;">${esc(colLabel)}</th><th style="width:9%;">Ghi chú</th>
        </tr></thead>
        <tbody>
          <tr>
            <td style="text-align:center;">1</td>
            <td><b>${esc(personName)}</b></td>
            <td style="text-align:center;">${esc(cccd)}</td>
            <td>${esc(addr)}</td>
            <td style="text-align:center;">${esc(stk)}<br/><i>(${esc(bank)})</i></td>
            <td style="text-align:right;font-weight:bold;">${fmtNum(amount)}</td>
            <td></td>
          </tr>
          <tr style="font-weight:bold;">
            <td colspan="5" style="text-align:center;">Tổng cộng</td>
            <td style="text-align:right;">${fmtNum(amount)}</td>
            <td></td>
          </tr>
        </tbody>
      </table>
      <p style="margin:6pt 0;"><b>Số tiền bằng chữ:</b> <i>${esc(moneyWords(amount))}</i></p>
      <table class="no-border" style="margin-top:14pt;text-align:center;">
        <tr>
          <td style="width:45%;"><b>Người lập</b>${GAP}<b>${esc(giaoVu)}</b></td>
          <td style="width:55%;"><i>${esc(diaDanhKy)}, ngày ${pDate.d} tháng ${pDate.m} năm ${pDate.y}</i><br/><b>GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td>
        </tr>
      </table>`;

    // ========================= NHÓM A: KHAI GIẢNG & VPP =========================
    const itemsA = (voucher && voucher.items && voucher.items.length) ? voucher.items : defaultVppItems(lop, siSo);

    if (docKey === "dx_kg_vpp") {
      return `${hdrND30(pDX)}
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 3pt 0;">ĐỀ XUẤT MUA SẮM</h2>
        <div style="text-align:center;font-weight:bold;">Phục vụ khai giảng; văn phòng phẩm, hồ sơ học nghề, phô tô giáo trình tài liệu</div>
        <div style="text-align:center;font-weight:bold;">cho lớp nghề ${esc(nghe)}; mã lớp ${esc(maLop)} năm ${pDX.y}</div>
        <div style="text-align:center;font-style:italic;margin-bottom:6pt;">Địa điểm: ${esc(diaDiem)}</div>
        <p style="text-align:center;font-weight:bold;margin:6pt 0;">Kính gửi: Lãnh đạo ${esc(tenDVTitle)}</p>
        <p style="text-indent:24pt;margin:3pt 0;">Căn cứ Quyết định số ${esc(soQD)} ngày ${pQD.d}/${pQD.m}/${pQD.y} của Giám đốc ${esc(tenDVTitle)} về việc mở lớp đào tạo nghề ${esc(nghe)}, trình độ ${esc(trinhDo)} năm ${pDX.y}; mã lớp: ${esc(maLop)};</p>
        <p style="text-indent:24pt;margin:3pt 0;">Căn cứ Quyết định số 3966/QĐ-UBND ngày 27/10/2023 về việc ban hành định mức chi phí đào tạo nghề trình độ sơ cấp và Dự toán kinh phí đào tạo lớp ${esc(maLop)} năm ${pDX.y};</p>
        <p style="text-indent:24pt;margin:3pt 0;">Căn cứ đề xuất của bộ phận chuyên môn, nay ${esc(boPhan)} lập đề xuất mua sắm phục vụ khai giảng, văn phòng phẩm, hồ sơ học nghề, phô tô giáo trình tài liệu cụ thể như sau:</p>
        <table style="margin:8pt 0;font-size:11.5pt;">
          <thead><tr><th style="width:7%;">STT</th><th>Tên hàng hóa, dịch vụ</th><th style="width:11%;">ĐVT</th><th style="width:10%;">SL</th><th style="width:16%;">Ghi chú</th></tr></thead>
          <tbody>${itemsA.map((it, i) => `<tr><td style="text-align:center;">${i + 1}</td><td>${esc(it.ten)}</td><td style="text-align:center;">${esc(it.dvt)}</td><td style="text-align:center;font-weight:bold;">${esc(it.sl)}</td><td>${esc(it.ghiChu || "")}</td></tr>`).join("")}</tbody>
        </table>
        <p style="text-indent:24pt;margin:6pt 0;">Rất mong được sự quan tâm của Lãnh đạo tạo điều kiện để Trung tâm có kinh phí thực hiện./.</p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr>
            <td style="width:33%;"><b>BP GIÁO VỤ</b>${GAP}<b>${esc(giaoVu)}</b></td>
            <td style="width:33%;"><b>BP CHUYÊN MÔN</b>${GAP}<b>${esc(phoGD)}</b></td>
            <td style="width:34%;"><b>PHÊ DUYỆT CỦA GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td>
          </tr>
        </table>`;
    }

    if (docKey === "dt_kg_vpp") {
      return `${hdrND30(pDT)}
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 3pt 0;">DỰ TRÙ KINH PHÍ</h2>
        <div style="text-align:center;font-weight:bold;">V/v xin kinh phí tổ chức khai giảng, mua văn phòng phẩm, hồ sơ học nghề, phô tô giáo trình tài liệu</div>
        <div style="text-align:center;font-weight:bold;">cho nghề ${esc(nghe)}, mã lớp ${esc(maLop)} năm ${pDT.y}</div>
        <div style="text-align:center;font-style:italic;margin-bottom:6pt;">Địa điểm: ${esc(diaDiem)}</div>
        <p style="text-align:center;font-weight:bold;margin:6pt 0;">Kính gửi: Lãnh đạo ${esc(tenDVTitle)}</p>
        <p style="text-indent:24pt;margin:3pt 0;">Căn cứ Quyết định số ${esc(soQD)} ngày ${pQD.d}/${pQD.m}/${pQD.y} về việc mở lớp đào tạo nghề ${esc(nghe)}, trình độ ${esc(trinhDo)} năm ${pDT.y}; mã lớp: ${esc(maLop)};</p>
        <p style="text-indent:24pt;margin:3pt 0;">Căn cứ Quyết định số 3966/QĐ-UBND ngày 27/10/2023 và Dự toán kinh phí đào tạo lớp ${esc(maLop)} năm ${pDT.y};</p>
        <p style="text-indent:24pt;margin:3pt 0;">Nay ${esc(boPhan)} lập dự trù mua sắm phục vụ khai giảng, văn phòng phẩm, hồ sơ học nghề, phô tô giáo trình tài liệu cụ thể như sau:</p>
        <table style="margin:8pt 0;font-size:11.5pt;">
          <thead><tr><th style="width:6%;">STT</th><th>Tên hàng hóa, dịch vụ</th><th style="width:10%;">ĐVT</th><th style="width:8%;">SL</th><th style="width:14%;">Đơn giá (đ)</th><th style="width:16%;">Thành tiền (đ)</th></tr></thead>
          <tbody>
            ${itemsA.map((it, i) => `<tr><td style="text-align:center;">${i + 1}</td><td>${esc(it.ten)}</td><td style="text-align:center;">${esc(it.dvt)}</td><td style="text-align:center;">${esc(it.sl)}</td><td style="text-align:right;">${fmtNum(it.donGia)}</td><td style="text-align:right;font-weight:bold;">${fmtNum(Number(it.sl || 0) * Number(it.donGia || 0))}</td></tr>`).join("")}
            <tr style="font-weight:bold;"><td colspan="5" style="text-align:center;">TỔNG CỘNG</td><td style="text-align:right;">${fmtNum(totals.A)}</td></tr>
          </tbody>
        </table>
        <p style="margin:4pt 0;"><b>Số tiền bằng chữ:</b> <i>${esc(moneyWords(totals.A))}</i></p>
        <p style="text-indent:24pt;margin:4pt 0;">Rất mong được sự quan tâm của Lãnh đạo và Bộ phận Kế toán tạo điều kiện để Trung tâm có kinh phí thực hiện./.</p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr>
            <td style="width:33%;"><b>BP GIÁO VỤ</b>${GAP}<b>${esc(giaoVu)}</b></td>
            <td style="width:33%;"><b>BP KẾ TOÁN</b>${GAP}<b>${esc(keToan)}</b></td>
            <td style="width:34%;"><b>PHÊ DUYỆT CỦA GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td>
          </tr>
        </table>`;
    }

    if (docKey === "bg_kg_vpp") {
      const vendors = [
        { name: "CỬA HÀNG TẠP HÓA - VPP TUYẾT TRINH", addr: "Thôn 9, xã An Lão, tỉnh Gia Lai", mst: "052177001316", phone: "0978653289", owner: "Nguyễn Thị Tuyết Sương", title: "PHIẾU BÁO GIÁ", prices: [6000, 8000, 10000, 400] },
        { name: "CỬA HÀNG THỊ THẬT", addr: "36 Nguyễn Lữ, xã An Lão, tỉnh Gia Lai", mst: "052182000847", phone: "0988664931", owner: "Trương Thị Thật", title: "BẢNG BÁO GIÁ", prices: [6500, 8500, 11000, 410] },
        { name: "CƠ SỞ LÝ VIỆT", addr: "Xã An Lão, tỉnh Gia Lai", mst: "052084000908", phone: "", owner: "Thái Lý Việt", title: "PHIẾU BÁO GIÁ", prices: [6500, 8500, 12000, 420] },
        { name: "CỬA HÀNG NGUYỄN THỊ VÂN", addr: "Xã An Lão, tỉnh Gia Lai", mst: "", phone: "0392099928", owner: "Nguyễn Thị Vân", title: "PHIẾU BÁO GIÁ", prices: [7000, 8500, 13000, 450] }
      ];
      const baseItems = [
        { ten: "Bút bi TL 027 xanh", dvt: "Cây" },
        { ten: "Tập / Vở 96 trang", dvt: "Quyển" },
        { ten: "Hồ sơ học nghề", dvt: "Bộ" },
        { ten: "Phô tô tài liệu giáo trình giảng dạy hai mặt chất liệu giấy A4 thái", dvt: "Trang" }
      ];
      return vendors.map((vd, vi) => `
        ${vi > 0 ? `<div class="page-break"></div>` : ""}
        <div style="text-align:center;font-weight:bold;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div style="text-align:center;font-weight:bold;"><u>Độc lập – Tự do – Hạnh phúc</u></div>
        <h2 style="text-align:center;font-size:13.5pt;font-weight:bold;margin:10pt 0 4pt 0;">${esc(vd.title)}</h2>
        <p style="text-align:center;font-style:italic;margin:3pt 0;"><b>Kính gửi:</b> Lãnh đạo ${esc(tenDVTitle)}</p>
        <div style="text-align:center;font-size:13.5pt;font-weight:bold;color:#1b4f8a;margin:6pt 0 2pt 0;">${esc(vd.name)}</div>
        <div style="text-align:center;font-size:11.5pt;">Địa chỉ: ${esc(vd.addr)}${vd.mst ? ` • MST: ${esc(vd.mst)}` : ""}${vd.phone ? ` • ĐT: ${esc(vd.phone)}` : ""}</div>
        <p style="margin:8pt 0 4pt 0;">Cơ sở chúng tôi xin trân trọng báo giá các mặt hàng hóa, dịch vụ phục vụ lớp <b>${esc(maLop)}</b> — nghề <b>${esc(nghe)}</b> như sau:</p>
        <table style="font-size:11.5pt;margin:6pt 0;">
          <thead><tr><th style="width:8%;">STT</th><th>Tên hàng hóa, dịch vụ</th><th style="width:14%;">ĐVT</th><th style="width:20%;">Đơn giá (VNĐ)</th></tr></thead>
          <tbody>${baseItems.map((bi, idx) => `<tr><td style="text-align:center;">${idx + 1}</td><td>${esc(bi.ten)}</td><td style="text-align:center;">${esc(bi.dvt)}</td><td style="text-align:right;font-weight:bold;">${fmtNum(vd.prices[idx])}</td></tr>`).join("")}</tbody>
        </table>
        <p style="font-size:11.5pt;"><b>Ghi chú:</b> Đơn giá đã bao gồm thuế VAT và chi phí vận chuyển./.</p>
        <table class="no-border" style="margin-top:12pt;"><tr><td style="width:52%;"></td><td style="width:48%;text-align:center;"><i>${esc(diaDanhKy)}, ngày ${pDX.d} tháng ${pDX.m} năm ${pDX.y}</i><br/><b>CHỦ CỬA HÀNG</b>${GAP}<b>${esc(vd.owner)}</b></td></tr></table>`).join("");
    }

    if (docKey === "ds_kn_vpp") {
      const sortedSt = (window.GDNN_RAW_CONVERTER && window.GDNN_RAW_CONVERTER.sortStudentsVietnameseABC)
        ? window.GDNN_RAW_CONVERTER.sortStudentsVietnameseABC(students || []) : (students || []);
      const rowList = sortedSt.length ? sortedSt : Array.from({ length: Math.min(siSo, 10) }, (_, i) => ({ hoDem: "Học viên", ten: `Số ${i + 1}`, ngaySinh: "", cccd: "" }));
      return `${hdrND30(pDX)}
        <h2 style="text-align:center;font-size:13pt;font-weight:bold;margin:6pt 0 6pt 0;">DANH SÁCH HỌC VIÊN LỚP NGHỀ ${esc(nghe.toUpperCase())}, MÃ LỚP: ${esc(maLop)}<br/>NHẬN VĂN PHÒNG PHẨM, HỒ SƠ HỌC NGHỀ, GIÁO TRÌNH TÀI LIỆU — NĂM ${pDX.y}</h2>
        <table style="font-size:10.5pt;">
          <thead>
            <tr>
              <th rowspan="2" style="width:5%;">STT</th>
              <th rowspan="2" colspan="2">Họ và tên người nhận</th>
              <th rowspan="2" style="width:11%;">Ngày sinh</th>
              <th rowspan="2" style="width:13%;">Số CCCD</th>
              <th colspan="4">NỘI DUNG</th>
              <th rowspan="2" style="width:14%;">KÝ NHẬN<br/>(Ghi rõ họ tên)</th>
            </tr>
            <tr><th>Bút bi TL<br/>(Cây)</th><th>Vở 96T<br/>(Quyển)</th><th>Hồ sơ<br/>(Bộ)</th><th>Giáo trình<br/>(Tập)</th></tr>
          </thead>
          <tbody>
            ${rowList.map((s, i) => `<tr>
              <td style="text-align:center;">${i + 1}</td>
              <td>${esc(s.hoDem || "")}</td><td><b>${esc(s.ten || "")}</b></td>
              <td style="text-align:center;">${esc(s.ngaySinh || "")}</td>
              <td style="text-align:center;">${esc(s.cccd || "")}</td>
              <td style="text-align:center;">1</td><td style="text-align:center;">1</td><td style="text-align:center;">1</td><td style="text-align:center;">1</td>
              <td></td>
            </tr>`).join("")}
            <tr style="font-weight:bold;">
              <td colspan="5" style="text-align:center;">Tổng cộng (${rowList.length} học viên)</td>
              <td style="text-align:center;">${rowList.length}</td><td style="text-align:center;">${rowList.length}</td><td style="text-align:center;">${rowList.length}</td><td style="text-align:center;">${rowList.length}</td>
              <td></td>
            </tr>
          </tbody>
        </table>
        <table class="no-border" style="margin-top:12pt;text-align:center;">
          <tr>
            <td style="width:45%;"><b>Người lập</b>${GAP}<b>${esc(giaoVu)}</b></td>
            <td style="width:55%;"><i>${esc(diaDanhKy)}, ngày ${pDX.d} tháng ${pDX.m} năm ${pDX.y}</i><br/><b>GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td>
          </tr>
        </table>`;
    }

    if (docKey === "bk_dntt_vpp") {
      return renderBangKeDNTT(`Thanh toán tiền tổ chức khai giảng, mua văn phòng phẩm, hồ sơ học nghề, phô tô giáo trình tài liệu cho nghề <b>${esc(nghe)}</b>; mã lớp <b>${esc(maLop)}</b>.`, voucher.soHoaDon || "30", fmtDateVN(voucher.ngayHoaDon), totals.A, pTT);
    }

    if (docKey === "gdntt_kg_vpp") {
      return renderGiayDNTT(`Thanh toán tiền tổ chức khai giảng, mua văn phòng phẩm, hồ sơ học nghề, phô tô giáo trình tài liệu cho nghề <b>${esc(nghe)}</b>; mã lớp <b>${esc(maLop)}</b>.`, totals.A, pTT);
    }

    // ========================= NHÓM B: BẾ GIẢNG & IN CHỨNG CHỈ =========================
    const inCCSL = Number((voucher && voucher.inCCSoLuong) || siSo);
    const inCCDG = Number((voucher && voucher.inCCDonGia) || 50000);
    const phoiDesc = `In chứng chỉ nghề theo phôi mẫu chứng chỉ sơ cấp: Gồm hai mặt có kích thước 190 mm × 135 mm chất liệu giấy tốt. Mặt trước nền màu đỏ, có hình Quốc huy, chữ in màu vàng; Mặt sau nền màu trắng, hoa văn trống đồng màu vàng nhạt, chữ in màu đen, riêng dòng chữ "CHỨNG CHỈ SƠ CẤP" màu đỏ, kiểu chữ Times New Roman, in hoa, đậm.`;

    if (docKey === "dt_bg_incc") {
      return `${hdrND30(pTT)}
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 3pt 0;">DỰ TRÙ KINH PHÍ</h2>
        <div style="text-align:center;font-weight:bold;">V/v xin kinh phí bế giảng và in chứng chỉ nghề cho lớp nghề ${esc(nghe)} trình độ ${esc(trinhDo)}</div>
        <div style="text-align:center;font-weight:bold;">Mã lớp: ${esc(maLop)} — Năm ${pTT.y}</div>
        <div style="text-align:center;font-style:italic;margin-bottom:6pt;">Địa điểm: ${esc(diaDiem)}</div>
        <p style="text-align:center;font-weight:bold;margin:6pt 0;">Kính gửi: Lãnh đạo ${esc(tenDVTitle)}</p>
        <p style="text-indent:24pt;margin:3pt 0;">Căn cứ Quyết định số ${esc(soQD)} ngày ${pQD.d}/${pQD.m}/${pQD.y} về việc mở lớp đào tạo nghề ${esc(nghe)}, mã lớp: ${esc(maLop)};</p>
        <p style="text-indent:24pt;margin:3pt 0;">Căn cứ Quyết định số 3966/QĐ-UBND ngày 27/10/2023 và Kế hoạch số ${esc(soKH)} ngày ${pKH.d}/${pKH.m}/${pKH.y} của ${esc(tenDVTitle)};</p>
        <p style="text-indent:24pt;margin:3pt 0;">Để phục vụ tốt công tác chuẩn bị bế giảng và cấp phát chứng chỉ, nay ${esc(boPhan)} lập dự trù kinh phí cụ thể như sau:</p>
        <table style="margin:8pt 0;font-size:11.5pt;">
          <thead><tr><th style="width:6%;">STT</th><th>Tên hàng hóa, dịch vụ</th><th style="width:10%;">ĐVT</th><th style="width:9%;">SL</th><th style="width:14%;">Đơn giá (đ)</th><th style="width:16%;">Thành tiền (đ)</th></tr></thead>
          <tbody>
            <tr><td style="text-align:center;">1</td><td>${esc(phoiDesc)}</td><td style="text-align:center;">Cái</td><td style="text-align:center;">${inCCSL}</td><td style="text-align:right;">${fmtNum(inCCDG)}</td><td style="text-align:right;font-weight:bold;">${fmtNum(totals.B)}</td></tr>
            <tr style="font-weight:bold;"><td colspan="5" style="text-align:center;">Tổng cộng</td><td style="text-align:right;">${fmtNum(totals.B)}</td></tr>
          </tbody>
        </table>
        <p style="margin:4pt 0;"><b>Bằng chữ:</b> <i>${esc(moneyWords(totals.B))}</i></p>
        <p style="text-indent:24pt;margin:4pt 0;">Rất mong được sự quan tâm của Lãnh đạo và Bộ phận Kế toán tạo điều kiện để Trung tâm có kinh phí thực hiện./.</p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr>
            <td style="width:33%;"><b>BP GIÁO VỤ</b>${GAP}<b>${esc(giaoVu)}</b></td>
            <td style="width:33%;"><b>BP KẾ TOÁN</b>${GAP}<b>${esc(keToan)}</b></td>
            <td style="width:34%;"><b>PHÊ DUYỆT CỦA GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td>
          </tr>
        </table>`;
    }

    if (docKey === "bg_bg_incc") {
      const vendorsBG = [
        { name: "CƠ SỞ CẨM NHUNG", addr: "Thôn Xuân Phong Bắc, xã An Hòa, tỉnh Gia Lai", mst: "0521830010", phone: "0386024430", owner: "Văn Thị Cẩm Nhung", price: inCCDG },
        { name: "CƠ SỞ MAI MINH", addr: "Xã An Hòa, tỉnh Gia Lai", mst: "", phone: "0866714990", owner: "Nguyễn Thành Vũ", price: inCCDG + 2000 },
        { name: "CỬA HÀNG NHUNG SÂM", addr: "Xã An Hòa, tỉnh Gia Lai", mst: "", phone: "0387220842", owner: "Văn Thị Nhung Sâm", price: inCCDG + 5000 },
        { name: "CỬA HÀNG TRƯƠNG THỊ THẬT", addr: "Xã An Lão, tỉnh Gia Lai", mst: "052182000847", phone: "0988664931", owner: "Trương Thị Thật", price: inCCDG + 7000 }
      ];
      return vendorsBG.map((vd, vi) => `
        ${vi > 0 ? `<div class="page-break"></div>` : ""}
        <div style="text-align:center;font-weight:bold;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div style="text-align:center;font-weight:bold;"><u>Độc lập – Tự do – Hạnh phúc</u></div>
        <h2 style="text-align:center;font-size:13.5pt;font-weight:bold;margin:10pt 0 4pt 0;">BẢNG BÁO GIÁ</h2>
        <p style="text-align:center;font-style:italic;"><b>Kính gửi:</b> Lãnh đạo ${esc(tenDVTitle)}</p>
        <div style="text-align:center;font-size:13.5pt;font-weight:bold;color:#1b4f8a;margin:6pt 0 2pt 0;">${esc(vd.name)}</div>
        <div style="text-align:center;font-size:11.5pt;">Địa chỉ: ${esc(vd.addr)}${vd.mst ? ` • MST: ${esc(vd.mst)}` : ""}${vd.phone ? ` • ĐT: ${esc(vd.phone)}` : ""}</div>
        <p style="margin:8pt 0 4pt 0;">Cơ sở chúng tôi xin trân trọng gửi bảng báo giá dịch vụ in phôi chứng chỉ sơ cấp (phục vụ lớp <b>${esc(maLop)}</b>) cụ thể như sau:</p>
        <table style="font-size:11.5pt;margin:6pt 0;">
          <thead><tr><th style="width:7%;">STT</th><th>Tên hàng hóa, dịch vụ</th><th style="width:11%;">ĐVT</th><th style="width:10%;">SL</th><th style="width:18%;">Đơn giá (VNĐ)</th></tr></thead>
          <tbody><tr><td style="text-align:center;">1</td><td>${esc(phoiDesc)}</td><td style="text-align:center;">Cái</td><td style="text-align:center;">1</td><td style="text-align:right;font-weight:bold;">${fmtNum(vd.price)}</td></tr></tbody>
        </table>
        <p style="font-size:11.5pt;"><b>Ghi chú:</b> Giá trên đã bao gồm thuế VAT và chi phí vận chuyển. Cam kết bàn giao trong vòng 07 ngày kể từ ngày ký hợp đồng./.</p>
        <table class="no-border" style="margin-top:12pt;"><tr><td style="width:52%;"></td><td style="width:48%;text-align:center;"><i>${esc(diaDanhKy)}, ngày ${pTT.d} tháng ${pTT.m} năm ${pTT.y}</i><br/><b>CHỦ CƠ SỞ</b>${GAP}<b>${esc(vd.owner)}</b></td></tr></table>`).join("");
    }

    if (docKey === "bk_dntt_bg") {
      return renderBangKeDNTT(`Thanh toán tiền tổ chức bế giảng và in chứng chỉ nghề cho lớp nghề <b>${esc(nghe)}</b>; mã lớp <b>${esc(maLop)}</b>.`, voucher.inCCSoHD || "235", fmtDateVN(voucher.inCCNgayHD), totals.B, pTT);
    }

    if (docKey === "gdntt_bg_incc") {
      return renderGiayDNTT(`Thanh toán tiền tổ chức bế giảng và in chứng chỉ nghề cho lớp nghề <b>${esc(nghe)}</b>; mã lớp <b>${esc(maLop)}</b>.`, totals.B, pTT);
    }

    // ========================= NHÓM C: THUÊ ĐỊA ĐIỂM HỌC =========================
    if (docKey === "dt_thue_dd") {
      return `${hdrND30(pDX)}
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 3pt 0;">BẢNG DỰ TRÙ KINH PHÍ</h2>
        <div style="text-align:center;font-weight:bold;">Thuê địa điểm học cho nghề ${esc(nghe)} trình độ ${esc(trinhDo)} — Năm ${pDX.y}</div>
        <div style="text-align:center;font-style:italic;margin-bottom:6pt;">Mã lớp: ${esc(maLop)}; Địa điểm: ${esc(diaDiem)}</div>
        <p style="text-align:center;font-weight:bold;margin:6pt 0;">Kính gửi: Lãnh đạo ${esc(tenDVTitle)}</p>
        <p style="text-indent:24pt;margin:3pt 0;">Căn cứ Quyết định số ${esc(soQD)} ngày ${pQD.d}/${pQD.m}/${pQD.y} về việc mở lớp đào tạo nghề ${esc(nghe)}, mã lớp: ${esc(maLop)} và Dự toán kinh phí đào tạo lớp ${esc(maLop)} năm ${pDX.y};</p>
        <p style="text-indent:24pt;margin:3pt 0;">Theo nhu cầu thực tế chuẩn bị mở lớp, nay ${esc(boPhan)} lập dự trù kinh phí thuê địa điểm học cụ thể như sau:</p>
        <table style="margin:8pt 0;font-size:11.5pt;">
          <thead><tr><th style="width:8%;">STT</th><th>Tên hàng hóa, dịch vụ</th><th style="width:14%;">ĐVT</th><th style="width:12%;">Số lượng</th><th style="width:20%;">Thành tiền (đ)</th></tr></thead>
          <tbody>
            <tr><td style="text-align:center;">1</td><td>Thuê địa điểm học tại ${esc(diaDiem)}</td><td style="text-align:center;">Tháng</td><td style="text-align:center;">${Number(voucher.ddSoThang || 3)}</td><td style="text-align:right;font-weight:bold;">${fmtNum(totals.C)}</td></tr>
            <tr style="font-weight:bold;"><td colspan="4" style="text-align:center;">Tổng cộng</td><td style="text-align:right;">${fmtNum(totals.C)}</td></tr>
          </tbody>
        </table>
        <p style="margin:4pt 0;"><b>Bằng chữ:</b> <i>${esc(moneyWords(totals.C))}</i></p>
        <p style="text-indent:24pt;margin:4pt 0;">Rất mong được sự quan tâm của Lãnh đạo và Bộ phận Kế toán tạo điều kiện để Trung tâm có kinh phí thực hiện./.</p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr>
            <td style="width:33%;"><b>BP GIÁO VỤ</b>${GAP}<b>${esc(giaoVu)}</b></td>
            <td style="width:33%;"><b>BP KẾ TOÁN</b>${GAP}<b>${esc(keToan)}</b></td>
            <td style="width:34%;"><b>PHÊ DUYỆT CỦA GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td>
          </tr>
        </table>`;
    }

    if (docKey === "hd_thue_dd") {
      return `${hdrND30(pDX, voucher.ddSoHD || `08/TĐĐ-${pDX.y}`)}
        <h2 style="text-align:center;font-size:13.5pt;font-weight:bold;margin:6pt 0 2pt 0;">HỢP ĐỒNG THUÊ ĐỊA ĐIỂM HỌC</h2>
        <div style="text-align:center;font-weight:bold;font-style:italic;margin-bottom:8pt;">Để đào tạo nghề ${esc(nghe)} — Mã lớp: ${esc(maLop)} — Năm ${pDX.y}</div>
        <p style="text-indent:20pt;margin:2pt 0;">Căn cứ Bộ Luật Dân sự số 91/2015/QH13; Quyết định số 3966/QĐ-UBND ngày 27/10/2023; Quyết định mở lớp số ${esc(soQD)} ngày ${pQD.d}/${pQD.m}/${pQD.y} và Dự toán kinh phí đào tạo lớp ${esc(maLop)} năm ${pDX.y};</p>
        <p style="text-indent:20pt;margin:4pt 0;">Hôm nay, ngày ${pDX.d} tháng ${pDX.m} năm ${pDX.y}, tại ${esc(diaDiem)}, chúng tôi gồm:</p>
        <p style="margin:3pt 0;"><b><u>Bên A: Bên cho thuê</u></b><br/>
        Đại diện ông/bà: <b>${esc(voucher.ddBenATen)}</b> &nbsp;&nbsp; Sinh ngày: ${esc(voucher.ddBenANgaySinh)} &nbsp;&nbsp; Chức vụ: ${esc(voucher.ddBenAChucVu)}<br/>
        Địa chỉ: ${esc(diaDiem)} • Số CCCD: ${esc(voucher.ddBenACCCD)} (Cấp ngày: ${esc(voucher.ddBenANgayCap)}) • SĐT: ${esc(voucher.ddBenASDT)}<br/>
        Số tài khoản: <b>${esc(voucher.ddBenASTK)}</b> tại Ngân hàng ${esc(voucher.ddBenANganHang)}</p>
        <p style="margin:4pt 0;"><b><u>Bên B: ${esc(tenDVTitle)}</u></b><br/>
        Đại diện ông: <b>${esc(giamDoc)}</b> — Chức vụ: Giám đốc; Ông/Bà: <b>${esc(giaoVu)}</b> — Giáo vụ; Bà: <b>${esc(keToan)}</b> — Kế toán<br/>
        Địa chỉ: ${esc(diaChiDV)} • ĐT: ${esc(dienThoaiDV)} • MST: ${esc(mstDV)} • Mã ĐVQHNS: ${esc(maQHNS)}</p>
        <p style="margin:4pt 0;"><b>Điều 1. Nội dung hợp đồng:</b> Bên A cho Bên B thuê địa điểm dạy học tại ${esc(diaDiem)} phục vụ đào tạo nghề <b>${esc(nghe)}</b>, mã lớp <b>${esc(maLop)}</b> năm ${pDX.y}, sĩ số <b>${siSo} học viên</b>.</p>
        <p style="margin:4pt 0;"><b>Điều 2. Quyền và trách nhiệm:</b> Bên A bố trí địa điểm đủ ${siSo} chỗ ngồi, có điện, nước, ánh sáng, vệ sinh sạch sẽ; Bên B bố trí trang thiết bị giảng dạy, quản lý lớp và thanh toán tiền thuê đúng thỏa thuận.</p>
        <p style="margin:4pt 0;"><b>Điều 3. Giá cả &amp; thanh toán:</b> Khoán chi <b>${fmtNum(totals.C)} đồng/khóa học</b> (<i>Bằng chữ: ${esc(moneyWords(totals.C))}</i>). Thanh toán bằng chuyển khoản hoặc tiền mặt một lần sau khi kết thúc lớp và ký biên bản thanh lý.</p>
        <p style="margin:4pt 0;"><b>Điều 4. Thời gian thực hiện:</b> ${Number(voucher.ddSoThang || 3)} tháng, từ ngày ${esc(tuNgayVN)} đến ngày ${esc(denNgayVN)}.</p>
        <p style="margin:4pt 0;"><b>Điều 5. Hiệu lực:</b> Hợp đồng lập thành 03 bản có giá trị pháp lý như nhau, Bên A giữ 01 bản, Bên B giữ 02 bản./.</p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr><td style="width:50%;"><b>ĐẠI DIỆN BÊN A</b>${GAP}<b>${esc(voucher.ddBenATen)}</b></td><td style="width:50%;"><b>ĐẠI DIỆN BÊN B — GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td></tr>
        </table>
        <div class="page-break"></div>
        ${hdrND30(pTT)}
        <h2 style="text-align:center;font-size:13.5pt;font-weight:bold;margin:8pt 0 3pt 0;">BIÊN BẢN THANH LÝ HỢP ĐỒNG</h2>
        <div style="text-align:center;font-weight:bold;font-style:italic;margin-bottom:8pt;">Về việc thuê địa điểm học để đào tạo nghề ${esc(nghe)} — Mã lớp: ${esc(maLop)} — Năm ${pTT.y}</div>
        <p style="text-indent:20pt;margin:4pt 0;">Hôm nay, ngày ${pTT.d} tháng ${pTT.m} năm ${pTT.y}, tại ${esc(diaDiem)}, Bên A (<b>${esc(voucher.ddBenATen)}</b> — CCCD: ${esc(voucher.ddBenACCCD)} — STK: ${esc(voucher.ddBenASTK)} ${esc(voucher.ddBenANganHang)}) và Bên B (<b>${esc(tenDVTitle)}</b> — Giám đốc <b>${esc(giamDoc)}</b>) thống nhất thanh lý Hợp đồng số <b>${esc(voucher.ddSoHD)}</b> ngày ${pDX.d}/${pDX.m}/${pDX.y}:</p>
        <p style="text-indent:20pt;margin:4pt 0;">Hai bên đã thực hiện đầy đủ các điều khoản hợp đồng. Giá trị hợp đồng thực hiện: <b>${fmtNum(totals.C)} đồng</b> (<i>Bằng chữ: ${esc(moneyWords(totals.C))}</i>). Số tiền phạt vi phạm: 0 đồng. Bên B thanh toán chuyển khoản hoặc tiền mặt một lần cho Bên A đủ số tiền nêu trên.</p>
        <p style="text-indent:20pt;margin:4pt 0;">Biên bản nghiệm thu và thanh lý được lập thành 03 bản có giá trị như nhau, Bên A giữ 01 bản, Bên B giữ 02 bản./.</p>
        <table class="no-border" style="margin-top:16pt;text-align:center;">
          <tr><td style="width:50%;"><b>ĐẠI DIỆN BÊN A</b>${GAP}<b>${esc(voucher.ddBenATen)}</b></td><td style="width:50%;"><b>ĐẠI DIỆN BÊN B — GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td></tr>
        </table>`;
    }

    if (docKey === "bk_thue_dd") {
      return renderBangKeCK(`THUÊ ĐỊA ĐIỂM HỌC NGHỀ ${esc(nghe.toUpperCase())}<br/>MÃ LỚP ${esc(maLop)} — NĂM ${pTT.y}`, voucher.ddBenATen, voucher.ddBenACCCD, diaDiem, voucher.ddBenASTK, voucher.ddBenANganHang, totals.C, "Tổng tiền thuê/khóa", pTT);
    }

    if (docKey === "gdntt_thue_dd") {
      return renderGiayDNTT(`Thanh toán tiền thuê địa điểm học cho nghề <b>${esc(nghe)}</b> trình độ ${esc(trinhDo)}; mã lớp <b>${esc(maLop)}</b>.`, totals.C, pTT);
    }

    // ========================= NHÓM D: VẬT TƯ, NVL & PHÔI LIỆU =========================
    const nvlItems = (voucher && voucher.nvlItems && voucher.nvlItems.length) ? voucher.nvlItems : defaultNvlItems(lop, siSo);

    if (docKey === "dx_nvl") {
      return `${hdrND30(pDX)}
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 2pt 0;">ĐỀ XUẤT MUA SẮM<br/>VẬT TƯ, NGUYÊN VẬT LIỆU, PHÔI LIỆU</h2>
        <div style="text-align:center;font-weight:bold;">NGHỀ ${esc(nghe.toUpperCase())} — TRÌNH ĐỘ ${esc(trinhDo.toUpperCase())}</div>
        <div style="text-align:center;font-style:italic;margin-bottom:6pt;">Mã lớp: ${esc(maLop)}; Địa điểm: ${esc(diaDiem)}</div>
        <p style="text-align:center;font-weight:bold;margin:6pt 0;">Kính gửi: Lãnh đạo ${esc(tenDVTitle)}</p>
        <p style="text-indent:24pt;margin:3pt 0;">Căn cứ Quyết định số ${esc(soQD)} ngày ${pQD.d}/${pQD.m}/${pQD.y}, Quyết định số 3966/QĐ-UBND ngày 27/10/2023 và Dự toán kinh phí lớp ${esc(maLop)} năm ${pDX.y};</p>
        <p style="text-indent:24pt;margin:3pt 0;">Nhằm bảo đảm điều kiện thực hành nghề ${esc(nghe)} cho ${siSo} học viên, Giáo viên chủ nhiệm lớp ${esc(maLop)} đề nghị Lãnh đạo cho mua sắm danh mục vật tư, nguyên vật liệu, phôi liệu cụ thể như sau:</p>
        <table style="margin:8pt 0;font-size:11.5pt;">
          <thead><tr><th style="width:7%;">STT</th><th>Tên vật tư</th><th style="width:12%;">ĐVT</th><th style="width:12%;">Số lượng</th><th style="width:16%;">Ghi chú</th></tr></thead>
          <tbody>${nvlItems.map((it, i) => `<tr><td style="text-align:center;">${i + 1}</td><td>${esc(it.ten)}</td><td style="text-align:center;">${esc(it.dvt)}</td><td style="text-align:center;font-weight:bold;">${esc(it.sl)}</td><td>${esc(it.ghiChu || "")}</td></tr>`).join("")}</tbody>
        </table>
        <p style="text-indent:24pt;margin:6pt 0;">Kính trình Lãnh đạo ${esc(tenDVTitle)} quan tâm giải quyết./.</p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr>
            <td style="width:50%;"><b>NGƯỜI ĐỀ XUẤT</b>${GAP}<b>${esc(gvLop)}</b></td>
            <td style="width:50%;"><b>PHÊ DUYỆT BP CHUYÊN MÔN<br/>PHÓ GIÁM ĐỐC</b>${GAP}<b>${esc(phoGD)}</b></td>
          </tr>
        </table>`;
    }

    if (docKey === "dt_nvl") {
      return `${hdrND30(pDT)}
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 2pt 0;">BẢNG DỰ TRÙ KINH PHÍ<br/>VẬT TƯ, NGUYÊN VẬT LIỆU, PHÔI LIỆU</h2>
        <div style="text-align:center;font-weight:bold;">NGHỀ ${esc(nghe.toUpperCase())} — MÃ LỚP: ${esc(maLop)} — NĂM ${pDT.y}</div>
        <div style="text-align:center;font-style:italic;margin-bottom:6pt;">Địa điểm: ${esc(diaDiem)} (${siSo} học viên)</div>
        <p style="text-align:center;font-weight:bold;margin:6pt 0;">Kính gửi: Lãnh đạo ${esc(tenDVTitle)}</p>
        <p style="text-indent:24pt;margin:3pt 0;">Căn cứ Quyết định số ${esc(soQD)} ngày ${pQD.d}/${pQD.m}/${pQD.y}, Quyết định số 3966/QĐ-UBND ngày 27/10/2023 và đề nghị của Giáo viên chủ nhiệm lớp ${esc(maLop)}, nay ${esc(boPhan)} lập dự trù kinh phí mua sắm vật tư, NVL, phôi liệu cụ thể như sau:</p>
        <table style="margin:8pt 0;font-size:11pt;">
          <thead><tr><th style="width:6%;">STT</th><th>Tên vật tư</th><th style="width:9%;">ĐVT</th><th style="width:11%;">Định mức/HV</th><th style="width:12%;">Đơn giá (đ)</th><th style="width:8%;">Sĩ số</th><th style="width:10%;">SL mua</th><th style="width:15%;">Thành tiền (đ)</th></tr></thead>
          <tbody>
            ${nvlItems.map((it, i) => `<tr><td style="text-align:center;">${i + 1}</td><td>${esc(it.ten)}</td><td style="text-align:center;">${esc(it.dvt)}</td><td style="text-align:center;">${esc(it.dinhMucHV || "")}</td><td style="text-align:right;">${fmtNum(it.donGia)}</td><td style="text-align:center;">${siSo}</td><td style="text-align:center;font-weight:bold;">${esc(it.sl)}</td><td style="text-align:right;font-weight:bold;">${fmtNum(Number(it.sl || 0) * Number(it.donGia || 0))}</td></tr>`).join("")}
            <tr style="font-weight:bold;"><td colspan="7" style="text-align:center;">Tổng cộng</td><td style="text-align:right;">${fmtNum(totals.D)}</td></tr>
          </tbody>
        </table>
        <p style="margin:4pt 0;"><b>Bằng chữ:</b> <i>${esc(moneyWords(totals.D))}</i></p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr>
            <td style="width:33%;"><b>BP GIÁO VỤ</b>${GAP}<b>${esc(giaoVu)}</b></td>
            <td style="width:33%;"><b>BP KẾ TOÁN</b>${GAP}<b>${esc(keToan)}</b></td>
            <td style="width:34%;"><b>PHÊ DUYỆT CỦA GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td>
          </tr>
        </table>`;
    }

    if (docKey === "bg_nvl") {
      const nvlVendors = [
        { name: voucher.nvlNhaCC || "CỬA HÀNG KHÁNH NGÂN COMPUTER", addr: voucher.nvlDiaChi || "Thôn 2, xã An Lão, tỉnh Gia Lai", mst: voucher.nvlMST || "052090009299", phone: voucher.nvlSDT || "0961479943", owner: voucher.nvlDaiDien || "Lê Lực", mul: 1.00 },
        { name: "TRUNG TÂM TIN HỌC – THIẾT BỊ VP HOÀNG VŨ", addr: "Xã An Hòa, tỉnh Gia Lai", mst: "052085001051", phone: "", owner: "Triệu Vũ", mul: 1.05 },
        { name: "CỬA HÀNG MINH TUẤN", addr: "Xã An Lão, tỉnh Gia Lai", mst: "", phone: "", owner: "Phạm Minh Tuấn", mul: 1.08 },
        { name: "CỬA HÀNG ANH THƯ", addr: "Xã An Lão, tỉnh Gia Lai", mst: "", phone: "", owner: "Nguyễn Anh Thư", mul: 1.12 }
      ];
      return nvlVendors.map((vd, vi) => `
        ${vi > 0 ? `<div class="page-break"></div>` : ""}
        <div style="text-align:center;font-weight:bold;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div style="text-align:center;font-weight:bold;"><u>Độc lập – Tự do – Hạnh phúc</u></div>
        <h2 style="text-align:center;font-size:13.5pt;font-weight:bold;margin:10pt 0 4pt 0;">BẢNG BÁO GIÁ VẬT TƯ, NGUYÊN VẬT LIỆU</h2>
        <p style="text-align:center;font-style:italic;"><b>Kính gửi:</b> Lãnh đạo ${esc(tenDVTitle)}</p>
        <div style="text-align:center;font-size:13.5pt;font-weight:bold;color:#1b4f8a;margin:6pt 0 2pt 0;">${esc(vd.name)}</div>
        <div style="text-align:center;font-size:11.5pt;">Địa chỉ: ${esc(vd.addr)}${vd.mst ? ` • MST: ${esc(vd.mst)}` : ""}${vd.phone ? ` • ĐT: ${esc(vd.phone)}` : ""}</div>
        <p style="margin:8pt 0 4pt 0;">Chúng tôi xin trân trọng báo giá các mặt hàng vật tư, NVL phục vụ lớp <b>${esc(maLop)}</b> (${esc(nghe)}) như sau:</p>
        <table style="font-size:11.5pt;margin:6pt 0;">
          <thead><tr><th style="width:7%;">STT</th><th>Tên hàng hóa, dịch vụ</th><th style="width:12%;">ĐVT</th><th style="width:18%;">Đơn giá (VNĐ)</th></tr></thead>
          <tbody>${nvlItems.map((it, idx) => `<tr><td style="text-align:center;">${idx + 1}</td><td>${esc(it.ten)}</td><td style="text-align:center;">${esc(it.dvt)}</td><td style="text-align:right;font-weight:bold;">${fmtNum(Math.round(Number(it.donGia || 0) * vd.mul / 500) * 500)}</td></tr>`).join("")}</tbody>
        </table>
        <p style="font-size:11.5pt;"><b>Ghi chú:</b> Giá trên đã bao gồm thuế VAT và chi phí vận chuyển đến ${esc(tenDVTitle)}./.</p>
        <table class="no-border" style="margin-top:12pt;"><tr><td style="width:52%;"></td><td style="width:48%;text-align:center;"><i>${esc(diaDanhKy)}, ngày ${pDX.d} tháng ${pDX.m} năm ${pDX.y}</i><br/><b>CHỦ CƠ SỞ</b>${GAP}<b>${esc(vd.owner)}</b></td></tr></table>`).join("");
    }

    if (docKey === "hd_nvl") {
      return `
        <div style="text-align:center;font-weight:bold;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div style="text-align:center;font-weight:bold;"><u>Độc lập – Tự do – Hạnh phúc</u></div>
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 2pt 0;">HỢP ĐỒNG KINH TẾ</h2>
        <div style="text-align:center;margin-bottom:6pt;">Số: ${esc(voucher.nvlSoHD || `08/${pDX.y}/NVL-NT`)}</div>
        <p style="text-indent:20pt;margin:2pt 0;">Căn cứ Luật Thương mại, Bộ Luật Dân sự số 91/2015/QH13, Quyết định 3966/QĐ-UBND ngày 27/10/2023 và Quyết định mở lớp số ${esc(soQD)} ngày ${pQD.d}/${pQD.m}/${pQD.y} cho lớp <b>${esc(maLop)}</b> (${esc(nghe)});</p>
        <p style="text-indent:20pt;margin:4pt 0;">Hôm nay ngày ${pDX.d} tháng ${pDX.m} năm ${pDX.y}, hai bên gồm:</p>
        <p style="margin:3pt 0;"><b>BÊN A: ${esc(tenDV)}</b> — Đại diện: Ông <b>${esc(giamDoc)}</b> (Giám đốc); Ông/Bà <b>${esc(giaoVu)}</b> (Giáo vụ)<br/>Địa chỉ: ${esc(diaChiDV)} • ĐT: ${esc(dienThoaiDV)} • MST: ${esc(mstDV)} • Mã ĐVQHNS: ${esc(maQHNS)} • Email: ${esc(emailDV)}</p>
        <p style="margin:3pt 0;"><b>BÊN B: ${esc(voucher.nvlNhaCC)}</b> — Đại diện: Ông/Bà <b>${esc(voucher.nvlDaiDien)}</b> (Chủ cửa hàng)<br/>Địa chỉ: ${esc(voucher.nvlDiaChi)} • ĐT: ${esc(voucher.nvlSDT)} • MST: ${esc(voucher.nvlMST)} • STK: <b>${esc(voucher.nvlSTK)}</b> (${esc(voucher.nvlNganHang)})</p>
        <p style="margin:5pt 0 3pt 0;"><b>Điều 1.</b> Bên A đặt mua các vật tư, nguyên vật liệu, phôi liệu nghề <b>${esc(nghe)}</b> như sau:</p>
        <table style="font-size:11.5pt;margin:5pt 0;">
          <thead><tr><th style="width:7%;">TT</th><th>Tên hàng hóa, dịch vụ</th><th style="width:11%;">ĐVT</th><th style="width:10%;">SL</th><th style="width:15%;">Đơn giá</th><th style="width:17%;">Thành tiền</th></tr></thead>
          <tbody>
            ${nvlItems.map((it, i) => `<tr><td style="text-align:center;">${i + 1}</td><td>${esc(it.ten)}</td><td style="text-align:center;">${esc(it.dvt)}</td><td style="text-align:center;">${esc(it.sl)}</td><td style="text-align:right;">${fmtNum(it.donGia)}</td><td style="text-align:right;font-weight:bold;">${fmtNum(Number(it.sl || 0) * Number(it.donGia || 0))}</td></tr>`).join("")}
            <tr style="font-weight:bold;"><td colspan="5" style="text-align:center;">Tổng cộng</td><td style="text-align:right;">${fmtNum(totals.D)}</td></tr>
          </tbody>
        </table>
        <p style="margin:4pt 0;"><i>(Số tiền bằng chữ: <b>${esc(moneyWords(totals.D))}</b> — Giá đã bao gồm thuế VAT và vận chuyển đến ${esc(tenDVTitle)}).</i></p>
        <p style="margin:3pt 0;"><b>Điều 2 &amp; 3.</b> Hàng mới 100% đúng báo giá; giao nhận tại ${esc(tenDVTitle)}; thanh toán <b>Chuyển khoản</b> một lần sau khi nghiệm thu thanh lý và xuất hóa đơn hợp lệ. Hợp đồng lập thành 02 bản, mỗi bên giữ 01 bản./.</p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr><td style="width:50%;"><b>ĐẠI DIỆN BÊN A — GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td><td style="width:50%;"><b>ĐẠI DIỆN BÊN B</b>${GAP}<b>${esc(voucher.nvlDaiDien)}</b></td></tr>
        </table>
        <div class="page-break"></div>
        <div style="text-align:center;font-weight:bold;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div style="text-align:center;font-weight:bold;"><u>Độc lập – Tự do – Hạnh phúc</u></div>
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 4pt 0;">BIÊN BẢN HOÀN THÀNH CÔNG VIỆC</h2>
        <p style="text-indent:20pt;margin:3pt 0;">Căn cứ Hợp đồng kinh tế số <b>${esc(voucher.nvlSoHD)}</b> ngày ${pDX.d}/${pDX.m}/${pDX.y} về việc cung cấp vật tư, NVL nghề <b>${esc(nghe)}</b>;</p>
        <p style="text-indent:20pt;margin:3pt 0;">Hôm nay, ngày ${pTT.d} tháng ${pTT.m} năm ${pTT.y}, tại ${esc(tenDVTitle)}, Bên A (<b>${esc(tenDV)}</b> — Giám đốc <b>${esc(giamDoc)}</b>) và Bên B (<b>${esc(voucher.nvlNhaCC)}</b> — Đại diện <b>${esc(voucher.nvlDaiDien)}</b>) tiến hành nghiệm thu và thanh lý hợp đồng:</p>
        <table style="font-size:11.5pt;margin:6pt 0;">
          <thead><tr><th style="width:7%;">TT</th><th>Tên hàng hóa, dịch vụ</th><th style="width:11%;">ĐVT</th><th style="width:10%;">SL</th><th style="width:15%;">Đơn giá</th><th style="width:17%;">Thành tiền</th></tr></thead>
          <tbody>
            ${nvlItems.map((it, i) => `<tr><td style="text-align:center;">${i + 1}</td><td>${esc(it.ten)}</td><td style="text-align:center;">${esc(it.dvt)}</td><td style="text-align:center;">${esc(it.sl)}</td><td style="text-align:right;">${fmtNum(it.donGia)}</td><td style="text-align:right;font-weight:bold;">${fmtNum(Number(it.sl || 0) * Number(it.donGia || 0))}</td></tr>`).join("")}
            <tr style="font-weight:bold;"><td colspan="5" style="text-align:center;">Tổng cộng</td><td style="text-align:right;">${fmtNum(totals.D)}</td></tr>
          </tbody>
        </table>
        <p style="margin:4pt 0;">Hàng hóa bảo đảm đúng yêu cầu, đủ số lượng, đúng tiến độ. Số tiền Bên A phải thanh toán cho Bên B là <b>${fmtNum(totals.D)} đồng</b> (<i>Bằng chữ: ${esc(moneyWords(totals.D))}</i>). Biên bản lập thành 02 bản, mỗi bên giữ 01 bản có giá trị như nhau./.</p>
        <table class="no-border" style="margin-top:16pt;text-align:center;">
          <tr><td style="width:50%;"><b>ĐẠI DIỆN BÊN A — GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td><td style="width:50%;"><b>ĐẠI DIỆN BÊN B</b>${GAP}<b>${esc(voucher.nvlDaiDien)}</b></td></tr>
        </table>`;
    }

    if (docKey === "bb_bg_nvl") {
      return `
        <div style="text-align:center;font-weight:bold;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div style="text-align:center;font-weight:bold;"><u>Độc lập - Tự do - Hạnh phúc</u></div>
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:10pt 0 6pt 0;">BIÊN BẢN GIAO NHẬN HÀNG HÓA NỘI BỘ</h2>
        <p style="text-indent:20pt;margin:4pt 0;">Hôm nay, ngày ${pDX.d} tháng ${pDX.m} năm ${pDX.y}, tại ${esc(tenDVTitle)}, chúng tôi gồm:</p>
        <p style="margin:3pt 0 3pt 24pt;">– Ông/Bà: <b>${esc(giaoVu)}</b>; Chức vụ: Giáo vụ (Bên giao)<br/>– Ông/Bà: <b>${esc(gvLop)}</b>; Chức vụ: Giáo viên chủ nhiệm lớp ${esc(maLop)} (Bên nhận)<br/>Địa điểm giao nhận: ${esc(tenDVTitle)}. Xác nhận việc giao nhận vật tư thực hành lớp <b>${esc(maLop)}</b> (${esc(nghe)}) như sau:</p>
        <table style="font-size:11.5pt;margin:8pt 0;">
          <thead><tr><th style="width:8%;">STT</th><th>Tên vật tư</th><th style="width:12%;">ĐVT</th><th style="width:12%;">Số lượng</th><th style="width:18%;">Ghi chú</th></tr></thead>
          <tbody>${nvlItems.map((it, i) => `<tr><td style="text-align:center;">${i + 1}</td><td>${esc(it.ten)}</td><td style="text-align:center;">${esc(it.dvt)}</td><td style="text-align:center;font-weight:bold;">${esc(it.sl)}</td><td>${esc(it.ghiChu || "")}</td></tr>`).join("")}</tbody>
        </table>
        <p style="text-indent:20pt;margin:6pt 0;">Hai bên đồng ý, thống nhất ký tên. Biên bản được lập thành 02 bản, mỗi bên giữ 01 bản có giá trị pháp lý như nhau./.</p>
        <table class="no-border" style="margin-top:16pt;text-align:center;">
          <tr><td style="width:50%;"><b>ĐẠI DIỆN BÊN GIAO</b>${GAP}<b>${esc(giaoVu)}</b></td><td style="width:50%;"><b>ĐẠI DIỆN BÊN NHẬN</b>${GAP}<b>${esc(gvLop)}</b></td></tr>
        </table>`;
    }

    if (docKey === "bk_dntt_nvl") {
      return renderBangKeDNTT(`Thanh toán tiền mua vật tư, nguyên vật liệu và phôi liệu cho nghề <b>${esc(nghe)}</b>, mã lớp <b>${esc(maLop)}</b>.`, voucher.nvlSoHoaDon || "35", fmtDateVN(voucher.nvlNgayHoaDon), totals.D, pTT);
    }

    if (docKey === "gdntt_nvl") {
      return renderGiayDNTT(`Thanh toán tiền mua vật tư, nguyên vật liệu và phôi liệu cho nghề <b>${esc(nghe)}</b>, mã lớp <b>${esc(maLop)}</b>.`, totals.D, pTT);
    }

    // ========================= NHÓM E: THUÊ XE VẬN CHUYỂN =========================
    const vcSL = Number((voucher && voucher.vcSoChuyen) || 2);
    const vcDG = Number((voucher && voucher.vcDonGia) || 500000);

    if (docKey === "dt_vc") {
      return `${hdrND30(pDX)}
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 2pt 0;">BẢNG DỰ TRÙ KINH PHÍ</h2>
        <div style="text-align:center;font-weight:bold;">Vận chuyển trang thiết bị và đồ dùng dạy học nghề ${esc(nghe)} trình độ ${esc(trinhDo)} — Năm ${pDX.y}</div>
        <div style="text-align:center;font-style:italic;margin-bottom:6pt;">Mã lớp: ${esc(maLop)}; Địa điểm: ${esc(diaDiem)}</div>
        <p style="text-align:center;font-weight:bold;margin:6pt 0;">Kính gửi: Lãnh đạo ${esc(tenDVTitle)}</p>
        <p style="text-indent:24pt;margin:3pt 0;">Căn cứ Quyết định số ${esc(soQD)} ngày ${pQD.d}/${pQD.m}/${pQD.y}, Quyết định số 3966/QĐ-UBND ngày 27/10/2023 và Dự toán kinh phí lớp ${esc(maLop)} năm ${pDX.y};</p>
        <p style="text-indent:24pt;margin:3pt 0;">Nay ${esc(boPhan)} lập dự trù kinh phí vận chuyển trang thiết bị, đồ dùng dạy học cụ thể như sau:</p>
        <table style="margin:8pt 0;font-size:11.5pt;">
          <thead><tr><th style="width:7%;">STT</th><th>Tên hàng hóa, dịch vụ</th><th style="width:11%;">ĐVT</th><th style="width:9%;">SL</th><th style="width:15%;">Đơn giá (đ)</th><th style="width:16%;">Thành tiền (đ)</th></tr></thead>
          <tbody>
            <tr><td style="text-align:center;">1</td><td>Thuê xe vận chuyển vật dụng và trang thiết bị dạy học đi từ ${esc(tenDVTitle)} đến ${esc(diaDiem)} và ngược lại</td><td style="text-align:center;">Chuyến</td><td style="text-align:center;">${vcSL}</td><td style="text-align:right;">${fmtNum(vcDG)}</td><td style="text-align:right;font-weight:bold;">${fmtNum(totals.E)}</td></tr>
            <tr style="font-weight:bold;"><td colspan="5" style="text-align:center;">Tổng cộng</td><td style="text-align:right;">${fmtNum(totals.E)}</td></tr>
          </tbody>
        </table>
        <p style="margin:4pt 0;"><b>Bằng chữ:</b> <i>${esc(moneyWords(totals.E))}</i></p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr>
            <td style="width:33%;"><b>BP GIÁO VỤ</b>${GAP}<b>${esc(giaoVu)}</b></td>
            <td style="width:33%;"><b>BP KẾ TOÁN</b>${GAP}<b>${esc(keToan)}</b></td>
            <td style="width:34%;"><b>PHÊ DUYỆT CỦA GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td>
          </tr>
        </table>`;
    }

    if (docKey === "hd_vc") {
      return `${hdrND30(pDX, voucher.vcSoHD || `07/VC-${pDX.y}`)}
        <h2 style="text-align:center;font-size:13.5pt;font-weight:bold;margin:6pt 0 2pt 0;">HỢP ĐỒNG TRÁCH NHIỆM</h2>
        <div style="text-align:center;font-weight:bold;margin-bottom:8pt;"><u>V/v thuê xe vận chuyển</u></div>
        <p style="text-indent:20pt;margin:2pt 0;">Căn cứ Bộ Luật Dân sự số 91/2015/QH13; Thông tư 152/2016/TT-BTC; Quyết định 3966/QĐ-UBND ngày 27/10/2023 và Quyết định mở lớp số ${esc(soQD)} ngày ${pQD.d}/${pQD.m}/${pQD.y};</p>
        <p style="margin:4pt 0;"><b>* ĐẠI DIỆN BÊN A (${esc(tenDVTitle)}):</b> Ông <b>${esc(giamDoc)}</b> (Giám đốc); Ông/Bà <b>${esc(giaoVu)}</b> (Giáo vụ)<br/>Địa chỉ: ${esc(diaChiDV)} • ĐT: ${esc(dienThoaiDV)} • MST: ${esc(mstDV)} • Mã QHNS: ${esc(maQHNS)}</p>
        <p style="margin:4pt 0;"><b>* ĐẠI DIỆN BÊN B:</b> Ông/Bà <b>${esc(voucher.vcBenBTen)}</b> (Chủ dịch vụ vận chuyển)<br/>Địa chỉ: ${esc(voucher.vcBenBDiaChi)} • ĐT: ${esc(voucher.vcBenBSDT)} • MST: ${esc(voucher.vcBenBMST)} • STK: <b>${esc(voucher.vcBenBSTK)}</b> (${esc(voucher.vcBenBNganHang)})</p>
        <p style="margin:4pt 0;"><b>Điều 1:</b> Bên A thuê xe Bên B vận chuyển vật dụng và trang thiết bị dạy học phục vụ nghề <b>${esc(nghe)}</b>, mã lớp <b>${esc(maLop)}</b> năm ${pDX.y} tại ${esc(diaDiem)} với đơn giá <b>${fmtNum(vcDG)} đ/chuyến</b>, tổng <b>${vcSL} chuyến = ${fmtNum(totals.E)} đ</b> (<i>Bằng chữ: ${esc(moneyWords(totals.E))}</i>).</p>
        <p style="margin:4pt 0;"><b>Điều 2:</b> Bố trí xe vận chuyển đi ngày ${esc(tuNgayVN)} (từ ${esc(tenDVTitle)} → ${esc(diaDiem)}) và vận chuyển về ngày ${esc(denNgayVN)} (${esc(diaDiem)} → ${esc(tenDVTitle)}). Bên B bảo đảm an toàn nguyên vẹn thiết bị.</p>
        <p style="margin:4pt 0;"><b>Điều 3–5:</b> Thanh toán chuyển khoản hoặc tiền mặt một lần sau khi hoàn tất biên bản thanh lý và hóa đơn hợp lệ. Hợp đồng lập thành 03 bản, Bên A giữ 02 bản, Bên B giữ 01 bản./.</p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr><td style="width:50%;"><b>ĐẠI DIỆN BÊN A — GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td><td style="width:50%;"><b>ĐẠI DIỆN BÊN B</b>${GAP}<b>${esc(voucher.vcBenBTen)}</b></td></tr>
        </table>
        <div class="page-break"></div>
        ${hdrND30(pTT)}
        <h2 style="text-align:center;font-size:13.5pt;font-weight:bold;margin:8pt 0 6pt 0;">BIÊN BẢN THANH LÝ HỢP ĐỒNG</h2>
        <p style="text-indent:20pt;margin:4pt 0;">Hôm nay, ngày ${pTT.d}/${pTT.m}/${pTT.y}, tại ${esc(tenDVTitle)}, Bên A (<b>${esc(tenDVTitle)}</b> — Giám đốc <b>${esc(giamDoc)}</b>) và Bên B (<b>${esc(voucher.vcBenBTen)}</b> — STK: ${esc(voucher.vcBenBSTK)} ${esc(voucher.vcBenBNganHang)}) thống nhất nghiệm thu và thanh lý Hợp đồng vận chuyển số <b>${esc(voucher.vcSoHD)}</b> ngày ${pDX.d}/${pDX.m}/${pDX.y}.</p>
        <p style="text-indent:20pt;margin:4pt 0;">Bên B đã vận chuyển đầy đủ ${vcSL} chuyến đi và về an toàn. Tổng số tiền Bên A thanh toán cho Bên B: <b>${fmtNum(totals.E)} đồng</b> (<i>Bằng chữ: ${esc(moneyWords(totals.E))}</i>). Biên bản lập thành 03 bản, Bên A giữ 02 bản, Bên B giữ 01 bản./.</p>
        <table class="no-border" style="margin-top:16pt;text-align:center;">
          <tr><td style="width:50%;"><b>ĐẠI DIỆN BÊN A — GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td><td style="width:50%;"><b>ĐẠI DIỆN BÊN B</b>${GAP}<b>${esc(voucher.vcBenBTen)}</b></td></tr>
        </table>`;
    }

    if (docKey === "bk_dntt_vc") {
      return renderBangKeDNTT(`Thanh toán tiền thuê xe vận chuyển vật dụng và trang thiết bị phục vụ công tác giảng dạy nghề <b>${esc(nghe)}</b>, mã lớp <b>${esc(maLop)}</b>.`, voucher.vcSoHoaDon || "291", fmtDateVN(voucher.vcNgayHoaDon), totals.E, pTT);
    }

    if (docKey === "gdntt_vc") {
      return renderGiayDNTT(`Thanh toán tiền thuê vận chuyển vật dụng và trang thiết bị phục vụ công tác giảng dạy cho nghề <b>${esc(nghe)}</b>, mã lớp <b>${esc(maLop)}</b>.`, totals.E, pTT);
    }

    // ========================= NHÓM F: THUÊ ĐẤT VƯỜN (NÔNG NGHIỆP) =========================
    if (docKey === "dt_thue_dat") {
      return `${hdrND30(pDX)}
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 2pt 0;">BẢNG DỰ TRÙ KINH PHÍ</h2>
        <div style="text-align:center;font-weight:bold;">Về việc Thuê đất vườn để thực hành cho nghề ${esc(nghe)} — Năm ${pDX.y}</div>
        <div style="text-align:center;font-style:italic;margin-bottom:6pt;">Mã lớp: ${esc(maLop)}; Địa điểm: ${esc(diaDiem)}</div>
        <p style="text-align:center;font-weight:bold;margin:6pt 0;">Kính gửi: Lãnh đạo ${esc(tenDVTitle)}</p>
        <p style="text-indent:24pt;margin:3pt 0;">Căn cứ Quyết định số ${esc(soQD)} ngày ${pQD.d}/${pQD.m}/${pQD.y}, Quyết định số 3966/QĐ-UBND ngày 27/10/2023 và Dự toán kinh phí lớp ${esc(maLop)} năm ${pDX.y};</p>
        <p style="text-indent:24pt;margin:3pt 0;">Nay ${esc(boPhan)} lập dự trù kinh phí thuê đất vườn thực hành cụ thể như sau:</p>
        <table style="margin:8pt 0;font-size:11.5pt;">
          <thead><tr><th style="width:8%;">STT</th><th>Tên hàng hóa, dịch vụ</th><th style="width:14%;">ĐVT</th><th style="width:12%;">Số lượng</th><th style="width:20%;">Thành tiền (đ)</th></tr></thead>
          <tbody>
            <tr><td style="text-align:center;">1</td><td>Thuê đất vườn thực hành nghề ${esc(nghe)}</td><td style="text-align:center;">Tháng</td><td style="text-align:center;">${Number(voucher.datSoThang || 3)}</td><td style="text-align:right;font-weight:bold;">${fmtNum(totals.F)}</td></tr>
            <tr style="font-weight:bold;"><td colspan="4" style="text-align:center;">Tổng cộng</td><td style="text-align:right;">${fmtNum(totals.F)}</td></tr>
          </tbody>
        </table>
        <p style="margin:4pt 0;"><b>Bằng chữ:</b> <i>${esc(moneyWords(totals.F))}</i></p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr>
            <td style="width:33%;"><b>BP GIÁO VỤ</b>${GAP}<b>${esc(giaoVu)}</b></td>
            <td style="width:33%;"><b>BP KẾ TOÁN</b>${GAP}<b>${esc(keToan)}</b></td>
            <td style="width:34%;"><b>PHÊ DUYỆT CỦA GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td>
          </tr>
        </table>`;
    }

    if (docKey === "hd_thue_dat_vuon") {
      return `${hdrND30(pDX, voucher.datSoHD || `05/TĐV-${pDX.y}`)}
        <h2 style="text-align:center;font-size:13.5pt;font-weight:bold;margin:6pt 0 2pt 0;">HỢP ĐỒNG</h2>
        <div style="text-align:center;font-weight:bold;font-style:italic;margin-bottom:8pt;">Về việc thuê đất vườn để thực hành nghề ${esc(nghe)}, mã lớp ${esc(maLop)} — Năm ${pDX.y}</div>
        <p style="text-indent:20pt;margin:2pt 0;">Căn cứ Bộ Luật Dân sự số 91/2015/QH13, Quyết định 3966/QĐ-UBND và Quyết định mở lớp số ${esc(soQD)} ngày ${pQD.d}/${pQD.m}/${pQD.y};</p>
        <p style="margin:4pt 0;"><b><u>Bên A: Bên cho thuê đất vườn</u></b> — Ông/Bà: <b>${esc(voucher.datBenATen)}</b> (Sinh ngày: ${esc(voucher.datBenANgaySinh)})<br/>Địa chỉ: ${esc(voucher.datBenADiaChi)} • CCCD: ${esc(voucher.datBenACCCD)} (Cấp ngày: ${esc(voucher.datBenANgayCap)}) • SĐT: ${esc(voucher.datBenASDT)} • STK: <b>${esc(voucher.datBenASTK)}</b> (${esc(voucher.datBenANganHang)})</p>
        <p style="margin:4pt 0;"><b><u>Bên B: ${esc(tenDVTitle)}</u></b> — Giám đốc: <b>${esc(giamDoc)}</b>; Giáo vụ: <b>${esc(giaoVu)}</b>; Kế toán: <b>${esc(keToan)}</b><br/>Địa chỉ: ${esc(diaChiDV)} • ĐT: ${esc(dienThoaiDV)} • MST: ${esc(mstDV)} • Mã ĐVQHNS: ${esc(maQHNS)}</p>
        <p style="margin:4pt 0;"><b>Điều 1–2:</b> Bên A cho Bên B thuê đất vườn tại ${esc(voucher.datBenADiaChi)} để thực hành nghề <b>${esc(nghe)}</b>, mã lớp <b>${esc(maLop)}</b> (${siSo} học viên); bố trí mặt bằng chăm sóc, phòng ngừa xử lý bệnh cây trồng.</p>
        <p style="margin:4pt 0;"><b>Điều 3–5:</b> Khoán chi <b>${fmtNum(totals.F)} đồng/khóa học</b> (<i>Bằng chữ: ${esc(moneyWords(totals.F))}</i>). Thanh toán chuyển khoản hoặc tiền mặt một lần sau khi thanh lý hợp đồng. Thời gian: từ ${esc(tuNgayVN)} đến ${esc(denNgayVN)}. Lập thành 03 bản (Bên A giữ 01, Bên B giữ 02)./.</p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr><td style="width:50%;"><b>ĐẠI DIỆN BÊN A</b>${GAP}<b>${esc(voucher.datBenATen)}</b></td><td style="width:50%;"><b>ĐẠI DIỆN BÊN B — GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td></tr>
        </table>
        <div class="page-break"></div>
        ${hdrND30(pTT)}
        <h2 style="text-align:center;font-size:13.5pt;font-weight:bold;margin:8pt 0 4pt 0;">BIÊN BẢN THANH LÝ HỢP ĐỒNG</h2>
        <div style="text-align:center;font-weight:bold;font-style:italic;margin-bottom:8pt;">Về việc thuê đất vườn để thực hành nghề ${esc(nghe)}, mã lớp ${esc(maLop)} — Năm ${pTT.y}</div>
        <p style="text-indent:20pt;margin:4pt 0;">Hôm nay ngày ${pTT.d}/${pTT.m}/${pTT.y}, Bên A (<b>${esc(voucher.datBenATen)}</b> — STK: ${esc(voucher.datBenASTK)} ${esc(voucher.datBenANganHang)}) và Bên B (<b>${esc(tenDVTitle)}</b> — Giám đốc <b>${esc(giamDoc)}</b>) thống nhất thanh lý Hợp đồng số <b>${esc(voucher.datSoHD)}</b> ngày ${pDX.d}/${pDX.m}/${pDX.y}. Giá trị thực hiện: <b>${fmtNum(totals.F)} đồng</b> (<i>Bằng chữ: ${esc(moneyWords(totals.F))}</i>). Tiền phạt vi phạm: 0 đồng. Lập thành 03 bản./.</p>
        <table class="no-border" style="margin-top:16pt;text-align:center;">
          <tr><td style="width:50%;"><b>ĐẠI DIỆN BÊN A</b>${GAP}<b>${esc(voucher.datBenATen)}</b></td><td style="width:50%;"><b>ĐẠI DIỆN BÊN B — GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td></tr>
        </table>`;
    }

    if (docKey === "bk_thue_dat") {
      return renderBangKeCK(`THUÊ ĐẤT VƯỜN ĐỂ THỰC HÀNH CHO NGHỀ ${esc(nghe.toUpperCase())}<br/>MÃ LỚP ${esc(maLop)} — NĂM ${pTT.y}`, voucher.datBenATen, voucher.datBenACCCD, voucher.datBenADiaChi, voucher.datBenASTK, voucher.datBenANganHang, totals.F, "Tổng tiền thuê/khóa", pTT);
    }

    if (docKey === "gdntt_thue_dat") {
      return renderGiayDNTT(`Thanh toán tiền Thuê đất vườn để thực hành cho nghề <b>${esc(nghe)}</b>; mã lớp <b>${esc(maLop)}</b>.`, totals.F, pTT);
    }

    // ========================= NHÓM G: THUÊ TRÂU, BÒ & CHUỒNG TRẠI (NÔNG NGHIỆP) =========================
    const boItems = (voucher && voucher.boItems && voucher.boItems.length) ? voucher.boItems : [];
    const boTongCon = boItems.reduce((s, x) => s + Number(x.sl || 0), 0);

    if (docKey === "dt_thue_bo") {
      return `${hdrND30(pDX)}
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 2pt 0;">BẢNG DỰ TRÙ KINH PHÍ</h2>
        <div style="text-align:center;font-weight:bold;">Thuê trâu, bò và chuồng trại để thực hành cho nghề ${esc(nghe)} trình độ ${esc(trinhDo)} — Năm ${pDX.y}</div>
        <div style="text-align:center;font-style:italic;margin-bottom:6pt;">Mã lớp: ${esc(maLop)}; Địa điểm: ${esc(diaDiem)}</div>
        <p style="text-align:center;font-weight:bold;margin:6pt 0;">Kính gửi: Lãnh đạo ${esc(tenDVTitle)}</p>
        <p style="text-indent:24pt;margin:3pt 0;">Căn cứ Quyết định số ${esc(soQD)} ngày ${pQD.d}/${pQD.m}/${pQD.y}, Quyết định 3966/QĐ-UBND và Dự toán kinh phí lớp ${esc(maLop)} năm ${pDX.y};</p>
        <p style="text-indent:24pt;margin:3pt 0;">Nay ${esc(boPhan)} lập dự trù kinh phí thuê trâu, bò và chuồng trại thực hành cụ thể như sau:</p>
        <table style="margin:8pt 0;font-size:11.5pt;">
          <thead><tr><th style="width:7%;">STT</th><th>Tên hàng hóa, dịch vụ</th><th style="width:10%;">ĐVT</th><th style="width:9%;">SL</th><th style="width:15%;">Đơn giá (đ)</th><th style="width:17%;">Thành tiền (đ)</th></tr></thead>
          <tbody>
            ${boItems.map((b, i) => `<tr><td style="text-align:center;">${i + 1}</td><td>${esc(b.ten)}</td><td style="text-align:center;">Con</td><td style="text-align:center;">${Number(b.sl || 0)}</td><td style="text-align:right;">${fmtNum(b.donGia)}</td><td style="text-align:right;font-weight:bold;">${fmtNum(Number(b.sl || 0) * Number(b.donGia || 0))}</td></tr>`).join("")}
            <tr style="font-weight:bold;"><td colspan="3" style="text-align:center;">Tổng cộng</td><td style="text-align:center;">${boTongCon} con</td><td></td><td style="text-align:right;">${fmtNum(totals.G)}</td></tr>
          </tbody>
        </table>
        <p style="margin:4pt 0;"><b>Bằng chữ:</b> <i>${esc(moneyWords(totals.G))}</i></p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr>
            <td style="width:33%;"><b>BP GIÁO VỤ</b>${GAP}<b>${esc(giaoVu)}</b></td>
            <td style="width:33%;"><b>BP KẾ TOÁN</b>${GAP}<b>${esc(keToan)}</b></td>
            <td style="width:34%;"><b>PHÊ DUYỆT CỦA GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td>
          </tr>
        </table>`;
    }

    if (docKey === "hd_thue_bo") {
      return `${hdrND30(pDX, voucher.boSoHD || `02/TVN-${pDX.y}`)}
        <h2 style="text-align:center;font-size:13.5pt;font-weight:bold;margin:6pt 0 2pt 0;">HỢP ĐỒNG</h2>
        <div style="text-align:center;font-weight:bold;font-style:italic;margin-bottom:8pt;">Về việc thuê trâu, bò và chuồng trại để thực hành nghề ${esc(nghe)}, mã lớp ${esc(maLop)} — Năm ${pDX.y}</div>
        <p style="text-indent:20pt;margin:2pt 0;">Căn cứ Bộ Luật Dân sự số 91/2015/QH13, Quyết định 3966/QĐ-UBND và Quyết định mở lớp số ${esc(soQD)} ngày ${pQD.d}/${pQD.m}/${pQD.y};</p>
        <p style="margin:4pt 0;"><b><u>Bên A (Bên thuê): ${esc(tenDVTitle)}</u></b> — Giám đốc: <b>${esc(giamDoc)}</b>; Giáo vụ: <b>${esc(giaoVu)}</b>; Kế toán: <b>${esc(keToan)}</b><br/>Địa chỉ: ${esc(diaChiDV)} • ĐT: ${esc(dienThoaiDV)} • MST: ${esc(mstDV)} • Mã ĐVQHNS: ${esc(maQHNS)}</p>
        <p style="margin:4pt 0;"><b><u>Bên B (Bên cho thuê):</u></b> Ông/Bà <b>${esc(voucher.boBenBTen)}</b> (Sinh ngày: ${esc(voucher.boBenBNgaySinh)})<br/>Địa chỉ: ${esc(voucher.boBenBDiaChi)} • CCCD: ${esc(voucher.boBenBCCCD)} (Cấp ngày: ${esc(voucher.boBenBNgayCap)}) • SĐT: ${esc(voucher.boBenBSDT)} • STK: <b>${esc(voucher.boBenBSTK)}</b> (${esc(voucher.boBenBNganHang)})</p>
        <p style="margin:4pt 0;"><b>Điều 1. Nội dung hợp đồng:</b> Bên B cho Bên A thuê chuồng trại chắc chắn, đầy đủ dụng cụ và tổng số <b>${String(boTongCon).padStart(2, "0")} con</b> trâu, bò thực hành cho lớp <b>${esc(maLop)}</b> (${siSo} học viên) tại ${esc(diaDiem)}, gồm:</p>
        <p style="margin:2pt 0 4pt 18pt;">${boItems.map(b => `+ ${String(b.sl || 0).padStart(2, "0")} con ${esc(b.ten)} × ${fmtNum(b.donGia)} đ/con = <b>${fmtNum(Number(b.sl || 0) * Number(b.donGia || 0))} đ</b>`).join("<br/>")}</p>
        <p style="margin:4pt 0;"><b>Điều 2–3. Giá cả &amp; thanh toán:</b> Tổng khoán chi cho <b>${String(boTongCon).padStart(2, "0")} con</b> và chuồng trại là <b>${fmtNum(totals.G)} đồng</b> (<i>Bằng chữ: ${esc(moneyWords(totals.G))}</i>). Thanh toán chuyển khoản hoặc tiền mặt một lần sau khi kết thúc khóa học và thanh lý hợp đồng (đồng thời hoàn trả lại đầy đủ bò và chuồng trại cho Bên B).</p>
        <p style="margin:4pt 0;"><b>Điều 4–5:</b> Thời gian thực hiện từ ${esc(tuNgayVN)} đến ${esc(denNgayVN)}. Hợp đồng lập thành 03 bản, Bên A giữ 02 bản, Bên B giữ 01 bản./.</p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr><td style="width:50%;"><b>ĐẠI DIỆN BÊN B</b>${GAP}<b>${esc(voucher.boBenBTen)}</b></td><td style="width:50%;"><b>ĐẠI DIỆN BÊN A — GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td></tr>
        </table>
        <div class="page-break"></div>
        ${hdrND30(pTT)}
        <h2 style="text-align:center;font-size:13.5pt;font-weight:bold;margin:8pt 0 4pt 0;">BIÊN BẢN THANH LÝ HỢP ĐỒNG</h2>
        <div style="text-align:center;font-weight:bold;font-style:italic;margin-bottom:8pt;">Về việc thuê trâu, bò và chuồng trại thực hành nghề ${esc(nghe)}, mã lớp ${esc(maLop)} — Năm ${pTT.y}</div>
        <p style="text-indent:20pt;margin:4pt 0;">Hôm nay ngày ${pTT.d}/${pTT.m}/${pTT.y}, tại ${esc(tenDVTitle)}, Bên A (<b>${esc(tenDVTitle)}</b> — Giám đốc <b>${esc(giamDoc)}</b>) và Bên B (<b>${esc(voucher.boBenBTen)}</b> — STK: ${esc(voucher.boBenBSTK)} ${esc(voucher.boBenBNganHang)}) thống nhất nghiệm thu và thanh lý Hợp đồng số <b>${esc(voucher.boSoHD)}</b> ngày ${pDX.d}/${pDX.m}/${pDX.y}.</p>
        <p style="text-indent:20pt;margin:4pt 0;">Giá trị hợp đồng thực hiện: <b>${fmtNum(totals.G)} đồng</b> (<i>Bằng chữ: ${esc(moneyWords(totals.G))}</i>). Phạt vi phạm: 0 đồng. Bên A hoàn trả lại đủ ${boTongCon} con bò và chuồng trại theo đúng hợp đồng và thanh toán đủ cho Bên B trong vòng 30 ngày kể từ ngày thanh lý. Lập thành 03 bản (Bên A giữ 02, Bên B giữ 01)./.</p>
        <table class="no-border" style="margin-top:16pt;text-align:center;">
          <tr><td style="width:50%;"><b>ĐẠI DIỆN BÊN B</b>${GAP}<b>${esc(voucher.boBenBTen)}</b></td><td style="width:50%;"><b>ĐẠI DIỆN BÊN A — GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td></tr>
        </table>`;
    }

    if (docKey === "bk_thue_bo") {
      return renderBangKeCK(`THUÊ TRÂU, BÒ VÀ CHUỒNG TRẠI ĐỂ THỰC HÀNH<br/>NGHỀ ${esc(nghe.toUpperCase())} — MÃ LỚP: ${esc(maLop)} — NĂM ${pTT.y}`, voucher.boBenBTen, voucher.boBenBCCCD, voucher.boBenBDiaChi, voucher.boBenBSTK, voucher.boBenBNganHang, totals.G, "Tổng tiền thuê/khóa", pTT);
    }

    if (docKey === "gdntt_thue_bo") {
      return renderGiayDNTT(`Thanh toán tiền thuê trâu, bò và chuồng trại để thực hành cho nghề <b>${esc(nghe)}</b> trình độ ${esc(trinhDo)}; mã lớp <b>${esc(maLop)}</b>.`, totals.G, pTT);
    }

    // ========================= NHÓM H: MUA LỢN GIỐNG & XỬ LÝ SẢN PHẨM SAU THỰC HÀNH =========================
    const lonCon = Number((voucher && voucher.lonSoCon) || 2);
    const lonKg = Number((voucher && voucher.lonTongKg) || 24);
    const lonDG = Number((voucher && voucher.lonDonGiaKg) || 125000);
    const lonMoiCon = lonCon > 0 ? Math.round(totals.H / lonCon) : totals.H;

    if (docKey === "dt_mua_lon") {
      return `${hdrND30(pDX)}
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 2pt 0;">BẢNG DỰ TRÙ KINH PHÍ</h2>
        <div style="text-align:center;font-weight:bold;">Mua Lợn giống để thực hành cho nghề ${esc(nghe)} trình độ ${esc(trinhDo)} — Năm ${pDX.y}</div>
        <div style="text-align:center;font-style:italic;margin-bottom:6pt;">Mã lớp: ${esc(maLop)}; Địa điểm: ${esc(diaDiem)}</div>
        <p style="text-align:center;font-weight:bold;margin:6pt 0;">Kính gửi: Lãnh đạo ${esc(tenDVTitle)}</p>
        <p style="text-indent:24pt;margin:3pt 0;">Căn cứ Quyết định số ${esc(soQD)} ngày ${pQD.d}/${pQD.m}/${pQD.y}, Quyết định 3966/QĐ-UBND ngày 27/10/2023 và qua rà soát giá cả thị trường tại địa bàn về lợn giống thực hành;</p>
        <p style="text-indent:24pt;margin:3pt 0;">Nay ${esc(boPhan)} lập dự trù kinh phí mua lợn giống thực hành cụ thể như sau:</p>
        <table style="margin:8pt 0;font-size:11.5pt;">
          <thead><tr><th style="width:7%;">STT</th><th>Tên hàng hóa, dịch vụ</th><th style="width:10%;">ĐVT</th><th style="width:9%;">SL</th><th style="width:15%;">Đơn giá (đ)</th><th style="width:17%;">Thành tiền (đ)</th></tr></thead>
          <tbody>
            <tr><td style="text-align:center;">1</td><td>Lợn giống (${esc(voucher.lonTenGiong || "Lợn rừng lai")} — Tổng ${lonKg} kg × ${fmtNum(lonDG)} đ/kg)</td><td style="text-align:center;">Con</td><td style="text-align:center;">${lonCon}</td><td style="text-align:right;">${fmtNum(lonMoiCon)}</td><td style="text-align:right;font-weight:bold;">${fmtNum(totals.H)}</td></tr>
            <tr style="font-weight:bold;"><td colspan="5" style="text-align:center;">Tổng cộng</td><td style="text-align:right;">${fmtNum(totals.H)}</td></tr>
          </tbody>
        </table>
        <p style="margin:4pt 0;"><b>Bằng chữ:</b> <i>${esc(moneyWords(totals.H))}</i></p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr>
            <td style="width:33%;"><b>BP GIÁO VỤ</b>${GAP}<b>${esc(giaoVu)}</b></td>
            <td style="width:33%;"><b>BP KẾ TOÁN</b>${GAP}<b>${esc(keToan)}</b></td>
            <td style="width:34%;"><b>PHÊ DUYỆT CỦA GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td>
          </tr>
        </table>`;
    }

    if (docKey === "hd_mua_lon") {
      return `
        <div style="text-align:center;font-weight:bold;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div style="text-align:center;font-weight:bold;"><u>Độc lập – Tự do – Hạnh phúc</u></div>
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 2pt 0;">HỢP ĐỒNG MUA LỢN ĐỂ THỰC HÀNH</h2>
        <div style="text-align:center;margin-bottom:6pt;">Số: ${esc(voucher.lonSoHD || `11/${pDX.y}/NVL-NT`)}</div>
        <p style="text-indent:20pt;margin:3pt 0;">Hôm nay, ngày ${pDX.d} tháng ${pDX.m} năm ${pDX.y}, tại ${esc(tenDVTitle)}, chúng tôi gồm:</p>
        <p style="margin:3pt 0;"><b>1. Bên mua (Bên A): ${esc(tenDV)}</b> — Giám đốc: <b>${esc(giamDoc)}</b>; Giáo vụ: <b>${esc(giaoVu)}</b><br/>Địa chỉ: ${esc(diaChiDV)} • ĐT: ${esc(dienThoaiDV)} • MST: ${esc(mstDV)} • Mã ĐVQHNS: ${esc(maQHNS)}</p>
        <p style="margin:3pt 0;"><b>2. Bên bán (Bên B):</b> Ông/Bà <b>${esc(voucher.lonBenBTen)}</b> (Sinh ngày: ${esc(voucher.lonBenBNgaySinh)})<br/>Địa chỉ: ${esc(voucher.lonBenBDiaChi)} • CCCD: ${esc(voucher.lonBenBCCCD)} (Cấp ngày: ${esc(voucher.lonBenBNgayCap)}) • STK: <b>${esc(voucher.lonBenBSTK)}</b> (${esc(voucher.lonBenBNganHang)})</p>
        <p style="margin:4pt 0;"><b>Điều 1. Đối tượng mua:</b> Giống <b>${esc(voucher.lonTenGiong)}</b> • Số lượng: <b>${String(lonCon).padStart(2, "0")} con</b> (60 ngày tuổi, tổng cân nặng <b>${lonKg} kg</b>) • Giá mua: <b>${fmtNum(lonDG)} đ/kg</b> → Tổng giá trị: <b>${lonKg} kg × ${fmtNum(lonDG)} đ/kg = ${fmtNum(totals.H)} đ</b> (<i>Viết bằng chữ: ${esc(moneyWords(totals.H))}</i>).</p>
        <p style="margin:4pt 0;"><b>Điều 2. Giao nhận &amp; trách nhiệm:</b> Giao nhận từ ${esc(tuNgayVN)} phục vụ thực hành lớp <b>${esc(maLop)}</b> (${esc(nghe)}). Bên A kiểm tra chất lượng và tổ chức cho học viên thực hành; Bên B giao đúng số lượng, chất lượng và bố trí chuồng trại hợp lý.</p>
        <p style="margin:4pt 0;"><b>Điều 3–4. Thanh toán &amp; hiệu lực:</b> Bên A thanh toán đầy đủ cho Bên B số tiền <b>${fmtNum(totals.H)} đồng</b> bằng chuyển khoản hoặc tiền mặt sau khi nhận hàng và ký biên bản nghiệm thu. Hợp đồng lập thành 03 bản (Bên A giữ 02, Bên B giữ 01)./.</p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr><td style="width:50%;"><b>ĐẠI DIỆN BÊN A — GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td><td style="width:50%;"><b>ĐẠI DIỆN BÊN B</b>${GAP}<b>${esc(voucher.lonBenBTen)}</b></td></tr>
        </table>
        <div class="page-break"></div>
        <div style="text-align:center;font-weight:bold;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div style="text-align:center;font-weight:bold;"><u>Độc lập – Tự do – Hạnh phúc</u></div>
        <div style="text-align:right;font-style:italic;margin:4pt 0;">${esc(diaDanhKy)}, ngày ${pTT.d} tháng ${pTT.m} năm ${pTT.y}</div>
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:6pt 0 4pt 0;">BIÊN BẢN NGHIỆM THU CÔNG VIỆC HOÀN THÀNH</h2>
        <p style="text-indent:20pt;margin:4pt 0;">Căn cứ Hợp đồng số <b>${esc(voucher.lonSoHD)}</b> ngày ${pDX.d}/${pDX.m}/${pDX.y} giữa <b>${esc(tenDVTitle)}</b> và Ông/Bà <b>${esc(voucher.lonBenBTen)}</b>. Hai bên thống nhất nghiệm thu: Bên B đã cung cấp đủ <b>${String(lonCon).padStart(2, "0")} con</b> (${lonKg} kg × ${fmtNum(lonDG)} đ/kg = <b>${fmtNum(totals.H)} đồng</b>), đảm bảo đúng yêu cầu kỹ thuật và thời gian. Giá trị thanh toán: <b>${fmtNum(totals.H)} đồng</b> (<i>Bằng chữ: ${esc(moneyWords(totals.H))}</i>). Thanh toán chuyển khoản hoặc tiền mặt và thanh lý hợp đồng. Lập thành 03 bản./.</p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr><td style="width:50%;"><b>ĐẠI DIỆN BÊN A — GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td><td style="width:50%;"><b>ĐẠI DIỆN BÊN B</b>${GAP}<b>${esc(voucher.lonBenBTen)}</b></td></tr>
        </table>
        <div class="page-break"></div>
        <div style="text-align:center;font-weight:bold;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div style="text-align:center;font-weight:bold;"><u>Độc lập – Tự do – Hạnh phúc</u></div>
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:10pt 0 6pt 0;">GIẤY GIAO NHẬN TIỀN</h2>
        <p style="text-indent:20pt;margin:4pt 0;">Hôm nay, ngày ${pTT.d} tháng ${pTT.m} năm ${pTT.y}, tại ${esc(tenDVTitle)}, tôi tên: <b>${esc(voucher.lonBenBTen)}</b> • CCCD: ${esc(voucher.lonBenBCCCD)} (cấp ngày ${esc(voucher.lonBenBNgayCap)}) • Địa chỉ: ${esc(voucher.lonBenBDiaChi)}.</p>
        <p style="text-indent:20pt;margin:4pt 0;">Tôi đã nhận của Ông/Bà <b>${esc(giaoVu)}</b> (công tác tại ${esc(tenDVTitle)}) số tiền: <b>${fmtNum(totals.H)} đồng</b> (<i>Bằng chữ: ${esc(moneyWords(totals.H))}</i>). Lý do: Tiền mua lợn giống theo Hợp đồng số ${esc(voucher.lonSoHD)} lập ngày ${pDX.d}/${pDX.m}/${pDX.y} cho lớp ${esc(maLop)}. Giấy biên nhận lập thành 02 bản, mỗi bên giữ 01 bản./.</p>
        <table class="no-border" style="margin-top:16pt;text-align:center;">
          <tr><td style="width:50%;"><b>BÊN GIAO TIỀN</b>${GAP}<b>${esc(giaoVu)}</b></td><td style="width:50%;"><b>BÊN NHẬN TIỀN</b>${GAP}<b>${esc(voucher.lonBenBTen)}</b></td></tr>
        </table>`;
    }

    if (docKey === "bk_khd_lon") {
      return `
        <div style="font-weight:bold;">Đơn vị: ${esc(tenDVTitle)}</div>
        <div>Mã QHNS: ${esc(maQHNS)} • MST: ${esc(mstDV)} • Địa chỉ: ${esc(diaChiDV)}</div>
        <h2 style="text-align:center;font-size:13.5pt;font-weight:bold;margin:8pt 0 2pt 0;">BẢNG KÊ THU MUA HÀNG HÓA, DỊCH VỤ MUA VÀO KHÔNG CÓ HÓA ĐƠN</h2>
        <div style="text-align:center;font-style:italic;margin-bottom:6pt;">Ngày ${pDX.d} tháng ${pDX.m} năm ${pDX.y}</div>
        <p style="margin:3pt 0;">Người mua hàng hóa, dịch vụ: <b>${esc(giaoVu)}</b> • Bộ phận: ${esc(boPhan)}</p>
        <table style="font-size:11pt;margin:6pt 0;">
          <thead>
            <tr><th rowspan="2">Ngày mua</th><th colspan="3">Người bán</th><th colspan="4">Hàng hóa mua</th></tr>
            <tr><th>Tên người bán</th><th>Địa chỉ</th><th>Số CCCD</th><th>Tên mặt hàng</th><th>ĐVT</th><th>SL</th><th>Đơn giá / Thành tiền</th></tr>
          </thead>
          <tbody>
            <tr>
              <td style="text-align:center;">${pDX.d}/${pDX.m}/${pDX.y}</td>
              <td><b>${esc(voucher.lonBenBTen)}</b></td>
              <td>${esc(voucher.lonBenBDiaChi)}</td>
              <td style="text-align:center;">${esc(voucher.lonBenBCCCD)}</td>
              <td>${esc(voucher.lonTenGiong)} (${lonCon} con)</td>
              <td style="text-align:center;">Kg</td>
              <td style="text-align:center;">${lonKg}</td>
              <td style="text-align:right;">${fmtNum(lonDG)} đ<br/><b>${fmtNum(totals.H)} đ</b></td>
            </tr>
            <tr style="font-weight:bold;"><td colspan="7" style="text-align:center;">Tổng cộng tiền</td><td style="text-align:right;">${fmtNum(totals.H)} đ</td></tr>
          </tbody>
        </table>
        <p style="margin:4pt 0;"><b>Tổng tiền bằng chữ:</b> <i>${esc(moneyWords(totals.H))}</i></p>
        <table class="no-border" style="margin-top:14pt;text-align:center;">
          <tr>
            <td style="width:33%;"><b>Giám đốc</b>${GAP}<b>${esc(giamDoc)}</b></td>
            <td style="width:33%;"><b>Kế toán trưởng</b>${GAP}<b>${esc(keToan)}</b></td>
            <td style="width:34%;"><i>${esc(diaDanhKy)}, ngày ${pDX.d}/${pDX.m}/${pDX.y}</i><br/><b>Người mua hàng</b>${GAP}<b>${esc(giaoVu)}</b></td>
          </tr>
        </table>`;
    }

    if (docKey === "bk_mua_lon") {
      return renderBangKeCK(`MUA CON GIỐNG ĐỂ THỰC HÀNH<br/>NGHỀ ${esc(nghe.toUpperCase())}, MÃ LỚP ${esc(maLop)} — NĂM ${pTT.y}`, voucher.lonBenBTen, voucher.lonBenBCCCD, voucher.lonBenBDiaChi, voucher.lonBenBSTK, voucher.lonBenBNganHang, totals.H, "Tổng tiền mua con giống", pTT);
    }

    if (docKey === "gdntt_mua_lon") {
      return renderGiayDNTT(`Thanh toán tiền mua con giống để thực hành nghề <b>${esc(nghe)}</b>; mã lớp <b>${esc(maLop)}</b>.`, totals.H, pTT, voucher.lonBenBTen, voucher.lonBenBDiaChi, true);
    }

    if (docKey === "pc_mua_lon") {
      return `
        <table class="no-border" style="width:100%;margin-bottom:6pt;">
          <tr>
            <td style="width:55%;vertical-align:top;"><b>Đơn vị: ${esc(tenDVTitle)}</b><br/>Mã đơn vị QHNS: ${esc(maQHNS)}</td>
            <td style="width:45%;text-align:center;font-size:10.5pt;"><b>Mẫu số C41 - BB</b><br/><i>(Ban hành kèm theo Thông tư số 107/2017/TT-BTC<br/>ngày 10/10/2017 của BTC)</i></td>
          </tr>
        </table>
        <table class="no-border" style="width:100%;margin-bottom:6pt;">
          <tr>
            <td style="width:68%;text-align:center;">
              <h2 style="font-size:15pt;font-weight:bold;margin:4pt 0 2pt 0;">PHIẾU CHI</h2>
              <i>Ngày ${pTT.d} tháng ${pTT.m} năm ${pTT.y}</i><br/>Số: ................
            </td>
            <td style="width:32%;font-size:11pt;vertical-align:top;">Quyển số: ............<br/>Nợ: ...................<br/>Có: ...................</td>
          </tr>
        </table>
        <p style="margin:4pt 0;">Họ, tên người nhận tiền: <b>${esc(voucher.lonBenBTen)}</b></p>
        <p style="margin:4pt 0;">Địa chỉ: ${esc(voucher.lonBenBDiaChi)}</p>
        <p style="margin:4pt 0;">Lý do chi: Thanh toán tiền mua con giống để thực hành nghề <b>${esc(nghe)}</b>; mã lớp <b>${esc(maLop)}</b>, năm ${pTT.y}.</p>
        <p style="margin:4pt 0;">Số tiền: <b>${fmtNum(totals.H)} đồng</b> (<i>Viết bằng chữ: <b>${esc(moneyWords(totals.H))}</b></i>)</p>
        <p style="margin:4pt 0;">Kèm theo: ........................................................................ Chứng từ kế toán.</p>
        <table class="no-border" style="margin-top:12pt;text-align:center;">
          <tr>
            <td style="width:33%;"><b>Thủ trưởng đơn vị</b>${GAP}<b>${esc(giamDoc)}</b></td>
            <td style="width:33%;"><b>Kế toán trưởng</b>${GAP}<b>${esc(keToan)}</b></td>
            <td style="width:34%;"><b>Người lập</b>${GAP}<b>${esc(keToan)}</b></td>
          </tr>
        </table>
        <p style="margin:10pt 0 4pt 0;border-bottom:1pt dashed #dc2626;padding-bottom:6pt;">Đã nhận đủ số tiền (Viết bằng chữ): <b>${esc(moneyWords(totals.H))}</b></p>
        <table class="no-border" style="margin-top:6pt;text-align:center;">
          <tr>
            <td style="width:50%;"><b>Thủ quỹ</b><br/><i>(Ký, họ tên)</i>${GAP}<b>${esc(thuQuy)}</b></td>
            <td style="width:50%;"><i>${esc(diaDanhKy)}, ngày ${pTT.d} tháng ${pTT.m} năm ${pTT.y}</i><br/><b>Người nhận tiền</b>${GAP}<b>${esc(voucher.lonBenBTen)}</b></td>
          </tr>
        </table>`;
    }

    if (docKey === "bb_thuhoi_sp") {
      return `
        <div style="text-align:center;font-weight:bold;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div style="text-align:center;font-weight:bold;"><u>Độc lập – Tự do – Hạnh phúc</u></div>
        <h2 style="text-align:center;font-size:13.5pt;font-weight:bold;margin:8pt 0 2pt 0;">BIÊN BẢN<br/>THU HỒI VÀ XỬ LÝ SẢN PHẨM THU HỒI SAU THỰC HÀNH</h2>
        <div style="text-align:center;font-weight:bold;margin-bottom:6pt;">Lớp đào tạo nghề: ${esc(nghe)}, mã lớp ${esc(maLop)} tại ${esc(diaDiem)}</div>
        <p style="text-indent:20pt;margin:3pt 0;">Hôm nay, ngày ${pTT.d} tháng ${pTT.m} năm ${pTT.y}, tại ${esc(diaDiem)}, chúng tôi gồm:</p>
        <p style="margin:3pt 0;"><b>I. BÊN THU HỒI: ${esc(tenDVTitle)}</b> — 1. Ông <b>${esc(giamDoc)}</b> (Giám đốc); 2. Ông/Bà <b>${esc(giaoVu)}</b> (Giáo vụ); 3. Ông/Bà <b>${esc(gvLop)}</b> (Giáo viên giảng dạy). Địa chỉ: ${esc(diaChiDV)} • ĐT: ${esc(dienThoaiDV)}.</p>
        <p style="margin:3pt 0;"><b>II. BÊN BỊ THU HỒI: Lớp đào tạo nghề ${esc(nghe)}, mã lớp ${esc(maLop)}</b><br/>1. Đại diện học viên: <b>${esc(voucher.lonDaiDienHV)}</b> (Học viên lớp) • 2. Đại diện địa phương: <b>${esc(voucher.lonDaiDienThon)}</b> (Thôn trưởng tại ${esc(diaDiem)}).</p>
        <p style="margin:4pt 0;"><b>1. Bên thu hồi tiến hành thu hồi 100% sản phẩm mô hình sau thực hành:</b></p>
        <table style="font-size:11.5pt;margin:5pt 0;">
          <thead><tr><th style="width:7%;">STT</th><th style="width:18%;">Loại sản phẩm</th><th>Mô tả</th><th style="width:13%;">Số lượng</th><th style="width:28%;">Đề nghị xử lý sản phẩm</th></tr></thead>
          <tbody><tr><td style="text-align:center;">01</td><td>Lợn thịt</td><td>Cân nặng bình quân ${esc(voucher.lonSpCanNangBQ || "56kg/con")}</td><td style="text-align:center;font-weight:bold;">${String(lonCon).padStart(2, "0")} con</td><td>Tặng lại cho tập thể lớp tham gia thực hành liên hoan cuối khóa.</td></tr></tbody>
        </table>
        <p style="text-indent:20pt;margin:4pt 0;">Các sản phẩm thu hồi được các bên thống nhất tặng lại cho tập thể học viên lớp ${esc(maLop)} chế biến liên hoan cuối khóa. Biên bản lập thành 03 bản, mỗi bên giữ 01 bản./.</p>
        <table class="no-border" style="margin-top:12pt;text-align:center;">
          <tr><td style="width:50%;"><b>GIÁO VIÊN QUẢN LÝ LỚP</b>${GAP}<b>${esc(gvLop)}</b></td><td style="width:50%;"><b>ĐẠI DIỆN HỌC VIÊN</b>${GAP}<b>${esc(voucher.lonDaiDienHV)}</b></td></tr>
          <tr><td style="padding-top:14pt;"><b>ĐẠI DIỆN LÃNH ĐẠO<br/>${esc(tenDV)}</b>${GAP}<b>${esc(giamDoc)}</b></td><td style="padding-top:14pt;"><b>XÁC NHẬN CỦA ĐỊA PHƯƠNG</b>${GAP}<b>${esc(voucher.lonDaiDienThon)}</b></td></tr>
        </table>`;
    }

    if (docKey && docKey.startsWith("vc_extra_")) {
      const exDef = ((voucher && voucher.extraDocs) || []).find(x => x.key === docKey);
      return `${hdrND30(pDX)}
        <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:10pt 0 4pt 0;">${esc((exDef && exDef.title || "CHỨNG TỪ LỚP HỌC").toUpperCase())}</h2>
        <div style="text-align:center;font-style:italic;margin-bottom:8pt;">Lớp nghề: ${esc(nghe)} — Mã lớp: ${esc(maLop)} — Địa điểm: ${esc(diaDiem)}</div>
        <p style="text-indent:24pt;margin:6pt 0;">Căn cứ Quyết định mở lớp số ${esc(soQD)} của Giám đốc ${esc(tenDVTitle)};</p>
        <p style="text-indent:24pt;margin:6pt 0;">Nội dung chứng từ: ......................................................................................................................................</p>
        <table class="no-border" style="margin-top:18pt;text-align:center;">
          <tr>
            <td style="width:33%;"><b>BP GIÁO VỤ</b>${GAP}<b>${esc(giaoVu)}</b></td>
            <td style="width:33%;"><b>BP KẾ TOÁN</b>${GAP}<b>${esc(keToan)}</b></td>
            <td style="width:34%;"><b>GIÁM ĐỐC</b>${GAP}<b>${esc(giamDoc)}</b></td>
          </tr>
        </table>`;
    }

    // H8: BIÊN BẢN CHO TẶNG SẢN PHẨM & ĐƠN XIN NHẬN LẠI SẢN PHẨM THỰC HÀNH
    return `
      <div style="text-align:center;font-weight:bold;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
      <div style="text-align:center;font-weight:bold;"><u>Độc lập – Tự do – Hạnh phúc</u></div>
      <h2 style="text-align:center;font-size:13.5pt;font-weight:bold;margin:8pt 0 2pt 0;">BIÊN BẢN<br/>Về việc xử lý sản phẩm sau thực hành bằng hình thức cho tặng cho tập thể</h2>
      <div style="text-align:center;font-weight:bold;margin-bottom:6pt;">Lớp đào tạo nghề: ${esc(nghe)}, mã lớp ${esc(maLop)} tại ${esc(diaDiem)}</div>
      <p style="text-indent:20pt;margin:3pt 0;">Hôm nay, ngày ${pTT.d} tháng ${pTT.m} năm ${pTT.y}, tại ${esc(diaDiem)}, Bên cho tặng (<b>${esc(tenDVTitle)}</b>: Giám đốc <b>${esc(giamDoc)}</b>, Giáo vụ <b>${esc(giaoVu)}</b>, GVCN <b>${esc(gvLop)}</b>) tiến hành bàn giao cho tặng cho tập thể lớp <b>${esc(maLop)}</b> (Đại diện HV: <b>${esc(voucher.lonDaiDienHV)}</b>; Đại diện địa phương: <b>${esc(voucher.lonDaiDienThon)}</b>):</p>
      <table style="font-size:11.5pt;margin:6pt 0;">
        <thead><tr><th style="width:7%;">STT</th><th style="width:18%;">Loại sản phẩm</th><th>Mô tả</th><th style="width:13%;">Số lượng</th><th style="width:28%;">Đề nghị xử lý</th></tr></thead>
        <tbody><tr><td style="text-align:center;">01</td><td>Lợn thịt</td><td>Cân nặng bình quân ${esc(voucher.lonSpCanNangBQ || "56kg/con")}</td><td style="text-align:center;font-weight:bold;">${String(lonCon).padStart(2, "0")} con</td><td>Tặng lại cho tập thể lớp tham gia thực hành liên hoan cuối khóa.</td></tr></tbody>
      </table>
      <p style="text-indent:20pt;margin:4pt 0;">Biên bản được lập thành 03 bản, mỗi bên giữ 01 bản có giá trị như nhau./.</p>
      <table class="no-border" style="margin-top:12pt;text-align:center;">
        <tr><td style="width:50%;"><b>GIÁO VIÊN QUẢN LÝ LỚP</b>${GAP}<b>${esc(gvLop)}</b></td><td style="width:50%;"><b>ĐẠI DIỆN HỌC VIÊN</b>${GAP}<b>${esc(voucher.lonDaiDienHV)}</b></td></tr>
        <tr><td style="padding-top:14pt;"><b>ĐẠI DIỆN LÃNH ĐẠO<br/>${esc(tenDV)}</b>${GAP}<b>${esc(giamDoc)}</b></td><td style="padding-top:14pt;"><b>XÁC NHẬN CỦA ĐỊA PHƯƠNG</b>${GAP}<b>${esc(voucher.lonDaiDienThon)}</b></td></tr>
      </table>
      <div class="page-break"></div>
      <div style="text-align:center;font-weight:bold;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
      <div style="text-align:center;font-weight:bold;"><u>Độc lập – Tự do – Hạnh phúc</u></div>
      <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:12pt 0 4pt 0;">ĐƠN XIN NHẬN LẠI SẢN PHẨM THỰC HÀNH</h2>
      <div style="text-align:center;font-weight:bold;margin-bottom:10pt;">Nghề: ${esc(nghe)}, mã lớp ${esc(maLop)} tại ${esc(diaDiem)}</div>
      <p style="text-indent:24pt;margin:5pt 0;">Tôi tên: <b>${esc(voucher.lonDaiDienHV)}</b> là học viên của lớp đào tạo nghề: <b>${esc(nghe)}</b>, mã lớp <b>${esc(maLop)}</b> năm ${pTT.y}.</p>
      <p style="text-indent:24pt;margin:5pt 0;">Thay mặt cho lớp tôi xin lại sản phẩm thực hành cho tập thể là <b>${String(lonCon).padStart(2, "0")} con lợn</b> dùng để thực hành nghề ${esc(nghe)} tại ${esc(diaDiem)}.</p>
      <p style="text-indent:24pt;margin:5pt 0;">Mục đích: Để chế biến các món ăn từ lợn khi tổng kết cuối khóa và hỗ trợ cho lớp học.</p>
      <p style="text-indent:24pt;margin:5pt 0;">Rất mong ${esc(tenDVTitle)} tạo điều kiện để thực hiện theo mong muốn của lớp. Tôi xin chân thành cảm ơn./.</p>
      <table class="no-border" style="margin-top:20pt;"><tr><td style="width:55%;"></td><td style="width:45%;text-align:center;"><i>${esc(diaDanhKy)}, ngày ${pTT.d} tháng ${pTT.m} năm ${pTT.y}</i><br/><b>Đại diện học viên</b>${GAP}<b>${esc(voucher.lonDaiDienHV)}</b></td></tr></table>`;
  }

  // Xuất Excel chuẩn (.xlsx) cho TẤT CẢ các biểu mẫu định dạng XLSX trong 8 nhóm A → H!
  function buildVoucherExcelArray(settings, lop, voucher, docKey, students = []) {
    if (typeof window === "undefined" || !window.XLSX) throw new Error("Cần thư viện SheetJS (XLSX)!");
    const cq = String((settings && settings.coQuanChuQuan) || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const tenDV = String((settings && settings.tenDonVi) || "TRUNG TÂM GDNN - GDTX HOÀI ÂN").toUpperCase();
    const tenDVTitle = (settings && settings.tenDonVi) || "Trung tâm GDNN - GDTX Hoài Ân";
    const diaDanhKy = (settings && settings.diaDanhKy) || "Hoài Ân";
    const giamDoc = (settings && settings.giamDoc) || "Nguyễn Thanh Trực";
    const phoGD = (settings && settings.phoGiamDoc) || "Nguyễn Văn Tương";
    const keToan = (settings && settings.keToan) || "Lê Thị Phước";
    const giaoVu = (voucher && voucher.nguoiDeNghi) || (settings && settings.toTruongVPGV) || "Nguyễn Diệp An";
    const gvLop = (lop && lop.giaoVienCN) || (settings && settings.giaoVienMacDinh) || "Huỳnh Khánh Nhi";
    const maLop = (lop && lop.maLop) || (voucher && voucher.maLop) || "TIAL.26.26";
    const nghe = (lop && lop.tenNgheVN) || (voucher && voucher.tenNgheVN) || "Kỹ năng sử dụng CNTT cơ bản";
    const diaDiem = (lop && lop.diaDiem) || (voucher && voucher.diaDiem) || "";
    const totals = calcGroupTotals(voucher);
    const pD = parseDateParts(voucher && voucher.ngayLapDeXuat);
    const pTT = parseDateParts(voucher && voucher.ngayThanhToan);
    const wb = window.XLSX.utils.book_new();

    const pushSheet = (name, aoa, widths) => {
      const ws = window.XLSX.utils.aoa_to_sheet(aoa);
      if (widths) ws["!cols"] = widths.map(w => ({ wch: w }));
      window.XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
    };

    if (docKey === "ds_kn_vpp") {
      const sortedSt = (window.GDNN_RAW_CONVERTER && window.GDNN_RAW_CONVERTER.sortStudentsVietnameseABC)
        ? window.GDNN_RAW_CONVERTER.sortStudentsVietnameseABC(students || []) : (students || []);
      const aoa = [
        [cq, "", "", "", "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"],
        [tenDV, "", "", "", "Độc lập - Tự do - Hạnh phúc"],
        [`DANH SÁCH HỌC VIÊN LỚP ${maLop} (${nghe}) NHẬN VPP, HỒ SƠ, GIÁO TRÌNH — NĂM ${pD.y}`],
        [],
        ["STT", "Họ đệm", "Tên", "Ngày sinh", "Số CCCD", "Bút bi TL (Cây)", "Vở 96T (Quyển)", "Hồ sơ (Bộ)", "Giáo trình (Tập)", "Ký nhận"],
        ...sortedSt.map((s, i) => [i + 1, s.hoDem || "", s.ten || "", s.ngaySinh || "", s.cccd || "", 1, 1, 1, 1, ""]),
        ["", "Tổng cộng", "", "", "", sortedSt.length, sortedSt.length, sortedSt.length, sortedSt.length, ""],
        [],
        ["Người lập", "", "", "", "", "GIÁM ĐỐC"], [], [], [], [giaoVu, "", "", "", "", giamDoc]
      ];
      pushSheet("DS_KyNhan_VPP", aoa, [6, 18, 10, 12, 15, 13, 13, 12, 14, 16]);
    } else if (docKey === "dx_kg_vpp" || docKey === "dx_nvl") {
      const list = docKey === "dx_kg_vpp" ? (voucher.items || []) : (voucher.nvlItems || []);
      const aoa = [
        [cq, "", "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"],
        [tenDV, "", "Độc lập - Tự do - Hạnh phúc"],
        ["", "", `${diaDanhKy}, ngày ${pD.d} tháng ${pD.m} năm ${pD.y}`],
        [docKey === "dx_kg_vpp" ? "ĐỀ XUẤT MUA SẮM KHAI GIẢNG & VPP" : "ĐỀ XUẤT MUA SẮM VẬT TƯ, NVL & PHÔI LIỆU"],
        [`Nghề: ${nghe} — Mã lớp: ${maLop} — Địa điểm: ${diaDiem}`],
        [`Kính gửi: Lãnh đạo ${tenDVTitle}`], [],
        ["STT", "Tên hàng hóa, dịch vụ", "ĐVT", "SL", "Ghi chú"],
        ...list.map((it, i) => [i + 1, it.ten, it.dvt, Number(it.sl || 0), it.ghiChu || ""]),
        [],
        [docKey === "dx_kg_vpp" ? "BP GIÁO VỤ" : "NGƯỜI ĐỀ XUẤT", "BP CHUYÊN MÔN", "", "PHÊ DUYỆT CỦA GIÁM ĐỐC"],
        [], [], [],
        [docKey === "dx_kg_vpp" ? giaoVu : gvLop, phoGD, "", giamDoc]
      ];
      pushSheet(docKey === "dx_kg_vpp" ? "DeXuat_KG_VPP" : "DeXuat_NVL", aoa, [7, 50, 10, 10, 18]);
    } else if (docKey === "bb_bg_nvl") {
      const aoa = [
        ["CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"], ["Độc lập - Tự do - Hạnh phúc"],
        ["BIÊN BẢN GIAO NHẬN HÀNG HÓA NỘI BỘ (NVL THỰC HÀNH)"],
        [`Lớp: ${maLop} — Nghề: ${nghe} — Tại ${tenDVTitle}`],
        [`Bên giao: ${giaoVu} (Giáo vụ) • Bên nhận: ${gvLop} (GVCN)`], [],
        ["STT", "Tên vật tư", "ĐVT", "Số lượng", "Ghi chú"],
        ...(voucher.nvlItems || []).map((it, i) => [i + 1, it.ten, it.dvt, Number(it.sl || 0), it.ghiChu || ""]),
        [], ["ĐẠI DIỆN BÊN GIAO", "", "", "ĐẠI DIỆN BÊN NHẬN"], [], [], [], [giaoVu, "", "", gvLop]
      ];
      pushSheet("BienBan_BanGiao_NVL", aoa, [7, 46, 10, 12, 18]);
    } else if (docKey === "bk_thue_dd" || docKey === "bk_thue_dat" || docKey === "bk_thue_bo" || docKey === "bk_mua_lon") {
      const cfg = docKey === "bk_thue_dd"
        ? { sh: "BK_ThueDiaDiem", tt: "THUÊ ĐỊA ĐIỂM HỌC", nm: voucher.ddBenATen, cc: voucher.ddBenACCCD, ad: diaDiem, sk: `${voucher.ddBenASTK} (${voucher.ddBenANganHang})`, am: totals.C }
        : (docKey === "bk_thue_dat"
          ? { sh: "BK_ThueDatVuon", tt: "THUÊ ĐẤT VƯỜN THỰC HÀNH", nm: voucher.datBenATen, cc: voucher.datBenACCCD, ad: voucher.datBenADiaChi, sk: `${voucher.datBenASTK} (${voucher.datBenANganHang})`, am: totals.F }
          : (docKey === "bk_thue_bo"
            ? { sh: "BK_ThueTrauBo", tt: "THUÊ TRÂU BÒ & CHUỒNG TRẠI", nm: voucher.boBenBTen, cc: voucher.boBenBCCCD, ad: voucher.boBenBDiaChi, sk: `${voucher.boBenBSTK} (${voucher.boBenBNganHang})`, am: totals.G }
            : { sh: "BK_MuaConGiong", tt: "MUA CON GIỐNG THỰC HÀNH", nm: voucher.lonBenBTen, cc: voucher.lonBenBCCCD, ad: voucher.lonBenBDiaChi, sk: `${voucher.lonBenBSTK} (${voucher.lonBenBNganHang})`, am: totals.H }));
      const aoa = [
        [cq, "", "", "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"],
        [tenDV, "", "", "Độc lập - Tự do - Hạnh phúc"],
        [`BẢNG KÊ THANH TOÁN TIỀN ${cfg.tt} — LỚP ${maLop} (${nghe}) — NĂM ${pTT.y}`],
        [`Địa điểm: ${diaDiem} • Thời gian: ${fmtDateVN(voucher.tuNgay)} → ${fmtDateVN(voucher.denNgay)}`], [],
        ["TT", "Họ và Tên", "Số CCCD", "Địa chỉ", "Số tài khoản", "Tổng tiền (đ)", "Ghi chú"],
        [1, cfg.nm, cfg.cc, cfg.ad, cfg.sk, cfg.am, ""],
        ["", "Tổng cộng", "", "", "", cfg.am, ""],
        [`Số tiền bằng chữ: ${moneyWords(cfg.am)}`], [],
        ["Người lập", "", "", `${diaDanhKy}, ngày ${pTT.d}/${pTT.m}/${pTT.y} — GIÁM ĐỐC`], [], [], [],
        [giaoVu, "", "", giamDoc]
      ];
      pushSheet(cfg.sh, aoa, [6, 22, 15, 30, 22, 16, 12]);
    } else {
      // Các bảng DỰ TRÙ KINH PHÍ (A2, B1, C1, D2, E1, F1, G1, H1)
      let shName = "DuTru_KinhPhi", heading = "DỰ TRÙ KINH PHÍ", rowsData = [], sumVal = 0;
      if (docKey === "dt_kg_vpp") {
        shName = "DuTru_KG_VPP"; heading = "DỰ TRÙ KINH PHÍ KHAI GIẢNG & VPP"; sumVal = totals.A;
        rowsData = (voucher.items || []).map((it, i) => [i + 1, it.ten, it.dvt, Number(it.sl || 0), Number(it.donGia || 0), Number(it.sl || 0) * Number(it.donGia || 0)]);
      } else if (docKey === "dt_bg_incc") {
        shName = "DuTru_BeGiang_InCC"; heading = "DỰ TRÙ KINH PHÍ BẾ GIẢNG & IN CHỨNG CHỈ"; sumVal = totals.B;
        rowsData = [[1, "In chứng chỉ nghề phôi mẫu sơ cấp 190×135mm hai mặt", "Cái", Number(voucher.inCCSoLuong || voucher.siSo || 25), Number(voucher.inCCDonGia || 50000), totals.B]];
      } else if (docKey === "dt_thue_dd") {
        shName = "DuTru_ThueDiaDiem"; heading = "DỰ TRÙ KINH PHÍ THUÊ ĐỊA ĐIỂM HỌC"; sumVal = totals.C;
        rowsData = [[1, `Thuê địa điểm học tại ${diaDiem}`, "Tháng", Number(voucher.ddSoThang || 3), Math.round(totals.C / Math.max(1, Number(voucher.ddSoThang || 3))), totals.C]];
      } else if (docKey === "dt_nvl") {
        shName = "DuTru_NVL"; heading = "DỰ TRÙ KINH PHÍ VẬT TƯ, NVL & PHÔI LIỆU"; sumVal = totals.D;
        rowsData = (voucher.nvlItems || []).map((it, i) => [i + 1, it.ten, it.dvt, Number(it.sl || 0), Number(it.donGia || 0), Number(it.sl || 0) * Number(it.donGia || 0)]);
      } else if (docKey === "dt_vc") {
        shName = "DuTru_VanChuyen"; heading = "DỰ TRÙ KINH PHÍ VẬN CHUYỂN THIẾT BỊ"; sumVal = totals.E;
        rowsData = [[1, `Thuê xe vận chuyển thiết bị từ ${tenDVTitle} ↔ ${diaDiem}`, "Chuyến", Number(voucher.vcSoChuyen || 2), Number(voucher.vcDonGia || 500000), totals.E]];
      } else if (docKey === "dt_thue_dat") {
        shName = "DuTru_ThueDatVuon"; heading = "DỰ TRÙ KINH PHÍ THUÊ ĐẤT VƯỜN THỰC HÀNH"; sumVal = totals.F;
        rowsData = [[1, `Thuê đất vườn thực hành nghề ${nghe}`, "Tháng", Number(voucher.datSoThang || 3), Math.round(totals.F / Math.max(1, Number(voucher.datSoThang || 3))), totals.F]];
      } else if (docKey === "dt_thue_bo") {
        shName = "DuTru_ThueTrauBo"; heading = "DỰ TRÙ KINH PHÍ THUÊ TRÂU, BÒ & CHUỒNG TRẠI"; sumVal = totals.G;
        rowsData = (voucher.boItems || []).map((b, i) => [i + 1, b.ten, "Con", Number(b.sl || 0), Number(b.donGia || 0), Number(b.sl || 0) * Number(b.donGia || 0)]);
      } else {
        shName = "DuTru_MuaLonGiong"; heading = "DỰ TRÙ KINH PHÍ MUA LỢN GIỐNG THỰC HÀNH"; sumVal = totals.H;
        const c = Number(voucher.lonSoCon || 2);
        rowsData = [[1, `Lợn giống (${voucher.lonTenGiong} — ${voucher.lonTongKg} kg × ${fmtNum(voucher.lonDonGiaKg)} đ/kg)`, "Con", c, Math.round(totals.H / Math.max(1, c)), totals.H]];
      }
      const aoa = [
        [cq, "", "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"],
        [tenDV, "", "Độc lập - Tự do - Hạnh phúc"],
        ["", "", `${diaDanhKy}, ngày ${pD.d} tháng ${pD.m} năm ${pD.y}`],
        [heading],
        [`Nghề: ${nghe} — Mã lớp: ${maLop} — Địa điểm: ${diaDiem}`],
        [`Kính gửi: Lãnh đạo ${tenDVTitle}`], [],
        ["STT", "Tên hàng hóa, dịch vụ", "ĐVT", "SL", "Đơn giá", "Thành tiền"],
        ...rowsData,
        ["TỔNG CỘNG", "", "", "", "", sumVal],
        [`Số tiền bằng chữ: ${moneyWords(sumVal)}`], [],
        ["BP GIÁO VỤ", "", "BP KẾ TOÁN", "", "PHÊ DUYỆT CỦA GIÁM ĐỐC"], [], [], [],
        [giaoVu, "", keToan, "", giamDoc]
      ];
      pushSheet(shName, aoa, [7, 50, 10, 9, 14, 16]);
    }
    return window.XLSX.write(wb, { bookType: "xlsx", type: "array" });
  }


  function getDocsForVoucher(voucher) {
    const base = getDocsForSector((voucher && voucher.sector) || "phi_nong_nghiep");
    const hidden = new Set((voucher && voucher.hiddenDocKeys) || []);
    const extras = Array.isArray(voucher && voucher.extraDocs) ? voucher.extraDocs : [];
    return base.filter(d => !hidden.has(d.key)).concat(extras);
  }

  function addExtraDocToVoucher(voucher, title, group = "A", ext = "DOC", desc = "") {
    if (!voucher) return { ok: false, message: "Không tìm thấy kho chứng từ lớp!" };
    const cleanTitle = String(title || "").trim();
    if (!cleanTitle) return { ok: false, message: "Vui lòng nhập tên chứng từ bổ sung!" };
    voucher.extraDocs = voucher.extraDocs || [];
    const doc = {
      key: `vc_extra_${Date.now()}`,
      group: group || "A",
      sector: "all",
      ext: String(ext || "DOC").toUpperCase(),
      title: cleanTitle,
      desc: String(desc || "Chứng từ bổ sung của lớp do Giáo vụ tạo.").trim(),
      isExtra: true
    };
    voucher.extraDocs.push(doc);
    return { ok: true, doc };
  }

  function deleteDocFromVoucher(voucher, docKey) {
    if (!voucher) return { ok: false };
    const isExtra = Array.isArray(voucher.extraDocs) && voucher.extraDocs.some(d => d.key === docKey);
    if (voucher.customDocHtml && voucher.customDocHtml[docKey]) {
      delete voucher.customDocHtml[docKey];
      if (!isExtra) return { ok: true, mode: "reset_edit" };
    }
    if (isExtra) {
      voucher.extraDocs = voucher.extraDocs.filter(d => d.key !== docKey);
      return { ok: true, mode: "removed_extra" };
    }
    voucher.hiddenDocKeys = voucher.hiddenDocKeys || [];
    if (!voucher.hiddenDocKeys.includes(docKey)) voucher.hiddenDocKeys.push(docKey);
    return { ok: true, mode: "hidden_builtin" };
  }

  function deleteClassVoucherFolder(yearObj, lopId) {
    const map = ensureVoucherState(yearObj);
    if (!map[lopId]) return { ok: false, message: "Không tìm thấy kho chứng từ này!" };
    if (map[lopId].status === "cho_bgd_duyet" || map[lopId].status === "bgd_da_duyet") {
      return { ok: false, message: "🔒 Kho chứng từ đã gửi / đã được Ban Giám đốc duyệt — không thể xóa!" };
    }
    delete map[lopId];
    return { ok: true };
  }

  function listAllVoucherFolders(yearObj, settings = {}) {
    const map = ensureVoucherState(yearObj);
    const lops = (yearObj && yearObj.lopList) || [];
    lops.forEach(l => {
      const st = ((yearObj && yearObj.hocVienList) || []).filter(h => h.lopId === l.id);
      getOrCreateClassVoucher(yearObj, l, st, settings);
    });
    return Object.values(map).sort((a, b) => String(a.maLop || "").localeCompare(String(b.maLop || ""), "vi", { numeric: true }));
  }



  // Rà soát mức độ ĐỦ / THIẾU nguồn dữ liệu cho từng nhóm chứng từ của lớp (v3.9.5)
  function computeVoucherReadiness(voucher, lop, students = []) {
    if (!voucher) return null;
    const hvCnt = (students && students.length) || Number(voucher.siSo || (lop && lop.siSo) || 0);
    const hasQD = Boolean(voucher.soQDMoLop && !String(voucher.soQDMoLop).includes("..."));
    const hasKH = Boolean(voucher.soKeHoach && !String(voucher.soKeHoach).includes("..."));
    const tots = calcGroupTotals(voucher);
    const groups = getGroupsForSector(voucher.sector || "phi_nong_nghiep");
    const checks = groups.map(g => {
      const missing = [];
      if (!hasQD) missing.push("Chưa điền Số QĐ mở lớp");
      if (!hasKH) missing.push("Chưa điền Số Kế hoạch");
      if (hvCnt <= 0) missing.push("Chưa có sĩ số HV");
      if (g.key === "A" && tots.A <= 0) missing.push("Chưa có dự toán VPP");
      if (g.key === "B" && tots.B <= 0) missing.push("Chưa có dự toán In CC");
      if (g.key === "C") {
        if (tots.C <= 0) missing.push("Chưa có tiền thuê ĐĐ");
        if (!voucher.ddBenATen || !voucher.ddBenASTK) missing.push("Thiếu tên/STK chủ địa điểm");
      }
      if (g.key === "D" && tots.D <= 0) missing.push("Chưa có dự toán NVL");
      if (g.key === "E" && tots.E <= 0) missing.push("Chưa có tiền vận chuyển");
      if (g.key === "F" && tots.F <= 0) missing.push("Chưa có tiền thuê đất vườn");
      if (g.key === "G" && tots.G <= 0) missing.push("Chưa có tiền thuê trâu bò");
      if (g.key === "H" && tots.H <= 0) missing.push("Chưa có tiền mua lợn giống");
      const ready = missing.length === 0;
      const gDocs = getDocsForVoucher(voucher).filter(d => d.group === g.key);
      return {
        key: g.key, icon: g.icon, title: g.title, short: g.short,
        docCount: gDocs.length, amount: tots[g.key] || 0,
        ready, missing
      };
    });
    const readyCount = checks.filter(c => c.ready).length;
    return {
      hasQD, hasKH, hvCnt,
      checks, readyCount, totalGroups: checks.length,
      pct: checks.length ? Math.round((readyCount / checks.length) * 100) : 0,
      allReady: readyCount === checks.length
    };
  }

  // Xuất FILE MẪU DỰ TOÁN ĐẦU VÀO CHUẨN OOXML CÓ BẢNG BIỂU ĐẸP GIỐNG FORM 30 CỘT (v3.9.7)
  async function buildVoucherBudgetTemplateXlsx(settings, lop, voucher) {
    const cq = String((settings && settings.coQuanChuQuan) || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const dv = String((settings && settings.tenDonVi) || "TRUNG TÂM GDNN - GDTX HOÀI ÂN").toUpperCase();
    const maLop = (lop && lop.maLop) || (voucher && voucher.maLop) || "TIAL.26.26";
    const nghe = (lop && lop.tenNgheVN) || (voucher && voucher.tenNgheVN) || "Kỹ năng sử dụng CNTT cơ bản";
    const diaDiem = (lop && lop.diaDiem) || (voucher && voucher.diaDiem) || "Huyện Hoài Ân, tỉnh Gia Lai";
    const tots = calcGroupTotals(voucher || {});
    const siSo = Number((voucher && voucher.siSo) || (lop && lop.siSo) || 25);
    const vppPerHv = siSo > 0 ? Math.round((tots.A || 1500000) / siSo) : 60000;

    const items = [
      { code: "SO_QD",          name: "Số Quyết định mở lớp",                                    val: (voucher && voucher.soQDMoLop) || "24/QĐ-TTGDNN-GDTX", isNum: false, note: "VD: 24/QĐ-TTGDNN-GDTX (Tự điền vào 100% chứng từ)" },
      { code: "NGAY_QD",        name: "Ngày Quyết định mở lớp (YYYY-MM-DD hoặc DD/MM/YYYY)",     val: (voucher && voucher.ngayQDMoLop) || "2026-09-25",      isNum: false, note: "VD: 25/09/2026 hoặc 2026-09-25" },
      { code: "SO_KH",          name: "Số Kế hoạch đào tạo / Kế hoạch mở lớp",                   val: (voucher && voucher.soKeHoach) || "26/KH-TTGDNN-GDTX", isNum: false, note: "VD: 26/KH-TTGDNN-GDTX" },
      { code: "NGAY_KH",        name: "Ngày Kế hoạch đào tạo",                                   val: (voucher && voucher.ngayKeHoach) || "2026-09-25",      isNum: false, note: "VD: 25/09/2026 hoặc 2026-09-25" },
      { code: "SI_SO",          name: "Sĩ số học viên lớp",                                      val: siSo,                                                   isNum: true,  note: "Học viên (Tự đồng bộ SL VPP & In Chứng chỉ)" },
      { code: "TIEN_VPP_HV",    name: "Nhóm A — Định mức Khai giảng & VPP / 1 học viên (đ)",     val: vppPerHv,                                               isNum: true,  note: "Bút + Vở + Hồ sơ + Phô tô (mặc định 60.000đ/HV)" },
      { code: "TIEN_IN_CC",     name: "Nhóm B — Đơn giá In chứng chỉ / 1 cái (đ)",               val: Number((voucher && voucher.inCCDonGia) || 50000),       isNum: true,  note: "Mặc định 50.000đ/cái × sĩ số học viên" },
      { code: "TIEN_THUE_DD",   name: "Nhóm C — Tổng kinh phí Thuê địa điểm học / khóa (đ)",     val: Number((voucher && voucher.ddGiaTri) || 3000000),       isNum: true,  note: "VD: 3.000.000 đ/khóa học" },
      { code: "TIEN_NVL",       name: "Nhóm D — Tổng dự toán Vật tư, NVL & Phôi liệu (đ)",       val: tots.D || 1230000,                                      isNum: true,  note: "Tự phân bổ tỷ lệ vào danh mục vật tư NVL" },
      { code: "TIEN_VC",        name: "Nhóm E — Tổng kinh phí Thuê xe vận chuyển (2 chuyến) (đ)",val: tots.E || 1000000,                                      isNum: true,  note: "VD: 1.000.000 đ (500.000đ × 2 chuyến đi–về)" },
      { code: "TIEN_DAT_VUON",  name: "Nhóm F (Nông nghiệp) — Thuê đất vườn thực hành (đ)",      val: Number((voucher && voucher.datGiaTri) || 1000000),      isNum: true,  note: "Chỉ áp dụng cho nhóm nghề Nông nghiệp" },
      { code: "TIEN_TRAU_BO",   name: "Nhóm G (Nông nghiệp) — Thuê trâu, bò & chuồng trại (đ)",  val: tots.G || 3580000,                                      isNum: true,  note: "Chỉ áp dụng cho nghề Chăn nuôi trâu, bò" },
      { code: "TIEN_LON_GIONG", name: "Nhóm H (Nông nghiệp) — Mua lợn giống thực hành (đ)",      val: tots.H || 3000000,                                      isNum: true,  note: "Chỉ áp dụng cho nghề Nuôi lợn rừng, lợn thả" }
    ];

    // Fallback SheetJS nếu không có JSZip
    if (typeof window === "undefined" || !window.JSZip) {
      if (typeof window === "undefined" || !window.XLSX) throw new Error("Cần thư viện JSZip hoặc XLSX!");
      const wb = window.XLSX.utils.book_new();
      const aoa = [
        [cq, "", "", "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", ""],
        [dv, "", "", "Độc lập - Tự do - Hạnh phúc", ""],
        [`MẪU FILE DỰ TOÁN & NGUỒN DỮ LIỆU ĐẦU VÀO BỘ CHỨNG TỪ — LỚP ${maLop}`],
        [`Nghề: ${nghe} • Địa điểm: ${diaDiem}`],
        ["STT", "MÃ TRƯỜNG", "HẠNG MỤC / THÔNG TIN CĂN CỨ", "GIÁ TRỊ NHẬP", "ĐƠN VỊ / GHI CHÚ"],
        ...items.map((it, i) => [i + 1, it.code, it.name, it.val, it.note])
      ];
      const ws = window.XLSX.utils.aoa_to_sheet(aoa);
      ws["!cols"] = [{ wch: 6 }, { wch: 18 }, { wch: 48 }, { wch: 22 }, { wch: 42 }];
      window.XLSX.utils.book_append_sheet(wb, ws, "Mau_DuToan_ChungTu");
      return window.XLSX.write(wb, { bookType: "xlsx", type: "array" });
    }

    const xEsc = (s) => String(s === null || s === undefined ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
    const colL = (i) => String.fromCharCode(65 + i);

    const rowsDef = [
      { r: 1, h: 20, cells: [{ c: 0, v: cq, s: 1 }, { c: 3, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: dv, s: 3 }, { c: 3, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 3, h: 26, cells: [{ c: 0, v: `MẪU FILE DỰ TOÁN & NGUỒN DỮ LIỆU ĐẦU VÀO BỘ CHỨNG TỪ — LỚP ${maLop}`, s: 4 }] },
      { r: 4, h: 20, cells: [{ c: 0, v: `Nghề đào tạo: ${nghe} • Địa điểm: ${diaDiem}`, s: 5 }] },
      { r: 5, h: 24, cells: [{ c: 0, v: "Lưu ý: Chỉ cần chỉnh sửa các ô nền vàng ở cột D (GIÁ TRỊ NHẬP) rồi úp file lên hệ thống để tự động đồng bộ toàn bộ 41 chứng từ lớp!", s: 6 }] },
      { r: 6, h: 28, cells: [
        { c: 0, v: "STT", s: 7 },
        { c: 1, v: "MÃ TRƯỜNG", s: 7 },
        { c: 2, v: "HẠNG MỤC / THÔNG TIN CĂN CỨ", s: 7 },
        { c: 3, v: "GIÁ TRỊ NHẬP", s: 7 },
        { c: 4, v: "ĐƠN VỊ / GHI CHÚ", s: 7 }
      ] }
    ];

    const isAgri = voucher && voucher.sector === "nong_nghiep";
    let estSum = (vppPerHv * siSo) + (Number((voucher && voucher.inCCDonGia) || 50000) * siSo)
      + Number((voucher && voucher.ddGiaTri) || 3000000) + (tots.D || 1230000) + (tots.E || 1000000);
    if (isAgri) estSum += Number((voucher && voucher.datGiaTri) || 1000000) + (tots.G || 3580000) + (tots.H || 3000000);

    items.forEach((it, idx) => {
      const rn = 7 + idx;
      const isMoney = it.isNum && it.code !== "SI_SO";
      rowsDef.push({
        r: rn, h: 23,
        cells: [
          { c: 0, v: idx + 1, t: "n", s: 8 },
          { c: 1, v: it.code, s: 12 },
          { c: 2, v: it.name, s: 9 },
          it.isNum
            ? { c: 3, v: Number(it.val || 0), t: "n", s: isMoney ? 10 : 11 }
            : { c: 3, v: String(it.val || ""), s: 11 },
          { c: 4, v: it.note, s: 9 }
        ]
      });
    });

    // Dòng tổng cộng công thức chuẩn Excel có cached <v>
    const sumRow = 7 + items.length;
    const sumFormula = isAgri
      ? "D11*D12+D11*D13+D14+D15+D16+D17+D18+D19"
      : "D11*D12+D11*D13+D14+D15+D16";
    rowsDef.push({
      r: sumRow, h: 25,
      cells: [
        { c: 0, v: "", s: 13 },
        { c: 1, v: "", s: 13 },
        { c: 2, v: `TỔNG KINH PHÍ DỰ TRÙ BỘ CHỨNG TỪ (${isAgri ? "Nhóm A → H • Nông nghiệp" : "Nhóm A → E • Phi nông nghiệp"})`, s: 13 },
        { c: 3, f: sumFormula, v: Math.round(estSum), t: "n", s: 14 },
        { c: 4, v: "Tự tính = SL×VPP + SL×InCC + ĐĐ + NVL + VC", s: 13 }
      ]
    });

    const merges = ["A1:C1", "D1:E1", "A2:C2", "D2:E2", "A3:E3", "A4:E4", "A5:E5", `A${sumRow}:C${sumRow}`];
    const widths = [6.5, 18.5, 50, 23, 44];

    const buildWsXml = (rList, wList, mList) => {
      const colsXml = wList.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("");
      const rowsXml = rList.map(r => {
        const ht = r.h ? ` ht="${r.h}" customHeight="1"` : "";
        const cXml = r.cells.map(c => {
          const ref = `${colL(c.c)}${r.r}`;
          const sA = c.s !== undefined ? ` s="${c.s}"` : "";
          if (c.f) return `<c r="${ref}"${sA}><f>${xEsc(c.f)}</f><v>${c.v}</v></c>`;
          if (c.t === "n") return `<c r="${ref}"${sA}><v>${c.v}</v></c>`;
          if (c.v === "" || c.v === null || c.v === undefined) return `<c r="${ref}"${sA}/>`;
          return `<c r="${ref}" t="inlineStr"${sA}><is><t xml:space="preserve">${xEsc(c.v)}</t></is></c>`;
        }).join("");
        return `<row r="${r.r}"${ht}>${cXml}</row>`;
      }).join("");
      const mXml = mList.length ? `<mergeCells count="${mList.length}">${mList.map(m => `<mergeCell ref="${m}"/>`).join("")}</mergeCells>` : "";
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
  <sheetViews><sheetView workbookViewId="0"/></sheetViews>
  <sheetFormatPr defaultRowHeight="22"/>
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml}</sheetData>
  ${mXml}
  <printOptions horizontalCentered="1"/>
  <pageMargins left="0.4" right="0.4" top="0.4" bottom="0.4" header="0.2" footer="0.2"/>
  <pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="1"/>
</worksheet>`;
    };

    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="6">
    <font><sz val="12"/><name val="Times New Roman"/></font>
    <font><b/><sz val="12"/><name val="Times New Roman"/></font>
    <font><b/><u/><sz val="12"/><name val="Times New Roman"/></font>
    <font><b/><sz val="14"/><color rgb="FF0E2652"/><name val="Times New Roman"/></font>
    <font><i/><sz val="11"/><color rgb="FF334155"/><name val="Times New Roman"/></font>
    <font><b/><sz val="11"/><color rgb="FF0E2652"/><name val="Times New Roman"/></font>
  </fonts>
  <fills count="6">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFDCE9F8"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFFBEB"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE8F5EE"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF4F7FB"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border><left style="thin" color="FF94A3B8"/><right style="thin" color="FF94A3B8"/><top style="thin" color="FF94A3B8"/><bottom style="thin" color="FF94A3B8"/><diagonal/></border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="15">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="4" fillId="3" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="5" fillId="2" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="3" fontId="1" fillId="3" borderId="1" xfId="0" applyAlignment="1" applyNumberFormat="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="3" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="5" fillId="5" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="5" fillId="4" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="3" fontId="1" fillId="4" borderId="1" xfId="0" applyAlignment="1" applyNumberFormat="1"><alignment horizontal="right" vertical="center"/></xf>
  </cellXfs>
</styleSheet>`;

    const zip = new window.JSZip();
    zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`);
    zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`);
    zip.file("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Mau_DuToan_ChungTu" sheetId="1" r:id="rId1"/></sheets>
</workbook>`);
    zip.file("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`);
    zip.file("xl/styles.xml", stylesXml);
    zip.file("xl/worksheets/sheet1.xml", buildWsXml(rowsDef, widths, merges));
    return await zip.generateAsync({ type: "arraybuffer" });
  }

  // Đọc FILE DỰ TOÁN (.xlsx/.xls) đã điền để tự nạp số QĐ, ngày QĐ, số KH & toàn bộ số tiền vào Bộ chứng từ!
  function applyBudgetExcelToVoucher(arrayBuf, voucher, lop) {
    if (typeof window === "undefined" || !window.XLSX) throw new Error("Cần thư viện SheetJS (XLSX)!");
    const wb = window.XLSX.read(new Uint8Array(arrayBuf), { type: "array" });
    const kv = {};
    const numOf = (x) => {
      const s = String(x === null || x === undefined ? "" : x).replace(/[^\d.,\-]/g, "").replace(/\.(?=\d{3}\b)/g, "").replace(",", ".");
      const n = parseFloat(s);
      return isNaN(n) ? 0 : n;
    };
    const toIso = (raw) => {
      const s = String(raw || "").trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
      const m = s.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})$/);
      if (!m) return "";
      let y = parseInt(m[3], 10); if (y < 100) y += 2000;
      return `${y}-${String(parseInt(m[2], 10)).padStart(2, "0")}-${String(parseInt(m[1], 10)).padStart(2, "0")}`;
    };

    wb.SheetNames.forEach(sn => {
      const rows = window.XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: "" });
      const KNOWN_CODES = ["SO_QD","NGAY_QD","SO_KH","NGAY_KH","SI_SO","TIEN_VPP_HV","TIEN_IN_CC","TIEN_THUE_DD","TIEN_NVL","TIEN_VC","TIEN_DAT_VUON","TIEN_TRAU_BO","TIEN_LON_GIONG"];
      rows.forEach(r => {
        if (!Array.isArray(r) || r.length < 2) return;
        const c0 = String(r[0] || "").trim().toUpperCase();
        const c1u = String(r[1] || "").trim().toUpperCase();
        if (KNOWN_CODES.includes(c1u)) {
          kv[c1u] = r[3] !== undefined && String(r[3]).trim() !== "" ? r[3] : r[2];
        } else if (KNOWN_CODES.includes(c0)) {
          kv[c0] = r[2] !== undefined && String(r[2]).trim() !== "" ? r[2] : r[1];
        } else {
          const c1 = `${r[1] || ""} ${r[2] || ""}`.trim().toLowerCase();
          // Hỗ trợ nhận diện mềm từ cả file Dự toán 3 phần QĐ 3966 thông thường!
          const amt = numOf(r[r.length - 1] || r[4] || r[3] || r[2]);
          if (c1.includes("văn phòng phẩm") || c1.includes("hồ sơ, tài liệu")) { if (amt > 0 && !kv.TIEN_VPP_TONG) kv.TIEN_VPP_TONG = amt; }
          else if (c1.includes("phôi") || c1.includes("in chứng chỉ")) { if (amt > 0 && !kv.TIEN_IN_CC_TONG) kv.TIEN_IN_CC_TONG = amt; }
          else if (c1.includes("thuê phòng") || c1.includes("thuê địa điểm")) { if (amt > 0 && !kv.TIEN_THUE_DD) kv.TIEN_THUE_DD = amt; }
          else if (c1.includes("vật tư") || c1.includes("nguyên vật liệu")) { if (amt > 0 && !kv.TIEN_NVL) kv.TIEN_NVL = amt; }
          else if (c1.includes("vận chuyển")) { if (amt > 0 && !kv.TIEN_VC) kv.TIEN_VC = amt; }
        }
      });
    });

    const updated = [];
    if (kv.SO_QD) { voucher.soQDMoLop = String(kv.SO_QD).trim(); if (lop) lop.soQDMoLop = voucher.soQDMoLop; updated.push("Số QĐ"); }
    if (kv.NGAY_QD) { const iso = toIso(kv.NGAY_QD); if (iso) { voucher.ngayQDMoLop = iso; if (lop) lop.ngayQDMoLop = iso; updated.push("Ngày QĐ"); } }
    if (kv.SO_KH) { voucher.soKeHoach = String(kv.SO_KH).trim(); if (lop) lop.soKeHoach = voucher.soKeHoach; updated.push("Số KH"); }
    if (kv.NGAY_KH) { const iso = toIso(kv.NGAY_KH); if (iso) { voucher.ngayKeHoach = iso; if (lop) lop.ngayKeHoach = iso; updated.push("Ngày KH"); } }
    const qty = numOf(kv.SI_SO) > 0 ? Math.round(numOf(kv.SI_SO)) : Math.max(1, Number(voucher.siSo || 25));
    if (numOf(kv.SI_SO) > 0) { voucher.siSo = qty; (voucher.items || []).forEach(it => { it.sl = qty; }); voucher.inCCSoLuong = qty; }

    if (numOf(kv.TIEN_VPP_HV) > 0) {
      const dmHV = numOf(kv.TIEN_VPP_HV);
      const baseSum = 6000 + 8000 + 10000;
      if (voucher.items && voucher.items[3]) voucher.items[3].donGia = Math.max(0, dmHV - baseSum);
      updated.push("Dự toán VPP");
    } else if (numOf(kv.TIEN_VPP_TONG) > 0 && qty > 0) {
      const perHv = Math.round(numOf(kv.TIEN_VPP_TONG) / qty);
      if (voucher.items && voucher.items[3]) voucher.items[3].donGia = Math.max(0, perHv - 24000);
      updated.push("Dự toán VPP");
    }
    if (numOf(kv.TIEN_IN_CC) > 0) { voucher.inCCDonGia = numOf(kv.TIEN_IN_CC); updated.push("In CC"); }
    else if (numOf(kv.TIEN_IN_CC_TONG) > 0 && qty > 0) { voucher.inCCDonGia = Math.round(numOf(kv.TIEN_IN_CC_TONG) / qty); updated.push("In CC"); }
    if (numOf(kv.TIEN_THUE_DD) > 0) { voucher.ddGiaTri = numOf(kv.TIEN_THUE_DD); updated.push("Thuê ĐĐ"); }
    if (numOf(kv.TIEN_NVL) > 0 && voucher.nvlItems && voucher.nvlItems.length) {
      const targetD = numOf(kv.TIEN_NVL);
      const curD = voucher.nvlItems.reduce((s, it) => s + Number(it.sl || 0) * Number(it.donGia || 0), 0);
      if (curD > 0) {
        const ratio = targetD / curD;
        voucher.nvlItems.forEach(it => { it.donGia = Math.max(1000, Math.round((Number(it.donGia || 0) * ratio) / 500) * 500); });
      }
      updated.push("Dự toán NVL");
    }
    if (numOf(kv.TIEN_VC) > 0) {
      const ch = Math.max(1, Number(voucher.vcSoChuyen || 2));
      voucher.vcDonGia = Math.round(numOf(kv.TIEN_VC) / ch);
      updated.push("Vận chuyển");
    }
    if (numOf(kv.TIEN_DAT_VUON) > 0) { voucher.datGiaTri = numOf(kv.TIEN_DAT_VUON); updated.push("Thuê đất"); }
    if (numOf(kv.TIEN_LON_GIONG) > 0) {
      const kg = Math.max(1, Number(voucher.lonTongKg || 24));
      voucher.lonDonGiaKg = Math.round(numOf(kv.TIEN_LON_GIONG) / kg);
      updated.push("Mua lợn");
    }
    voucher.budgetSourceNote = `Nạp từ file Dự toán lúc ${new Date().toLocaleString("vi-VN")}`;
    return { updated, totals: calcGroupTotals(voucher) };
  }

  // ĐỒNG BỘ TỰ ĐỘNG TỪ DỰ TOÁN KẾ TOÁN KHỞI TẠO BAN ĐẦU (Cách 2 — v3.9.5)
  function syncVoucherFromAccountingBudget(yearObj, lop, voucher, settings = {}) {
    if (!lop || !voucher) return { ok: false, message: "Thiếu dữ liệu lớp hoặc kho chứng từ!" };
    const fin = (window.GDNN_WORKFLOW && window.GDNN_WORKFLOW.calculateClassFinance2026)
      ? window.GDNN_WORKFLOW.calculateClassFinance2026(yearObj, lop.id)
      : null;
    const accBud = (yearObj && yearObj.accountingBudgets && yearObj.accountingBudgets[lop.id]) || null;
    if (!fin && !accBud) return { ok: false, message: "Chưa tìm thấy Dự toán Kế toán của lớp này!" };

    const cfg = (lop && lop.duToanConfig) || {};
    const qty = Math.max(1, (fin && fin.siSo) || Number(voucher.siSo || lop.siSo || 25));
    voucher.siSo = qty;
    (voucher.items || []).forEach(it => { it.sl = qty; });
    voucher.inCCSoLuong = qty;

    if (lop.soQDMoLop) voucher.soQDMoLop = lop.soQDMoLop;
    if (lop.ngayQDMoLop) voucher.ngayQDMoLop = lop.ngayQDMoLop;
    if (lop.soKeHoach) voucher.soKeHoach = lop.soKeHoach;
    if (lop.ngayKeHoach) voucher.ngayKeHoach = lop.ngayKeHoach;

    if (Number(cfg.hoSoVPPBo) > 0 && voucher.items && voucher.items[3]) {
      voucher.items[3].donGia = Math.max(0, Number(cfg.hoSoVPPBo) - 24000);
    }
    if (Number(cfg.phoiBangCai) > 0) voucher.inCCDonGia = Number(cfg.phoiBangCai);
    if (Number(cfg.thuePhongThang) > 0) {
      voucher.ddGiaTri = Number(cfg.thuePhongThang) * Number(voucher.ddSoThang || lop.soThang || 3);
    }
    if (Number(cfg.vanChuyenLan) > 0) {
      voucher.vcDonGia = Math.round(Number(cfg.vanChuyenLan) / Math.max(1, Number(voucher.vcSoChuyen || 2)));
    }
    if (Number(cfg.chiPhiVatTu) > 0 && voucher.nvlItems && voucher.nvlItems.length) {
      const curD = voucher.nvlItems.reduce((s, it) => s + Number(it.sl || 0) * Number(it.donGia || 0), 0);
      if (curD > 0) {
        const ratio = Number(cfg.chiPhiVatTu) / curD;
        voucher.nvlItems.forEach(it => { it.donGia = Math.max(1000, Math.round((Number(it.donGia || 0) * ratio) / 500) * 500); });
      }
    }
    voucher.budgetSourceNote = `Đồng bộ tự động từ Dự toán Kế toán (${accBud ? "Bản lưu Kế toán" : "Định mức QĐ 3966"}) lúc ${new Date().toLocaleString("vi-VN")}`;
    return { ok: true, totals: calcGroupTotals(voucher) };
  }

  // KHỞI TẠO & ĐÓNG GÓI NHANH TRỌN BỘ CHỨNG TỪ THEO THƯ MỤC TỪNG NHÓM (A_KhaiGiang_VPP/, D_NguyenVatLieu/, E_VanChuyen/... — v3.9.5)
  async function buildGroupedVouchersZipBlob(settings, lop, voucher, students = [], onlyReady = false) {
    if (typeof window === "undefined" || !window.JSZip) throw new Error("Cần thư viện JSZip!");
    const zip = new window.JSZip();
    const folderNames = {
      A: "A_KhaiGiang_VPP",
      B: "B_BeGiang_InChungChi",
      C: "C_ThueDiaDiem",
      D: "D_VatTu_NguyenVatLieu",
      E: "E_VanChuyen_ThietBi",
      F: "F_ThueDatVuon_NongNghiep",
      G: "G_ThueTrauBo_NongNghiep",
      H: "H_MuaLonGiong_XuLySP"
    };
    const readiness = computeVoucherReadiness(voucher, lop, students);
    const readyGroupSet = new Set((readiness ? readiness.checks : []).filter(c => c.ready).map(c => c.key));
    const docs = getDocsForVoucher(voucher);
    const code = (voucher.maLop || "Lop").replace(/[^\w\.\-]+/g, "_");
    let count = 0;

    for (const d of docs) {
      if (onlyReady && !readyGroupSet.has(d.group)) continue;
      const folder = folderNames[d.group] || ("Nhom_" + d.group);
      const isXlsx = d.ext === "XLSX" && !(voucher.customDocHtml && voucher.customDocHtml[d.key]);
      if (isXlsx && window.XLSX) {
        try {
          const arr = buildVoucherExcelArray(settings, lop, voucher, d.key, students);
          zip.file(`${folder}/${d.key}_${code}.xlsx`, arr);
          count++;
          continue;
        } catch {}
      }
      const htmlBody = renderVoucherDocHtml(settings, lop, voucher, d.key, false, students);
      const docWrap = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"/><style>body{font-family:"Times New Roman",serif;font-size:12pt;}table{width:100%;border-collapse:collapse;}td,th{border:0.75pt solid #000;padding:4pt;}table.no-border,table.no-border td,table.no-border th{border:none;}</style></head><body>${htmlBody}</body></html>`;
      zip.file(`${folder}/${d.key}_${code}.doc`, "\ufeff" + docWrap);
      count++;
    }
    const blob = await zip.generateAsync({ type: "blob", mimeType: "application/zip" });
    return { blob, count };
  }



  // ĐỒNG BỘ SỐ QĐ MỞ LỚP, NGÀY QĐ, SỐ KẾ HOẠCH & NGÀY KẾ HOẠCH TỪ HỒ SƠ MỞ LỚP (QĐ Mở lớp & Kế hoạch đào tạo — v3.9.7)
  function syncDecisionFromOpeningDossier(yearObj, lop, voucher, stateObj) {
    if (!voucher) return { ok: false, message: "Chưa tìm thấy kho chứng từ lớp!" };
    const found = [];
    const stripTags = (h) => String(h || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
    const parseVnDateIso = (d, m, y) => {
      const dd = String(parseInt(d, 10)).padStart(2, "0");
      const mm = String(parseInt(m, 10)).padStart(2, "0");
      const yy = String(y).length === 2 ? ("20" + y) : String(y);
      return `${yy}-${mm}-${dd}`;
    };

    // 1. Lấy từ thuộc tính lớp học trước
    if (lop) {
      if (lop.soQDMoLop && !String(lop.soQDMoLop).includes("...")) { voucher.soQDMoLop = lop.soQDMoLop; found.push("Số QĐ"); }
      if (lop.ngayQDMoLop) { voucher.ngayQDMoLop = lop.ngayQDMoLop; found.push("Ngày QĐ"); }
      else if (lop.ngayKhaiGiang) { voucher.ngayQDMoLop = lop.ngayKhaiGiang; }
      if (lop.soKeHoach && !String(lop.soKeHoach).includes("...")) { voucher.soKeHoach = lop.soKeHoach; found.push("Số KH"); }
      if (lop.ngayKeHoach) { voucher.ngayKeHoach = lop.ngayKeHoach; found.push("Ngày KH"); }
    }

    // 2. Quét nội dung file QĐ Mở lớp (`qd_molop`) & Kế hoạch đào tạo (`kh_daotao`) trong Hồ sơ Mở lớp / Hồ sơ Trung tâm
    const openEdits = (stateObj && stateObj.openingDocEdits) || {};
    const clsKey = (lop && lop.id) || voucher.lopId || "default";
    const qdHtml = openEdits[`${clsKey}::qd_molop`] || "";
    const khHtml = openEdits[`${clsKey}::kh_daotao`] || "";
    const qdTxt = stripTags(qdHtml);
    const khTxt = stripTags(khHtml);

    if (qdTxt) {
      const mSo = qdTxt.match(/S[oố]\s*:\s*([0-9A-Za-z\-]+\/QĐ[^\s,;]*)/i);
      if (mSo && !mSo[1].includes("...")) {
        voucher.soQDMoLop = mSo[1].trim();
        if (lop) lop.soQDMoLop = voucher.soQDMoLop;
        if (!found.includes("Số QĐ")) found.push("Số QĐ (từ file QĐ Mở lớp)");
      }
      const mDt = qdTxt.match(/ng[aà]y\s*(\d{1,2})\s*th[aá]ng\s*(\d{1,2})\s*n[aă]m\s*(\d{4})/i);
      if (mDt) {
        voucher.ngayQDMoLop = parseVnDateIso(mDt[1], mDt[2], mDt[3]);
        if (lop) lop.ngayQDMoLop = voucher.ngayQDMoLop;
        if (!found.includes("Ngày QĐ")) found.push("Ngày QĐ");
      }
    }
    if (khTxt) {
      const mSoKh = khTxt.match(/S[oố]\s*:\s*([0-9A-Za-z\-]+\/KH[^\s,;]*)/i);
      if (mSoKh && !mSoKh[1].includes("...")) {
        voucher.soKeHoach = mSoKh[1].trim();
        if (lop) lop.soKeHoach = voucher.soKeHoach;
        if (!found.includes("Số KH")) found.push("Số KH (từ file KHĐT)");
      }
      const mDtKh = khTxt.match(/ng[aà]y\s*(\d{1,2})\s*th[aá]ng\s*(\d{1,2})\s*n[aă]m\s*(\d{4})/i);
      if (mDtKh) {
        voucher.ngayKeHoach = parseVnDateIso(mDtKh[1], mDtKh[2], mDtKh[3]);
        if (lop) lop.ngayKeHoach = voucher.ngayKeHoach;
        if (!found.includes("Ngày KH")) found.push("Ngày KH");
      }
    }

    // 3. Nếu lớp đã có Hồ sơ Mở lớp gửi lên Trung tâm mà chưa nhập số hiệu chính thức -> cấp số hiệu chuẩn tự động theo mã lớp để không bị `...`!
    const hasOpenCenter = Boolean(((yearObj && yearObj.centerRecords) || []).some(r => (r.lopId === clsKey || r.maLop === voucher.maLop) && r.kind === "opening"));
    const seqNum = (String(voucher.maLop || "").match(/\.(\d{2})\./) || ["", "26"])[1];
    if ((!voucher.soQDMoLop || String(voucher.soQDMoLop).includes("...")) && (hasOpenCenter || lop)) {
      voucher.soQDMoLop = `${seqNum}/QĐ-TTGDNN-GDTX`;
      if (lop) lop.soQDMoLop = voucher.soQDMoLop;
      found.push(`Số QĐ (${voucher.soQDMoLop})`);
    }
    if ((!voucher.soKeHoach || String(voucher.soKeHoach).includes("...")) && (hasOpenCenter || lop)) {
      voucher.soKeHoach = `${seqNum}/KH-TTGDNN-GDTX`;
      if (lop) lop.soKeHoach = voucher.soKeHoach;
      found.push(`Số KH (${voucher.soKeHoach})`);
    }
    if (!voucher.ngayQDMoLop && lop && lop.ngayKhaiGiang) voucher.ngayQDMoLop = lop.ngayKhaiGiang;
    if (!voucher.ngayKeHoach) voucher.ngayKeHoach = voucher.ngayQDMoLop || (lop && lop.ngayKhaiGiang) || "2026-09-25";

    return { ok: true, found, soQDMoLop: voucher.soQDMoLop, ngayQDMoLop: voucher.ngayQDMoLop, soKeHoach: voucher.soKeHoach, ngayKeHoach: voucher.ngayKeHoach };
  }


  return {
    STATUS_META,
    GROUPS,
    DOC_DEFS,
    detectSectorForClass,
    getGroupsForSector,
    getDocsForSector,
    getDocsForVoucher,
    addExtraDocToVoucher,
    deleteDocFromVoucher,
    deleteClassVoucherFolder,
    listAllVoucherFolders,
    computeVoucherReadiness,
    buildVoucherBudgetTemplateXlsx,
    applyBudgetExcelToVoucher,
    syncVoucherFromAccountingBudget,
    syncDecisionFromOpeningDossier,
    buildGroupedVouchersZipBlob,
    getStatusMeta,
    defaultVppItems,
    defaultNvlItems,
    ensureVoucherState,
    getOrCreateClassVoucher,
    calcGroupTotals,
    calcTotalAmount,
    submitToDirector,
    directorApproveVoucher,
    directorReturnVoucher,
    getDirectorVisibleVouchers,
    renderVoucherDocHtml,
    buildVoucherExcelArray
  };
})();
