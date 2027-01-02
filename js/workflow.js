// Động cơ liên kết dữ liệu 1 chiều xuyên suốt 6 phân hệ GDNN & Kiểm toán chéo QA (v2.0.0)
window.GDNN_WORKFLOW = (function () {
  function fmtMoney(n) { return Math.round(Number(n || 0)).toLocaleString("vi-VN") + " đ"; }

  function numberToVietnameseWords(number) {
    const n = Math.round(Number(number || 0));
    if (n === 0) return "Không đồng chẵn./.";
    const digits = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
    const units = ["", " nghìn", " triệu", " tỷ", " nghìn tỷ"];
    function readTriple(num, showZeroHundred) {
      const h = Math.floor(num / 100), t = Math.floor((num % 100) / 10), u = num % 10;
      let s = "";
      if (h > 0 || showZeroHundred) { s += digits[h] + " trăm"; if (t === 0 && u > 0) s += " linh"; }
      if (t > 1) {
        s += (s ? " " : "") + digits[t] + " mươi";
        if (u === 1) s += " mốt"; else if (u === 4) s += " tư"; else if (u === 5) s += " lăm"; else if (u > 0) s += " " + digits[u];
      } else if (t === 1) {
        s += (s ? " " : "") + "mười";
        if (u === 5) s += " lăm"; else if (u > 0) s += " " + digits[u];
      } else if (u > 0) s += (s ? " " : "") + digits[u];
      return s.trim();
    }
    let tmp = Math.abs(n); const groups = [];
    while (tmp > 0) { groups.push(tmp % 1000); tmp = Math.floor(tmp / 1000); }
    const parts = [];
    for (let i = groups.length - 1; i >= 0; i--) {
      if (groups[i] > 0) parts.push(readTriple(groups[i], i < groups.length - 1) + units[i]);
    }
    let res = parts.join(" ").replace(/\s+/g, " ").trim();
    return (n < 0 ? "Âm " : "") + res.charAt(0).toUpperCase() + res.slice(1) + " đồng chẵn./.";
  }

  function calcModuleScore(m) {
    if (!m) return 0;
    if (m.tx1 !== undefined && m.ktkt !== undefined) {
      const qt = (Number(m.tx1 || 0) + Number(m.tx2 || 0) + 2 * Number(m.dk1 || 0) + 2 * Number(m.dk2 || 0)) / 6;
      return Number((0.4 * qt + 0.6 * Number(m.ktkt || 0)).toFixed(2));
    }
    return Number(Number(m.tk || 0).toFixed(2));
  }

  function calcStudentCourseResult(hv) {
    const rawMods = Array.isArray(hv.diemModules) ? hv.diemModules : [];
    const validPairs = rawMods.map((m, i) => ({ m, i })).filter(x => x.m && (x.m.tk !== undefined || x.m.ktkt !== undefined));
    if (validPairs.length === 0) return { dtb: 0, dtbDisplay: "0.0", xepLoai: "Chưa chấm", xepLoaiRL: "Tốt", dat: false, moduleScores: [] };
    const scores = rawMods.map(m => (m && (m.tk !== undefined || m.ktkt !== undefined)) ? calcModuleScore(m) : undefined);
    const validScores = validPairs.map(x => calcModuleScore(x.m));
    const dtb = Number((validScores.reduce((a, b) => a + b, 0) / validScores.length).toFixed(2));
    let xepLoai = "Không đạt", xepLoaiRL = "Trung bình", dat = false;
    if (dtb >= 9.0) { xepLoai = "Xuất sắc"; xepLoaiRL = "Xuất sắc"; dat = true; }
    else if (dtb >= 8.0) { xepLoai = "Giỏi"; xepLoaiRL = "Xuất sắc"; dat = true; }
    else if (dtb >= 7.0) { xepLoai = "Khá"; xepLoaiRL = "Tốt"; dat = true; }
    else if (dtb >= 6.0) { xepLoai = "TB Khá"; xepLoaiRL = "Khá"; dat = true; }
    else if (dtb >= 5.0) { xepLoai = "Trung bình"; xepLoaiRL = "Trung bình"; dat = true; }
    return { dtb, dtbDisplay: dtb.toFixed(1), xepLoai, xepLoaiRL, dat, moduleScores: scores };
  }

  function countChecklistDone(hv) {
    const ck = hv.hoSoChecklist || {};
    return ["donDK", "syll", "camKet", "donTroCap", "cccd", "minhChung"].filter(k => !!ck[k]).length;
  }

  function isPolicyEligibleForMeal(doiTuong) {
    const t = String(doiTuong || "").toLowerCase();
    return ["nghèo", "htn", "thu nhập thấp", "dân tộc", "dtts", "công", "khuyết tật", "thu hồi", "phụ nữ"].some(k => t.includes(k));
  }

  function getDinhMuc3966ForClass(lop) {
    const list = (window.GDNN_CATALOG && window.GDNN_CATALOG.dinhMuc21Nghe) || [];
    return list.find(x => x.phuLuc === Number(lop.phuLuc3966)) || list.find(x => x.phuLuc === 6) || null;
  }

  function calculateClassFinance2026(yearData, lopId) {
    const lop = yearData.lopList.find(l => l.id === lopId);
    if (!lop) return null;
    const students = yearData.hocVienList.filter(h => h.lopId === lopId);
    const siSo = students.length;
    const dm3966 = getDinhMuc3966ForClass(lop);
    const detail3966 = dm3966 && dm3966.detail ? dm3966.detail : null;
    const cfg = Object.assign({
      donGiaHoTroThucTe: 2000000, tuyenSinhHV: 200000, khaiBeGiangLan: 1000000, hoiDongTNNguoi: 200000,
      phoiBangCai: 40000, hoSoVPPBo: 60000, donGiaGioDayThucTe: 60000, chiPhiQuanLyLop: 2500000,
      chiPhiThietBi: 0, chiPhiVatTu: 10500000, chiPhiDienNang: 0, thuePhongThang: 1500000,
      vanChuyenLan: 0, hoTroTienAnNgay: 50000, hoTroDiLaiKhoa: 0
    }, lop.duToanConfig || {});

    const groups = {
      dttsNgheo: { label: "HV là DTTS thuộc hộ nghèo thiếu hụt chỉ số GD", tran: 3000000, count: 0 },
      hoNgheo: { label: "HV thuộc hộ nghèo không thiếu hụt chỉ số GD", tran: 2500000, count: 0 },
      canNgheo: { label: "HV thuộc hộ cận nghèo", tran: 2500000, count: 0 },
      thoatNgheo36: { label: "HV thuộc hộ thoát nghèo trong 36 tháng", tran: 2500000, count: 0 },
      thuNhapThap: { label: "HV thuộc hộ có thu nhập thấp / khác", tran: 2500000, count: 0 }
    };
    students.forEach(s => {
      const dt = String(s.doiTuong || "").toLowerCase();
      const dtts = String(s.danToc || "").toLowerCase() !== "kinh";
      if (dt.includes("thoát nghèo") || dt.includes("htn")) groups.thoatNgheo36.count++;
      else if (dt.includes("cận nghèo")) groups.canNgheo.count++;
      else if (dt.includes("hộ nghèo") && dtts) groups.dttsNgheo.count++;
      else if (dt.includes("hộ nghèo")) groups.hoNgheo.count++;
      else groups.thuNhapThap.count++;
    });
    const phanARows = Object.values(groups).map(g => ({ ...g, donGiaThucTe: cfg.donGiaHoTroThucTe, thanhTien: g.count * cfg.donGiaHoTroThucTe }));
    const tongPhanA = phanARows.reduce((s, r) => s + r.thanhTien, 0);

    const soGioLT = Number(lop.soGioLT || 75);
    const soGioTHKT = Number(lop.soGioTH || 480) + Number(lop.soGioKT || 10);
    const soThang = Number(lop.soThang || 3);
    const isLuuDong = lop.hinhThucToChuc !== "tai_co_so";

    const b1_tuyenSinh = siSo * cfg.tuyenSinhHV, b1_khaiBe = 2 * cfg.khaiBeGiangLan, b1_hdXetTN = 5 * cfg.hoiDongTNNguoi;
    const b1_phoiBang = siSo * cfg.phoiBangCai, b1_hoSoVPP = siSo * cfg.hoSoVPPBo;
    const b_I = b1_tuyenSinh + b1_khaiBe + b1_hdXetTN + b1_phoiBang + b1_hoSoVPP;
    const b2_lt = soGioLT * cfg.donGiaGioDayThucTe, b2_th = soGioTHKT * cfg.donGiaGioDayThucTe, b2_ql = Number(cfg.chiPhiQuanLyLop || 0);
    const b_II = b2_lt + b2_th + b2_ql;
    const b_III = Number(cfg.chiPhiThietBi || 0), b_IV = Number(cfg.chiPhiVatTu || 0), b_V = Number(cfg.chiPhiDienNang || 0);
    const b_VI = isLuuDong ? (soThang * Number(cfg.thuePhongThang || 0) + 2 * Number(cfg.vanChuyenLan || 0)) : 0;
    const tongPhanB = b_I + b_II + b_III + b_IV + b_V + b_VI;
    const dmQuanLy3966 = detail3966 ? Math.round(detail3966.gioQL_hv * 35 * 34400) : 2994348;

    const soNgayKH = Number(lop.soNgayKeHoach || 60);
    const soHVHuongAn = students.filter(s => isPolicyEligibleForMeal(s.doiTuong)).length;
    const duToanTienAn = soHVHuongAn * soNgayKH * cfg.hoTroTienAnNgay;
    const duToanDiLai = soHVHuongAn * Number(cfg.hoTroDiLaiKhoa || 0);
    const tongPhanC_DuToan = duToanTienAn + duToanDiLai;
    const tongDuToanBC = tongPhanB + tongPhanC_DuToan;

    const tongNgayCongThucTe = students.reduce((s, h) => s + Number(h.soNgayThucHoc || 0), 0);
    const soHVDat = students.filter(h => calcStudentCourseResult(h).dat).length;
    const quyetToanTienAn = students.reduce((s, h) => s + (isPolicyEligibleForMeal(h.doiTuong) ? Number(h.soNgayThucHoc || 0) * cfg.hoTroTienAnNgay : 0), 0);
    const quyetToanPhoiBang = soHVDat * cfg.phoiBangCai;
    const quyetToanB = tongPhanB - b1_phoiBang + quyetToanPhoiBang;
    const tongQuyetToanBC = quyetToanB + quyetToanTienAn + duToanDiLai;

    return {
      lop, siSo, soHVDat, soHVHuongAn, soNgayKH, tongNgayCongThucTe, dm3966, detail3966, dmQuanLy3966, cfg,
      phanARows, tongPhanA, vuotTran4TrieuND338: Number(cfg.donGiaHoTroThucTe || 0) > 4000000,
      phanB: {
        I: b_I, II: b_II, III: b_III, IV: b_IV, V: b_V, VI: b_VI,
        chiTiet: { b1_tuyenSinh, b1_khaiBe, b1_hdXetTN, b1_phoiBang, b1_hoSoVPP, b2_lt, b2_th, b2_ql, soGioLT, soGioTHKT, soThang, isLuuDong },
        tong: tongPhanB, vuotTranA: tongPhanB > tongPhanA, chenhLechTranA: tongPhanA - tongPhanB
      },
      phanC: { duToanTienAn, duToanDiLai, tongDuToan: tongPhanC_DuToan, quyetToanTienAn, tietKiemTienAn: duToanTienAn - quyetToanTienAn },
      tongDuToanBC, tongQuyetToanBC, tietKiemTong: tongDuToanBC - tongQuyetToanBC,
      bangChuDuToan: numberToVietnameseWords(tongDuToanBC),
      bangChuQuyetToan: numberToVietnameseWords(tongQuyetToanBC)
    };
  }


  // Tính tổng số phút giáo án chuẩn xác (không cộng trùng dòng cha "3" khi đã có tiểu mục con "3.1..3.5")
  function calcLessonPlanMinutes(ga) {
    if (!ga) return 0;
    const steps = Array.isArray(ga.buocLenLop) ? ga.buocLenLop : [];
    const hasSub3 = steps.some(b => /^3\.\d+/.test(String(b.tt || "").trim()));
    const stepsMin = steps.reduce((sum, b) => {
      const tt = String(b.tt || "").trim();
      if (hasSub3 && (tt === "3" || tt === "3.")) return sum;
      return sum + Number(b.phut || 0);
    }, 0);
    const onDinh = ga.loai === "kiem_tra" ? 5 : Number(ga.thoiGianOnDinh || 0);
    return stepsMin + onDinh;
  }

  function auditClassConsistency(yearData, lopId) {
    const lop = yearData.lopList.find(l => l.id === lopId);
    if (!lop) return [];
    const students = yearData.hocVienList.filter(h => h.lopId === lopId);
    const issues = [];
    const missingDocs = students.filter(h => countChecklistDone(h) < 6);
    issues.push(missingDocs.length > 0
      ? { ok: false, level: "warn", module: "Tuyển sinh", area: "Hồ sơ Tuyển sinh", jumpMod: "tuyensinh", jumpSub: "hocvien", btnLabel: "Bổ sung HS", msg: `${missingDocs.length}/${students.length} học viên chưa đủ 6/6 hồ sơ đăng ký.` }
      : { ok: true,  level: "ok",   module: "Tuyển sinh", area: "Hồ sơ Tuyển sinh", jumpMod: "tuyensinh", jumpSub: "hocvien", btnLabel: "Xem DS HV", msg: `100% học viên (${students.length}/${students.length}) đã đủ 6/6 hồ sơ tuyển sinh.` });

    const tongGioKH = Number(lop.soGioLT || 0) + Number(lop.soGioTH || 0) + Number(lop.soGioKT || 0);
    const tongGioGV = Number(lop.gioGV1 || 0) + Number(lop.gioGV2 || 0);
    issues.push(tongGioKH !== tongGioGV
      ? { ok: false, level: "error", module: "Hồ sơ GV", area: "Giờ giảng dạy & PPCT", jumpMod: "hoso", jumpSub: "ppct", btnLabel: "Chỉnh giờ", msg: `Lệch giờ giảng: Kế hoạch ${tongGioKH}h ≠ Phân công GV (${tongGioGV}h).` }
      : { ok: true,  level: "ok",    module: "Hồ sơ GV", area: "Giờ giảng dạy & PPCT", jumpMod: "hoso", jumpSub: "ppct", btnLabel: "Mở PPCT", msg: `Khớp 100% giờ giảng dạy: ${tongGioKH} giờ (GV1: ${lop.gioGV1}h, GV2: ${lop.gioGV2}h).` });

    const serialSet = new Set(), dupSerial = [];
    students.forEach(s => { if (s.soHieuCC) { if (serialSet.has(s.soHieuCC)) dupSerial.push(s.soHieuCC); serialSet.add(s.soHieuCC); } });
    const uniqDup = Array.from(new Set(dupSerial));
    const dupPreview = uniqDup.length > 4 ? `${uniqDup.slice(0, 3).join(", ")} … ${uniqDup[uniqDup.length - 1]}` : uniqDup.join(", ");
    issues.push(dupSerial.length > 0
      ? {
          ok: false, level: "error", module: "In Bằng", area: "Số hiệu Chứng chỉ",
          jumpMod: "hosotrungtam", jumpSub: "all", btnLabel: "Cấp lại số CC",
          msg: `Phát hiện ${dupSerial.length} lượt trùng Số hiệu chứng chỉ (${uniqDup.length} mã: ${dupPreview}).`,
          detailList: uniqDup
        }
      : { ok: true, level: "ok", module: "In Bằng", area: "Số hiệu Chứng chỉ", jumpMod: "inbang", jumpSub: "print", btnLabel: "Mở In Bằng", msg: `Không trùng Số hiệu CC • ${students.filter(s => calcStudentCourseResult(s).dat).length}/${students.length} HV đạt tốt nghiệp.` });

    const fin = calculateClassFinance2026(yearData, lopId);
    if (fin) {
      issues.push(fin.phanB.vuotTranA
        ? { ok: false, level: "error", module: "Dự toán", area: "Dự toán & Tiền ăn", jumpMod: "chiphi", jumpSub: "dutoan", btnLabel: "Rà soát", msg: `Phần B (${fmtMoney(fin.phanB.tong)}) vượt Trần A (${fmtMoney(fin.tongPhanA)})!` }
        : { ok: true,  level: "ok",    module: "Dự toán", area: "Dự toán & Tiền ăn", jumpMod: "chiphi", jumpSub: "dutoan", btnLabel: "Xem Dự toán", msg: `Cân đối đạt chuẩn (B = ${fmtMoney(fin.phanB.tong)} / Trần A = ${fmtMoney(fin.tongPhanA)}) • Tiền ăn ${fmtMoney(fin.phanC.quyetToanTienAn)} (${fin.tongNgayCongThucTe} ngày).` });
    }

    const gas = (yearData.giaoAnList || []).filter(g => g.lopId === lopId);
    const badGa = gas.filter(g => Math.abs(calcLessonPlanMinutes(g) - Number(g.thoiLuongGio || 0) * 60) > 15);
    if (badGa.length > 0) issues.push({ ok: false, level: "warn", module: "Giáo án", area: "Thời lượng Giáo án", jumpMod: "hoso", jumpSub: "giaoan", btnLabel: "Kiểm tra GA", msg: `${badGa.length} giáo án lệch tổng phút so với tiêu đề.` });
    else if (gas.length > 0) issues.push({ ok: true, level: "ok", module: "Giáo án", area: "Thời lượng Giáo án", jumpMod: "hoso", jumpSub: "giaoan", btnLabel: "Xem Giáo án", msg: `${gas.length} giáo án khớp thời lượng tiêu chuẩn.` });
    return issues;
  }

  return { fmtMoney, numberToVietnameseWords, calcModuleScore, calcStudentCourseResult, countChecklistDone, isPolicyEligibleForMeal, getDinhMuc3966ForClass, calculateClassFinance2026, calcLessonPlanMinutes, auditClassConsistency };
})();


