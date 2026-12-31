// Mô-đun Hộp thoại Thông báo & Giám sát Tương tác 2 chiều — CÔ LẬP TUYỆT ĐỐI THEO VỊ TRÍ / BỘ PHẬN (v3.9.1)
// Quy ước:
//  - Admin: giám sát toàn bộ thông báo của tất cả các bộ phận.
//  - Các vị trí khác (Giáo viên, Tổ CM, Ban Tuyển sinh, Giáo vụ, Kế toán, Ban Giám đốc): CHỈ nhìn thấy thông báo thuộc nhiệm vụ/bộ phận của mình & tin do chính mình gửi — KHÔNG dùng chung dữ liệu thông báo giữa các bộ phận khác nhau!
//  - Trạng thái: ĐỎ (🔴 Chưa đọc) -> XANH LÁ (🟢 Đã đọc) theo từng tài khoản.
window.GDNN_NOTIF = (function () {
  const CHANNELS = {
    gv_tocm: { label: "Giáo viên ↔ Tổ chuyên môn",     icon: "📋", badge: "badge-blue",   roles: ["teacher", "to_truong", "to_pho"] },
    gv_bgd:  { label: "Chuyên môn ↔ Ban Giám đốc",     icon: "🏛️", badge: "badge-indigo", roles: ["teacher", "to_truong", "to_pho", "giam_doc", "pho_giam_doc"] },
    gv_bts:  { label: "Tuyển sinh ↔ Ban Tuyển sinh",   icon: "📥", badge: "badge-warn",   roles: ["teacher", "ban_tuyen_sinh"] },
    gvu_bgd: { label: "Giáo vụ ↔ Ban Giám đốc",        icon: "🧾", badge: "badge-ok",     roles: ["giao_vu", "giam_doc", "pho_giam_doc"] },
    kt_bgd:  { label: "Kế toán ↔ Ban Giám đốc",        icon: "💼", badge: "badge-blue",   roles: ["ke_toan", "giam_doc", "pho_giam_doc"] }
  };

  const CATEGORIES = {
    ppct:     { label: "PPCT / KHGD",          icon: "📅" },
    giaoan:   { label: "Giáo án",              icon: "📘" },
    dekt:     { label: "Đề kiểm tra",          icon: "📝" },
    bangdiem: { label: "Bảng điểm & Sổ sách",  icon: "📊" },
    tuyensinh:{ label: "Tuyển sinh",           icon: "📥" },
    chungtu:  { label: "Chứng từ lớp",         icon: "🧾" },
    ketoan:   { label: "Kế toán & Giải ngân",  icon: "💼" },
    chung:    { label: "Trao đổi nội bộ",      icon: "💬" }
  };

  function ensureNotifications(state) {
    if (!state || typeof state !== "object") return [];
    if (!Array.isArray(state.notifications)) state.notifications = [];
    return state.notifications;
  }

  function actorKey(user) {
    if (!user) return "guest";
    return String(user.username || user.fullName || user.role || "guest").trim().toLowerCase();
  }

  function getAllowedChannelsForUser(user) {
    if (!user || user.role === "admin") return Object.keys(CHANNELS);
    const r = String(user.role || "").toLowerCase();
    return Object.keys(CHANNELS).filter(k => CHANNELS[k].roles.includes(r));
  }

  // Danh sách bộ phận được phép gửi tin nhắn trao đổi tương ứng đúng chức năng của từng vị trí!
  function getAllowedSendTargetsForUser(user) {
    const r = (!user || user.role === "admin") ? "admin" : String(user.role || "teacher").toLowerCase();
    const allTargets = [
      { val: "gv_tocm||to_truong,to_pho||Tổ chuyên môn",        label: "📋 Tổ trưởng / Tổ phó chuyên môn",  forRoles: ["admin", "teacher", "giam_doc", "pho_giam_doc"] },
      { val: "gv_bgd||giam_doc,pho_giam_doc||Ban Giám đốc",     label: "🏛️ Ban Giám đốc Trung tâm",        forRoles: ["admin", "teacher", "to_truong", "to_pho"] },
      { val: "gv_tocm||teacher||Giáo viên giảng dạy",           label: "👨‍🏫 Giáo viên giảng dạy",            forRoles: ["admin", "to_truong", "to_pho", "giam_doc", "pho_giam_doc", "ban_tuyen_sinh"] },
      { val: "gv_bts||ban_tuyen_sinh||Ban Tuyển sinh",          label: "📥 Ban Tuyển sinh",                forRoles: ["admin", "teacher", "giam_doc", "pho_giam_doc"] },
      { val: "gvu_bgd||giam_doc,pho_giam_doc||Ban Giám đốc",    label: "🏛️ Ban Giám đốc (Duyệt Chứng từ)", forRoles: ["giao_vu"] },
      { val: "gvu_bgd||giao_vu||Giáo vụ – Văn phòng",           label: "🗂️ Bộ phận Giáo vụ – Văn phòng",   forRoles: ["admin", "giam_doc", "pho_giam_doc"] },
      { val: "kt_bgd||giam_doc,pho_giam_doc||Ban Giám đốc",     label: "🏛️ Ban Giám đốc (Kế toán)",        forRoles: ["ke_toan"] },
      { val: "kt_bgd||ke_toan||Kế toán Trung tâm",              label: "💼 Bộ phận Kế toán",               forRoles: ["admin", "giam_doc", "pho_giam_doc"] }
    ];
    return allTargets.filter(t => t.forRoles.includes(r));
  }

  // KIỂM SOÁT CÔ LẬP TUYỆT ĐỐI: Chỉ đúng vị trí bộ phận nhận + người gửi + Admin mới thấy thông báo!
  function isVisibleToUser(notif, user) {
    if (!notif) return false;
    if (!user || user.role === "admin") return true;
    const ak = actorKey(user);
    const uName = String(user.fullName || "").trim().toLowerCase();
    const uRole = String(user.role || "").trim().toLowerCase();

    // 1. Chính người gửi luôn thấy thông báo mình đã gửi để giám sát lịch sử
    if (String(notif.senderKey || "").trim().toLowerCase() === ak) return true;
    if (uName && String(notif.senderName || "").trim().toLowerCase() === uName && String(notif.senderRole || "").toLowerCase().includes(uRole === "teacher" ? "giáo viên" : "")) return true;

    // 2. Vai trò của user bắt buộc phải nằm trong `targetRoles` của thông báo (KHÔNG cho phép xem chéo bộ phận!)
    const roles = Array.isArray(notif.targetRoles) ? notif.targetRoles.map(r => String(r).trim().toLowerCase()) : [];
    const targetUsers = Array.isArray(notif.targetUsers) ? notif.targetUsers.map(u => String(u).trim().toLowerCase()).filter(Boolean) : [];

    // Đối với Giáo viên: nếu thông báo có định danh đích danh `targetUsers` thì CHỈ đúng giáo viên đó xem được (cô lập tuyệt đối giữa các GV!)
    if (uRole === "teacher") {
      if (!roles.includes("teacher")) return false;
      if (targetUsers.length > 0) {
        return targetUsers.includes(ak) || (uName && targetUsers.includes(uName));
      }
      return true;
    }

    // Đối với các bộ phận chuyên trách khác (to_truong, to_pho, ban_tuyen_sinh, giao_vu, ke_toan, giam_doc, pho_giam_doc):
    // Phải nằm đúng trong `targetRoles` của thông báo!
    if (roles.includes(uRole)) return true;
    if (targetUsers.length > 0 && (targetUsers.includes(ak) || (uName && targetUsers.includes(uName)))) {
      // Chỉ khớp nếu kênh cũng thuộc quyền hạn của vai trò đó
      const allowedCh = getAllowedChannelsForUser(user);
      if (allowedCh.includes(notif.channel)) return true;
    }
    return false;
  }

  function isReadByUser(notif, user) {
    if (!notif) return true;
    const ak = actorKey(user);
    if (String(notif.senderKey || "").trim().toLowerCase() === ak) return true;
    return Boolean(notif.readBy && notif.readBy[ak]);
  }

  function getReadTimeByUser(notif, user) {
    if (!notif || !notif.readBy) return "";
    return notif.readBy[actorKey(user)] || "";
  }

  function pushNotification(state, payload = {}) {
    const list = ensureNotifications(state);
    const now = new Date();
    const nowStr = now.toLocaleString("vi-VN");
    const senderKey = String(payload.senderKey || payload.senderUsername || payload.senderName || "system").trim().toLowerCase();
    const readBy = {};
    readBy[senderKey] = nowStr;

    const item = {
      id: "NTF-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      time: nowStr,
      isoTime: now.toISOString(),
      channel: CHANNELS[payload.channel] ? payload.channel : "gv_tocm",
      category: CATEGORIES[payload.category] ? payload.category : "chung",
      actionType: payload.actionType || "gui",
      maLop: String(payload.maLop || "").trim(),
      title: String(payload.title || "Thông báo hệ thống").trim(),
      message: String(payload.message || "").trim(),
      senderKey,
      senderName: String(payload.senderName || "Hệ thống").trim(),
      senderRole: String(payload.senderRole || "").trim(),
      targetRoles: Array.isArray(payload.targetRoles) ? payload.targetRoles : [],
      targetUsers: Array.isArray(payload.targetUsers) ? payload.targetUsers.filter(Boolean) : [],
      targetLabel: String(payload.targetLabel || "").trim(),
      navModule: String(payload.navModule || "").trim(),
      navSubTab: String(payload.navSubTab || "").trim(),
      navInnerTab: String(payload.navInnerTab || "").trim(),
      refId: String(payload.refId || "").trim(),
      readBy
    };
    list.unshift(item);
    if (list.length > 400) list.length = 400;
    return item;
  }

  function markAsRead(state, notifId, user) {
    const list = ensureNotifications(state);
    const n = list.find(x => x.id === notifId);
    if (!n || !isVisibleToUser(n, user)) return false;
    if (!n.readBy || typeof n.readBy !== "object") n.readBy = {};
    const ak = actorKey(user);
    if (!n.readBy[ak]) {
      n.readBy[ak] = new Date().toLocaleString("vi-VN");
      return true;
    }
    return false;
  }

  function markAllReadForUser(state, user) {
    const list = ensureNotifications(state);
    const ak = actorKey(user);
    const nowStr = new Date().toLocaleString("vi-VN");
    let count = 0;
    list.forEach(n => {
      if (!isVisibleToUser(n, user)) return;
      if (!n.readBy || typeof n.readBy !== "object") n.readBy = {};
      if (!n.readBy[ak] && String(n.senderKey || "").trim().toLowerCase() !== ak) {
        n.readBy[ak] = nowStr;
        count++;
      }
    });
    return count;
  }

  function getStatsForUser(state, user) {
    const all = ensureNotifications(state).filter(n => isVisibleToUser(n, user));
    let unread = 0, read = 0;
    all.forEach(n => {
      if (isReadByUser(n, user)) read++; else unread++;
    });
    return { total: all.length, unread, read, items: all };
  }

  function getChannelMeta(chKey) {
    return CHANNELS[chKey] || CHANNELS.gv_tocm;
  }

  function getCategoryMeta(catKey) {
    return CATEGORIES[catKey] || CATEGORIES.chung;
  }

  return {
    CHANNELS,
    CATEGORIES,
    ensureNotifications,
    getAllowedChannelsForUser,
    getAllowedSendTargetsForUser,
    isVisibleToUser,
    isReadByUser,
    getReadTimeByUser,
    pushNotification,
    markAsRead,
    markAllReadForUser,
    getStatsForUser,
    getChannelMeta,
    getCategoryMeta
  };
})();
