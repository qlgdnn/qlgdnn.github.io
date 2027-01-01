// Mô-đun Xác thực, Phân quyền chi tiết (Module + Thao tác), Bảo mật 2 lớp (2FA TOTP), Quên MK Admin & Mã .MSI (v1.0.1)
window.GDNN_AUTH = (function () {
  const IS_LOCAL_FILE = (typeof location !== "undefined" && location.protocol === "file:");
  const SESSION_KEY = IS_LOCAL_FILE ? "ql_gdnn_hoaian_session_local_v12" : "ql_gdnn_hoaian_session_v3";
  const PERSIST_KEY = IS_LOCAL_FILE ? "ql_gdnn_hoaian_persist_local_v12" : "ql_gdnn_hoaian_persist_v3";
  const SAVED_CREDS_KEY = IS_LOCAL_FILE ? "ql_gdnn_hoaian_saved_creds_local_v12" : "ql_gdnn_hoaian_saved_creds_v3";
  const SAVED_ACCOUNTS_KEY = IS_LOCAL_FILE ? "ql_gdnn_hoaian_saved_accounts_local_v12" : "ql_gdnn_hoaian_saved_accounts_v32";
  const LICENSE_KEY = "ql_gdnn_hoaian_msi_license_v3";
  const DEFAULT_ADMIN_USER = "admin";
  const DEFAULT_ADMIN_PASS = "admin123";
  const MAX_FAILED = 5;
  const LOCK_MINUTES = 5;
  const HASH_ROUNDS = 1200;

  const ROLE_META = {
    admin:          { label: "Quản trị viên (Admin)",       short: "ADMIN",       icon: "🛡️", level: 5, sigSlot: "director",   homeModule: "dashboard" },
    giam_doc:       { label: "Giám đốc Trung tâm",          short: "GIÁM ĐỐC",    icon: "🏛️", level: 4, sigSlot: "director",   homeModule: "hosotrungtam" },
    pho_giam_doc:   { label: "Phó Giám đốc",                short: "PHÓ GĐ",      icon: "🎓", level: 3, sigSlot: "viceDirector",homeModule: "hosotrungtam" },
    ban_tuyen_sinh: { label: "Ban Tuyển sinh",              short: "BAN TS",      icon: "📋", level: 3, sigSlot: "deptHead",   homeModule: "bantuyensinh" },
    giao_vu:        { label: "Giáo vụ – Văn phòng",         short: "GIÁO VỤ",     icon: "🗂️", level: 2, sigSlot: "deptHead",   homeModule: "inbang" },
    ke_toan:        { label: "Kế toán Trung tâm",           short: "KẾ TOÁN",     icon: "💼", level: 3, sigSlot: "accountant", homeModule: "chiphi" },
    to_truong:      { label: "Tổ trưởng Tổ chuyên môn",     short: "TỔ TRƯỞNG",   icon: "📋", level: 2, sigSlot: "deptHead",   homeModule: "hosotrungtam" },
    to_pho:         { label: "Tổ phó Tổ chuyên môn",        short: "TỔ PHÓ",      icon: "📌", level: 2, sigSlot: "toPho",      homeModule: "hosotrungtam" },
    teacher:        { label: "Giáo viên giảng dạy",         short: "GIÁO VIÊN",   icon: "👨‍🏫", level: 1, sigSlot: "teacher",    homeModule: "tuyensinh" }
  };

  function getRoleMeta(role) {
    return ROLE_META[role] || ROLE_META.teacher;
  }

  function isApproverRole(role) {
    return ["admin", "giam_doc", "pho_giam_doc", "to_truong", "to_pho"].includes(role);
  }

  const ALL_MODULES = [
    { key: "tracuu", label: "Tra cứu toàn hệ thống" },
    { key: "dashboard", label: "Tổng quan & Liên kết" },
    { key: "vienchuc", label: "Hồ sơ Viên chức & Nhân sự" },
    { key: "tuyensinh", label: "Tuyển sinh & Hồ sơ ĐK" },
    { key: "bantuyensinh", label: "Ban Tuyển sinh & Chỉ tiêu 9 Xã" },
    { key: "hoso", label: "Hồ sơ Giáo viên" },
    { key: "hosotrungtam", label: "Hồ sơ Trung tâm (Mở lớp • Chứng từ • Chuyên môn)" },
    { key: "hoatdongcm", label: "Hoạt động chuyên môn (Nhóm trao đổi • Bỏ phiếu • Lịch vạn niên)" },
    { key: "inbang", label: "Giáo vụ, VPP & In Bằng" },
    { key: "chiphi", label: "Hồ sơ Kế toán & Dự toán" },
    { key: "storage", label: "Lưu trữ & Tải về (QL-GDNN)" },
    { key: "admin_sys", label: "Quản trị & Hệ thống (Tài khoản / Cài đặt)" }
  ];


  // DANH MỤC CHI TIẾT TỪNG THẺ CON (SUB-TAB) TRONG MỌI PHÂN HỆ — PHÂN QUYỀN NÂNG CAO (v1.0.1)
  const MODULE_SUBTABS = {
    tuyensinh: [
      { key: "hocvien", label: "1. Khởi tạo học viên" },
      { key: "dauvao",  label: "2. Nạp danh sách đầu vào" },
      { key: "dangky",  label: "3. Bộ Hồ sơ ĐK (0 → 4)" }
    ],
    bantuyensinh: [
      { key: "quotas",   label: "1. Khảo sát & Chỉ tiêu 9 Xã (NN & Phi NN)" },
      { key: "tracking", label: "2. Bảng Theo dõi & Báo cáo Tuyển sinh" },
      { key: "folder",   label: "3. Thư mục Lớp Ban Tuyển sinh (Soi CCCD & Duyệt)" }
    ],
    hoso: [
      { key: "giaotrinh",  label: "1. Kho Giáo trình" },
      { key: "ppct",       label: "2. Tạo PPCT (KHGD)" },
      { key: "giaoan",     label: "3. Tạo Giáo án & Ký số" },
      { key: "sosach",     label: "4. Sổ sách GV (6 file + 3 Sổ)" },
      { key: "dekt",       label: "5. Ngân hàng Đề KT (25%)" },
      { key: "bangdiem",   label: "6. Bảng Điểm 5 MĐ" },
      { key: "hoigiang",   label: "7. Mẫu phiếu đánh giá & Giấy đi đường" },
      { key: "chamcong",   label: "8. Chấm công 60 ngày" },
      { key: "vpp",        label: "9. Ký nhận VPP (mở rộng)" },
      { key: "thuvien_cn", label: "10. Thư viện cá nhân" }
    ],
    thuvien: [
      { key: "dekt",   label: "1. Đề kiểm tra (Lớp & Ngành)" },
      { key: "giaoan", label: "2. Giáo án & Sổ sách (Lớp & Ngành)" },
      { key: "tiendo", label: "3. Tiến độ & Cảnh báo Trễ hạn" },
      { key: "lichsu", label: "4. Lịch sử Hồ sơ Chuyên môn" }
    ],
    hosotrungtam: [
      { key: "all",         label: "1. Kho Lưu trữ Trung tâm (Pháp lý • Mở • Kết thúc • Kiểm tra)" },
      { key: "chuyenmon",   label: "2. Hồ sơ chuyên môn (Đề KT • Giáo án • Tiến độ • Lịch sử)" },
      { key: "chungtu",     label: "3. Duyệt Hồ sơ Chứng từ (Giáo vụ gửi)" },
      { key: "thuvien_bgd", label: "4. Thư viện cá nhân (Theo tài khoản)" },
      { key: "nhatky_kyso", label: "5. Nhật ký Ký số & Kiểm duyệt (SHA-256)" }
    ],
    inbang: [
      { key: "vpp",        label: "1. Ký nhận VPP (Giáo vụ – VP)" },
      { key: "chungtu",    label: "2. Hồ sơ chứng từ lớp học" },
      { key: "print",      label: "3. In chứng chỉ (Word/EPSON)" },
      { key: "table12",    label: "4. Bảng 12 cột & QA" },
      { key: "soccc",      label: "5. Sổ cấp CC (SOCCC)" },
      { key: "history",    label: "6. Lịch sử & Việc làm (B10)" },
      { key: "settings",   label: "7. Form, Nghề TT77 & Máy in" },
      { key: "thuvien_cn", label: "8. Thư viện cá nhân" }
    ],
    chiphi: [
      { key: "khoitao_dt", label: "1. Khởi tạo Dự toán (Thủ công & Tự động)" },
      { key: "ketoan",     label: "2. Hồ sơ Kế toán (Giải ngân 9 Xã)" },
      { key: "dutoan",     label: "3. Dự toán 3 phần & Quyết toán" },
      { key: "dm21",       label: "4. Tra cứu Định mức 21 nghề" },
      { key: "thuvien_cn", label: "5. Thư viện cá nhân" }
    ],
    caidat: [
      { key: "donvi",    label: "1. Đơn vị & Ban Lãnh đạo" },
      { key: "chuky",    label: "2. Kho Chữ ký điện tử" },
      { key: "mauhoso",  label: "3. Mẫu hồ sơ (5 loại: Mở lớp • Kết thúc • Chuyên môn • Chứng từ • Phiếu ĐG)" },
      { key: "giaodien", label: "4. Giao diện Cổng Đăng nhập" },
      { key: "hethong",  label: "5. AI, Sao lưu & Nhật ký" }
    ]
  };

  // 12 QUYỀN HÀNH ĐỘNG CHUYÊN MÔN ĐẶC THÙ — KIỂM SOÁT CHI TIẾT AI ĐƯỢC LÀM HÀNH ĐỘNG NÀO (v1.0.1)
  const SPECIAL_PERMISSIONS = [
    { key: "canOriginateClass",        group: "Đầu vào & TT 77", label: "Khởi tạo Lớp & Nạp DS Đầu vào",           desc: "Tạo thẻ lớp mới, nạp file thô Ảnh/Word/PDF/Excel và Form chuẩn 30 cột." },
    { key: "canEditTT77Code",          group: "Đầu vào & TT 77", label: "Chỉnh sửa thủ công Mã ngành TT 77/2026",  desc: "Được tự chỉnh mã ngành nghề TT 77 thay vì chỉ dùng mã hệ thống tự sinh." },
    { key: "canUpdateDeleteClassDS",   group: "Đầu vào & TT 77", label: "Cập nhật Nháp, Duyệt đồng bộ & Xóa DS lớp", desc: "Tải lại DS lớp sửa thành nháp, bấm Duyệt đồng bộ hoặc Xóa lớp đã tạo." },
    { key: "canManageQuotas",          group: "Ban Tuyển sinh",  label: "Quản lý Kế hoạch Chỉ tiêu 9 Xã",           desc: "Chỉnh sửa, thêm xã hoặc nạp Excel kế hoạch chỉ tiêu NN / Phi NN." },
    { key: "canBoardIssueClass",       group: "Ban Tuyển sinh",  label: "Duyệt ký & Ban hành DS Trúng tuyển",       desc: "Phê duyệt hồ sơ GV gửi lên, trả sửa và ban hành lớp chính thức." },
    { key: "canUploadTextbook",        group: "Chuyên môn GV",   label: "Tải lên & Quản lý Kho Giáo trình",         desc: "Nạp mới, cập nhật hoặc xóa tài liệu trong Kho Giáo trình theo nghề." },
    { key: "canUseNotebookAI",         group: "Chuyên môn GV",   label: "Tạo Giáo án AI & Trộn Đề KT 25%",          desc: "Sử dụng NotebookLM tạo Giáo án và trộn bộ Đề kiểm tra cân bằng 25%." },
    { key: "canReloadCenterTemplates", group: "Hồ sơ Trung tâm", label: "Quản lý & Phát hành Mẫu hồ sơ (Cài đặt → Mục 3)", desc: "Tải mẫu, cập nhật mẫu, xóa mẫu và gửi mẫu Mở lớp / Kết thúc / Chuyên môn lên toàn hệ thống." },
    { key: "canApproveCenterDossier",  group: "Hồ sơ Trung tâm", label: "Duyệt lưu trữ Hồ sơ Trung tâm (Ban GĐ)",   desc: "Ban Giám đốc phê duyệt lưu trữ hoặc yêu cầu bổ sung hồ sơ lớp." },
    { key: "canApproveProfExam",       group: "Hồ sơ Trung tâm", label: "Ký duyệt & Phản hồi Hồ sơ Chuyên môn (Đề KT)", desc: "Ban Giám đốc xem, ký số duyệt Đề kiểm tra GV gửi hoặc phản hồi yêu cầu làm lại." },
    { key: "canManageVppAndCert",      group: "Giáo vụ & Bằng",  label: "Lập VPP, Xuất In Bằng & Chốt Sổ gốc",      desc: "Lập ký nhận VPP gửi Kế toán, xuất Word chứng chỉ và khóa Sổ gốc SOCCC." },
    { key: "canManageAccounting",      group: "Kế toán & Ngân",  label: "Đối chiếu chứng từ & Chốt Xã giải ngân",   desc: "Điều chỉnh dự toán QĐ 3966, xác nhận đủ chứng từ và chốt giải ngân 9 Xã." },
    { key: "canManagePortalUI",        group: "Hệ thống",        label: "Quản lý Banner & 10 ảnh Cổng Đăng nhập",   desc: "Thay đổi ảnh Banner xanh dương và bộ 10 ảnh trình chiếu ngoài bìa." },
    { key: "canCreateAcademicYear",    group: "Hệ thống",        label: "Khởi tạo Năm học mới (+ Khởi tạo năm học)", desc: "Mặc định chỉ Admin được khởi tạo năm học mới; Ban Giám đốc chỉ làm được khi Admin cấp quyền." },
    { key: "canAccessProfRoom",        group: "Hoạt động CM",    label: "Vào phòng Hoạt động chuyên môn (Cấp cho BGĐ)", desc: "Tổ trưởng, Tổ phó, Giáo viên mặc định được vào; Ban Giám đốc chỉ vào được khi được phân quyền." }
  ];

  function allSubTabsMap() {
    const out = {};
    Object.keys(MODULE_SUBTABS).forEach(m => { out[m] = MODULE_SUBTABS[m].map(s => s.key); });
    return out;
  }

  function allSpecialPermsMap(val = true) {
    const out = {};
    SPECIAL_PERMISSIONS.forEach(sp => { out[sp.key] = !!val; });
    return out;
  }

  function defaultSubTabsForRole(role) {
    if (role === "admin") return allSubTabsMap();
    const base = {
      tuyensinh: ["dauvao", "hocvien", "dangky"],
      bantuyensinh: ["quotas", "folder", "tracking"],
      hoso: ["giaotrinh", "ppct", "giaoan", "chamcong", "dekt", "bangdiem", "sosach", "hoigiang", "thuvien_cn"],
      thuvien: ["dekt", "giaoan", "tiendo", "lichsu"],
      hosotrungtam: ["all", "chuyenmon", "chungtu", "thuvien_bgd"],
      inbang: ["vpp", "chungtu", "print", "table12", "soccc", "history", "settings", "thuvien_cn"],
      chiphi: ["khoitao_dt", "ketoan", "dutoan", "dm21", "thuvien_cn"],
      caidat: []
    };
    if (role === "teacher") {
      return Object.assign({}, base, {
        tuyensinh: ["dauvao", "hocvien", "dangky"],
        hoso: ["giaotrinh", "ppct", "giaoan", "chamcong", "dekt", "bangdiem", "sosach", "hoigiang", "thuvien_cn"],
        hosotrungtam: ["chuyenmon"]
      });
    }
    if (role === "ban_tuyen_sinh") {
      return Object.assign({}, base, { bantuyensinh: ["quotas", "folder", "tracking"] });
    }
    if (role === "giam_doc" || role === "pho_giam_doc") {
      return Object.assign({}, base, { hosotrungtam: ["all", "chuyenmon", "chungtu", "thuvien_bgd", "nhatky_kyso"] });
    }
    if (role === "giao_vu") {
      return Object.assign({}, base, { inbang: ["vpp", "chungtu", "print", "table12", "soccc", "history", "settings", "thuvien_cn"] });
    }
    if (role === "ke_toan") {
      return Object.assign({}, base, { chiphi: ["khoitao_dt", "ketoan", "dutoan", "dm21", "thuvien_cn"] });
    }
    if (role === "to_truong" || role === "to_pho") {
      return Object.assign({}, base, { hoso: ["giaotrinh", "ppct", "giaoan"], hosotrungtam: ["chuyenmon"] });
    }
    return base;
  }

  function defaultSpecialPermsForRole(role) {
    if (role === "admin") return allSpecialPermsMap(true);
    const sp = allSpecialPermsMap(false);
    if (role === "teacher") {
      sp.canOriginateClass = true;
      sp.canEditTT77Code = false; // Mặc định tự sinh chuẩn TT 77, Admin có thể mở sửa tay nếu cần
      sp.canUpdateDeleteClassDS = true;
      sp.canUploadTextbook = true;
      sp.canUseNotebookAI = true;
      sp.canAccessProfRoom = true;
    } else if (role === "ban_tuyen_sinh") {
      sp.canEditTT77Code = true;
      sp.canManageQuotas = true;
      sp.canBoardIssueClass = true;
    } else if (role === "giam_doc" || role === "pho_giam_doc") {
      sp.canEditTT77Code = true;
      sp.canReloadCenterTemplates = false;
      sp.canApproveCenterDossier = true;
      sp.canApproveProfExam = true;
    } else if (role === "giao_vu") {
      sp.canManageVppAndCert = true;
    } else if (role === "ke_toan") {
      sp.canManageAccounting = true;
    } else if (role === "to_truong" || role === "to_pho") {
      sp.canUploadTextbook = true;
      sp.canUseNotebookAI = true;
      sp.canAccessProfRoom = true;
    }
    return sp;
  }

  const PERMISSION_PRESETS = {
    leader_full: {
      label: "Ban Giám đốc (Hồ sơ Trung tâm Mở/Kết thúc • Duyệt cấp cuối • Xem Nhật ký ký số — Khóa Cài đặt hệ thống)",
      canView: true, canEdit: true, canDelete: false, canDownload: true, canSign: true, canApprove: true, canAdmissionBoard: false, canViewAudit: true,
      allowedModules: ["dashboard", "tracuu", "vienchuc", "hosotrungtam", "storage"]
    },
    admission_board: {
      label: "Ban Tuyển sinh (Chỉ tiêu 9 Xã • Duyệt ký & Ban hành DS Trúng tuyển)",
      canView: true, canEdit: true, canDelete: true, canDownload: true, canSign: true, canApprove: false, canAdmissionBoard: true, canViewAudit: false,
      allowedModules: ["dashboard", "tracuu", "vienchuc", "bantuyensinh", "storage"]
    },
    academic_affairs: {
      label: "Giáo vụ – Văn phòng (Ký nhận VPP • In Chứng chỉ & Sổ gốc SOCCC)",
      canView: true, canEdit: true, canDelete: false, canDownload: true, canSign: true, canApprove: false, canAdmissionBoard: false, canViewAudit: false,
      allowedModules: ["dashboard", "tracuu", "vienchuc", "inbang", "storage"]
    },
    org_head: {
      label: "Tổ trưởng / Tổ phó CM (Kiểm duyệt cấp Tổ Thư viện Sổ sách)",
      canView: true, canEdit: false, canDelete: false, canDownload: true, canSign: true, canApprove: true, canAdmissionBoard: false, canViewAudit: false,
      allowedModules: ["dashboard", "tracuu", "vienchuc", "hosotrungtam", "hoatdongcm", "storage"]
    },
    accountant_full: {
      label: "Kế toán Trung tâm (Hồ sơ Kế toán giải ngân 9 Xã • Dự toán QĐ 3966)",
      canView: true, canEdit: true, canDelete: false, canDownload: true, canSign: true, canApprove: false, canAdmissionBoard: false, canViewAudit: false,
      allowedModules: ["dashboard", "tracuu", "vienchuc", "chiphi", "storage"]
    },
    full_teacher: {
      label: "Giáo viên giảng dạy (Khởi tạo Đầu vào • Hồ sơ Giáo viên, Giáo án, Đề KT, Điểm & Nộp duyệt)",
      canView: true, canEdit: true, canDelete: true, canDownload: true, canSign: true, canApprove: false, canAdmissionBoard: false, canViewAudit: false,
      allowedModules: ["dashboard", "tracuu", "vienchuc", "tuyensinh", "hoso", "hosotrungtam", "hoatdongcm", "storage"]
    },
    view_only: {
      label: "Chỉ xem (Không sửa, không xóa, không tải, không ký)",
      canView: true, canEdit: false, canDelete: false, canDownload: false, canSign: false, canApprove: false, canAdmissionBoard: false, canViewAudit: false,
      allowedModules: ["dashboard", "tracuu", "vienchuc", "tuyensinh", "hoso", "hosotrungtam"]
    },
    view_edit_no_dl: {
      label: "Xem & Sửa (Không được tải về, không xóa)",
      canView: true, canEdit: true, canDelete: false, canDownload: false, canSign: false, canApprove: false, canAdmissionBoard: false, canViewAudit: false,
      allowedModules: ["dashboard", "tracuu", "vienchuc", "tuyensinh", "hoso", "hosotrungtam"]
    },
    sign_only: {
      label: "Chỉ Ký số & Kiểm duyệt (Cho phép ký số & duyệt, không sửa/xóa/tải)",
      canView: true, canEdit: false, canDelete: false, canDownload: false, canSign: true, canApprove: true, canAdmissionBoard: false, canViewAudit: false,
      allowedModules: ["dashboard", "vienchuc", "hoso", "hosotrungtam"]
    }
  };

  function defaultPermissionsForRole(role) {
    if (role === "admin") {
      return {
        preset: "admin_full",
        permMode: "auto",
        canView: true, canEdit: true, canDelete: true, canDownload: true, canSign: true, canApprove: true, canAdmissionBoard: true, canViewAudit: true,
        allowedModules: ALL_MODULES.map(m => m.key),
        allowedSubTabs: allSubTabsMap(),
        specialPerms: allSpecialPermsMap(true)
      };
    }
    let pk = "full_teacher";
    if (role === "ban_tuyen_sinh") pk = "admission_board";
    else if (role === "giao_vu") pk = "academic_affairs";
    else if (role === "ke_toan") pk = "accountant_full";
    else if (role === "to_truong" || role === "to_pho") pk = "org_head";
    else if (isApproverRole(role)) pk = "leader_full";
    return Object.assign(
      { preset: pk, permMode: "auto" },
      JSON.parse(JSON.stringify(PERMISSION_PRESETS[pk])),
      {
        allowedSubTabs: defaultSubTabsForRole(role),
        specialPerms: defaultSpecialPermsForRole(role)
      }
    );
  }

  function normalizePermissions(perms, role) {
    if (role === "admin") return defaultPermissionsForRole("admin");
    const base = defaultPermissionsForRole(role);
    if (!perms || typeof perms !== "object") return base;
    const permMode = (perms.permMode === "manual") ? "manual" : "auto";
    // Nếu đang ở chế độ Tự động theo Vị trí việc làm -> luôn tuân thủ 100% quy tắc nhiệm vụ của vai trò!
    if (permMode === "auto" && perms.permMode === "auto") {
      return base;
    }
    const rawMods = Array.isArray(perms.allowedModules) && perms.allowedModules.length
      ? perms.allowedModules.map(k => (k === "thuvien" ? "hosotrungtam" : k))
      : base.allowedModules;
    const mods = Array.from(new Set(rawMods.filter(k => ALL_MODULES.some(m => m.key === k))));

    const mergedSubTabs = {};
    Object.keys(MODULE_SUBTABS).forEach(mKey => {
      const validKeys = MODULE_SUBTABS[mKey].map(s => s.key);
      if (perms.allowedSubTabs && Array.isArray(perms.allowedSubTabs[mKey])) {
        const cleaned = perms.allowedSubTabs[mKey].filter(k => validKeys.includes(k));
        if (mKey === "hoso" && cleaned.includes("giaoan") && !cleaned.includes("ppct") && !perms._ppctSplitSet) {
          cleaned.splice(cleaned.indexOf("giaoan"), 0, "ppct");
        }
        mergedSubTabs[mKey] = cleaned.length ? cleaned : (base.allowedSubTabs[mKey] || []);
      } else {
        mergedSubTabs[mKey] = base.allowedSubTabs[mKey];
      }
    });

    const mergedSpecial = Object.assign({}, base.specialPerms);
    if (perms.specialPerms && typeof perms.specialPerms === "object") {
      SPECIAL_PERMISSIONS.forEach(sp => {
        if (perms.specialPerms[sp.key] !== undefined) mergedSpecial[sp.key] = !!perms.specialPerms[sp.key];
      });
    }

    return {
      preset: perms.preset || "custom",
      permMode: perms.permMode === "auto" ? "auto" : "manual",
      canView: perms.canView !== false,
      canEdit: !!perms.canEdit,
      canDelete: !!perms.canDelete,
      canDownload: !!perms.canDownload,
      canSign: !!perms.canSign,
      canApprove: perms.canApprove !== undefined ? !!perms.canApprove : isApproverRole(role),
      canAdmissionBoard: perms.canAdmissionBoard !== undefined ? !!perms.canAdmissionBoard : ["admin", "ban_tuyen_sinh"].includes(role),
      canViewAudit: !!perms.canViewAudit,
      allowedModules: mods,
      allowedSubTabs: mergedSubTabs,
      specialPerms: mergedSpecial
    };
  }

  // =========================================================================
  // 1. PURE-JS SHA-256 & SHA-1 / HMAC-SHA1 / BASE32 / RFC 6238 TOTP (100% OFFLINE)
  // =========================================================================
  function sha256Hex(ascii) {
    function rightRotate(v, amt) { return (v >>> amt) | (v << (32 - amt)); }
    const mathPow = Math.pow, maxWord = mathPow(2, 32);
    let result = "";
    const words = [];
    const utf8 = unescape(encodeURIComponent(String(ascii)));
    const bitLen = utf8.length * 8;
    let hash = sha256Hex._h || [], k = sha256Hex._k || [];
    if (!hash.length) {
      let primeCounter = 0; const isComp = {};
      for (let c = 2; primeCounter < 64; c++) {
        if (!isComp[c]) {
          for (let i = 0; i < 313; i += c) isComp[i] = c;
          hash[primeCounter] = (mathPow(c, 0.5) * maxWord) | 0;
          k[primeCounter++] = (mathPow(c, 1 / 3) * maxWord) | 0;
        }
      }
      sha256Hex._h = hash.slice(0, 8); sha256Hex._k = k;
    }
    hash = sha256Hex._h.slice(0); k = sha256Hex._k;
    let msg = utf8 + "\x80";
    while (msg.length % 64 - 56) msg += "\x00";
    for (let i = 0; i < msg.length; i++) words[i >> 2] |= msg.charCodeAt(i) << ((3 - i) % 4) * 8;
    words[words.length] = ((bitLen / maxWord) | 0);
    words[words.length] = bitLen;
    for (let j = 0; j < words.length;) {
      const w = words.slice(j, j += 16), oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
        const temp1 = hash[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
          + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i]
          + (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
        const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) for (let j = 3; j + 1; j--) { const b = (hash[i] >> (j * 8)) & 255; result += (b < 16 ? "0" : "") + b.toString(16); }
    return result;
  }

  function sha1Bytes(byteArr) {
    const ml = byteArr.length * 8;
    const msg = Array.from(byteArr);
    msg.push(0x80);
    while ((msg.length % 64) !== 56) msg.push(0);
    // 64-bit big-endian bit length
    const hi = Math.floor(ml / 0x100000000), lo = ml >>> 0;
    msg.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255);
    msg.push((lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);

    let h0 = 0x67452301, h1 = 0xEFCDAB89, h2 = 0x98BADCFE, h3 = 0x10325476, h4 = 0xC3D2E1F0;
    const rol = (v, n) => ((v << n) | (v >>> (32 - n))) >>> 0;

    for (let off = 0; off < msg.length; off += 64) {
      const w = new Array(80);
      for (let i = 0; i < 16; i++) {
        w[i] = ((msg[off + i * 4] << 24) | (msg[off + i * 4 + 1] << 16) | (msg[off + i * 4 + 2] << 8) | msg[off + i * 4 + 3]) >>> 0;
      }
      for (let i = 16; i < 80; i++) w[i] = rol(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
      let a = h0, b = h1, c = h2, d = h3, e = h4;
      for (let i = 0; i < 80; i++) {
        let f, k;
        if (i < 20) { f = (b & c) | ((~b) & d); k = 0x5A827999; }
        else if (i < 40) { f = b ^ c ^ d; k = 0x6ED9EBA1; }
        else if (i < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8F1BBCDC; }
        else { f = b ^ c ^ d; k = 0xCA62C1D6; }
        const temp = (rol(a, 5) + f + e + k + w[i]) >>> 0;
        e = d; d = c; c = rol(b, 30); b = a; a = temp;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0; h4 = (h4 + e) >>> 0;
    }
    const out = [];
    [h0, h1, h2, h3, h4].forEach(h => out.push((h >>> 24) & 255, (h >>> 16) & 255, (h >>> 8) & 255, h & 255));
    return out;
  }

  function hmacSha1Bytes(keyBytes, msgBytes) {
    let k = Array.from(keyBytes);
    if (k.length > 64) k = sha1Bytes(k);
    while (k.length < 64) k.push(0);
    const ipad = k.map(b => b ^ 0x36);
    const opad = k.map(b => b ^ 0x5c);
    return sha1Bytes(opad.concat(sha1Bytes(ipad.concat(Array.from(msgBytes)))));
  }

  const B32_ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  function generateBase32Secret(len = 24) {
    let out = "";
    const bytes = new Uint8Array(len);
    if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(bytes);
    else for (let i = 0; i < len; i++) bytes[i] = Math.floor(Math.random() * 256);
    for (let i = 0; i < len; i++) out += B32_ALPHA[bytes[i] % 32];
    return out;
  }

  function base32ToBytes(b32) {
    const clean = String(b32 || "").toUpperCase().replace(/[^A-Z2-7]/g, "");
    let bits = 0, val = 0;
    const out = [];
    for (let i = 0; i < clean.length; i++) {
      const idx = B32_ALPHA.indexOf(clean[i]);
      if (idx < 0) continue;
      val = (val << 5) | idx;
      bits += 5;
      if (bits >= 8) {
        out.push((val >>> (bits - 8)) & 255);
        bits -= 8;
      }
    }
    return out;
  }

  // RFC 6238 TOTP (6 chữ số, chu kỳ 30 giây — khớp 100% Google Authenticator / Microsoft Authenticator)
  function computeTotp(secretBase32, unixSeconds = null) {
    const sec = unixSeconds !== null ? unixSeconds : Math.floor(Date.now() / 1000);
    const step = Math.floor(sec / 30);
    const msg = [0, 0, 0, 0, (step >>> 24) & 255, (step >>> 16) & 255, (step >>> 8) & 255, step & 255];
    const digest = hmacSha1Bytes(base32ToBytes(secretBase32), msg);
    const off = digest[digest.length - 1] & 0x0f;
    const bin = (((digest[off] & 0x7f) << 24) | ((digest[off + 1] & 255) << 16) | ((digest[off + 2] & 255) << 8) | (digest[off + 3] & 255)) >>> 0;
    return String(bin % 1000000).padStart(6, "0");
  }

  function verifyTotp(secretBase32, codeInput, windowSteps = 1) {
    const clean = String(codeInput || "").replace(/\D/g, "");
    if (clean.length !== 6 || !secretBase32) return false;
    const nowSec = Math.floor(Date.now() / 1000);
    for (let w = -windowSteps; w <= windowSteps; w++) {
      if (computeTotp(secretBase32, nowSec + w * 30) === clean) return true;
    }
    return false;
  }

  function buildTotpUri(secretBase32, accountLabel = "admin") {
    const issuer = "QL-GDNN-HoaiAn";
    return `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(accountLabel)}?secret=${encodeURIComponent(secretBase32)}&issuer=${encodeURIComponent(issuer)}`;
  }

  function randomHex(len = 16) {
    let out = "";
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      const arr = new Uint8Array(Math.ceil(len / 2));
      crypto.getRandomValues(arr);
      for (let i = 0; i < arr.length; i++) out += arr[i].toString(16).padStart(2, "0");
      return out.slice(0, len);
    }
    for (let i = 0; i < len; i++) out += Math.floor(Math.random() * 16).toString(16);
    return out;
  }

  function hashPassword(password, salt) {
    let h = sha256Hex(`${salt}::GDNN_HOAIAN::${password}`);
    for (let i = 0; i < HASH_ROUNDS; i++) h = sha256Hex(`${h}:${salt}:${i}`);
    return h;
  }

  function normalizeUsername(u) {
    return String(u || "").trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
  }

  function validatePasswordStrength(pw) {
    const s = String(pw || "");
    if (s.length < 6) return { ok: false, message: "Mật khẩu phải có ít nhất 6 ký tự." };
    return { ok: true, strong: s.length >= 8 && /[A-Z]/.test(s) && /[0-9]/.test(s) };
  }

  function generateStrongPassword() {
    const words = ["HoaiAn", "GiaLai", "GDNN", "GiaoVien", "SoCap"];
    const w = words[Math.floor(Math.random() * words.length)];
    const num = Math.floor(1000 + Math.random() * 9000);
    const syms = ["@", "#", "$", "!"];
    return `${w}${syms[Math.floor(Math.random() * syms.length)]}${num}`;
  }

  // =========================================================================
  // 2. KHỞI TẠO STATE AUTH + 2FA ADMIN + REMEMBER CREDENTIALS
  // =========================================================================
  function ensureAuthState(state) {
    if (!state.auth || typeof state.auth !== "object") state.auth = {};
    if (state.auth.requireLogin === undefined) state.auth.requireLogin = true;
    if (!state.auth.masterSecret) state.auth.masterSecret = "GDNN-HA-" + randomHex(24);
    if (!Array.isArray(state.auth.users)) state.auth.users = [];
    if (!Array.isArray(state.auth.loginLog)) state.auth.loginLog = [];
    if (!Array.isArray(state.auth.issuedLicenses)) state.auth.issuedLicenses = [];
    if (!state.auth.supabaseUrl) state.auth.supabaseUrl = "";
    if (!state.auth.supabaseAnonKey) state.auth.supabaseAnonKey = "";
    if (!state.auth.admin2FA || typeof state.auth.admin2FA !== "object") {
      state.auth.admin2FA = {
        enabled: false,
        requireOnLogin: false,
        zaloPhone: "0567477477",
        totpSecret: "",
        recoveryCodeHash: "",
        recoveryQrHint: "",
        backupCodeHashes: [],
        configuredAt: ""
      };
    }

    if (!state.auth.users.some(u => u.role === "admin")) {
      const salt = randomHex(16);
      state.auth.users.unshift({
        id: "USR-ADMIN-01",
        username: DEFAULT_ADMIN_USER,
        fullName: (state.settings && state.settings.giaoVienMacDinh) || "Huỳnh Khánh Nhi",
        title: "Quản trị hệ thống (Admin)",
        role: "admin",
        assignedClasses: ["ALL"],
        permissions: defaultPermissionsForRole("admin"),
        salt,
        passwordHash: hashPassword(DEFAULT_ADMIN_PASS, salt),
        isDefaultPassword: true,
        mustChangePassword: false,
        active: true,
        failedAttempts: 0,
        lockedUntil: 0,
        createdAt: new Date().toISOString().slice(0, 10),
        lastLoginAt: ""
      });
    }

    // Chuẩn hóa permissions cho mọi tài khoản hiện có
    state.auth.users.forEach(u => {
      u.permissions = normalizePermissions(u.permissions, u.role);
    });
    return state.auth;
  }

  function appendLoginLog(state, entry) {
    ensureAuthState(state);
    state.auth.loginLog.unshift({
      id: "ALOG-" + Date.now() + "-" + Math.floor(Math.random() * 999),
      timestamp: new Date().toLocaleString("vi-VN"),
      username: entry.username || "",
      fullName: entry.fullName || "",
      role: entry.role || "",
      action: entry.action || "",
      detail: entry.detail || "",
      ok: entry.ok !== false
    });
    if (state.auth.loginLog.length > 200) state.auth.loginLog.length = 200;
  }

  // Ghi nhớ Tên đăng nhập & Mật khẩu (theo ô tích vuông của người dùng ở màn hình đăng nhập)
  function xorObfuscate(str, key = "QLGDNN_HA_2026") {
    let out = "";
    for (let i = 0; i < str.length; i++) out += String.fromCharCode(str.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    return out;
  }

  function getSavedAccounts() {
    try {
      const raw = localStorage.getItem(SAVED_ACCOUNTS_KEY);
      if (raw) {
        const arr = JSON.parse(xorObfuscate(b64DecodeUnicode(raw)));
        if (Array.isArray(arr)) return arr.filter(x => x && x.username);
      }
      // Chuyển đổi tự động từ bản cũ 1 tài khoản sang danh sách nhiều tài khoản
      const legacy = localStorage.getItem(SAVED_CREDS_KEY);
      if (legacy) {
        const obj = JSON.parse(xorObfuscate(b64DecodeUnicode(legacy)));
        if (obj && obj.u) return [{ username: obj.u, password: obj.p || "", fullName: obj.n || obj.u, role: obj.r || "teacher", lastUsed: Date.now() }];
      }
    } catch {}
    return [];
  }

  function persistSavedAccounts(arr) {
    try {
      const packed = b64EncodeUnicode(xorObfuscate(JSON.stringify(arr.slice(0, 15))));
      localStorage.setItem(SAVED_ACCOUNTS_KEY, packed);
    } catch {}
  }

  function saveAccountCredential(userObjOrName, password) {
    const uname = typeof userObjOrName === "string" ? userObjOrName : (userObjOrName && userObjOrName.username);
    if (!uname) return;
    const fullName = typeof userObjOrName === "object" && userObjOrName ? (userObjOrName.fullName || uname) : uname;
    const role = typeof userObjOrName === "object" && userObjOrName ? (userObjOrName.role || "teacher") : "teacher";
    const list = getSavedAccounts().filter(x => x.username !== uname);
    list.unshift({ username: uname, password: password || "", fullName, role, lastUsed: Date.now() });
    persistSavedAccounts(list);
    try {
      localStorage.setItem(SAVED_CREDS_KEY, b64EncodeUnicode(xorObfuscate(JSON.stringify({ u: uname, p: password || "", n: fullName, r: role }))));
    } catch {}
  }

  function syncSavedAccountMeta(userObj) {
    if (!userObj || !userObj.username) return;
    const uname = String(userObj.username).trim().toLowerCase();
    const list = getSavedAccounts();
    let changed = false;
    list.forEach(item => {
      if (String(item.username || "").trim().toLowerCase() === uname) {
        if (item.role !== userObj.role || item.fullName !== userObj.fullName) {
          item.role = userObj.role || item.role;
          item.fullName = userObj.fullName || item.fullName;
          changed = true;
        }
      }
    });
    if (changed) persistSavedAccounts(list);
  }

  function removeSavedAccount(username) {
    const list = getSavedAccounts().filter(x => x.username !== username);
    persistSavedAccounts(list);
    try {
      const cur = getRememberedCredentials();
      if (cur && cur.username === username) localStorage.removeItem(SAVED_CREDS_KEY);
    } catch {}
    return list;
  }

  function clearAllSavedAccounts() {
    try {
      localStorage.removeItem(SAVED_ACCOUNTS_KEY);
      localStorage.removeItem(SAVED_CREDS_KEY);
    } catch {}
  }

  function saveRememberedCredentials(username, password) {
    saveAccountCredential(username, password);
  }

  function getRememberedCredentials() {
    const list = getSavedAccounts();
    if (list.length) return { username: list[0].username, password: list[0].password || "" };
    return null;
  }

  function clearRememberedCredentials() {
    clearAllSavedAccounts();
  }

  // =========================================================================
  // 3. ĐĂNG NHẬP, 2FA ADMIN, ĐĂNG XUẤT & ĐỔI MẬT KHẨU
  // =========================================================================
  function getSavedSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(PERSIST_KEY);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (!obj || !obj.userId || !obj.username) return null;
      if (obj.expiresAt && Date.now() > obj.expiresAt) { clearSession(); return null; }
      return obj;
    } catch { return null; }
  }

  function saveSession(user, remember = false) {
    const payload = {
      userId: user.id, username: user.username, fullName: user.fullName, role: user.role,
      loginAt: new Date().toLocaleString("vi-VN"),
      expiresAt: Date.now() + (remember ? 14 * 24 * 3600 * 1000 : 12 * 3600 * 1000)
    };
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload));
      if (remember) localStorage.setItem(PERSIST_KEY, JSON.stringify(payload));
      else localStorage.removeItem(PERSIST_KEY);
    } catch {}
    return payload;
  }

  function clearSession() {
    try { sessionStorage.removeItem(SESSION_KEY); localStorage.removeItem(PERSIST_KEY); } catch {}
  }

  function getCurrentUser(state) {
    ensureAuthState(state);
    const sess = getSavedSession();
    if (!sess) return null;
    const u = state.auth.users.find(x => x.id === sess.userId && x.username === sess.username);
    if (!u || !u.active) return null;
    if (u.expiryDate && u.expiryDate < new Date().toISOString().slice(0, 10)) return null;
    u.permissions = normalizePermissions(u.permissions, u.role);
    return u;
  }

  function login(state, rawUsername, password, remember = false, totpCode = "") {
    ensureAuthState(state);
    const uname = normalizeUsername(rawUsername);
    const user = state.auth.users.find(u => u.username === uname);
    if (!user) {
      appendLoginLog(state, { username: rawUsername, action: "Đăng nhập thất bại", detail: "Tài khoản không tồn tại", ok: false });
      return { ok: false, message: "Tên đăng nhập hoặc mật khẩu không đúng!" };
    }
    if (!user.active) {
      appendLoginLog(state, { username: user.username, fullName: user.fullName, role: user.role, action: "Từ chối đăng nhập", detail: "Tài khoản đang bị khóa", ok: false });
      return { ok: false, message: "Tài khoản này đã bị Admin tạm khóa. Vui lòng liên hệ Quản trị viên!" };
    }
    if (user.expiryDate && user.expiryDate < new Date().toISOString().slice(0, 10)) {
      return { ok: false, message: `Tài khoản đã hết hạn sử dụng ngày ${user.expiryDate}.` };
    }
    if (user.lockedUntil && Date.now() < user.lockedUntil) {
      const minsLeft = Math.ceil((user.lockedUntil - Date.now()) / 60000);
      return { ok: false, message: `Nhập sai quá ${MAX_FAILED} lần! Tài khoản tạm khóa ${minsLeft} phút.` };
    }

    if (hashPassword(password, user.salt) !== user.passwordHash) {
      user.failedAttempts = (user.failedAttempts || 0) + 1;
      if (user.failedAttempts >= MAX_FAILED) {
        user.lockedUntil = Date.now() + LOCK_MINUTES * 60 * 1000;
        user.failedAttempts = 0;
        appendLoginLog(state, { username: user.username, fullName: user.fullName, role: user.role, action: "Tạm khóa 5 phút", detail: "Sai mật khẩu 5 lần liên tiếp", ok: false });
        return { ok: false, message: `Sai ${MAX_FAILED} lần liên tiếp. Tài khoản tạm khóa ${LOCK_MINUTES} phút!` };
      }
      appendLoginLog(state, { username: user.username, fullName: user.fullName, role: user.role, action: "Sai mật khẩu", detail: `Lần ${user.failedAttempts}/${MAX_FAILED}`, ok: false });
      return { ok: false, message: `Mật khẩu không đúng! (Còn ${MAX_FAILED - user.failedAttempts} lần thử)` };
    }

    // Kiểm tra bảo mật 2 lớp (2FA) nếu Admin đã bật yêu cầu OTP khi đăng nhập
    const a2fa = state.auth.admin2FA;
    if (user.role === "admin" && a2fa && a2fa.enabled && a2fa.requireOnLogin && a2fa.totpSecret) {
      if (!totpCode) {
        return { ok: false, need2FA: true, message: "Tài khoản Admin đang bật Bảo mật 2 lớp — hãy nhập mã 6 số từ Google Authenticator!" };
      }
      const cleanBackup = String(totpCode || "").replace(/[^A-Z0-9]/gi, "").toUpperCase();
      const backupSlot = (cleanBackup.length >= 8 && Array.isArray(a2fa.backupCodeHashes))
        ? a2fa.backupCodeHashes.find(b => !b.used && b.hash === sha256Hex(cleanBackup + "::GDNN_BACKUP_2026"))
        : null;
      if (backupSlot) {
        backupSlot.used = true;
      } else if (!verifyTotp(a2fa.totpSecret, totpCode, 2)) {
        appendLoginLog(state, { username: user.username, fullName: user.fullName, role: user.role, action: "Sai mã 2FA", detail: "Mã 6 số / dự phòng không khớp", ok: false });
        return { ok: false, need2FA: true, message: "Mã xác thực 2 lớp chưa đúng (kiểm tra đồng hồ máy tính & điện thoại trùng giờ, hoặc nhập 1 trong 6 Mã dự phòng)!" };
      }
    }

    user.failedAttempts = 0;
    user.lockedUntil = 0;
    user.lastLoginAt = new Date().toLocaleString("vi-VN");
    user.permissions = normalizePermissions(user.permissions, user.role);
    saveSession(user, remember);
    appendLoginLog(state, { username: user.username, fullName: user.fullName, role: user.role, action: "Đăng nhập thành công", detail: remember ? "Ghi nhớ phiên 14 ngày" : "Phiên 12 giờ", ok: true });
    return { ok: true, user };
  }

  function changePassword(state, userId, oldPass, newPass, isAdminReset = false) {
    ensureAuthState(state);
    const user = state.auth.users.find(u => u.id === userId);
    if (!user) return { ok: false, message: "Không tìm thấy tài khoản!" };
    const chk = validatePasswordStrength(newPass);
    if (!chk.ok) return chk;
    if (!isAdminReset && hashPassword(oldPass, user.salt) !== user.passwordHash) {
      return { ok: false, message: "Mật khẩu hiện tại không chính xác!" };
    }
    const newSalt = randomHex(16);
    user.salt = newSalt;
    user.passwordHash = hashPassword(newPass, newSalt);
    user.isDefaultPassword = false;
    user.mustChangePassword = !!isAdminReset;
    if (isAdminReset) {
      user.adminIssuedPass = String(newPass || "");
      user.teacherChangedPw = false;
    } else {
      user.teacherChangedPw = true;
    }
    user.failedAttempts = 0;
    user.lockedUntil = 0;
    user._updatedAt = new Date().toISOString();
    appendLoginLog(state, {
      username: user.username, fullName: user.fullName, role: user.role,
      action: isAdminReset ? "Đặt lại mật khẩu (Admin/Khôi phục)" : "Tự đổi mật khẩu",
      detail: isAdminReset ? "Đã cấp lại mật khẩu mới" : "Đã cập nhật hash SHA-256 mới",
      ok: true
    });
    return { ok: true, user };
  }

  // =========================================================================
  // 4. BẢO MẬT 2 LỚP (2FA TOTP) & KHÔI PHỤC MẬT KHẨU ADMIN (QR + ZALO + MÃ DỰ PHÒNG)
  // =========================================================================
  function initAdmin2FADraft(state, zaloPhone = "") {
    ensureAuthState(state);
    const secret = generateBase32Secret(24);
    const recToken = `GDNN-REC-${randomHex(8).toUpperCase()}-${randomHex(12).toUpperCase()}`;
    const backupPlain = Array.from({ length: 6 }, () =>
      `${randomHex(4).toUpperCase()}-${randomHex(4).toUpperCase()}`
    );
    const uri = buildTotpUri(secret, "admin");
    return { secret, uri, recToken, backupPlain, zaloPhone: String(zaloPhone || "").trim() };
  }

  function activateAdmin2FA(state, draft, totpConfirmCode, requireOnLogin = false) {
    ensureAuthState(state);
    if (!draft || !draft.secret) return { ok: false, message: "Chưa khởi tạo mã bí mật 2FA!" };
    if (totpConfirmCode && !verifyTotp(draft.secret, totpConfirmCode, 2)) {
      return { ok: false, message: "Mã 6 số từ Google Authenticator chưa đúng! Kiểm tra giờ điện thoại & nhập lại 6 số hiện tại." };
    }
    state.auth.admin2FA = {
      enabled: true,
      requireOnLogin: !!requireOnLogin,
      zaloPhone: String(draft.zaloPhone || "").trim(),
      totpSecret: draft.secret,
      recoveryCodeHash: sha256Hex(draft.recToken + "::GDNN_ADMIN_REC_2026"),
      recoveryQrHint: draft.recToken.slice(0, 14) + "•••" + draft.recToken.slice(-4),
      backupCodeHashes: (draft.backupPlain || []).map(c => ({
        hash: sha256Hex(c.replace(/[^A-Z0-9]/gi, "").toUpperCase() + "::GDNN_BACKUP_2026"),
        used: false
      })),
      configuredAt: new Date().toLocaleString("vi-VN")
    };
    appendLoginLog(state, { username: "admin", fullName: "Quản trị viên", role: "admin", action: "Kích hoạt Bảo mật 2 lớp (2FA)", detail: `Zalo: ${state.auth.admin2FA.zaloPhone || "(chưa nhập)"}`, ok: true });
    return { ok: true, message: "✅ Đã kích hoạt Bảo mật 2 lớp (2FA) & Khôi phục Admin thành công!" };
  }

  function disableAdmin2FA(state) {
    ensureAuthState(state);
    const keepPhone = (state.auth.admin2FA && state.auth.admin2FA.zaloPhone) || "0567477477";
    state.auth.admin2FA = {
      enabled: false,
      requireOnLogin: false,
      zaloPhone: keepPhone,
      totpSecret: "",
      recoveryCodeHash: "",
      recoveryQrHint: "",
      backupCodeHashes: [],
      configuredAt: ""
    };
    appendLoginLog(state, { username: "admin", fullName: "Quản trị viên", role: "admin", action: "Tắt Bảo mật 2 lớp (2FA)", detail: "Admin chủ động hủy 2FA", ok: true });
    return { ok: true, message: "🔓 Đã tắt hẳn Bảo mật 2 lớp (2FA) cho tài khoản Admin!" };
  }

  function verifyAdminRecoveryAndReset(state, method, proofValue, newPassword) {
    ensureAuthState(state);
    const a2fa = state.auth.admin2FA;
    if (!a2fa || !a2fa.enabled) {
      return { ok: false, message: "Admin chưa đăng ký Bảo mật 2 lớp (2FA). Không thể khôi phục tự động!" };
    }
    const adminUser = state.auth.users.find(u => u.role === "admin");
    if (!adminUser) return { ok: false, message: "Không tìm thấy tài khoản Admin!" };
    const pwChk = validatePasswordStrength(newPassword);
    if (!pwChk.ok) return pwChk;

    const val = String(proofValue || "").trim();
    if (method === "totp") {
      if (!verifyTotp(a2fa.totpSecret, val, 2)) {
        appendLoginLog(state, { username: adminUser.username, fullName: adminUser.fullName, role: "admin", action: "Khôi phục Admin thất bại", detail: "Sai mã 6 số 2FA", ok: false });
        return { ok: false, message: "Mã 6 số từ Google Authenticator không đúng hoặc đã hết hạn!" };
      }
    } else if (method === "qr_token") {
      const h = sha256Hex(val + "::GDNN_ADMIN_REC_2026");
      if (h !== a2fa.recoveryCodeHash) {
        appendLoginLog(state, { username: adminUser.username, fullName: adminUser.fullName, role: "admin", action: "Khôi phục Admin thất bại", detail: "Mã QR khôi phục không khớp", ok: false });
        return { ok: false, message: "Mã QR khôi phục (GDNN-REC-...) không chính xác!" };
      }
    } else if (method === "backup_code") {
      const clean = val.replace(/[^A-Z0-9]/gi, "").toUpperCase();
      const h = sha256Hex(clean + "::GDNN_BACKUP_2026");
      const slot = (a2fa.backupCodeHashes || []).find(b => !b.used && b.hash === h);
      if (!slot) {
        appendLoginLog(state, { username: adminUser.username, fullName: adminUser.fullName, role: "admin", action: "Khôi phục Admin thất bại", detail: "Mã dự phòng sai hoặc đã dùng", ok: false });
        return { ok: false, message: "Mã dự phòng không đúng hoặc đã được sử dụng trước đó!" };
      }
      slot.used = true;
    } else {
      return { ok: false, message: "Phương thức xác thực không hợp lệ!" };
    }

    const res = changePassword(state, adminUser.id, "", newPassword, false);
    if (!res.ok) return res;
    adminUser.mustChangePassword = false;
    appendLoginLog(state, { username: adminUser.username, fullName: adminUser.fullName, role: "admin", action: "Khôi phục mật khẩu Admin thành công", detail: `Phương thức: ${method}`, ok: true });
    return { ok: true, user: adminUser, message: `✅ Xác thực thành công! Đã cấp lại mật khẩu mới cho tài khoản "${adminUser.username}". Hãy đăng nhập ngay!` };
  }

  // =========================================================================
  // 5. ADMIN TẠO / CẬP NHẬT PHÂN QUYỀN TÀI KHOẢN CON CHO GIÁO VIÊN
  // =========================================================================
  function createSubAccount(state, opts) {
    ensureAuthState(state);
    const username = normalizeUsername(opts.username);
    if (!username || username.length < 3) return { ok: false, message: "Tên đăng nhập phải từ 3 ký tự (chữ thường, số, dấu chấm hoặc gạch dưới)." };
    if (state.auth.users.some(u => u.username === username)) return { ok: false, message: `Tên đăng nhập "${username}" đã tồn tại!` };
    const fullName = String(opts.fullName || "").trim();
    if (!fullName) return { ok: false, message: "Vui lòng nhập Họ và tên giáo viên!" };
    const chk = validatePasswordStrength(opts.password);
    if (!chk.ok) return chk;

    const salt = randomHex(16);
    const assigned = Array.isArray(opts.assignedClasses) && opts.assignedClasses.length ? opts.assignedClasses : ["ALL"];
    const role = ROLE_META[opts.role] ? opts.role : "teacher";
    const permissions = normalizePermissions(opts.permissions, role);

    const newUser = {
      id: "USR-" + Date.now() + "-" + Math.floor(Math.random() * 999),
      username, fullName,
      title: String(opts.title || getRoleMeta(role).label).trim(),
      zaloPhone: String(opts.zaloPhone || opts.phone || "").trim(),
      role,
      assignedClasses: role === "admin" ? ["ALL"] : assigned,
      permissions,
      expiryDate: String(opts.expiryDate || "").trim(),
      salt,
      passwordHash: hashPassword(opts.password, salt),
      adminIssuedPass: String(opts.password || ""),
      teacherChangedPw: false,
      isDefaultPassword: false,
      mustChangePassword: opts.mustChangePassword !== false,
      active: true,
      failedAttempts: 0,
      lockedUntil: 0,
      createdAt: new Date().toISOString().slice(0, 10),
      lastLoginAt: "",
      _updatedAt: new Date().toISOString()
    };
    state.auth.users.push(newUser);
    appendLoginLog(state, {
      username: newUser.username, fullName: newUser.fullName, role: newUser.role,
      action: "Admin tạo tài khoản con",
      detail: `Lớp: ${newUser.assignedClasses.join(", ")} | Quyền: ${summarizePermissions(newUser)}`,
      ok: true
    });
    return { ok: true, user: newUser };
  }

  function updateUserPermissions(state, userId, newPerms, assignedClasses = null) {
    ensureAuthState(state);
    const u = state.auth.users.find(x => x.id === userId);
    if (!u) return { ok: false, message: "Không tìm thấy tài khoản!" };
    if (u.username === "admin") return { ok: false, message: "Không thể thu hồi quyền của tài khoản Admin gốc!" };
    u.permissions = normalizePermissions(newPerms, u.role);
    if (Array.isArray(assignedClasses) && assignedClasses.length) {
      u.assignedClasses = u.role === "admin" ? ["ALL"] : assignedClasses;
    }
    u._updatedAt = new Date().toISOString();
    syncSavedAccountMeta(u);
    appendLoginLog(state, {
      username: u.username, fullName: u.fullName, role: u.role,
      action: "Admin cập nhật phân quyền",
      detail: summarizePermissions(u),
      ok: true
    });
    return { ok: true, user: u };
  }

  function summarizePermissions(user) {
    if (!user || user.role === "admin") return "Toàn quyền Admin";
    const p = normalizePermissions(user.permissions, user.role);
    const acts = [];
    if (p.canView) acts.push("Xem");
    if (p.canEdit) acts.push("Sửa");
    if (p.canDelete) acts.push("Xóa");
    if (p.canDownload) acts.push("Tải");
    if (p.canSign) acts.push("Ký số");
    if (p.canApprove) acts.push("Duyệt");
    if (p.canViewAudit) acts.push("Xem NK");
    return `${acts.join("/")} (${p.allowedModules.length} mục)`;
  }

  // =========================================================================
  // 6. INVITE TOKEN KHÔNG CẦN SERVER (ĐÓNG GÓI ĐỦ PHÂN QUYỀN CHI TIẾT)
  // =========================================================================
  function b64EncodeUnicode(str) {
    if (typeof Buffer !== "undefined") return Buffer.from(str, "utf8").toString("base64");
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function b64DecodeUnicode(b64) {
    if (typeof Buffer !== "undefined") return Buffer.from(b64, "base64").toString("utf8");
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function buildTeacherInviteToken(state, user) {
    ensureAuthState(state);
    const cloudCfg = (typeof window !== "undefined" && window.GDNN_CLOUD && typeof window.GDNN_CLOUD.getSupabaseConfig === "function")
      ? window.GDNN_CLOUD.getSupabaseConfig(state)
      : { url: state.auth.supabaseUrl || "", anonKey: state.auth.supabaseAnonKey || "", configured: false };
    const safeCloudUrl = cloudCfg && cloudCfg.configured ? cloudCfg.url : "";
    const safeCloudKey = (cloudCfg && cloudCfg.configured && !String(cloudCfg.anonKey || "").startsWith("sb_secret_")) ? cloudCfg.anonKey : "";
    const payloadObj = {
      v: 32,
      id: user.id, u: user.username, n: user.fullName,
      t: user.title || "Giáo viên giảng dạy", r: user.role,
      c: user.assignedClasses || ["ALL"],
      p: normalizePermissions(user.permissions, user.role),
      e: user.expiryDate || "",
      s: user.salt, h: user.passwordHash,
      m: !!user.mustChangePassword,
      su: safeCloudUrl,
      sk: safeCloudKey,
      org: (state.settings && state.settings.tenDonVi) || "TRUNG TÂM GDNN-GDTX HOÀI ÂN"
    };
    const jsonStr = JSON.stringify(payloadObj);
    const sig = sha256Hex(jsonStr + "::GDNN_INVITE_SIG_2026").slice(0, 16).toUpperCase();
    const b64 = b64EncodeUnicode(jsonStr).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return `GDNN-ACC-${sig}-${b64}`;
  }

  function importTeacherInviteToken(state, rawToken) {
    ensureAuthState(state);
    const clean = String(rawToken || "").trim();
    const m = clean.match(/^GDNN-ACC-([A-F0-9]{16})-([A-Za-z0-9\-_]+)$/);
    if (!m) return { ok: false, message: "Mã cấp tài khoản không đúng định dạng (GDNN-ACC-...)." };
    const [, sig, b64Url] = m;
    try {
      const b64 = b64Url.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64Url.length + 3) % 4);
      const jsonStr = b64DecodeUnicode(b64);
      const expectedSig = sha256Hex(jsonStr + "::GDNN_INVITE_SIG_2026").slice(0, 16).toUpperCase();
      if (sig !== expectedSig) return { ok: false, message: "Mã cấp tài khoản đã bị chỉnh sửa hoặc không hợp lệ!" };
      const p = JSON.parse(jsonStr);
      if (!p.u || !p.s || !p.h) return { ok: false, message: "Gói tài khoản thiếu dữ liệu xác thực." };
      const role = ROLE_META[p.r] ? p.r : "teacher";
      const existingIdx = state.auth.users.findIndex(x => x.username === p.u);
      const acc = {
        id: p.id || ("USR-" + Date.now()),
        username: p.u, fullName: p.n || p.u,
        title: p.t || "Giáo viên giảng dạy", role,
        assignedClasses: Array.isArray(p.c) && p.c.length ? p.c : ["ALL"],
        permissions: normalizePermissions(p.p, role),
        expiryDate: p.e || "", salt: p.s, passwordHash: p.h,
        isDefaultPassword: false, mustChangePassword: !!p.m,
        active: true, failedAttempts: 0, lockedUntil: 0,
        createdAt: new Date().toISOString().slice(0, 10), lastLoginAt: "", _updatedAt: new Date().toISOString()
      };
      if (existingIdx >= 0) state.auth.users[existingIdx] = Object.assign(state.auth.users[existingIdx], acc);
      else state.auth.users.push(acc);
      if (p.su && p.sk && /^https?:\/\//i.test(p.su) && !String(p.sk).startsWith("sb_secret_")) {
        state.auth.supabaseUrl = String(p.su).trim().replace(/\/+$/, "");
        state.auth.supabaseAnonKey = String(p.sk).trim();
        if (state.settings) {
          state.settings.supabaseUrl = state.auth.supabaseUrl;
          state.settings.supabaseAnonKey = state.auth.supabaseAnonKey;
          state.settings.supabaseAutoSync = true;
        }
      }
      appendLoginLog(state, { username: acc.username, fullName: acc.fullName, role: acc.role, action: "Nạp mã kích hoạt từ Admin", detail: summarizePermissions(acc), ok: true });
      return { ok: true, user: acc, message: `✅ Đã nạp tài khoản "${acc.fullName}" (${acc.username}) • Quyền: ${summarizePermissions(acc)}.` };
    } catch (err) {
      return { ok: false, message: "Không giải mã được mã kích hoạt: " + err.message };
    }
  }

  // =========================================================================
  // 7. MÃ BẢN QUYỀN OFFLINE .MSI
  // =========================================================================
  function generateMsiLicenseKey(state, holderName, expiryYYYYMMDD = "20991231", machineId = "ANY") {
    ensureAuthState(state);
    const cleanExp = String(expiryYYYYMMDD || "20991231").replace(/\D/g, "").slice(0, 8) || "20991231";
    const cleanMach = String(machineId || "ANY").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8) || "ANY";
    const holderTag = sha256Hex(String(holderName || "GV").trim().toUpperCase()).slice(0, 6).toUpperCase();
    const core = `${cleanExp}-${cleanMach}-${holderTag}`;
    const check = sha256Hex(`${core}::GDNN_MSI_OFFLINE_KEY_V3::${state.auth.masterSecret}`).slice(0, 10).toUpperCase();
    const key = `GDNN-MSI-${core}-${check}`;
    state.auth.issuedLicenses.unshift({
      id: "LIC-" + Date.now(), key, holderName: String(holderName || "").trim(), machineId: cleanMach,
      expiry: cleanExp === "20991231" ? "Vĩnh viễn" : `${cleanExp.slice(6,8)}/${cleanExp.slice(4,6)}/${cleanExp.slice(0,4)}`,
      createdAt: new Date().toLocaleString("vi-VN")
    });
    appendLoginLog(state, { username: "admin", fullName: holderName, role: "admin", action: "Cấp mã bản quyền .MSI", detail: key, ok: true });
    return key;
  }

  function verifyMsiLicenseKey(state, keyInput) {
    ensureAuthState(state);
    const k = String(keyInput || "").trim().toUpperCase();
    const m = k.match(/^GDNN-MSI-(\d{8})-([A-Z0-9]{1,8})-([A-F0-9]{6})-([A-F0-9]{10})$/);
    if (!m) return { ok: false, message: "Mã bản quyền .MSI sai cấu trúc (chuẩn: GDNN-MSI-YYYYMMDD-MACH-XXXXXX-XXXXXXXXXX)." };
    const [, exp, mach, htag, check] = m;
    const expected = sha256Hex(`${exp}-${mach}-${htag}::GDNN_MSI_OFFLINE_KEY_V3::${state.auth.masterSecret}`).slice(0, 10).toUpperCase();
    if (check !== expected) return { ok: false, message: "Mã kiểm chứng không khớp với khóa chủ của Trung tâm!" };
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    if (exp < today) return { ok: false, message: `Mã bản quyền đã hết hạn (${exp.slice(6,8)}/${exp.slice(4,6)}/${exp.slice(0,4)}).` };
    try { localStorage.setItem(LICENSE_KEY, k); } catch {}
    return {
      ok: true,
      expiry: exp === "20991231" ? "Vĩnh viễn" : `${exp.slice(6,8)}/${exp.slice(4,6)}/${exp.slice(0,4)}`,
      machineId: mach,
      message: `🟢 Mã bản quyền .MSI HỢP LỆ! Hạn dùng: ${exp === "20991231" ? "Vĩnh viễn" : exp.slice(6,8)+"/"+exp.slice(4,6)+"/"+exp.slice(0,4)} • Thiết bị: ${mach}.`
    };
  }

  // =========================================================================
  // 8. KIỂM TRA PHÂN QUYỀN RBAC (MODULE + THAO TÁC + LỚP)
  // =========================================================================
  function detectInitialPasswordFromHash(user) {
    if (!user || !user.salt || !user.passwordHash) return "";
    const u = String(user.username || "").trim();
    const base = u.split(".")[0] || u;
    const candidates = Array.from(new Set([
      u, u.toLowerCase(), u + "@", u + "@2026", base, base + "@2026", base + "123",
      DEFAULT_ADMIN_PASS, "admin123", "HoaiAn@2026", "Gdnn@2026", "GDNN@2026", "gdnn@2026",
      "Gv@2026", "GV@2026", "GiaoVien@2026", "123456", "12345678", "123456@", "admin@", "admin@2026"
    ].filter(Boolean)));
    for (let i = 0; i < candidates.length; i++) {
      if (hashPassword(candidates[i], user.salt) === user.passwordHash) return candidates[i];
    }
    return "";
  }

  function isAdmin(user) { return !user || user.role === "admin"; }

  function isOwnedByUser(user, record, ownerField = "ownerUsername", nameField = "giaoVienCN") {
    if (!user || user.role === "admin") return true;
    if (!record || typeof record !== "object") return false;
    const ownerU = String(record[ownerField] || "").trim().toLowerCase();
    const curU = String(user.username || "").trim().toLowerCase();
    if (ownerU && curU) return ownerU === curU;
    const ownerN = String(record[nameField] || record.createdBy || record.uploadedBy || "").trim().toLowerCase();
    const curN = String(user.fullName || "").trim().toLowerCase();
    if (ownerN && curN) return ownerN === curN;
    return !ownerU && !ownerN;
  }

  function canAccessModule(user, modKey) {
    if (!user || user.role === "admin") return true;
    if (modKey === "vienchuc" || modKey === "tracuu" || modKey === "thongbaocq" || modKey === "thuvien_cn") return true;
    if (modKey === "admin_users" || modKey === "caidat") return false;
    const p = normalizePermissions(user.permissions, user.role);
    if (modKey === "thuvien") return p.allowedModules.includes("hosotrungtam") && canAccessSubTab(user, "hosotrungtam", "chuyenmon");
    if (modKey === "bantuyensinh") {
      return p.allowedModules.includes("bantuyensinh") && (p.canAdmissionBoard || user.role === "ban_tuyen_sinh");
    }
    if (modKey === "hoatdongcm") {
      if (window.GDNN_CM && typeof window.GDNN_CM.isUserAllowedInRoom === "function" && window.GDNN_APP && window.GDNN_APP.getAppCtx) {
        const c = window.GDNN_APP.getAppCtx();
        if (c && c.state) return window.GDNN_CM.isUserAllowedInRoom(c.state, user);
      }
      const r = String(user.role || "").toLowerCase();
      if (r === "giam_doc" || r === "pho_giam_doc") {
        return Boolean((p.specialPerms && p.specialPerms.canAccessProfRoom) || p.allowedModules.includes("hoatdongcm"));
      }
      if (["to_truong", "to_pho", "teacher"].includes(r)) {
        return !(p.permMode === "manual" && p.specialPerms && p.specialPerms.canAccessProfRoom === false);
      }
      return Boolean((p.specialPerms && p.specialPerms.canAccessProfRoom) || p.allowedModules.includes("hoatdongcm"));
    }
    return p.allowedModules.includes(modKey);
  }

  function hasPerm(user, actionKey) {
    if (!user || user.role === "admin") return true;
    if (actionKey === "canViewAudit" && (user.role === "giam_doc" || user.role === "pho_giam_doc")) return true;
    const p = normalizePermissions(user.permissions, user.role);
    return !!p[actionKey];
  }

  function canAccessClass(user, lopId) {
    if (!user || user.role === "admin") return true;
    const arr = user.assignedClasses || ["ALL"];
    return arr.includes("ALL") || arr.includes(lopId);
  }

  function filterClassesForUser(user, lopList) {
    const list = Array.isArray(lopList) ? lopList : [];
    if (!user || user.role === "admin") return list;
    const assigned = Array.isArray(user.assignedClasses) ? user.assignedClasses : ["ALL"];
    if (user.role === "teacher") {
      if (!assigned.includes("ALL")) {
        return list.filter(l => assigned.includes(l.id) || assigned.includes(l.maLop) || isOwnedByUser(user, l, "ownerUsername", "giaoVienCN"));
      }
      return list.filter(l => isOwnedByUser(user, l, "ownerUsername", "giaoVienCN"));
    }
    if (assigned.includes("ALL")) return list;
    return list.filter(l => assigned.includes(l.id) || assigned.includes(l.maLop));
  }

  // QUY TẮC NGUỒN DỮ LIỆU ĐẦU VÀO NGHIÊM NGẶT (v1.0.1):
  //   - CHỈ Giáo viên (teacher) mới có thẩm quyền khởi tạo lớp học & danh sách học viên đầu vào!
  //   - Ban Giám đốc (giam_doc, pho_giam_doc), Tổ trưởng, Tổ phó TUYỆT ĐỐI không thể khởi tạo danh sách lớp đầu vào.
  //   - Admin chỉ khởi tạo khi chủ động bật Chế độ Giáo viên kiêm nhiệm (adminTeacherMode = true).
  function hasSpecialPerm(user, specKey) {
    if (!user || user.role === "admin") return true;
    const p = normalizePermissions(user.permissions, user.role);
    return !!(p.specialPerms && p.specialPerms[specKey]);
  }

  function canAccessSubTab(user, modKey, subKey) {
    if (!user || user.role === "admin") return true;
    if (!MODULE_SUBTABS[modKey]) return true;
    const p = normalizePermissions(user.permissions, user.role);
    const list = (p.allowedSubTabs && p.allowedSubTabs[modKey]) || [];
    return list.includes(subKey);
  }

  function getFirstAllowedSubTab(user, modKey, fallbackSub = "") {
    if (!MODULE_SUBTABS[modKey]) return fallbackSub;
    if (!user || user.role === "admin") return fallbackSub || MODULE_SUBTABS[modKey][0].key;
    const p = normalizePermissions(user.permissions, user.role);
    const list = (p.allowedSubTabs && p.allowedSubTabs[modKey]) || [];
    if (fallbackSub && list.includes(fallbackSub)) return fallbackSub;
    return list[0] || fallbackSub || MODULE_SUBTABS[modKey][0].key;
  }

  function canOriginateClassData(user) {
    if (!user || user.role === "admin") return true;
    return hasSpecialPerm(user, "canOriginateClass");
  }

  function canReloadCenterTemplates(user) {
    if (!user || user.role === "admin") return true;
    return hasSpecialPerm(user, "canReloadCenterTemplates");
  }

  function isDirectorRole(user) {
    return Boolean(user && (user.role === "giam_doc" || user.role === "pho_giam_doc"));
  }

  function isAccountantRole(user) {
    return Boolean(user && user.role === "ke_toan");
  }

  function isAcademicAffairsRole(user) {
    return Boolean(user && user.role === "giao_vu");
  }

  function isAdmissionBoardRole(user) {
    return Boolean(user && user.role === "ban_tuyen_sinh");
  }

  function isOrgLeaderRole(user) {
    return Boolean(user && (user.role === "to_truong" || user.role === "to_pho"));
  }

  function isTeacherRole(user) {
    return Boolean(user && user.role === "teacher");
  }

  // Kiểm tra quyền liên kết giữa các phân hệ theo đúng phân cấp (chặn liên kết trái quy định!)
  function canLinkToModule(user, modKey) {
    if (!modKey) return false;
    if (modKey === "admin_users") return isAdmin(user);
    if (!user || user.role === "admin") return true;
    if (modKey === "bantuyensinh") {
      return canAccessModule(user, "bantuyensinh") && (isAdmissionBoardRole(user) || hasPerm(user, "canAdmissionBoard"));
    }
    return canAccessModule(user, modKey);
  }

  return {
    DEFAULT_ADMIN_USER, DEFAULT_ADMIN_PASS, ROLE_META, getRoleMeta, isApproverRole, ALL_MODULES, MODULE_SUBTABS, SPECIAL_PERMISSIONS, PERMISSION_PRESETS, defaultSubTabsForRole, defaultSpecialPermsForRole,
    defaultPermissionsForRole, normalizePermissions, summarizePermissions,
    sha256Hex, hashPassword, detectInitialPasswordFromHash, normalizeUsername, validatePasswordStrength, generateStrongPassword,
    generateBase32Secret, computeTotp, verifyTotp, buildTotpUri,
    ensureAuthState, appendLoginLog,
    getSavedAccounts, saveAccountCredential, syncSavedAccountMeta, removeSavedAccount, clearAllSavedAccounts, saveRememberedCredentials, getRememberedCredentials, clearRememberedCredentials,
    getSavedSession, saveSession, clearSession, getCurrentUser, login, changePassword,
    initAdmin2FADraft, activateAdmin2FA, disableAdmin2FA, verifyAdminRecoveryAndReset,
    createSubAccount, updateUserPermissions,
    buildTeacherInviteToken, importTeacherInviteToken,
    generateMsiLicenseKey, verifyMsiLicenseKey,
    isOwnedByUser, isAdmin, isDirectorRole, isAccountantRole, isAcademicAffairsRole, isAdmissionBoardRole, isOrgLeaderRole, isTeacherRole, canOriginateClassData, canReloadCenterTemplates, canAccessSubTab, getFirstAllowedSubTab, hasSpecialPerm, canLinkToModule, canAccessModule, hasPerm, canAccessClass, filterClassesForUser
  };
})();
