// Mô-đun Cây thư mục Thư viện Quản lý Sổ sách & Quy trình Trình ký tuần tự chuẩn vnEdu (v3.5.0)
window.GDNN_LIBRARY = (function () {
  const DEMO_LEGACY_IDS = new Set(["LIB-2026-001", "LIB-2026-002", "LIB-2026-003"]);

  const STATUS_META = {
    cho_duyet:         { label: "Chờ Tổ CM duyệt & ký", badge: "badge-warn", icon: "⏳", step: 1 },
    da_duyet_to:       { label: "Tổ CM đã duyệt • Chờ Ban GĐ", badge: "badge-blue", icon: "🔄", step: 2 },
    da_duyet_hoan_tat: { label: "Đã duyệt & Ký số hoàn tất", badge: "badge-ok", icon: "✅", step: 3 },
    yeu_cau_sua:       { label: "Trả lại • Yêu cầu chỉnh sửa", badge: "badge-err", icon: "↩️", step: 0 }
  };

  const TARGET_ROLES = [
    { key: "to_truong", label: "Tổ trưởng Tổ chuyên môn (Luồng chuẩn vnEdu: GV → Tổ CM → Ban GĐ)" },
    { key: "to_pho", label: "Tổ phó Tổ chuyên môn (Kiểm duyệt cấp Tổ → Ban GĐ)" },
    { key: "pho_giam_doc", label: "Phó Giám đốc (Trình trực tiếp Quản lý Đào tạo)" },
    { key: "giam_doc", label: "Giám đốc Trung tâm (Trình trực tiếp Ban hành)" }
  ];

  const DOC_CATEGORIES = [
    "Sổ sách GV (6 file + 3 Sổ)",
    "Giáo án & Ký số",
    "Hồ sơ Kết thúc lớp",
    "Bảng Điểm / Chấm công / VPP",
    "Ngân hàng Đề kiểm tra",
    "Hồ sơ Mở lớp / Tài liệu khác"
  ];

  function naturalCmp(a, b) {
    return String(a || "").localeCompare(String(b || ""), "vi", { numeric: true, sensitivity: "base" });
  }

  function getStatusMeta(st) {
    return STATUS_META[st] || STATUS_META.cho_duyet;
  }

  function getTargetRoleLabel(roleKey) {
    const found = TARGET_ROLES.find(r => r.key === roleKey);
    if (found) return found.label.split(" (")[0];
    if (window.GDNN_AUTH && window.GDNN_AUTH.getRoleMeta) return window.GDNN_AUTH.getRoleMeta(roleKey).label;
    return roleKey || "Ban Lãnh đạo";
  }

  // Thư viện MẶC ĐỊNH TRỐNG — chỉ khi Giáo viên bấm Gửi nộp hồ sơ thì mới xuất hiện trong Thư viện!
  function ensureLibraryState(state) {
    if (!Array.isArray(state.bookLibrary)) {
      state.bookLibrary = [];
    }
    // Dọn tự động 1 lần 3 bản ghi mẫu cứng cũ của v3.2.0 (nếu còn sót trong LocalStorage) nhưng giữ nguyên 100% file thật GV đã nộp
    if (!state._libCleanedV33) {
      state.bookLibrary = state.bookLibrary.filter(d => d && !DEMO_LEGACY_IDS.has(d.id));
      state._libCleanedV33 = true;
    }
    return state.bookLibrary;
  }

  // =========================================================================
  // KIỂM SOÁT LUỒNG DUYỆT TUẦN TỰ NGHIÊM NGẶT CHUẨN VNEDU:
  //   - Khi GV gửi tới Tổ trưởng/Tổ phó (status = cho_duyet):
  //       + Tổ trưởng / Tổ phó: ĐƯỢC Ký số & Duyệt (chuyển lên Phó GĐ / Giám đốc) hoặc Trả sửa.
  //       + Giám đốc / Phó GĐ: CHỈ ĐƯỢC XEM — KHÔNG ĐƯỢC Ký số hay Duyệt (phải chờ Tổ CM ký duyệt xong!).
  //   - Khi Tổ CM đã ký & duyệt (status = da_duyet_to):
  //       + Phó GĐ / Giám đốc: ĐƯỢC Ký số & Duyệt ban hành (da_duyet_hoan_tat) hoặc Trả sửa.
  //       + Tổ trưởng / Tổ phó: Chỉ xem (đã hoàn thành phần cấp Tổ).
  // =========================================================================
  function getActorDocGate(doc, actor) {
    const role = (actor && actor.role) || "teacher";
    const perms = (window.GDNN_AUTH && actor) ? window.GDNN_AUTH.normalizePermissions(actor.permissions, role) : { canView: true, canSign: true, canApprove: role !== "teacher" };
    const sigs = (doc && doc.signatures) || [];
    const hasSignedByMyRole = sigs.some(s => s.role === role);
    const hasOrgSigned = sigs.some(s => s.role === "to_truong" || s.role === "to_pho" || s.role === "admin");

    if (!doc) return { canView: false, canSign: false, canApprove: false, canReject: false, lockedReason: "", isMyTurn: false, hasSignedByMyRole: false };

    if (doc.status === "da_duyet_hoan_tat") {
      return { canView: true, canSign: false, canApprove: false, canReject: false, lockedReason: "Đã hoàn tất ban hành", isMyTurn: false, hasSignedByMyRole };
    }

    if (doc.status === "yeu_cau_sua") {
      const canGvSign = role === "teacher" && perms.canSign && !sigs.some(s => s.role === "teacher");
      return { canView: true, canSign: canGvSign, canApprove: false, canReject: false, lockedReason: "Đang chờ GV sửa & nộp lại", isMyTurn: role === "teacher", hasSignedByMyRole };
    }

    // Vai trò GIÁO VIÊN: chỉ ký phần giáo viên (nếu chưa ký), không duyệt lãnh đạo
    if (role === "teacher") {
      const canGvSign = perms.canSign && !sigs.some(s => s.role === "teacher");
      return { canView: true, canSign: canGvSign, canApprove: false, canReject: false, lockedReason: "", isMyTurn: false, hasSignedByMyRole: sigs.some(s => s.role === "teacher") };
    }

    // STAGE 1: cho_duyet
    if (doc.status === "cho_duyet") {
      const targetIsOrg = doc.targetRole === "to_truong" || doc.targetRole === "to_pho";
      if (targetIsOrg) {
        if (role === "to_truong" || role === "to_pho" || role === "admin") {
          return {
            canView: true,
            canSign: !!perms.canSign,
            canApprove: !!perms.canApprove,
            canReject: !!perms.canApprove,
            lockedReason: "",
            isMyTurn: true,
            stageMode: "org",
            hasSignedByMyRole
          };
        }
        // Giám đốc & Phó Giám đốc CHỈ ĐƯỢC XEM — KHÓA KÝ SỐ & DUYỆT CHO ĐẾN KHI TỔ CM DUYỆT XONG!
        return {
          canView: true,
          canSign: false,
          canApprove: false,
          canReject: false,
          lockedReason: `Chờ ${getTargetRoleLabel(doc.targetRole)} ký số & duyệt trước`,
          isMyTurn: false,
          hasSignedByMyRole
        };
      }
      if (doc.targetRole === "pho_giam_doc") {
        if (role === "pho_giam_doc" || role === "admin") {
          return { canView: true, canSign: !!perms.canSign, canApprove: !!perms.canApprove, canReject: !!perms.canApprove, lockedReason: "", isMyTurn: true, stageMode: "vice", hasSignedByMyRole };
        }
        return { canView: true, canSign: false, canApprove: false, canReject: false, lockedReason: "Chờ Phó Giám đốc duyệt & ký số trước", isMyTurn: false, hasSignedByMyRole };
      }
      if (doc.targetRole === "giam_doc") {
        if (role === "giam_doc" || role === "admin") {
          return { canView: true, canSign: !!perms.canSign, canApprove: !!perms.canApprove, canReject: !!perms.canApprove, lockedReason: "", isMyTurn: true, stageMode: "director", hasSignedByMyRole };
        }
        return { canView: true, canSign: false, canApprove: false, canReject: false, lockedReason: "Hồ sơ đang trình Giám đốc", isMyTurn: false, hasSignedByMyRole };
      }
    }

    // STAGE 2: da_duyet_to (Tổ CM đã ký duyệt -> Tới lượt Phó GĐ / Giám đốc!)
    if (doc.status === "da_duyet_to") {
      if (role === "to_truong" || role === "to_pho") {
        return { canView: true, canSign: false, canApprove: false, canReject: false, lockedReason: "Tổ CM đã duyệt — Đang chờ Ban GĐ", isMyTurn: false, hasSignedByMyRole: hasOrgSigned };
      }
      if (doc.targetRole === "pho_giam_doc") {
        if (role === "pho_giam_doc" || role === "giam_doc" || role === "admin") {
          return { canView: true, canSign: !!perms.canSign, canApprove: !!perms.canApprove, canReject: !!perms.canApprove, lockedReason: "", isMyTurn: true, stageMode: role === "pho_giam_doc" ? "vice" : "director", hasSignedByMyRole };
        }
      }
      if (role === "giam_doc" || role === "pho_giam_doc" || role === "admin") {
        return { canView: true, canSign: !!perms.canSign, canApprove: !!perms.canApprove, canReject: !!perms.canApprove, lockedReason: "", isMyTurn: true, stageMode: "director", hasSignedByMyRole };
      }
    }

    return { canView: true, canSign: false, canApprove: false, canReject: false, lockedReason: "Không thuộc lượt xử lý", isMyTurn: false, hasSignedByMyRole };
  }

  // Sắp xếp danh sách hồ sơ theo Mã lớp tăng dần (TIAL.01 -> TIAL.02 -> TNAL.02) hoặc Nghề hoặc Chờ tôi duyệt
  function sortLibraryItems(items, sortMode = "class_asc", actor = null) {
    const arr = (items || []).slice();
    arr.sort((a, b) => {
      if (sortMode === "my_turn" && actor) {
        const ga = getActorDocGate(a, actor).isMyTurn ? 0 : 1;
        const gb = getActorDocGate(b, actor).isMyTurn ? 0 : 1;
        if (ga !== gb) return ga - gb;
        const c = naturalCmp(a.maLop, b.maLop);
        return c !== 0 ? c : naturalCmp(a.title, b.title);
      }
      if (sortMode === "voc_class") {
        const v = naturalCmp(a.ngheVN, b.ngheVN);
        if (v !== 0) return v;
        const c = naturalCmp(a.maLop, b.maLop);
        if (c !== 0) return c;
        return naturalCmp(a.title, b.title);
      }
      if (sortMode === "newest") {
        return String(b.id || "").localeCompare(String(a.id || ""));
      }
      // Mặc định "class_asc": Mã lớp tăng dần (TIAL.01 -> TIAL.02 -> TNAL.02) -> Tên bài nộp
      const c = naturalCmp(a.maLop, b.maLop);
      if (c !== 0) return c;
      const v = naturalCmp(a.ngheVN, b.ngheVN);
      if (v !== 0) return v;
      return naturalCmp(a.title, b.title);
    });
    return arr;
  }

  // Cây thư mục 3 cấp sắp xếp tăng dần tự nhiên: Nghề -> Mã lớp (TIAL.01, TIAL.02...) -> Giáo viên gửi
  function buildFolderTree(items, actor = null) {
    const vocMap = new Map();
    (items || []).forEach(doc => {
      const vKey = doc.ngheVN || "Chưa phân nghề";
      const cKey = doc.maLop || "CHUNG";
      const tKey = doc.senderName || "Giáo viên";
      const gate = actor ? getActorDocGate(doc, actor) : null;
      const isPending = gate ? gate.isMyTurn : (doc.status === "cho_duyet" || doc.status === "da_duyet_to");

      if (!vocMap.has(vKey)) vocMap.set(vKey, { name: vKey, count: 0, pending: 0, classes: new Map() });
      const vNode = vocMap.get(vKey);
      vNode.count++;
      if (isPending) vNode.pending++;

      if (!vNode.classes.has(cKey)) vNode.classes.set(cKey, { name: cKey, count: 0, pending: 0, teachers: new Map() });
      const cNode = vNode.classes.get(cKey);
      cNode.count++;
      if (isPending) cNode.pending++;

      if (!cNode.teachers.has(tKey)) cNode.teachers.set(tKey, { name: tKey, count: 0, pending: 0 });
      const tNode = cNode.teachers.get(tKey);
      tNode.count++;
      if (isPending) tNode.pending++;
    });

    return Array.from(vocMap.values())
      .sort((a, b) => naturalCmp(a.name, b.name))
      .map(v => ({
        name: v.name, count: v.count, pending: v.pending,
        classes: Array.from(v.classes.values())
          .sort((a, b) => naturalCmp(a.name, b.name))
          .map(c => ({
            name: c.name, count: c.count, pending: c.pending,
            teachers: Array.from(c.teachers.values()).sort((a, b) => naturalCmp(a.name, b.name))
          }))
      }));
  }

  function submitDocument(state, payload) {
    const list = ensureLibraryState(state);
    const nowStr = new Date().toLocaleString("vi-VN");
    if (payload.resubmitDocId) {
      const existing = list.find(d => d.id === payload.resubmitDocId);
      if (existing) {
        existing.version = (existing.version || 1) + 1;
        existing.status = "cho_duyet";
        existing.submittedAt = nowStr;
        if (payload.maLop) existing.maLop = payload.maLop;
        if (payload.ngheVN) existing.ngheVN = payload.ngheVN;
        if (payload.htmlContent) existing.htmlContent = payload.htmlContent;
        if (payload.uploadedFileName) existing.uploadedFileName = payload.uploadedFileName;
        if (payload.targetRole) existing.targetRole = payload.targetRole;
        existing.feedbacks = existing.feedbacks || [];
        existing.feedbacks.push({
          actorName: payload.senderName || existing.senderName,
          actorRole: payload.senderRoleLabel || "Giáo viên",
          action: `Nộp lại phiên bản v${existing.version}`,
          comment: payload.note || "Đã chỉnh sửa theo phản hồi và gửi trình duyệt lại.",
          timestamp: nowStr
        });
        return existing;
      }
    }

    const seq = String(list.length + 1).padStart(3, "0");
    const doc = {
      id: "LIB-" + Date.now() + "-" + Math.floor(Math.random() * 999),
      code: `HS-2026-${seq}`,
      version: 1,
      title: String(payload.title || "Hồ sơ Sổ sách GDNN").trim(),
      docCategory: payload.docCategory || DOC_CATEGORIES[0],
      sourceKey: payload.sourceKey || "",
      ngheVN: String(payload.ngheVN || "Kỹ năng sử dụng CNTT cơ bản").trim(),
      maLop: String(payload.maLop || "CHUNG").trim().toUpperCase(),
      lopId: payload.lopId || "",
      yearId: payload.yearId || state.activeYearId || "2026-2027",
      senderUsername: payload.senderUsername || "teacher",
      senderName: payload.senderName || "Giáo viên",
      submittedAt: nowStr,
      targetRole: payload.targetRole || "to_truong",
      routeMode: payload.routeMode || "vnedu_2cap",
      status: "cho_duyet",
      landscape: !!payload.landscape,
      uploadedFileName: payload.uploadedFileName || "",
      htmlContent: payload.htmlContent || "",
      signatures: Array.isArray(payload.signatures) ? payload.signatures : [],
      feedbacks: [
        {
          actorName: payload.senderName || "Giáo viên",
          actorRole: payload.senderRoleLabel || "Giáo viên",
          action: `Gửi nộp duyệt → ${getTargetRoleLabel(payload.targetRole)}`,
          comment: payload.note || "Kính trình kiểm duyệt và ký số.",
          timestamp: nowStr
        }
      ]
    };
    list.unshift(doc);
    return doc;
  }

  // KÝ SỐ ĐỘC LẬP THEO ĐÚNG VỊ TRÍ CỦA NGƯỜI KÝ (GV / Tổ phó / Tổ trưởng / Phó GĐ / Giám đốc)
  function signDocumentByRole(state, docId, actor, comment = "") {
    const list = ensureLibraryState(state);
    const doc = list.find(d => d.id === docId);
    if (!doc) return { ok: false, message: "Không tìm thấy hồ sơ trong Thư viện!" };
    const gate = getActorDocGate(doc, actor);
    if (!gate.canSign) {
      return { ok: false, message: gate.lockedReason || "Bạn chưa đến lượt hoặc chưa có quyền ký số hồ sơ này!" };
    }
    const nowStr = new Date().toLocaleString("vi-VN");
    const role = (actor && actor.role) || "teacher";
    const rMeta = window.GDNN_AUTH ? window.GDNN_AUTH.getRoleMeta(role) : { label: "Người ký", sigSlot: "teacher" };
    const signerName = (actor && actor.fullName) || rMeta.label;
    const hash = window.GDNN_AUTH ? window.GDNN_AUTH.sha256Hex(`${doc.id}|${role}|${signerName}|${Date.now()}`).slice(0, 14).toUpperCase() : "SIG-" + Date.now();
    const sigSlot = rMeta.sigSlot || "teacher";
    const sigImg = (window.GDNN_STAFF && window.GDNN_STAFF.getStaffSignatureForUser(state, actor)) || (state.settings && state.settings.signatures && state.settings.signatures[sigSlot] && state.settings.signatures[sigSlot].imageData) || "";

    doc.signatures = doc.signatures || [];
    const sigRec = { role, roleLabel: rMeta.label, signerName, signedAt: nowStr, hash, sigImg };
    const idx = doc.signatures.findIndex(s => s.role === role);
    if (idx >= 0) doc.signatures[idx] = sigRec;
    else doc.signatures.push(sigRec);

    doc.feedbacks = doc.feedbacks || [];
    doc.feedbacks.push({
      actorName: signerName,
      actorRole: rMeta.label,
      action: `Ký số xác nhận (${rMeta.short || rMeta.label})`,
      comment: String(comment || `Đã chèn chữ ký số vị trí ${rMeta.label} (SHA-256: ${hash}).`).trim(),
      timestamp: nowStr
    });
    return { ok: true, doc, hash, roleLabel: rMeta.label };
  }

  // PHÊ DUYỆT & CHUYỂN CẤP / CHỐT BAN HÀNH (TUÂN THỦ CHẶT CHẼ LUỒNG TUẦN TỰ VNEDU!)
  function approveAndSignDocument(state, docId, actor, opts = {}) {
    const list = ensureLibraryState(state);
    const doc = list.find(d => d.id === docId);
    if (!doc) return { ok: false, message: "Không tìm thấy hồ sơ trong Thư viện!" };
    const gate = getActorDocGate(doc, actor);
    if (!gate.canApprove) {
      return { ok: false, message: gate.lockedReason || "Chưa đến lượt phê duyệt của bạn theo quy trình vnEdu!" };
    }

    const nowStr = new Date().toLocaleString("vi-VN");
    const role = (actor && actor.role) || "admin";
    const rMeta = window.GDNN_AUTH ? window.GDNN_AUTH.getRoleMeta(role) : { label: "Lãnh đạo", sigSlot: "director" };
    const signerName = (actor && actor.fullName) || rMeta.label;
    const hash = opts.hash || (window.GDNN_AUTH ? window.GDNN_AUTH.sha256Hex(`${doc.id}|${role}|${signerName}|${Date.now()}`).slice(0, 14).toUpperCase() : "SIG-" + Date.now());
    const sigSlot = rMeta.sigSlot || "director";
    const sigImg = (window.GDNN_STAFF && window.GDNN_STAFF.getStaffSignatureForUser(state, actor)) || (state.settings && state.settings.signatures && state.settings.signatures[sigSlot] && state.settings.signatures[sigSlot].imageData) || "";

    // Bảo đảm đã có chữ ký số của vai trò đang duyệt
    doc.signatures = doc.signatures || [];
    const idx = doc.signatures.findIndex(s => s.role === role);
    const sigRecord = { role, roleLabel: rMeta.label, signerName, signedAt: nowStr, hash, sigImg };
    if (idx >= 0) doc.signatures[idx] = sigRecord;
    else doc.signatures.push(sigRecord);

    let actionText = "";
    if (doc.status === "cho_duyet" && (doc.targetRole === "to_truong" || doc.targetRole === "to_pho") && !opts.finalize) {
      // Cấp Tổ duyệt -> BẮT BUỘC chuyển lên Phó Giám đốc hoặc Giám đốc
      doc.status = "da_duyet_to";
      doc.targetRole = opts.nextRole || "giam_doc";
      actionText = `Tổ CM đã ký số & duyệt → Chuyển ${getTargetRoleLabel(doc.targetRole)}`;
    } else if (role === "pho_giam_doc" && opts.nextRole === "giam_doc" && !opts.finalize) {
      doc.status = "da_duyet_to";
      doc.targetRole = "giam_doc";
      actionText = "Phó Giám đốc đã ký duyệt → Trình Giám đốc ban hành";
    } else {
      doc.status = "da_duyet_hoan_tat";
      actionText = `${rMeta.label} đã phê duyệt & ký số ban hành hoàn tất`;
    }

    doc.feedbacks = doc.feedbacks || [];
    doc.feedbacks.push({
      actorName: signerName,
      actorRole: rMeta.label,
      action: actionText,
      comment: String(opts.comment || "Đã kiểm tra đạt yêu cầu, phê duyệt và ký số.").trim(),
      timestamp: nowStr
    });

    return { ok: true, doc, hash, actionText };
  }

  function rejectWithFeedback(state, docId, actor, reason) {
    const list = ensureLibraryState(state);
    const doc = list.find(d => d.id === docId);
    if (!doc) return { ok: false, message: "Không tìm thấy hồ sơ trong Thư viện!" };
    const gate = getActorDocGate(doc, actor);
    if (!gate.canReject) {
      return { ok: false, message: gate.lockedReason || "Bạn không có quyền trả lại hồ sơ ở bước này!" };
    }
    const cleanReason = String(reason || "").trim();
    if (!cleanReason) return { ok: false, message: "Vui lòng nhập nội dung phản hồi / yêu cầu chỉnh sửa cho giáo viên!" };
    const rMeta = window.GDNN_AUTH ? window.GDNN_AUTH.getRoleMeta((actor && actor.role) || "admin") : { label: "Lãnh đạo" };
    doc.status = "yeu_cau_sua";
    doc.feedbacks = doc.feedbacks || [];
    doc.feedbacks.push({
      actorName: (actor && actor.fullName) || rMeta.label,
      actorRole: rMeta.label,
      action: "Trả lại • Yêu cầu chỉnh sửa",
      comment: cleanReason,
      timestamp: new Date().toLocaleString("vi-VN")
    });
    return { ok: true, doc };
  }

  function renderSignedDocumentHtml(doc, baseHtml, settings) {
    const sigs = (doc && doc.signatures) || [];
    const styleMode = (settings && settings.signatureStyle) || "image_only";
    const leaderSigs = sigs.filter(s => s.role !== "teacher");
    if (!leaderSigs.length) return baseHtml;

    const cells = leaderSigs.map(s => {
      const imgHtml = s.sigImg
        ? `<img src="${s.sigImg}" width="126" height="46" style="display:block;margin:4pt auto;height:46px;width:auto;max-width:155px;"/>`
        : `<div style="height:26pt;line-height:26pt;color:#1e40af;font-style:italic;font-size:10pt;">(Đã ký số)</div>`;
      const metaHtml = styleMode === "full_stamp"
        ? `<div style="font-size:7.5pt;color:#0b3b75;font-family:Arial,sans-serif;">SHA-256: ${s.hash} • ${s.signedAt}</div>`
        : (styleMode === "image_date" ? `<div style="font-size:8pt;color:#475569;font-style:italic;">Ký ngày ${String(s.signedAt || "").split(" ")[0]}</div>` : "");
      return `<td style="text-align:center;vertical-align:top;padding:6pt;">
        <div style="font-weight:bold;font-size:10.5pt;text-transform:uppercase;">${s.roleLabel}</div>
        ${imgHtml}
        <div style="font-weight:bold;font-size:11pt;">${s.signerName}</div>
        ${metaHtml}
      </td>`;
    }).join("");

    return baseHtml + `
      <div style="margin-top:14pt;padding-top:8pt;border-top:0.75pt dashed #94a3b8;">
        <table class="no-border" style="width:100%;"><tr>${cells}</tr></table>
      </div>`;
  }

  return {
    STATUS_META,
    TARGET_ROLES,
    DOC_CATEGORIES,
    naturalCmp,
    getStatusMeta,
    getTargetRoleLabel,
    ensureLibraryState,
    getActorDocGate,
    sortLibraryItems,
    buildFolderTree,
    submitDocument,
    signDocumentByRole,
    approveAndSignDocument,
    rejectWithFeedback,
    renderSignedDocumentHtml
  };
})();
