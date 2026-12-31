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
      phanARows, tongPhanA,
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
      ? { level: "warn", module: "Tuyển sinh", msg: `${missingDocs.length}/${students.length} học viên chưa đủ 6/6 hồ sơ đăng ký.` }
      : { level: "ok", module: "Tuyển sinh", msg: `100% học viên (${students.length}/${students.length}) đã đủ 6/6 hồ sơ tuyển sinh.` });

    const tongGioKH = Number(lop.soGioLT || 0) + Number(lop.soGioTH || 0) + Number(lop.soGioKT || 0);
    const tongGioGV = Number(lop.gioGV1 || 0) + Number(lop.gioGV2 || 0);
    issues.push(tongGioKH !== tongGioGV
      ? { level: "error", module: "Hồ sơ GV", msg: `Lệch giờ giảng: Kế hoạch ${tongGioKH}h ≠ Phân công GV (${tongGioGV}h).` }
      : { level: "ok", module: "Hồ sơ GV", msg: `Khớp 100% giờ giảng dạy: ${tongGioKH} giờ (GV1: ${lop.gioGV1}h, GV2: ${lop.gioGV2}h).` });

    const serialSet = new Set(), dupSerial = [];
    students.forEach(s => { if (s.soHieuCC) { if (serialSet.has(s.soHieuCC)) dupSerial.push(s.soHieuCC); serialSet.add(s.soHieuCC); } });
    issues.push(dupSerial.length > 0
      ? { level: "error", module: "In Bằng", msg: `Trùng Số hiệu chứng chỉ: ${dupSerial.join(", ")}.` }
      : { level: "ok", module: "In Bằng", msg: `Không trùng Số hiệu CC; ${students.filter(s => calcStudentCourseResult(s).dat).length}/${students.length} HV đạt tốt nghiệp.` });

    const fin = calculateClassFinance2026(yearData, lopId);
    if (fin) {
      issues.push(fin.phanB.vuotTranA
        ? { level: "error", module: "Dự toán", msg: `Phần B (${fmtMoney(fin.phanB.tong)}) vượt Trần A (${fmtMoney(fin.tongPhanA)})!` }
        : { level: "ok", module: "Dự toán", msg: `Cân đối đạt chuẩn (B=${fmtMoney(fin.phanB.tong)} / Trần A=${fmtMoney(fin.tongPhanA)}); Tiền ăn thực chi ${fmtMoney(fin.phanC.quyetToanTienAn)} (${fin.tongNgayCongThucTe} ngày).` });
    }

    const gas = (yearData.giaoAnList || []).filter(g => g.lopId === lopId);
    const badGa = gas.filter(g => Math.abs(calcLessonPlanMinutes(g) - Number(g.thoiLuongGio || 0) * 60) > 15);
    if (badGa.length > 0) issues.push({ level: "warn", module: "Giáo án", msg: `${badGa.length} giáo án lệch tổng phút so với tiêu đề.` });
    else if (gas.length > 0) issues.push({ level: "ok", module: "Giáo án", msg: `${gas.length} giáo án khớp thời lượng tiêu chuẩn.` });
    return issues;
  }

  return { fmtMoney, numberToVietnameseWords, calcModuleScore, calcStudentCourseResult, countChecklistDone, isPolicyEligibleForMeal, getDinhMuc3966ForClass, calculateClassFinance2026, calcLessonPlanMinutes, auditClassConsistency };
})();
