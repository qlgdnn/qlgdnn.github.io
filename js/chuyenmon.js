// Mô-đun Phòng Hoạt động Chuyên môn — Phương án 1D-Pro 3 (Linh hoạt)
// QL-GDNN Hoài Ân v1.0.2 • Đồng bộ 2 chiều qua bảng gdnn_records (Supabase) — không cần chạy thêm SQL
window.GDNN_CM = (function () {
  const ALLOWED_EXTS = new Set(["docx", "pptx", "pdf", "jpg", "jpeg", "png", "webp"]);
  const VIDEO_EXTS = new Set(["mp4", "mov", "avi", "mkv", "webm", "flv", "wmv", "m4v", "3gp", "mpeg", "mpg", "ogv"]);
  const IMG_EXTS = new Set(["jpg", "jpeg", "png", "webp"]);
  const MAX_DOC_BYTES = 2.5 * 1024 * 1024; // 2.5 MB đảm bảo đồng bộ mượt 15 máy qua Supabase Free

  // Trạng thái giao diện cục bộ (không làm phình state)
  let ui = {
    tab: "thaoluan",        // thaoluan | dangchuy | tailieu | lichvn | noiquy
    sideTab: "chat",        // chat | lich | thanhvien
    chatExpanded: false,
    showBannerAdjust: false,
    search: "",
    fileFilter: "all",      // all | doc | img
    chatFilter: "all",      // all | file
    showComposerPoll: false,
    composerTitle: "",
    composerContent: "",
    composerPinned: false,
    composerPollQ: "",
    composerPollOpts: ["Đồng ý triển khai", "Cần góp ý điều chỉnh thêm"],
    composerPollMulti: false,
    composerAtts: [],       // [{ id, name, ext, sizeLabel, mime, isImage, dataUrl }]
    editingRecalledId: "",
    replyToComment: {},     // postId -> { commentId, authorName }
    chatReplyTo: null,      // { id, authorName, snippet }
    chatAtts: [],
    chatDraft: ""
  };

  function ctx() {
    return (window.GDNN_APP && typeof window.GDNN_APP.getAppCtx === "function")
      ? window.GDNN_APP.getAppCtx()
      : null;
  }

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initials(name) {
    const parts = String(name || "GV").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "GV";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function fmtSize(bytes) {
    const b = Number(bytes || 0);
    if (b >= 1048576) return (b / 1048576).toFixed(2) + " MB";
    return Math.max(1, Math.round(b / 1024)) + " KB";
  }

  function getRoleLabel(role) {
    if (window.GDNN_AUTH && window.GDNN_AUTH.getRoleMeta) {
      return window.GDNN_AUTH.getRoleMeta(role).short || role;
    }
    return role || "GIÁO VIÊN";
  }

  function getRoleCss(role) {
    const r = String(role || "").toLowerCase();
    if (r === "admin" || r === "giam_doc" || r === "pho_giam_doc") return "is-bgd";
    if (r === "to_truong" || r === "to_pho") return "is-org";
    return "";
  }

  function resolveDisplayName(state, username, fallback) {
    const uKey = String(username || "").trim().toLowerCase();
    if (state && state.auth && Array.isArray(state.auth.users) && uKey) {
      const found = state.auth.users.find(u => String(u.username || "").toLowerCase() === uKey);
      if (found && found.fullName) return found.fullName;
    }
    return fallback || username || "Giáo viên";
  }

  function resolveRole(state, username, fallbackRole) {
    const uKey = String(username || "").trim().toLowerCase();
    if (state && state.auth && Array.isArray(state.auth.users) && uKey) {
      const found = state.auth.users.find(u => String(u.username || "").toLowerCase() === uKey);
      if (found && found.role) return found.role;
    }
    return fallbackRole || "teacher";
  }

  function ensureRoomState(yearObj) {
    if (!yearObj) return null;
    if (!yearObj.cmConfig || typeof yearObj.cmConfig !== "object") {
      yearObj.cmConfig = {
        groupTitle: "Hoạt động Chuyên môn — Trung tâm GDNN - GDTX Hoài Ân",
        groupDesc: "Không gian trao đổi chuyên môn nội bộ Tổ Giáo viên • Ghim kế hoạch, bỏ phiếu, chia sẻ giáo án & tài liệu (.docx, .pptx, .pdf, ảnh).",
        coverDataUrl: "",
        coverPosY: 50,
        coverFit: "cover",
        allowedBgdUsernames: [],
        rulesText: "1. Phòng chuyên môn dành riêng cho Tổ trưởng, Tổ phó, Giáo viên (Ban Giám đốc tham gia khi được phân quyền).\n2. Mọi bài đăng, bình luận, bỏ phiếu và tệp tài liệu trong phòng được chia sẻ công khai giữa các thành viên trong phòng; dữ liệu cá nhân ngoài phòng luôn tách biệt riêng tư.\n3. Chỉ đính kèm tài liệu chuyên môn (.docx, .pptx, .pdf) và hình ảnh minh họa; không tải lên tệp Video.\n4. Mọi góp ý, phản biện chuyên môn mang tính xây dựng, văn minh, đúng chuẩn mực môi trường giáo dục.",
        pinnedChatId: "",
        _updatedAt: new Date().toISOString()
      };
    }
    if (!Array.isArray(yearObj.cmConfig.allowedBgdUsernames)) yearObj.cmConfig.allowedBgdUsernames = [];
    if (!Array.isArray(yearObj.cmPosts)) yearObj.cmPosts = [];
    if (!Array.isArray(yearObj.cmComments)) yearObj.cmComments = [];
    if (!Array.isArray(yearObj.cmVotes)) yearObj.cmVotes = [];
    if (!Array.isArray(yearObj.cmChat)) yearObj.cmChat = [];
    return yearObj;
  }

  // Kiểm tra quyền truy cập phòng: Tổ trưởng / Tổ phó / GV mặc định được vào; BGĐ phải được phân quyền mới vào được
  function isUserAllowedInRoom(state, user) {
    if (!user) return true;
    const role = String(user.role || "").toLowerCase();
    if (role === "admin") return true;
    const y = state && Array.isArray(state.years)
      ? (state.years.find(x => x.id === state.activeYearId) || state.years[0])
      : null;
    const allowedList = (y && y.cmConfig && Array.isArray(y.cmConfig.allowedBgdUsernames))
      ? y.cmConfig.allowedBgdUsernames.map(x => String(x || "").toLowerCase())
      : [];
    const uKey = String(user.username || "").toLowerCase();
    const p = (window.GDNN_AUTH && window.GDNN_AUTH.normalizePermissions)
      ? window.GDNN_AUTH.normalizePermissions(user.permissions, role)
      : (user.permissions || {});
    const hasSpec = Boolean(p.specialPerms && p.specialPerms.canAccessProfRoom);

    if (role === "giam_doc" || role === "pho_giam_doc") {
      return hasSpec || allowedList.includes(uKey);
    }
    if (["to_truong", "to_pho", "teacher"].includes(role)) {
      // Nếu Admin chuyển chế độ thủ công và tắt rõ ràng thì chặn, mặc định luôn mở
      if (p.permMode === "manual" && p.specialPerms && p.specialPerms.canAccessProfRoom === false) return false;
      return true;
    }
    // Giáo vụ, Kế toán, Ban TS: vào được nếu được cấp quyền
    return hasSpec || allowedList.includes(uKey) || (Array.isArray(p.allowedModules) && p.allowedModules.includes("hoatdongcm"));
  }

  // Quyền quản trị phòng (đổi ảnh bìa, ghim bài, cấp quyền BGĐ): Admin & Tổ trưởng
  function canManageRoom(user) {
    if (!user) return true;
    const r = String(user.role || "").toLowerCase();
    return r === "admin" || r === "to_truong";
  }

  // Quyền XÓA vĩnh viễn: CHỈ Admin và Ban Giám đốc (Giám đốc + 2 Phó Giám đốc)
  function canDeleteItem(user) {
    if (!user) return true;
    const r = String(user.role || "").toLowerCase();
    return r === "admin" || r === "giam_doc" || r === "pho_giam_doc";
  }

  // Quyền THU HỒI (không xóa): chính tác giả bài viết/tin nhắn (Tổ trưởng, Tổ phó, GV, các bộ phận khác)
  function canRecallItem(user, authorUsername) {
    if (!user) return false;
    return String(user.username || "").toLowerCase() === String(authorUsername || "").toLowerCase();
  }

  function validateFileAllowed(file) {
    if (!file) return { ok: false, msg: "Không có tệp được chọn." };
    const name = String(file.name || "");
    const ext = (name.split(".").pop() || "").toLowerCase();
    const mime = String(file.type || "").toLowerCase();
    if (mime.startsWith("video/") || VIDEO_EXTS.has(ext)) {
      return {
        ok: false,
        msg: `🚫 Không cho phép tải Video ("${name}") trong Phòng chuyên môn! Chỉ hỗ trợ ảnh (.jpg, .png, .webp) và tài liệu (.docx, .pptx, .pdf).`
      };
    }
    if (!ALLOWED_EXTS.has(ext)) {
      return {
        ok: false,
        msg: `⚠️ Định dạng ".${ext}" chưa được hỗ trợ. Chỉ cho phép .docx, .pptx, .pdf và ảnh (.jpg, .png, .webp).`
      };
    }
    if (!IMG_EXTS.has(ext) && file.size > MAX_DOC_BYTES) {
      return {
        ok: false,
        msg: `⚠️ Tệp "${name}" (${fmtSize(file.size)}) vượt quá giới hạn 2,5 MB để đồng bộ nhanh 15 máy. Vui lòng nén gọn tệp trước khi gửi.`
      };
    }
    return { ok: true, ext, isImage: IMG_EXTS.has(ext) };
  }

  function compressImageToDataUrl(file, maxWidth = 1200, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Không đọc được tệp ảnh."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(reader.result);
        img.onload = () => {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxWidth) {
            h = Math.round((h * maxWidth) / w);
            w = maxWidth;
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const g = canvas.getContext("2d");
          g.fillStyle = "#ffffff";
          g.fillRect(0, 0, w, h);
          g.drawImage(img, 0, 0, w, h);
          try {
            resolve(canvas.toDataURL("image/jpeg", quality));
          } catch {
            resolve(reader.result);
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Không đọc được tệp tài liệu."));
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  }

  async function processSelectedFiles(fileList) {
    const c = ctx();
    const out = [];
    for (const f of Array.from(fileList || [])) {
      const chk = validateFileAllowed(f);
      if (!chk.ok) {
        if (c) c.toast(chk.msg, "warn");
        continue;
      }
      try {
        const dataUrl = chk.isImage
          ? await compressImageToDataUrl(f, 1200, 0.78)
          : await readFileAsDataUrl(f);
        out.push({
          id: "ATT-" + Date.now() + "-" + Math.floor(Math.random() * 9999),
          name: f.name,
          ext: chk.ext,
          mime: f.type || "application/octet-stream",
          sizeLabel: fmtSize(f.size),
          isImage: chk.isImage,
          dataUrl
        });
      } catch (e) {
        if (c) c.toast(`Lỗi đọc tệp ${f.name}: ${e.message || e}`, "err");
      }
    }
    return out;
  }

  function getRoomMembers(state, y) {
    const users = (state && state.auth && Array.isArray(state.auth.users)) ? state.auth.users : [];
    return users
      .filter(u => u && u.active !== false && isUserAllowedInRoom(state, u))
      .map(u => ({
        username: u.username,
        fullName: u.fullName || u.username,
        role: u.role || "teacher",
        roleLabel: getRoleLabel(u.role)
      }));
  }

  function getPollStats(y, post, membersCount) {
    const votes = (y.cmVotes || []).filter(v => v.postId === post.id);
    const totalVoters = votes.length;
    const denom = Math.max(membersCount || 1, totalVoters, 1);
    const optCounts = {};
    (post.pollOptions || []).forEach(o => { optCounts[o.id] = []; });
    votes.forEach(v => {
      (v.optionIds || []).forEach(oid => {
        if (optCounts[oid]) optCounts[oid].push(v);
      });
    });
    return { votes, totalVoters, denom, pctAll: Math.min(100, Math.round((totalVoters / denom) * 100)), optCounts };
  }

  function renderAttachmentList(atts, scopeId) {
    if (!Array.isArray(atts) || !atts.length) return "";
    return `
      <div class="cm-att-list">
        ${atts.map((a, idx) => {
          if (a.isImage && a.dataUrl) {
            return `
              <div>
                <img src="${a.dataUrl}" alt="${esc(a.name)}" class="cm-att-img" />
                <div style="font-size:11px;color:#64748b;margin-top:2px;">🖼️ ${esc(a.name)} (${esc(a.sizeLabel)}) • <button type="button" class="cm-cmt-link" onclick="GDNN_CM.downloadAttachment('${esc(scopeId)}', ${idx})">↓ Tải ảnh</button></div>
              </div>`;
          }
          const icon = a.ext === "pdf" ? "📕" : (a.ext === "pptx" ? "📙" : "📘");
          return `
            <div class="cm-att-file">
              <div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                <b>${icon} ${esc(a.name)}</b> <span style="color:#64748b;">(${esc(a.sizeLabel)} • .${esc(a.ext)})</span>
              </div>
              <button type="button" class="btn btn-outline btn-sm" onclick="GDNN_CM.downloadAttachment('${esc(scopeId)}', ${idx})">↓ Tải xuống</button>
            </div>`;
        }).join("")}
      </div>`;
  }

  function renderPostCard(state, y, currentUser, post, membersCount) {
    const authorName = resolveDisplayName(state, post.authorUsername, post.authorName);
    const authorRole = resolveRole(state, post.authorUsername, post.authorRole);
    const roleLabel = getRoleLabel(authorRole);
    const canDel = canDeleteItem(currentUser);
    const isMine = canRecallItem(currentUser, post.authorUsername);
    const canPin = canManageRoom(currentUser) || canDel;
    const isRecalled = post.status === "recalled";
    const uKey = String((currentUser && currentUser.username) || "").toLowerCase();

    const reactions = post.reactions || {};
    const reactDefs = [
      { key: "useful", label: "👍 Hữu ích" },
      { key: "agree", label: "❤️ Đồng tình" },
      { key: "ack", label: "👏 Ghi nhận" }
    ];

    // Comments (root + replies)
    const allCmts = (y.cmComments || []).filter(cm => cm.postId === post.id && cm.status !== "recalled");
    const rootCmts = allCmts.filter(cm => !cm.parentId);
    const repliesByParent = {};
    allCmts.filter(cm => cm.parentId).forEach(cm => {
      if (!repliesByParent[cm.parentId]) repliesByParent[cm.parentId] = [];
      repliesByParent[cm.parentId].push(cm);
    });

    const renderCmt = (cm, isReply) => {
      const cName = resolveDisplayName(state, cm.authorUsername, cm.authorName);
      const cRole = getRoleLabel(resolveRole(state, cm.authorUsername, cm.authorRole));
      const cMine = canRecallItem(currentUser, cm.authorUsername);
      return `
        <div class="cm-cmt-item ${isReply ? "is-reply" : ""}">
          <span class="cm-avatar sm">${esc(initials(cName))}</span>
          <div style="flex:1;min-width:0;">
            <div class="cm-cmt-bubble">
              <b>${esc(cName)}</b> <span class="cm-role-tag ${getRoleCss(cm.authorRole)}">${esc(cRole)}</span>
              <div style="margin-top:3px;white-space:pre-line;">${esc(cm.content)}</div>
            </div>
            <div class="cm-cmt-meta">
              <span>${esc(cm.createdAt)}</span>
              ${!isReply ? `<button type="button" class="cm-cmt-link" onclick="GDNN_CM.setCommentReply('${esc(post.id)}','${esc(cm.id)}','${esc(cName)}')">↩️ Trả lời</button>` : ""}
              ${canDel ? `<button type="button" class="cm-cmt-link" style="color:#dc2626;" onclick="GDNN_CM.deleteComment('${esc(cm.id)}')">🗑️ Xóa</button>` : (cMine ? `<button type="button" class="cm-cmt-link" style="color:#b45309;" onclick="GDNN_CM.recallComment('${esc(cm.id)}')">↩️ Thu hồi</button>` : "")}
            </div>
          </div>
        </div>`;
    };

    // Poll HTML
    let pollHtml = "";
    if (post.postType === "poll" && Array.isArray(post.pollOptions) && post.pollOptions.length) {
      const ps = getPollStats(y, post, membersCount);
      const myVote = ps.votes.find(v => String(v.userUsername || "").toLowerCase() === uKey);
      const myOpts = (myVote && Array.isArray(myVote.optionIds)) ? myVote.optionIds : [];
      pollHtml = `
        <div class="cm-poll-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <b style="font-size:12.5px;color:#0e2652;">📊 ${esc(post.pollQuestion || post.title || "Thăm dò ý kiến chuyên môn")}</b>
            <span class="badge badge-blue">${ps.totalVoters}/${ps.denom} GV đã bỏ phiếu (${ps.pctAll}%)</span>
          </div>
          ${post.pollOptions.map(opt => {
            const voters = ps.optCounts[opt.id] || [];
            const pct = ps.totalVoters > 0 ? Math.round((voters.length / ps.totalVoters) * 100) : 0;
            const voted = myOpts.includes(opt.id);
            const names = voters.map(v => resolveDisplayName(state, v.userUsername, v.userName)).join(", ");
            return `
              <div class="cm-poll-opt ${voted ? "is-voted" : ""}" onclick="GDNN_CM.toggleVote('${esc(post.id)}','${esc(opt.id)}')" title="${names ? "Người chọn: " + esc(names) : "Bấm để bỏ phiếu"}">
                <div class="cm-poll-opt-bar" style="width:${pct}%;"></div>
                <span class="cm-poll-opt-txt">${voted ? "✅" : "⬜"} ${esc(opt.label)}</span>
                <span class="cm-poll-opt-stat">${voters.length} phiếu (${pct}%)</span>
              </div>
              ${names ? `<div style="font-size:10.5px;color:#64748b;margin:2px 0 4px 6px;">👥 ${esc(names)}</div>` : ""}`;
          }).join("")}
        </div>`;
    }

    const rTarget = ui.replyToComment[post.id] || null;

    return `
      <article id="cm-post-${esc(post.id)}" class="cm-post-card ${post.isPinned ? "is-pinned" : ""} ${isRecalled ? "is-recalled" : ""}">
        <div class="cm-post-head">
          <div class="cm-post-author">
            <span class="cm-avatar">${esc(initials(authorName))}</span>
            <div>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <b style="font-size:13.5px;color:#0e2652;">${esc(authorName)}</b>
                <span class="cm-role-tag ${getRoleCss(authorRole)}">${esc(roleLabel)}</span>
                ${post.isPinned ? `<span class="badge badge-warn">📌 Đáng chú ý</span>` : ""}
                ${isRecalled ? `<span class="badge badge-warn">↩️ Đã thu hồi (chỉ người đăng &amp; Lãnh đạo thấy)</span>` : ""}
              </div>
              <div style="font-size:11px;color:#64748b;margin-top:2px;">🕒 ${esc(post.createdAt)}${post.republishedAt ? ` • Đưa lên lại: ${esc(post.republishedAt)}` : ""}</div>
            </div>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            ${canPin && !isRecalled ? `<button type="button" class="btn btn-outline btn-sm" onclick="GDNN_CM.togglePinPost('${esc(post.id)}')">${post.isPinned ? "📌 Bỏ ghim" : "📌 Ghim"}</button>` : ""}
            ${!isRecalled && (isMine || canDel) ? `<button type="button" class="btn btn-amber btn-sm" onclick="GDNN_CM.recallPost('${esc(post.id)}')">↩️ Thu hồi</button>` : ""}
            ${isRecalled && (isMine || canDel) ? `<button type="button" class="btn btn-primary btn-sm" onclick="GDNN_CM.reloadRecalledPost('${esc(post.id)}')">📥 Tải lại nội dung &amp; Đăng lại</button>` : ""}
            ${canDel ? `<button type="button" class="btn btn-danger btn-sm" onclick="GDNN_CM.deletePost('${esc(post.id)}')">🗑️ Xóa</button>` : ""}
          </div>
        </div>

        ${post.title ? `<div style="font-size:14.5px;font-weight:800;color:#0e2652;margin-top:9px;">${esc(post.title)}</div>` : ""}
        ${post.content ? `<div class="cm-post-body">${esc(post.content)}</div>` : ""}
        ${renderAttachmentList(post.attachments, "post:" + post.id)}
        ${pollHtml}

        <div class="cm-post-foot">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${reactDefs.map(rd => {
              const arr = Array.isArray(reactions[rd.key]) ? reactions[rd.key] : [];
              const active = arr.includes(uKey);
              return `<button type="button" class="cm-react-btn ${active ? "active" : ""}" onclick="GDNN_CM.toggleReaction('${esc(post.id)}','${rd.key}')">${rd.label}${arr.length ? ` (${arr.length})` : ""}</button>`;
            }).join("")}
          </div>
          <span style="font-size:11.5px;color:#64748b;">💬 ${allCmts.length} bình luận</span>
        </div>

        <div class="cm-comments-wrap">
          ${rootCmts.map(cm => renderCmt(cm, false) + (repliesByParent[cm.id] || []).map(rp => renderCmt(rp, true)).join("")).join("")}
          ${rTarget ? `<div style="font-size:11px;color:#1b5fb5;display:flex;justify-content:space-between;background:#eff6ff;padding:4px 8px;border-radius:6px;"><span>Đang trả lời <b>${esc(rTarget.authorName)}</b></span><button type="button" class="cm-cmt-link" onclick="GDNN_CM.clearCommentReply('${esc(post.id)}')">✕ Hủy</button></div>` : ""}
          ${!isRecalled ? `
            <div class="cm-cmt-form">
              <input id="cm-cmt-inp-${esc(post.id)}" class="input" style="padding:5px 10px;font-size:12px;" placeholder="Viết bình luận chuyên môn với tên ${esc(resolveDisplayName(state, uKey, currentUser && currentUser.fullName))}..." onkeydown="if(event.key==='Enter'){event.preventDefault();GDNN_CM.submitComment('${esc(post.id)}');}"/>
              <button type="button" class="btn btn-primary btn-sm" onclick="GDNN_CM.submitComment('${esc(post.id)}')">Gửi</button>
            </div>` : ""}
        </div>
      </article>`;
  }

  function renderView(state, currentUser) {
    const y = state && Array.isArray(state.years)
      ? (state.years.find(x => x.id === state.activeYearId) || state.years[0])
      : null;
    if (!y) return `<div class="card">Chưa có dữ liệu năm học.</div>`;
    ensureRoomState(y);

    // Kiểm tra quyền vào phòng (đặc biệt chặn Ban Giám đốc nếu chưa được phân quyền)
    if (!isUserAllowedInRoom(state, currentUser)) {
      return `
        <div class="cm-lock-screen">
          <div style="font-size:40px;margin-bottom:8px;">🔒</div>
          <h3 style="margin:0 0 8px;color:#0e2652;">Phòng Hoạt động Chuyên môn — Giới hạn quyền truy cập</h3>
          <p style="font-size:13px;color:#475569;line-height:1.6;margin:0 0 14px;">
            Không gian này dành mặc định cho <b>Tổ trưởng, Tổ phó và Giáo viên</b> trao đổi chuyên môn.<br/>
            Tài khoản <b>${esc((currentUser && currentUser.fullName) || "")} (${esc(getRoleLabel(currentUser && currentUser.role))})</b> cần được <b>Admin hoặc Tổ trưởng</b> cấp quyền trong mục <b>🔒 Quyền BGĐ vào phòng</b> trước khi tham gia.
          </p>
          <button type="button" class="btn btn-primary btn-sm" onclick="GDNN_APP.go('dashboard')">← Quay về Tổng quan</button>
        </div>`;
    }

    const cfg = y.cmConfig;
    const members = getRoomMembers(state, y);
    const uKey = String((currentUser && currentUser.username) || "").toLowerCase();
    const myName = resolveDisplayName(state, uKey, currentUser && currentUser.fullName);
    const canMgr = canManageRoom(currentUser);
    const canDel = canDeleteItem(currentUser);
    const todayInfo = window.GDNN_LUNAR ? window.GDNN_LUNAR.getTodayInfo() : null;

    // Lọc bài viết hiển thị (người thường chỉ thấy bài active; tác giả & Admin/BGĐ thấy cả bài đã thu hồi)
    const visiblePosts = (y.cmPosts || []).filter(p => {
      if (p.status === "recalled") {
        if (!canDel && !canRecallItem(currentUser, p.authorUsername)) return false;
      }
      if (ui.tab === "dangchuy" && !p.isPinned) return false;
      if (ui.search) {
        const q = ui.search.toLowerCase();
        const hay = `${p.title || ""} ${p.content || ""} ${resolveDisplayName(state, p.authorUsername, p.authorName)} ${(p.attachments || []).map(a => a.name).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      if ((b.isPinned ? 1 : 0) !== (a.isPinned ? 1 : 0)) return (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0);
      return String(b._updatedAt || "").localeCompare(String(a._updatedAt || ""));
    });

    const pinnedPosts = (y.cmPosts || []).filter(p => p.isPinned && p.status !== "recalled");
    const activePolls = (y.cmPosts || []).filter(p => p.postType === "poll" && p.status !== "recalled");
    const latestPoll = activePolls[0] || null;
    const latestPollStats = latestPoll ? getPollStats(y, latestPoll, members.length) : null;

    // Kho tệp (Tab Tài liệu & Ảnh)
    const allFiles = [];
    (y.cmPosts || []).filter(p => p.status !== "recalled").forEach(p => {
      (p.attachments || []).forEach((a, idx) => {
        allFiles.push(Object.assign({ scopeId: "post:" + p.id, idx, authorName: resolveDisplayName(state, p.authorUsername, p.authorName), time: p.createdAt, source: "Bài đăng" }, a));
      });
    });
    (y.cmChat || []).filter(m => m.status !== "recalled").forEach(m => {
      (m.attachments || []).forEach((a, idx) => {
        allFiles.push(Object.assign({ scopeId: "chat:" + m.id, idx, authorName: resolveDisplayName(state, m.senderUsername, m.senderName), time: m.createdAt, source: "Chat Tổ" }, a));
      });
    });
    const filteredFiles = allFiles.filter(f => {
      if (ui.fileFilter === "img") return f.isImage;
      if (ui.fileFilter === "doc") return !f.isImage;
      return true;
    });

    // Chat Tổ
    const visibleChat = (y.cmChat || []).filter(m => {
      if (m.status === "recalled" && !canDel && !canRecallItem(currentUser, m.senderUsername)) return false;
      if (ui.chatFilter === "file" && !(m.attachments && m.attachments.length)) return false;
      return true;
    });
    const pinnedChat = cfg.pinnedChatId ? (y.cmChat || []).find(m => m.id === cfg.pinnedChatId && m.status !== "recalled") : null;

    // Nội dung cột trái theo Tab
    let mainTabHtml = "";
    if (ui.tab === "lichvn") {
      mainTabHtml = `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🗓️ Lịch Vạn Niên Âm – Dương (Trung tâm GDNN - GDTX Hoài Ân)</h3>
            <span class="badge badge-blue">Múi giờ Việt Nam (UTC+7) • Ngoại tuyến</span>
          </div>
          ${window.GDNN_LUNAR ? window.GDNN_LUNAR.renderWidgetHtml() : ""}
        </div>`;
    } else if (ui.tab === "noiquy") {
      mainTabHtml = `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📘 Nội quy &amp; Hướng dẫn Sinh hoạt Chuyên môn</h3>
            ${canMgr ? `<button type="button" class="btn btn-outline btn-sm" onclick="GDNN_CM.openEditRulesModal()">✏️ Sửa nội quy</button>` : ""}
          </div>
          <div style="white-space:pre-line;font-size:13px;line-height:1.7;color:#1e293b;background:#f8fafd;padding:14px;border-radius:10px;border:1px solid #d5e2f0;">${esc(cfg.rulesText)}</div>
          <div style="margin-top:10px;font-size:12px;color:#475569;">
            • <b>Quy định Xóa &amp; Thu hồi:</b> Chỉ <b>Admin</b> và <b>Ban Giám đốc (Giám đốc + 2 Phó Giám đốc)</b> có quyền xóa vĩnh viễn; Tổ trưởng, Tổ phó, Giáo viên và các bộ phận khác sử dụng chức năng <b>Thu hồi → Tải lại nội dung → Đưa lên lại</b>.<br/>
            • <b>Định dạng tệp hỗ trợ:</b> <code>.docx</code>, <code>.pptx</code>, <code>.pdf</code> và ảnh <code>.jpg / .png / .webp</code> (tự chặn hoàn toàn Video).
          </div>
        </div>`;
    } else if (ui.tab === "tailieu") {
      mainTabHtml = `
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">📂 Kho Tài liệu &amp; Hình ảnh Chuyên môn (${filteredFiles.length} tệp)</h3>
              <div style="font-size:11.5px;color:#64748b;">Tổng hợp tự động mọi tệp .docx, .pptx, .pdf và ảnh từ Bài đăng &amp; Chat Tổ (tất cả thành viên phòng đều tải được).</div>
            </div>
            <div style="display:flex;gap:5px;">
              <button type="button" class="btn btn-sm ${ui.fileFilter === "all" ? "btn-primary" : "btn-outline"}" onclick="GDNN_CM.setFileFilter('all')">Tất cả (${allFiles.length})</button>
              <button type="button" class="btn btn-sm ${ui.fileFilter === "doc" ? "btn-primary" : "btn-outline"}" onclick="GDNN_CM.setFileFilter('doc')">📄 Tài liệu</button>
              <button type="button" class="btn btn-sm ${ui.fileFilter === "img" ? "btn-primary" : "btn-outline"}" onclick="GDNN_CM.setFileFilter('img')">🖼️ Hình ảnh</button>
            </div>
          </div>
          ${filteredFiles.length === 0 ? `<div style="text-align:center;padding:24px;color:#64748b;font-size:12.5px;">Chưa có tài liệu hoặc ảnh nào được chia sẻ trong phòng.</div>` : `
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${filteredFiles.map(f => `
                <div class="cm-att-file">
                  <div style="display:flex;align-items:center;gap:9px;min-width:0;">
                    <span style="font-size:18px;">${f.isImage ? "🖼️" : (f.ext === "pdf" ? "📕" : (f.ext === "pptx" ? "📙" : "📘"))}</span>
                    <div style="min-width:0;">
                      <div style="font-weight:700;color:#0e2652;word-break:break-word;">${esc(f.name)}</div>
                      <div style="font-size:11px;color:#64748b;">${esc(f.sizeLabel)} • Đăng bởi <b>${esc(f.authorName)}</b> (${esc(f.source)}) • ${esc(f.time)}</div>
                    </div>
                  </div>
                  <button type="button" class="btn btn-outline btn-sm" onclick="GDNN_CM.downloadAttachment('${esc(f.scopeId)}', ${f.idx})">↓ Tải về</button>
                </div>`).join("")}
            </div>`}
        </div>`;
    } else {
      // Tab Thảo luận hoặc Đáng chú ý
      mainTabHtml = `
        ${latestPollStats ? `
          <div class="cm-poll-summary">
            <div>
              <div style="font-size:12.5px;font-weight:800;color:#0e2652;">📊 Tiến độ bỏ phiếu chuyên môn đang mở</div>
              <div style="font-size:11.5px;color:#334155;margin-top:2px;"><b>${esc(latestPoll.pollQuestion || latestPoll.title || "Thăm dò ý kiến")}</b> — Đã có <b>${latestPollStats.totalVoters}/${latestPollStats.denom}</b> thành viên tham gia</div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="cm-poll-prog-track"><div class="cm-poll-prog-fill" style="width:${latestPollStats.pctAll}%;"></div></div>
              <b style="font-size:12.5px;color:#0369a1;">${latestPollStats.pctAll}%</b>
              <button type="button" class="btn btn-primary btn-sm" onclick="document.getElementById('cm-post-${esc(latestPoll.id)}')?.scrollIntoView({behavior:'smooth',block:'center'})">Xem phiếu</button>
            </div>
          </div>` : ""}

        ${pinnedPosts.length > 0 && ui.tab === "thaoluan" ? `
          <div class="cm-pinned-strip">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <b style="font-size:12px;color:#92400e;">📌 ĐÁNG CHÚ Ý ĐANG GHIM (${pinnedPosts.length})</b>
              <button type="button" class="cm-cmt-link" onclick="GDNN_CM.setTab('dangchuy')">Xem tất cả →</button>
            </div>
            <div class="cm-pinned-list">
              ${pinnedPosts.map(pp => `
                <div class="cm-pinned-chip" onclick="document.getElementById('cm-post-${esc(pp.id)}')?.scrollIntoView({behavior:'smooth',block:'center'})">
                  <div style="font-size:12px;font-weight:800;color:#0e2652;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">📌 ${esc(pp.title || pp.content.slice(0, 48))}</div>
                  <div style="font-size:11px;color:#64748b;margin-top:2px;">${esc(resolveDisplayName(state, pp.authorUsername, pp.authorName))} • ${esc(pp.createdAt)}</div>
                </div>`).join("")}
            </div>
          </div>` : ""}

        <div class="cm-composer">
          <div class="cm-composer-head">
            <span class="cm-avatar">${esc(initials(myName))}</span>
            <div style="flex:1;">
              <b style="font-size:13px;color:#0e2652;">${esc(myName)}</b>
              <span class="cm-role-tag ${getRoleCss(currentUser && currentUser.role)}" style="margin-left:5px;">${esc(getRoleLabel(currentUser && currentUser.role))}</span>
              ${ui.editingRecalledId ? `<span class="badge badge-warn" style="margin-left:6px;">📥 Đang tải lại bài đã thu hồi để đăng lại</span>` : ""}
            </div>
            ${ui.editingRecalledId ? `<button type="button" class="btn btn-outline btn-sm" onclick="GDNN_CM.cancelEditRecalled()">Hủy nạp lại</button>` : ""}
          </div>

          <input id="cm-comp-title" class="input" style="margin-bottom:7px;font-weight:700;" value="${esc(ui.composerTitle)}" placeholder="Tiêu đề bài viết / thông báo chuyên môn (tùy chọn)..." oninput="GDNN_CM.setComposerField('title', this.value)"/>
          <textarea id="cm-comp-content" class="textarea" style="min-height:74px;" placeholder="Bạn muốn chia sẻ kế hoạch giảng dạy, tài liệu, giáo án hay lấy ý kiến chuyên môn gì hôm nay?..." oninput="GDNN_CM.setComposerField('content', this.value)">${esc(ui.composerContent)}</textarea>

          ${ui.composerAtts.length ? `
            <div style="margin-top:7px;display:flex;flex-wrap:wrap;gap:6px;">
              ${ui.composerAtts.map((a, idx) => `
                <span class="badge badge-blue" style="display:inline-flex;align-items:center;gap:5px;">
                  ${a.isImage ? "🖼️" : "📎"} ${esc(a.name)} (${esc(a.sizeLabel)})
                  <button type="button" style="border:none;background:none;color:#b91c1c;font-weight:800;cursor:pointer;" onclick="GDNN_CM.removeComposerAtt(${idx})">✕</button>
                </span>`).join("")}
            </div>` : ""}

          ${ui.showComposerPoll ? `
            <div class="cm-poll-box">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <b style="font-size:12px;color:#0e2652;">📊 Tạo Thăm dò ý kiến / Bỏ phiếu chuyên môn</b>
                <button type="button" class="cm-cmt-link" style="color:#dc2626;" onclick="GDNN_CM.toggleComposerPoll()">✕ Đóng thăm dò</button>
              </div>
              <input class="input" style="margin-bottom:6px;" value="${esc(ui.composerPollQ)}" placeholder="Câu hỏi cần lấy ý kiến / biểu quyết..." oninput="GDNN_CM.setComposerField('pollQ', this.value)"/>
              ${ui.composerPollOpts.map((opt, idx) => `
                <div style="display:flex;gap:5px;margin-bottom:5px;">
                  <input class="input" style="padding:5px 9px;font-size:12px;" value="${esc(opt)}" placeholder="Lựa chọn ${idx + 1}..." oninput="GDNN_CM.setPollOption(${idx}, this.value)"/>
                  ${ui.composerPollOpts.length > 2 ? `<button type="button" class="btn btn-outline btn-sm" onclick="GDNN_CM.removePollOption(${idx})">✕</button>` : ""}
                </div>`).join("")}
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
                <button type="button" class="btn btn-outline btn-sm" onclick="GDNN_CM.addPollOption()">+ Thêm lựa chọn</button>
                <label style="font-size:11.5px;display:flex;align-items:center;gap:5px;cursor:pointer;">
                  <input type="checkbox" ${ui.composerPollMulti ? "checked" : ""} onchange="GDNN_CM.setComposerField('pollMulti', this.checked)"/> Cho phép chọn nhiều phương án
                </label>
              </div>
            </div>` : ""}

          <div class="cm-composer-actions">
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <label class="btn btn-outline btn-sm" style="cursor:pointer;" title="Chỉ cho phép .docx, .pptx, .pdf và ảnh (tự chặn Video)">
                📎 Đính kèm (.docx/.pptx/.pdf/Ảnh)
                <input type="file" multiple accept=".docx,.pptx,.pdf,.jpg,.jpeg,.png,.webp" style="display:none;" onchange="GDNN_CM.onPickComposerFiles(event)"/>
              </label>
              <button type="button" class="btn btn-outline btn-sm" onclick="GDNN_CM.toggleComposerPoll()">📊 Thăm dò / Bỏ phiếu</button>
              ${(canMgr || canDel) ? `
                <label style="font-size:11.5px;font-weight:700;display:inline-flex;align-items:center;gap:4px;cursor:pointer;color:#92400e;">
                  <input type="checkbox" ${ui.composerPinned ? "checked" : ""} onchange="GDNN_CM.setComposerField('pinned', this.checked)"/> 📌 Ghim Đáng chú ý
                </label>` : ""}
            </div>
            <button type="button" class="btn btn-primary btn-sm" style="font-weight:800;" onclick="GDNN_CM.submitPost()">
              ${ui.editingRecalledId ? "📤 Đưa bài lên lại" : "📤 Đăng lên phòng"}
            </button>
          </div>
        </div>

        ${visiblePosts.length === 0 ? `
          <div class="card" style="text-align:center;padding:28px 16px;color:#64748b;">
            <div style="font-size:28px;margin-bottom:6px;">💬📘</div>
            <div style="font-weight:800;color:#0e2652;margin-bottom:4px;">${ui.tab === "dangchuy" ? "Chưa có bài viết nào được ghim Đáng chú ý" : "Phòng Hoạt động chuyên môn đã sẵn sàng!"}</div>
            <div style="font-size:12px;">Hãy đăng bài trao đổi đầu tiên, tạo thăm dò ý kiến hoặc gửi tài liệu (.docx, .pptx, .pdf, ảnh) để toàn Tổ cùng xem và thảo luận.</div>
          </div>` : visiblePosts.map(p => renderPostCard(state, y, currentUser, p, members.length)).join("")}`;
    }

    // Nội dung cột phải (3 tab: Chat Tổ | Lịch VN | Thành viên)
    let sideBodyHtml = "";
    if (ui.sideTab === "lich") {
      sideBodyHtml = `<div style="padding:10px;">${window.GDNN_LUNAR ? window.GDNN_LUNAR.renderWidgetHtml() : ""}</div>`;
    } else if (ui.sideTab === "thanhvien") {
      sideBodyHtml = `
        <div style="padding:10px;max-height:540px;overflow-y:auto;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <b style="font-size:12.5px;color:#0e2652;">👥 Thành viên phòng (${members.length})</b>
            ${canMgr ? `<button type="button" class="btn btn-outline btn-sm" onclick="GDNN_CM.openBgdAccessModal()">🔒 Phân quyền BGĐ</button>` : ""}
          </div>
          <div style="display:flex;flex-direction:column;gap:7px;">
            ${members.map(m => `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;background:#f8fafd;border:1px solid #e2ebf5;border-radius:9px;">
                <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                  <span class="cm-avatar sm">${esc(initials(m.fullName))}</span>
                  <div style="min-width:0;">
                    <div style="font-size:12.5px;font-weight:700;color:#0e2652;">${esc(m.fullName)}</div>
                    <div style="font-size:10.5px;color:#64748b;">@${esc(m.username)}</div>
                  </div>
                </div>
                <span class="cm-role-tag ${getRoleCss(m.role)}">${esc(m.roleLabel)}</span>
              </div>`).join("")}
          </div>
        </div>`;
    } else {
      // Tab Chat Tổ
      sideBodyHtml = `
        <div class="cm-chat-box">
          <div class="cm-chat-toolbar">
            <div style="display:flex;gap:4px;">
              <button type="button" class="btn btn-sm ${ui.chatFilter === "all" ? "btn-primary" : "btn-outline"}" style="padding:2px 8px;font-size:11px;" onclick="GDNN_CM.setChatFilter('all')">Tất cả</button>
              <button type="button" class="btn btn-sm ${ui.chatFilter === "file" ? "btn-primary" : "btn-outline"}" style="padding:2px 8px;font-size:11px;" onclick="GDNN_CM.setChatFilter('file')">📎 Có tệp</button>
            </div>
            <span style="color:#15803d;font-weight:700;">● Đồng bộ 2 chiều</span>
          </div>

          ${pinnedChat ? `
            <div class="cm-chat-pinned">
              <b>📌 Tin ghim:</b> ${esc(resolveDisplayName(state, pinnedChat.senderUsername, pinnedChat.senderName))}: ${esc((pinnedChat.content || "[Tệp đính kèm]").slice(0, 75))}
            </div>` : ""}

          <div id="cm-chat-scroll" class="cm-chat-list">
            ${visibleChat.length === 0 ? `<div style="text-align:center;color:#94a3b8;font-size:12px;margin:auto;">Chưa có tin nhắn nào. Hãy bắt đầu trao đổi chuyên môn với Tổ!</div>` :
              visibleChat.map(m => {
                const sName = resolveDisplayName(state, m.senderUsername, m.senderName);
                const sRole = resolveRole(state, m.senderUsername, m.senderRole);
                const isMine = canRecallItem(currentUser, m.senderUsername);
                const isRec = m.status === "recalled";
                return `
                  <div class="cm-chat-row ${isMine ? "is-mine" : ""}">
                    <div class="cm-chat-msg ${isMine ? "is-mine" : ""} ${isRec ? "is-recalled" : ""}">
                      <div class="cm-chat-meta">
                        <b class="cm-chat-author">${esc(sName)}</b>
                        <span class="cm-chat-time">${esc(m.createdAt)}</span>
                      </div>
                      ${m.replySnippet ? `<div class="cm-chat-quote">↩ <b>${esc(m.replyAuthor || "")}:</b> ${esc(m.replySnippet)}</div>` : ""}
                      ${isRec ? `<div style="font-style:italic;color:#92400e;font-size:12px;">↺ Tin nhắn đã thu hồi (chỉ người gửi &amp; Lãnh đạo thấy)</div>` : ""}
                      ${m.content ? `<div class="cm-chat-body">${esc(m.content)}</div>` : ""}
                      ${renderAttachmentList(m.attachments, "chat:" + m.id)}
                      ${(() => {
                        const rObj = m.reactions && typeof m.reactions === "object" ? m.reactions : {};
                        const rKeys = Object.keys(rObj).filter(em => Array.isArray(rObj[em]) && rObj[em].length > 0);
                        if (!rKeys.length) return "";
                        return `<div class="cm-chat-react-pills">${rKeys.map(em => `<button type="button" class="cm-chat-react-pill" onclick="GDNN_CM.reactChatMsg('${esc(m.id)}','${esc(em)}')" title="Bấm để thả / bỏ cảm xúc">${em} <span>${rObj[em].length}</span></button>`).join("")}</div>`;
                      })()}
                    </div>
                    <div class="cm-chat-hover-tools" data-msg-id="${esc(m.id)}">
                      <div class="cm-chat-more-wrap">
                        <button type="button" class="cm-chat-round-btn" title="Thêm tùy chọn (Thu hồi, Chuyển tiếp, Ghim...)" onclick="event.stopPropagation();GDNN_CM.toggleChatMenu(this)">⋮</button>
                        <div class="cm-chat-fb-menu" onclick="event.stopPropagation()">
                          ${!isRec && (isMine || canDel) ? `<button type="button" class="cm-fb-mi" onclick="GDNN_CM.recallChatMsg('${esc(m.id)}')">Thu hồi</button>` : ""}
                          ${isRec && (isMine || canDel) ? `<button type="button" class="cm-fb-mi" onclick="GDNN_CM.reloadChatMsg('${esc(m.id)}')">Tải lại để gửi</button>` : ""}
                          ${!isRec ? `<button type="button" class="cm-fb-mi" onclick="GDNN_CM.forwardChatMsg('${esc(m.id)}')">Chuyển tiếp</button>` : ""}
                          ${(canMgr || canDel) && !isRec ? `<button type="button" class="cm-fb-mi" onclick="GDNN_CM.pinChatMsg('${esc(m.id)}')">Ghim</button>` : ""}
                          ${canDel ? `<button type="button" class="cm-fb-mi is-danger" onclick="GDNN_CM.deleteChatMsg('${esc(m.id)}')">Xóa tin nhắn</button>` : ""}
                        </div>
                      </div>
                      ${!isRec ? `<button type="button" class="cm-chat-round-btn" title="Trả lời tin nhắn" onclick="GDNN_CM.setChatReply('${esc(m.id)}')">↩</button>` : ""}
                      ${!isRec ? `
                        <div class="cm-chat-react-wrap">
                          <button type="button" class="cm-chat-round-btn" title="Bày tỏ cảm xúc" onclick="event.stopPropagation();GDNN_CM.toggleChatReactBar(this)">☺</button>
                          <div class="cm-chat-emoji-pop" onclick="event.stopPropagation()">
                            ${["👍","❤️","😂","😮","🙏"].map(em => `<button type="button" onclick="GDNN_CM.reactChatMsg('${esc(m.id)}','${em}')">${em}</button>`).join("")}
                          </div>
                        </div>` : ""}
                    </div>
                  </div>`;
              }).join("")}
          </div>

          <div class="cm-chat-input-bar">
            ${ui.chatReplyTo ? `
              <div style="display:flex;justify-content:space-between;align-items:center;background:#eff6ff;padding:4px 8px;border-radius:6px;font-size:11px;color:#1b5fb5;">
                <span>↩️ Trả lời <b>${esc(ui.chatReplyTo.authorName)}</b>: ${esc(ui.chatReplyTo.snippet)}</span>
                <button type="button" class="cm-cmt-link" onclick="GDNN_CM.clearChatReply()">✕</button>
              </div>` : ""}
            ${ui.chatAtts.length ? `
              <div style="display:flex;flex-wrap:wrap;gap:4px;">
                ${ui.chatAtts.map((a, idx) => `<span class="badge badge-blue" style="font-size:10.5px;">${a.isImage ? "🖼️" : "📎"} ${esc(a.name)} <button type="button" style="border:none;background:none;color:#dc2626;cursor:pointer;" onclick="GDNN_CM.removeChatAtt(${idx})">✕</button></span>`).join("")}
              </div>` : ""}
            <div style="display:flex;gap:5px;align-items:center;">
              <label class="btn btn-outline btn-sm" style="cursor:pointer;padding:5px 8px;" title="Gửi tệp .docx, .pptx, .pdf hoặc Ảnh (không gửi Video)">
                📎
                <input type="file" multiple accept=".docx,.pptx,.pdf,.jpg,.jpeg,.png,.webp" style="display:none;" onchange="GDNN_CM.onPickChatFiles(event)"/>
              </label>
              <input id="cm-chat-inp" class="input" style="padding:6px 10px;font-size:12px;" value="${esc(ui.chatDraft)}" placeholder="Nhắn nhanh với tên ${esc(myName)}..." oninput="GDNN_CM.setChatDraft(this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();GDNN_CM.sendChat();}"/>
              <button type="button" class="btn btn-primary btn-sm" onclick="GDNN_CM.sendChat()">Gửi</button>
            </div>
          </div>
        </div>`;
    }

    return `
      <div class="cm-shell">
        <!-- BANNER GỌN ~176PX (PHƯƠNG ÁN 1D-PRO 3 LINH HOẠT) -->
        <section class="cm-banner-wrap">
          <div class="cm-banner-stage">
            ${cfg.coverDataUrl ? `<img src="${cfg.coverDataUrl}" alt="Ảnh bìa chuyên môn" class="cm-banner-img ${cfg.coverFit === "contain" ? "is-contain" : ""}" style="object-position:50% ${Number(cfg.coverPosY ?? 50)}%;"/>` : ""}
            <div class="cm-banner-overlay">
              <div class="cm-banner-top">
                ${todayInfo ? `<button type="button" class="cm-banner-lunar-pill" onclick="GDNN_LUNAR.openMonthModal()" title="Bấm mở Lịch vạn niên cả tháng">📅 ${esc(todayInfo.weekday)}, ${esc(todayInfo.solarStr)} • 🌙 ${esc(todayInfo.lunarShort)} (${esc(todayInfo.lunar.canChiYear)})</button>` : "<span></span>"}
                <div class="cm-banner-tools">
                  ${canMgr ? `
                    <label class="cm-glass-btn" title="Chọn ảnh bìa mới từ máy tính">
                      📷 Đổi ảnh bìa
                      <input type="file" accept=".jpg,.jpeg,.png,.webp" style="display:none;" onchange="GDNN_CM.onUploadCover(event)"/>
                    </label>
                    <button type="button" class="cm-glass-btn" onclick="GDNN_CM.toggleBannerAdjust()">⚙️ Căn ảnh</button>
                    <button type="button" class="cm-glass-btn is-amber" onclick="GDNN_CM.openBgdAccessModal()">🔒 Quyền BGĐ vào phòng</button>` : ""}
                </div>
              </div>
              <div class="cm-banner-bottom">
                <div>
                  <div class="cm-group-title">${esc(cfg.groupTitle)}</div>
                  <div class="cm-group-sub">🔒 Nhóm Chuyên môn Nội bộ • <b>${members.length} thành viên</b> • Đồng bộ 2 chiều Supabase • Chặn Video</div>
                </div>
                <span class="badge" style="background:rgba(255,255,255,0.2);color:#fff;border:1px solid rgba(255,255,255,0.35);">1D-Pro 3 Linh hoạt</span>
              </div>
            </div>
          </div>

          ${ui.showBannerAdjust && canMgr ? `
            <div class="cm-banner-adjust-bar">
              <b>⚙️ Căn chỉnh ảnh bìa:</b>
              <label style="display:inline-flex;align-items:center;gap:6px;">
                Vị trí dọc (<b>${Number(cfg.coverPosY ?? 50)}%</b>):
                <input type="range" min="0" max="100" value="${Number(cfg.coverPosY ?? 50)}" oninput="GDNN_CM.setCoverPosY(this.value)" onchange="GDNN_CM.saveCoverAdjust()"/>
              </label>
              <button type="button" class="btn btn-sm ${cfg.coverFit !== "contain" ? "btn-primary" : "btn-outline"}" onclick="GDNN_CM.setCoverFit('cover')">Phủ kín (Cover)</button>
              <button type="button" class="btn btn-sm ${cfg.coverFit === "contain" ? "btn-primary" : "btn-outline"}" onclick="GDNN_CM.setCoverFit('contain')">Vừa khung (Contain)</button>
              ${cfg.coverDataUrl ? `<button type="button" class="btn btn-outline btn-sm" onclick="GDNN_CM.resetCover()">↺ Ảnh nền mặc định</button>` : ""}
              <button type="button" class="btn btn-outline btn-sm" style="margin-left:auto;" onclick="GDNN_CM.toggleBannerAdjust()">✓ Xong</button>
            </div>` : ""}

          <div class="cm-nav-bar">
            <div class="cm-tabs">
              <button type="button" class="cm-tab ${ui.tab === "thaoluan" ? "active" : ""}" onclick="GDNN_CM.setTab('thaoluan')">💬 Thảo luận</button>
              <button type="button" class="cm-tab ${ui.tab === "dangchuy" ? "active" : ""}" onclick="GDNN_CM.setTab('dangchuy')">📌 Đáng chú ý (${pinnedPosts.length})</button>
              <button type="button" class="cm-tab ${ui.tab === "tailieu" ? "active" : ""}" onclick="GDNN_CM.setTab('tailieu')">📂 Tài liệu &amp; Ảnh (${allFiles.length})</button>
              <button type="button" class="cm-tab ${ui.tab === "lichvn" ? "active" : ""}" onclick="GDNN_CM.setTab('lichvn')">🗓️ Lịch vạn niên</button>
              <button type="button" class="cm-tab ${ui.tab === "noiquy" ? "active" : ""}" onclick="GDNN_CM.setTab('noiquy')">📘 Hướng dẫn</button>
            </div>
            <div class="cm-nav-right">
              <input class="cm-search-input" value="${esc(ui.search)}" placeholder="🔍 Tìm bài viết, tài liệu, GV..." oninput="GDNN_CM.setSearch(this.value)"/>
              <button type="button" class="btn btn-sm ${ui.chatExpanded ? "btn-primary" : "btn-outline"}" onclick="GDNN_CM.toggleChatExpand()" title="Phóng to hoặc thu gọn khung Chat Tổ 1 chạm">
                ${ui.chatExpanded ? "⤡ Thu gọn Chat" : "⤢ Phóng to Chat"}
              </button>
            </div>
          </div>
        </section>

        <!-- KHÔNG GIAN LÀM VIỆC 2 CỘT LINH HOẠT -->
        <div class="cm-workspace ${ui.chatExpanded ? "is-chat-expanded" : ""}">
          <div class="cm-main-col">
            ${mainTabHtml}
          </div>

          <aside class="cm-side-col">
            <div class="cm-side-panel">
              <div class="cm-side-tabs">
                <div class="cm-side-tab-btns">
                  <button type="button" class="cm-side-tab ${ui.sideTab === "chat" ? "active" : ""}" onclick="GDNN_CM.setSideTab('chat')">💬 Chat Tổ</button>
                  <button type="button" class="cm-side-tab ${ui.sideTab === "lich" ? "active" : ""}" onclick="GDNN_CM.setSideTab('lich')">📅 Lịch VN</button>
                  <button type="button" class="cm-side-tab ${ui.sideTab === "thanhvien" ? "active" : ""}" onclick="GDNN_CM.setSideTab('thanhvien')">👥 (${members.length})</button>
                </div>
                <button type="button" class="btn btn-outline btn-sm" style="padding:3px 7px;font-size:11px;" onclick="GDNN_CM.toggleChatExpand()" title="Phóng to / Thu gọn cột phải">
                  ${ui.chatExpanded ? "⤡" : "⤢"}
                </button>
              </div>
              ${sideBodyHtml}
            </div>
          </aside>
        </div>
      </div>`;
  }

  // ==================== HÀNH ĐỘNG TƯƠNG TÁC ====================
  function rerender() {
    const c = ctx();
    if (c) c.renderCurrentModule();
  }

  async function saveAndRefresh() {
    const c = ctx();
    if (!c) return;
    await c.save();
    c.renderCurrentModule();
  }

  return {
    ensureRoomState,
    isUserAllowedInRoom,
    canManageRoom,
    canDeleteItem,
    renderView,

    setTab(t) { ui.tab = t; rerender(); },
    setSideTab(t) { ui.sideTab = t; rerender(); },
    setFileFilter(f) { ui.fileFilter = f; rerender(); },
    setChatFilter(f) { ui.chatFilter = f; rerender(); },
    setSearch(v) { ui.search = String(v || ""); rerender(); },
    toggleChatExpand() { ui.chatExpanded = !ui.chatExpanded; rerender(); },
    toggleBannerAdjust() { ui.showBannerAdjust = !ui.showBannerAdjust; rerender(); },

    setComposerField(k, v) {
      if (k === "title") ui.composerTitle = v;
      else if (k === "content") ui.composerContent = v;
      else if (k === "pinned") ui.composerPinned = Boolean(v);
      else if (k === "pollQ") ui.composerPollQ = v;
      else if (k === "pollMulti") ui.composerPollMulti = Boolean(v);
    },

    toggleComposerPoll() { ui.showComposerPoll = !ui.showComposerPoll; rerender(); },
    setPollOption(idx, val) { ui.composerPollOpts[idx] = val; },
    addPollOption() { if (ui.composerPollOpts.length < 8) { ui.composerPollOpts.push(""); rerender(); } },
    removePollOption(idx) { if (ui.composerPollOpts.length > 2) { ui.composerPollOpts.splice(idx, 1); rerender(); } },
    removeComposerAtt(idx) { ui.composerAtts.splice(idx, 1); rerender(); },
    cancelEditRecalled() {
      ui.editingRecalledId = "";
      ui.composerTitle = "";
      ui.composerContent = "";
      ui.composerAtts = [];
      ui.showComposerPoll = false;
      rerender();
    },

    async onPickComposerFiles(e) {
      const files = e && e.target && e.target.files;
      if (!files || !files.length) return;
      const added = await processSelectedFiles(files);
      e.target.value = "";
      if (added.length) {
        ui.composerAtts = ui.composerAtts.concat(added);
        rerender();
      }
    },

    async onUploadCover(e) {
      const c = ctx();
      if (!c || !canManageRoom(c.currentUser)) return;
      const f = e && e.target && e.target.files && e.target.files[0];
      if (!f) return;
      e.target.value = "";
      const chk = validateFileAllowed(f);
      if (!chk.ok || !chk.isImage) return c.toast("Vui lòng chọn tệp ảnh (.jpg, .png, .webp) làm ảnh bìa!", "warn");
      const y = ensureRoomState(c.activeYear);
      y.cmConfig.coverDataUrl = await compressImageToDataUrl(f, 1280, 0.8);
      y.cmConfig._updatedAt = new Date().toISOString();
      ui.showBannerAdjust = true;
      await saveAndRefresh();
      c.toast("📷 Đã cập nhật ảnh bìa phòng chuyên môn!", "ok");
    },

    setCoverPosY(val) {
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      y.cmConfig.coverPosY = Math.max(0, Math.min(100, Number(val || 50)));
      const img = document.querySelector(".cm-banner-img");
      if (img) img.style.objectPosition = `50% ${y.cmConfig.coverPosY}%`;
    },

    async saveCoverAdjust() {
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      y.cmConfig._updatedAt = new Date().toISOString();
      await saveAndRefresh();
    },

    async setCoverFit(mode) {
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      y.cmConfig.coverFit = mode === "contain" ? "contain" : "cover";
      y.cmConfig._updatedAt = new Date().toISOString();
      await saveAndRefresh();
    },

    async resetCover() {
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      y.cmConfig.coverDataUrl = "";
      y.cmConfig.coverPosY = 50;
      y.cmConfig.coverFit = "cover";
      y.cmConfig._updatedAt = new Date().toISOString();
      await saveAndRefresh();
      c.toast("↺ Đã khôi phục nền banner mặc định!", "info");
    },

    openBgdAccessModal() {
      const c = ctx();
      if (!c || !canManageRoom(c.currentUser)) return c && c.toast("🔒 Chỉ Admin hoặc Tổ trưởng mới được phân quyền vào phòng!", "warn");
      const y = ensureRoomState(c.activeYear);
      const users = (c.state.auth && c.state.auth.users) || [];
      const bgdAndOther = users.filter(u => u && u.active !== false && ["giam_doc", "pho_giam_doc", "giao_vu", "ke_toan", "ban_tuyen_sinh"].includes(String(u.role || "").toLowerCase()));
      const allowedSet = new Set((y.cmConfig.allowedBgdUsernames || []).map(x => String(x || "").toLowerCase()));

      const body = `
        <div style="font-size:12.5px;color:#475569;margin-bottom:10px;line-height:1.55;">
          Mặc định <b>Tổ trưởng, Tổ phó, Giáo viên</b> được tham gia phòng.<br/>
          Tích chọn các tài khoản <b>Ban Giám đốc (Giám đốc &amp; 2 Phó Giám đốc)</b> hoặc bộ phận khác được phép vào xem &amp; tương tác trong phòng Hoạt động chuyên môn:
        </div>
        ${bgdAndOther.length === 0 ? `<div style="padding:14px;background:#f8fafc;border-radius:8px;font-size:12.5px;color:#64748b;">Chưa có tài khoản Ban Giám đốc hoặc bộ phận khác trong danh sách người dùng.</div>` : `
          <div style="display:flex;flex-direction:column;gap:7px;">
            ${bgdAndOther.map(u => {
              const uk = String(u.username || "").toLowerCase();
              const checked = allowedSet.has(uk) || Boolean(u.permissions && u.permissions.specialPerms && u.permissions.specialPerms.canAccessProfRoom);
              return `
                <label style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 11px;background:#f8fafd;border:1px solid #d5e2f0;border-radius:9px;cursor:pointer;">
                  <div>
                    <b style="color:#0e2652;">${esc(u.fullName || u.username)}</b>
                    <span class="cm-role-tag ${getRoleCss(u.role)}" style="margin-left:6px;">${esc(getRoleLabel(u.role))}</span>
                    <div style="font-size:11px;color:#64748b;">@${esc(u.username)}</div>
                  </div>
                  <input type="checkbox" class="cm-bgd-perm-chk" value="${esc(uk)}" ${checked ? "checked" : ""} style="width:17px;height:17px;"/>
                </label>`;
            }).join("")}
          </div>`}`;
      c.openModal(
        "🔒 Phân quyền Ban Giám đốc & Bộ phận vào Phòng Chuyên môn",
        body,
        `<button type="button" class="btn btn-outline btn-sm" onclick="GDNN_APP.closeModal()">Hủy</button>
         <button type="button" class="btn btn-primary btn-sm" onclick="GDNN_CM.saveBgdAccessModal()">💾 Lưu phân quyền</button>`
      );
    },

    async saveBgdAccessModal() {
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      const chks = Array.from(document.querySelectorAll(".cm-bgd-perm-chk"));
      const allowed = chks.filter(x => x.checked).map(x => String(x.value || "").toLowerCase());
      y.cmConfig.allowedBgdUsernames = allowed;
      y.cmConfig._updatedAt = new Date().toISOString();

      // Đồng bộ cờ specialPerms.canAccessProfRoom trên tài khoản (nếu người dùng là Admin)
      if (window.GDNN_AUTH && window.GDNN_AUTH.isAdmin(c.currentUser)) {
        chks.forEach(chk => {
          const uk = String(chk.value || "").toLowerCase();
          const u = (c.state.auth.users || []).find(x => String(x.username || "").toLowerCase() === uk);
          if (!u) return;
          const p = window.GDNN_AUTH.normalizePermissions(u.permissions, u.role);
          p.permMode = "manual";
          p.specialPerms = Object.assign({}, p.specialPerms || {}, { canAccessProfRoom: chk.checked });
          if (chk.checked && !p.allowedModules.includes("hoatdongcm")) p.allowedModules.push("hoatdongcm");
          if (!chk.checked) p.allowedModules = p.allowedModules.filter(m => m !== "hoatdongcm");
          window.GDNN_AUTH.updateUserPermissions(c.state, u.id, p, u.assignedClasses || ["ALL"]);
        });
      }

      c.closeModal();
      await saveAndRefresh();
      if (c.renderSidebarUserBox) c.renderSidebarUserBox();
      c.toast(`✅ Đã lưu phân quyền vào phòng (${allowed.length} tài khoản được mở khóa)!`, "ok");
    },

    openEditRulesModal() {
      const c = ctx();
      if (!c || !canManageRoom(c.currentUser)) return;
      const y = ensureRoomState(c.activeYear);
      c.openModal(
        "✏️ Chỉnh sửa Nội quy Phòng Chuyên môn",
        `<textarea id="cm-rules-edit" class="textarea" style="min-height:170px;">${esc(y.cmConfig.rulesText)}</textarea>`,
        `<button type="button" class="btn btn-outline btn-sm" onclick="GDNN_APP.closeModal()">Hủy</button>
         <button type="button" class="btn btn-primary btn-sm" onclick="GDNN_CM.saveRulesModal()">💾 Lưu nội quy</button>`
      );
    },

    async saveRulesModal() {
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      y.cmConfig.rulesText = (document.getElementById("cm-rules-edit")?.value || "").trim();
      y.cmConfig._updatedAt = new Date().toISOString();
      c.closeModal();
      await saveAndRefresh();
      c.toast("✅ Đã cập nhật nội quy phòng chuyên môn!", "ok");
    },

    async submitPost() {
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      const title = String(ui.composerTitle || "").trim();
      const content = String(ui.composerContent || "").trim();
      const isPoll = ui.showComposerPoll;
      const pollOpts = isPoll
        ? ui.composerPollOpts.map(s => String(s || "").trim()).filter(Boolean).map((lbl, i) => ({ id: "opt_" + (i + 1), label: lbl }))
        : [];
      if (!title && !content && !ui.composerAtts.length && !pollOpts.length) {
        return c.toast("Vui lòng nhập nội dung, đính kèm tệp hoặc tạo thăm dò ý kiến!", "warn");
      }
      if (isPoll && pollOpts.length < 2) {
        return c.toast("Thăm dò ý kiến cần ít nhất 2 lựa chọn!", "warn");
      }

      const nowStr = new Date().toLocaleString("vi-VN");
      const nowIso = new Date().toISOString();
      const u = c.currentUser || { username: "admin", fullName: "Quản trị viên", role: "admin" };
      const uName = resolveDisplayName(c.state, u.username, u.fullName);

      if (ui.editingRecalledId) {
        const ex = y.cmPosts.find(p => p.id === ui.editingRecalledId);
        if (ex) {
          ex.title = title;
          ex.content = content;
          ex.attachments = JSON.parse(JSON.stringify(ui.composerAtts));
          ex.isPinned = (canManageRoom(u) || canDeleteItem(u)) ? ui.composerPinned : ex.isPinned;
          ex.status = "active";
          ex.republishedAt = nowStr;
          ex._updatedAt = nowIso;
          ex._updatedBy = u.username;
        }
      } else {
        y.cmPosts.unshift({
          id: "CMP-" + Date.now() + "-" + Math.floor(Math.random() * 999),
          postType: isPoll ? "poll" : (ui.composerAtts.length ? "doc" : "post"),
          title,
          content,
          isPinned: (canManageRoom(u) || canDeleteItem(u)) ? ui.composerPinned : false,
          authorUsername: u.username,
          authorName: uName,
          authorRole: u.role || "teacher",
          attachments: JSON.parse(JSON.stringify(ui.composerAtts)),
          pollQuestion: isPoll ? (String(ui.composerPollQ || "").trim() || title || "Thăm dò ý kiến chuyên môn") : "",
          pollOptions: pollOpts,
          pollMulti: Boolean(ui.composerPollMulti),
          reactions: {},
          status: "active",
          createdAt: nowStr,
          _updatedAt: nowIso,
          _updatedBy: u.username
        });
      }

      const wasRepub = Boolean(ui.editingRecalledId);
      ui.editingRecalledId = "";
      ui.composerTitle = "";
      ui.composerContent = "";
      ui.composerPinned = false;
      ui.composerAtts = [];
      ui.showComposerPoll = false;
      ui.composerPollQ = "";
      ui.composerPollOpts = ["Đồng ý triển khai", "Cần góp ý điều chỉnh thêm"];
      ui.composerPollMulti = false;

      await saveAndRefresh();
      c.toast(wasRepub ? "📤 Đã đưa bài viết lên lại phòng chuyên môn!" : "✅ Đã đăng bài lên phòng Hoạt động chuyên môn!", "ok");
    },

    async togglePinPost(postId) {
      const c = ctx();
      if (!c || (!canManageRoom(c.currentUser) && !canDeleteItem(c.currentUser))) return;
      const y = ensureRoomState(c.activeYear);
      const p = y.cmPosts.find(x => x.id === postId);
      if (!p) return;
      p.isPinned = !p.isPinned;
      p._updatedAt = new Date().toISOString();
      await saveAndRefresh();
      c.toast(p.isPinned ? "📌 Đã ghim vào mục Đáng chú ý!" : "Đã bỏ ghim bài viết.", "ok");
    },

    async recallPost(postId) {
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      const p = y.cmPosts.find(x => x.id === postId);
      if (!p) return;
      if (!canDeleteItem(c.currentUser) && !canRecallItem(c.currentUser, p.authorUsername)) {
        return c.toast("🔒 Bạn chỉ có thể thu hồi bài viết do chính mình đăng!", "warn");
      }
      if (!confirm("Thu hồi bài viết này để chỉnh sửa và đăng lại? (Bài sẽ ẩn khỏi mọi người nhưng bạn vẫn tải lại được nội dung)")) return;
      p.status = "recalled";
      p.isPinned = false;
      p.recalledAt = new Date().toLocaleString("vi-VN");
      p._updatedAt = new Date().toISOString();
      await saveAndRefresh();
      c.toast("↩️ Đã thu hồi bài viết! Bấm 'Tải lại nội dung & Đăng lại' khi cần chỉnh sửa.", "warn");
    },

    reloadRecalledPost(postId) {
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      const p = y.cmPosts.find(x => x.id === postId);
      if (!p) return;
      ui.editingRecalledId = p.id;
      ui.composerTitle = p.title || "";
      ui.composerContent = p.content || "";
      ui.composerPinned = Boolean(p.isPinned);
      ui.composerAtts = JSON.parse(JSON.stringify(p.attachments || []));
      ui.tab = "thaoluan";
      rerender();
      setTimeout(() => document.getElementById("cm-comp-content")?.focus(), 40);
      c.toast("📥 Đã tải lại nội dung & tệp đính kèm lên khung soạn thảo!", "info");
    },

    async deletePost(postId) {
      const c = ctx();
      if (!c) return;
      if (!canDeleteItem(c.currentUser)) {
        return c.toast("🔒 Chỉ Admin hoặc Ban Giám đốc mới có quyền Xóa! Các tài khoản khác dùng nút Thu hồi.", "warn");
      }
      const y = ensureRoomState(c.activeYear);
      const p = y.cmPosts.find(x => x.id === postId);
      if (!p || !confirm("Xóa vĩnh viễn bài viết này trên toàn bộ 15 máy?")) return;
      y.cmPosts = y.cmPosts.filter(x => x.id !== postId);
      const removedCmts = y.cmComments.filter(cm => cm.postId === postId);
      y.cmComments = y.cmComments.filter(cm => cm.postId !== postId);
      const removedVotes = y.cmVotes.filter(v => v.postId === postId);
      y.cmVotes = y.cmVotes.filter(v => v.postId !== postId);

      const actor = (c.currentUser && c.currentUser.username) || "admin";
      if (window.GDNN_CLOUD && window.GDNN_CLOUD.markRecordDeleted) {
        await window.GDNN_CLOUD.markRecordDeleted(c.state, y.id, "cm_posts", postId, actor);
        for (const cm of removedCmts) await window.GDNN_CLOUD.markRecordDeleted(c.state, y.id, "cm_comments", cm.id, actor);
        for (const vt of removedVotes) await window.GDNN_CLOUD.markRecordDeleted(c.state, y.id, "cm_votes", vt.id, actor);
      }
      await saveAndRefresh();
      c.toast("🗑️ Đã xóa bài viết và đồng bộ xóa lên Cloud!", "warn");
    },

    async toggleReaction(postId, key) {
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      const p = y.cmPosts.find(x => x.id === postId);
      if (!p) return;
      const uKey = String((c.currentUser && c.currentUser.username) || "admin").toLowerCase();
      p.reactions = p.reactions || {};
      const arr = Array.isArray(p.reactions[key]) ? p.reactions[key] : [];
      const idx = arr.indexOf(uKey);
      if (idx >= 0) arr.splice(idx, 1);
      else arr.push(uKey);
      p.reactions[key] = arr;
      p._updatedAt = new Date().toISOString();
      await saveAndRefresh();
    },

    async toggleVote(postId, optId) {
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      const p = y.cmPosts.find(x => x.id === postId);
      if (!p) return;
      const u = c.currentUser || { username: "admin", fullName: "Quản trị viên" };
      const uKey = String(u.username || "admin").toLowerCase();
      const voteId = `${postId}__${uKey}`;
      let v = y.cmVotes.find(x => x.id === voteId || (x.postId === postId && String(x.userUsername || "").toLowerCase() === uKey));
      if (!v) {
        v = {
          id: voteId,
          postId,
          userUsername: u.username,
          userName: resolveDisplayName(c.state, u.username, u.fullName),
          optionIds: [optId],
          _updatedAt: new Date().toISOString()
        };
        y.cmVotes.push(v);
      } else {
        let cur = Array.isArray(v.optionIds) ? [...v.optionIds] : [];
        if (p.pollMulti) {
          cur = cur.includes(optId) ? cur.filter(x => x !== optId) : cur.concat([optId]);
        } else {
          cur = cur.includes(optId) ? [] : [optId];
        }
        v.optionIds = cur;
        v.userName = resolveDisplayName(c.state, u.username, u.fullName);
        v._updatedAt = new Date().toISOString();
      }
      await saveAndRefresh();
    },

    setCommentReply(postId, commentId, authorName) {
      ui.replyToComment[postId] = { commentId, authorName };
      rerender();
      setTimeout(() => document.getElementById("cm-cmt-inp-" + postId)?.focus(), 30);
    },

    clearCommentReply(postId) {
      delete ui.replyToComment[postId];
      rerender();
    },

    async submitComment(postId) {
      const c = ctx();
      if (!c) return;
      const inp = document.getElementById("cm-cmt-inp-" + postId);
      const txt = (inp && inp.value || "").trim();
      if (!txt) return;
      const y = ensureRoomState(c.activeYear);
      const u = c.currentUser || { username: "admin", fullName: "Quản trị viên", role: "admin" };
      const rTarget = ui.replyToComment[postId] || null;
      y.cmComments.push({
        id: "CMC-" + Date.now() + "-" + Math.floor(Math.random() * 999),
        postId,
        parentId: rTarget ? rTarget.commentId : "",
        authorUsername: u.username,
        authorName: resolveDisplayName(c.state, u.username, u.fullName),
        authorRole: u.role || "teacher",
        content: txt,
        status: "active",
        createdAt: new Date().toLocaleString("vi-VN"),
        _updatedAt: new Date().toISOString()
      });
      delete ui.replyToComment[postId];
      await saveAndRefresh();
    },

    async recallComment(cmtId) {
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      const cm = y.cmComments.find(x => x.id === cmtId);
      if (!cm || (!canDeleteItem(c.currentUser) && !canRecallItem(c.currentUser, cm.authorUsername))) return;
      cm.status = "recalled";
      cm._updatedAt = new Date().toISOString();
      await saveAndRefresh();
      c.toast("↩️ Đã thu hồi bình luận.", "info");
    },

    async deleteComment(cmtId) {
      const c = ctx();
      if (!c || !canDeleteItem(c.currentUser)) return c && c.toast("🔒 Chỉ Admin hoặc Ban Giám đốc được xóa bình luận!", "warn");
      const y = ensureRoomState(c.activeYear);
      y.cmComments = y.cmComments.filter(x => x.id !== cmtId && x.parentId !== cmtId);
      if (window.GDNN_CLOUD && window.GDNN_CLOUD.markRecordDeleted) {
        await window.GDNN_CLOUD.markRecordDeleted(c.state, y.id, "cm_comments", cmtId, (c.currentUser && c.currentUser.username) || "admin");
      }
      await saveAndRefresh();
    },

    // ==================== CHAT TỔ ====================
    setChatDraft(v) { ui.chatDraft = v; },
    setChatReply(msgId) {
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      const m = y.cmChat.find(x => x.id === msgId);
      if (!m) return;
      ui.chatReplyTo = {
        id: m.id,
        authorName: resolveDisplayName(c.state, m.senderUsername, m.senderName),
        snippet: (m.content || "[Tệp đính kèm]").slice(0, 55)
      };
      rerender();
      setTimeout(() => document.getElementById("cm-chat-inp")?.focus(), 30);
    },
    clearChatReply() { ui.chatReplyTo = null; rerender(); },
    removeChatAtt(idx) { ui.chatAtts.splice(idx, 1); rerender(); },

    async onPickChatFiles(e) {
      const files = e && e.target && e.target.files;
      if (!files || !files.length) return;
      const added = await processSelectedFiles(files);
      e.target.value = "";
      if (added.length) {
        ui.chatAtts = ui.chatAtts.concat(added);
        rerender();
      }
    },

    async sendChat() {
      const c = ctx();
      if (!c) return;
      const txt = String(ui.chatDraft || "").trim();
      if (!txt && !ui.chatAtts.length) return;
      const y = ensureRoomState(c.activeYear);
      const u = c.currentUser || { username: "admin", fullName: "Quản trị viên", role: "admin" };
      y.cmChat.push({
        id: "CMM-" + Date.now() + "-" + Math.floor(Math.random() * 999),
        senderUsername: u.username,
        senderName: resolveDisplayName(c.state, u.username, u.fullName),
        senderRole: u.role || "teacher",
        content: txt,
        attachments: JSON.parse(JSON.stringify(ui.chatAtts)),
        replyToId: ui.chatReplyTo ? ui.chatReplyTo.id : "",
        replyAuthor: ui.chatReplyTo ? ui.chatReplyTo.authorName : "",
        replySnippet: ui.chatReplyTo ? ui.chatReplyTo.snippet : "",
        status: "active",
        createdAt: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) + " " + new Date().toLocaleDateString("vi-VN"),
        _updatedAt: new Date().toISOString()
      });
      ui.chatDraft = "";
      ui.chatAtts = [];
      ui.chatReplyTo = null;
      await saveAndRefresh();
      setTimeout(() => {
        const el = document.getElementById("cm-chat-scroll");
        if (el) el.scrollTop = el.scrollHeight;
      }, 40);
    },

    toggleChatMenu(btnEl) {
      const wrap = btnEl && btnEl.closest(".cm-chat-more-wrap");
      if (!wrap) return;
      const willOpen = !wrap.classList.contains("is-open");
      document.querySelectorAll(".cm-chat-more-wrap.is-open, .cm-chat-react-wrap.is-open").forEach(el => el.classList.remove("is-open"));
      if (willOpen) wrap.classList.add("is-open");
    },

    toggleChatReactBar(btnEl) {
      const wrap = btnEl && btnEl.closest(".cm-chat-react-wrap");
      if (!wrap) return;
      const willOpen = !wrap.classList.contains("is-open");
      document.querySelectorAll(".cm-chat-more-wrap.is-open, .cm-chat-react-wrap.is-open").forEach(el => el.classList.remove("is-open"));
      if (willOpen) wrap.classList.add("is-open");
    },

    forwardChatMsg(msgId) {
      document.querySelectorAll(".cm-chat-more-wrap.is-open").forEach(el => el.classList.remove("is-open"));
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      const m = y.cmChat.find(x => x.id === msgId);
      if (!m) return;
      const txt = `[Chuyển tiếp từ ${m.senderName || "GV"}]: ${m.content || "[Tệp đính kèm]"}`;
      ui.chatDraft = txt;
      try { navigator.clipboard && navigator.clipboard.writeText(txt); } catch {}
      rerender();
      setTimeout(() => document.getElementById("cm-chat-inp")?.focus(), 30);
      c.toast("↪️ Đã sao chép & đưa nội dung chuyển tiếp vào ô nhập tin nhắn!", "ok");
    },

    async reactChatMsg(msgId, emoji) {
      document.querySelectorAll(".cm-chat-react-wrap.is-open").forEach(el => el.classList.remove("is-open"));
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      const m = y.cmChat.find(x => x.id === msgId);
      if (!m) return;
      if (!m.reactions || typeof m.reactions !== "object") m.reactions = {};
      if (!Array.isArray(m.reactions[emoji])) m.reactions[emoji] = [];
      const me = String((c.currentUser && c.currentUser.username) || "admin").toLowerCase();
      const idx = m.reactions[emoji].indexOf(me);
      if (idx >= 0) m.reactions[emoji].splice(idx, 1);
      else m.reactions[emoji].push(me);
      m._updatedAt = new Date().toISOString();
      await saveAndRefresh();
    },

    async pinChatMsg(msgId) {
      const c = ctx();
      if (!c || (!canManageRoom(c.currentUser) && !canDeleteItem(c.currentUser))) return;
      const y = ensureRoomState(c.activeYear);
      y.cmConfig.pinnedChatId = y.cmConfig.pinnedChatId === msgId ? "" : msgId;
      y.cmConfig._updatedAt = new Date().toISOString();
      await saveAndRefresh();
      c.toast(y.cmConfig.pinnedChatId ? "📌 Đã ghim tin nhắn lên đầu Chat Tổ!" : "Đã bỏ ghim tin nhắn.", "ok");
    },

    async recallChatMsg(msgId) {
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      const m = y.cmChat.find(x => x.id === msgId);
      if (!m || (!canDeleteItem(c.currentUser) && !canRecallItem(c.currentUser, m.senderUsername))) return;
      m.status = "recalled";
      m._updatedAt = new Date().toISOString();
      await saveAndRefresh();
      c.toast("↩️ Đã thu hồi tin nhắn! Bấm 'Tải lại' nếu muốn sửa gửi lại.", "info");
    },

    reloadChatMsg(msgId) {
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      const m = y.cmChat.find(x => x.id === msgId);
      if (!m) return;
      ui.chatDraft = m.content || "";
      ui.chatAtts = JSON.parse(JSON.stringify(m.attachments || []));
      rerender();
      setTimeout(() => document.getElementById("cm-chat-inp")?.focus(), 30);
    },

    async deleteChatMsg(msgId) {
      const c = ctx();
      if (!c || !canDeleteItem(c.currentUser)) return c && c.toast("🔒 Chỉ Admin hoặc Ban Giám đốc mới có quyền Xóa!", "warn");
      const y = ensureRoomState(c.activeYear);
      y.cmChat = y.cmChat.filter(x => x.id !== msgId);
      if (y.cmConfig.pinnedChatId === msgId) y.cmConfig.pinnedChatId = "";
      if (window.GDNN_CLOUD && window.GDNN_CLOUD.markRecordDeleted) {
        await window.GDNN_CLOUD.markRecordDeleted(c.state, y.id, "cm_chat", msgId, (c.currentUser && c.currentUser.username) || "admin");
      }
      await saveAndRefresh();
    },

    downloadAttachment(scopeId, idx) {
      const c = ctx();
      if (!c) return;
      const y = ensureRoomState(c.activeYear);
      const [kind, id] = String(scopeId || "").split(":");
      const item = kind === "chat"
        ? (y.cmChat || []).find(x => x.id === id)
        : (y.cmPosts || []).find(x => x.id === id);
      const att = item && Array.isArray(item.attachments) ? item.attachments[idx] : null;
      if (!att || !att.dataUrl) return c.toast("Không tìm thấy dữ liệu tệp đính kèm!", "warn");
      const a = document.createElement("a");
      a.href = att.dataUrl;
      a.download = att.name || "tai-lieu";
      document.body.appendChild(a);
      a.click();
      setTimeout(() => a.remove(), 150);
    }
  };
})();
if (typeof document !== "undefined") {
  document.addEventListener("click", () => {
    document.querySelectorAll(".cm-chat-more-wrap.is-open, .cm-chat-react-wrap.is-open").forEach(el => el.classList.remove("is-open"));
  });
}
