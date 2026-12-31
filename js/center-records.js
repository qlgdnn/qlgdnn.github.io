// Mô-đun Kho Hồ sơ Trung tâm (Ban Giám đốc) & Kho Hồ sơ Kế toán Giải ngân (v3.7.2)
window.GDNN_CENTER = (function () {
  const CENTER_STATUS = {
    cho_bgd_luu:  { label: "Chờ Ban GĐ xác nhận lưu", badge: "badge-warn", icon: "⏳" },
    da_luu_duyet: { label: "Ban GĐ đã duyệt lưu trữ", badge: "badge-ok",   icon: "✅" },
    yeu_cau_bs:   { label: "Yêu cầu bổ sung hồ sơ",   badge: "badge-err",  icon: "↩️" }
  };

  const ACCOUNTING_STATUS = {
    cho_kiem_tra:     { label: "Chờ Kế toán đối chiếu",    badge: "badge-warn", icon: "⏳" },
    da_doi_chieu:     { label: "Đã đủ chứng từ QT",        badge: "badge-blue", icon: "📋" },
    da_gui_giai_ngan: { label: "Đã gửi Xã giải ngân",      badge: "badge-ok",   icon: "✅" },
    yeu_cau_bs_kt:    { label: "Thiếu chứng từ • Yêu cầu BS", badge: "badge-err", icon: "↩️" }
  };

  const OPENING_DOC_DEFS = [
    { key: "pl17_ctdt",     title: "0. Chương trình nghề (Phụ lục 17)", ext: "DOC" },
    { key: "qd_hdts",       title: "1. QĐ Thành lập Hội đồng tuyển sinh", ext: "DOC" },
    { key: "bb_xettuyen",   title: "1b. Biên bản xét tuyển học viên", ext: "DOC" },
    { key: "qd_molop",      title: "2. QĐ Mở lớp, BQL & GV (3 trang)", ext: "DOC" },
    { key: "kh_daotao",     title: "3. Kế hoạch đào tạo nghề (4 phần)", ext: "DOC" },
    { key: "tkb_lop",       title: "4. Thời khóa biểu lớp", ext: "DOC" },
    { key: "ds_trungtuyen", title: "5. Danh sách trúng tuyển lớp", ext: "XLSX" }
  ];

  const CLOSING_DOC_DEFS = [
    { key: "qd_hdtn",    title: "QĐ 171 — Hội đồng xét TN", ext: "DOC" },
    { key: "bb_xettn",   title: "Biên bản xét công nhận TN", ext: "DOC" },
    { key: "qd_cntn",    title: "QĐ 172 & DS công nhận TN", ext: "DOC" },
    { key: "bc_ketthuc", title: "Báo cáo 239 & DS Việc làm", ext: "DOC" },
    { key: "tien_an",    title: "DS Ký nhận Tiền ăn (Excel chuẩn)", ext: "XLSX" }
  ];

  const ACCOUNTING_DOC_DEFS = [
    { key: "qd_molop",      group: "Pháp lý Mở lớp",      title: "QĐ Mở lớp, BQL & Phân công GV",       ext: "DOC",  srcType: "opening" },
    { key: "ds_trungtuyen", group: "Pháp lý Mở lớp",      title: "Danh sách Trúng tuyển (2 sheet)",      ext: "XLSX", srcType: "opening" },
    { key: "dutoan",        group: "Dự toán & Quyết toán",title: "Dự toán kinh phí 3 phần (QĐ 3966)",    ext: "XLSX", srcType: "finance" },
    { key: "f1_giangday",   group: "Chấm công & Giảng dạy",title: "Bảng theo dõi thời gian giảng dạy",   ext: "XLSX", srcType: "book" },
    { key: "f2_hoctap",     group: "Chấm công & Giảng dạy",title: "Bảng theo dõi học tập & điểm danh 60N",ext: "XLSX", srcType: "book" },
    { key: "vpp",           group: "Chứng từ VPP & Hỗ trợ",title: "Danh sách Ký nhận Văn phòng phẩm",    ext: "XLSX", srcType: "vpp" },
    { key: "tien_an",       group: "Chứng từ VPP & Hỗ trợ",title: "DS Ký nhận Tiền ăn (NQ 39 — 50k/ngày)",ext: "XLSX", srcType: "closing" },
    { key: "qd_cntn",       group: "Pháp lý Kết thúc",    title: "QĐ 172 & DS công nhận tốt nghiệp",     ext: "DOC",  srcType: "closing" },
    { key: "bc_ketthuc",    group: "Pháp lý Kết thúc",    title: "Báo cáo 239 kết thúc khóa học",        ext: "DOC",  srcType: "closing" }
  ];

  function naturalCmp(a, b) {
    return String(a || "").localeCompare(String(b || ""), "vi", { numeric: true, sensitivity: "base" });
  }

  function ensureCenterState(state, yearObj) {
    const y = yearObj || (state && state.years && state.years[0]);
    if (!y) return { centerRecords: [], accountingRecords: [] };
    if (!Array.isArray(y.centerRecords)) y.centerRecords = [];
    if (!Array.isArray(y.accountingRecords)) y.accountingRecords = [];
    return { centerRecords: y.centerRecords, accountingRecords: y.accountingRecords };
  }

  function getCenterStatusMeta(st) {
    return CENTER_STATUS[st] || CENTER_STATUS.cho_bgd_luu;
  }

  function getAccountingStatusMeta(st) {
    return ACCOUNTING_STATUS[st] || ACCOUNTING_STATUS.cho_kiem_tra;
  }

  function detectCommuneForClass(lop) {
    if (!lop) return "Xã Hoài Ân";
    if (window.GDNN_ADMISSION && window.GDNN_ADMISSION.detectCommuneFromText) {
      return window.GDNN_ADMISSION.detectCommuneFromText(`${lop.diaDiem || ""} ${lop.maLop || ""}`);
    }
    return lop.diaDiem || "Xã Hoài Ân";
  }

  // Đẩy trọn bộ Hồ sơ Mở lớp (7 biểu mẫu) hoặc Hồ sơ Kết thúc lớp (5 biểu mẫu) lên Kho Hồ sơ Trung tâm
  function pushClassDossierToCenter(yearObj, lop, kind, payload = {}) {
    const { centerRecords } = ensureCenterState(null, yearObj);
    if (!lop) return null;
    const nowStr = new Date().toLocaleString("vi-VN");
    const isOpening = kind === "opening";
    const commune = detectCommuneForClass(lop);
    const students = (yearObj.hocVienList || []).filter(h => h.lopId === lop.id);
    const datCount = students.filter(s => window.GDNN_WORKFLOW ? window.GDNN_WORKFLOW.calcStudentCourseResult(s).dat : true).length;
    const docs = isOpening
      ? OPENING_DOC_DEFS.map(d => Object.assign({}, d))
      : CLOSING_DOC_DEFS.map(d => Object.assign({}, d));

    let rec = centerRecords.find(r => r.lopId === lop.id && r.kind === kind);
    if (!rec) {
      rec = {
        id: "CTR-" + (isOpening ? "ML-" : "KT-") + Date.now() + "-" + Math.floor(Math.random() * 999),
        lopId: lop.id,
        maLop: lop.maLop,
        tenNgheVN: lop.tenNgheVN || "Sơ cấp nghề",
        commune,
        diaDiem: lop.diaDiem || commune,
        giaoVienCN: lop.giaoVienCN || payload.senderName || "",
        kind, // "opening" | "closing"
        kindLabel: isOpening ? "Hồ sơ Mở lớp (7 biểu mẫu)" : "Hồ sơ Kết thúc lớp (5 biểu mẫu)",
        siSo: students.length,
        soDatTN: datCount,
        tuNgay: lop.ngayKhaiGiang || "",
        denNgay: lop.ngayBeGiang || "",
        docs,
        status: "cho_bgd_luu",
        sentBy: payload.senderName || lop.giaoVienCN || "Giáo viên",
        sentAt: nowStr,
        updatedAt: nowStr,
        approvedBy: "",
        approvedAt: "",
        directorNote: "",
        transferredToAccounting: false,
        transferredToCert: false,
        history: [{
          action: isOpening ? "📤 Gửi bộ Hồ sơ Mở lớp lên Hồ sơ Trung tâm" : "📤 Gửi bộ Hồ sơ Kết thúc lớp lên Hồ sơ Trung tâm",
          actor: payload.senderName || lop.giaoVienCN || "Giáo viên",
          note: payload.note || `Lớp ${lop.maLop} (${students.length} HV) — ${docs.length} biểu mẫu`,
          time: nowStr
        }]
      };
      centerRecords.unshift(rec);
    } else {
      rec.maLop = lop.maLop;
      rec.tenNgheVN = lop.tenNgheVN || rec.tenNgheVN;
      rec.commune = commune;
      rec.diaDiem = lop.diaDiem || commune;
      rec.giaoVienCN = lop.giaoVienCN || rec.giaoVienCN;
      rec.siSo = students.length;
      rec.soDatTN = datCount;
      rec.tuNgay = lop.ngayKhaiGiang || rec.tuNgay;
      rec.denNgay = lop.ngayBeGiang || rec.denNgay;
      rec.docs = docs;
      rec.sentBy = payload.senderName || rec.sentBy;
      rec.sentAt = nowStr;
      rec.updatedAt = nowStr;
      if (rec.status === "yeu_cau_bs") rec.status = "cho_bgd_luu";
      rec.history = rec.history || [];
      rec.history.push({
        action: isOpening ? "🔄 Cập nhật lại bộ Hồ sơ Mở lớp lên Hồ sơ Trung tâm" : "🔄 Cập nhật lại bộ Hồ sơ Kết thúc lớp lên Hồ sơ Trung tâm",
        actor: payload.senderName || lop.giaoVienCN || "Giáo viên",
        note: payload.note || `Cập nhật ${students.length} HV (${datCount} đạt TN)`,
        time: nowStr
      });
    }
    return rec;
  }

  // Đẩy & Đồng bộ dữ liệu tài chính + chứng từ kế toán của lớp thẳng vào Hồ sơ Kế toán
  function syncClassToAccounting(yearObj, lop, payload = {}) {
    const { accountingRecords } = ensureCenterState(null, yearObj);
    if (!lop) return null;
    const nowStr = new Date().toLocaleString("vi-VN");
    const commune = detectCommuneForClass(lop);
    const students = (yearObj.hocVienList || []).filter(h => h.lopId === lop.id);
    const fin = window.GDNN_WORKFLOW ? window.GDNN_WORKFLOW.calculateClassFinance2026(yearObj, lop.id) : null;

    const stageTag = payload.stage || "opening"; // "opening" | "closing" | "center"
    let rec = accountingRecords.find(r => r.lopId === lop.id || r.maLop === lop.maLop);
    if (!rec) {
      rec = {
        id: "ACC-" + Date.now() + "-" + Math.floor(Math.random() * 999),
        lopId: lop.id,
        maLop: lop.maLop,
        tenNgheVN: lop.tenNgheVN || "Sơ cấp nghề",
        commune,
        diaDiem: lop.diaDiem || commune,
        giaoVienCN: lop.giaoVienCN || "",
        siSo: students.length,
        hasOpeningDocs: stageTag === "opening",
        hasClosingDocs: stageTag === "closing",
        tongPhanA: fin ? fin.tongPhanA : 0,
        tongPhanB: fin ? fin.phanB.tong : 0,
        tongPhanCDuToan: fin ? fin.phanC.tongDuToan : 0,
        tongPhanCQuyetToan: fin ? fin.phanC.quyetToanTienAn : 0,
        tongDuToanBC: fin ? fin.tongDuToanBC : 0,
        tongQuyetToanBC: fin ? fin.tongQuyetToanBC : 0,
        tongNgayCong: fin ? fin.tongNgayCongThucTe : 0,
        vuotTranA: fin ? !!fin.phanB.vuotTranA : false,
        status: "cho_kiem_tra",
        sentBy: payload.senderName || lop.giaoVienCN || "Hệ thống",
        sentAt: nowStr,
        updatedAt: nowStr,
        verifiedBy: "",
        verifiedAt: "",
        disbursedAt: "",
        note: payload.note || "",
        history: [{
          action: stageTag === "closing" ? "📥 Nhận hồ sơ Kết thúc & Quyết toán Tiền ăn" : "📥 Nhận hồ sơ Mở lớp & Dự toán 3 phần",
          actor: payload.senderName || lop.giaoVienCN || "Hệ thống",
          note: `Lớp ${lop.maLop} (${students.length} HV) • Tổng QT: ${fin ? fin.tongQuyetToanBC.toLocaleString("vi-VN") : 0}đ`,
          time: nowStr
        }]
      };
      accountingRecords.unshift(rec);
    } else {
      rec.lopId = lop.id;
      rec.maLop = lop.maLop;
      rec.tenNgheVN = lop.tenNgheVN || rec.tenNgheVN;
      rec.commune = commune;
      rec.diaDiem = lop.diaDiem || commune;
      rec.giaoVienCN = lop.giaoVienCN || rec.giaoVienCN;
      rec.siSo = students.length;
      if (stageTag === "opening") rec.hasOpeningDocs = true;
      if (stageTag === "closing") rec.hasClosingDocs = true;
      if (fin) {
        rec.tongPhanA = fin.tongPhanA;
        rec.tongPhanB = fin.phanB.tong;
        rec.tongPhanCDuToan = fin.phanC.tongDuToan;
        rec.tongPhanCQuyetToan = fin.phanC.quyetToanTienAn;
        rec.tongDuToanBC = fin.tongDuToanBC;
        rec.tongQuyetToanBC = fin.tongQuyetToanBC;
        rec.tongNgayCong = fin.tongNgayCongThucTe;
        rec.vuotTranA = !!fin.phanB.vuotTranA;
      }
      rec.updatedAt = nowStr;
      rec.sentBy = payload.senderName || rec.sentBy;
      rec.history = rec.history || [];
      rec.history.push({
        action: stageTag === "closing" ? "🔄 Kết chuyển hồ sơ Kết thúc & Tiền ăn vào Kế toán" : "🔄 Cập nhật hồ sơ Mở lớp & Dự toán vào Kế toán",
        actor: payload.senderName || lop.giaoVienCN || "Hệ thống",
        note: payload.note || `Sĩ số ${students.length} HV • Tổng QT: ${fin ? fin.tongQuyetToanBC.toLocaleString("vi-VN") : 0}đ`,
        time: nowStr
      });
    }
    return rec;
  }

  function approveCenterRecord(yearObj, recId, actorName, note = "") {
    const { centerRecords } = ensureCenterState(null, yearObj);
    const rec = centerRecords.find(r => r.id === recId);
    if (!rec) return { ok: false, message: "Không tìm thấy hồ sơ Trung tâm!" };
    const nowStr = new Date().toLocaleString("vi-VN");
    rec.status = "da_luu_duyet";
    rec.approvedBy = actorName || "Ban Giám đốc";
    rec.approvedAt = nowStr;
    rec.directorNote = note || "Đã kiểm tra & phê duyệt lưu Hồ sơ Trung tâm";
    rec.updatedAt = nowStr;
    rec.history = rec.history || [];
    rec.history.push({ action: "✅ Ban Giám đốc duyệt & lưu Hồ sơ Trung tâm", actor: rec.approvedBy, note: rec.directorNote, time: nowStr });
    return { ok: true, rec };
  }

  function requestCenterSupplement(yearObj, recId, actorName, reason) {
    const { centerRecords } = ensureCenterState(null, yearObj);
    const rec = centerRecords.find(r => r.id === recId);
    if (!rec) return { ok: false, message: "Không tìm thấy hồ sơ!" };
    const nowStr = new Date().toLocaleString("vi-VN");
    rec.status = "yeu_cau_bs";
    rec.directorNote = String(reason || "").trim() || "Đề nghị bổ sung hoàn thiện biểu mẫu và gửi lại.";
    rec.updatedAt = nowStr;
    rec.history = rec.history || [];
    rec.history.push({ action: "↩️ Ban Giám đốc yêu cầu bổ sung hồ sơ", actor: actorName || "Ban Giám đốc", note: rec.directorNote, time: nowStr });
    return { ok: true, rec };
  }

  function updateAccountingStatus(yearObj, accId, nextStatus, actorName, note = "") {
    const { accountingRecords } = ensureCenterState(null, yearObj);
    const rec = accountingRecords.find(r => r.id === accId);
    if (!rec) return { ok: false, message: "Không tìm thấy hồ sơ kế toán!" };
    const nowStr = new Date().toLocaleString("vi-VN");
    rec.status = nextStatus;
    rec.updatedAt = nowStr;
    if (note) rec.note = note;
    if (nextStatus === "da_doi_chieu") { rec.verifiedBy = actorName || "Kế toán"; rec.verifiedAt = nowStr; }
    if (nextStatus === "da_gui_giai_ngan") { rec.verifiedBy = rec.verifiedBy || actorName || "Kế toán"; rec.disbursedAt = nowStr; }
    rec.history = rec.history || [];
    rec.history.push({
      action: `${getAccountingStatusMeta(nextStatus).icon} ${getAccountingStatusMeta(nextStatus).label}`,
      actor: actorName || "Kế toán",
      note: note || `Cập nhật trạng thái chứng từ lớp ${rec.maLop}`,
      time: nowStr
    });
    return { ok: true, rec };
  }

  // Xây dựng danh sách nhóm theo Mã lớp cho Hồ sơ Trung tâm (gộp cả Mở lớp + Kết thúc của cùng 1 lớp)
  function buildCenterClassGroups(centerRecords) {
    const map = new Map();
    (centerRecords || []).forEach(r => {
      const key = r.maLop || r.lopId;
      if (!map.has(key)) {
        map.set(key, {
          key, lopId: r.lopId, maLop: r.maLop, tenNgheVN: r.tenNgheVN,
          commune: r.commune, diaDiem: r.diaDiem, giaoVienCN: r.giaoVienCN,
          siSo: r.siSo || 0, soDatTN: r.soDatTN || 0,
          tuNgay: r.tuNgay || "", denNgay: r.denNgay || "",
          openingRec: null, closingRec: null, updatedAt: r.updatedAt || ""
        });
      }
      const g = map.get(key);
      if (r.kind === "opening") g.openingRec = r;
      else if (r.kind === "closing") g.closingRec = r;
      if (r.siSo) g.siSo = r.siSo;
      if (r.soDatTN) g.soDatTN = r.soDatTN;
      if (r.updatedAt && r.updatedAt > g.updatedAt) g.updatedAt = r.updatedAt;
    });
    return Array.from(map.values()).sort((a, b) => naturalCmp(a.maLop, b.maLop));
  }

  function buildAccountingSummaryExcelBuffer(yearObj, settings = {}) {
    if (typeof window === "undefined" || !window.XLSX) {
      throw new Error("Cần thư viện SheetJS (XLSX) để xuất báo cáo Excel.");
    }
    const { accountingRecords } = ensureCenterState(null, yearObj);
    const wb = window.XLSX.utils.book_new();
    const rows = [
      [String(settings.coQuanChuQuan || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase()],
      [String(settings.tenDonVi || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").toUpperCase()],
      [`BẢNG TỔNG HỢP HỒ SƠ KẾ TOÁN & QUYẾT TOÁN GIẢI NGÂN CÁC XÃ — NĂM HỌC ${(yearObj && yearObj.label) || "2026 - 2027"}`],
      [],
      ["STT", "Mã lớp", "Ngành nghề", "Xã giải ngân", "GV chủ nhiệm", "Sĩ số", "HS Mở lớp", "HS Kết thúc", "Trần Phần A (đ)", "Chi đào tạo B (đ)", "Tiền ăn QT C (đ)", "Tổng Quyết toán (đ)", "Trạng thái Kế toán", "Ghi chú"]
    ];
    let sA = 0, sB = 0, sC = 0, sT = 0;
    accountingRecords.slice().sort((a, b) => naturalCmp(a.maLop, b.maLop)).forEach((r, idx) => {
      sA += Number(r.tongPhanA || 0);
      sB += Number(r.tongPhanB || 0);
      sC += Number(r.tongPhanCQuyetToan || 0);
      sT += Number(r.tongQuyetToanBC || 0);
      rows.push([
        idx + 1, r.maLop, r.tenNgheVN, r.commune, r.giaoVienCN, r.siSo,
        r.hasOpeningDocs ? "Đã có" : "Chưa có",
        r.hasClosingDocs ? "Đã có" : "Chưa có",
        r.tongPhanA || 0, r.tongPhanB || 0, r.tongPhanCQuyetToan || 0, r.tongQuyetToanBC || 0,
        getAccountingStatusMeta(r.status).label, r.note || ""
      ]);
    });
    rows.push(["", "TỔNG CỘNG TOÀN TRUNG TÂM", "", "", "", "", "", "", sA, sB, sC, sT, "", ""]);
    const ws = window.XLSX.utils.aoa_to_sheet(rows);
    ws["!cols"] = [{ wch: 5 }, { wch: 13 }, { wch: 28 }, { wch: 15 }, { wch: 20 }, { wch: 8 }, { wch: 11 }, { wch: 12 }, { wch: 15 }, { wch: 16 }, { wch: 16 }, { wch: 18 }, { wch: 22 }, { wch: 24 }];
    window.XLSX.utils.book_append_sheet(wb, ws, "HoSo_KeToan_GiaiNgan");
    return window.XLSX.write(wb, { bookType: "xlsx", type: "array" });
  }

  // =========================================================================
  // KHO ĐỀ KIỂM TRA GIÁO VIÊN & HỒ SƠ CHUYÊN MÔN TRUNG TÂM (BAN GIÁM ĐỐC DUYỆT — v3.7.6)
  // Luồng 1 chiều: GV Tạo/Trộn -> Lưu Nháp vào Kho Đề GV (Xem/Sửa/Xóa) -> Gửi duyệt -> Hồ sơ Trung tâm (Hồ sơ Chuyên môn) -> Ban GĐ Xem / Ký duyệt / Phản hồi làm lại
  // =========================================================================
  const PROF_EXAM_STATUS = {
    nhap:            { label: "Bản nháp (Chưa gửi)",                       badge: "badge-warn", icon: "📝" },
    cho_to_truong:   { label: "Chờ Tổ trưởng CM duyệt",                    badge: "badge-warn", icon: "⏳" },
    cho_duyet:       { label: "Chờ Tổ trưởng CM duyệt",                    badge: "badge-warn", icon: "⏳" },
    cho_pgd_cm:      { label: "Tổ trưởng đã duyệt • Chờ Phó GĐ CM",        badge: "badge-blue", icon: "🔄" },
    da_ky_duyet:     { label: "Phó GĐ CM đã duyệt ban hành",               badge: "badge-ok",   icon: "✅" },
    chua_dat_lam_lai:{ label: "Trả sửa — Chưa đạt (kèm nhận xét)",         badge: "badge-err",  icon: "↩️" }
  };

  const EXAM_FORM_META = {
    ktdk1: { key: "ktdk1", short: "KTĐK số 1",  full: "Kiểm tra định kỳ số 1", order: 1 },
    ktdk2: { key: "ktdk2", short: "KTĐK số 2",  full: "Kiểm tra định kỳ số 2", order: 2 },
    ktmd:  { key: "ktmd",  short: "KT Kết thúc",full: "Kiểm tra kết thúc mô-đun", order: 3 }
  };

  const EXAM_MODE_LABELS = {
    tich_hop:  "Tích hợp (TN + TH)",
    thuc_hanh: "Thực hành",
    ly_thuyet: "Lý thuyết TN"
  };

  function getProfExamStatusMeta(st) {
    return PROF_EXAM_STATUS[st] || PROF_EXAM_STATUS.nhap;
  }

  function getExamFormMeta(formKey) {
    return EXAM_FORM_META[formKey] || EXAM_FORM_META.ktmd;
  }

  function ensureProfExamState(state, yearObj) {
    const y = yearObj || (state && state.years && state.years[0]);
    if (!y) return [];
    if (!Array.isArray(y.profExamBank)) y.profExamBank = [];
    return y.profExamBank;
  }

  function saveTeacherExamToVault(yearObj, lop, payload = {}) {
    const list = ensureProfExamState(null, yearObj);
    const nowStr = new Date().toLocaleString("vi-VN");
    const modCode = String(payload.moduleCode || "MĐ 01").trim();
    const formKey = EXAM_FORM_META[payload.examForm] ? payload.examForm : "ktmd";
    const modeKey = EXAM_MODE_LABELS[payload.examMode] ? payload.examMode : "tich_hop";
    const maLop = (lop && lop.maLop) || payload.maLop || "CHUNG";
    const lopId = (lop && lop.id) || payload.lopId || maLop;

    const rec = {
      id: payload.id || ("EXM-" + Date.now() + "-" + Math.floor(Math.random() * 999)),
      lopId,
      maLop,
      tenNgheVN: (lop && lop.tenNgheVN) || payload.tenNgheVN || "Kỹ năng sử dụng CNTT cơ bản",
      commune: lop ? detectCommuneForClass(lop) : (payload.commune || "Xã Hoài Ân"),
      moduleCode: modCode,
      moduleTitle: String(payload.moduleTitle || modCode),
      examForm: formKey,
      examMode: modeKey,
      examCode: String(payload.examCode || "0001"),
      title: String(payload.title || `${getExamFormMeta(formKey).full} — ${modCode}`),
      durationMin: Number(payload.durationMin || 60),
      questionCount: Number(payload.questionCount || 0),
      counts: payload.counts || { A: 0, B: 0, C: 0, D: 0 },
      matrixStats: payload.matrixStats || { nb: 0, th: 0, vd: 0 },
      qaIntegrityOk: payload.qaIntegrityOk !== false,
      html: String(payload.html || ""),
      examObj: payload.examObj ? JSON.parse(JSON.stringify(payload.examObj)) : null,
      status: "nhap",
      createdBy: payload.actorName || (lop && lop.giaoVienCN) || "Giáo viên",
      ownerUsername: payload.ownerUsername || "",
      createdAt: nowStr,
      updatedAt: nowStr,
      submittedAt: "",
      approvedBy: "",
      approvedRole: "",
      approvedAt: "",
      approvalHash: "",
      approvalSigHtml: "",
      directorFeedback: "",
      revisionCount: 1,
      history: [{
        action: "💾 Lưu nháp đề kiểm tra vào Kho Đề GV",
        actor: payload.actorName || "Giáo viên",
        note: `${maLop} • ${modCode} • ${getExamFormMeta(formKey).short} (${EXAM_MODE_LABELS[modeKey]})`,
        time: nowStr
      }]
    };
    list.unshift(rec);
    return rec;
  }

  function isExamLockedForTeacher(rec) {
    if (!rec) return false;
    return rec.status === "cho_to_truong" || rec.status === "cho_duyet" || rec.status === "cho_pgd_cm" || rec.status === "da_ky_duyet";
  }

  function ensureProfActivityLog(yearObj) {
    if (!yearObj) return [];
    if (!Array.isArray(yearObj.profActivityLog)) yearObj.profActivityLog = [];
    return yearObj.profActivityLog;
  }

  function appendProfActivity(yearObj, entry = {}) {
    if (!yearObj) return null;
    const log = ensureProfActivityLog(yearObj);
    const item = {
      id: "PAL-" + Date.now() + "-" + Math.floor(Math.random() * 999),
      time: new Date().toLocaleString("vi-VN"),
      isoTime: new Date().toISOString(),
      kind: entry.kind || "dekt",
      kindLabel: entry.kindLabel || (entry.kind === "giaoan" ? "Giáo án" : (entry.kind === "sosach" ? "Sổ sách GV" : "Đề kiểm tra")),
      maLop: entry.maLop || "",
      tenNgheVN: entry.tenNgheVN || "",
      docTitle: entry.docTitle || "",
      action: entry.action || "",
      actorName: entry.actorName || "",
      actorRole: entry.actorRole || "",
      statusAfter: entry.statusAfter || "",
      feedback: entry.feedback || "",
      hash: entry.hash || ""
    };
    log.unshift(item);
    return item;
  }

  function ensureProfDeadlines(yearObj) {
    if (!yearObj) return { defaultExamTarget: 3, defaultLessonTarget: 5, byClass: {} };
    if (!yearObj.profDeadlines || typeof yearObj.profDeadlines !== "object") {
      yearObj.profDeadlines = { defaultExamTarget: 3, defaultLessonTarget: 5, byClass: {} };
    }
    if (!yearObj.profDeadlines.byClass) yearObj.profDeadlines.byClass = {};
    return yearObj.profDeadlines;
  }

  function setClassProfDeadline(yearObj, maLop, cfg = {}) {
    const dl = ensureProfDeadlines(yearObj);
    const key = String(maLop || "").trim().toUpperCase();
    if (!key) return null;
    dl.byClass[key] = Object.assign({
      lessonDeadline: "",
      examDeadline: "",
      lessonTarget: 5,
      examTarget: 3,
      note: ""
    }, dl.byClass[key] || {}, cfg);
    return dl.byClass[key];
  }

  function computeProfProgressReport(yearObj, stateObj) {
    const dl = ensureProfDeadlines(yearObj);
    const lops = (yearObj && yearObj.lopList) || [];
    const profExams = getCenterVisibleProfExams(yearObj);
    const libDocs = (stateObj && Array.isArray(stateObj.bookLibrary)) ? stateObj.bookLibrary : [];
    const todayIso = new Date().toISOString().slice(0, 10);

    const addDays = (isoStr, days) => {
      if (!isoStr) return "";
      const d = new Date(isoStr + "T00:00:00");
      if (isNaN(d.getTime())) return "";
      d.setDate(d.getDate() + days);
      return d.toISOString().slice(0, 10);
    };

    const evalTrack = (submittedCnt, approvedCnt, targetCnt, deadlineIso) => {
      const pct = targetCnt > 0 ? Math.min(100, Math.round((submittedCnt / targetCnt) * 100)) : 100;
      const done = submittedCnt >= targetCnt && targetCnt > 0;
      let stateKey = "ontrack", badge = "badge-blue", label = "Đang thực hiện", isAlertRed = false;
      if (done) {
        stateKey = "done"; badge = "badge-ok"; label = `🟢 Đã nộp đủ (${submittedCnt}/${targetCnt})`;
      } else if (deadlineIso && todayIso > deadlineIso) {
        stateKey = submittedCnt === 0 ? "missing" : "late";
        badge = "badge-err";
        const diffD = Math.max(1, Math.round((new Date(todayIso + "T00:00:00") - new Date(deadlineIso + "T00:00:00")) / 86400000));
        label = submittedCnt === 0 ? `🔴 CHƯA NỘP (Trễ ${diffD} ngày)` : `🔴 TRỄ HẠN ${diffD}N (${submittedCnt}/${targetCnt})`;
        isAlertRed = true;
      } else if (deadlineIso) {
        const leftD = Math.round((new Date(deadlineIso + "T00:00:00") - new Date(todayIso + "T00:00:00")) / 86400000);
        if (leftD <= 3) {
          stateKey = "soon"; badge = "badge-warn"; label = `🟠 Sắp đến hạn (còn ${leftD} ngày)`;
        } else {
          stateKey = "ontrack"; badge = "badge-blue"; label = `⏳ Còn ${leftD} ngày (${submittedCnt}/${targetCnt})`;
        }
      } else if (submittedCnt === 0) {
        stateKey = "missing"; badge = "badge-err"; label = `🔴 Chưa nộp (0/${targetCnt})`; isAlertRed = true;
      }
      return { submittedCnt, approvedCnt, targetCnt, deadlineIso, pct, done, stateKey, badge, label, isAlertRed };
    };

    return lops.map(lop => {
      const cCfg = dl.byClass[String(lop.maLop || "").toUpperCase()] || {};
      const lessonTarget = Number(cCfg.lessonTarget || dl.defaultLessonTarget || 5);
      const examTarget = Number(cCfg.examTarget || dl.defaultExamTarget || 3);
      const lessonDeadline = cCfg.lessonDeadline || addDays(lop.ngayKhaiGiang || "", 7);
      const examDeadline = cCfg.examDeadline || addDays(lop.ngayKhaiGiang || "", 20);

      const clsExams = profExams.filter(e => e.maLop === lop.maLop || e.lopId === lop.id);
      const examSubCnt = clsExams.filter(e => e.status !== "chua_dat_lam_lai").length;
      const examAppCnt = clsExams.filter(e => e.status === "da_ky_duyet").length;

      const clsLessons = libDocs.filter(d => (d.maLop === lop.maLop) && (String(d.docCategory || "").toLowerCase().includes("giáo án") || String(d.sourceKey || "").startsWith("ga:")));
      const lesSubCnt = clsLessons.filter(d => d.status !== "yeu_cau_sua").length;
      const lesAppCnt = clsLessons.filter(d => d.status === "da_duyet_hoan_tat").length;

      const lessonTrack = evalTrack(lesSubCnt, lesAppCnt, lessonTarget, lessonDeadline);
      const examTrack = evalTrack(examSubCnt, examAppCnt, examTarget, examDeadline);

      return {
        lopId: lop.id,
        maLop: lop.maLop,
        tenNgheVN: lop.tenNgheVN || "",
        giaoVienCN: lop.giaoVienCN || "Chưa phân công",
        ownerUsername: lop.ownerUsername || "",
        ngayKhaiGiang: lop.ngayKhaiGiang || "",
        ngayBeGiang: lop.ngayBeGiang || "",
        lessonTrack,
        examTrack,
        hasAnyRedAlert: lessonTrack.isAlertRed || examTrack.isAlertRed,
        note: cCfg.note || ""
      };
    }).sort((a, b) => (b.hasAnyRedAlert ? 1 : 0) - (a.hasAnyRedAlert ? 1 : 0) || naturalCmp(a.maLop, b.maLop));
  }

  function updateTeacherExamDraft(yearObj, examId, updates = {}, actorName = "Giáo viên") {
    const list = ensureProfExamState(null, yearObj);
    const rec = list.find(x => x.id === examId);
    if (!rec) return { ok: false, message: "Không tìm thấy đề kiểm tra trong kho!" };
    if (isExamLockedForTeacher(rec)) {
      return { ok: false, message: "🔒 Đề đã gửi duyệt — không thể sửa! Chỉ được sửa khi Tổ trưởng hoặc Phó GĐ/Ban GĐ phản hồi trả về." };
    }
    const nowStr = new Date().toLocaleString("vi-VN");
    if (updates.title !== undefined) rec.title = String(updates.title || rec.title).trim();
    if (updates.durationMin !== undefined) rec.durationMin = Number(updates.durationMin) || rec.durationMin;
    if (updates.examForm && EXAM_FORM_META[updates.examForm]) rec.examForm = updates.examForm;
    if (updates.moduleCode) rec.moduleCode = String(updates.moduleCode).trim();
    if (updates.html !== undefined) rec.html = String(updates.html || "");
    rec.updatedAt = nowStr;
    rec.revisionCount = Number(rec.revisionCount || 1) + 1;
    rec.history = rec.history || [];
    rec.history.push({ action: `✏️ Giáo viên chỉnh sửa đề (bản v${rec.revisionCount})`, actor: actorName, note: rec.title, time: nowStr });
    return { ok: true, rec };
  }

  function deleteTeacherExam(yearObj, examId, allowForce = false) {
    const list = ensureProfExamState(null, yearObj);
    const idx = list.findIndex(x => x.id === examId);
    if (idx < 0) return { ok: false, message: "Không tìm thấy đề kiểm tra!" };
    if (isExamLockedForTeacher(list[idx]) && !allowForce) {
      return { ok: false, message: "🔒 Đề kiểm tra đã gửi duyệt — Giáo viên KHÔNG thể xóa! Chỉ có thể sửa/xóa khi Tổ trưởng hoặc Phó GĐ/Ban GĐ gửi trả kèm tin nhắn phản hồi." };
    }
    const removed = list.splice(idx, 1)[0];
    return { ok: true, removed };
  }

  function submitExamToCenter(yearObj, examId, actorName = "Giáo viên") {
    const list = ensureProfExamState(null, yearObj);
    const rec = list.find(x => x.id === examId);
    if (!rec) return { ok: false, message: "Không tìm thấy đề kiểm tra!" };
    if (isExamLockedForTeacher(rec)) return { ok: false, message: "Đề này đã được gửi duyệt!" };
    const nowStr = new Date().toLocaleString("vi-VN");
    const wasReturned = rec.status === "chua_dat_lam_lai";
    rec.status = "cho_to_truong";
    rec.submittedAt = nowStr;
    rec.updatedAt = nowStr;
    rec.history = rec.history || [];
    const actLbl = wasReturned
      ? "📤 GV gửi lại Đề KT sau khi chỉnh sửa → Chờ Tổ trưởng CM duyệt"
      : "📤 GV duyệt gửi Đề KT lên Thư viện & Hồ sơ Chuyên môn → Chờ Tổ trưởng CM duyệt";
    rec.history.push({ action: actLbl, actor: actorName, note: `${rec.maLop} • ${rec.moduleCode} • ${getExamFormMeta(rec.examForm).short}`, time: nowStr });
    appendProfActivity(yearObj, {
      kind: "dekt", maLop: rec.maLop, tenNgheVN: rec.tenNgheVN,
      docTitle: `${rec.moduleCode} • ${getExamFormMeta(rec.examForm).short}: ${rec.title}`,
      action: actLbl, actorName, actorRole: "Giáo viên", statusAfter: "Chờ Tổ trưởng CM duyệt"
    });
    return { ok: true, rec };
  }

  function recallExamToDraft(yearObj, examId, actorName = "Giáo viên") {
    return { ok: false, message: "🔒 Đề đã gửi duyệt không thể tự thu hồi/xóa. Vui lòng chờ Tổ trưởng hoặc Phó GĐ chuyên môn phê duyệt hoặc phản hồi trả về!" };
  }

  function deptHeadApproveExam(yearObj, examId, opts = {}) {
    const list = ensureProfExamState(null, yearObj);
    const rec = list.find(x => x.id === examId);
    if (!rec) return { ok: false, message: "Không tìm thấy đề kiểm tra!" };
    if (rec.status !== "cho_to_truong" && rec.status !== "cho_duyet") {
      return { ok: false, message: "Đề này không ở bước chờ Tổ trưởng chuyên môn duyệt!" };
    }
    const nowStr = new Date().toLocaleString("vi-VN");
    rec.status = "cho_pgd_cm";
    rec.deptHeadApprovedBy = opts.actorName || "Tổ trưởng chuyên môn";
    rec.deptHeadApprovedRole = opts.actorRole || "Tổ trưởng CM";
    rec.deptHeadApprovedAt = nowStr;
    rec.deptHeadHash = opts.hash || ("TTCM-" + Date.now().toString(16).slice(-8).toUpperCase());
    rec.deptHeadSigHtml = opts.sigHtml || "";
    rec.updatedAt = nowStr;
    rec.history = rec.history || [];
    rec.history.push({ action: "✅ Tổ trưởng CM đã duyệt & chuyển Phó Giám đốc chuyên môn ban hành", actor: rec.deptHeadApprovedBy, note: `Mã xác thực cấp Tổ: ${rec.deptHeadHash}`, time: nowStr });
    appendProfActivity(yearObj, {
      kind: "dekt", maLop: rec.maLop, tenNgheVN: rec.tenNgheVN,
      docTitle: `${rec.moduleCode} • ${getExamFormMeta(rec.examForm).short}: ${rec.title}`,
      action: "✅ Tổ trưởng CM duyệt → Chuyển Phó GĐ chuyên môn",
      actorName: rec.deptHeadApprovedBy, actorRole: rec.deptHeadApprovedRole,
      statusAfter: "Chờ Phó GĐ CM ban hành", hash: rec.deptHeadHash
    });
    return { ok: true, rec };
  }

  function directorApproveSignExam(yearObj, examId, opts = {}) {
    const list = ensureProfExamState(null, yearObj);
    const rec = list.find(x => x.id === examId);
    if (!rec) return { ok: false, message: "Không tìm thấy đề kiểm tra!" };
    if (rec.status === "nhap") return { ok: false, message: "Đề đang là bản nháp của giáo viên (chưa gửi duyệt)!" };
    const nowStr = new Date().toLocaleString("vi-VN");
    rec.status = "da_ky_duyet";
    rec.approvedBy = opts.actorName || "Phó Giám đốc chuyên môn";
    rec.approvedRole = opts.actorRole || "Phó Giám đốc";
    rec.approvedAt = nowStr;
    rec.approvalHash = opts.hash || ("PGD-" + Date.now().toString(16).slice(-8).toUpperCase());
    rec.approvalSigHtml = (rec.deptHeadSigHtml || "") + (opts.sigHtml || "");
    rec.directorFeedback = opts.note || "Đạt chuẩn ma trận & nội dung. Phó Giám đốc chuyên môn phê duyệt ban hành.";
    rec.updatedAt = nowStr;
    rec.history = rec.history || [];
    rec.history.push({ action: "🏅 Phó GĐ chuyên môn duyệt & ban hành Đề kiểm tra", actor: rec.approvedBy, note: `Mã xác thực: ${rec.approvalHash} • ${rec.directorFeedback}`, time: nowStr });
    appendProfActivity(yearObj, {
      kind: "dekt", maLop: rec.maLop, tenNgheVN: rec.tenNgheVN,
      docTitle: `${rec.moduleCode} • ${getExamFormMeta(rec.examForm).short}: ${rec.title}`,
      action: "🏅 Phó GĐ chuyên môn duyệt ban hành",
      actorName: rec.approvedBy, actorRole: rec.approvedRole,
      statusAfter: "Đã duyệt ban hành", feedback: rec.directorFeedback, hash: rec.approvalHash
    });
    return { ok: true, rec };
  }

  function directorReturnExam(yearObj, examId, actorName = "Tổ trưởng / Phó GĐ CM", reason = "", actorRole = "Ban Lãnh đạo") {
    const list = ensureProfExamState(null, yearObj);
    const rec = list.find(x => x.id === examId);
    if (!rec) return { ok: false, message: "Không tìm thấy đề kiểm tra!" };
    if (rec.status === "nhap") return { ok: false, message: "Đề chưa được giáo viên gửi lên!" };
    const cleanReason = String(reason || "").trim() || "Chưa đạt yêu cầu chuyên môn — đề nghị giáo viên rà soát, chỉnh sửa và gửi lại.";
    const nowStr = new Date().toLocaleString("vi-VN");
    rec.status = "chua_dat_lam_lai";
    rec.directorFeedback = `[${actorRole} — ${actorName}]: ${cleanReason}`;
    rec.returnedBy = actorName;
    rec.returnedRole = actorRole;
    rec.returnedAt = nowStr;
    rec.deptHeadApprovedBy = "";
    rec.deptHeadApprovedAt = "";
    rec.deptHeadSigHtml = "";
    rec.approvedBy = "";
    rec.approvedAt = "";
    rec.approvalHash = "";
    rec.approvalSigHtml = "";
    rec.updatedAt = nowStr;
    rec.history = rec.history || [];
    rec.history.push({ action: `↩️ ${actorRole} phản hồi trả về (Chưa đạt — mở khóa cho GV sửa/xóa)`, actor: actorName, note: cleanReason, time: nowStr });
    appendProfActivity(yearObj, {
      kind: "dekt", maLop: rec.maLop, tenNgheVN: rec.tenNgheVN,
      docTitle: `${rec.moduleCode} • ${getExamFormMeta(rec.examForm).short}: ${rec.title}`,
      action: `↩️ ${actorRole} trả về yêu cầu sửa lại`,
      actorName, actorRole, statusAfter: "Trả sửa (mở khóa GV)", feedback: cleanReason
    });
    return { ok: true, rec };
  }

  function getCenterVisibleProfExams(yearObj) {
    const list = ensureProfExamState(null, yearObj);
    return list.filter(e => e && (e.status === "cho_to_truong" || e.status === "cho_duyet" || e.status === "cho_pgd_cm" || e.status === "da_ky_duyet" || e.status === "chua_dat_lam_lai"));
  }

  // Nhóm đề theo: Mã lớp -> Từng Mô-đun (MĐ 01..MĐ 05) -> 3 loại bài (KTĐK 1, KTĐK 2, KT Kết thúc)
  function groupExamsByClassAndModule(exams) {
    const classMap = new Map();
    (exams || []).forEach(e => {
      const ck = e.maLop || e.lopId || "CHUNG";
      if (!classMap.has(ck)) {
        classMap.set(ck, {
          maLop: ck,
          lopId: e.lopId || ck,
          tenNgheVN: e.tenNgheVN || "",
          commune: e.commune || "",
          giaoVien: e.createdBy || "",
          total: 0, pending: 0, approved: 0, returned: 0, draft: 0,
          modulesMap: new Map()
        });
      }
      const cg = classMap.get(ck);
      cg.total++;
      if (e.status === "cho_duyet" || e.status === "cho_to_truong" || e.status === "cho_pgd_cm") cg.pending++;
      else if (e.status === "da_ky_duyet") cg.approved++;
      else if (e.status === "chua_dat_lam_lai") cg.returned++;
      else cg.draft++;

      const mk = e.moduleCode || "MĐ 01";
      if (!cg.modulesMap.has(mk)) {
        cg.modulesMap.set(mk, {
          moduleCode: mk,
          moduleTitle: e.moduleTitle || mk,
          ktdk1: [],
          ktdk2: [],
          ktmd: [],
          all: []
        });
      }
      const mg = cg.modulesMap.get(mk);
      const fk = EXAM_FORM_META[e.examForm] ? e.examForm : "ktmd";
      mg[fk].push(e);
      mg.all.push(e);
    });

    return Array.from(classMap.values())
      .sort((a, b) => naturalCmp(a.maLop, b.maLop))
      .map(cg => {
        const modules = Array.from(cg.modulesMap.values())
          .sort((a, b) => naturalCmp(a.moduleCode, b.moduleCode));
        return Object.assign({}, cg, { modules, modulesMap: undefined });
      });
  }



  // Kiểm tra tiến độ ĐỦ / THIẾU nguồn dữ liệu cho từng file Hồ sơ Mở lớp (7 mẫu) & Hồ sơ Kết thúc (5 mẫu) để Ban Giám đốc theo dõi & khởi tạo 1 chạm (v3.9.4)
  function computeClassDossierReadiness(yearObj, lop, stateObj) {
    if (!lop) return null;
    const students = ((yearObj && yearObj.hocVienList) || []).filter(h => h.lopId === lop.id);
    const hvCount = students.length;
    const hasMeta = Boolean(lop.maLop && lop.tenNgheVN && lop.ngayKhaiGiang && lop.ngayBeGiang);
    const hasChecklist6 = hvCount > 0 && students.every(s => ["donDK","syll","camKet","donTroCap","cccdPhoto","minhChungDT"].every(k => s.checklist && s.checklist[k]));
    const hasTeacher = Boolean(lop.giaoVienCN);
    const hasPpct = Boolean((yearObj && yearObj.ppctList || []).some(p => p.maLop === lop.maLop)) || Boolean(lop.ppctActiveId);
    const hasGrades = hvCount > 0 && students.some(s => Array.isArray(s.diemModules) && s.diemModules.some(m => m && (m.tk !== undefined || m.ktkt !== undefined)));
    const gradedCnt = students.filter(s => Array.isArray(s.diemModules) && s.diemModules.some(m => m && (m.tk !== undefined || m.ktkt !== undefined))).length;
    const hasAttend = hvCount > 0 && students.some(s => Number(s.soNgayThucHoc || 0) > 0);
    const attendCnt = students.filter(s => Number(s.soNgayThucHoc || 0) > 0).length;
    const datCnt = students.filter(s => window.GDNN_WORKFLOW && window.GDNN_WORKFLOW.calcStudentCourseResult(s).dat).length;
    const hasCertNos = hvCount > 0 && students.some(s => Boolean(s.soHieuCC));

    const openingFiles = [
      { key: "pl17_ctdt",    title: "0. Chương trình nghề (PL 17)",       ready: Boolean(lop.tenNgheVN),             missing: !lop.tenNgheVN ? "Thiếu Tên nghề đào tạo" : "" },
      { key: "qd_hdts",      title: "1. QĐ Thành lập HĐ Tuyển sinh",      ready: hasMeta,                             missing: !hasMeta ? "Thiếu thông tin ngày KG/BG" : "" },
      { key: "bb_xettuyen",  title: "1b. Biên bản xét tuyển HV",          ready: hvCount > 0,                         missing: hvCount === 0 ? "Chưa có danh sách HV" : (!hasChecklist6 ? "Một số HV chưa đủ 6/6 HS" : "") },
      { key: "qd_molop",     title: "2. QĐ Mở lớp, BQL & GV (3 trang)",   ready: hasMeta && hvCount > 0 && hasTeacher, missing: hvCount === 0 ? "Thiếu DS học viên" : (!hasTeacher ? "Chưa phân công GV" : "") },
      { key: "kh_daotao",    title: "3. Kế hoạch đào tạo (4 phần)",       ready: hasMeta && hasTeacher,               missing: !hasMeta ? "Thiếu thời gian học" : (!hasPpct ? "Khuyến nghị tạo thêm PPCT" : "") },
      { key: "tkb_lop",      title: "4. Thời khóa biểu lớp (Mẫu 1 & 2)",  ready: hasMeta,                             missing: !hasMeta ? "Thiếu ngày KG/BG" : "" },
      { key: "du_toan_3p",   title: "5. Dự toán 3 phần QĐ 3966",          ready: hvCount > 0,                         missing: hvCount === 0 ? "Chưa có sĩ số học viên" : "" }
    ];

    const closingFiles = [
      { key: "qd_hdtn",      title: "1. QĐ 171 — Hội đồng xét TN",        ready: hasMeta && hvCount > 0,              missing: hvCount === 0 ? "Chưa có DS học viên" : "" },
      { key: "bb_xettn",     title: "2. Biên bản xét công nhận TN",       ready: hasGrades && gradedCnt === hvCount,  missing: !hasGrades ? "Chưa nhập Điểm 5 MĐ" : (gradedCnt < hvCount ? `Mới nhập điểm ${gradedCnt}/${hvCount} HV` : "") },
      { key: "qd_cntn",      title: "3. QĐ 172 & DS công nhận TN",        ready: hasGrades && datCnt > 0,             missing: !hasGrades ? "Chưa có điểm xét TN" : (datCnt === 0 ? "Chưa có HV đạt TN" : "") },
      { key: "bc_ketthuc",   title: "4. Báo cáo 239 & DS Việc làm",       ready: hasGrades && hasAttend,              missing: !hasGrades ? "Thiếu kết quả điểm" : (!hasAttend ? "Chưa chấm công 60 ngày" : "") },
      { key: "tien_an",      title: "5. DS Ký nhận Tiền ăn (NQ 39)",      ready: hasAttend && attendCnt === hvCount,  missing: !hasAttend ? "Chưa chấm công 60 ngày" : (attendCnt < hvCount ? `Mới chấm ${attendCnt}/${hvCount} HV` : "") }
    ];

    const openReady = openingFiles.filter(f => f.ready).length;
    const closeReady = closingFiles.filter(f => f.ready).length;
    const recs = (yearObj && yearObj.centerRecords) || [];
    const openingRec = recs.find(r => (r.lopId === lop.id || r.maLop === lop.maLop) && r.kind === "opening") || null;
    const closingRec = recs.find(r => (r.lopId === lop.id || r.maLop === lop.maLop) && r.kind === "closing") || null;

    return {
      lopId: lop.id, maLop: lop.maLop, tenNgheVN: lop.tenNgheVN || "",
      giaoVienCN: lop.giaoVienCN || "Chưa phân công",
      hvCount, gradedCnt, attendCnt, datCnt, hasCertNos,
      openingFiles, openReady, openTotal: openingFiles.length, openPct: Math.round((openReady / openingFiles.length) * 100), openingRec,
      closingFiles, closeReady, closeTotal: closingFiles.length, closePct: Math.round((closeReady / closingFiles.length) * 100), closingRec
    };
  }

  return {
    CENTER_STATUS,
    computeClassDossierReadiness,
    ACCOUNTING_STATUS,
    OPENING_DOC_DEFS,
    CLOSING_DOC_DEFS,
    ACCOUNTING_DOC_DEFS,
    naturalCmp,
    ensureCenterState,
    getCenterStatusMeta,
    getAccountingStatusMeta,
    detectCommuneForClass,
    pushClassDossierToCenter,
    syncClassToAccounting,
    approveCenterRecord,
    requestCenterSupplement,
    updateAccountingStatus,
    buildCenterClassGroups,
    buildAccountingSummaryExcelBuffer,
    PROF_EXAM_STATUS,
    EXAM_FORM_META,
    EXAM_MODE_LABELS,
    getProfExamStatusMeta,
    getExamFormMeta,
    ensureProfExamState,
    saveTeacherExamToVault,
    updateTeacherExamDraft,
    deleteTeacherExam,
    submitExamToCenter,
    recallExamToDraft,
    isExamLockedForTeacher,
    ensureProfActivityLog,
    appendProfActivity,
    ensureProfDeadlines,
    setClassProfDeadline,
    computeProfProgressReport,
    deptHeadApproveExam,
    directorApproveSignExam,
    directorReturnExam,
    getCenterVisibleProfExams,
    groupExamsByClassAndModule
  };
})();