// =========================================================================
// MÔ-ĐUN LUỒNG DỮ LIỆU KHÉP KÍN 11 BƯỚC & KIỂM SOÁT PHÁP LÝ 2026–2027 (v1.2)
// Bổ sung cộng thêm trong js/workflow.js (giữ đúng 94 tệp dự án gốc)
// KHÔNG thay đổi bất kỳ công thức lõi nào của PPCT, Giáo án AI, Đề KT 25%,
// In Chứng chỉ, Phòng CM, Hồ sơ Viên chức hay 41 Chứng từ!
// =========================================================================
window.GDNN_FLOW12 = (function () {
  const esc = (s) => (window.GDNN_CERT && window.GDNN_CERT.escapeHtml)
    ? window.GDNN_CERT.escapeHtml(s)
    : String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const ROLE_FLOW_MAP = {
    admin: {
      label: "Quản trị viên (Admin)",
      nhan: "Yêu cầu nhân sự, cấu hình năm học mới, danh mục TT 77, Quy chế TT 79 & khóa Cloud/AI.",
      xuly: "Phân quyền 15+ tài khoản (2 chế độ Khóa/Ẩn), cấu hình Bước 0, sao lưu JSON & giám sát hệ thống.",
      luutru: "Nhật ký đăng nhập, SHA-256, cấu hình hệ thống & Thư viện cá nhân riêng (@admin).",
      ketchuyen: "Đẩy cấu hình 1 chạm (Zalo/Cloud) tới 15 máy; mở năm học mới; đồng bộ cập nhật v1.2."
    },
    giam_doc: {
      label: "Giám đốc Trung tâm",
      nhan: "Dự thảo Quy chế TT 79, CTĐT thẩm định (B3), QĐ giao NV/HĐ (B4), 7 HS Mở lớp, 5 HS Kết thúc & 41 Chứng từ.",
      xuly: "Phê duyệt & ký số cấp cuối: Quy chế, CTĐT, QĐ HĐTS, QĐ Mở lớp, QĐ 171/172, Chứng chỉ, BB Nghiệm thu – Thanh lý.",
      luutru: "Kho Hồ sơ Trung tâm chuẩn TT 79, Nhật ký SHA-256 & Thư viện cá nhân riêng của Giám đốc.",
      ketchuyen: "Kết chuyển chính thức sang Ban TS, Tổ CM, GV, Giáo vụ (mở khóa In) & Kế toán (giải ngân)."
    },
    pho_giam_doc: {
      label: "Phó Giám đốc",
      nhan: "Đề KT 25%, Giáo án/Sổ sách qua Tổ CM, KHĐT, TKB & lịch giám sát lớp học.",
      xuly: "Duyệt cấp 2 (ban hành Đề KT, Giáo án, Sổ sách); lập Biên bản kiểm tra đột xuất sĩ số lớp (B7).",
      luutru: "Vết duyệt cấp 2 (SHA-256), Biên bản kiểm tra đột xuất & Thư viện cá nhân riêng từng Phó GĐ.",
      ketchuyen: "Ban hành Đề KT/Giáo án về GV (hoặc Trả sửa); chuyển BB kiểm tra đột xuất sang Kế toán & Giám đốc."
    },
    ban_tuyen_sinh: {
      label: "Ban Tuyển sinh",
      nhan: "Phiếu khảo sát 9 Xã & DN (B1), Chỉ tiêu tỉnh/xã (B2), DS đầu vào GV gửi lên (B5).",
      xuly: "Chia Chỉ tiêu 9 Xã, kiểm DM tỉnh duyệt (Cổng 1), Soi trùng CCCD NĐ 338 (Cổng 2), tách Thanh niên & nhánh Thiếu sĩ số.",
      luutru: "Phiếu khảo sát, Chỉ tiêu 9 Xã, DS Trúng tuyển ký số & lịch sử phản hồi trả sửa.",
      ketchuyen: "Kết chuyển DS Trúng tuyển chính thức sang Hồ sơ Trung tâm (lập 7 HS Mở lớp), Kế toán & GV."
    },
    to_truong: {
      label: "Tổ trưởng Chuyên môn",
      nhan: "Chương trình nghề cần thẩm định (B3), PPCT, Giáo án AI, Đề KT 25% & Sổ sách GV nộp.",
      xuly: "Thẩm định tỷ lệ TH ≥70%/50%, duyệt cấp 1 Đề KT/Giáo án, giám sát Báo đỏ hạn nộp & Phòng CM 1D-Pro 3.",
      luutru: "Lịch sử duyệt cấp Tổ, tài liệu chuyên môn (chặn Video) & Thư viện cá nhân riêng.",
      ketchuyen: "Trình hồ sơ đạt lên Phó GĐ duyệt cấp 2 (hoặc trả sửa GV); đẩy cảnh báo tiến độ."
    },
    to_pho: {
      label: "Tổ phó Chuyên môn",
      nhan: "Chương trình nghề cần thẩm định, PPCT, Giáo án AI, Đề KT 25% & Sổ sách GV nộp.",
      xuly: "Phối hợp thẩm định CTĐT, duyệt cấp 1 hồ sơ CM & điều hành sinh hoạt Phòng CM 1D-Pro 3.",
      luutru: "Lịch sử duyệt cấp Tổ, tài liệu chuyên môn & Thư viện cá nhân riêng.",
      ketchuyen: "Trình hồ sơ đạt lên Phó GĐ duyệt cấp 2 (hoặc phản hồi trả sửa GV)."
    },
    teacher: {
      label: "Giáo viên giảng dạy",
      nhan: "Chỉ tiêu địa bàn, QĐ Mở lớp, TKB, Chương trình & Giáo trình gốc, phản hồi duyệt.",
      xuly: "Khởi tạo HV (30 cột + 6/6) gửi Ban TS; lập PPCT (TT 05), Giáo án AI, Đề 25%, Điểm 5 MĐ (+ nhánh Chưa đạt), Chấm công 60N.",
      luutru: "Kho PPCT, Giáo án, Đề KT, 6 file kết thúc + 3 Sổ, Thư viện cá nhân cô lập theo @username.",
      ketchuyen: "Gửi DS lớp sang Ban TS; nộp CM lên Tổ CM; đẩy Điểm & Chấm công sang Giáo vụ/Kế toán; cập nhật việc làm."
    },
    giao_vu: {
      label: "Giáo vụ – Văn phòng",
      nhan: "QĐ Mở lớp, DS Trúng tuyển, Bảng điểm 5 MĐ, QĐ 172 & dải Số vào sổ/Số hiệu CC, DS chưa đạt.",
      xuly: "Lập VPP & 41 Chứng từ trình BGĐ; tách in Chứng chỉ sơ cấp (≥3T), Chứng chỉ đào tạo (<3T) & Giấy XN KQHT; theo dõi việc làm B10.",
      luutru: "Sổ gốc SOCCC (2 loại CC), hồ sơ VPP, 41 chứng từ đã duyệt, Sổ việc làm & Thư viện cá nhân riêng.",
      ketchuyen: "Trình Chứng từ lên BGĐ mở khóa In; chuyển chứng từ sang Kế toán; phản hồi việc làm B10 → B1."
    },
    ke_toan: {
      label: "Kế toán Trung tâm",
      nhan: "QĐ giao NV/HĐ (B4), 7 HS Mở lớp (B6), Chấm công 60N, BB kiểm tra đột xuất (B7), VPP & Chứng từ duyệt.",
      xuly: "Lập Dự toán NĐ 338 & TT 27/2026 (khóa ngoài DM); kiểm toán 3 lớp Tiền ăn 50k & Đi lại 200k/300k; lập BB Nghiệm thu – Thanh lý.",
      luutru: "Hồ sơ Kế toán giải ngân 9 Xã, Dự toán 3 phần, DS ký nhận tiền ăn/đi lại, BB Nghiệm thu – Thanh lý & Thư viện riêng.",
      ketchuyen: "Kết chuyển hồ sơ quyết toán lên Giám đốc & Cơ quan giao kinh phí; đóng hồ sơ tài chính lớp."
    }
  };

  const DANGEROUS_PRACTICE_KW = /(điện|dien|cơ khí|co khi|hàn|han|vận hành|van hanh|xây dựng|xay dung|máy móc|may moc|sửa chữa máy|sua chua may|lái máy|lai may)/i;
  const IT_OFFICE_50_KW = /(cntt|tin học|tin hoc|công nghệ thông tin|cong nghe thong tin|kế toán|ke toan|tài chính|tai chinh|văn phòng|van phong|dịch vụ|dich vu|trí tuệ nhân tạo|ai)/i;

  function ensureFlowState(state, yearObj) {
    if (state && state.settings) {
      if (!state.settings.step0Legal || typeof state.settings.step0Legal !== "object") {
        state.settings.step0Legal = {
          quyCheSo: "....../QĐ-TTGDNN-GDTX",
          quyCheNgay: "",
          quyCheDaBanHanh: false,
          giayCNDangKySo: "GCN-GDNN-GL-2026",
          giayCNNgay: "30/03/2026",
          soPhongThucHanh: "02 phòng tin (CS1 Hoài Ân & CS2 An Lão) + Xưởng TH",
          ghiChuThietBi: "Đảm bảo điều kiện thiết bị theo TT 79/2026 & TT 77/2026",
          ngheDuocPhepMo: "Kỹ năng sử dụng CNTT cơ bản, Ứng dụng trí tuệ nhân tạo trong công việc, May dân dụng, Điện dân dụng, Kỹ thuật chế biến món ăn, Trồng nấm, Chăn nuôi gà, Trồng rau an toàn",
          campaign100Target: 350,
          ngheNgoaiDanhMuc: []
        };
      }
      if (!Array.isArray(state.settings.step0Legal.ngheNgoaiDanhMuc)) state.settings.step0Legal.ngheNgoaiDanhMuc = [];
      if (state.settings.step0Legal.ngheDuocPhepMo === undefined) state.settings.step0Legal.ngheDuocPhepMo = "Kỹ năng sử dụng CNTT cơ bản, May dân dụng, Điện dân dụng, Kỹ thuật chế biến món ăn, Trồng nấm, Chăn nuôi gà";
      if (!state.settings.step0Legal.campaign100Target) state.settings.step0Legal.campaign100Target = 350;
    }
    const y = yearObj || (state && state.years && state.years[0]);
    if (!y) return null;
    if (!y.flowV12 || typeof y.flowV12 !== "object") {
      y.flowV12 = {
        surveys: [
          {
            id: "KS-2026-01", commune: "Xã An Toàn", sector: "phi_nong_nghiep",
            tenNgheVN: "Kỹ năng sử dụng CNTT cơ bản", soNguoiHoc: 28,
            donViBaoTieu: "Tự tạo việc làm / Kinh doanh nông sản số & UBND xã",
            camKetDauRa: "≥ 85% ứng dụng bán hàng & dịch vụ công", trangThai: "duy_tri",
            ngayKhaoSat: "15/08/2026", ghiChu: "Đạt nhu cầu mở lớp CS2"
          },
          {
            id: "KS-2026-02", commune: "Xã An Lão", sector: "phi_nong_nghiep",
            tenNgheVN: "Kỹ năng sử dụng CNTT cơ bản", soNguoiHoc: 35,
            donViBaoTieu: "HTX Nông nghiệp An Lão & Tự tạo việc làm",
            camKetDauRa: "≥ 88% có việc làm / tăng thu nhập", trangThai: "duy_tri",
            ngayKhaoSat: "20/08/2026", ghiChu: "Ưu tiên mở đợt 1"
          }
        ],
        programApprovals: [
          {
            id: "CT-2026-CNTT", maNgheTT77: "4802025", tenNgheVN: "Kỹ năng sử dụng CNTT cơ bản",
            thoiLuongLoai: "so_cap", tongGio: 325, gioLT: 75, gioTH: 240, gioKT: 10,
            soThanhVienHD: 7, coDoanhNghiep: true, soQDBanHanh: "26/QĐ-TTGDNN-GDTX",
            ngayBanHanh: "17/03/2026", daDangKyCSDL: true, thuocDanhMucTinh: true,
            hanRaSoat3Nam: "17/03/2029", ghiChu: "Đủ điều kiện mở lớp chuẩn TT 79/2026"
          }
        ],
        contracts: [
          {
            id: "HD-2026-01", loai: "giao_nhiem_vu", soVanBan: "553/SGDĐT-QLCL",
            ngayKy: "30/01/2026", coQuanGiao: "Sở GD&ĐT Gia Lai / UBND tỉnh",
            maLop: "TIAT.26.26", tenNgheVN: "Kỹ năng sử dụng CNTT cơ bản",
            nguonKinhPhi: "CT MTQG Giảm nghèo & NĐ 338/2025", donGiaHocVien: 3500000,
            hdThinhGiang: "", hdDoanhNghiep: "", daCongKhaiQuyChe: true,
            trangThai: "da_ky", daNghiemThu: false, ngayNghiemThu: ""
          }
        ],
        inspections: [],
        remediation: {},
        employment: {},
        duplicateWaivers: {},
        classFlags: {},
        loopFeedbacks: [],
        _updatedAt: new Date().toISOString()
      };
    }
    const f = y.flowV12;
    if (!Array.isArray(f.surveys)) f.surveys = [];
    if (!Array.isArray(f.programApprovals)) f.programApprovals = [];
    if (!Array.isArray(f.contracts)) f.contracts = [];
    if (!Array.isArray(f.inspections)) f.inspections = [];
    if (!f.remediation || typeof f.remediation !== "object") f.remediation = {};
    if (!f.employment || typeof f.employment !== "object") f.employment = {};
    if (!f.duplicateWaivers || typeof f.duplicateWaivers !== "object") f.duplicateWaivers = {};
    if (!f.classFlags || typeof f.classFlags !== "object") f.classFlags = {};
    if (!Array.isArray(f.loopFeedbacks)) f.loopFeedbacks = [];
    return f;
  }

  function touchFlow(y, actor = "admin") {
    if (!y || !y.flowV12) return;
    y.flowV12._updatedAt = new Date().toISOString();
    y.flowV12._updatedBy = actor;
  }


  function isVocationLicensedInStep0(state, lop) {
    if (!lop || !lop.tenNgheVN) return { ok: true, licensedList: [] };
    ensureFlowState(state, null);
    const raw = String((state.settings.step0Legal && state.settings.step0Legal.ngheDuocPhepMo) || "").trim();
    if (!raw) return { ok: true, licensedList: [] };
    const list = raw.split(/[,;\n]+/).map(x => x.trim()).filter(Boolean);
    const vLow = String(lop.tenNgheVN || "").toLowerCase();
    const cLow = String(lop.maNghe || "").toLowerCase();
    const matched = list.some(item => {
      const it = item.toLowerCase();
      return vLow.includes(it) || it.includes(vLow) || (cLow && it.includes(cLow));
    });
    return { ok: matched, licensedList: list };
  }

  function getClassCertBookKind(lop) {
    if (!lop) return "so_cap";
    const isUnder3 = lop.heDaoTao === "thuong_xuyen" || Number(lop.soThang || 3) < 3;
    return isUnder3 ? "dao_tao" : "so_cap";
  }

  function computeCampaignAndEmploymentStats(state, y) {
    const f = ensureFlowState(state, y);
    const allLops = (y && y.lopList) || [];
    const allHvs = (y && y.hocVienList) || [];
    const totalHv = allHvs.length;
    let totalPassed = 0, totalHaveJob = 0, totalYouth = 0, totalLdnt = 0;
    allHvs.forEach(s => {
      if (s.nhomHoTroND338 === "THANH_NIEN") totalYouth++; else totalLdnt++;
      const dat = window.GDNN_WORKFLOW ? window.GDNN_WORKFLOW.calcStudentCourseResult(s).dat : true;
      if (dat) {
        totalPassed++;
        const em = f.employment[s.id];
        const st = (em && em.status) || (s.viecLamSauKhoa ? "tu_tao" : "chua_cap_nhat");
        if (st === "doanh_nghiep" || st === "bao_tieu" || st === "tu_tao") totalHaveJob++;
      }
    });
    const jobPctAll = totalPassed ? Math.round((totalHaveJob / totalPassed) * 100) : 0;
    const target100 = Number((state.settings && state.settings.step0Legal && state.settings.step0Legal.campaign100Target) || 350);
    const pct100 = target100 ? Math.min(100, Math.round((totalHv / target100) * 100)) : 0;
    const deadline100 = new Date("2027-01-10T23:59:59+07:00");
    const daysLeft100 = Math.ceil((deadline100.getTime() - Date.now()) / 86400000);
    return { totalClasses: allLops.length, totalHv, totalPassed, totalHaveJob, jobPctAll, totalYouth, totalLdnt, target100, pct100, daysLeft100 };
  }

  function renderCampaign100AndGiaLaiKpi(state, y) {
    const st = computeCampaignAndEmploymentStats(state, y);
    return `
      <div class="v13-campaign-bar">
        <div class="v13-camp-card is-blue">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <b style="font-size:11.5px;color:#0e2652;">🚀 Chiến dịch 100 ngày đêm (Chốt 10/01/2027)</b>
            <button type="button" class="btn btn-outline btn-sm" style="padding:1px 6px;font-size:10px;" onclick="GDNN_APP.flowEditCampaignTarget()">✏️ Chỉ tiêu</button>
          </div>
          <div style="font-size:16px;font-weight:800;color:#1b5fb5;margin:2px 0;">${st.totalHv} / ${st.target100} HV <span style="font-size:11.5px;font-weight:700;color:#0f766e;">(${st.pct100}%)</span></div>
          <div style="font-size:10.8px;color:#475569;">Toàn tỉnh: 3.367 HV • ${st.daysLeft100 >= 0 ? `Còn <b>${st.daysLeft100} ngày</b> chốt số liệu` : "Đã tới hạn chốt 10/01/2027"} • ${st.totalClasses} lớp</div>
        </div>
        <div class="v13-camp-card is-green">
          <b style="font-size:11.5px;color:#065f46;">💼 Tỷ lệ Việc làm toàn Trung tâm (Đề án 3123 • 12.500 LĐNT)</b>
          <div style="font-size:16px;font-weight:800;color:${st.jobPctAll >= 85 ? "#059669" : "#b45309"};margin:2px 0;">${st.jobPctAll}% <span style="font-size:11.5px;font-weight:600;color:#475569;">(${st.totalHaveJob}/${st.totalPassed} HV đạt TN)</span></div>
          <div style="font-size:10.8px;color:#475569;">Ngưỡng KPI Gia Lai: <b>≥ 85%</b> • ${st.jobPctAll >= 85 ? "✅ Đạt chuẩn KPI tỉnh" : "⚠️ Cần tiếp tục cập nhật ở Bước 10"}</div>
        </div>
        <div class="v13-camp-card is-amber">
          <b style="font-size:11.5px;color:#92400e;">👥 Phân tách Diện Hỗ trợ NĐ 338/2025/NĐ-CP</b>
          <div style="font-size:15px;font-weight:800;color:#0e2652;margin:2px 0;">🌾 LĐNT: ${st.totalLdnt} HV &nbsp;•&nbsp; 🧑 Thanh niên: ${st.totalYouth} HV</div>
          <div style="font-size:10.8px;color:#475569;">Tách riêng hồ sơ Thanh niên khỏi LĐNT khi xét duyệt &amp; quyết toán</div>
        </div>
      </div>`;
  }

  function renderCompactStepNav(modKey, lop, state, y) {
    const MAP = {
      bantuyensinh: { step: "Bước 1, 2 & 5", title: "Khảo sát 9 Xã → Chỉ tiêu & DM tỉnh → Ban TS duyệt & Soi trùng CCCD", prev: ["caidat", "donvi", "← B0 Pháp lý"], next: ["tuyensinh", "hocvien", "Sang B5 Tuyển sinh →"] },
      tuyensinh:    { step: "Bước 5", title: "Khởi tạo HV (30 cột, 6/6, tách Thanh niên/LĐNT) & Công khai TT 79", prev: ["bantuyensinh", "khaosat_nd338", "← B1–2 Khảo sát & Cổng NĐ 338"], next: ["hosotrungtam", "all", "Sang B3–6 Hồ sơ Trung tâm →"] },
      hosotrungtam: { step: "Bước 3, 4, 6 & 7", title: "Thẩm định CTĐT • Giao NV/HĐ • 7 HS Mở lớp • Kiểm tra đột xuất", prev: ["bantuyensinh", "folder", "← B5 Ban TS duyệt"], next: ["hoso", "ppct", "Sang B7 Giảng dạy (GV) →"] },
      hoso:         { step: "Bước 7 & 8", title: "PPCT (TT 05 & 79) • Giáo án AI • Đề KT 25% • Điểm 5 MĐ & Nhánh Chưa đạt", prev: ["hosotrungtam", "all", "← B6 Mở lớp (TT)"], next: ["inbang", "print", "Sang B8 In Bằng & B10 Việc làm →"] },
      inbang:       { step: "Bước 8 & 10", title: "VPP & 41 Chứng từ • In Bằng (2 loại CC) • SOCCC • Việc làm ≥85% (10→1)", prev: ["hoso", "bangdiem", "← B8 Bảng Điểm (GV)"], next: ["chiphi", "nghiemthu", "Sang B9 Kế toán & Quyết toán →"] },
      chiphi:       { step: "Bước 2 & 9", title: "Dự toán NĐ 338 (Trần 4tr, đi lại 200k/300k) • Kiểm toán 3 lớp • Nghiệm thu", prev: ["inbang", "chungtu", "← B8 Chứng từ (Giáo vụ)"], next: ["inbang", "vieclam", "Sang B10 Việc làm →"] }
    };
    const m = MAP[modKey];
    if (!m) return "";
    const lic = lop ? isVocationLicensedInStep0(state, lop) : { ok: true };
    const isOut = lop && ((state.settings && state.settings.step0Legal && state.settings.step0Legal.ngheNgoaiDanhMuc) || []).includes(lop.tenNgheVN);
    return `
      <div class="v13-step-nav-bar">
        <div class="v13-step-nav-left">
          <span class="v13-step-pill-cur">${m.step}</span>
          <span><b>${m.title}</b></span>
          ${lop && !lic.ok ? `<span class="badge badge-err" style="font-size:10px;" title="Nghề chưa có trong phạm vi Giấy CN ĐK hoạt động GDNN tại Bước 0">⚠️ Ngoài GCN ĐK GDNN</span>` : ""}
          ${isOut ? `<span class="badge badge-warn" style="font-size:10px;" title="Nghề ngoài danh mục hỗ trợ tỉnh duyệt (Cổng 1)">⚠️ Ngoài DM tỉnh (Cổng 1)</span>` : ""}
        </div>
        <div class="v13-step-nav-right">
          <button type="button" class="btn btn-outline btn-sm" style="padding:2px 8px;font-size:11px;" onclick="GDNN_APP.flowJump('${m.prev[0]}','${m.prev[1]}','')">${m.prev[2]}</button>
          <button type="button" class="btn btn-primary btn-sm" style="padding:2px 8px;font-size:11px;" onclick="GDNN_APP.flowJump('${m.next[0]}','${m.next[1]}','')">${m.next[2]}</button>
        </div>
      </div>`;
  }

  function renderRole4LayerBar(currentUser) {
    const rKey = (currentUser && currentUser.role) || "admin";
    const meta = ROLE_FLOW_MAP[rKey] || ROLE_FLOW_MAP.admin;
    return `
      <div class="v12-role4-bar">
        <div class="v12-role4-cell c1">
          <div class="v12-role4-hd">📥 1. NHẬN <span class="v12-role4-tag">${esc(meta.label)}</span></div>
          <div class="v12-role4-tx">${esc(meta.nhan)}</div>
        </div>
        <div class="v12-role4-cell c2">
          <div class="v12-role4-hd">⚙️ 2. XỬ LÝ &amp; KIỂM SOÁT</div>
          <div class="v12-role4-tx">${esc(meta.xuly)}</div>
        </div>
        <div class="v12-role4-cell c3">
          <div class="v12-role4-hd">💾 3. LƯU TRỮ CHUẨN</div>
          <div class="v12-role4-tx">${esc(meta.luutru)}</div>
        </div>
        <div class="v12-role4-cell c4">
          <div class="v12-role4-hd">📤 4. KẾT CHUYỂN</div>
          <div class="v12-role4-tx">${esc(meta.ketchuyen)}</div>
        </div>
      </div>`;
  }

  function renderDashboard11StepStrip(state, y, lop, currentUser) {
    const f = ensureFlowState(state, y);
    const legal = (state.settings && state.settings.step0Legal) || {};
    const students = lop ? (y.hocVienList || []).filter(h => h.lopId === lop.id) : [];
    const passed = students.filter(s => window.GDNN_WORKFLOW ? window.GDNN_WORKFLOW.calcStudentCourseResult(s).dat : true);
    const empDone = passed.filter(s => {
      const e = f.employment[s.id];
      return e && e.status && e.status !== "chua_co_viec" && e.status !== "chua_cap_nhat";
    }).length;
    const empPct = passed.length ? Math.round((empDone / passed.length) * 100) : 0;

    const deadline79 = new Date("2027-01-09T23:59:59+07:00");
    const daysLeft79 = Math.ceil((deadline79.getTime() - Date.now()) / 86400000);

    const steps = [
      { n: "B0", t: "Điều kiện & Quy chế", ok: Boolean(legal.quyCheDaBanHanh), mod: "hosotrungtam", sub: "all", kho: "tham_dinh_hd" },
      { n: "B1", t: "Khảo sát 9 Xã", ok: f.surveys.length > 0, mod: "bantuyensinh", sub: "quotas", kho: "bts_survey" },
      { n: "B2", t: "Kế hoạch & DM", ok: true, mod: "bantuyensinh", sub: "quotas", kho: "bts_quota" },
      { n: "B3", t: "Thẩm định CTĐT", ok: f.programApprovals.some(p => p.daDangKyCSDL), mod: "hosotrungtam", sub: "all", kho: "tham_dinh_hd" },
      { n: "B4", t: "Giao NV / HĐ", ok: f.contracts.length > 0, mod: "hosotrungtam", sub: "all", kho: "tham_dinh_hd" },
      { n: "B5", t: "Tuyển sinh NĐ338", ok: students.length > 0, mod: "bantuyensinh", sub: "folder" },
      { n: "B6", t: "Khai giảng (7 HS)", ok: Boolean(lop && lop.daGuiHoSoMoLopTT), mod: "hosotrungtam", sub: "all", kho: "molop" },
      { n: "B7", t: "Dạy & Giám sát", ok: (y.ppctList || []).length > 0 || f.inspections.length > 0, mod: "hosotrungtam", sub: "all", kho: "kiemtra_dx" },
      { n: "B8", t: "Xét TN & Cấp CC", ok: passed.length > 0, mod: "inbang", sub: "print" },
      { n: "B9", t: "Quyết toán 3 lớp", ok: f.contracts.some(c => c.daNghiemThu), mod: "chiphi", sub: "ketoan", kho: "acc_audit" },
      { n: "B10", t: `Việc làm (${empPct}%)`, ok: empPct >= 85, mod: "inbang", sub: "history", kho: "ib_vieclam" }
    ];

    return `
      ${renderRole4LayerBar(currentUser)}
      ${renderCampaign100AndGiaLaiKpi(state, y)}
      ${!legal.quyCheDaBanHanh ? `
        <div class="v12-urgent-banner">
          <div>
            <b>⚠️ VIỆC GẤP PHÁP LÝ (TT 79/2026/TT-BGDĐT):</b> Hạn 60 ngày ban hành lại Quy chế đào tạo &amp; quy định đánh giá nội bộ là <b>09/01/2027</b> (${daysLeft79 >= 0 ? `còn <b>${daysLeft79} ngày</b>` : "đã tới hạn"}) • Toàn bộ biểu mẫu v1.2 đã nâng cấp căn cứ sang <b>Luật 124/2025, TT 79/2026 &amp; NĐ 338/2025</b>.
          </div>
          <button type="button" class="btn btn-amber btn-sm" onclick="GDNN_APP.flowJump('hosotrungtam','all','tham_dinh_hd')">📋 Cập nhật Bước 0 ngay</button>
        </div>` : ""}
      <div class="card" style="margin-bottom:10px;border-top:3px solid #1b5fb5;">
        <div class="card-header" style="margin-bottom:8px;">
          <div>
            <h3 class="card-title">🔄 Luồng Dữ Liệu Khép Kín 11 Bước (Bước 0 → Bước 10 • Vòng phản hồi 10 → 1)</h3>
            <div style="font-size:11.5px;color:#52667d;">Bấm vào bất kỳ bước nào để chuyển thẳng đúng phân hệ làm việc • Bảo toàn 100% công thức PPCT, Giáo án AI, Đề KT 25%, In Bằng &amp; 41 Chứng từ gốc v1.1.</div>
          </div>
          <span class="badge badge-blue">Đề án 3123 • KH 272 • KPI ≥85% việc làm</span>
        </div>
        <div class="v12-steps-rail">
          ${steps.map(st => `
            <button type="button" class="v12-step-chip ${st.ok ? "is-ok" : "is-todo"}" onclick="GDNN_APP.flowJump('${st.mod}','${st.sub}','${st.kho || ""}')" title="Mở ${esc(st.t)}">
              <span class="v12-step-num">${st.n}</span>
              <span class="v12-step-lbl">${esc(st.t)}</span>
              <span class="v12-step-st">${st.ok ? "✓" : "•"}</span>
            </button>`).join("")}
        </div>
      </div>`;
  }

  function renderStep0LegalCard(state) {
    ensureFlowState(state, null);
    const lg = state.settings.step0Legal;
    return `
      <div class="card" style="margin-top:12px;border-top:3px solid #0f766e;">
        <div class="card-header">
          <div>
            <h3 class="card-title">⚖️ Bước 0 — Hồ sơ Pháp lý, Quy chế TT 79/2026 &amp; Điều kiện Đăng ký Hoạt động GDNN</h3>
            <div style="font-size:11.5px;color:#52667d;">Điều kiện chuyển bước: Nghề dự kiến mở phải nằm trong phạm vi Giấy CN ĐK hoạt động GDNN và Trung tâm đã ban hành Quy chế đào tạo mới theo TT 79/2026/TT-BGDĐT.</div>
          </div>
          <span class="badge ${lg.quyCheDaBanHanh ? "badge-ok" : "badge-warn"}">${lg.quyCheDaBanHanh ? "✓ Đã ban hành Quy chế TT 79" : "⚠️ Cần ban hành trước 09/01/2027"}</span>
        </div>
        <div class="grid grid-3" style="gap:8px;margin-bottom:8px;">
          <div><label class="field-label">Số QĐ ban hành Quy chế TT 79/2026</label><input id="f12-qc-so" class="input" value="${esc(lg.quyCheSo)}"/></div>
          <div><label class="field-label">Ngày ban hành Quy chế</label><input id="f12-qc-ngay" class="input" placeholder="VD: 05/01/2027" value="${esc(lg.quyCheNgay)}"/></div>
          <div style="display:flex;align-items:flex-end;">
            <label style="display:flex;align-items:center;gap:6px;padding:7px 10px;border-radius:8px;background:#f0fdf4;border:1px solid #86efac;font-size:12px;font-weight:700;color:#065f46;cursor:pointer;width:100%;">
              <input id="f12-qc-ok" type="checkbox" ${lg.quyCheDaBanHanh ? "checked" : ""}/> Đã ban hành Quy chế TT 79/2026
            </label>
          </div>
          <div><label class="field-label">Số Giấy CN Đăng ký hoạt động GDNN</label><input id="f12-gcn-so" class="input" value="${esc(lg.giayCNDangKySo)}"/></div>
          <div><label class="field-label">Ngày cấp Giấy CN ĐK GDNN</label><input id="f12-gcn-ngay" class="input" value="${esc(lg.giayCNNgay)}"/></div>
          <div><label class="field-label">Phòng thực hành &amp; Thiết bị</label><input id="f12-thietbi" class="input" value="${esc(lg.soPhongThucHanh)}"/></div>
        </div>
        <div style="margin-bottom:8px;">
          <label class="field-label">Danh mục nghề được cấp phép theo Giấy CN ĐK hoạt động GDNN (phân tách bằng dấu phẩy — hệ thống tự đối chiếu khi mở lớp)</label>
          <input id="f12-licensed-vocs" class="input" value="${esc(lg.ngheDuocPhepMo || "")}" placeholder="VD: Kỹ năng sử dụng CNTT cơ bản, May dân dụng, Điện dân dụng..."/>
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn btn-primary btn-sm" onclick="GDNN_APP.flowSaveStep0Legal()">💾 Lưu Hồ sơ Pháp lý Bước 0</button>
          <span style="font-size:11.5px;color:#52667d;">Tự đồng bộ lên Supabase Cloud cùng cài đặt đơn vị.</span>
        </div>
      </div>`;
  }

  function scanDuplicateCccdAcrossYears(state) {
    const map = new Map();
    (state.years || []).forEach(yr => {
      const lopById = new Map((yr.lopList || []).map(l => [l.id, l]));
      (yr.hocVienList || []).forEach(hv => {
        const cccd = String(hv.cccd || "").replace(/\D/g, "");
        if (cccd.length < 9) return;
        const lop = lopById.get(hv.lopId);
        const entry = {
          yearId: yr.id, yearLabel: yr.label || yr.id,
          lopId: hv.lopId, maLop: lop ? lop.maLop : "—", tenNgheVN: lop ? lop.tenNgheVN : "",
          hoTen: hv.hoTen || `${hv.hoDem || ""} ${hv.ten || ""}`.trim(),
          doiTuong: hv.doiTuong || "", hvId: hv.id
        };
        if (!map.has(cccd)) map.set(cccd, []);
        map.get(cccd).push(entry);
      });
    });
    const dups = [];
    map.forEach((items, cccd) => {
      const distinctClasses = Array.from(new Set(items.map(x => `${x.yearId}::${x.maLop}`)));
      if (items.length > 1) {
        dups.push({
          cccd,
          hoTen: items[0].hoTen,
          totalRecords: items.length,
          distinctClassCount: distinctClasses.length,
          sameClassDup: distinctClasses.length === 1 && items.length > 1,
          items
        });
      }
    });
    return dups;
  }

  function renderBanTuyenSinhSurveyPanel(state, y) {
    const f = ensureFlowState(state, y);
    const outsideList = (state.settings && state.settings.step0Legal && state.settings.step0Legal.ngheNgoaiDanhMuc) || [];
    return `
      <div class="card" style="border-top:3px solid #1b5fb5;margin-bottom:11px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">📋 Khảo sát Nhu cầu 9 Xã &amp; Danh mục tỉnh duyệt (Bước 1 &amp; Cổng 1)</h3>
            <div style="font-size:11.5px;color:#52667d;">Sở GD-ĐT, UBND 9 Xã, Trung tâm &amp; Doanh nghiệp tổng hợp nhu cầu gắn đầu ra • Tự nhận phản hồi vòng lặp từ Bước 10.</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-success btn-sm" onclick="GDNN_APP.flowExportSurveyExcel()">📊 Xuất Excel Khảo sát (.xlsx)</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="GDNN_APP.flowOpenAddSurveyModal()">➕ Thêm phiếu khảo sát</button>
          </div>
        </div>
        ${f.loopFeedbacks.length ? `
          <div style="margin-bottom:9px;padding:8px 11px;border-radius:8px;background:#ecfdf5;border:1px solid #86efac;font-size:12px;color:#065f46;">
            <b>🔄 Phản hồi vòng lặp từ Bước 10 (Theo dõi việc làm):</b>
            ${f.loopFeedbacks.slice(0, 4).map(fb => `<span class="badge ${fb.action === "loai_bo" ? "badge-err" : "badge-ok"}" style="margin-left:5px;">${fb.action === "loai_bo" ? "✕ Loại kỳ sau:" : "✓ Duy trì:"} ${esc(fb.tenNgheVN)} (${fb.pct}% VL)</span>`).join("")}
          </div>` : ""}
        <div class="tbl-wrap">
          <table class="data-table" style="font-size:12px;">
            <thead><tr><th>STT</th><th>Xã / Địa bàn</th><th>Ngành nghề khảo sát</th><th style="text-align:center;">Nhu cầu (HV)</th><th>Đơn vị tuyển dụng / Bao tiêu đầu ra</th><th style="text-align:center;">Danh mục tỉnh (Cổng 1)</th><th style="text-align:center;">Quyết định</th><th style="text-align:right;">Thao tác</th></tr></thead>
            <tbody>
              ${f.surveys.length === 0 ? `<tr><td colspan="8" style="text-align:center;color:#64748b;padding:14px;">Chưa có phiếu khảo sát nào. Bấm <b>➕ Thêm phiếu khảo sát</b> để bắt đầu.</td></tr>` :
                f.surveys.map((sv, i) => {
                  const isOut = outsideList.includes(sv.tenNgheVN);
                  return `<tr>
                    <td style="text-align:center;">${i + 1}</td>
                    <td><b>📍 ${esc(sv.commune)}</b></td>
                    <td><b>${esc(sv.tenNgheVN)}</b><div style="font-size:10.5px;color:#64748b;">Ngày KS: ${esc(sv.ngayKhaoSat || "—")}</div></td>
                    <td style="text-align:center;font-weight:700;">${Number(sv.soNguoiHoc || 0)}</td>
                    <td style="font-size:11.5px;">${esc(sv.donViBaoTieu)}<div style="color:#0f766e;">${esc(sv.camKetDauRa || "")}</div></td>
                    <td style="text-align:center;">
                      <button type="button" class="badge ${isOut ? "badge-warn" : "badge-ok"}" style="border:none;cursor:pointer;" onclick="GDNN_APP.flowToggleOutsideCatalog('${esc(sv.tenNgheVN)}')" title="Bấm chuyển: Trong DM hỗ trợ tỉnh / Ngoài danh mục">${isOut ? "⚠️ Ngoài DM (Chưa dùng KP)" : "✓ Trong DM tỉnh"}</button>
                    </td>
                    <td style="text-align:center;"><span class="badge ${sv.trangThai === "loai_bo" ? "badge-err" : "badge-blue"}">${sv.trangThai === "loai_bo" ? "✕ Loại khỏi KH" : "✓ Đưa vào KH"}</span></td>
                    <td style="text-align:right;white-space:nowrap;">
                      <button type="button" class="btn btn-outline btn-sm" style="padding:2px 6px;" onclick="GDNN_APP.flowToggleSurveyStatus('${sv.id}')">${sv.trangThai === "loai_bo" ? "Mở lại" : "Loại"}</button>
                      <button type="button" class="btn btn-danger btn-sm" style="padding:2px 6px;" onclick="GDNN_APP.flowDeleteSurvey('${sv.id}')">🗑️</button>
                    </td>
                  </tr>`;
                }).join("")}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderBanTuyenSinhCccdAndBranchPanel(state, y) {
    const f = ensureFlowState(state, y);
    const dups = scanDuplicateCccdAcrossYears(state);
    const lops = y.lopList || [];
    return `
      <div class="grid grid-2" style="align-items:start;margin-bottom:11px;">
        <div class="card" style="border-top:3px solid #dc2626;margin-bottom:0;">
          <div class="card-header" style="margin-bottom:8px;">
            <div>
              <h3 class="card-title">🛡️ Cổng 2 — Soi trùng CCCD đa năm học (NĐ 338/2025)</h3>
              <div style="font-size:11px;color:#52667d;">Hỗ trợ <b>01 lần</b> (tối đa <b>03 lần</b> khi có xác nhận mất việc UBND Xã). Chặn duyệt cứng khi còn CCCD trùng chưa có XN Xã.</div>
            </div>
            <span class="badge ${dups.length ? "badge-err" : "badge-ok"}">${dups.length ? `⚠️ ${dups.length} CCCD trùng` : "✓ Sạch 100%"}</span>
          </div>
          ${dups.length === 0 ? `
            <div style="padding:10px 12px;background:#ecfdf5;border:1px solid #86efac;border-radius:8px;font-size:12px;color:#065f46;">
              ✅ Quét toàn bộ học viên đa năm học — không phát hiện CCCD hưởng hỗ trợ trùng lặp!
            </div>` : `
            <div class="tbl-wrap" style="max-height:220px;overflow-y:auto;">
              <table class="data-table" style="font-size:11.5px;">
                <thead><tr><th>CCCD &amp; Họ tên</th><th>Lớp phát hiện</th><th>XN UBND Xã</th><th style="text-align:right;">Xử lý</th></tr></thead>
                <tbody>
                  ${dups.slice(0, 25).map(dp => {
                    const w = f.duplicateWaivers[dp.cccd];
                    const clsTxt = Array.from(new Set(dp.items.map(x => `${x.maLop} (${x.yearLabel})`))).join(", ");
                    return `<tr>
                      <td><b>${esc(dp.hoTen)}</b><div style="font-family:monospace;color:#b91c1c;">${esc(dp.cccd)}</div></td>
                      <td>${esc(clsTxt)}<div style="font-size:10px;color:#64748b;">${dp.sameClassDup ? `⚠️ Trùng ${dp.totalRecords} dòng trong 1 lớp` : `Trùng ${dp.distinctClassCount} lớp`}</div></td>
                      <td>${w ? `<span class="badge badge-ok" style="font-size:10px;">✓ ${esc(w.soXacNhanXa)} (${w.soLan}/3)</span>` : `<span class="badge badge-err" style="font-size:10px;">Chặn duyệt</span>`}</td>
                      <td style="text-align:right;white-space:nowrap;"><button type="button" class="btn btn-outline btn-sm" style="padding:2px 6px;" onclick="GDNN_APP.flowAddDuplicateWaiver('${esc(dp.cccd)}','${esc(dp.hoTen)}')">${w ? "Sửa XN" : "+ XN Xã"}</button></td>
                    </tr>`;
                  }).join("")}
                </tbody>
              </table>
            </div>`}
        </div>

        <div class="card" style="border-top:3px solid #d97706;margin-bottom:0;">
          <div class="card-header" style="margin-bottom:8px;">
            <div>
              <h3 class="card-title">🔀 Nhánh Thiếu sĩ số &amp; Tách diện Thanh niên (NĐ 338)</h3>
              <div style="font-size:11px;color:#52667d;">Chuyển trạng thái Tuyển bổ sung / Hoãn lớp khi thiếu sĩ số và theo dõi riêng Thanh niên vs LĐNT.</div>
            </div>
          </div>
          <div class="tbl-wrap" style="max-height:220px;overflow-y:auto;">
            <table class="data-table" style="font-size:11.5px;">
              <thead><tr><th>Mã lớp</th><th style="text-align:center;">Sĩ số (LĐNT/TN)</th><th>Trạng thái nhánh</th><th style="text-align:right;">Chuyển nhánh</th></tr></thead>
              <tbody>
                ${lops.length === 0 ? `<tr><td colspan="4" style="text-align:center;color:#64748b;">Chưa có lớp nào.</td></tr>` :
                  lops.map(l => {
                    const hvsL = (y.hocVienList || []).filter(h => h.lopId === l.id);
                    const cnt = hvsL.length;
                    const yCnt = hvsL.filter(h => h.nhomHoTroND338 === "THANH_NIEN").length;
                    const fl = f.classFlags[l.id] || {};
                    const br = fl.intakeBranch || (cnt < 15 ? "thieu_si_so" : "du_si_so");
                    const brLabel = br === "tuyen_bo_sung" ? "📢 Tuyển bổ sung" : (br === "hoan_lop" ? "⏸ Hoãn lớp" : (cnt < 15 ? "⚠️ Thiếu (<15)" : "✓ Đủ sĩ số"));
                    const brBadge = br === "hoan_lop" ? "badge-err" : (br === "tuyen_bo_sung" || cnt < 15 ? "badge-warn" : "badge-ok");
                    return `<tr>
                      <td><b>${esc(l.maLop)}</b></td>
                      <td style="text-align:center;font-weight:700;">${cnt} HV<div style="font-size:10px;font-weight:500;color:#475569;">LĐNT: ${cnt - yCnt} • TN: ${yCnt}</div></td>
                      <td><span class="badge ${brBadge}" style="font-size:10px;">${brLabel}</span></td>
                      <td style="text-align:right;white-space:nowrap;">
                        <select class="select" style="width:auto;padding:2px 6px;font-size:11px;" onchange="GDNN_APP.flowSetClassIntakeBranch('${l.id}', this.value)">
                          <option value="du_si_so" ${br === "du_si_so" ? "selected" : ""}>✓ Đủ sĩ số</option>
                          <option value="tuyen_bo_sung" ${br === "tuyen_bo_sung" ? "selected" : ""}>📢 Tuyển bổ sung</option>
                          <option value="hoan_lop" ${br === "hoan_lop" ? "selected" : ""}>⏸ Hoãn lớp</option>
                        </select>
                      </td>
                    </tr>`;
                  }).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;
  }

  function renderBanTuyenSinhFlowTab(state, y) {
    const f = ensureFlowState(state, y);
    const dups = scanDuplicateCccdAcrossYears(state);
    const lops = y.lopList || [];
    const outsideList = (state.settings && state.settings.step0Legal && state.settings.step0Legal.ngheNgoaiDanhMuc) || [];

    return `
      <div class="card" style="border-top:3px solid #1b5fb5;margin-bottom:11px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">📋 Bước 1 — Khảo sát Nhu cầu Học nghề &amp; Sử dụng Lao động (9 Xã &amp; Doanh nghiệp)</h3>
            <div style="font-size:11.5px;color:#52667d;">Sở GD-ĐT, UBND 9 Xã, Trung tâm &amp; Doanh nghiệp phối hợp tổng hợp nhu cầu gắn đầu ra việc làm • Tự nhận phản hồi từ Bước 10 kỳ trước.</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-success btn-sm" onclick="GDNN_APP.flowExportSurveyExcel()">📊 Xuất Excel Khảo sát (.xlsx)</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="GDNN_APP.flowOpenAddSurveyModal()">➕ Thêm phiếu khảo sát</button>
          </div>
        </div>

        ${f.loopFeedbacks.length ? `
          <div style="margin-bottom:9px;padding:8px 11px;border-radius:8px;background:#ecfdf5;border:1px solid #86efac;font-size:12px;color:#065f46;">
            <b>🔄 Phản hồi vòng lặp từ Bước 10 (Theo dõi việc làm):</b>
            ${f.loopFeedbacks.slice(0, 4).map(fb => `<span class="badge ${fb.action === "loai_bo" ? "badge-err" : "badge-ok"}" style="margin-left:5px;">${fb.action === "loai_bo" ? "✕ Loại kỳ sau:" : "✓ Duy trì:"} ${esc(fb.tenNgheVN)} (${fb.pct}% VL)</span>`).join("")}
          </div>` : ""}

        <div class="tbl-wrap">
          <table class="data-table" style="font-size:12px;">
            <thead><tr><th>STT</th><th>Xã / Địa bàn</th><th>Ngành nghề khảo sát</th><th style="text-align:center;">Nhu cầu (HV)</th><th>Đơn vị tuyển dụng / Bao tiêu đầu ra</th><th style="text-align:center;">Danh mục tỉnh (B2)</th><th style="text-align:center;">Quyết định</th><th style="text-align:right;">Thao tác</th></tr></thead>
            <tbody>
              ${f.surveys.length === 0 ? `<tr><td colspan="8" style="text-align:center;color:#64748b;padding:14px;">Chưa có phiếu khảo sát nào. Bấm <b>➕ Thêm phiếu khảo sát</b> để bắt đầu.</td></tr>` :
                f.surveys.map((sv, i) => {
                  const isOut = outsideList.includes(sv.tenNgheVN);
                  return `<tr>
                    <td style="text-align:center;">${i + 1}</td>
                    <td><b>📍 ${esc(sv.commune)}</b></td>
                    <td><b>${esc(sv.tenNgheVN)}</b><div style="font-size:10.5px;color:#64748b;">Ngày KS: ${esc(sv.ngayKhaoSat || "—")}</div></td>
                    <td style="text-align:center;font-weight:700;">${Number(sv.soNguoiHoc || 0)}</td>
                    <td style="font-size:11.5px;">${esc(sv.donViBaoTieu)}<div style="color:#0f766e;">${esc(sv.camKetDauRa || "")}</div></td>
                    <td style="text-align:center;">
                      <button type="button" class="badge ${isOut ? "badge-warn" : "badge-ok"}" style="border:none;cursor:pointer;" onclick="GDNN_APP.flowToggleOutsideCatalog('${esc(sv.tenNgheVN)}')" title="Bấm để chuyển đổi: Trong danh mục hỗ trợ tỉnh / Ngoài danh mục">
                        ${isOut ? "⚠️ Ngoài DM (Chưa dùng KP)" : "✓ Trong DM tỉnh"}
                      </button>
                    </td>
                    <td style="text-align:center;"><span class="badge ${sv.trangThai === "loai_bo" ? "badge-err" : "badge-blue"}">${sv.trangThai === "loai_bo" ? "✕ Loại khỏi KH" : "✓ Đưa vào KH"}</span></td>
                    <td style="text-align:right;white-space:nowrap;">
                      <button type="button" class="btn btn-outline btn-sm" style="padding:2px 6px;" onclick="GDNN_APP.flowToggleSurveyStatus('${sv.id}')">${sv.trangThai === "loai_bo" ? "Mở lại" : "Loại"}</button>
                      <button type="button" class="btn btn-danger btn-sm" style="padding:2px 6px;" onclick="GDNN_APP.flowDeleteSurvey('${sv.id}')">🗑️</button>
                    </td>
                  </tr>`;
                }).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="grid grid-2" style="align-items:start;">
        <div class="card" style="border-top:3px solid #dc2626;">
          <div class="card-header">
            <div>
              <h3 class="card-title">🛡️ Cổng 2 — Soi trùng CCCD đa năm học (Chống hỗ trợ trùng NĐ 338)</h3>
              <div style="font-size:11.5px;color:#52667d;">Mỗi người hỗ trợ <b>01 lần</b>; chỉ hỗ trợ tiếp (tối đa <b>03 lần</b>) khi có xác nhận mất việc khách quan của UBND Xã.</div>
            </div>
            <span class="badge ${dups.length ? "badge-err" : "badge-ok"}">${dups.length ? `⚠️ ${dups.length} CCCD trùng` : "✓ Sạch 100%"}</span>
          </div>
          ${dups.length === 0 ? `
            <div style="padding:14px;background:#ecfdf5;border:1px solid #86efac;border-radius:8px;font-size:12px;color:#065f46;">
              ✅ Đã quét toàn bộ học viên qua tất cả các năm học — chưa phát hiện số CCCD nào hưởng hỗ trợ trùng lặp!
            </div>` : `
            <div class="tbl-wrap" style="max-height:280px;overflow-y:auto;">
              <table class="data-table" style="font-size:11.5px;">
                <thead><tr><th>CCCD &amp; Họ tên</th><th>Phát hiện tại các lớp</th><th>Xác nhận UBND Xã</th><th style="text-align:right;">Xử lý</th></tr></thead>
                <tbody>
                  ${dups.slice(0, 30).map(dp => {
                    const w = f.duplicateWaivers[dp.cccd];
                    const clsTxt = Array.from(new Set(dp.items.map(x => `${x.maLop} (${x.yearLabel})`))).join(", ");
                    return `<tr>
                      <td><b>${esc(dp.hoTen)}</b><div style="font-family:monospace;color:#b91c1c;">${esc(dp.cccd)}</div></td>
                      <td>${esc(clsTxt)}<div style="font-size:10.5px;color:#64748b;">${dp.sameClassDup ? `⚠️ Trùng ${dp.totalRecords} dòng trong cùng 1 lớp (nên dọn dòng thừa)` : `Xuất hiện ở ${dp.distinctClassCount} lớp`}</div></td>
                      <td>${w ? `<span class="badge badge-ok" style="font-size:10px;">✓ Xã XN: ${esc(w.soXacNhanXa)} (Lần ${w.soLan}/3)</span>` : `<span class="badge badge-err" style="font-size:10px;">Chặn hỗ trợ trùng</span>`}</td>
                      <td style="text-align:right;white-space:nowrap;">
                        <button type="button" class="btn btn-outline btn-sm" style="padding:2px 7px;" onclick="GDNN_APP.flowAddDuplicateWaiver('${esc(dp.cccd)}','${esc(dp.hoTen)}')">${w ? "Sửa XN Xã" : "+ XN UBND Xã"}</button>
                      </td>
                    </tr>`;
                  }).join("")}
                </tbody>
              </table>
            </div>`}
        </div>

        <div class="card" style="border-top:3px solid #d97706;">
          <div class="card-header">
            <div>
              <h3 class="card-title">🔀 Nhánh Thiếu sĩ số &amp; Tách diện Thanh niên (NĐ 338/2025)</h3>
              <div style="font-size:11.5px;color:#52667d;">Xử lý lớp chưa đủ sĩ số (Tuyển bổ sung / Hoãn lớp) và theo dõi riêng diện Thanh niên tách khỏi LĐNT.</div>
            </div>
          </div>
          <div class="tbl-wrap">
            <table class="data-table" style="font-size:11.5px;">
              <thead><tr><th>Mã lớp</th><th style="text-align:center;">Sĩ số</th><th>Trạng thái nhánh</th><th style="text-align:right;">Chuyển nhánh</th></tr></thead>
              <tbody>
                ${lops.length === 0 ? `<tr><td colspan="4" style="text-align:center;color:#64748b;">Chưa có lớp nào.</td></tr>` :
                  lops.map(l => {
                    const hvsL = (y.hocVienList || []).filter(h => h.lopId === l.id);
                    const cnt = hvsL.length;
                    const yCnt = hvsL.filter(h => h.nhomHoTroND338 === "THANH_NIEN").length;
                    const fl = f.classFlags[l.id] || {};
                    const br = fl.intakeBranch || (cnt < 15 ? "thieu_si_so" : "du_si_so");
                    const brLabel = br === "tuyen_bo_sung" ? "📢 Đang tuyển bổ sung" : (br === "hoan_lop" ? "⏸ Đã hoãn lớp" : (cnt < 15 ? "⚠️ Thiếu sĩ số (<15)" : "✓ Đủ sĩ số mở lớp"));
                    const brBadge = br === "hoan_lop" ? "badge-err" : (br === "tuyen_bo_sung" || cnt < 15 ? "badge-warn" : "badge-ok");
                    return `<tr>
                      <td><b>${esc(l.maLop)}</b><div style="font-size:10.5px;color:#64748b;">${esc(l.tenNgheVN)}</div></td>
                      <td style="text-align:center;font-weight:700;">${cnt} HV<div style="font-size:10px;font-weight:600;color:#475569;">LĐNT: ${cnt - yCnt} • TN: ${yCnt}</div></td>
                      <td><span class="badge ${brBadge}" style="font-size:10.5px;">${brLabel}</span></td>
                      <td style="text-align:right;white-space:nowrap;">
                        <select class="select" style="width:auto;padding:3px 6px;font-size:11px;" onchange="GDNN_APP.flowSetClassIntakeBranch('${l.id}', this.value)">
                          <option value="du_si_so" ${br === "du_si_so" ? "selected" : ""}>✓ Đủ sĩ số</option>
                          <option value="tuyen_bo_sung" ${br === "tuyen_bo_sung" ? "selected" : ""}>📢 Tuyển bổ sung</option>
                          <option value="hoan_lop" ${br === "hoan_lop" ? "selected" : ""}>⏸ Hoãn lớp</option>
                        </select>
                      </td>
                    </tr>`;
                  }).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;
  }

  function renderPpctTt79GuardBanner(lop, students) {
    if (!lop) return "";
    const tenNghe = String(lop.tenNgheVN || "");
    const isDanger = DANGEROUS_PRACTICE_KW.test(tenNghe);
    const isIT50 = IT_OFFICE_50_KW.test(tenNghe);
    const ss = (students || []).length;
    const maxTh = isDanger ? 15 : 25;
    const maxTh10 = Math.floor(maxTh * 1.1);
    const thRatioMin = isIT50 ? 50 : 70;
    const overNote = ss > maxTh10 ? `<span class="badge badge-warn">⚠️ Sĩ số ${ss} HV > ${maxTh} (+10% = ${maxTh10}) — cần chia ca thực hành N1/N2!</span>` : `<span class="badge badge-ok">✓ Sĩ số ${ss} HV đạt chuẩn TT 79</span>`;
    return `
      <div class="v12-guard-strip">
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:11.5px;color:#0e2652;">
          <b>🛡️ Chuẩn TT 79/2026 &amp; TT 05/2026:</b>
          <span>LT ≤ <b>45</b> • TH/Tích hợp ≤ <b>${maxTh}</b> (+10%) • Tỷ lệ TH ≥ <b>${thRatioMin}%</b> • Khung giờ <b>06h–22h</b> (≤8h/ngày, ≤40h/tuần)</span>
          ${overNote}
          ${isDanger ? `<span class="badge badge-err">🚫 CẤM dạy Thực hành trực tuyến (Nghề yêu cầu an toàn nghiêm ngặt)</span>` : ""}
        </div>
      </div>`;
  }

  function renderGradeRemediationPanel(state, y, lop, students) {
    if (!lop) return "";
    const f = ensureFlowState(state, y);
    const failed = (students || []).filter(s => window.GDNN_WORKFLOW && !window.GDNN_WORKFLOW.calcStudentCourseResult(s).dat);
    return `
      <div class="card" style="margin-top:11px;border-top:3px solid ${failed.length ? "#dc2626" : "#059669"};">
        <div class="card-header" style="margin-bottom:8px;">
          <div>
            <h3 class="card-title">🔀 Nhánh Chưa đạt chuẩn đầu ra — Bồi dưỡng, Đánh giá lại &amp; Giấy xác nhận KQHT (Bước 8 • TT 79 Đ.35)</h3>
            <div style="font-size:11.5px;color:#52667d;">Học viên có điểm TKKH &lt; 5,0 được chuyển sang bồi dưỡng và đánh giá lại; nếu vẫn chưa đạt chỉ cấp <b>Giấy xác nhận kết quả học tập</b> (không cấp Chứng chỉ).</div>
          </div>
          <span class="badge ${failed.length ? "badge-err" : "badge-ok"}">${failed.length ? `⚠️ ${failed.length} HV chưa đạt` : "✓ 100% HV đạt tốt nghiệp"}</span>
        </div>
        ${failed.length === 0 ? `
          <div style="font-size:12px;color:#065f46;background:#ecfdf5;padding:9px 11px;border-radius:8px;">
            ✅ Tất cả <b>${(students || []).length}</b> học viên lớp <b>${esc(lop.maLop)}</b> đều đạt chuẩn đầu ra (≥ 5,0 điểm) — đủ điều kiện xét công nhận tốt nghiệp và cấp chứng chỉ.
          </div>` : `
          <div class="tbl-wrap">
            <table class="data-table" style="font-size:12px;">
              <thead><tr><th>STT</th><th>Họ và tên</th><th>CCCD</th><th style="text-align:center;">ĐTB gốc</th><th style="text-align:center;">Điểm đánh giá lại</th><th style="text-align:center;">Kết quả xử lý</th><th style="text-align:right;">Thao tác</th></tr></thead>
              <tbody>
                ${failed.map((s, idx) => {
                  const res = window.GDNN_WORKFLOW.calcStudentCourseResult(s);
                  const rm = f.remediation[s.id] || {};
                  const reScore = rm.diemThiLai !== undefined && rm.diemThiLai !== "" ? Number(rm.diemThiLai) : null;
                  const passAgain = reScore !== null && reScore >= 5.0;
                  return `<tr>
                    <td style="text-align:center;">${idx + 1}</td>
                    <td><b>${esc(s.hoTen)}</b></td>
                    <td style="font-family:monospace;">${esc(s.cccd)}</td>
                    <td style="text-align:center;color:#b91c1c;font-weight:700;">${res.dtbDisplay}</td>
                    <td style="text-align:center;width:120px;">
                      <input type="number" step="0.1" min="0" max="10" class="input" style="padding:3px 6px;text-align:center;" value="${reScore !== null ? reScore : ""}" placeholder="Nhập điểm" onchange="GDNN_APP.flowUpdateRemediationScore('${s.id}', this.value)"/>
                    </td>
                    <td style="text-align:center;">
                      ${passAgain ? `<span class="badge badge-ok">✓ Đạt sau thi lại → Đủ ĐK cấp CC</span>` : `<span class="badge badge-warn">Chưa đạt → Chỉ cấp Giấy XN KQHT</span>`}
                    </td>
                    <td style="text-align:right;white-space:nowrap;">
                      ${!passAgain ? `<button type="button" class="btn btn-outline btn-sm" onclick="GDNN_APP.flowPrintLearningConfirm('${s.id}')">📄 In Giấy XN KQHT</button>` : `<span style="font-size:11px;color:#059669;font-weight:700;">Đủ ĐK cấp CC</span>`}
                    </td>
                  </tr>`;
                }).join("")}
              </tbody>
            </table>
          </div>`}
      </div>`;
  }

  function renderCenterStep3And4Tab(state, y, lop) {
    const f = ensureFlowState(state, y);
    return renderStep0LegalCard(state) + `
      <div class="card" style="border-top:3px solid #1b5fb5;margin-top:11px;margin-bottom:11px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">📘 Bước 3 — Thẩm định, Ban hành Chương trình Đào tạo &amp; Đăng ký CSDL (TT 79/2026)</h3>
            <div style="font-size:11.5px;color:#52667d;">Hội đồng 5–7 thành viên (≥1/3 nhà giáo + ≥1 đơn vị sử dụng LĐ) • Thực hành ≥70% (≥50% với CNTT/KT/VP) • Rà soát 3 năm/lần • Bắt buộc ĐK CSDL chuyên ngành.</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" onclick="GDNN_APP.flowOpenAddProgramModal()">➕ Thêm CTĐT thẩm định</button>
        </div>
        <div class="tbl-wrap">
          <table class="data-table" style="font-size:12px;">
            <thead><tr><th>Mã TT 77 &amp; Tên nghề</th><th style="text-align:center;">Loại CT</th><th style="text-align:center;">Tỷ lệ Thực hành</th><th style="text-align:center;">HĐ Thẩm định</th><th>QĐ Ban hành &amp; Hạn 3 năm</th><th style="text-align:center;">CSDL chuyên ngành</th><th style="text-align:right;">Xóa</th></tr></thead>
            <tbody>
              ${f.programApprovals.map(p => {
                const tot = Math.max(1, Number(p.tongGio || 0));
                const thPct = Math.round((Number(p.gioTH || 0) / tot) * 100);
                const reqPct = IT_OFFICE_50_KW.test(p.tenNgheVN) ? 50 : 70;
                const thOk = thPct >= reqPct;
                return `<tr>
                  <td><b>${esc(p.tenNgheVN)}</b><div style="font-size:10.5px;color:#64748b;">Mã TT 77: <b>${esc(p.maNgheTT77)}</b></div></td>
                  <td style="text-align:center;"><span class="badge badge-blue">${p.thoiLuongLoai === "duoi_3_thang" ? "Nghề khác (<3T)" : "Sơ cấp (≥3T)"}</span></td>
                  <td style="text-align:center;"><span class="badge ${thOk ? "badge-ok" : "badge-err"}">${thPct}% ${thOk ? `✓ (≥${reqPct}%)` : `✕ (<${reqPct}%)`}</span><div style="font-size:10px;color:#64748b;">${p.gioLT}h LT / ${p.gioTH}h TH</div></td>
                  <td style="text-align:center;">${p.soThanhVienHD} TV ${p.coDoanhNghiep ? '<span style="color:#059669;">(Có DN ✓)</span>' : '<span style="color:#b91c1c;">(Thiếu DN)</span>'}</td>
                  <td><b>${esc(p.soQDBanHanh)}</b> (${esc(p.ngayBanHanh)})<div style="font-size:10.5px;color:#64748b;">Rà soát lại: ${esc(p.hanRaSoat3Nam || "3 năm")}</div></td>
                  <td style="text-align:center;">
                    <button type="button" class="badge ${p.daDangKyCSDL ? "badge-ok" : "badge-warn"}" style="border:none;cursor:pointer;" onclick="GDNN_APP.flowToggleProgramCsdl('${p.id}')">${p.daDangKyCSDL ? "✓ Đã ĐK CSDL" : "⏳ Chưa ĐK CSDL"}</button>
                  </td>
                  <td style="text-align:right;"><button type="button" class="btn btn-danger btn-sm" style="padding:2px 6px;" onclick="GDNN_APP.flowDeleteProgram('${p.id}')">🗑️</button></td>
                </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card" style="border-top:3px solid #0f766e;">
        <div class="card-header">
          <div>
            <h3 class="card-title">📑 Bước 4 &amp; 6 — Giao nhiệm vụ, Đặt hàng, Hợp đồng Đào tạo &amp; Hợp đồng Thỉnh giảng / Doanh nghiệp (Đ.41)</h3>
            <div style="font-size:11.5px;color:#52667d;">Lưu trữ căn cứ giao nguồn kinh phí &amp; đơn giá trước khi mở lớp; tích hợp in mẫu <b>Hợp đồng thỉnh giảng</b> và <b>Hợp đồng phối hợp Doanh nghiệp</b> chuẩn NĐ 30.</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" onclick="GDNN_APP.flowOpenAddContractModal()">➕ Thêm QĐ Giao NV / Hợp đồng</button>
            ${lop ? `<button type="button" class="btn btn-outline btn-sm" onclick="GDNN_APP.flowPrintGuestContract('${lop.id}')">🖨️ In HĐ Thỉnh giảng</button>` : ""}
            ${lop ? `<button type="button" class="btn btn-outline btn-sm" onclick="GDNN_APP.flowPrintEnterpriseAgreement('${lop.id}')">🏭 In HĐ Doanh nghiệp (Đ.41)</button>` : ""}
          </div>
        </div>
        <div class="tbl-wrap">
          <table class="data-table" style="font-size:12px;">
            <thead><tr><th>Số QĐ / HĐ &amp; Loại</th><th>Cơ quan giao / Đối tác</th><th>Lớp &amp; Ngành</th><th style="text-align:right;">Đơn giá (NĐ 338 ≤4tr)</th><th style="text-align:center;">Công khai Quy chế</th><th style="text-align:center;">Nghiệm thu (B9)</th><th style="text-align:right;">Thao tác</th></tr></thead>
            <tbody>
              ${f.contracts.length === 0 ? `<tr><td colspan="7" style="text-align:center;color:#64748b;padding:14px;">Chưa có QĐ giao nhiệm vụ hoặc Hợp đồng nào.</td></tr>` :
                f.contracts.map(c => {
                  const over4m = Number(c.donGiaHocVien || 0) > 4000000;
                  const loaiLb = c.loai === "dat_hang" ? "Đặt hàng" : (c.loai === "hop_dong" ? "Hợp đồng ĐT" : "Giao nhiệm vụ");
                  return `<tr>
                    <td><b>${esc(c.soVanBan)}</b><div style="font-size:10.5px;color:#64748b;">${loaiLb} • ${esc(c.ngayKy)}</div></td>
                    <td>${esc(c.coQuanGiao)}<div style="font-size:10.5px;color:#64748b;">${esc(c.nguonKinhPhi || "")}</div></td>
                    <td><b>${esc(c.maLop || "Toàn gói")}</b><div style="font-size:10.5px;color:#64748b;">${esc(c.tenNgheVN || "")}</div></td>
                    <td style="text-align:right;font-weight:700;color:${over4m ? "#b91c1c" : "#065f46"};">${Number(c.donGiaHocVien || 0).toLocaleString("vi-VN")} đ${over4m ? '<div style="font-size:10px;">⚠️ Vượt trần 4tr</div>' : ""}</td>
                    <td style="text-align:center;">
                      <button type="button" class="badge ${c.daCongKhaiQuyChe ? "badge-ok" : "badge-warn"}" style="border:none;cursor:pointer;" onclick="GDNN_APP.flowToggleContractPublic('${c.id}')">${c.daCongKhaiQuyChe ? "✓ Đã công khai" : "Chưa công khai"}</button>
                    </td>
                    <td style="text-align:center;"><span class="badge ${c.daNghiemThu ? "badge-ok" : "badge-blue"}">${c.daNghiemThu ? `✓ Đã NT (${esc(c.ngayNghiemThu)})` : "Đang thực hiện"}</span></td>
                    <td style="text-align:right;white-space:nowrap;">
                      <button type="button" class="btn btn-danger btn-sm" style="padding:2px 6px;" onclick="GDNN_APP.flowDeleteContract('${c.id}')">🗑️</button>
                    </td>
                  </tr>`;
                }).join("")}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderCenterInspectionTab(state, y) {
    const f = ensureFlowState(state, y);
    const list = f.inspections || [];
    return `
      <div class="card" style="border-top:3px solid #d97706;">
        <div class="card-header">
          <div>
            <h3 class="card-title">🔎 Bước 7 — Giám sát &amp; Biên bản Kiểm tra Đột xuất Lớp học (Chống lớp hình thức)</h3>
            <div style="font-size:11.5px;color:#52667d;">Ban Giám đốc / UBND Xã ghi nhận sĩ số thực tế có mặt tại thời điểm kiểm tra đột xuất → tự động đối chiếu chéo 3 lớp với Chấm công 60 ngày và Bảng chi Tiền ăn ở Bước 9 (Kế toán).</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" onclick="GDNN_APP.flowOpenAddInspectionModal()">➕ Lập Biên bản kiểm tra đột xuất</button>
        </div>
        <div class="tbl-wrap">
          <table class="data-table" style="font-size:12px;">
            <thead><tr><th>STT</th><th>Ngày &amp; Giờ kiểm tra</th><th>Lớp kiểm tra</th><th>Đoàn kiểm tra (BGĐ / Xã)</th><th style="text-align:center;">Có mặt / Sĩ số</th><th>Nhận xét thực tế</th><th style="text-align:right;">Thao tác</th></tr></thead>
            <tbody>
              ${list.length === 0 ? `<tr><td colspan="7" style="text-align:center;color:#64748b;padding:18px;">Chưa có Biên bản kiểm tra đột xuất nào. Bấm <b>➕ Lập Biên bản kiểm tra đột xuất</b> để ghi nhận &amp; in chuẩn NĐ 30.</td></tr>` :
                list.map((ins, i) => {
                  const gap = Number(ins.siSoDanhSach || 0) - Number(ins.coMatThucTe || 0);
                  return `<tr>
                    <td style="text-align:center;">${i + 1}</td>
                    <td><b>${esc(ins.ngayKT)}</b> • ${esc(ins.gioKT || "09h00")}</td>
                    <td><span class="lib-class-code-badge">${esc(ins.maLop)}</span></td>
                    <td><b>${esc(ins.nguoiKT)}</b><div style="font-size:10.5px;color:#64748b;">Phối hợp: ${esc(ins.daiDienXa || "UBND Xã")}</div></td>
                    <td style="text-align:center;"><span class="badge ${gap > 2 ? "badge-warn" : "badge-ok"}">${ins.coMatThucTe} / ${ins.siSoDanhSach} HV</span></td>
                    <td style="font-size:11.5px;">${esc(ins.nhanXet)}</td>
                    <td style="text-align:right;white-space:nowrap;">
                      <button type="button" class="btn btn-success btn-sm" style="padding:2px 7px;" onclick="GDNN_APP.flowPrintInspection('${ins.id}')">🖨️ In BB</button>
                      <button type="button" class="btn btn-danger btn-sm" style="padding:2px 6px;" onclick="GDNN_APP.flowDeleteInspection('${ins.id}')">🗑️</button>
                    </td>
                  </tr>`;
                }).join("")}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderEmploymentTrackingTab(state, y, lop, students) {
    if (!lop) return `<div class="card"><p>Vui lòng chọn lớp học ở góc trên phải để theo dõi việc làm sau đào tạo.</p></div>`;
    const f = ensureFlowState(state, y);
    const passed = (students || []).filter(s => window.GDNN_WORKFLOW ? window.GDNN_WORKFLOW.calcStudentCourseResult(s).dat : true);
    const empMap = f.employment || {};
    let cntDn = 0, cntSelf = 0, cntBaoTieu = 0, cntNone = 0;
    passed.forEach(s => {
      const st = (empMap[s.id] && empMap[s.id].status) || (s.viecLamSauKhoa ? "tu_tao" : "chua_cap_nhat");
      if (st === "doanh_nghiep") cntDn++;
      else if (st === "bao_tieu") cntBaoTieu++;
      else if (st === "tu_tao") cntSelf++;
      else cntNone++;
    });
    const haveJob = cntDn + cntSelf + cntBaoTieu;
    const pct = passed.length ? Math.round((haveJob / passed.length) * 100) : 0;
    const kpiOk = pct >= 85;

    return `
      ${renderCampaign100AndGiaLaiKpi(state, y)}
      <div class="ctr-kpi-strip" style="margin-bottom:9px;">
        <div class="ctr-kpi-chip ${kpiOk ? "emerald" : "amber"}"><span class="ctr-kpi-num">${pct}%</span><div><div class="ctr-kpi-lbl">Tỷ lệ Có việc làm (${haveJob}/${passed.length})</div><div class="ctr-kpi-sub">KPI Gia Lai (QĐ 3123): <b>≥ 85%</b></div></div></div>
        <div class="ctr-kpi-chip blue"><span class="ctr-kpi-num">${cntDn}</span><div><div class="ctr-kpi-lbl">Tuyển dụng Doanh nghiệp</div><div class="ctr-kpi-sub">Làm việc tại DN / HTX</div></div></div>
        <div class="ctr-kpi-chip indigo"><span class="ctr-kpi-num">${cntSelf + cntBaoTieu}</span><div><div class="ctr-kpi-lbl">Tự tạo VL / Bao tiêu</div><div class="ctr-kpi-sub">Tự tạo: ${cntSelf} • Bao tiêu: ${cntBaoTieu}</div></div></div>
        <div class="ctr-kpi-chip amber"><span class="ctr-kpi-num">${cntNone}</span><div><div class="ctr-kpi-lbl">Chưa có việc / Chưa CN</div><div class="ctr-kpi-sub">Cần xã &amp; TT hỗ trợ kết nối</div></div></div>
      </div>

      <div class="card" style="border-top:3px solid #059669;">
        <div class="card-header">
          <div>
            <h3 class="card-title">💼 Bước 10 — Sổ Theo dõi Việc làm sau 3–6 tháng &amp; Phản hồi về Bước 1 — Lớp ${esc(lop.maLop)}</h3>
            <div style="font-size:11.5px;color:#52667d;">Gắn với mục tiêu Gia Lai 2026–2030 (12.500 LĐNT • ≥85% có việc làm/tăng thu nhập) &amp; Chiến dịch 100 ngày đêm (10/01/2027).</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" onclick="GDNN_APP.flowExportEmploymentExcel('${lop.id}')">📊 Xuất Excel Sổ Việc làm (.xlsx)</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="GDNN_APP.flowAutoFillEmploymentSelf('${lop.id}')">⚡ Điền nhanh Tự tạo VL</button>
            <button type="button" class="btn btn-success btn-sm" style="font-weight:700;" onclick="GDNN_APP.flowSendLoopFeedback('${lop.id}','duy_tri',${pct})">🔄 Phản hồi Bước 1: Duy trì nghề</button>
            <button type="button" class="btn btn-danger btn-sm" onclick="GDNN_APP.flowSendLoopFeedback('${lop.id}','loai_bo',${pct})">✕ Phản hồi Bước 1: Loại kỳ sau</button>
          </div>
        </div>
        <div class="tbl-wrap" style="max-height:460px;overflow-y:auto;">
          <table class="data-table" style="font-size:12px;">
            <thead><tr><th>STT</th><th>Họ và tên</th><th>CCCD</th><th>Tình trạng việc làm sau khóa học</th><th>Nơi làm việc / Mô hình sản xuất</th><th>Mức thu nhập / Ghi chú</th></tr></thead>
            <tbody>
              ${passed.map((s, i) => {
                const em = empMap[s.id] || {};
                const curSt = em.status || (s.viecLamSauKhoa ? "tu_tao" : "chua_cap_nhat");
                return `<tr>
                  <td style="text-align:center;">${i + 1}</td>
                  <td><b>${esc(s.hoTen)}</b></td>
                  <td style="font-family:monospace;">${esc(s.cccd)}</td>
                  <td>
                    <select class="select" style="padding:3px 7px;font-size:11.5px;" onchange="GDNN_APP.flowUpdateEmployment('${s.id}','status',this.value)">
                      <option value="chua_cap_nhat" ${curSt === "chua_cap_nhat" ? "selected" : ""}>⏳ Chưa cập nhật</option>
                      <option value="doanh_nghiep" ${curSt === "doanh_nghiep" ? "selected" : ""}>🏭 Có việc tại Doanh nghiệp/HTX</option>
                      <option value="bao_tieu" ${curSt === "bao_tieu" ? "selected" : ""}>🤝 Bao tiêu sản phẩm</option>
                      <option value="tu_tao" ${curSt === "tu_tao" ? "selected" : ""}>🌱 Tự tạo việc làm / Tăng thu nhập</option>
                      <option value="chua_co_viec" ${curSt === "chua_co_viec" ? "selected" : ""}>⚠️ Chưa có việc làm</option>
                    </select>
                  </td>
                  <td><input class="input" style="padding:3px 7px;font-size:11.5px;" value="${esc(em.noiLamViec || s.viecLamSauKhoa || "")}" placeholder="VD: Kinh doanh tại nhà / HTX..." onchange="GDNN_APP.flowUpdateEmployment('${s.id}','noiLamViec',this.value)"/></td>
                  <td><input class="input" style="padding:3px 7px;font-size:11.5px;" value="${esc(em.thuNhap || "")}" placeholder="VD: 5–7 triệu/tháng" onchange="GDNN_APP.flowUpdateEmployment('${s.id}','thuNhap',this.value)"/></td>
                </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderAccountingStep9Tab(state, y, lop, students) {
    const f = ensureFlowState(state, y);
    const insForClass = lop ? f.inspections.filter(x => x.lopId === lop.id || x.maLop === lop.maLop) : [];
    const contractForClass = lop ? f.contracts.find(c => c.maLop === lop.maLop) : null;
    const isOutside = lop && ((state.settings && state.settings.step0Legal && state.settings.step0Legal.ngheNgoaiDanhMuc) || []).includes(lop.tenNgheVN);
    const cfg = (lop && lop.duToanConfig) || {};
    const travelAmt = Number(cfg.hoTroDiLaiKhoa || 200000);
    const eligibleSt = (students || []).filter(s => !window.GDNN_WORKFLOW || window.GDNN_WORKFLOW.isPolicyEligibleForMeal(s.doiTuong));
    const totalDays = eligibleSt.reduce((acc, s) => acc + Number(s.soNgayThucHoc || 0), 0);
    const youthElig = eligibleSt.filter(s => s.nhomHoTroND338 === "THANH_NIEN").length;
    const ldntElig = eligibleSt.length - youthElig;
    const mealTotal = totalDays * Number(cfg.hoTroTienAnNgay || 50000);
    const travelTotal = eligibleSt.length * travelAmt;
    const lastIns = insForClass[0] || null;
    const hasMismatch = Boolean(lastIns && Number(lastIns.coMatThucTe) < Math.max(1, eligibleSt.length - 3));

    return `
      ${isOutside ? `
        <div class="v12-urgent-banner" style="background:#fffbeb;border-color:#f59e0b;color:#92400e;">
          <div><b>⚠️ CỔNG 1 — NGHỀ NGOÀI DANH MỤC TỈNH DUYỆT:</b> Nghề <b>${esc(lop.tenNgheVN)}</b> đang đánh dấu ngoài Danh mục hỗ trợ của UBND tỉnh — không lập đề nghị chi ngân sách NĐ 338 (chỉ quyết toán nguồn tự túc / đặt hàng riêng).</div>
        </div>` : ""}

      <div class="grid grid-2" style="align-items:start;">
        <div class="card" style="border-top:3px solid #1b5fb5;">
          <div class="card-header">
            <div>
              <h3 class="card-title">💰 Chính sách Hỗ trợ NĐ 338/2025 &amp; Kiểm toán chéo 3 lớp (Bước 9)</h3>
              <div style="font-size:11.5px;color:#52667d;">Trần đào tạo ≤ 4.000.000đ/HV • Tiền ăn 50.000đ/ngày thực học • Đi lại 200.000đ (≥15km) hoặc 300.000đ (địa bàn đặc thù).</div>
            </div>
          </div>
          ${!lop ? `<p>Chưa chọn lớp học.</p>` : `
            <div class="grid grid-2" style="gap:8px;margin-bottom:10px;">
              <div>
                <label class="field-label">Mức hỗ trợ đi lại NĐ 338 (đ/khóa)</label>
                <select class="select" onchange="GDNN_APP.flowSetClassTravelTier('${lop.id}', this.value)">
                  <option value="0" ${travelAmt === 0 ? "selected" : ""}>0 đ (Cách nơi học &lt; 15 km)</option>
                  <option value="200000" ${travelAmt === 200000 ? "selected" : ""}>200.000 đ (Cách nơi học ≥ 15 km)</option>
                  <option value="300000" ${travelAmt === 300000 ? "selected" : ""}>300.000 đ (Địa bàn đặc thù — VD xã An Toàn)</option>
                </select>
              </div>
              <div style="padding:8px 10px;background:#f8fafd;border:1px solid #d5e2f0;border-radius:8px;font-size:12px;">
                <div>Tiền ăn (${totalDays} ngày công): <b>${mealTotal.toLocaleString("vi-VN")} đ</b></div>
                <div>Tiền đi lại (${eligibleSt.length} HV): <b>${travelTotal.toLocaleString("vi-VN")} đ</b></div>
                <div style="font-size:11px;color:#475569;">Tách diện NĐ 338: <b>LĐNT ${ldntElig} HV</b> • <b>Thanh niên ${youthElig} HV</b></div><div style="color:#065f46;font-weight:800;margin-top:2px;">Tổng hỗ trợ HV: ${(mealTotal + travelTotal).toLocaleString("vi-VN")} đ</div>
              </div>
            </div>

            <div style="padding:10px 12px;border-radius:9px;background:${hasMismatch ? "#fef2f2" : "#ecfdf5"};border:1.5px solid ${hasMismatch ? "#fca5a5" : "#86efac"};font-size:12px;">
              <b style="color:${hasMismatch ? "#991b1b" : "#065f46"};">${hasMismatch ? "⚠️ PHÁT HIỆN CHÊNH LỆCH KHI ĐỐI CHIẾU 3 LỚP!" : "✅ ĐỐI CHIẾU CHÉO 3 LỚP (ĐIỂM DANH ↔ KIỂM TRA ĐỘT XUẤT ↔ TIỀN ĂN):"}</b>
              <div style="margin-top:5px;line-height:1.55;">
                1. <b>Chấm công 60 ngày:</b> ${eligibleSt.length} HV đủ điều kiện (${totalDays} ngày thực học).<br/>
                2. <b>Biên bản kiểm tra đột xuất (Bước 7):</b> ${lastIns ? `Ngày ${esc(lastIns.ngayKT)} có mặt <b>${lastIns.coMatThucTe}/${lastIns.siSoDanhSach} HV</b> (${esc(lastIns.nguoiKT)} ký).` : `<i>Chưa lập Biên bản kiểm tra đột xuất</i> → <button type="button" class="btn btn-outline btn-sm" style="padding:1px 7px;font-size:11px;" onclick="GDNN_APP.flowJump('hosotrungtam','all','kiemtra_dx')">Lập ngay</button>`}<br/>
                3. <b>Bảng ký nhận Tiền ăn &amp; Đi lại:</b> ${(mealTotal + travelTotal).toLocaleString("vi-VN")} đ ${hasMismatch ? "— Đề nghị Kế toán rà soát lại ngày thực học trước khi giải ngân!" : "— Khớp điều kiện chi trả NĐ 338/2025."}
              </div>
            </div>`}
        </div>

        <div class="card" style="border-top:3px solid #0f766e;">
          <div class="card-header">
            <div>
              <h3 class="card-title">📜 Nghiệm thu &amp; Thanh lý Giao nhiệm vụ / Hợp đồng (Bước 9)</h3>
              <div style="font-size:11.5px;color:#52667d;">Hoàn tất hồ sơ thanh quyết toán theo Thông tư 152/2016 sửa đổi bởi TT 40/2019 &amp; TT 27/2026/TT-BTC.</div>
            </div>
          </div>
          ${!lop ? `<p>Chưa chọn lớp học.</p>` : `
            <div style="font-size:12.5px;line-height:1.6;margin-bottom:10px;padding:9px 11px;background:#f8fafd;border:1px solid #d5e2f0;border-radius:8px;">
              <div>Lớp quyết toán: <b>${esc(lop.maLop)} — ${esc(lop.tenNgheVN)}</b></div>
              <div>Căn cứ giao nhiệm vụ / HĐ: <b>${contractForClass ? `${esc(contractForClass.soVanBan)} (${esc(contractForClass.ngayKy)})` : "Chưa gắn ở Bước 4"}</b></div>
              <div>Trạng thái Nghiệm thu: ${contractForClass && contractForClass.daNghiemThu ? `<span class="badge badge-ok">✓ Đã nghiệm thu (${esc(contractForClass.ngayNghiemThu)})</span>` : `<span class="badge badge-warn">Chờ nghiệm thu &amp; thanh lý</span>`}</div>
            </div>
            <div style="display:flex;gap:7px;flex-wrap:wrap;">
              <button type="button" class="btn btn-success btn-sm" style="font-weight:700;" onclick="GDNN_APP.flowPrintAcceptanceLiquidation('${lop.id}')">🖨️ In BB Nghiệm thu &amp; Thanh lý (NĐ 30)</button>
              <button type="button" class="btn ${hasMismatch ? "btn-amber" : "btn-primary"} btn-sm" onclick="GDNN_APP.flowMarkContractAccepted('${lop.id}', ${hasMismatch ? "true" : "false"})">${hasMismatch ? "🔒 Khóa lệch 3 lớp — Giải trình &amp; Chốt NT" : "✅ Xác nhận Đã Nghiệm thu &amp; Thanh lý"}</button>
            </div>`}
        </div>
      </div>`;
  }

  function buildPublicNoticeHtml(settings, lop) {
    const hd = window.GDNN_DOCS.headerND30(settings, "....../TB-TTGDNN-GDTX");
    const isUnder3 = lop && (lop.heDaoTao === "thuong_xuyen" || Number(lop.soThang || 3) < 3);
    const certName = isUnder3 ? "Chứng chỉ đào tạo (Chương trình đào tạo nghề khác < 03 tháng)" : "Chứng chỉ sơ cấp (từ 03 tháng đến 01 năm)";
    return `${hd}
      <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 2pt 0;">THÔNG BÁO CÔNG KHAI TUYỂN SINH ĐÀO TẠO NGHỀ</h2>
      <div style="text-align:center;font-style:italic;margin-bottom:10pt;">(Thực hiện theo Luật GDNN 124/2025/QH15, Thông tư 79/2026/TT-BGDĐT &amp; Nghị định 338/2025/NĐ-CP)</div>
      <p><b>1. Ngành, nghề tuyển sinh:</b> ${esc(lop ? lop.tenNgheVN : "")} (Mã nghề TT 77/2026: <b>${esc(lop ? lop.maNghe || "—" : "—")}</b>).</p>
      <p><b>2. Loại hình &amp; Văn bằng chứng chỉ:</b> ${esc(certName)}.</p>
      <p><b>3. Thời gian, địa điểm học:</b> Từ ngày ${esc(window.GDNN_DOCS.fmtDateVN(lop && lop.ngayKhaiGiang))} đến ngày ${esc(window.GDNN_DOCS.fmtDateVN(lop && lop.ngayBeGiang))} tại ${esc(lop ? lop.diaDiem : "")}.</p>
      <p><b>4. Chuẩn đầu ra &amp; Vị trí việc làm sau khóa học:</b> Học viên thực hành thành thạo các kỹ năng cốt lõi của nghề, tự tạo việc làm hoặc làm việc tại doanh nghiệp, hợp tác xã liên kết trên địa bàn tỉnh Gia Lai.</p>
      <p><b>5. Chính sách hỗ trợ theo Nghị định 338/2025/NĐ-CP:</b> Hỗ trợ chi phí đào tạo tối đa <b>4.000.000 đồng/người/khóa</b>; tiền ăn, sinh hoạt phí <b>50.000 đồng/người/ngày thực học</b>; tiền đi lại <b>200.000 đồng/khóa</b> (từ 15 km) hoặc <b>300.000 đồng/khóa</b> (địa bàn đặc thù). Hỗ trợ 01 lần (trường hợp mất việc khách quan do UBND xã xác nhận tối đa 03 lần).</p>
      <p><b>6. Quy định hồ sơ đăng ký:</b> Đơn đăng ký học nghề, Sơ yếu lý lịch, Bản sao CCCD, Xác nhận đối tượng của UBND cấp xã (tách riêng diện LĐNT và diện Thanh niên).</p>
      <table class="no-border" style="width:100%;margin-top:16pt;text-align:center;">
        <tr><td style="width:50%;"></td><td style="width:50%;"><b>${esc((settings && settings.chucVuGiamDoc) || "GIÁM ĐỐC")}</b><div style="height:48pt;"></div><b>${esc((settings && settings.giamDoc) || "")}</b></td></tr>
      </table>`;
  }

  function buildLearningConfirmHtml(settings, lop, hv) {
    const hd = window.GDNN_DOCS.headerND30(settings, "....../GXN-TTGDNN-GDTX");
    return `${hd}
      <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:10pt 0 6pt 0;">GIẤY XÁC NHẬN KẾT QUẢ HỌC TẬP</h2>
      <div style="text-align:center;font-style:italic;margin-bottom:10pt;">(Áp dụng theo Điều 35 Thông tư 79/2026/TT-BGDĐT đối với người học chưa đạt đủ điều kiện cấp chứng chỉ)</div>
      <p class="indent">Trung tâm Giáo dục nghề nghiệp – Giáo dục thường xuyên Hoài Ân xác nhận:</p>
      <p>Họ và tên học viên: <b>${esc(hv.hoTen)}</b> &nbsp;&nbsp; Giới tính: ${esc(hv.gioiTinh || "—")} &nbsp;&nbsp; Ngày sinh: ${esc(hv.ngaySinh || "—")}</p>
      <p>Số CCCD: <b>${esc(hv.cccd || "—")}</b> &nbsp;&nbsp; Hộ khẩu thường trú: ${esc(hv.diaChi || "—")}</p>
      <p>Đã tham gia lớp: <b>${esc(lop.tenNgheVN)}</b> — Mã lớp: <b>${esc(lop.maLop)}</b> (Từ ngày ${esc(window.GDNN_DOCS.fmtDateVN(lop.ngayKhaiGiang))} đến ngày ${esc(window.GDNN_DOCS.fmtDateVN(lop.ngayBeGiang))}).</p>
      <p>Kết quả tham dự &amp; đánh giá: Đã hoàn thành thời lượng học tập, chưa đạt chuẩn đầu ra sau đợt đánh giá lại theo Quy chế đào tạo của Trung tâm nên chưa đủ điều kiện cấp chứng chỉ; được cấp Giấy xác nhận kết quả học tập các mô-đun đã hoàn thành./.</p>
      <table class="no-border" style="width:100%;margin-top:18pt;text-align:center;">
        <tr><td style="width:50%;"></td><td style="width:50%;"><b>${esc((settings && settings.chucVuGiamDoc) || "GIÁM ĐỐC")}</b><div style="height:48pt;"></div><b>${esc((settings && settings.giamDoc) || "")}</b></td></tr>
      </table>`;
  }

  function buildInspectionMinutesHtml(settings, ins) {
    const hd = window.GDNN_DOCS.headerND30(settings);
    return `${hd}
      <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 4pt 0;">BIÊN BẢN KIỂM TRA ĐỘT XUẤT LỚP ĐÀO TẠO NGHỀ</h2>
      <p>1. Thời gian kiểm tra: Lúc <b>${esc(ins.gioKT || "09h00")}</b> ngày <b>${esc(ins.ngayKT)}</b>.</p>
      <p>2. Lớp được kiểm tra: <b>${esc(ins.maLop)} — ${esc(ins.tenNgheVN)}</b> tại ${esc(ins.diaDiem || "—")}.</p>
      <p>3. Thành phần kiểm tra: Đại diện Ban Giám đốc: <b>${esc(ins.nguoiKT)}</b>; Đại diện UBND Xã: <b>${esc(ins.daiDienXa || "UBND Xã")}</b>; Giáo viên đứng lớp: <b>${esc(ins.giaoVien || "—")}</b>.</p>
      <p>4. Kết quả kiểm tra thực tế:</p>
      <p class="indent">- Sĩ số theo danh sách: <b>${ins.siSoDanhSach} học viên</b>; Có mặt thực tế tại lớp: <b>${ins.coMatThucTe} học viên</b> (Vắng: ${Math.max(0, Number(ins.siSoDanhSach) - Number(ins.coMatThucTe))} học viên).</p>
      <p class="indent">- Nhận xét tiến độ giảng dạy, sổ lên lớp, điểm danh &amp; an toàn thực hành: ${esc(ins.nhanXet || "Đúng kế hoạch, đúng thời khóa biểu.")}</p>
      <p class="indent">Biên bản này làm căn cứ đối chiếu chéo với Bảng chấm công và Bảng ký nhận hỗ trợ tiền ăn theo Nghị định 338/2025/NĐ-CP.</p>
      <table class="no-border" style="width:100%;margin-top:16pt;text-align:center;">
        <tr>
          <td style="width:33%;"><b>GIÁO VIÊN ĐỨNG LỚP</b><div style="height:44pt;"></div><b>${esc(ins.giaoVien || "")}</b></td>
          <td style="width:33%;"><b>ĐẠI DIỆN UBND XÃ</b><div style="height:44pt;"></div><b>${esc(ins.daiDienXa || "")}</b></td>
          <td style="width:34%;"><b>ĐẠI DIỆN BAN GIÁM ĐỐC</b><div style="height:44pt;"></div><b>${esc(ins.nguoiKT || "")}</b></td>
        </tr>
      </table>`;
  }

  function buildAcceptanceLiquidationHtml(settings, lop, students, contract, finTotals) {
    const hd = window.GDNN_DOCS.headerND30(settings, "....../BBNT-TTGDNN-GDTX");
    const passed = (students || []).filter(s => !window.GDNN_WORKFLOW || window.GDNN_WORKFLOW.calcStudentCourseResult(s).dat).length;
    return `${hd}
      <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 4pt 0;">BIÊN BẢN NGHIỆM THU VÀ THANH LÝ<br/>GIAO NHIỆM VỤ / HỢP ĐỒNG ĐÀO TẠO NGHỀ</h2>
      <p class="indent">Căn cứ Luật Giáo dục nghề nghiệp số 124/2025/QH15; Nghị định 338/2025/NĐ-CP; Thông tư 79/2026/TT-BGDĐT; Thông tư 152/2016/TT-BTC (sửa đổi bởi TT 40/2019 &amp; TT 27/2026/TT-BTC);</p>
      <p class="indent">Căn cứ Quyết định giao nhiệm vụ / Hợp đồng số <b>${esc(contract ? contract.soVanBan : "......")}</b> ngày ${esc(contract ? contract.ngayKy : "......")} của ${esc(contract ? contract.coQuanGiao : "Cơ quan giao kinh phí")};</p>
      <p><b>I. Kết quả thực hiện lớp đào tạo:</b></p>
      <p class="indent">- Lớp nghề: <b>${esc(lop.tenNgheVN)}</b> — Mã lớp: <b>${esc(lop.maLop)}</b> tại ${esc(lop.diaDiem)}.</p>
      <p class="indent">- Thời gian: Từ ${esc(window.GDNN_DOCS.fmtDateVN(lop.ngayKhaiGiang))} đến ${esc(window.GDNN_DOCS.fmtDateVN(lop.ngayBeGiang))}.</p>
      <p class="indent">- Sĩ số đầu vào: <b>${(students || []).length} học viên</b>; Đủ điều kiện công nhận hoàn thành &amp; cấp chứng chỉ: <b>${passed} học viên</b>.</p>
      <p><b>II. Giá trị quyết toán &amp; Thanh lý:</b></p>
      <p class="indent">- Tổng kinh phí hỗ trợ tiền ăn &amp; đi lại thực chi khớp điểm danh: <b>${Number(finTotals || 0).toLocaleString("vi-VN")} đồng</b>.</p>
      <p class="indent">- Hai bên thống nhất nghiệm thu hoàn thành 100% khối lượng đào tạo và thanh lý Quyết định giao nhiệm vụ / Hợp đồng trên./.</p>
      <table class="no-border" style="width:100%;margin-top:16pt;text-align:center;">
        <tr>
          <td style="width:50%;"><b>ĐẠI DIỆN CƠ QUAN GIAO KINH PHÍ</b><div style="height:48pt;"></div></td>
          <td style="width:50%;"><b>${esc((settings && settings.chucVuGiamDoc) || "GIÁM ĐỐC")}</b><div style="height:48pt;"></div><b>${esc((settings && settings.giamDoc) || "")}</b></td>
        </tr>
      </table>`;
  }

  function buildGuestOrEnterpriseContractHtml(settings, lop, isEnterprise = false) {
    const hd = window.GDNN_DOCS.headerND30(settings, isEnterprise ? "....../HĐDN-TTGDNN-GDTX" : "....../HĐTG-TTGDNN-GDTX");
    return `${hd}
      <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 4pt 0;">${isEnterprise ? "HỢP ĐỒNG PHỐI HỢP ĐÀO TẠO NGHỀ TẠI DOANH NGHIỆP / HTX<br/>(THEO ĐIỀU 41 THÔNG TƯ 79/2026/TT-BGDĐT)" : "HỢP ĐỒNG THỈNH GIẢNG ĐÀO TẠO NGHỀ"}</h2>
      <p><b>Bên A (Cơ sở đào tạo):</b> ${esc(settings.tenDonVi)} — Đại diện: Ông <b>${esc(settings.giamDoc)}</b> (${esc(settings.chucVuGiamDoc || "Giám đốc")}).</p>
      <p><b>Bên B (${isEnterprise ? "Doanh nghiệp / HTX phối hợp" : "Giảng viên thỉnh giảng"}):</b> ${isEnterprise ? "..................................................................................." : esc(lop.giaoVienCN || "...................................")}.</p>
      <p><b>Điều 1. Nội dung phối hợp:</b> Tổ chức giảng dạy/thực hành lớp nghề <b>${esc(lop.tenNgheVN)}</b> — Mã lớp: <b>${esc(lop.maLop)}</b> tại ${esc(lop.diaDiem)}, thời gian từ ${esc(window.GDNN_DOCS.fmtDateVN(lop.ngayKhaiGiang))} đến ${esc(window.GDNN_DOCS.fmtDateVN(lop.ngayBeGiang))}.</p>
      <p><b>Điều 2. Yêu cầu an toàn &amp; chất lượng:</b> ${isEnterprise ? "Đảm bảo đầy đủ điều kiện cơ sở vật chất, trang thiết bị, an toàn vệ sinh lao động theo Điều 41 Thông tư 79/2026/TT-BGDĐT và hỗ trợ tuyển dụng/bao tiêu sản phẩm cho học viên sau tốt nghiệp." : "Giảng dạy đúng tiến độ PPCT, tuân thủ định mức giờ dạy (≤8h/ngày, ≤40h/tuần) và chấm công thực học trung thực."}</p>
      <table class="no-border" style="width:100%;margin-top:18pt;text-align:center;">
        <tr>
          <td style="width:50%;"><b>ĐẠI DIỆN BÊN B</b><div style="height:48pt;"></div></td>
          <td style="width:50%;"><b>ĐẠI DIỆN BÊN A</b><div style="height:48pt;"></div><b>${esc(settings.giamDoc || "")}</b></td>
        </tr>
      </table>`;
  }

  return {
    ROLE_FLOW_MAP,
    ensureFlowState,
    isVocationLicensedInStep0,
    getClassCertBookKind,
    computeCampaignAndEmploymentStats,
    renderCampaign100AndGiaLaiKpi,
    renderCompactStepNav,
    touchFlow,
    scanDuplicateCccdAcrossYears,
    renderRole4LayerBar,
    renderDashboard11StepStrip,
    renderStep0LegalCard,
    renderBanTuyenSinhSurveyPanel,
    renderBanTuyenSinhCccdAndBranchPanel,
    renderBanTuyenSinhFlowTab,
    renderPpctTt79GuardBanner,
    renderGradeRemediationPanel,
    renderCenterStep3And4Tab,
    renderCenterInspectionTab,
    renderEmploymentTrackingTab,
    renderAccountingStep9Tab,
    buildPublicNoticeHtml,
    buildLearningConfirmHtml,
    buildInspectionMinutesHtml,
    buildAcceptanceLiquidationHtml,
    buildGuestOrEnterpriseContractHtml
  };
})();
