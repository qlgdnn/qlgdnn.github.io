// Mô-đun Hồ sơ Viên chức & Nhân sự (gọn gàng chuẩn vnEdu), Nhập/Xuất Excel & Quản lý Chữ ký số cá nhân (v3.5.0)
window.GDNN_STAFF = (function () {
  const DEPT_GROUPS = [
    { key: "ban_giam_doc", label: "Ban Giám đốc", icon: "🏛️" },
    { key: "hanh_chinh",   label: "Hành chính – Văn phòng – Giáo vụ – Kế toán", icon: "📋" },
    { key: "giao_vien",    label: "Tổ Chuyên môn – Giáo viên", icon: "👨‍🏫" }
  ];

  const POSITION_PRESETS = [
    { group: "ban_giam_doc", chucVu: "Giám đốc Trung tâm" },
    { group: "ban_giam_doc", chucVu: "Phó Giám đốc" },
    { group: "hanh_chinh",   chucVu: "Tổ trưởng Tổ VP-GV" },
    { group: "hanh_chinh",   chucVu: "Kế toán" },
    { group: "hanh_chinh",   chucVu: "Giáo vụ" },
    { group: "hanh_chinh",   chucVu: "Văn phòng – Hành chính" },
    { group: "hanh_chinh",   chucVu: "Thư viện – Thiết bị" },
    { group: "giao_vien",    chucVu: "Tổ trưởng Tổ chuyên môn" },
    { group: "giao_vien",    chucVu: "Tổ phó Tổ chuyên môn" },
    { group: "giao_vien",    chucVu: "Giáo viên giảng dạy" }
  ];

  const STATUS_LIST = ["Đang làm việc", "Kiêm nhiệm", "Nghỉ phép / Thai sản", "Chuyển công tác", "Nghỉ hưu"];

  function getDeptLabel(key) {
    const d = DEPT_GROUPS.find(x => x.key === key);
    return d ? d.label : "Tổ Chuyên môn – Giáo viên";
  }

  function makeEmptyStaff(overrides = {}) {
    const id = overrides.id || ("NV-" + Date.now() + "-" + Math.floor(Math.random() * 999));
    return Object.assign({
      id,
      username: "",
      hoTen: "",
      nickname: "",
      maHoSo: "",
      ngaySinh: "",
      gioiTinh: "Nam",
      cccd: "",
      ngayCapCCCD: "",
      noiCapCCCD: "Cục CSQLHC về TTXH",
      vneid2: true,
      trangThai: "Đang làm việc",
      boPhan: "giao_vien",
      chucVu: "Giáo viên giảng dạy",
      coSoCongTac: "Cơ sở 1 – Hoài Ân",
      avatarData: "",
      // Tab 1: Thông tin cá nhân
      danToc: "Kinh",
      tonGiao: "Không",
      quocTich: "Việt Nam",
      dienThoai: "",
      email: "",
      soBHXH: "",
      ngayDongBHXH: "",
      diaChiThuongTru: "",
      noiOHienNay: "",
      queQuan: "Gia Lai",
      laDangVien: false,
      ngayVaoDang: "",
      chucVuDoanThe: "",
      // Tab 2: Vị trí & Quá trình công tác
      viTriViecLam: "Giáo viên giáo dục nghề nghiệp",
      maNgach: "V.09.02.07",
      hinhThucHopDong: "Viên chức",
      ngayVaoNganh: "",
      nhiemVuKiemNhiem: "",
      quaTrinhCongTac: [],
      // Tab 3: Trình độ & Nghiệp vụ
      trinhDoChuyenMon: "Đại học",
      chuyenNganh: "",
      truongDaoTao: "",
      namTotNghiep: "",
      lyLuanChinhTri: "Sơ cấp",
      ngoaiNgu: "Bậc 2 (A2)",
      tinHoc: "Ứng dụng CNTT cơ bản",
      nghiepVuSuPham: "Chứng chỉ NVSP GDNN",
      chungChiKhac: "",
      // Tab 4: Lương & Phụ cấp
      ngachHang: "Giáo viên GDNN hạng III",
      bacLuong: "1",
      heSoLuong: "2.34",
      ngayHuongLuong: "",
      mocNangLuongTiep: "",
      phuCapChucVu: "0",
      phuCapThamNien: "0%",
      phuCapUuDai: "35%",
      phuCapKhuVuc: "0",
      // Tab 5: Đánh giá, xếp loại & thi đua
      danhGiaList: [],
      // Tab 6: Chữ ký số cá nhân
      signatureData: "",
      signatureStyle: "image_only",
      signatureUpdatedAt: ""
    }, overrides);
  }

  function ensureUnitPositions(settings) {
    if (!settings) return [];
    if (!Array.isArray(settings.unitPositions) || settings.unitPositions.length === 0) {
      settings.unitPositions = [
        { id: "POS-01", group: "ban_giam_doc", chucVu: "Giám đốc Trung tâm", hoTen: settings.giamDoc || "Nguyễn Thanh Trực", ghiChu: "Phụ trách chung" },
        { id: "POS-02", group: "ban_giam_doc", chucVu: "Phó Giám đốc", hoTen: settings.phoGiamDoc || "Nguyễn Văn Tương", ghiChu: "Phụ trách Đào tạo & Chuyên môn" },
        { id: "POS-03", group: "hanh_chinh",   chucVu: "Tổ trưởng Tổ VP-GV", hoTen: settings.toTruongVPGV || "Nguyễn Diệp An", ghiChu: "Văn phòng – Giáo vụ" },
        { id: "POS-04", group: "hanh_chinh",   chucVu: "Kế toán", hoTen: settings.keToan || "Lê Thị Phước", ghiChu: "Thư viện, phụ trách Kế toán" },
        { id: "POS-05", group: "giao_vien",    chucVu: "Tổ trưởng Tổ chuyên môn", hoTen: settings.toTruongChuyenMon || "Nguyễn Dạ Quế Minh", ghiChu: "Tổ Chuyên môn" },
        { id: "POS-06", group: "giao_vien",    chucVu: "Giáo viên giảng dạy", hoTen: settings.giaoVienMacDinh || "Huỳnh Khánh Nhi", ghiChu: "CNTT cơ bản & Phòng thực hành" }
      ];
    }
    return settings.unitPositions;
  }

  function ensureStaffState(state) {
    const s = (state && state.settings) || {};
    ensureUnitPositions(s);
    if (!Array.isArray(state.staffList) || state.staffList.length === 0) {
      const sigs = s.signatures || {};
      state.staffList = [
        makeEmptyStaff({
          id: "NV-GD-01", username: "giamdoc", hoTen: s.giamDoc || "Nguyễn Thanh Trực",
          gioiTinh: "Nam", boPhan: "ban_giam_doc", chucVu: "Giám đốc Trung tâm",
          viTriViecLam: "Giám đốc Trung tâm GDNN-GDTX", coSoCongTac: "Cơ sở 1 – Hoài Ân",
          trinhDoChuyenMon: "Đại học", lyLuanChinhTri: "Trung cấp",
          signatureData: (sigs.director && sigs.director.imageData) || ""
        }),
        makeEmptyStaff({
          id: "NV-PGD-01", username: "phogiamdoc1", hoTen: s.phoGiamDoc || "Nguyễn Văn Tương",
          gioiTinh: "Nam", boPhan: "ban_giam_doc", chucVu: "Phó Giám đốc",
          viTriViecLam: "Phó Giám đốc phụ trách Chuyên môn & Đào tạo", coSoCongTac: "Cơ sở 1 – Hoài Ân",
          trinhDoChuyenMon: "Đại học", lyLuanChinhTri: "Trung cấp",
          signatureData: (sigs.approver && sigs.approver.imageData) || ""
        }),
        makeEmptyStaff({
          id: "NV-TT-01", username: "totruong", hoTen: s.toTruongChuyenMon || "Nguyễn Dạ Quế Minh",
          gioiTinh: "Nữ", boPhan: "giao_vien", chucVu: "Tổ trưởng Tổ chuyên môn",
          viTriViecLam: "Tổ trưởng Tổ chuyên môn", coSoCongTac: "Cơ sở 1 – Hoài Ân",
          trinhDoChuyenMon: "Đại học",
          signatureData: (sigs.deptHead && sigs.deptHead.imageData) || ""
        }),
        makeEmptyStaff({
          id: "NV-HC-01", username: "giaovu", hoTen: s.toTruongVPGV || "Nguyễn Diệp An",
          gioiTinh: "Nữ", boPhan: "hanh_chinh", chucVu: "Tổ trưởng Tổ VP-GV",
          viTriViecLam: "Văn phòng – Giáo vụ", coSoCongTac: "Cơ sở 1 – Hoài Ân",
          trinhDoChuyenMon: "Đại học"
        }),
        makeEmptyStaff({
          id: "NV-KT-01", username: "ketoan1", hoTen: s.keToan || "Lê Thị Phước",
          gioiTinh: "Nữ", boPhan: "hanh_chinh", chucVu: "Kế toán",
          viTriViecLam: "Thư viện, phụ trách Kế toán", coSoCongTac: "Cơ sở 2 – An Lão",
          trinhDoChuyenMon: "Đại học"
        }),
        makeEmptyStaff({
          id: "NV-GV-01", username: "admin", hoTen: s.giaoVienMacDinh || "Huỳnh Khánh Nhi",
          ngaySinh: "18/10/1990", gioiTinh: "Nam", boPhan: "giao_vien",
          chucVu: "Giáo viên giảng dạy", coSoCongTac: "Cơ sở 2 – An Lão",
          diaChiThuongTru: "Xã An Lão, tỉnh Gia Lai", noiOHienNay: "Hoài Ân / Xã An Lão, tỉnh Gia Lai",
          queQuan: "Gia Lai", viTriViecLam: "Giáo viên CNTT & HĐTN 10",
          nhiemVuKiemNhiem: "Quản lý 02 phòng thực hành tin học (CS1 & CS2); Chủ nhiệm lớp 10 GDTX",
          trinhDoChuyenMon: "Đại học", chuyenNganh: "Kỹ thuật phần mềm",
          quaTrinhCongTac: [
            { tu: "2024", den: "Nay", donVi: "Trung tâm GDNN-GDTX Hoài Ân", nhiemVu: "Giáo viên dạy nghề Kỹ năng sử dụng CNTT cơ bản & Quản lý phòng thực hành" }
          ],
          danhGiaList: [
            { nam: "2025", xepLoai: "Hoàn thành tốt nhiệm vụ", danhHieu: "Lao động tiên tiến", khenThuong: "Giải 3 Hội thi Giáo viên dạy giỏi cấp cơ sở", ghiChu: "Tuyển sinh & hoàn thành tốt lớp CNTT cơ bản" }
          ],
          signatureData: (sigs.teacher && sigs.teacher.imageData) || ""
        }),
        makeEmptyStaff({
          id: "NV-GV-02", username: "lethinhi.tin", hoTen: "Lê Thị Nhi",
          gioiTinh: "Nữ", boPhan: "giao_vien", chucVu: "Giáo viên giảng dạy",
          viTriViecLam: "Giáo viên dạy nghề CNTT cơ bản", coSoCongTac: "Cơ sở 2 – An Lão",
          trinhDoChuyenMon: "Đại học"
        })
      ];
    }
    return state.staffList;
  }

  function normText(s) {
    return String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
  }

  // Tìm hoặc tự khởi tạo hồ sơ cá nhân tương ứng với tài khoản đang đăng nhập (Self-Service!)
  function findStaffForUser(state, user) {
    const list = ensureStaffState(state);
    if (!user) return list[0] || null;
    const uname = normText(user.username);
    const fname = normText(user.fullName);
    let found = list.find(x => uname && normText(x.username) === uname);
    if (!found && fname) found = list.find(x => normText(x.hoTen) === fname);
    return found || null;
  }

  function findOrCreateStaffForUser(state, user) {
    let found = findStaffForUser(state, user);
    if (found || !user) return found;
    const role = user.role || "teacher";
    const bp = (role === "giam_doc" || role === "pho_giam_doc") ? "ban_giam_doc" : "giao_vien";
    const rMeta = window.GDNN_AUTH ? window.GDNN_AUTH.getRoleMeta(role) : { label: "Giáo viên giảng dạy" };
    const created = makeEmptyStaff({
      username: user.username || "",
      hoTen: user.fullName || user.username || "Viên chức mới",
      boPhan: bp,
      chucVu: user.title || rMeta.label
    });
    state.staffList.push(created);
    return created;
  }

  // Lấy chữ ký số cá nhân ưu tiên từ Hồ sơ Viên chức của người đang đăng nhập -> fallback sang Kho chữ ký đơn vị
  function getStaffSignatureForUser(state, user) {
    if (!state) return "";
    const staff = findStaffForUser(state, user);
    if (staff && staff.signatureData) return staff.signatureData;
    const role = (user && user.role) || "teacher";
    const sigSlot = (window.GDNN_AUTH && window.GDNN_AUTH.getRoleMeta) ? window.GDNN_AUTH.getRoleMeta(role).sigSlot : "teacher";
    const s = state.settings && state.settings.signatures;
    return (s && s[sigSlot] && s[sigSlot].imageData) || "";
  }

  // =========================================================================
  // EXCEL MẪU TẢI VỀ (.XLSX), IMPORT NGƯỢC TỪ EXCEL & XUẤT DANH SÁCH NHÂN SỰ
  // =========================================================================
  const EXCEL_COLS = [
    ["STT", null],
    ["Tài khoản", "username"],
    ["Họ và tên", "hoTen"],
    ["Giới tính", "gioiTinh"],
    ["Ngày sinh", "ngaySinh"],
    ["Số CCCD", "cccd"],
    ["Ngày cấp CCCD", "ngayCapCCCD"],
    ["Nơi cấp CCCD", "noiCapCCCD"],
    ["Bộ phận (ban_giam_doc/hanh_chinh/giao_vien)", "boPhan"],
    ["Chức vụ", "chucVu"],
    ["Cơ sở công tác", "coSoCongTac"],
    ["Trạng thái", "trangThai"],
    ["SĐT / Zalo", "dienThoai"],
    ["Email", "email"],
    ["Số sổ BHXH", "soBHXH"],
    ["Dân tộc", "danToc"],
    ["Địa chỉ thường trú", "diaChiThuongTru"],
    ["Trình độ chuyên môn", "trinhDoChuyenMon"],
    ["Chuyên ngành", "chuyenNganh"],
    ["Nghiệp vụ sư phạm / Chứng chỉ", "nghiepVuSuPham"],
    ["Ngạch / Hạng viên chức", "ngachHang"],
    ["Bậc lương", "bacLuong"],
    ["Hệ số lương", "heSoLuong"],
    ["Phụ cấp ưu đãi", "phuCapUuDai"],
    ["Xếp loại năm gần nhất", "_xepLoaiGanNhat"],
    ["Nhiệm vụ kiêm nhiệm / Ghi chú", "nhiemVuKiemNhiem"]
  ];

  function buildStaffTemplateXlsx() {
    if (typeof window === "undefined" || !window.XLSX) {
      throw new Error("Cần kết nối Internet để tải thư viện Excel (SheetJS).");
    }
    const headers = EXCEL_COLS.map(c => c[0]);
    const sample1 = [
      1, "nguyenvana", "Nguyễn Văn A", "Nam", "15/05/1986", "052086001234", "10/04/2021", "Cục CSQLHC về TTXH",
      "ban_giam_doc", "Phó Giám đốc", "Cơ sở 1 – Hoài Ân", "Đang làm việc",
      "0987654321", "nguyenvana@gialai.edu.vn", "5210001234", "Kinh", "Thị trấn Tăng Bạt Hổ, Hoài Ân, Gia Lai",
      "Đại học", "Sư phạm Kỹ thuật", "NVSP GDNN", "Giáo viên GDNN hạng III", "4", "3.33", "35%",
      "Hoàn thành xuất sắc nhiệm vụ", "Phụ trách Đào tạo nghề"
    ];
    const sample2 = [
      2, "tranthib.kt", "Trần Thị B", "Nữ", "20/08/1992", "052192005678", "15/06/2021", "Cục CSQLHC về TTXH",
      "hanh_chinh", "Kế toán", "Cơ sở 2 – An Lão", "Đang làm việc",
      "0912345678", "tranthib@gialai.edu.vn", "5214005678", "Kinh", "Xã An Lão, tỉnh Gia Lai",
      "Đại học", "Kế toán", "Chứng chỉ Kế toán trưởng", "Kế toán viên", "3", "3.00", "0%",
      "Hoàn thành tốt nhiệm vụ", "Kế toán cơ sở 2"
    ];
    const guideRows = [
      ["HƯỚNG DẪN NHẬP FILE MẪU HỒ SƠ VIÊN CHỨC – NHÂN SỰ (QL-GDNN HOÀI ÂN)"],
      ["1. Nhập danh sách cán bộ, Ban Giám đốc, Hành chính – Kế toán – Giáo vụ và Giáo viên vào sheet 'HoSo_VienChuc'."],
      ["2. Cột 'Bộ phận' nhận 3 giá trị: ban_giam_doc (Ban Giám đốc), hanh_chinh (Hành chính/VP/GVụ/Kế toán), giao_vien (Giáo viên). Có thể gõ tiếng Việt như 'Ban Giám đốc', 'Hành chính', 'Giáo viên'."],
      ["3. Khi Import lại vào phần mềm: hệ thống tự ghép cập nhật theo Tài khoản hoặc Số CCCD hoặc Họ tên (không làm mất ảnh thẻ và chữ ký số đã có)."]
    ];
    const wb = window.XLSX.utils.book_new();
    const ws = window.XLSX.utils.aoa_to_sheet([headers, sample1, sample2]);
    ws["!cols"] = headers.map((_, i) => ({ wch: i === 0 ? 5 : (i === 2 || i === 16 ? 24 : 16) }));
    window.XLSX.utils.book_append_sheet(wb, ws, "HoSo_VienChuc");
    window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(guideRows), "Huong_Dan");
    return window.XLSX.write(wb, { bookType: "xlsx", type: "array" });
  }

  function exportStaffDirectoryXlsx(staffList) {
    if (typeof window === "undefined" || !window.XLSX) {
      throw new Error("Cần kết nối Internet để tải thư viện Excel (SheetJS).");
    }
    const headers = EXCEL_COLS.map(c => c[0]);
    const rows = (staffList || []).map((st, idx) => EXCEL_COLS.map(([, field]) => {
      if (field === null) return idx + 1;
      if (field === "_xepLoaiGanNhat") {
        const last = (st.danhGiaList && st.danhGiaList[0]) || null;
        return last ? `${last.nam}: ${last.xepLoai}` : "";
      }
      return st[field] !== undefined ? st[field] : "";
    }));
    const wb = window.XLSX.utils.book_new();
    const ws = window.XLSX.utils.aoa_to_sheet([headers, ...rows]);
    ws["!cols"] = headers.map((_, i) => ({ wch: i === 0 ? 5 : (i === 2 || i === 16 ? 24 : 16) }));
    window.XLSX.utils.book_append_sheet(wb, ws, "DS_HoSo_VienChuc");
    return window.XLSX.write(wb, { bookType: "xlsx", type: "array" });
  }

  function normalizeDeptFromText(rawDept, rawChucVu) {
    const t = normText(rawDept + " " + rawChucVu);
    if (t.includes("ban_giam_doc") || t.includes("giám đốc") || t.includes("giam doc")) return "ban_giam_doc";
    if (t.includes("hanh_chinh") || t.includes("hành chính") || t.includes("kế toán") || t.includes("ke toan") || t.includes("giáo vụ") || t.includes("giao vu") || t.includes("văn phòng") || t.includes("thư viện")) return "hanh_chinh";
    return "giao_vien";
  }

  function importStaffFromMatrix(state, matrix) {
    const list = ensureStaffState(state);
    if (!Array.isArray(matrix) || matrix.length < 2) {
      return { ok: false, added: 0, updated: 0, message: "Tệp Excel không có dữ liệu nhân sự hợp lệ." };
    }
    // Tìm hàng tiêu đề (quét tới 15 dòng đầu để đọc chuẩn cả file mẫu chuẩn thể thức NĐ 30)
    let hdrIdx = 0;
    for (let r = 0; r < Math.min(15, matrix.length); r++) {
      const joined = (matrix[r] || []).map(c => normText(c)).join(" | ");
      if (joined.includes("họ và tên") || joined.includes("họ tên") || joined.includes("ho ten")) {
        hdrIdx = r; break;
      }
    }
    const headers = (matrix[hdrIdx] || []).map(c => normText(c));
    const findCol = (...kws) => headers.findIndex(h => kws.some(k => h.includes(k)));

    const cUser = findCol("tài khoản", "tai khoan", "username");
    const cName = findCol("họ và tên", "họ tên", "ho ten");
    const cSex = findCol("giới tính", "gioi tinh");
    const cDob = findCol("ngày sinh", "ngay sinh", "năm sinh");
    const cCccd = findCol("cccd", "định danh", "cmnd");
    const cNgayCap = findCol("ngày cấp", "ngay cap");
    const cNoiCap = findCol("nơi cấp", "noi cap");
    const cDept = findCol("bộ phận", "bo phan", "tổ bộ môn");
    const cChucVu = findCol("chức vụ", "chuc vu", "vị trí");
    const cCoSo = findCol("cơ sở", "co so");
    const cStatus = findCol("trạng thái", "trang thai");
    const cPhone = findCol("sđt", "điện thoại", "dien thoai", "zalo");
    const cEmail = findCol("email");
    const cBhxh = findCol("bhxh");
    const cDanToc = findCol("dân tộc", "dan toc");
    const cAddr = findCol("địa chỉ", "thuong tru", "thường trú");
    const cTrinhDo = findCol("trình độ", "trinh do");
    const cChuyenNganh = findCol("chuyên ngành", "chuyen nganh");
    const cNvsp = findCol("nghiệp vụ", "chứng chỉ", "su pham");
    const cNgach = findCol("ngạch", "hạng", "chức danh");
    const cBac = findCol("bậc lương", "bac luong");
    const cHeSo = findCol("hệ số", "he so");
    const cPc = findCol("phụ cấp", "ưu đãi");
    const cXepLoai = findCol("xếp loại", "xep loai");
    const cNote = findCol("kiêm nhiệm", "ghi chú", "ghi chu");

    if (cName < 0) return { ok: false, added: 0, updated: 0, message: "Không tìm thấy cột 'Họ và tên' trong file Excel!" };

    const cellStr = (row, ci) => {
      if (ci < 0 || !row || row[ci] === undefined || row[ci] === null) return "";
      const v = row[ci];
      if (typeof v === "number" && ci === cDob && window.GDNN_CERT && window.GDNN_CERT.formatDateVN) {
        return window.GDNN_CERT.formatDateVN(v);
      }
      return String(v).trim();
    };

    let added = 0, updated = 0;
    for (let r = hdrIdx + 1; r < matrix.length; r++) {
      const row = matrix[r];
      if (!row) continue;
      const hoTen = cellStr(row, cName);
      const firstCell = normText(row[0]);
      const hNorm = normText(hoTen);
      if (!hoTen || hNorm.startsWith("tổng") || hNorm.startsWith("danh sách") || firstCell.startsWith("tổng") || firstCell.startsWith("* ghi chú") || firstCell.startsWith("người lập") || hNorm === "giám đốc" || hNorm === "người lập biểu") continue;
      const username = cellStr(row, cUser);
      const cccd = cellStr(row, cCccd);
      const chucVu = cellStr(row, cChucVu) || "Giáo viên giảng dạy";
      const boPhan = normalizeDeptFromText(cellStr(row, cDept), chucVu);

      // Tìm nhân sự trùng để cập nhật (không làm mất ảnh thẻ và chữ ký số hiện có!)
      let target = list.find(x =>
        (username && normText(x.username) === normText(username)) ||
        (cccd && x.cccd && normText(x.cccd) === normText(cccd)) ||
        normText(x.hoTen) === normText(hoTen)
      );
      const isNew = !target;
      if (isNew) {
        target = makeEmptyStaff({ hoTen, username, boPhan, chucVu });
        list.push(target);
        added++;
      } else {
        updated++;
      }

      target.hoTen = hoTen;
      if (username) target.username = username;
      if (cellStr(row, cSex)) target.gioiTinh = cellStr(row, cSex);
      if (cellStr(row, cDob)) target.ngaySinh = cellStr(row, cDob);
      if (cccd) target.cccd = cccd;
      if (cellStr(row, cNgayCap)) target.ngayCapCCCD = cellStr(row, cNgayCap);
      if (cellStr(row, cNoiCap)) target.noiCapCCCD = cellStr(row, cNoiCap);
      target.boPhan = boPhan;
      target.chucVu = chucVu;
      if (cellStr(row, cCoSo)) target.coSoCongTac = cellStr(row, cCoSo);
      if (cellStr(row, cStatus)) target.trangThai = cellStr(row, cStatus);
      if (cellStr(row, cPhone)) target.dienThoai = cellStr(row, cPhone);
      if (cellStr(row, cEmail)) target.email = cellStr(row, cEmail);
      if (cellStr(row, cBhxh)) target.soBHXH = cellStr(row, cBhxh);
      if (cellStr(row, cDanToc)) target.danToc = cellStr(row, cDanToc);
      if (cellStr(row, cAddr)) target.diaChiThuongTru = cellStr(row, cAddr);
      if (cellStr(row, cTrinhDo)) target.trinhDoChuyenMon = cellStr(row, cTrinhDo);
      if (cellStr(row, cChuyenNganh)) target.chuyenNganh = cellStr(row, cChuyenNganh);
      if (cellStr(row, cNvsp)) target.nghiepVuSuPham = cellStr(row, cNvsp);
      if (cellStr(row, cNgach)) target.ngachHang = cellStr(row, cNgach);
      if (cellStr(row, cBac)) target.bacLuong = cellStr(row, cBac);
      if (cellStr(row, cHeSo)) target.heSoLuong = cellStr(row, cHeSo);
      if (cellStr(row, cPc)) target.phuCapUuDai = cellStr(row, cPc);
      if (cellStr(row, cNote)) target.nhiemVuKiemNhiem = cellStr(row, cNote);

      const xlStr = cellStr(row, cXepLoai);
      if (xlStr && (!target.danhGiaList || target.danhGiaList.length === 0)) {
        target.danhGiaList = [{ nam: "2026", xepLoai: xlStr, danhHieu: "", khenThuong: "", ghiChu: "Nhập từ Excel" }];
      }
    }

    return { ok: true, added, updated, message: `✅ Đã Import thành công: thêm mới ${added} nhân sự, cập nhật ${updated} nhân sự (giữ nguyên ảnh thẻ & chữ ký số)!` };
  }

  function renderStaffProfileA4Html(settings, st) {
    const esc = (x) => (window.GDNN_CERT && window.GDNN_CERT.escapeHtml) ? window.GDNN_CERT.escapeHtml(x) : String(x || "");
    const hdr = (window.GDNN_DOCS && window.GDNN_DOCS.headerND30) ? window.GDNN_DOCS.headerND30(settings) : "";
    const workRows = (st.quaTrinhCongTac || []).length
      ? st.quaTrinhCongTac.map((w, i) => `<tr><td style="text-align:center;">${i + 1}</td><td style="text-align:center;">${esc(w.tu)} – ${esc(w.den)}</td><td>${esc(w.donVi)}</td><td>${esc(w.nhiemVu)}</td></tr>`).join("")
      : `<tr><td colspan="4" style="text-align:center;font-style:italic;">(Chưa cập nhật quá trình công tác)</td></tr>`;
    const rateRows = (st.danhGiaList || []).length
      ? st.danhGiaList.map((d, i) => `<tr><td style="text-align:center;">${esc(d.nam)}</td><td>${esc(d.xepLoai)}</td><td>${esc(d.danhHieu)}</td><td>${esc(d.khenThuong)}</td></tr>`).join("")
      : `<tr><td colspan="4" style="text-align:center;font-style:italic;">(Chưa cập nhật đánh giá xếp loại)</td></tr>`;

    return `${hdr}
      <h2 style="font-size:14pt;font-weight:bold;margin:8pt 0 10pt 0;">PHIẾU HỒ SƠ VIÊN CHỨC – NHÂN SỰ</h2>
      <table class="no-border" style="width:100%;margin-bottom:8pt;">
        <tr>
          <td style="width:24%;text-align:center;vertical-align:top;">
            ${st.avatarData
              ? `<img src="${st.avatarData}" style="width:3cm;height:4cm;object-fit:cover;border:1pt solid #000;"/>`
              : `<div style="width:3cm;height:4cm;border:1pt solid #000;display:flex;align-items:center;justify-content:center;margin:0 auto;font-size:10pt;">Ảnh 3×4</div>`}
          </td>
          <td style="width:76%;vertical-align:top;line-height:1.5;">
            <div><b>Họ và tên:</b> ${esc(st.hoTen).toUpperCase()} &nbsp;&nbsp;|&nbsp;&nbsp; <b>Giới tính:</b> ${esc(st.gioiTinh)}</div>
            <div><b>Ngày sinh:</b> ${esc(st.ngaySinh)} &nbsp;&nbsp;|&nbsp;&nbsp; <b>Dân tộc:</b> ${esc(st.danToc)} &nbsp;&nbsp;|&nbsp;&nbsp; <b>Số CCCD:</b> ${esc(st.cccd)}</div>
            <div><b>Bộ phận:</b> ${esc(getDeptLabel(st.boPhan))} &nbsp;&nbsp;|&nbsp;&nbsp; <b>Chức vụ:</b> ${esc(st.chucVu)}</div>
            <div><b>Cơ sở công tác:</b> ${esc(st.coSoCongTac)} &nbsp;&nbsp;|&nbsp;&nbsp; <b>SĐT:</b> ${esc(st.dienThoai)} &nbsp;&nbsp;|&nbsp;&nbsp; <b>Email:</b> ${esc(st.email)}</div>
            <div><b>Địa chỉ thường trú:</b> ${esc(st.diaChiThuongTru)}</div>
            <div><b>Số sổ BHXH:</b> ${esc(st.soBHXH)} &nbsp;&nbsp;|&nbsp;&nbsp; <b>Trạng thái:</b> ${esc(st.trangThai)}</div>
          </td>
        </tr>
      </table>

      <p style="font-weight:bold;margin:6pt 0 3pt 0;">I. TRÌNH ĐỘ CHUYÊN MÔN, NGHIỆP VỤ &amp; LƯƠNG – PHỤ CẤP</p>
      <table style="font-size:10.5pt;margin-bottom:8pt;">
        <tr>
          <td style="width:50%;"><b>Trình độ chuyên môn:</b> ${esc(st.trinhDoChuyenMon)} (${esc(st.chuyenNganh)})</td>
          <td style="width:50%;"><b>Nghiệp vụ sư phạm / Chứng chỉ:</b> ${esc(st.nghiepVuSuPham)}</td>
        </tr>
        <tr>
          <td><b>Ngạch / Hạng:</b> ${esc(st.ngachHang)} (${esc(st.maNgach)})</td>
          <td><b>Bậc lương / Hệ số:</b> Bậc ${esc(st.bacLuong)} — Hệ số <b>${esc(st.heSoLuong)}</b> (ƯĐ: ${esc(st.phuCapUuDai)})</td>
        </tr>
        <tr>
          <td><b>Ngoại ngữ / Tin học:</b> ${esc(st.ngoaiNgu)} • ${esc(st.tinHoc)}</td>
          <td><b>Nhiệm vụ kiêm nhiệm:</b> ${esc(st.nhiemVuKiemNhiem)}</td>
        </tr>
      </table>

      <p style="font-weight:bold;margin:6pt 0 3pt 0;">II. QUÁ TRÌNH CÔNG TÁC</p>
      <table style="font-size:10.5pt;margin-bottom:8pt;">
        <thead><tr><th style="width:7%;">TT</th><th style="width:20%;">Thời gian</th><th style="width:33%;">Đơn vị công tác</th><th>Chức vụ / Nhiệm vụ</th></tr></thead>
        <tbody>${workRows}</tbody>
      </table>

      <p style="font-weight:bold;margin:6pt 0 3pt 0;">III. ĐÁNH GIÁ, XẾP LOẠI &amp; THI ĐUA KHEN THƯỞNG</p>
      <table style="font-size:10.5pt;margin-bottom:10pt;">
        <thead><tr><th style="width:12%;">Năm</th><th style="width:28%;">Xếp loại viên chức</th><th style="width:25%;">Danh hiệu thi đua</th><th>Khen thưởng / Ghi chú</th></tr></thead>
        <tbody>${rateRows}</tbody>
      </table>

      <table class="no-border" style="width:100%;margin-top:12pt;text-align:center;">
        <tr>
          <td style="width:50%;"><b>XÁC NHẬN CỦA BAN GIÁM ĐỐC</b><br/><p style="margin:0;">&nbsp;</p><p style="margin:0;">&nbsp;</p><p style="margin:0;">&nbsp;</p><p style="margin:0;">&nbsp;</p><b>${esc(settings.giamDoc)}</b></td>
          <td style="width:50%;"><b>NGƯỜI KHAI HỒ SƠ</b><br/>${st.signatureData ? `<img src="${st.signatureData}" width="130" height="48" style="display:block;margin:6pt auto;height:48px;width:auto;"/>` : `<p style="margin:0;">&nbsp;</p><p style="margin:0;">&nbsp;</p><p style="margin:0;">&nbsp;</p><p style="margin:0;">&nbsp;</p>`}<b>${esc(st.hoTen)}</b></td>
        </tr>
      </table>`;
  }

  return {
    DEPT_GROUPS,
    POSITION_PRESETS,
    STATUS_LIST,
    getDeptLabel,
    makeEmptyStaff,
    ensureUnitPositions,
    ensureStaffState,
    findStaffForUser,
    findOrCreateStaffForUser,
    getStaffSignatureForUser,
    buildStaffTemplateXlsx,
    exportStaffDirectoryXlsx,
    importStaffFromMatrix,
    renderStaffProfileA4Html
  };
})();
