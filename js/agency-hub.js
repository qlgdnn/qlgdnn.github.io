// Mô-đun Trung tâm Tiện ích v3.9.3:
// 1. Thông báo Cơ quan (Ban Giám đốc / Tổ chuyên môn / Hoạt động cơ quan — toàn cơ quan xem, chỉ BGD/Tổ CM/Admin đăng)
// 2. Thư viện Cá nhân bảo mật riêng từng tài khoản (mỗi người tự quản lý thư mục & tài liệu riêng)
// 3. Bộ 06 Mẫu Phiếu chuẩn cho Giáo viên (3 Phụ lục Hội giảng + Phiếu bổ sung LLVC HS03 + Giấy đi đường C16-HD + Tự báo Công tác phí)
// 4. Động cơ Đối soát tự động KHĐT <-> PPCT & PPCT <-> Giáo án / Giáo trình
window.GDNN_HUB = (function () {
  const NOTICE_CATEGORIES = {
    chuyenmon: { label: "Chuyên môn & Đào tạo", icon: "📋", color: "#1d4ed8", bg: "#eff6ff", border: "#bfdbfe" },
    hoatdong:  { label: "Hoạt động cơ quan",    icon: "🎉", color: "#15803d", bg: "#f0fdf4", border: "#bbf7d0" },
    chidao:    { label: "Chỉ đạo Ban Giám đốc", icon: "🏛️", color: "#b91c1c", bg: "#fef2f2", border: "#fecaca" },
    lichhop:   { label: "Lịch họp & Sự kiện",   icon: "📅", color: "#b45309", bg: "#fffbeb", border: "#fde68a" }
  };

  const NOTICE_TARGET_DEPTS = [
    { key: "toan_trung_tam", label: "Toàn Trung tâm",       icon: "🏢", bg: "#eef5ff", color: "#1e4b82" },
    { key: "ban_giam_doc",   label: "Ban Giám đốc",         icon: "🏛️", bg: "#fef2f2", color: "#991b1b" },
    { key: "to_chuyen_mon",  label: "Tổ Chuyên môn",        icon: "📋", bg: "#ecfdf5", color: "#065f46" },
    { key: "ban_tuyen_sinh", label: "Ban Tuyển sinh",       icon: "📥", bg: "#fffbeb", color: "#92400e" },
    { key: "giao_vien",      label: "Giáo viên giảng dạy",  icon: "👨‍🏫", bg: "#f0f9ff", color: "#0369a1" },
    { key: "giao_vu",        label: "Giáo vụ – Văn phòng",  icon: "🗂️", bg: "#eef2ff", color: "#3730a3" },
    { key: "ke_toan",        label: "Bộ phận Kế toán",      icon: "💼", bg: "#f0fdf4", color: "#166534" }
  ];

  function resolveNoticeTargetDepts(n) {
    if (!n) return [NOTICE_TARGET_DEPTS[0]];
    if (Array.isArray(n.targetDepts) && n.targetDepts.length) {
      const mapped = n.targetDepts.map(k => NOTICE_TARGET_DEPTS.find(d => d.key === k)).filter(Boolean);
      if (mapped.length) return mapped;
    }
    const hay = normTxt(`${n.title || ""} ${n.content || ""} ${n.summary || ""}`);
    const out = [];
    const add = (k) => { const d = NOTICE_TARGET_DEPTS.find(x => x.key === k); if (d && !out.includes(d)) out.push(d); };
    if (hay.includes("tuyen sinh") || hay.includes("chi tieu") || hay.includes("trung tuyen")) { add("ban_tuyen_sinh"); add("giao_vien"); }
    if (hay.includes("giao an") || hay.includes("ppct") || hay.includes("de thi") || hay.includes("chuyen mon") || hay.includes("giang day")) { add("to_chuyen_mon"); add("giao_vien"); }
    if (hay.includes("chung chi") || hay.includes("in bang") || hay.includes("vpp") || hay.includes("chung tu") || hay.includes("ho so")) { add("giao_vu"); }
    if (hay.includes("du toan") || hay.includes("tien an") || hay.includes("quyet toan") || hay.includes("ke toan") || hay.includes("kinh phi")) { add("ke_toan"); }
    if (hay.includes("ban giam doc") || hay.includes("duyet") || hay.includes("chi dao") || n.category === "chidao") { add("ban_giam_doc"); }
    if (!out.length) {
      if (n.category === "chuyenmon") { add("to_chuyen_mon"); add("giao_vien"); }
      else add("toan_trung_tam");
    }
    return out;
  }

  function extractNoticeSummary(n, maxLen = 190) {
    if (!n) return "";
    const manual = String(n.summary || "").trim();
    if (manual) return manual.length > maxLen ? manual.slice(0, maxLen - 1).trim() + "…" : manual;
    const raw = String(n.content || "").replace(/\r/g, "").split("\n").map(x => x.trim()).filter(Boolean).join(" • ");
    if (raw) return raw.length > maxLen ? raw.slice(0, maxLen - 1).trim() + "…" : raw;
    if (n.fileName) return `Đính kèm văn bản "${n.fileName}" — đề nghị các bộ phận liên quan mở xem và triển khai thực hiện đúng tiến độ.`;
    return `Thông báo từ ${n.issuerUnit || "Ban Giám đốc Trung tâm"} — các bộ phận liên quan theo dõi và thực hiện.`;
  }

  const DEFAULT_PERSONAL_FOLDERS = [
    { key: "giaoan",  icon: "📘", label: "Giáo án & Bài giảng" },
    { key: "dethi",   icon: "📝", label: "Đề thi & Đáp án" },
    { key: "vanban",  icon: "📄", label: "Văn bản & Biểu mẫu" },
    { key: "minhchung", icon: "🖼️", label: "Ảnh & Minh chứng" },
    { key: "khac",    icon: "📁", label: "Tài liệu khác" }
  ];

  function esc(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function normTxt(s) {
    return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  function fmtNum(n) {
    return (Number(n) || 0).toLocaleString("vi-VN");
  }

  function moneyWords(amount) {
    return (window.GDNN_WORKFLOW && window.GDNN_WORKFLOW.numberToVietnameseWords)
      ? window.GDNN_WORKFLOW.numberToVietnameseWords(amount)
      : `${fmtNum(amount)} đồng chẵn./.`;
  }

  // =========================================================================
  // 1. THÔNG BÁO CƠ QUAN (BAN GIÁM ĐỐC / TỔ CHUYÊN MÔN / HOẠT ĐỘNG CƠ QUAN)
  // =========================================================================
  function canPostAgencyNotice(user) {
    if (!user) return true;
    return ["admin", "giam_doc", "pho_giam_doc", "to_truong", "to_pho", "giao_vu", "ke_toan", "ban_tuyen_sinh"].includes(String(user.role || "").toLowerCase());
  }

  // CHỈ Admin và Ban Giám đốc (Giám đốc + 2 Phó Giám đốc) mới có quyền XÓA Thông báo cơ quan
  function canDeleteAgencyNotice(user) {
    if (!user) return true;
    return ["admin", "giam_doc", "pho_giam_doc"].includes(String(user.role || "").toLowerCase());
  }

  function isAgencyNoticeOwner(user, notice) {
    if (!user || !notice) return false;
    const uk = String(user.username || "").toLowerCase();
    const fn = String(user.fullName || "").trim().toLowerCase();
    return (uk && String(notice.authorKey || "").toLowerCase() === uk) ||
           (fn && String(notice.authorName || "").trim().toLowerCase() === fn);
  }

  function canRecallAgencyNotice(user, notice) {
    if (!user || !notice) return false;
    if (canDeleteAgencyNotice(user)) return true;
    return canPostAgencyNotice(user) && isAgencyNoticeOwner(user, notice);
  }

  function ensureAgencyNotices(yearObj) {
    if (!yearObj) return [];
    if (!Array.isArray(yearObj.agencyNotices)) yearObj.agencyNotices = [];
    return yearObj.agencyNotices;
  }

  function createOrUpdateAgencyNotice(yearObj, payload = {}, user = null) {
    const list = ensureAgencyNotices(yearObj);
    const nowStr = new Date().toLocaleString("vi-VN");
    const ownerKey = (user && (user.username || user.fullName)) || "admin";
    if (payload.id) {
      const ex = list.find(x => x.id === payload.id);
      if (ex) {
        ex.title = String(payload.title || ex.title).trim();
        ex.category = NOTICE_CATEGORIES[payload.category] ? payload.category : ex.category;
        ex.content = String(payload.content !== undefined ? payload.content : ex.content).trim();
        if (payload.summary !== undefined) ex.summary = String(payload.summary || "").trim();
        if (Array.isArray(payload.targetDepts)) ex.targetDepts = payload.targetDepts.slice();
        ex.pinned = Boolean(payload.pinned);
        ex.issuerUnit = String(payload.issuerUnit || ex.issuerUnit || "Ban Giám đốc Trung tâm").trim();
        if (payload.fileName !== undefined) ex.fileName = payload.fileName;
        if (payload.fileSize !== undefined) ex.fileSize = payload.fileSize;
        if (payload.fileMime !== undefined) ex.fileMime = payload.fileMime;
        if (payload.hasBlob !== undefined) ex.hasBlob = payload.hasBlob;
        ex.status = "active";
        ex.recalledAt = "";
        ex.recalledBy = "";
        ex.republishedAt = nowStr;
        ex.updatedAt = nowStr;
        ex._updatedAt = new Date().toISOString();
        return ex;
      }
    }
    const rec = {
      id: "ANC-" + Date.now() + "-" + Math.floor(Math.random() * 999),
      title: String(payload.title || "Thông báo chung cơ quan").trim(),
      category: NOTICE_CATEGORIES[payload.category] ? payload.category : "chidao",
      summary: String(payload.summary || "").trim(),
      targetDepts: Array.isArray(payload.targetDepts) ? payload.targetDepts.slice() : [],
      content: String(payload.content || "").trim(),
      pinned: Boolean(payload.pinned),
      issuerUnit: String(payload.issuerUnit || "Ban Giám đốc Trung tâm").trim(),
      authorName: (user && user.fullName) || payload.authorName || "Ban Lãnh đạo",
      authorRole: payload.authorRole || "Quản trị viên",
      authorKey: String(ownerKey).toLowerCase(),
      fileName: payload.fileName || "",
      fileSize: payload.fileSize || "",
      fileMime: payload.fileMime || "",
      hasBlob: Boolean(payload.hasBlob),
      status: "active",
      recalledAt: "",
      recalledBy: "",
      createdAt: nowStr,
      updatedAt: nowStr,
      _updatedAt: new Date().toISOString(),
      readBy: { [String(ownerKey).toLowerCase()]: nowStr }
    };
    list.unshift(rec);
    return rec;
  }

  function markAgencyNoticeRead(yearObj, id, user) {
    const list = ensureAgencyNotices(yearObj);
    const rec = list.find(x => x.id === id);
    if (!rec) return false;
    if (!rec.readBy || typeof rec.readBy !== "object") rec.readBy = {};
    const k = String((user && (user.username || user.fullName)) || "guest").toLowerCase();
    if (!rec.readBy[k]) {
      rec.readBy[k] = new Date().toLocaleString("vi-VN");
      return true;
    }
    return false;
  }

  function recallAgencyNotice(yearObj, id, user) {
    const list = ensureAgencyNotices(yearObj);
    const rec = list.find(x => x.id === id);
    if (!rec) return null;
    rec.status = "recalled";
    rec.pinned = false;
    rec.recalledAt = new Date().toLocaleString("vi-VN");
    rec.recalledBy = (user && user.fullName) || (user && user.username) || "Người đăng";
    rec._updatedAt = new Date().toISOString();
    return rec;
  }

  function republishAgencyNotice(yearObj, id, user) {
    const list = ensureAgencyNotices(yearObj);
    const rec = list.find(x => x.id === id);
    if (!rec) return null;
    const nowStr = new Date().toLocaleString("vi-VN");
    rec.status = "active";
    rec.recalledAt = "";
    rec.recalledBy = "";
    rec.republishedAt = nowStr;
    rec.updatedAt = nowStr;
    rec._updatedAt = new Date().toISOString();
    return rec;
  }

  function countUnreadAgencyNotices(yearObj, user) {
    const list = ensureAgencyNotices(yearObj);
    const k = String((user && (user.username || user.fullName)) || "guest").toLowerCase();
    return list.filter(n => n.status !== "recalled" && !(n.readBy && n.readBy[k])).length;
  }

  function renderAgencyNoticeWordHtml(settings, notice) {
    const cq = String((settings && settings.coQuanChuQuan) || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const dv = String((settings && settings.tenDonVi) || "TRUNG TÂM GDNN - GDTX HOÀI ÂN").toUpperCase();
    const diaDanh = (settings && settings.diaDanhKy) || "Hoài Ân";
    const catMeta = NOTICE_CATEGORIES[notice.category] || NOTICE_CATEGORIES.chidao;
    const paras = String(notice.content || "").split(/\r?\n/).filter(l => l.trim()).map(l => `<p style="text-indent:24pt;margin:4pt 0;line-height:1.45;">${esc(l)}</p>`).join("");
    return `
      <table class="no-border" style="width:100%;text-align:center;margin-bottom:8pt;">
        <tr>
          <td style="width:45%;"><div>${esc(cq)}</div><div><b><u>${esc(dv)}</u></b></div></td>
          <td style="width:55%;"><div><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b></div><div><b><u>Độc lập - Tự do - Hạnh phúc</u></b></div><div style="font-style:italic;margin-top:4pt;">${esc(diaDanh)}, ${esc(notice.createdAt || "")}</div></td>
        </tr>
      </table>
      <h2 style="text-align:center;font-size:14.5pt;font-weight:bold;margin:10pt 0 3pt 0;">THÔNG BÁO</h2>
      <div style="text-align:center;font-weight:bold;font-size:12.5pt;margin-bottom:4pt;">${esc(notice.title)}</div>
      <div style="text-align:center;font-style:italic;margin-bottom:10pt;">(${esc(catMeta.label)} — ${esc(notice.issuerUnit || dv)})</div>
      ${paras || "<p>(Nội dung thông báo xem trong tệp đính kèm)</p>"}
      ${notice.fileName ? `<p style="margin-top:8pt;font-style:italic;"><b>Tệp đính kèm:</b> ${esc(notice.fileName)} (${esc(notice.fileSize || "")})</p>` : ""}
      <table class="no-border" style="margin-top:18pt;">
        <tr>
          <td style="width:48%;font-size:10.5pt;"><b>Nơi nhận:</b><br/>- Toàn thể cán bộ, giáo viên, nhân viên;<br/>- Lưu: VT.</td>
          <td style="width:52%;text-align:center;"><b>${esc((notice.issuerUnit || "BAN GIÁM ĐỐC").toUpperCase())}</b><div style="height:44pt;"></div><b>${esc(notice.authorName || "")}</b></td>
        </tr>
      </table>`;
  }

  // =========================================================================
  // 2. THƯ VIỆN CÁ NHÂN — BẢO MẬT TUYỆT ĐỐI RIÊNG TỪNG TÀI KHOẢN!
  // =========================================================================
  function getUserVaultKey(user) {
    if (!user) return "guest";
    return String(user.username || user.fullName || "guest").trim().toLowerCase();
  }

  function ensurePersonalVault(yearObj, user) {
    if (!yearObj) return { folders: DEFAULT_PERSONAL_FOLDERS.slice(), files: [] };
    if (!yearObj.personalVaults || typeof yearObj.personalVaults !== "object") yearObj.personalVaults = {};
    const uk = getUserVaultKey(user);
    if (!yearObj.personalVaults[uk]) {
      yearObj.personalVaults[uk] = {
        ownerUsername: uk,
        ownerFullName: (user && user.fullName) || "Cá nhân",
        folders: DEFAULT_PERSONAL_FOLDERS.map(f => Object.assign({}, f)),
        files: []
      };
    }
    const v = yearObj.personalVaults[uk];
    if (!Array.isArray(v.folders) || !v.folders.length) v.folders = DEFAULT_PERSONAL_FOLDERS.map(f => Object.assign({}, f));
    if (!Array.isArray(v.files)) v.files = [];
    return v;
  }

  function addPersonalFolder(yearObj, user, label) {
    const clean = String(label || "").trim();
    if (!clean) return { ok: false, message: "Vui lòng nhập tên thư mục mới!" };
    const v = ensurePersonalVault(yearObj, user);
    const key = "f_" + Date.now();
    v.folders.push({ key, icon: "📂", label: clean, isCustom: true });
    v._updatedAt = new Date().toISOString();
    v._updatedBy = getUserVaultKey(user);
    return { ok: true, folder: { key, icon: "📂", label: clean } };
  }

  function deletePersonalFolder(yearObj, user, folderKey) {
    const v = ensurePersonalVault(yearObj, user);
    const f = v.folders.find(x => x.key === folderKey);
    if (!f || !f.isCustom) return { ok: false, message: "Chỉ xóa được thư mục do bạn tự tạo!" };
    v.files.forEach(doc => { if (doc.folderKey === folderKey) doc.folderKey = "khac"; });
    v.folders = v.folders.filter(x => x.key !== folderKey);
    v._updatedAt = new Date().toISOString();
    v._updatedBy = getUserVaultKey(user);
    return { ok: true };
  }

  // =========================================================================
  // 3. BỘ 06 MẪU PHIẾU CHUẨN CHO GIÁO VIÊN (3 PHỤ LỤC HỘI GIẢNG + 3 PHIẾU VIÊN CHỨC & CÔNG TÁC PHÍ)
  // =========================================================================
  const HOIGIANG_TEMPLATES = {
    pl1_lythuyet: {
      key: "pl1_lythuyet", title: "Phụ lục 1 — Phiếu đánh giá bài giảng Lý thuyết",
      shortTitle: "PHIẾU ĐÁNH GIÁ BÀI GIẢNG LÝ THUYẾT", subtitle: "",
      groups: [
        { roman: "I", name: "Chuẩn bị bài giảng", max: 15.0, items: [
          { tt: 1, text: "Hồ sơ bài giảng đúng và đủ theo quy định", max: 2.5 },
          { tt: 2, text: "Xác định đúng, đủ mục tiêu bài học.", max: 2.5 },
          { tt: 3, text: "Giáo án thể hiện đủ các bước lên lớp; có dự kiến các hoạt động người dạy, người học rõ ràng và phân bổ thời gian cho các nội dung hợp lý.", max: 5.0 },
          { tt: 4, text: "Xây dựng tiêu chí đánh giá kết quả học tập rõ ràng, lựa chọn phương pháp, thiết kế công cụ (câu hỏi tự luận, câu hỏi trắc nghiệm, ....), phương tiện (bảng biểu, ....) đánh giá phù hợp.", max: 2.5 },
          { tt: 5, text: "Chuẩn bị thiết bị, đồ dùng, phương tiện dạy học phù hợp với nội dung bài giảng.", max: 2.5 }
        ]},
        { roman: "II", name: "Năng lực sư phạm", max: 40.0, items: [
          { tt: 6, text: "Trang phục phù hợp; phong thái tự tin; phát âm đúng, diễn đạt rõ ràng, dễ hiểu.", max: 2.5 },
          { tt: 7, text: "Thông tin rõ ràng các mục tiêu bài học đến người học; đặt và chuyển tiếp vấn đề phù hợp, sinh động và sáng tạo.", max: 5.0 },
          { tt: 8, text: "Bao quát lớp học và xử lý tình huống sư phạm phù hợp", max: 5.0 },
          { tt: 9, text: "Áp dụng phương pháp dạy học linh hoạt, sáng tạo để phát huy tính tích cực, chủ động của người học.", max: 15.0 },
          { tt: 10, text: "Sử dụng thiết bị, dụng cụ, đồ dùng dạy học sáng tạo, hiệu quả phù hợp với nội dung và phương pháp dạy học.", max: 5.0 },
          { tt: 11, text: "Kết hợp dạy học với giáo dục phẩm chất và đạo đức nghề nghiệp, phát triển năng lực sáng tạo của người học", max: 2.5 },
          { tt: 12, text: "Thực hiện đúng, đủ các bước lên lớp theo giáo án.", max: 2.5 },
          { tt: 13, text: "Trình bày bảng hợp lý, chữ viết bảng rõ ràng.", max: 2.5 }
        ]},
        { roman: "III", name: "Năng lực chuyên môn", max: 30.0, items: [
          { tt: 14, text: "Lựa chọn nội dung và thiết kế nhiệm vụ học tập phù hợp với mục tiêu và gắn với thực tiễn nghề nghiệp", max: 5.0 },
          { tt: 15, text: "Nội dung kiến thức chuyên môn chính xác, cập nhật kiến thức mới, gắn kiến thức chuyên môn với thực tiễn nghề nghiệp", max: 15.0 },
          { tt: 16, text: "Cấu trúc bài giảng logic, khoa học.", max: 10.0 }
        ]},
        { roman: "IV", name: "Đánh giá kết quả người học", max: 10.0, items: [
          { tt: 17, text: "Thông tin rõ ràng các nhiệm vụ học tập và tiêu chí đánh giá đến người học", max: 2.5 },
          { tt: 18, text: "Đánh giá năng lực người học theo đúng tiêu chí đánh giá", max: 2.5 },
          { tt: 19, text: "Thông báo rõ ràng, chính xác và phản hồi tích cực kết quả đánh giá cho người học", max: 2.5 },
          { tt: 20, text: "Sử dụng kết quả đánh giá để hỗ trợ và hướng dẫn người học hoàn thiện năng lực", max: 2.5 }
        ]},
        { roman: "V", name: "Thời gian thực hiện bài giảng", max: 5.0, isTimeGroup: true, items: [
          { tt: 21, text: "Đúng giờ, sớm, muộn ≤ 1 phút", max: 5.0 },
          { tt: 22, text: "Sớm, muộn > 1 phút đến ≤ 3 phút", max: 2.5 },
          { tt: 23, text: "Sớm, muộn > 3 phút đến ≤ 5 phút", max: 0.0 },
          { tt: 24, text: "Sớm, muộn > 5 phút: không xếp loại bài giảng", max: 0.0, isDisqualify: true }
        ]}
      ],
      rules: {
        gioi: [1, 3, 7, 8, 9, 10, 11, 14, 15, 16, 17, 19, 21],
        kha:  [1, 3, 7, 9, 10, 11, 14, 15, 16, 19],
        dat:  [1, 3, 9, 10, 11, 15]
      }
    },
    pl2_thuchanh: {
      key: "pl2_thuchanh", title: "Phụ lục 2 — Phiếu đánh giá bài giảng Thực hành",
      shortTitle: "PHIẾU ĐÁNH GIÁ BÀI GIẢNG THỰC HÀNH", subtitle: "(Phần hướng dẫn ban đầu)",
      groups: [
        { roman: "I", name: "Chuẩn bị bài giảng", max: 15.0, items: [
          { tt: 1, text: "Hồ sơ bài giảng đúng và đủ theo quy định", max: 2.5 },
          { tt: 2, text: "Xác định đúng và đủ mục tiêu học tập", max: 2.5 },
          { tt: 3, text: "Giáo án thể hiện đủ các bước lên lớp, có dự kiến các hoạt động của người dạy, người học và phân bổ thời gian cho từng nội dung phù hợp", max: 5.0 },
          { tt: 4, text: "Chuẩn bị thiết bị, dụng cụ, vật tư, nguyên, nhiên, vật liệu, đồ dùng dạy học phù hợp với nội dung bài giảng: có phiếu hướng dẫn luyện tập, đảm bảo hình thành kỹ năng cho người học", max: 5.0 }
        ]},
        { roman: "II", name: "Năng lực sư phạm", max: 45.0, items: [
          { tt: 5, text: "Trang phục phù hợp; phong thái tự tin: phát âm đúng, diễn đạt rõ ràng, dễ hiểu", max: 2.5 },
          { tt: 6, text: "Thông tin rõ ràng các mục tiêu bài học đến người học, đặt và chuyển tiếp các vấn đề phù hợp, sinh động và sáng tạo", max: 5.0 },
          { tt: 7, text: "Bao quát được lớp học và xử lý tình huống sư phạm phù hợp", max: 5.0 },
          { tt: 8, text: "Tổ chức khoa học quá trình hướng dẫn ban đầu", max: 5.0 },
          { tt: 9, text: "Áp dụng phương pháp dạy học linh hoạt, đổi mới, sáng tạo để phát huy tính tích cực, chủ động của người học.", max: 15.0 },
          { tt: 10, text: "Sử dụng thiết bị, dụng cụ, đồ dùng dạy học sáng tạo, hiệu quả, phù hợp với nội dung và phương pháp dạy học", max: 5.0 },
          { tt: 11, text: "Kết hợp hướng dẫn thực hành với giáo dục phẩm chất, đạo đức và tác phong nghề nghiệp, phát triển năng lực sáng tạo của người học", max: 2.5 },
          { tt: 12, text: "Thực hiện đúng, đủ các bước lên lớp theo giáo án", max: 2.5 },
          { tt: 13, text: "Trình bày bảng hợp lý, chữ viết bảng rõ ràng.", max: 2.5 }
        ]},
        { roman: "III", name: "Năng lực chuyên môn", max: 35.0, items: [
          { tt: 14, text: "Lựa chọn nội dung và thiết kế nhiệm vụ học tập phù hợp với mục tiêu và gắn với thực tiễn nghề nghiệp", max: 5.0 },
          { tt: 15, text: "Lựa chọn đúng các bước, thao tác cần làm mẫu; trình tự các bước thực hành đảm bảo tính logic, khoa học, sát với thực tiễn nghề nghiệp", max: 8.0 },
          { tt: 16, text: "Thực hiện thao tác mẫu thuần thục, chuẩn xác; sản phẩm đạt yêu cầu", max: 10.0 },
          { tt: 17, text: "Phân tích được các sai hỏng thường gặp, biện pháp phòng tránh xử lý", max: 5.0 },
          { tt: 18, text: "Đảm bảo an toàn cho người và thiết bị", max: 5.0 },
          { tt: 19, text: "Thực hiện tốt vệ sinh lao động", max: 2.0 }
        ]},
        { roman: "IV", name: "Thời gian thực hiện bài giảng", max: 5.0, isTimeGroup: true, items: [
          { tt: 20, text: "Đúng, sớm, muộn ≤ 1 phút.", max: 5.0 },
          { tt: 21, text: "Sớm, muộn > 1 phút đến ≤ 3 phút.", max: 2.5 },
          { tt: 22, text: "Sớm, muộn > 3 phút đến ≤ 5 phút.", max: 0.0 },
          { tt: 23, text: "Sớm, muộn > 5 phút bài giảng: không xếp loại bài giảng.", max: 0.0, isDisqualify: true }
        ]}
      ],
      rules: {
        gioi: [1, 3, 4, 6, 7, 9, 10, 11, 15, 16, 17, 18, 20],
        kha:  [1, 3, 4, 6, 9, 10, 11, 15, 16, 18],
        dat:  [1, 3, 4, 6, 10, 11, 15, 18]
      }
    },
    pl3_tichhop: {
      key: "pl3_tichhop", title: "Phụ lục 3 — Phiếu đánh giá bài giảng Tích hợp",
      shortTitle: "PHIẾU ĐÁNH GIÁ BÀI GIẢNG TÍCH HỢP", subtitle: "",
      groups: [
        { roman: "I", name: "Chuẩn bị bài giảng", max: 15.0, items: [
          { tt: 1, text: "Hồ sơ bài giảng đúng và đủ theo quy định", max: 2.5 },
          { tt: 2, text: "Xác định đúng và đủ mục tiêu học tập", max: 2.5 },
          { tt: 3, text: "Giáo án thể hiện đủ các bước lên lớp, có dự kiến các hoạt động của người dạy, người học và phân bổ thời gian cho từng nội dung phù hợp", max: 2.5 },
          { tt: 4, text: "Xây dựng tiêu chí đánh giá kết quả học tập rõ ràng, đầy đủ; lựa chọn phương pháp, thiết kế công cụ (câu hỏi tự luận, câu hỏi trắc nghiệm,..), phương tiện (bảng biểu, phiếu bài tập..), đánh giá phù hợp", max: 2.5 },
          { tt: 5, text: "Chuẩn bị thiết bị, dụng cụ, vật tư, nguyên, nhiên, vật liệu, đồ dùng dạy học phù hợp với nội dung bài giảng.", max: 5.0 }
        ]},
        { roman: "II", name: "Năng lực sư phạm", max: 40.0, items: [
          { tt: 6, text: "Trang phục phù hợp; phong thái tự tin: phát âm đúng, diễn đạt rõ ràng, dễ hiểu", max: 2.5 },
          { tt: 7, text: "Thông tin rõ ràng các mục tiêu bài học đến người học, đặt và chuyển tiếp các vấn đề phù hợp, sinh động và sáng tạo", max: 5.0 },
          { tt: 8, text: "Bao quát được lớp học và xử lý tình huống sư phạm phù hợp", max: 2.5 },
          { tt: 9, text: "Tổ chức luyện tập phù hợp, đảm bảo hình thành năng lực cho người học", max: 2.5 },
          { tt: 10, text: "Áp dụng phương pháp dạy học linh hoạt, đổi mới, sáng tạo để phát huy tính tích cực, chủ động của người học.", max: 15.0 },
          { tt: 11, text: "Sử dụng thiết bị, dụng cụ, đồ dùng dạy học sáng tạo, hiệu quả, phù hợp với nội dung và phương pháp dạy học", max: 5.0 },
          { tt: 12, text: "Kết hợp dạy học với giáo dục phẩm chất, đạo đức và tác phong nghề nghiệp cho người học, phát triển năng lực sáng tạo của người học", max: 2.5 },
          { tt: 13, text: "Thực hiện đúng, đủ các bước lên lớp theo giáo án", max: 2.5 },
          { tt: 14, text: "Trình bày bảng hợp lý, chữ viết bảng rõ ràng", max: 2.5 }
        ]},
        { roman: "III", name: "Năng lực chuyên môn", max: 30.0, items: [
          { tt: 15, text: "Lựa chọn nội dung và thiết kế nhiệm vụ học tập phù hợp với mục tiêu và gắn với thực tiễn nghề nghiệp", max: 5.0 },
          { tt: 16, text: "Nội dung kiến thức chuyên môn chính xác; cập nhật kiến thức mới; gắn kiến thức chuyên môn với thực tiễn nghề nghiệp", max: 4.0 },
          { tt: 17, text: "Xác định trình tự các bước hướng dẫn và thao tác mẫu logic, khoa học sát với thực tiễn nghề nghiệp", max: 4.0 },
          { tt: 18, text: "Thực hiện thao tác mẫu thuần thục, chuẩn xác; sản phẩm đạt yêu cầu", max: 7.5 },
          { tt: 19, text: "Phân tích được các sai hỏng thường gặp, biện pháp phòng tránh xử lý", max: 5.0 },
          { tt: 20, text: "Đảm bảo an toàn cho người và thiết bị", max: 2.5 },
          { tt: 21, text: "Thực hiện tốt vệ sinh lao động", max: 2.0 }
        ]},
        { roman: "IV", name: "Đánh giá kết quả của người học", max: 10.0, items: [
          { tt: 22, text: "Thông tin rõ ràng các nhiệm vụ học tập và tiêu chí đánh giá đến người học", max: 2.5 },
          { tt: 23, text: "Đánh giá năng lực người học theo đúng tiêu chí đánh giá", max: 2.5 },
          { tt: 24, text: "Thông báo rõ ràng, chính xác và phản hồi tích cực kết quả đánh giá cho người học", max: 2.5 },
          { tt: 25, text: "Sử dụng kết quả đánh giá để hỗ trợ và hướng dẫn người học hoàn thiện năng lực", max: 2.5 }
        ]},
        { roman: "V", name: "Thời gian thực hiện bài giảng", max: 5.0, isTimeGroup: true, items: [
          { tt: 26, text: "Đúng, sớm, muộn ≤ 1 phút.", max: 5.0 },
          { tt: 27, text: "Sớm, muộn > 1 phút đến ≤ 3 phút.", max: 2.5 },
          { tt: 28, text: "Sớm, muộn > 3 phút đến ≤ 5 phút.", max: 0.0 },
          { tt: 29, text: "Sớm, muộn > 5 phút bài giảng: không xếp loại bài giảng.", max: 0.0, isDisqualify: true }
        ]}
      ],
      rules: {
        gioi: [1, 3, 5, 7, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 20, 24, 26],
        kha:  [1, 3, 5, 7, 8, 9, 10, 11, 12, 16, 17, 19, 20, 24],
        dat:  [1, 3, 5, 7, 10, 11, 16, 17, 20, 24]
      }
    }
  };

  function evaluateHoiGiangScores(tplKey, scoreMap = {}, over5Min = false) {
    const tpl = HOIGIANG_TEMPLATES[tplKey] || HOIGIANG_TEMPLATES.pl3_tichhop;
    let total = 0;
    const itemMax = {};
    tpl.groups.forEach(g => {
      g.items.forEach(it => {
        itemMax[it.tt] = it.max;
        const v = Number(scoreMap[it.tt] !== undefined ? scoreMap[it.tt] : 0);
        if (!isNaN(v)) total += v;
      });
    });
    total = Math.round(total * 10) / 10;
    const allMax = (arr) => arr.every(tt => Number(scoreMap[tt] || 0) >= Number(itemMax[tt] || 0) - 0.001);
    let rank = "Không đạt yêu cầu";
    let note = "";
    if (over5Min) {
      rank = "Không xếp loại (Lệch giờ > 5 phút)";
    } else if (total >= 80 && allMax(tpl.rules.gioi)) {
      rank = "Loại Giỏi";
    } else if (total >= 70 && allMax(tpl.rules.kha)) {
      rank = "Loại Khá";
      if (total >= 80) note = "Đủ ≥80đ nhưng có tiêu chí bắt buộc loại Giỏi chưa đạt tối đa.";
    } else if (total >= 50 && allMax(tpl.rules.dat)) {
      rank = "Đạt yêu cầu";
      if (total >= 70) note = "Đủ ≥70đ nhưng có tiêu chí bắt buộc loại Khá chưa đạt tối đa.";
    } else {
      rank = "Không đạt yêu cầu";
    }
    return { total, rank, note };
  }

  function renderHoiGiangTemplateHtml(settings, tplKey, meta = {}, scoreMap = {}, isBlank = false) {
    const tpl = HOIGIANG_TEMPLATES[tplKey] || HOIGIANG_TEMPLATES.pl3_tichhop;
    const dv = String((settings && settings.tenDonVi) || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").toUpperCase();
    const diaDanh = (settings && settings.diaDanhKy) || "Hoài Ân";
    const ev = isBlank ? { total: "", rank: "" } : evaluateHoiGiangScores(tplKey, scoreMap, !!meta.over5Min);

    const rowsHtml = tpl.groups.map(g => {
      const grpSum = isBlank ? "" : g.items.reduce((s, it) => s + Number(scoreMap[it.tt] || 0), 0).toFixed(1);
      return `
        <tr style="font-weight:bold;">
          <td style="text-align:center;">${g.roman}</td>
          <td>${esc(g.name)}</td>
          <td style="text-align:center;">${g.max.toFixed(1).replace(".", ",")}</td>
          <td style="text-align:center;border:1.5pt solid #000;">${isBlank ? "" : grpSum.replace(".", ",")}</td>
        </tr>
        ${g.items.map(it => {
          const sv = isBlank ? "" : (scoreMap[it.tt] !== undefined && scoreMap[it.tt] !== "" ? String(scoreMap[it.tt]).replace(".", ",") : "");
          return `<tr>
            <td style="text-align:center;">${it.tt}</td>
            <td style="${it.isDisqualify ? "font-weight:bold;font-style:italic;" : ""}">${esc(it.text)}</td>
            <td style="text-align:center;">${it.isDisqualify ? "" : it.max.toFixed(1).replace(".", ",")}</td>
            <td style="text-align:center;">${sv}</td>
          </tr>`;
        }).join("")}`;
    }).join("");

    const trackRows = Array.from({ length: 18 }, () => `<tr><td style="height:22pt;">&nbsp;</td><td>&nbsp;</td></tr>`).join("");
    return `
      <table class="no-border" style="width:100%;text-align:center;margin-bottom:6pt;">
        <tr>
          <td style="width:45%;"><b><u>${esc(dv)}</u></b></td>
          <td style="width:55%;"><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br/><b><u>Độc lập – Tự do – Hạnh phúc</u></b></td>
        </tr>
      </table>
      <h2 style="text-align:center;font-size:13.5pt;font-weight:bold;margin:6pt 0 2pt 0;">${esc(tpl.shortTitle)}</h2>
      ${tpl.subtitle ? `<div style="text-align:center;font-style:italic;margin-bottom:6pt;">${esc(tpl.subtitle)}</div>` : ""}
      <p style="margin:3pt 0;">Họ và tên nhà giáo: <b>${esc(meta.teacherName || "...................................................")}</b> &nbsp;&nbsp; Dạy môn: <b>${esc(meta.subject || ".............................................")}</b></p>
      <p style="margin:3pt 0;">Tên bài giảng: <b>${esc(meta.lessonName || "...........................................................................................................................")}</b></p>
      <p style="margin:3pt 0;">Ngày lên lớp: ${esc(meta.date || ".................../2026")} &nbsp;&nbsp; Buổi: ${esc(meta.session || "..............")} &nbsp;&nbsp; Lớp: <b>${esc(meta.maLop || "...................")}</b> &nbsp;&nbsp; Tiết theo chương trình: ${esc(meta.period || ".............")}</p>
      <p style="margin:3pt 0 8pt 0;">Họ và tên nhà giáo cùng dự: ${esc(meta.observers || "........................................................................................................")}</p>
      <table style="font-size:10.5pt;margin:4pt 0;">
        <thead><tr><th style="width:6%;">TT</th><th>Nội dung đánh giá</th><th style="width:11%;">Điểm chuẩn</th><th style="width:12%;">Điểm đánh giá</th></tr></thead>
        <tbody>
          ${rowsHtml}
          <tr style="font-weight:bold;">
            <td colspan="2" style="text-align:center;">Tổng điểm</td>
            <td style="text-align:center;">100</td>
            <td style="text-align:center;border:1.5pt solid #000;">${isBlank ? "" : String(ev.total).replace(".", ",")}</td>
          </tr>
          <tr>
            <td colspan="4"><b>Tổng điểm đánh giá (bằng chữ):</b> ${esc(meta.scoreWords || "....................................................")} &nbsp;&nbsp; <b>Xếp loại giờ giảng:</b> <b>${isBlank ? "................................" : esc(ev.rank)}</b></td>
          </tr>
        </tbody>
      </table>
      <div style="font-size:10.5pt;margin-top:6pt;line-height:1.45;">
        <b>*Quy định xếp loại:</b><br/>
        <b>1. Loại Giỏi:</b> Bài giảng đạt từ 80 điểm trở lên (Các tiêu chí đạt tối đa: ${tpl.rules.gioi.join(", ")})<br/>
        <b>2. Loại Khá:</b> Bài giảng đạt từ 70 điểm đến dưới 80 điểm (Các tiêu chí đạt tối đa: ${tpl.rules.kha.join(", ")})<br/>
        <b>3. Đạt yêu cầu:</b> Bài giảng đạt từ 50 điểm đến dưới 70 điểm (Các tiêu chí đạt tối đa: ${tpl.rules.dat.join(", ")})<br/>
        <b>4. Không đạt yêu cầu:</b> Các trường hợp còn lại.
      </div>
      <table class="no-border" style="margin-top:12pt;">
        <tr>
          <td style="width:45%;"></td>
          <td style="width:55%;text-align:center;">
            <i>${esc(diaDanh)}, ngày ...... tháng ...... năm 2026</i><br/>
            <b>Họ và tên, chữ ký người đánh giá</b><div style="height:44pt;"></div>
            <b>${esc(meta.evaluator || "..................................................")}</b>
          </td>
        </tr>
      </table>
      <div class="page-break"></div>
      <h3 style="text-align:center;font-size:12.5pt;font-weight:bold;margin:4pt 0 8pt 0;">THEO DÕI THỰC HIỆN BÀI GIẢNG</h3>
      <table style="font-size:10.5pt;">
        <thead><tr><th style="width:50%;">NỘI DUNG</th><th style="width:50%;">NHẬN XÉT</th></tr></thead>
        <tbody>${trackRows}</tbody>
      </table>
      <p style="margin-top:10pt;font-weight:bold;">NHẬN XÉT CHUNG:</p>
      <p style="border-bottom:1pt dotted #000;height:18pt;">${esc(meta.generalComment || "")}</p>
      <p style="border-bottom:1pt dotted #000;height:18pt;">&nbsp;</p>
      <p style="border-bottom:1pt dotted #000;height:18pt;">&nbsp;</p>`;
  }

  // 4. PHIẾU BỔ SUNG LÝ LỊCH VIÊN CHỨC (MẪU HS03-VC/BNV — TT 07/2019/TT-BNV — 2 TRANG CHUẨN)
  function renderPhieuBoSungLLVCHtml(settings, staff = {}, extra = {}) {
    const cq = String((settings && settings.coQuanChuQuan) || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const dv = (settings && settings.tenDonVi) || "Trung tâm GDNN-GDTX Hoài Ân";
    const diaDanh = (settings && settings.diaDanhKy) || "Hoài Ân";
    const giamDoc = (settings && settings.giamDoc) || "Nguyễn Thanh Trực";
    const fullName = String(extra.hoTen || staff.hoTen || "HUỲNH KHÁNH NHI").toUpperCase();
    const dob = extra.ngaySinh || staff.ngaySinh || "18/10/1990";
    const gender = extra.gioiTinh || staff.gioiTinh || "Nam";
    const addr = extra.noiO || staff.diaChi || "Thôn 9, xã An Lão, tỉnh Gia Lai";
    const chucDanh = extra.chucDanh || staff.chucVu || "Giáo viên";
    const kiemNhiem = extra.kiemNhiem || "Không";
    const cdnn = extra.cdnn || staff.ngachHang || "GV GDNN LT Hạng 3";
    const maSo = extra.maSo || staff.maNgach || "V.09.02.07";
    const bac = extra.bacLuong || staff.bacLuong || "2/9";
    const heSo = extra.heSoLuong || staff.heSoLuong || "2,67";
    const ngayHuong = extra.ngayHuong || staff.ngayHuongLuong || "01/07/2025";
    const tuThang = extra.tuThang || "01/2026";
    const denThang = extra.denThang || "12/2026";
    const giaDinh = extra.giaDinh || "Không thay đổi";

    return `
      <div style="text-align:right;font-size:10pt;font-style:italic;border-bottom:0.5pt solid #000;padding-bottom:2pt;margin-bottom:6pt;">Mẫu HS03-VC/BNV ban hành kèm theo Thông tư số 07/2019/TT-BNV ngày 01/6/2019 của Bộ trưởng Bộ Nội vụ</div>
      <table class="no-border" style="width:100%;font-size:11.5pt;margin-bottom:6pt;">
        <tr><td style="width:65%;">Cơ quan quản lý viên chức: <b>${esc(cq)}</b><br/>Đơn vị sử dụng viên chức: <b>${esc(dv)}</b></td><td style="width:35%;">Số hiệu viên chức: ${esc(staff.soHieuVC || "................")}</td></tr>
      </table>
      <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:6pt 0 2pt 0;">PHIẾU BỔ SUNG LÝ LỊCH VIÊN CHỨC</h2>
      <div style="text-align:center;font-style:italic;margin-bottom:8pt;">(Từ tháng/năm: <b>${esc(tuThang)}</b> đến tháng/năm: <b>${esc(denThang)}</b>)</div>
      <p style="margin:3pt 0;">1) Họ và tên khai sinh <i>(viết chữ in hoa)</i>: <b>${esc(fullName)}</b></p>
      <p style="margin:3pt 0;">2) Ngày tháng năm sinh: <b>${esc(dob)}</b> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Giới tính (Nam/nữ): <b>${esc(gender)}</b></p>
      <p style="margin:3pt 0;">3) Nơi ở hiện tại: ${esc(addr)}</p>
      <p style="margin:3pt 0;">4.1- Chức danh (chức vụ) công tác hiện tại: ${esc(chucDanh)}<br/>4.2- Chức danh (chức vụ) kiêm nhiệm: ${esc(kiemNhiem)}</p>
      <p style="margin:3pt 0;">5) Chức danh nghề nghiệp viên chức: <b>${esc(cdnn)}</b> &nbsp;&nbsp;&nbsp;&nbsp; Mã số: <b>${esc(maSo)}</b></p>
      <p style="margin:3pt 0;">6) Bậc lương: <b>${esc(bac)}</b> &nbsp; Hệ số: <b>${esc(heSo)}</b> &nbsp; Ngày hưởng: <b>${esc(ngayHuong)}</b> &nbsp; Phụ cấp chức danh: ........... &nbsp; Phụ cấp khác: ...........</p>
      <p style="margin:3pt 0 8pt 0;">7) Ngày vào Đảng Cộng sản Việt Nam: ......./......./........... &nbsp;&nbsp; Ngày chính thức: ......./......./...........</p>

      <div style="text-align:center;font-weight:bold;margin:6pt 0 3pt 0;">I. THAY ĐỔI VỀ CHỨC DANH, CHỨC VỤ, ĐƠN VỊ CÔNG TÁC</div>
      <table style="font-size:11pt;margin-bottom:8pt;">
        <thead><tr><th style="width:22%;">Từ tháng, năm đến tháng, năm</th><th>Chức danh, chức vụ được bổ nhiệm, bầu cử, điều động, miễn nhiệm, danh hiệu được phong tặng...</th></tr></thead>
        <tbody>
          <tr><td style="text-align:center;">${esc(tuThang)} – ${esc(denThang)}</td><td>${esc(extra.thayDoiCV || "Không")}</td></tr>
          <tr><td style="height:20pt;">&nbsp;</td><td>&nbsp;</td></tr>
        </tbody>
      </table>

      <div style="text-align:center;font-weight:bold;margin:6pt 0 3pt 0;">II. ĐÀO TẠO, BỒI DƯỠNG NÂNG CAO TRÌNH ĐỘ CHUYÊN MÔN</div>
      <table style="font-size:11pt;margin-bottom:8pt;">
        <thead><tr><th>Tên trường</th><th>Chuyên ngành đào tạo, bồi dưỡng</th><th style="width:18%;">Từ tháng, năm đến tháng, năm</th><th style="width:14%;">Hình thức</th><th style="width:16%;">Văn bằng, CC</th></tr></thead>
        <tbody>
          <tr><td style="height:22pt;">${esc(extra.daoTao || "")}</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
          <tr><td style="height:22pt;">&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
        </tbody>
      </table>
      <p style="margin:4pt 0;"><b>III. KHEN THƯỞNG</b> <i>(chỉ khai những phát sinh mới)</i>: ${esc(extra.khenThuong || "Không")}</p>
      <p style="margin:4pt 0;"><b>IV. KỶ LUẬT</b> <i>(chỉ khai những phát sinh mới)</i>: ${esc(extra.kyLuat || "Không")}</p>
      <div class="page-break"></div>
      <p style="margin:4pt 0;"><b>V. ĐI NƯỚC NGOÀI</b> <i>(từ 6 tháng trở lên)</i>: ${esc(extra.diNuocNgoai || "Không")}</p>
      <p style="margin:4pt 0;"><b>VI. TÌNH TRẠNG SỨC KHỎE</b> <i>(thời điểm hiện tại)</i>: ${esc(extra.sucKhoe || "Tốt")}</p>
      <p style="margin:4pt 0;"><b>VII. VỀ KINH TẾ BẢN THÂN</b> <i>(chỉ khai những phát sinh mới)</i>: ${esc(extra.kinhTe || "Không")}</p>
      <p style="margin:4pt 0;"><b>VIII. VỀ GIA ĐÌNH</b> <i>(kê khai những phát sinh mới về bố mẹ, vợ/chồng, các con, anh chị em ruột...)</i>:<br/>- ${esc(giaDinh)}</p>
      <p style="margin:6pt 0 14pt 0;"><b>IX. NHỮNG VẤN ĐỀ KHÁC CẦN BỔ SUNG:</b> ${esc(extra.vanDeKhac || "Không")}</p>
      <table class="no-border" style="margin-top:16pt;text-align:center;">
        <tr>
          <td style="width:48%;"><i>${esc(diaDanh)}, ngày ...... tháng ...... năm 2026</i><br/><b>Người khai bổ sung</b><br/><i>(Ký tên, ghi rõ họ tên)</i><div style="height:46pt;"></div><b>${esc(staff.hoTen || extra.hoTen || "")}</b></td>
          <td style="width:52%;"><i>${esc(diaDanh)}, ngày ...... tháng ...... năm 2026</i><br/><b>Thủ trưởng đơn vị sử dụng viên chức</b><br/><i>(Ký tên, đóng dấu)</i><div style="height:46pt;"></div><b>${esc(giamDoc)}</b></td>
        </tr>
      </table>`;
  }

  // 5. GIẤY ĐI ĐƯỜNG — MẪU SỐ C16-HD (1 TRANG A4 SẠCH GỌN, TỰ LẤY KẾ TOÁN TRƯỞNG & THỦ TRƯỞNG TỪ CÀI ĐẶT!)
  function renderGiayDiDuongHtml(settings, data = {}) {
    const dv = (settings && settings.tenDonVi) || "Trung tâm GDNN-GDTX Hoài Ân";
    const diaDanh = (settings && settings.diaDanhKy) || "Hoài Ân";
    const maQHNS = (settings && settings.maQHNS) || "1113225";
    const keToan = (settings && settings.keToan) || "Lê Thị Phước";
    const giamDoc = (settings && settings.giamDoc) || "Nguyễn Thanh Trực";
    const nguoiDi = data.hoTen || ".......................................................................";
    const chucVu = data.chucVu || "Giáo viên";
    const noiCongTac = data.noiCongTac || "Sở Giáo dục và Đào tạo tỉnh Gia Lai";
    return `
      <table class="no-border" style="width:100%;margin-bottom:6pt;">
        <tr>
          <td style="width:50%;vertical-align:top;font-size:11pt;"><b>Đơn vị: ${esc(dv)}</b><br/>Bộ phận: ${esc(data.boPhan || "Chuyên môn")}<br/>Mã QHNS: ${esc(maQHNS)}</td>
          <td style="width:50%;text-align:center;vertical-align:top;font-size:11pt;"><b>Mẫu số: C16-HD</b><br/><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br/><b><u>Độc lập - Tự do - Hạnh phúc</u></b></td>
        </tr>
      </table>
      <h2 style="text-align:center;font-size:14.5pt;font-weight:bold;margin:6pt 0 6pt 0;">GIẤY ĐI ĐƯỜNG</h2>
      <p style="margin:3pt 0;">Họ và tên: <b>${esc(nguoiDi)}</b> &nbsp;&nbsp;&nbsp;&nbsp; Chức vụ: <b>${esc(chucVu)}</b></p>
      <p style="margin:3pt 0;">Được cử đi công tác tại: <b>${esc(noiCongTac)}</b></p>
      <p style="margin:3pt 0;">Theo công lệnh (hoặc giấy giới thiệu) số: ${esc(data.soCongLenh || "...........")} ngày ....... tháng ....... năm 2026</p>
      <p style="margin:3pt 0 6pt 0;">Từ ngày ${esc(data.tuNgay || "....../....../2026")} đến ngày ${esc(data.denNgay || "....../....../2026")}</p>
      <table class="no-border" style="width:100%;margin-bottom:6pt;">
        <tr>
          <td style="width:48%;font-size:11pt;"><b>Tiền ứng trước</b><br/>- Lương: .............................. đ<br/>- Công tác phí: .................... đ<br/>- Cộng: ................................ đ</td>
          <td style="width:52%;text-align:center;"><i>${esc(diaDanh)}, ngày ...... tháng ...... năm 2026</i><br/><b>THỦ TRƯỞNG ĐƠN VỊ</b><div style="height:36pt;"></div><b>${esc(giamDoc)}</b></td>
        </tr>
      </table>
      <table style="font-size:10.5pt;margin:6pt 0;">
        <thead>
          <tr><th style="width:22%;">Nơi đi / Nơi đến</th><th style="width:12%;">Ngày</th><th style="width:15%;">Phương tiện sử dụng</th><th style="width:11%;">Số ngày công tác</th><th style="width:14%;">Lý do lưu trú</th><th style="width:26%;">Chứng nhận của cơ quan nơi công tác</th></tr>
          <tr><td style="text-align:center;">A</td><td style="text-align:center;">1</td><td style="text-align:center;">2</td><td style="text-align:center;">3</td><td style="text-align:center;">4</td><td style="text-align:center;">B</td></tr>
        </thead>
        <tbody>
          <tr><td style="height:24pt;">Nơi đi: ${esc(data.noiDi || "")}</td><td></td><td></td><td></td><td></td><td></td></tr>
          <tr><td style="height:24pt;">Nơi đến: ${esc(noiCongTac)}</td><td></td><td></td><td></td><td></td><td></td></tr>
          <tr><td style="height:24pt;">Nơi đi:</td><td></td><td></td><td></td><td></td><td></td></tr>
          <tr><td style="height:24pt;">Nơi đến:</td><td></td><td></td><td></td><td></td><td></td></tr>
        </tbody>
      </table>
      <div style="font-size:10.5pt;line-height:1.45;margin:5pt 0;">
        1- Tiền vé tàu, xe, máy bay (Khoán / Thực tế): .......................................................................<br/>
        2- Tiền thuê phương tiện đi lại (Khoán / Thực tế): .................................................................<br/>
        3- Phụ cấp lưu trú: ............................................................................................................ đ<br/>
        4- Tiền phòng ở (Khoán / Thực tế): ........................................................................................
      </div>
      <table class="no-border" style="margin-top:8pt;text-align:center;font-size:11pt;">
        <tr>
          <td style="width:33%;"><b>Duyệt</b><br/><i>Thời gian lưu trú hưởng PC: ..... ngày</i><br/><b>NGƯỜI ĐI CÔNG TÁC</b><div style="height:38pt;"></div><b>${esc(data.hoTen || "")}</b></td>
          <td style="width:33%;"><b>&nbsp;</b><br/>&nbsp;<br/><b>KẾ TOÁN TRƯỞNG</b><div style="height:38pt;"></div><b>${esc(keToan)}</b></td>
          <td style="width:34%;"><i>Ngày ... tháng ... năm 2026</i><br/><b>Duyệt số tiền thanh toán: ............. đ</b><br/><b>THỦ TRƯỞNG ĐƠN VỊ</b><div style="height:38pt;"></div><b>${esc(giamDoc)}</b></td>
        </tr>
      </table>`;
  }

  // 6. GIẤY ĐỀ NGHỊ THANH TOÁN CÔNG TÁC PHÍ (TỰ BÁO CÔNG TÁC PHÍ — TỰ TÍNH TOÁN CHÍNH XÁC 100%!)
  function calcCongTacPhi(d = {}) {
    const soNguoi = Math.max(1, Number(d.soNguoi || 1));
    const km = Math.max(0, Number(d.km || 0));
    const dgKm = Math.max(0, Number(d.dgKm !== undefined ? d.dgKm : 1500));
    const soNgay = Math.max(0, Number(d.soNgay || 0));
    const dgNgay = Math.max(0, Number(d.dgNgay !== undefined ? d.dgNgay : 300000));
    const soDem = Math.max(0, Number(d.soDem || 0));
    const dgDem = Math.max(0, Number(d.dgDem !== undefined ? d.dgDem : 300000));
    const tienXe = Math.round(km * 2 * dgKm * soNguoi);
    const tienLuuTru = Math.round(soNgay * dgNgay * soNguoi);
    const tienPhong = Math.round(soDem * dgDem * soNguoi);
    const tong = tienXe + tienLuuTru + tienPhong;
    return { soNguoi, km, dgKm, soNgay, dgNgay, soDem, dgDem, tienXe, tienLuuTru, tienPhong, tong };
  }

  function renderTuBaoCongTacPhiHtml(settings, d = {}) {
    const cq = String((settings && settings.coQuanChuQuan) || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const dvUpper = String((settings && settings.tenDonVi) || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").toUpperCase();
    const dv = (settings && settings.tenDonVi) || "Trung tâm GDNN-GDTX Hoài Ân";
    const diaDanh = (settings && settings.diaDanhKy) || "Hoài Ân";
    const giamDoc = (settings && settings.giamDoc) || "Nguyễn Thanh Trực";
    const keToan = (settings && settings.keToan) || "Lê Thị Phước";
    const c = calcCongTacPhi(d);
    const nguoi = d.hoTen || "Huỳnh Khánh Nhi";
    const chucVu = d.chucVu || "Giáo viên";
    const danhSachNguoi = d.danhSachNguoi || nguoi;
    const noiDi = d.noiDi || "xã An Lão";
    const noiDen = d.noiDen || "Phường Quy Nhơn, tỉnh Gia Lai";
    const tuNgay = d.tuNgay || "14/10/2026";
    const denNgay = d.denNgay || "17/10/2026";
    const noiDung = d.noiDung || "Đi công tác chuyên môn theo kế hoạch của Sở Giáo dục và Đào tạo tỉnh Gia Lai";
    const GAP = `<div style="height:44pt;"></div>`;

    return `
      <table class="no-border" style="width:100%;text-align:center;margin-bottom:8pt;">
        <tr>
          <td style="width:45%;"><div>${esc(cq)}</div><div><b><u>${esc(dvUpper)}</u></b></div></td>
          <td style="width:55%;"><div><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b></div><div><b><u>Độc lập - Tự do - Hạnh phúc</u></b></div></td>
        </tr>
      </table>
      <h2 style="text-align:center;font-size:14pt;font-weight:bold;margin:8pt 0 6pt 0;">GIẤY ĐỀ NGHỊ<br/>THANH TOÁN CÔNG TÁC PHÍ</h2>
      <p style="margin:3pt 0 6pt 36pt;"><b>Kính gửi:</b> - Lãnh đạo ${esc(dv)}<br/>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Bộ phận tài vụ ${esc(dv)}</p>
      <p style="text-indent:24pt;margin:3pt 0;">Tôi tên: <b>${esc(nguoi)}</b> &nbsp;&nbsp;&nbsp;&nbsp; Chức vụ: ${esc(chucVu)}</p>
      <p style="text-indent:24pt;margin:3pt 0;">Đơn vị công tác: ${esc(dv)}</p>
      <p style="text-indent:24pt;margin:3pt 0;">Thời gian đi công tác: Từ ngày <b>${esc(tuNgay)}</b> đến ngày <b>${esc(denNgay)}</b></p>
      <p style="text-indent:24pt;margin:3pt 0;">Nơi công tác: <b>${esc(noiDen)}</b></p>
      <p style="text-indent:24pt;margin:3pt 0;">Nội dung công tác: ${esc(noiDung)}</p>
      <p style="text-indent:24pt;margin:5pt 0;">Căn cứ theo Quy chế chi tiêu nội bộ, tôi đề nghị Trung tâm thanh toán tiền công tác phí cho <b>${c.soNguoi} người</b> (${esc(danhSachNguoi)}) như sau:</p>
      <p style="margin:4pt 0 4pt 16pt;"><b>1. Tiền tàu xe:</b><br/>Tiền tàu xe từ ${esc(noiDi)} đến ${esc(noiDen)} và ngược lại: ${c.km} km × 2 lượt (vòng) × ${fmtNum(c.dgKm)} đồng/km × ${c.soNguoi} người = <b>${fmtNum(c.tienXe)} đồng</b></p>
      <p style="margin:4pt 0 4pt 16pt;"><b>2. Tiền lưu trú:</b><br/>${String(c.soNgay).replace(".", ",")} ngày × ${fmtNum(c.dgNgay)} đồng/ngày × ${c.soNguoi} người = <b>${fmtNum(c.tienLuuTru)} đồng</b></p>
      <p style="margin:4pt 0 6pt 16pt;"><b>3. Tiền thuê phòng nghỉ:</b><br/>${c.soDem} đêm × ${fmtNum(c.dgDem)} đồng/đêm × ${c.soNguoi} người = <b>${fmtNum(c.tienPhong)} đồng</b></p>
      <p style="text-indent:24pt;margin:6pt 0;font-size:12.5pt;"><b>Tổng cộng: ${fmtNum(c.tong)} đồng</b></p>
      <p style="text-indent:24pt;margin:3pt 0;"><i>(Số tiền bằng chữ: <b>${esc(moneyWords(c.tong))}</b>)</i></p>
      <p style="text-indent:24pt;margin:6pt 0;">Tôi kính đề nghị Trung tâm thanh toán công tác phí như tự báo trên./.</p>
      <div style="text-align:right;font-style:italic;margin:6pt 0;">${esc(diaDanh)}, ngày ...... tháng ...... năm 2026</div>
      <table class="no-border" style="margin-top:8pt;text-align:center;">
        <tr>
          <td style="width:33%;"><b>Lãnh đạo duyệt</b>${GAP}<b>${esc(giamDoc)}</b></td>
          <td style="width:33%;"><b>Kế toán</b>${GAP}<b>${esc(keToan)}</b></td>
          <td style="width:34%;"><b>Người tự báo</b>${GAP}<b>${esc(nguoi)}</b></td>
        </tr>
      </table>`;
  }

  // =========================================================================
  // 4. ĐỘNG CƠ ĐỐI SOÁT TỰ ĐỘNG: (A) KHĐT <-> PPCT & (B) PPCT <-> GIÁO ÁN / GIÁO TRÌNH
  // =========================================================================
  function auditKHDTvsPPCT(sourceMods, plan) {
    const baseMods = (plan && Array.isArray(plan.modulesSnapshot) && plan.modulesSnapshot.length)
      ? plan.modulesSnapshot
      : ((Array.isArray(sourceMods) && sourceMods.length) ? sourceMods : []);
    const isTwoShift = Boolean(plan && (plan.mode === "2gv_2ca_song_song" || plan.mode === "2gv_2ca_chia_md"));
    const rows = (plan && plan.rows) || [];
    const results = [];
    let mismatchCnt = 0;

    baseMods.forEach((m, mi) => {
      const mCode = m.ma || `MĐ${String(mi + 1).padStart(2, "0")}`;
      const khLT = (m.items || []).reduce((s, it) => s + Number(it.lt || 0), 0);
      const khTH1 = (m.items || []).reduce((s, it) => s + Number(it.th || 0), 0);
      const khKT1 = (m.items || []).reduce((s, it) => s + Number(it.ktdk || 0), 0);
      const khKTMD = (m.items || []).reduce((s, it) => s + Number(it.ktmd || 0), 0);
      const khTotal = khLT + (isTwoShift ? (khTH1 * 2 + khKT1 * 2) : (khTH1 + khKT1)) + khKTMD;

      const mRows = rows.filter(r => !r.isModuleHeader && (r.modCode === mCode || r.modIdx === mi));
      const pLT = mRows.reduce((s, r) => s + Number(r.lt || 0), 0);
      const pTH = mRows.reduce((s, r) => s + Number(r.thN1 || 0) + Number(r.thN2 || 0), 0);
      const pKT = mRows.reduce((s, r) => s + Number(r.ktN1 || 0) + Number(r.ktN2 || 0), 0);
      const pKTMD = mRows.reduce((s, r) => s + Number(r.ktmd || 0), 0);
      const pTotal = pLT + pTH + pKT + pKTMD;

      const expTH = isTwoShift ? khTH1 * 2 : khTH1;
      const expKT = isTwoShift ? khKT1 * 2 : khKT1;
      const ok = (pLT === khLT && pTH === expTH && pKT === expKT && pKTMD === khKTMD && pTotal === khTotal);
      if (!ok) mismatchCnt++;

      results.push({
        modCode: mCode, modName: m.ten || mCode,
        khLT, khTH: expTH, khKT: expKT, khKTMD, khTotal,
        pLT, pTH, pKT, pKTMD, pTotal,
        diff: pTotal - khTotal,
        ok
      });
    });

    const khSum = results.reduce((s, r) => s + r.khTotal, 0);
    const pSum = results.reduce((s, r) => s + r.pTotal, 0);
    const gvSum = (plan && plan.teacherHours) ? (Number(plan.teacherHours.gv1 || 0) + Number(plan.teacherHours.gv2 || 0)) : pSum;
    const gvMatch = gvSum === pSum;
    if (!gvMatch) mismatchCnt++;

    return {
      allOk: mismatchCnt === 0 && khSum === pSum,
      mismatchCnt,
      khSum,
      pSum,
      gvSum,
      gvMatch,
      daysOk: plan ? plan.totalDays === 60 : false,
      totalDays: plan ? plan.totalDays : 0,
      rows: results
    };
  }

  function auditPPCTvsLessons(ppctLessons = [], gaList = [], textbookFiles = []) {
    const list = Array.isArray(ppctLessons) ? ppctLessons : [];
    const gas = Array.isArray(gaList) ? gaList : [];
    const tbs = Array.isArray(textbookFiles) ? textbookFiles : [];

    const items = list.map((b, idx) => {
      const targetHrs = Number(b.lt || 0) + Number(b.th || 0);
      const targetMin = targetHrs * 60;
      const bKey = normTxt(b.ten);
      const matchedGa = gas.find(g => {
        const gKey = normTxt(g.tenBai);
        return (g.moDun === b.ma && String(g.soGiaoAn).padStart(2, "0") === String(b.so).padStart(2, "0"))
          || (bKey && gKey && (gKey.includes(bKey.slice(0, 18)) || bKey.includes(gKey.slice(0, 18))));
      });
      const hasTextbook = tbs.some(tb => {
        const tm = normTxt(`${tb.moDun || ""} ${tb.tenFile || ""}`);
        const num = (String(b.ma || "").match(/\d+/) || [""])[0];
        return tm.includes("toan khoa") || (num && tm.includes(String(parseInt(num, 10))));
      });

      let status = "missing_ga"; // "ok" | "mismatch" | "missing_ga"
      let issue = "Chưa soạn Giáo án";
      let actualHrs = 0, actualMin = 0;
      if (matchedGa) {
        actualHrs = Number(matchedGa.thoiLuongGio || 0);
        actualMin = window.GDNN_WORKFLOW ? window.GDNN_WORKFLOW.calcLessonPlanMinutes(matchedGa) : (actualHrs * 60);
        const hrOk = Math.abs(actualHrs - targetHrs) < 0.01;
        const minOk = Math.abs(actualMin - targetMin) <= 15;
        const dateOk = !b.ngay || b.ngay === "Theo PPCT" || String(matchedGa.ngayThucHien || "").includes(String(b.ngay).slice(0, 5));
        if (hrOk && minOk && dateOk) {
          status = "ok";
          issue = "Khớp 100% PPCT & thời lượng";
        } else {
          status = "mismatch";
          const errs = [];
          if (!hrOk) errs.push(`Lệch số giờ (GA: ${actualHrs}h ≠ PPCT: ${targetHrs}h)`);
          if (!minOk) errs.push(`Lệch tổng phút (${actualMin}p ≠ ${targetMin}p)`);
          if (!dateOk) errs.push(`Lệch ngày dạy (${matchedGa.ngayThucHien || "—"} ≠ ${b.ngay})`);
          issue = errs.join(" • ");
        }
      }
      return {
        idx: idx + 1, ma: b.ma, so: b.so, ten: b.ten,
        lt: Number(b.lt || 0), th: Number(b.th || 0), targetHrs, targetMin, ngay: b.ngay || "",
        matchedGaId: matchedGa ? matchedGa.id : "",
        actualHrs, actualMin, hasTextbook, status, issue
      };
    });

    const okCnt = items.filter(x => x.status === "ok").length;
    const mismatchCnt = items.filter(x => x.status === "mismatch").length;
    const missingCnt = items.filter(x => x.status === "missing_ga").length;
    return {
      total: items.length,
      okCnt,
      mismatchCnt,
      missingCnt,
      allMatched: items.length > 0 && mismatchCnt === 0 && missingCnt === 0,
      items
    };
  }

  return {
    NOTICE_CATEGORIES,
    NOTICE_TARGET_DEPTS,
    resolveNoticeTargetDepts,
    extractNoticeSummary,
    DEFAULT_PERSONAL_FOLDERS,
    HOIGIANG_TEMPLATES,
    canPostAgencyNotice,
    canDeleteAgencyNotice,
    isAgencyNoticeOwner,
    canRecallAgencyNotice,
    ensureAgencyNotices,
    createOrUpdateAgencyNotice,
    recallAgencyNotice,
    republishAgencyNotice,
    markAgencyNoticeRead,
    countUnreadAgencyNotices,
    renderAgencyNoticeWordHtml,
    getUserVaultKey,
    ensurePersonalVault,
    addPersonalFolder,
    deletePersonalFolder,
    evaluateHoiGiangScores,
    renderHoiGiangTemplateHtml,
    renderPhieuBoSungLLVCHtml,
    renderGiayDiDuongHtml,
    calcCongTacPhi,
    renderTuBaoCongTacPhiHtml,
    auditKHDTvsPPCT,
    auditPPCTvsLessons
  };
})();
