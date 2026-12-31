// Mô-đun Tuyển sinh Đầu vào GV, Chỉ tiêu 4 Xã (Trung tâm ↔ UBND Xã: Tải file lên / File mẫu / Nhập thủ công) & Ban Tuyển sinh (v3.6.8)
window.GDNN_ADMISSION = (function () {
  // Đầy đủ 9 xã mới trực thuộc địa bàn Trung tâm GDNN-GDTX Hoài Ân (tỉnh Gia Lai):
  // - 5 xã thuộc huyện Hoài Ân cũ (Cơ sở 1): Hoài Ân, Ân Tường, Kim Sơn, Vạn Đức, Ân Hảo
  // - 4 xã thuộc huyện An Lão cũ (Cơ sở 2): An Lão, An Hòa, An Vinh, An Toàn
  const COMMUNE_AREAS = [
    {
      areaKey: "hoai_an",
      areaLabel: "Khu vực Hoài Ân cũ (Cơ sở 1 — 5 xã)",
      shortLabel: "Hoài Ân (CS1)",
      communes: ["Xã Hoài Ân", "Xã Ân Tường", "Xã Kim Sơn", "Xã Vạn Đức", "Xã Ân Hảo"]
    },
    {
      areaKey: "an_lao",
      areaLabel: "Khu vực An Lão cũ (Cơ sở 2 — 4 xã)",
      shortLabel: "An Lão (CS2)",
      communes: ["Xã An Lão", "Xã An Hòa", "Xã An Vinh", "Xã An Toàn"]
    }
  ];

  const COMMUNES = [
    "Xã Hoài Ân",
    "Xã Ân Tường",
    "Xã Kim Sơn",
    "Xã Vạn Đức",
    "Xã Ân Hảo",
    "Xã An Lão",
    "Xã An Hòa",
    "Xã An Vinh",
    "Xã An Toàn"
  ];

  function getCommuneAreaInfo(communeName) {
    const k = toAscii(communeName);
    for (const a of COMMUNE_AREAS) {
      if (a.communes.some(c => toAscii(c) === k)) return a;
    }
    if (/(an lao|an hoa|an vinh|an toan)/.test(k)) return COMMUNE_AREAS[1];
    return COMMUNE_AREAS[0];
  }

  const SECTOR_META = {
    nong_nghiep:     { key: "nong_nghiep",     label: "Nông nghiệp",     short: "NN",  icon: "🌾", color: "#15803d", bg: "#dcfce7" },
    phi_nong_nghiep: { key: "phi_nong_nghiep", label: "Phi nông nghiệp", short: "PNN", icon: "🏭", color: "#1d4ed8", bg: "#dbeafe" }
  };

  const STATUS_META = {
    nhap_lieu:       { label: "GV đang nhập liệu",             badge: "badge-blue", icon: "📝", step: 1 },
    gv_da_duyet:     { label: "GV đã rà soát & duyệt",         badge: "badge-ok",   icon: "✅", step: 2 },
    cho_ban_ts:      { label: "Đã gửi • Chờ Ban Tuyển sinh",   badge: "badge-warn", icon: "⏳", step: 3 },
    ban_ts_da_duyet: { label: "Ban TS đã duyệt & ký ban hành", badge: "badge-ok",   icon: "🏛️", step: 4 },
    gv_thu_hoi:      { label: "GV đã thu hồi để sửa lại",      badge: "badge-warn", icon: "↩️", step: 1 },
    ban_ts_tra_sua:  { label: "Ban TS trả lại • Yêu cầu sửa",  badge: "badge-err",  icon: "🔁", step: 1 }
  };

  function cleanStr(s) {
    return String(s === null || s === undefined ? "" : s).replace(/\u00A0/g, " ").replace(/\s+/g, " ").trim().normalize("NFC");
  }

  function toAscii(s) {
    return cleanStr(s)
      .replace(/Đ/g, "D").replace(/đ/g, "d")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function normKey(s) {
    return toAscii(s).replace(/[^a-z0-9]/g, "");
  }

  function naturalCmp(a, b) {
    return String(a || "").localeCompare(String(b || ""), "vi", { numeric: true, sensitivity: "base" });
  }

  function classifyVocationSector(vocNameOrId) {
    const k = toAscii(vocNameOrId);
    if (/(phi\s*nong|pnn|cntt|tin hoc|may tinh|dien|han|may cong nghiep|che bien|banh|pha che|nha hang|luu tru|ai|tri tue)/.test(k)) {
      return "phi_nong_nghiep";
    }
    if (/(nong nghiep|\bnn\b|lon|trau|bo|ga|chan nuoi|nam|rau|cay|dau|tam|trong trot|thuy san|thu y)/.test(k)) {
      return "nong_nghiep";
    }
    return "phi_nong_nghiep";
  }

  function detectCommuneFromText(text, customCommunes = null) {
    const k = toAscii(text);
    const list = Array.isArray(customCommunes) && customCommunes.length ? customCommunes : COMMUNES;
    // 1. Ưu tiên khớp chính xác tên xã mới đầy đủ (hoặc tên thôn/xã cũ đặc thù của từng xã)
    if (k.includes("an tuong") || k.includes("dak mang") || k.includes("ha dong") || k.includes("lien hoi") || k.includes("an huu")) return "Xã Ân Tường";
    if (k.includes("kim son") || k.includes("bok toi") || k.includes("an nghia")) return "Xã Kim Sơn";
    if (k.includes("van duc") || k.includes("an my") || k.includes("an tin") || k.includes("an thanh")) return "Xã Vạn Đức";
    if (k.includes("an hao") || k.includes("an son")) return "Xã Ân Hảo";
    if (k.includes("an toan") || k.includes("hon chieng") || k.includes("nuoc luong")) return "Xã An Toàn";
    if (k.includes("an hoa") || k.includes("xuan phong") || k.includes("long hoa") || k.includes("hung nhuong")) return "Xã An Hòa";
    if (k.includes("an vinh") || k.includes("an dung") || k.includes("an trung")) return "Xã An Vinh";
    if (k.includes("an lao") || k.includes("hung nhon") || k.includes("an tan") || k.includes("an hung")) return "Xã An Lão";
    if (k.includes("hoai an") || k.includes("tang bat ho") || k.includes("an duc") || k.includes("an phong")) return "Xã Hoài Ân";

    // 2. Khớp theo tên xã tùy chỉnh người dùng thêm vào
    for (const c of list) {
      const ck = toAscii(c).replace(/^xa\s+/, "").trim();
      if (ck && k.includes(ck)) return c;
    }

    // 3. Dự phòng theo ký hiệu mã lớp (HA=Hoài Ân, KS=Kim Sơn, VD=Vạn Đức, AL=An Lão, AH=An Hòa, AV=An Vinh, AT=An Toàn/Ân Tường)
    if (/[a-z]{2}ks\./.test(k)) return "Xã Kim Sơn";
    if (/[a-z]{2}vd\./.test(k)) return "Xã Vạn Đức";
    if (/[a-z]{2}ha\./.test(k)) return "Xã Hoài Ân";
    if (/[a-z]{2}ah\./.test(k)) return "Xã An Hòa";
    if (/[a-z]{2}av\./.test(k)) return "Xã An Vinh";
    if (/[a-z]{2}al\./.test(k)) return "Xã An Lão";
    if (/[a-z]{2}at\./.test(k)) return "Xã An Toàn";

    return list[0] || "Xã Hoài Ân";
  }

  function getStatusMeta(st) {
    return STATUS_META[st] || STATUS_META.nhap_lieu;
  }

  function defaultVocationPlan() {
    return [
      // Khu vực Hoài Ân cũ (Cơ sở 1 — 5 xã mới)
      { id: "VP-HA-1", commune: "Xã Hoài Ân",  sector: "phi_nong_nghiep", tenNgheVN: "Kỹ năng sử dụng CNTT cơ bản", targetClasses: 1, targetStudents: 30, expectedQuarter: "Quý II - III/2026", assignedTeacher: "", programSource: "Ngân sách tỉnh & CT MTQG", note: "Cơ sở 1 (TT Tăng Bạt Hổ, Ân Đức, Ân Phong cũ)" },
      { id: "VP-HA-2", commune: "Xã Hoài Ân",  sector: "phi_nong_nghiep", tenNgheVN: "MAY CÔNG NGHIỆP", targetClasses: 1, targetStudents: 30, expectedQuarter: "Quý III/2026", assignedTeacher: "", programSource: "CT MTQG Giảm nghèo", note: "Phối hợp UBND Xã Hoài Ân" },
      { id: "VP-ATu-1",commune: "Xã Ân Tường", sector: "phi_nong_nghiep", tenNgheVN: "MAY CÔNG NGHIỆP", targetClasses: 1, targetStudents: 25, expectedQuarter: "Quý III/2026", assignedTeacher: "", programSource: "CT MTQG Giảm nghèo", note: "Thôn Hà Đông, Liên Hội, Đak Mang" },
      { id: "VP-ATu-2",commune: "Xã Ân Tường", sector: "nong_nghiep",     tenNgheVN: "Trồng và nhân giống nấm", targetClasses: 1, targetStudents: 25, expectedQuarter: "Quý III/2026", assignedTeacher: "", programSource: "CT MTQG DTTS & Giảm nghèo", note: "Khu vực Đak Mang, Ân Hữu cũ" },
      { id: "VP-KS-1", commune: "Xã Kim Sơn",  sector: "nong_nghiep",     tenNgheVN: "Nuôi lợn rừng, lợn nuôi thả", targetClasses: 1, targetStudents: 30, expectedQuarter: "Quý III/2026", assignedTeacher: "", programSource: "CT MTQG DTTS", note: "Khu vực Ân Nghĩa, Bok Tới cũ" },
      { id: "VP-VD-1", commune: "Xã Vạn Đức",  sector: "phi_nong_nghiep", tenNgheVN: "Điện dân dụng", targetClasses: 1, targetStudents: 30, expectedQuarter: "Quý III/2026", assignedTeacher: "", programSource: "CT MTQG Giảm nghèo", note: "Khu vực Ân Mỹ, Ân Tín, Ân Thạnh cũ" },
      { id: "VP-AHa-1",commune: "Xã Ân Hảo",   sector: "nong_nghiep",     tenNgheVN: "Nuôi và phòng trị bệnh cho Trâu, bò", targetClasses: 1, targetStudents: 30, expectedQuarter: "Quý III - IV/2026", assignedTeacher: "", programSource: "CT MTQG Giảm nghèo", note: "Khu vực Ân Hảo Đông, Tây, Ân Sơn cũ" },
      // Khu vực An Lão cũ (Cơ sở 2 — 4 xã mới)
      { id: "VP-AL-1", commune: "Xã An Lão",   sector: "phi_nong_nghiep", tenNgheVN: "Kỹ năng sử dụng CNTT cơ bản", targetClasses: 1, targetStudents: 32, expectedQuarter: "Quý III - IV/2026", assignedTeacher: "Huỳnh Khánh Nhi", programSource: "CT MTQG Giảm nghèo", note: "Thôn Hưng Nhơn, An Thành" },
      { id: "VP-AL-2", commune: "Xã An Lão",   sector: "phi_nong_nghiep", tenNgheVN: "Ứng dụng trí tuệ nhân tạo trong công việc", targetClasses: 1, targetStudents: 30, expectedQuarter: "Quý IV/2026", assignedTeacher: "Huỳnh Khánh Nhi", programSource: "Ngân sách tỉnh", note: "Chuyển đổi số cơ sở 2" },
      { id: "VP-AH-1", commune: "Xã An Hòa",   sector: "phi_nong_nghiep", tenNgheVN: "Điện dân dụng", targetClasses: 1, targetStudents: 30, expectedQuarter: "Quý III/2026", assignedTeacher: "", programSource: "CT MTQG Giảm nghèo", note: "Phối hợp UBND Xã An Hòa" },
      { id: "VP-AV-1", commune: "Xã An Vinh",  sector: "nong_nghiep",     tenNgheVN: "Nuôi lợn rừng, lợn nuôi thả", targetClasses: 1, targetStudents: 30, expectedQuarter: "Quý III/2026", assignedTeacher: "", programSource: "CT MTQG DTTS", note: "Phối hợp UBND Xã An Vinh" },
      { id: "VP-AT-1", commune: "Xã An Toàn",  sector: "phi_nong_nghiep", tenNgheVN: "Kỹ năng sử dụng CNTT cơ bản", targetClasses: 1, targetStudents: 25, expectedQuarter: "Quý III - IV/2026", assignedTeacher: "Huỳnh Khánh Nhi", programSource: "CT MTQG DTTS & Giảm nghèo", note: "Thôn Hòn Chiêng, Nước Lương" }
    ];
  }

  function defaultQuotas() {
    return {
      planNo: "KH-TS/2026",
      planDate: "2026-01-15",
      planTitle: "Kế hoạch giao chỉ tiêu đào tạo nghề trình độ sơ cấp giữa Trung tâm GDNN-GDTX Hoài Ân và UBND 9 Xã (Hoài Ân & An Lão)",
      yearNote: "Mô hình phối hợp Trung tâm ↔ UBND 9 xã (5 xã Hoài Ân cũ + 4 xã An Lão cũ)",
      sourceFileName: "",
      byCommune: [
        // 5 xã khu vực Hoài Ân cũ (Cơ sở 1)
        { commune: "Xã Hoài Ân",  area: "hoai_an", nnClasses: 1, nnStudents: 30, pnnClasses: 2, pnnStudents: 60, programSource: "Ngân sách tỉnh & CT MTQG", communeContact: "UBND Xã Hoài Ân (VH-XH)",  note: "TT Tăng Bạt Hổ, Ân Đức, Ân Phong, Ân Tường Đông cũ" },
        { commune: "Xã Ân Tường", area: "hoai_an", nnClasses: 1, nnStudents: 25, pnnClasses: 1, pnnStudents: 25, programSource: "CT MTQG DTTS & Giảm nghèo", communeContact: "UBND Xã Ân Tường (VH-XH)", note: "Ân Tường Tây, Ân Hữu, Đak Mang cũ" },
        { commune: "Xã Kim Sơn",  area: "hoai_an", nnClasses: 1, nnStudents: 30, pnnClasses: 1, pnnStudents: 25, programSource: "CT MTQG DTTS",              communeContact: "UBND Xã Kim Sơn (VH-XH)",  note: "Ân Nghĩa, Bok Tới cũ" },
        { commune: "Xã Vạn Đức",  area: "hoai_an", nnClasses: 1, nnStudents: 30, pnnClasses: 1, pnnStudents: 30, programSource: "CT MTQG Giảm nghèo",        communeContact: "UBND Xã Vạn Đức (VH-XH)",  note: "Ân Mỹ, Ân Tín, Ân Thạnh cũ" },
        { commune: "Xã Ân Hảo",   area: "hoai_an", nnClasses: 1, nnStudents: 30, pnnClasses: 1, pnnStudents: 25, programSource: "CT MTQG Giảm nghèo",        communeContact: "UBND Xã Ân Hảo (VH-XH)",   note: "Ân Hảo Đông, Ân Hảo Tây, Ân Sơn cũ" },
        // 4 xã khu vực An Lão cũ (Cơ sở 2)
        { commune: "Xã An Lão",   area: "an_lao",  nnClasses: 1, nnStudents: 30, pnnClasses: 2, pnnStudents: 62, programSource: "CT MTQG Giảm nghèo & Tỉnh", communeContact: "UBND Xã An Lão (VH-XH)",   note: "CNTT cơ bản, Ứng dụng AI, Trồng nấm" },
        { commune: "Xã An Hòa",   area: "an_lao",  nnClasses: 1, nnStudents: 30, pnnClasses: 2, pnnStudents: 60, programSource: "CT MTQG Giảm nghèo & Tỉnh", communeContact: "UBND Xã An Hòa (VH-XH)",   note: "May CN, Điện dân dụng, Rau an toàn" },
        { commune: "Xã An Vinh",  area: "an_lao",  nnClasses: 1, nnStudents: 30, pnnClasses: 1, pnnStudents: 25, programSource: "CT MTQG DTTS",              communeContact: "UBND Xã An Vinh (VH-XH)",  note: "Chăn nuôi Trâu bò, Lợn thả, Chế biến món ăn" },
        { commune: "Xã An Toàn",  area: "an_lao",  nnClasses: 1, nnStudents: 30, pnnClasses: 1, pnnStudents: 25, programSource: "CT MTQG DTTS & Giảm nghèo", communeContact: "UBND Xã An Toàn (VH-XH)",  note: "Ưu tiên DTTS, CNTT, chăn nuôi (Hòn Chiêng, Nước Lương)" }
      ],
      byVocationPlan: defaultVocationPlan()
    };
  }

  function ensureAdmissionState(state, yearObj) {
    const y = yearObj || (state && state.years && state.years[0]);
    if (!y) return { quotas: defaultQuotas(), submissions: [] };
    if (!y.admissionQuotas || !Array.isArray(y.admissionQuotas.byCommune) || y.admissionQuotas.byCommune.length === 0) {
      y.admissionQuotas = defaultQuotas();
    } else {
      const def = defaultQuotas();
      if (!y.admissionQuotas.planNo) y.admissionQuotas.planNo = def.planNo;
      if (!y.admissionQuotas.planDate) y.admissionQuotas.planDate = def.planDate;
      if (!y.admissionQuotas.planTitle) y.admissionQuotas.planTitle = def.planTitle;
      if (y.admissionQuotas.sourceFileName === undefined) y.admissionQuotas.sourceFileName = "";
      COMMUNES.forEach(cName => {
        const found = y.admissionQuotas.byCommune.find(x => x.commune === cName);
        if (!found) {
          const defRow = def.byCommune.find(d => d.commune === cName) || { commune: cName, nnClasses: 1, nnStudents: 30, pnnClasses: 1, pnnStudents: 30, programSource: "", communeContact: `UBND ${cName}`, note: "" };
          y.admissionQuotas.byCommune.push(JSON.parse(JSON.stringify(defRow)));
        } else {
          if (found.programSource === undefined) found.programSource = "CT MTQG Giảm nghèo / DTTS";
          if (found.communeContact === undefined) found.communeContact = `UBND ${cName} (VH-XH)`;
        }
      });
      if (!Array.isArray(y.admissionQuotas.byVocationPlan)) {
        y.admissionQuotas.byVocationPlan = defaultVocationPlan();
      }
    }
    if (!Array.isArray(y.admissionSubmissions)) {
      y.admissionSubmissions = [];
    }
    // Đồng nhất trạng thái GV đã duyệt với trạng thái đã gửi / Ban TS đã duyệt (khắc phục lệch trạng thái 2 máy)
    y.admissionSubmissions.forEach(s => {
      if (!s || typeof s !== "object") return;
      if (s.status === "cho_ban_ts" || s.status === "ban_ts_da_duyet" || s.boardApproved) {
        if (!s.teacherApproved) {
          s.teacherApproved = true;
          s.teacherApprovedAt = s.teacherApprovedAt || s.submittedToBoardAt || s.boardApprovedAt || s.updatedAt || "";
          s.teacherApprovedBy = s.teacherApprovedBy || s.nguoiTuyenSinh || "Giáo viên";
        }
      }
    });
    return { quotas: y.admissionQuotas, submissions: y.admissionSubmissions };
  }

  function getCommuneList(yearObj) {
    const { quotas } = ensureAdmissionState(null, yearObj);
    const list = (quotas.byCommune || []).map(x => cleanStr(x.commune)).filter(Boolean);
    return list.length ? list : COMMUNES.slice();
  }

  function addCommuneRow(yearObj, rawName) {
    const name = cleanStr(rawName);
    if (!name) return { ok: false, message: "Vui lòng nhập tên Xã / Địa bàn!" };
    const { quotas } = ensureAdmissionState(null, yearObj);
    if (quotas.byCommune.some(x => toAscii(x.commune) === toAscii(name))) {
      return { ok: false, message: `Địa bàn "${name}" đã tồn tại trong bảng chỉ tiêu!` };
    }
    const row = { commune: name, nnClasses: 1, nnStudents: 30, pnnClasses: 1, pnnStudents: 30, programSource: "CT MTQG / Ngân sách", communeContact: `UBND ${name}`, note: "" };
    quotas.byCommune.push(row);
    return { ok: true, row };
  }

  function removeCommuneRow(yearObj, idx) {
    const { quotas } = ensureAdmissionState(null, yearObj);
    if (!quotas.byCommune[idx]) return { ok: false, message: "Không tìm thấy dòng địa bàn!" };
    if (quotas.byCommune.length <= 1) return { ok: false, message: "Phải giữ tối thiểu 1 địa bàn trong bảng chỉ tiêu!" };
    const removed = quotas.byCommune.splice(idx, 1)[0];
    return { ok: true, removed };
  }

  function addVocationPlanRow(yearObj, payload = {}) {
    const { quotas } = ensureAdmissionState(null, yearObj);
    const communes = getCommuneList(yearObj);
    const tenNgheVN = cleanStr(payload.tenNgheVN || "Kỹ năng sử dụng CNTT cơ bản");
    const sector = (payload.sector === "nong_nghiep" || payload.sector === "phi_nong_nghiep")
      ? payload.sector
      : classifyVocationSector(tenNgheVN);
    const rec = {
      id: "VP-" + Date.now() + "-" + Math.floor(Math.random() * 999),
      commune: cleanStr(payload.commune) || communes[0] || "Xã An Lão",
      sector,
      tenNgheVN,
      targetClasses: Math.max(0, parseInt(payload.targetClasses !== undefined ? payload.targetClasses : "1", 10) || 0),
      targetStudents: Math.max(0, parseInt(payload.targetStudents !== undefined ? payload.targetStudents : "30", 10) || 0),
      expectedQuarter: cleanStr(payload.expectedQuarter || "Quý III/2026"),
      assignedTeacher: cleanStr(payload.assignedTeacher || ""),
      programSource: cleanStr(payload.programSource || "CT MTQG Giảm nghèo"),
      note: cleanStr(payload.note || "")
    };
    quotas.byVocationPlan.push(rec);
    return rec;
  }

  function updateVocationPlanRow(yearObj, rowId, field, val) {
    const { quotas } = ensureAdmissionState(null, yearObj);
    const row = (quotas.byVocationPlan || []).find(x => x.id === rowId);
    if (!row) return false;
    if (field === "targetClasses" || field === "targetStudents") {
      row[field] = Math.max(0, parseInt(val || "0", 10) || 0);
    } else if (field === "tenNgheVN") {
      row.tenNgheVN = cleanStr(val);
      row.sector = classifyVocationSector(row.tenNgheVN);
    } else {
      row[field] = cleanStr(val);
    }
    return true;
  }

  function deleteVocationPlanRow(yearObj, rowId) {
    const { quotas } = ensureAdmissionState(null, yearObj);
    const prev = (quotas.byVocationPlan || []).length;
    quotas.byVocationPlan = (quotas.byVocationPlan || []).filter(x => x.id !== rowId);
    return quotas.byVocationPlan.length < prev;
  }

  // Cộng dồn tự động từ Bảng Kế hoạch Chi tiết theo Xã × Nghề lên Bảng Tổng hợp 4 Xã (NN / Phi NN)
  function syncCommuneTotalsFromVocationPlan(yearObj) {
    const { quotas } = ensureAdmissionState(null, yearObj);
    const plan = quotas.byVocationPlan || [];
    if (!plan.length) return { ok: false, message: "Bảng kế hoạch chi tiết theo nghề đang trống!" };

    const map = new Map();
    quotas.byCommune.forEach(c => {
      c.nnClasses = 0; c.nnStudents = 0; c.pnnClasses = 0; c.pnnStudents = 0;
      map.set(toAscii(c.commune), c);
    });
    plan.forEach(vp => {
      const k = toAscii(vp.commune);
      let cRow = map.get(k);
      if (!cRow) {
        cRow = { commune: vp.commune, nnClasses: 0, nnStudents: 0, pnnClasses: 0, pnnStudents: 0, programSource: vp.programSource || "", communeContact: `UBND ${vp.commune}`, note: "" };
        quotas.byCommune.push(cRow);
        map.set(k, cRow);
      }
      if (vp.sector === "nong_nghiep") {
        cRow.nnClasses += Number(vp.targetClasses || 0);
        cRow.nnStudents += Number(vp.targetStudents || 0);
      } else {
        cRow.pnnClasses += Number(vp.targetClasses || 0);
        cRow.pnnStudents += Number(vp.targetStudents || 0);
      }
    });
    return { ok: true, count: plan.length };
  }

  // =========================================================================
  // BỘ ĐỌC & PHÂN TÍCH FILE CHỈ TIÊU TẢI LÊN (EXCEL / WORD / PDF — MẪU CHUẨN HOẶC FILE THÔ)
  // =========================================================================
  function parseQuotaMatrix(matrix, sheetName = "") {
    const byCommune = [];
    const byVocationPlan = [];
    let planNo = "", planDate = "";

    const topText = (matrix || []).slice(0, 6).map(r => (r || []).join(" ")).join("\n");
    const mNo = topText.match(/(?:s[oố]|k[eế]\s*ho[aạ]ch|q[đd])\s*[:.\-]?\s*([0-9A-ZĐ\/\-]{3,28})/i);
    if (mNo) planNo = cleanStr(mNo[1]);
    const mDate = topText.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (mDate) planDate = `${mDate[3]}-${String(mDate[2]).padStart(2, "0")}-${String(mDate[1]).padStart(2, "0")}`;

    // Tìm dòng tiêu đề bảng
    let hdrIdx = -1;
    for (let r = 0; r < Math.min(20, matrix.length); r++) {
      const keys = (matrix[r] || []).map(normKey);
      const hasXa = keys.some(k => k.includes("diaban") || k.includes("tenxa") || k === "xa" || k.includes("diabanxa"));
      const hasNum = keys.some(k => k.includes("chitieu") || k.includes("nongnghiep") || k.includes("solop") || k.includes("sohv") || k.includes("nganhnghe") || k.includes("cthv") || k.includes("ctlop"));
      if (hasXa && hasNum) { hdrIdx = r; break; }
    }
    const effHdr = hdrIdx >= 0 ? hdrIdx : 0;
    const h1 = (matrix[effHdr] || []).map(normKey);
    const h2 = (matrix[effHdr + 1] || []).map(normKey);
    const hasSub = h2.some(k => k.includes("lop") || k.includes("hv") || k.includes("hocvien") || k.includes("nn"));
    const startR = hdrIdx >= 0 ? (hasSub ? effHdr + 2 : effHdr + 1) : 0;
    const colCnt = Math.max(h1.length, h2.length);

    const findCol = (pred) => {
      for (let c = 0; c < colCnt; c++) {
        if (pred(h1[c] || "", hasSub ? (h2[c] || "") : "", c)) return c;
      }
      return -1;
    };

    const cXa = findCol((a, b) => a.includes("diaban") || a.includes("tenxa") || a === "xa" || b.includes("xa"));
    const cVoc = findCol((a, b) => a.includes("tennganh") || a.includes("nganhnghe") || a.includes("tennghe") || a === "nghe");
    const cSec = findCol((a, b) => a.includes("nhomnganh") || a === "nhom");

    const toInt = (v) => {
      const s = cleanStr(v).replace(/[^\d]/g, "");
      return s ? parseInt(s, 10) : 0;
    };

    // Trường hợp A: Bảng Kế hoạch Chi tiết theo Xã × Nghề cụ thể (có cột Tên ngành nghề)
    if (cVoc >= 0 || normKey(sheetName).includes("chitiet") || normKey(sheetName).includes("nghe")) {
      const cCls = findCol((a, b) => a.includes("solop") || a.includes("ctlop") || a === "lop");
      const cHv = findCol((a, b) => a.includes("sohv") || a.includes("sohocvien") || a.includes("cthv") || a.includes("soluong"));
      const cTime = findCol((a, b) => a.includes("thoigian") || a.includes("dukien") || a.includes("quy"));
      const cGv = findCol((a, b) => a.includes("giaovien") || a.includes("phutrach") || a === "gv");
      const cProg = findCol((a, b) => a.includes("nguon") || a.includes("kinhphi") || a.includes("chuongtrinh"));
      const cNote = findCol((a, b) => a.includes("ghichu"));

      for (let r = startR; r < matrix.length; r++) {
        const row = matrix[r] || [];
        if (row.every(v => !cleanStr(v))) continue;
        const rowAsc = toAscii(row.join(" "));
        if (rowAsc.includes("tong cong") || rowAsc.includes("nguoi lap") || rowAsc.includes("giam doc")) break;
        const xaVal = cXa >= 0 ? cleanStr(row[cXa]) : "";
        const vocVal = cVoc >= 0 ? cleanStr(row[cVoc]) : "";
        if (!vocVal) continue;
        const secVal = cSec >= 0 ? cleanStr(row[cSec]) : "";
        const sector = secVal ? classifyVocationSector(secVal) : classifyVocationSector(vocVal);
        byVocationPlan.push({
          id: "VP-" + Date.now() + "-" + r,
          commune: xaVal ? detectCommuneFromText(xaVal, [xaVal, ...COMMUNES]) : "Xã An Lão",
          sector,
          tenNgheVN: vocVal,
          targetClasses: cCls >= 0 ? toInt(row[cCls]) : 1,
          targetStudents: cHv >= 0 ? toInt(row[cHv]) : 30,
          expectedQuarter: cTime >= 0 ? cleanStr(row[cTime]) : "",
          assignedTeacher: cGv >= 0 ? cleanStr(row[cGv]) : "",
          programSource: cProg >= 0 ? cleanStr(row[cProg]) : "",
          note: cNote >= 0 ? cleanStr(row[cNote]) : ""
        });
      }
      return { byCommune, byVocationPlan, planNo, planDate };
    }

    // Trường hợp B: Bảng Tổng hợp Chỉ tiêu 4 Xã (NN / Phi NN)
    const cNnCls = findCol((a, b) => (a.includes("lopnn") || a.includes("ctlopnn") || (a.includes("nongnghiep") && !a.includes("phi") && b.includes("lop"))));
    const cNnHv = findCol((a, b) => (a.includes("hvnn") || a.includes("cthvnn") || (a.includes("nongnghiep") && !a.includes("phi") && (b.includes("hv") || b.includes("hocvien"))) || (a.includes("nongnghiep") && !a.includes("phi") && cNnCls < 0)));
    const cPnnCls = findCol((a, b) => (a.includes("loppnn") || a.includes("lopphinn") || a.includes("ctlopphinn") || (a.includes("phinong") && b.includes("lop"))));
    const cPnnHv = findCol((a, b) => (a.includes("hvpnn") || a.includes("hvphinn") || a.includes("cthvphinn") || (a.includes("phinong") && (b.includes("hv") || b.includes("hocvien"))) || (a.includes("phinong") && cPnnCls < 0)));
    const cProg = findCol((a, b) => a.includes("nguon") || a.includes("kinhphi") || a.includes("chuongtrinh"));
    const cContact = findCol((a, b) => a.includes("daumoi") || a.includes("ubnd") || a.includes("canbo") || a.includes("lienhe"));
    const cNote = findCol((a, b) => a.includes("ghichu"));

    for (let r = startR; r < matrix.length; r++) {
      const row = matrix[r] || [];
      if (row.every(v => !cleanStr(v))) continue;
      const rowAsc = toAscii(row.join(" "));
      if (rowAsc.includes("tong cong") || rowAsc.includes("nguoi lap") || rowAsc.includes("giam doc")) break;

      let communeName = cXa >= 0 ? cleanStr(row[cXa]) : "";
      if (!communeName) {
        const hitCell = row.find(cell => /(hoai\s*an|an\s*tuong|kim\s*son|van\s*duc|an\s*hao|an\s*toan|an\s*hoa|an\s*lao|an\s*vinh|^xa\s+)/i.test(toAscii(cell)));
        if (hitCell) communeName = cleanStr(hitCell);
      }
      if (!communeName || /^stt$|^tt$/i.test(communeName)) continue;

      // Nếu không tìm rõ từng cột tiêu đề -> tự lấy các cột số trên hàng theo thứ tự chuẩn (CT Lớp NN, CT HV NN, CT Lớp PNN, CT HV PNN)
      let nnC = cNnCls >= 0 ? toInt(row[cNnCls]) : -1;
      let nnH = cNnHv >= 0 ? toInt(row[cNnHv]) : -1;
      let pnnC = cPnnCls >= 0 ? toInt(row[cPnnCls]) : -1;
      let pnnH = cPnnHv >= 0 ? toInt(row[cPnnHv]) : -1;

      if (nnH < 0 && pnnH < 0) {
        const nums = row.slice(cXa >= 0 ? cXa + 1 : 1)
          .map(v => cleanStr(v))
          .filter(v => /^\d{1,4}$/.test(v))
          .map(v => parseInt(v, 10));
        if (nums.length >= 4) { nnC = nums[0]; nnH = nums[1]; pnnC = nums[2]; pnnH = nums[3]; }
        else if (nums.length >= 2) { nnC = Math.max(1, Math.round(nums[0] / 30)); nnH = nums[0]; pnnC = Math.max(1, Math.round(nums[1] / 30)); pnnH = nums[1]; }
        else if (nums.length === 1) { nnC = 0; nnH = 0; pnnC = Math.max(1, Math.round(nums[0] / 30)); pnnH = nums[0]; }
      }
      if (nnC < 0) nnC = nnH > 0 ? Math.max(1, Math.round(nnH / 30)) : 0;
      if (pnnC < 0) pnnC = pnnH > 0 ? Math.max(1, Math.round(pnnH / 30)) : 0;

      // Chuẩn hóa tên 4 xã chuẩn nếu khớp
      const normCommune = /(hoai\s*an|an\s*tuong|kim\s*son|van\s*duc|an\s*hao|an\s*toan|an\s*hoa|an\s*lao|an\s*vinh)/i.test(toAscii(communeName))
        ? detectCommuneFromText(communeName, COMMUNES)
        : communeName;

      byCommune.push({
        commune: normCommune,
        nnClasses: Math.max(0, nnC),
        nnStudents: Math.max(0, nnH),
        pnnClasses: Math.max(0, pnnC),
        pnnStudents: Math.max(0, pnnH),
        programSource: cProg >= 0 ? cleanStr(row[cProg]) : "",
        communeContact: cContact >= 0 ? cleanStr(row[cContact]) : `UBND ${normCommune}`,
        note: cNote >= 0 ? cleanStr(row[cNote]) : ""
      });
    }
    return { byCommune, byVocationPlan, planNo, planDate };
  }

  async function parseQuotaFile(file) {
    if (!file) throw new Error("Chưa chọn tệp chỉ tiêu để tải lên.");
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    const buf = await file.arrayBuffer();
    let mergedCommunes = [];
    let mergedVocs = [];
    let planNo = "", planDate = "";
    let sourceType = ext.toUpperCase();

    if (ext === "xls" || ext === "xlsx" || ext === "csv") {
      if (!window.XLSX) throw new Error("Cần thư viện SheetJS (XLSX) để đọc tệp Excel/CSV.");
      const wb = window.XLSX.read(new Uint8Array(buf), { type: "array" });
      sourceType = ext === "csv" ? "CSV" : `Excel (${wb.SheetNames.length} sheet)`;
      wb.SheetNames.forEach(sn => {
        if (normKey(sn).includes("huongdan")) return;
        const mat = window.XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: "", raw: true });
        const r = parseQuotaMatrix(mat, sn);
        if (r.planNo && !planNo) planNo = r.planNo;
        if (r.planDate && !planDate) planDate = r.planDate;
        if (r.byCommune.length) mergedCommunes.push(...r.byCommune);
        if (r.byVocationPlan.length) mergedVocs.push(...r.byVocationPlan);
      });
    } else if (ext === "docx") {
      if (!window.JSZip) throw new Error("Cần thư viện JSZip để đọc tệp Word (.docx).");
      const zip = await window.JSZip.loadAsync(buf);
      const docXml = await zip.file("word/document.xml").async("string");
      const xmlDoc = new DOMParser().parseFromString(docXml, "application/xml");
      const tables = Array.from(xmlDoc.getElementsByTagNameNS("*", "tbl"));
      sourceType = `Word (.docx, ${tables.length} bảng)`;
      tables.forEach(tbl => {
        const mat = Array.from(tbl.children).filter(el => el.localName === "tr").map(tr =>
          Array.from(tr.children).filter(el => el.localName === "tc").map(tc =>
            cleanStr(Array.from(tc.getElementsByTagNameNS("*", "p")).map(p => cleanStr(p.textContent || "")).join(" "))
          )
        );
        const r = parseQuotaMatrix(mat, "");
        if (r.planNo && !planNo) planNo = r.planNo;
        if (r.planDate && !planDate) planDate = r.planDate;
        if (r.byCommune.length) mergedCommunes.push(...r.byCommune);
        if (r.byVocationPlan.length) mergedVocs.push(...r.byVocationPlan);
      });
    } else if (ext === "pdf") {
      if (!window.pdfjsLib) throw new Error("Chưa tải được thư viện PDF.js.");
      if (window.pdfjsLib.GlobalWorkerOptions && !window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
      }
      const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
      sourceType = `PDF (${pdf.numPages} trang)`;
      const lines = [];
      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        const rowBuckets = [];
        content.items.forEach(it => {
          const s = cleanStr(it && it.str ? it.str : "");
          if (!s) return;
          const y = it.transform ? it.transform[5] : 0;
          const x = it.transform ? it.transform[4] : 0;
          let bucket = rowBuckets.find(b => Math.abs(b.y - y) <= 4);
          if (!bucket) { bucket = { y, cells: [] }; rowBuckets.push(bucket); }
          bucket.cells.push({ x, s });
        });
        rowBuckets.sort((a, b) => b.y - a.y);
        rowBuckets.forEach(b => {
          b.cells.sort((a, c) => a.x - c.x);
          lines.push(b.cells.map(c => c.s));
        });
      }
      const r = parseQuotaMatrix(lines, "");
      if (r.planNo) planNo = r.planNo;
      if (r.planDate) planDate = r.planDate;
      mergedCommunes = r.byCommune;
      mergedVocs = r.byVocationPlan;
    } else {
      throw new Error(`Định dạng .${ext} chưa hỗ trợ. Hãy chọn Excel (.xlsx/.xls/.csv), Word (.docx) hoặc PDF (.pdf).`);
    }

    // Nếu file chỉ có bảng Chi tiết theo Xã × Nghề mà chưa có bảng Tổng hợp 4 Xã -> tự động tổng hợp luôn cho người dùng xem!
    if (mergedCommunes.length === 0 && mergedVocs.length > 0) {
      const cMap = new Map();
      mergedVocs.forEach(vp => {
        const k = toAscii(vp.commune);
        if (!cMap.has(k)) {
          cMap.set(k, { commune: vp.commune, nnClasses: 0, nnStudents: 0, pnnClasses: 0, pnnStudents: 0, programSource: vp.programSource || "", communeContact: `UBND ${vp.commune}`, note: "Tổng hợp tự động từ bảng chi tiết nghề" });
        }
        const cRow = cMap.get(k);
        if (vp.sector === "nong_nghiep") { cRow.nnClasses += vp.targetClasses; cRow.nnStudents += vp.targetStudents; }
        else { cRow.pnnClasses += vp.targetClasses; cRow.pnnStudents += vp.targetStudents; }
      });
      mergedCommunes = Array.from(cMap.values());
    }

    return {
      fileName: file.name,
      sourceType,
      planNo,
      planDate,
      byCommune: mergedCommunes,
      byVocationPlan: mergedVocs
    };
  }

  function applyParsedQuotas(yearObj, parsed, mode = "replace") {
    const { quotas } = ensureAdmissionState(null, yearObj);
    if (parsed.planNo) quotas.planNo = parsed.planNo;
    if (parsed.planDate) quotas.planDate = parsed.planDate;
    if (parsed.fileName) quotas.sourceFileName = parsed.fileName;

    if (Array.isArray(parsed.byCommune) && parsed.byCommune.length > 0) {
      if (mode === "replace") {
        quotas.byCommune = JSON.parse(JSON.stringify(parsed.byCommune));
      } else {
        parsed.byCommune.forEach(inc => {
          const ex = quotas.byCommune.find(x => toAscii(x.commune) === toAscii(inc.commune));
          if (ex) {
            ex.nnClasses = inc.nnClasses; ex.nnStudents = inc.nnStudents;
            ex.pnnClasses = inc.pnnClasses; ex.pnnStudents = inc.pnnStudents;
            if (inc.programSource) ex.programSource = inc.programSource;
            if (inc.communeContact) ex.communeContact = inc.communeContact;
            if (inc.note) ex.note = inc.note;
          } else {
            quotas.byCommune.push(JSON.parse(JSON.stringify(inc)));
          }
        });
      }
    }
    if (Array.isArray(parsed.byVocationPlan) && parsed.byVocationPlan.length > 0) {
      if (mode === "replace") {
        quotas.byVocationPlan = JSON.parse(JSON.stringify(parsed.byVocationPlan));
      } else {
        quotas.byVocationPlan = (quotas.byVocationPlan || []).concat(JSON.parse(JSON.stringify(parsed.byVocationPlan)));
      }
    }
    return quotas;
  }


  // QUY TẮC 1 CHIỀU (NHẬP → GỬI → XỬ LÝ): Ban Tuyển sinh CHỈ nhận danh sách sau khi Giáo viên đã bấm GỬI LÊN!
  function getBoardVisibleSubmissions(yearObj) {
    const { submissions } = ensureAdmissionState(null, yearObj);
    return submissions.filter(s => s && (s.status === "cho_ban_ts" || s.status === "ban_ts_da_duyet" || s.status === "ban_ts_tra_sua"));
  }

  function canManageAdmissionBoard(user) {
    if (!user) return true;
    if (user.role === "admin") return true;
    if (window.GDNN_AUTH && typeof window.GDNN_AUTH.hasPerm === "function") {
      return window.GDNN_AUTH.hasPerm(user, "canAdmissionBoard");
    }
    return ["giam_doc", "pho_giam_doc"].includes(user.role);
  }

  function createOrUpdateTeacherIntake(yearObj, payload) {
    ensureAdmissionState(null, yearObj);
    const communes = getCommuneList(yearObj);
    const list = yearObj.admissionSubmissions;
    const nowStr = new Date().toLocaleString("vi-VN");
    const maLop = cleanStr(payload.maLop || "").toUpperCase();
    const tenNgheVN = cleanStr(payload.tenNgheVN || "Kỹ năng sử dụng CNTT cơ bản");
    const sector = (payload.sector === "nong_nghiep" || payload.sector === "phi_nong_nghiep")
      ? payload.sector
      : classifyVocationSector(tenNgheVN);
    const commune = communes.includes(payload.commune) ? payload.commune : detectCommuneFromText(payload.commune || payload.diaDiem || maLop, communes);
    const students = Array.isArray(payload.students) ? payload.students : [];

    if (payload.id) {
      const ex = list.find(x => x.id === payload.id);
      if (ex) {
        if (maLop) ex.maLop = maLop;
        if (payload.maNghe !== undefined) ex.maNghe = cleanStr(payload.maNghe);
        ex.tenNgheVN = tenNgheVN;
        ex.sector = sector;
        ex.commune = commune;
        if (payload.diaDiem !== undefined) ex.diaDiem = cleanStr(payload.diaDiem);
        if (payload.trinhDo !== undefined) ex.trinhDo = cleanStr(payload.trinhDo || "Sơ cấp bậc 1");
        if (payload.tuNgay !== undefined) ex.tuNgay = cleanStr(payload.tuNgay);
        if (payload.denNgay !== undefined) ex.denNgay = cleanStr(payload.denNgay);
        if (payload.nguoiTuyenSinh !== undefined) ex.nguoiTuyenSinh = cleanStr(payload.nguoiTuyenSinh);
        if (payload.sourceFileName !== undefined) ex.sourceFileName = cleanStr(payload.sourceFileName);
        if (payload.students !== undefined) ex.students = students;
        if (payload.linkedLopId) ex.linkedLopId = payload.linkedLopId;
        ex.updatedAt = nowStr;
        ex._updatedAt = new Date().toISOString();
        return ex;
      }
    }

    const rec = {
      id: "TS-" + Date.now() + "-" + Math.floor(Math.random() * 999),
      maLop: maLop || ("LOP." + String(list.length + 1).padStart(2, "0") + ".26"),
      maNghe: cleanStr(payload.maNghe),
      tenNgheVN,
      sector,
      commune,
      diaDiem: cleanStr(payload.diaDiem || commune),
      trinhDo: cleanStr(payload.trinhDo || "Sơ cấp bậc 1"),
      tuNgay: cleanStr(payload.tuNgay || "2026-10-05"),
      denNgay: cleanStr(payload.denNgay || "2026-12-25"),
      nguoiTuyenSinh: cleanStr(payload.nguoiTuyenSinh || "Huỳnh Khánh Nhi"),
      ownerUsername: cleanStr(payload.ownerUsername || "teacher"),
      sourceFileName: cleanStr(payload.sourceFileName || "Nhập trực tiếp / Form 30 cột"),
      linkedLopId: payload.linkedLopId || "",
      students,
      status: "nhap_lieu",
      teacherApproved: false,
      teacherApprovedAt: "",
      teacherApprovedBy: "",
      submittedToBoardAt: "",
      boardApproved: false,
      boardApprovedAt: "",
      boardApprovedBy: "",
      boardSignatureHash: "",
      boardSigImg: "",
      issuedToClassAt: "",
      createdAt: nowStr,
      updatedAt: nowStr,
      _updatedAt: new Date().toISOString(),
      history: [{
        action: "Khởi tạo danh sách tuyển sinh đầu vào",
        actor: cleanStr(payload.nguoiTuyenSinh || "Giáo viên"),
        note: `Mã lớp ${maLop} • ${tenNgheVN} • ${commune} (${students.length} HV)`,
        time: nowStr
      }]
    };
    list.unshift(rec);
    return rec;
  }

  function teacherConfirmIntake(yearObj, subId, actorName) {
    ensureAdmissionState(null, yearObj);
    const sub = yearObj.admissionSubmissions.find(x => x.id === subId);
    if (!sub) return { ok: false, message: "Không tìm thấy hồ sơ tuyển sinh!" };
    if (!sub.students || sub.students.length === 0) {
      return { ok: false, message: "Lớp chưa có học viên nào! Hãy nạp danh sách học viên trước khi xác nhận duyệt." };
    }
    const nowStr = new Date().toLocaleString("vi-VN");
    sub.teacherApproved = true;
    sub.teacherApprovedAt = nowStr;
    sub.teacherApprovedBy = actorName || sub.nguoiTuyenSinh || "Giáo viên";
    if (sub.status === "nhap_lieu" || sub.status === "gv_thu_hoi" || sub.status === "ban_ts_tra_sua") {
      sub.status = "gv_da_duyet";
    }
    sub.updatedAt = nowStr;
    sub._updatedAt = new Date().toISOString();
    sub.history = sub.history || [];
    sub.history.push({ action: "✅ Giáo viên rà soát & xác nhận chuẩn dữ liệu đầu vào", actor: sub.teacherApprovedBy, note: `Xác nhận ${sub.students.length} học viên hợp lệ`, time: nowStr });
    return { ok: true, sub };
  }

  function teacherSubmitToBoard(yearObj, subId, actorName, note = "") {
    ensureAdmissionState(null, yearObj);
    const sub = yearObj.admissionSubmissions.find(x => x.id === subId);
    if (!sub) return { ok: false, message: "Không tìm thấy hồ sơ lớp!" };
    if (!sub.students || sub.students.length === 0) {
      return { ok: false, message: "Chưa có học viên nào trong danh sách để gửi Ban Tuyển sinh!" };
    }
    const nowStr = new Date().toLocaleString("vi-VN");
    if (!sub.teacherApproved) {
      sub.teacherApproved = true;
      sub.teacherApprovedAt = nowStr;
      sub.teacherApprovedBy = actorName || sub.nguoiTuyenSinh || "Giáo viên";
    }
    sub.status = "cho_ban_ts";
    sub.submittedToBoardAt = nowStr;
    sub.updatedAt = nowStr;
    sub._updatedAt = new Date().toISOString();
    sub.history = sub.history || [];
    sub.history.push({ action: "📤 Gửi danh sách lên Thư mục Ban Tuyển sinh", actor: actorName || sub.nguoiTuyenSinh || "Giáo viên", note: note || `Trình Ban Tuyển sinh xét duyệt ${sub.students.length} HV (${sub.commune})`, time: nowStr });
    return { ok: true, sub };
  }


  // LƯU BẢN NHÁP CẬP NHẬT DANH SÁCH LỚP (KHÔNG ĐÈ DỮ LIỆU ĐÃ NỘP Ở CÁC BỘ PHẬN CHO TỚI KHI GV BẤM DUYỆT!)
  function stageDraftUpdate(yearObj, subId, newStudents, fileName = "", actorName = "", metaUpdates = null) {
    ensureAdmissionState(null, yearObj);
    const sub = yearObj.admissionSubmissions.find(x => x.id === subId);
    if (!sub) return { ok: false, message: "Không tìm thấy thẻ lớp!" };
    const nowStr = new Date().toLocaleString("vi-VN");
    const rawCopy = JSON.parse(JSON.stringify(Array.isArray(newStudents) ? newStudents : []));
    const listCopy = (window.GDNN_RAW_CONVERTER && window.GDNN_RAW_CONVERTER.sortStudentsVietnameseABC) ? window.GDNN_RAW_CONVERTER.sortStudentsVietnameseABC(rawCopy, sub.maLop) : rawCopy;

    if (metaUpdates && typeof metaUpdates === "object") {
      if (metaUpdates.maLop) sub.maLop = cleanStr(metaUpdates.maLop).toUpperCase();
      if (metaUpdates.maNghe !== undefined) sub.maNghe = cleanStr(metaUpdates.maNghe);
      if (metaUpdates.tenNgheVN) {
        sub.tenNgheVN = cleanStr(metaUpdates.tenNgheVN);
        sub.sector = (metaUpdates.sector === "nong_nghiep" || metaUpdates.sector === "phi_nong_nghiep")
          ? metaUpdates.sector
          : classifyVocationSector(sub.tenNgheVN);
      }
      if (metaUpdates.commune) sub.commune = cleanStr(metaUpdates.commune);
      if (metaUpdates.diaDiem !== undefined) sub.diaDiem = cleanStr(metaUpdates.diaDiem);
      if (metaUpdates.trinhDo) sub.trinhDo = cleanStr(metaUpdates.trinhDo);
      if (metaUpdates.tuNgay) sub.tuNgay = cleanStr(metaUpdates.tuNgay);
      if (metaUpdates.denNgay) sub.denNgay = cleanStr(metaUpdates.denNgay);
      if (metaUpdates.nguoiTuyenSinh) sub.nguoiTuyenSinh = cleanStr(metaUpdates.nguoiTuyenSinh);
    }

    const alreadyPublished = (sub.status === "cho_ban_ts" || sub.status === "ban_ts_da_duyet");
    if (alreadyPublished) {
      // Giữ nguyên sub.students đang lưu ở các bộ phận; chỉ lưu bản mới vào bộ đệm draftStudents!
      sub.draftStudents = listCopy;
      sub.hasPendingDraft = true;
      sub.draftSourceFileName = cleanStr(fileName || sub.draftSourceFileName || "Bản cập nhật mới");
      sub.draftUpdatedAt = nowStr;
    } else {
      sub.students = listCopy;
      sub.draftStudents = null;
      sub.hasPendingDraft = false;
      sub.teacherApproved = false;
      if (fileName) sub.sourceFileName = cleanStr(fileName);
    }
    sub.updatedAt = nowStr;
    sub._updatedAt = new Date().toISOString();
    sub.history = sub.history || [];
    sub.history.push({
      action: alreadyPublished
        ? "📝 Lưu bản nháp cập nhật DS lớp (chưa gửi — dữ liệu cũ ở các bộ phận vẫn giữ nguyên)"
        : "📝 Cập nhật nháp danh sách học viên (chưa duyệt)",
      actor: actorName || sub.nguoiTuyenSinh || "Giáo viên",
      note: `${listCopy.length} HV • Nguồn: ${cleanStr(fileName || sub.sourceFileName || "Thủ công")}`,
      time: nowStr
    });
    return { ok: true, sub, isDraftBuffer: alreadyPublished };
  }

  function cancelPendingDraft(yearObj, subId, actorName = "") {
    ensureAdmissionState(null, yearObj);
    const sub = yearObj.admissionSubmissions.find(x => x.id === subId);
    if (!sub) return { ok: false, message: "Không tìm thấy thẻ lớp!" };
    sub.draftStudents = null;
    sub.hasPendingDraft = false;
    sub.draftSourceFileName = "";
    sub.draftUpdatedAt = "";
    sub.updatedAt = new Date().toLocaleString("vi-VN");
    sub._updatedAt = new Date().toISOString();
    sub.history = sub.history || [];
    sub.history.push({
      action: "↩️ Hủy bản nháp chỉnh sửa (giữ nguyên bản đã duyệt)",
      actor: actorName || sub.nguoiTuyenSinh || "Giáo viên",
      note: `Giữ lại ${(sub.students || []).length} HV đang lưu trữ`,
      time: sub.updatedAt
    });
    return { ok: true, sub };
  }

  // CHỐT DUYỆT & PHÁT HÀNH BẢN CẬP NHẬT CUỐI CÙNG TỪ GIÁO VIÊN (CHỈ KHI GV NHẤN NÚT DUYỆT!)
  function commitAndApproveTeacherIntake(yearObj, subId, actorName = "") {
    ensureAdmissionState(null, yearObj);
    const sub = yearObj.admissionSubmissions.find(x => x.id === subId);
    if (!sub) return { ok: false, message: "Không tìm thấy thẻ lớp!" };
    const effectiveList = (sub.hasPendingDraft && Array.isArray(sub.draftStudents)) ? sub.draftStudents : (sub.students || []);
    if (!effectiveList.length) {
      return { ok: false, message: "Danh sách lớp đang trống (0 HV)! Hãy nạp danh sách học viên trước khi nhấn Duyệt." };
    }
    const nowStr = new Date().toLocaleString("vi-VN");
    const wasDraftUpdate = Boolean(sub.hasPendingDraft && Array.isArray(sub.draftStudents));
    if (wasDraftUpdate) {
      sub.students = JSON.parse(JSON.stringify(sub.draftStudents));
      if (sub.draftSourceFileName) sub.sourceFileName = sub.draftSourceFileName;
      sub.draftStudents = null;
      sub.hasPendingDraft = false;
      sub.draftUpdatedAt = "";
      sub.draftSourceFileName = "";
      sub.revisionCount = (Number(sub.revisionCount || 1)) + 1;
    }
    sub.teacherApproved = true;
    sub.teacherApprovedAt = nowStr;
    sub.teacherApprovedBy = actorName || sub.nguoiTuyenSinh || "Giáo viên";
    const wasAlreadyApprovedByBoard = (sub.status === "ban_ts_da_duyet");
    if (!wasAlreadyApprovedByBoard) {
      sub.status = "cho_ban_ts";
      sub.submittedToBoardAt = nowStr;
    }
    sub.updatedAt = nowStr;
    sub._updatedAt = new Date().toISOString();
    sub.history = sub.history || [];
    sub.history.push({
      action: wasAlreadyApprovedByBoard
        ? `✅ GV duyệt & cập nhật đồng bộ bản v${sub.revisionCount || 2} sang toàn bộ các bộ phận`
        : "✅ GV duyệt & gửi chính thức lên Ban Tuyển sinh",
      actor: sub.teacherApprovedBy,
      note: `Chốt ${sub.students.length} học viên (${sub.commune})`,
      time: nowStr
    });
    return { ok: true, sub, wasAlreadyApprovedByBoard, wasDraftUpdate };
  }

  function teacherRecallFromBoard(yearObj, subId, actorName, reason = "") {
    ensureAdmissionState(null, yearObj);
    const sub = yearObj.admissionSubmissions.find(x => x.id === subId);
    if (!sub) return { ok: false, message: "Không tìm thấy hồ sơ lớp!" };
    if (sub.status === "ban_ts_da_duyet") {
      return { ok: false, message: "Danh sách đã được Ban Tuyển sinh ký duyệt ban hành! Liên hệ thành viên Ban Tuyển sinh hoặc Admin nếu cần mở khóa sửa." };
    }
    const nowStr = new Date().toLocaleString("vi-VN");
    sub.status = "gv_thu_hoi";
    sub.teacherApproved = false;
    sub.updatedAt = nowStr;
    sub._updatedAt = new Date().toISOString();
    sub.history = sub.history || [];
    sub.history.push({ action: "↩️ Giáo viên thu hồi danh sách để chỉnh sửa lại", actor: actorName || sub.nguoiTuyenSinh || "Giáo viên", note: reason || "Thu hồi về để bổ sung / chỉnh sửa thông tin học viên", time: nowStr });
    return { ok: true, sub };
  }

  function boardApproveAndSign(yearObj, subId, actor, sigImg = "", note = "") {
    ensureAdmissionState(null, yearObj);
    const sub = yearObj.admissionSubmissions.find(x => x.id === subId);
    if (!sub) return { ok: false, message: "Không tìm thấy hồ sơ!" };
    const nowStr = new Date().toLocaleString("vi-VN");
    const actorName = (actor && actor.fullName) || "Thành viên Ban Tuyển sinh";
    const hashRaw = `${sub.id}|${sub.maLop}|${sub.students.length}|${actorName}|${nowStr}`;
    const hash = (window.GDNN_AUTH && window.GDNN_AUTH.sha256Hex)
      ? window.GDNN_AUTH.sha256Hex(hashRaw).slice(0, 14).toUpperCase()
      : ("BTS" + Date.now().toString(16).toUpperCase());

    sub.status = "ban_ts_da_duyet";
    sub.boardApproved = true;
    if (!sub.teacherApproved) {
      sub.teacherApproved = true;
      sub.teacherApprovedAt = sub.teacherApprovedAt || sub.submittedToBoardAt || nowStr;
      sub.teacherApprovedBy = sub.teacherApprovedBy || sub.nguoiTuyenSinh || "Giáo viên";
    }
    sub.boardApprovedAt = nowStr;
    sub.boardApprovedBy = actorName;
    sub.boardSignatureHash = hash;
    if (sigImg) sub.boardSigImg = sigImg;
    sub.updatedAt = nowStr;
    sub._updatedAt = new Date().toISOString();
    sub.history = sub.history || [];
    sub.history.push({ action: "🏛️ Ban Tuyển sinh Duyệt & Ký số ban hành", actor: actorName, note: (note || "Đã đối soát chỉ tiêu & phê duyệt danh sách trúng tuyển") + ` • Mã ký: ${hash}`, time: nowStr });
    return { ok: true, sub, hash };
  }

  function boardReturnForEdit(yearObj, subId, actor, reason) {
    ensureAdmissionState(null, yearObj);
    const sub = yearObj.admissionSubmissions.find(x => x.id === subId);
    if (!sub) return { ok: false, message: "Không tìm thấy hồ sơ!" };
    const cleanReason = cleanStr(reason) || "Đề nghị rà soát lại thông tin học viên / chỉ tiêu xã và nộp lại.";
    const nowStr = new Date().toLocaleString("vi-VN");
    sub.status = "ban_ts_tra_sua";
    sub.boardApproved = false;
    sub.teacherApproved = false;
    sub.updatedAt = nowStr;
    sub._updatedAt = new Date().toISOString();
    sub.history = sub.history || [];
    sub.history.push({ action: "🔁 Ban Tuyển sinh trả lại • Yêu cầu chỉnh sửa", actor: (actor && actor.fullName) || "Ban Tuyển sinh", note: cleanReason, time: nowStr });
    return { ok: true, sub };
  }

  function validateSubmissionAgainstQuota(sub, yearObj) {
    const { quotas } = ensureAdmissionState(null, yearObj);
    const communes = getCommuneList(yearObj);
    const warns = [];
    if (!sub.maLop || !/^[A-ZĐ]{2,6}\.\d{2}\.\d{2}$/i.test(sub.maLop)) {
      warns.push("Mã lớp chưa đúng cấu trúc chuẩn (VD: TIAL.12.26)");
    }
    if (!sub.tenNgheVN) warns.push("Thiếu tên ngành nghề");
    if (!communes.includes(sub.commune)) warns.push("Địa bàn chưa nằm trong danh sách xã giao chỉ tiêu");
    const qRow = (quotas.byCommune || []).find(x => x.commune === sub.commune);
    const cnt = (sub.students || []).length;
    if (cnt === 0) warns.push("Chưa có học viên nào");
    let quotaTarget = 0, recruitedSameBucket = 0;
    if (qRow) {
      const isNN = sub.sector === "nong_nghiep";
      quotaTarget = Number(isNN ? qRow.nnStudents : qRow.pnnStudents) || 0;
      const subs = (yearObj && yearObj.admissionSubmissions) || [];
      recruitedSameBucket = subs
        .filter(x => x.commune === sub.commune && x.sector === sub.sector && x.status !== "gv_thu_hoi")
        .reduce((acc, x) => acc + ((x.students || []).length), 0);
      if (quotaTarget === 0) {
        warns.push(`${sub.commune} chưa giao chỉ tiêu nhóm ${SECTOR_META[sub.sector].label}`);
      } else if (recruitedSameBucket > quotaTarget) {
        warns.push(`Tổng tuyển ${SECTOR_META[sub.sector].label} tại ${sub.commune} (${recruitedSameBucket} HV) vượt chỉ tiêu (${quotaTarget} HV)`);
      }
    }
    return {
      ok: warns.length === 0,
      warns,
      quotaTarget,
      recruitedSameBucket,
      label: warns.length === 0 ? "✅ Đúng mã lớp, ngành & chỉ tiêu" : `⚠️ ${warns[0]}`
    };
  }

  function computeQuotaStats(yearObj) {
    const { quotas, submissions } = ensureAdmissionState(null, yearObj);
    const activeSubs = submissions.filter(s => s && s.status !== "gv_thu_hoi");

    const byCommune = (quotas.byCommune || []).map(q => {
      const cSubs = activeSubs.filter(s => s.commune === q.commune);
      const nnSubs = cSubs.filter(s => s.sector === "nong_nghiep");
      const pnnSubs = cSubs.filter(s => s.sector === "phi_nong_nghiep");
      const nnRecruited = nnSubs.reduce((a, s) => a + (s.students || []).length, 0);
      const pnnRecruited = pnnSubs.reduce((a, s) => a + (s.students || []).length, 0);
      const approvedHv = cSubs.filter(s => s.status === "ban_ts_da_duyet").reduce((a, s) => a + (s.students || []).length, 0);
      const targetTotal = (Number(q.nnStudents) || 0) + (Number(q.pnnStudents) || 0);
      const recruitedTotal = nnRecruited + pnnRecruited;
      const pct = targetTotal > 0 ? Math.round((recruitedTotal / targetTotal) * 100) : 0;
      return {
        commune: q.commune,
        area: q.area || getCommuneAreaInfo(q.commune).areaKey,
        areaShort: getCommuneAreaInfo(q.commune).shortLabel,
        nnClassesTarget: Number(q.nnClasses) || 0,
        nnStudentsTarget: Number(q.nnStudents) || 0,
        nnClassesActual: nnSubs.length,
        nnStudentsActual: nnRecruited,
        pnnClassesTarget: Number(q.pnnClasses) || 0,
        pnnStudentsTarget: Number(q.pnnStudents) || 0,
        pnnClassesActual: pnnSubs.length,
        pnnStudentsActual: pnnRecruited,
        targetTotal,
        recruitedTotal,
        approvedHv,
        remaining: targetTotal - recruitedTotal,
        pct,
        programSource: q.programSource || "",
        communeContact: q.communeContact || "",
        note: q.note || ""
      };
    });

    const totals = byCommune.reduce((acc, r) => {
      acc.nnClassesTarget += r.nnClassesTarget;
      acc.nnStudentsTarget += r.nnStudentsTarget;
      acc.nnClassesActual += r.nnClassesActual;
      acc.nnStudentsActual += r.nnStudentsActual;
      acc.pnnClassesTarget += r.pnnClassesTarget;
      acc.pnnStudentsTarget += r.pnnStudentsTarget;
      acc.pnnClassesActual += r.pnnClassesActual;
      acc.pnnStudentsActual += r.pnnStudentsActual;
      acc.targetTotal += r.targetTotal;
      acc.recruitedTotal += r.recruitedTotal;
      acc.approvedHv += r.approvedHv;
      return acc;
    }, {
      nnClassesTarget: 0, nnStudentsTarget: 0, nnClassesActual: 0, nnStudentsActual: 0,
      pnnClassesTarget: 0, pnnStudentsTarget: 0, pnnClassesActual: 0, pnnStudentsActual: 0,
      targetTotal: 0, recruitedTotal: 0, approvedHv: 0
    });
    totals.pct = totals.targetTotal > 0 ? Math.round((totals.recruitedTotal / totals.targetTotal) * 100) : 0;

    const vocMap = new Map();
    activeSubs.forEach(s => {
      const k = s.tenNgheVN || "Chưa rõ nghề";
      if (!vocMap.has(k)) vocMap.set(k, { tenNgheVN: k, sector: s.sector, classes: 0, students: 0, approvedClasses: 0, communes: new Set() });
      const v = vocMap.get(k);
      v.classes++;
      v.students += (s.students || []).length;
      if (s.status === "ban_ts_da_duyet") v.approvedClasses++;
      if (s.commune) v.communes.add(s.commune);
    });
    const byVocation = Array.from(vocMap.values())
      .map(v => Object.assign({}, v, { communesList: Array.from(v.communes).join(", ") }))
      .sort((a, b) => b.students - a.students || naturalCmp(a.tenNgheVN, b.tenNgheVN));

    return { byCommune, totals, byVocation };
  }

  function buildAdmissionReportExcelBuffer(yearObj, settings = {}) {
    if (typeof window === "undefined" || !window.XLSX) {
      throw new Error("Cần thư viện SheetJS (XLSX) để xuất báo cáo Excel.");
    }
    const { submissions } = ensureAdmissionState(null, yearObj);
    const stats = computeQuotaStats(yearObj);
    const wb = window.XLSX.utils.book_new();

    const rows1 = [
      [String(settings.coQuanChuQuan || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase()],
      [String(settings.tenDonVi || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").toUpperCase()],
      [`BẢNG THEO DÕI TUYỂN SINH ĐẦU VÀO & ĐỐI SOÁT CHỈ TIÊU — NĂM HỌC ${(yearObj && yearObj.label) || "2026 - 2027"}`],
      [],
      ["STT", "Mã lớp", "Ngành nghề", "Mã ngành", "Nhóm ngành", "Số lượng TS (HV)", "Xã / Địa bàn tuyển sinh", "Địa điểm mở lớp", "Tên người tuyển sinh", "Thời gian học", "GV duyệt", "Ban TS duyệt", "Đối soát chỉ tiêu"]
    ];
    submissions.slice().sort((a, b) => naturalCmp(a.maLop, b.maLop)).forEach((s, idx) => {
      const chk = validateSubmissionAgainstQuota(s, yearObj);
      rows1.push([
        idx + 1, s.maLop, s.tenNgheVN, s.maNghe || "",
        (SECTOR_META[s.sector] || SECTOR_META.phi_nong_nghiep).label,
        (s.students || []).length, s.commune, s.diaDiem, s.nguoiTuyenSinh,
        `${s.tuNgay || ""} → ${s.denNgay || ""}`,
        s.teacherApproved ? `Đã duyệt (${s.teacherApprovedAt})` : "Chưa duyệt",
        getStatusMeta(s.status).label,
        chk.label
      ]);
    });
    const ws1 = window.XLSX.utils.aoa_to_sheet(rows1);
    ws1["!cols"] = [{ wch: 5 }, { wch: 13 }, { wch: 28 }, { wch: 11 }, { wch: 16 }, { wch: 14 }, { wch: 15 }, { wch: 26 }, { wch: 20 }, { wch: 22 }, { wch: 20 }, { wch: 24 }, { wch: 30 }];
    window.XLSX.utils.book_append_sheet(wb, ws1, "TheoDoi_TuyenSinh");

    const rows2 = [
      ["BẢNG TỔNG HỢP ĐỐI SOÁT CHỈ TIÊU TUYỂN SINH THEO ĐỊA BÀN XÃ & NHÓM NGÀNH NGHỀ"],
      [],
      ["STT", "Địa bàn Xã", "Chỉ tiêu NN (HV)", "Thực tuyển NN (HV)", "Chỉ tiêu Phi NN (HV)", "Thực tuyển Phi NN (HV)", "Tổng chỉ tiêu (HV)", "Tổng thực tuyển (HV)", "Đã duyệt Ban TS", "Còn thiếu / Vượt", "Tỷ lệ (%)"]
    ];
    stats.byCommune.forEach((r, idx) => {
      rows2.push([
        idx + 1, r.commune, r.nnStudentsTarget, r.nnStudentsActual,
        r.pnnStudentsTarget, r.pnnStudentsActual, r.targetTotal, r.recruitedTotal,
        r.approvedHv, r.remaining, `${r.pct}%`
      ]);
    });
    rows2.push([
      "", "TỔNG CỘNG TOÀN TRUNG TÂM", stats.totals.nnStudentsTarget, stats.totals.nnStudentsActual,
      stats.totals.pnnStudentsTarget, stats.totals.pnnStudentsActual, stats.totals.targetTotal,
      stats.totals.recruitedTotal, stats.totals.approvedHv, stats.totals.targetTotal - stats.totals.recruitedTotal, `${stats.totals.pct}%`
    ]);
    const ws2 = window.XLSX.utils.aoa_to_sheet(rows2);
    ws2["!cols"] = [{ wch: 5 }, { wch: 16 }, { wch: 15 }, { wch: 16 }, { wch: 17 }, { wch: 18 }, { wch: 16 }, { wch: 18 }, { wch: 15 }, { wch: 16 }, { wch: 11 }];
    window.XLSX.utils.book_append_sheet(wb, ws2, "ChiTieu_9Xa");

    return window.XLSX.write(wb, { bookType: "xlsx", type: "array" });
  }

  return {
    COMMUNE_AREAS,
    COMMUNES,
    getCommuneAreaInfo,
    getBoardVisibleSubmissions,
    SECTOR_META,
    STATUS_META,
    naturalCmp,
    classifyVocationSector,
    detectCommuneFromText,
    getStatusMeta,
    defaultQuotas,
    defaultVocationPlan,
    ensureAdmissionState,
    getCommuneList,
    addCommuneRow,
    removeCommuneRow,
    addVocationPlanRow,
    updateVocationPlanRow,
    deleteVocationPlanRow,
    syncCommuneTotalsFromVocationPlan,
    parseQuotaMatrix,
    parseQuotaFile,
    applyParsedQuotas,
    canManageAdmissionBoard,
    createOrUpdateTeacherIntake,
    teacherConfirmIntake,
    teacherSubmitToBoard,
    stageDraftUpdate,
    cancelPendingDraft,
    commitAndApproveTeacherIntake,
    teacherRecallFromBoard,
    boardApproveAndSign,
    boardReturnForEdit,
    validateSubmissionAgainstQuota,
    computeQuotaStats,
    buildAdmissionReportExcelBuffer
  };
})();
