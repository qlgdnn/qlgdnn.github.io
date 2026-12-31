// Bộ Tra cứu Toàn hệ thống đa năm học (Học viên, Viên chức/GV, Văn bản/QĐ, Giáo án & Tất cả File) — v3.6.0
window.GDNN_SEARCH = (function () {
  function normVN(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, "d")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  // Khớp linh hoạt: chỉ cần từ khóa (độ dài <= tên/trường) xuất hiện liên tiếp hoặc mọi từ đơn trong từ khóa đều có mặt
  function matchQuery(queryRaw, ...fields) {
    const q = normVN(queryRaw);
    if (!q) return true;
    const hay = normVN(fields.filter(Boolean).join(" | "));
    if (!hay) return false;
    if (hay.includes(q)) return true;
    const tokens = q.split(" ").filter(Boolean);
    return tokens.length > 1 && tokens.every(t => hay.includes(t));
  }

  function fmtDateVN(s) {
    if (!s) return "";
    if (window.GDNN_CERT && window.GDNN_CERT.formatDateVN) {
      const f = window.GDNN_CERT.formatDateVN(s);
      if (f) return f;
    }
    return String(s);
  }

  function searchStudents(state, query, yearFilter = "all") {
    const out = [];
    const years = (state && state.years) || [];
    years.forEach(y => {
      if (yearFilter !== "all" && y.id !== yearFilter) return;
      const lopMap = new Map((y.lopList || []).map(l => [l.id, l]));
      (y.hocVienList || []).forEach(hv => {
        const lop = lopMap.get(hv.lopId) || {};
        if (!matchQuery(query, hv.hoTen, hv.cccd, hv.sbd, hv.dienThoai, hv.diaChi, hv.doiTuong, hv.soHieuCC, hv.soVaoSo, lop.maLop, lop.tenNgheVN, lop.diaDiem, lop.trinhDo, y.label)) {
          return;
        }
        const res = window.GDNN_WORKFLOW ? window.GDNN_WORKFLOW.calcStudentCourseResult(hv) : { dtbDisplay: "", xepLoai: "", dat: false };
        out.push({
          id: hv.id,
          hoTen: hv.hoTen || "",
          gioiTinh: hv.gioiTinh || "",
          ngaySinh: hv.ngaySinh || "",
          cccd: hv.cccd || "",
          sbd: hv.sbd || "",
          dienThoai: hv.dienThoai || "",
          diaChiHV: hv.diaChi || "",
          doiTuong: hv.doiTuong || "",
          soNgayThucHoc: hv.soNgayThucHoc || 0,
          dtb: res.dtbDisplay || "",
          xepLoai: res.xepLoai || "",
          dat: !!res.dat,
          soHieuCC: hv.soHieuCC || "",
          soVaoSo: hv.soVaoSo || "",
          yearId: y.id,
          yearLabel: y.label || y.id,
          lopId: lop.id || "",
          maLop: lop.maLop || "",
          tenNgheVN: lop.tenNgheVN || "",
          trinhDo: lop.trinhDo || "",
          diaDiemLop: lop.diaDiem || "",
          ngayKhaiGiang: fmtDateVN(lop.ngayKhaiGiang),
          ngayBeGiang: fmtDateVN(lop.ngayBeGiang),
          giaoVienCN: lop.giaoVienCN || ""
        });
      });
    });
    return out;
  }

  function searchStaff(state, query, yearFilter = "all") {
    const staffList = window.GDNN_STAFF ? window.GDNN_STAFF.ensureStaffState(state) : (state.staffList || []);
    const years = (state && state.years) || [];
    const out = [];

    staffList.forEach(st => {
      // Tìm tất cả các lớp mà nhân sự này phụ trách theo từng năm học
      const taughtClasses = [];
      years.forEach(y => {
        if (yearFilter !== "all" && y.id !== yearFilter) return;
        (y.lopList || []).forEach(l => {
          if (normVN(l.giaoVienCN) && normVN(l.giaoVienCN) === normVN(st.hoTen)) {
            taughtClasses.push({ yearId: y.id, yearLabel: y.label, lopId: l.id, maLop: l.maLop, tenNgheVN: l.tenNgheVN, diaDiem: l.diaDiem });
          }
        });
      });
      const ratings = (st.danhGiaList || []).filter(r => yearFilter === "all" || String(yearFilter).includes(String(r.nam || "")));
      const ratingText = (st.danhGiaList || []).map(r => `${r.nam} ${r.xepLoai} ${r.danhHieu} ${r.khenThuong}`).join(" ");
      const workText = (st.quaTrinhCongTac || []).map(w => `${w.tu} ${w.den} ${w.donVi} ${w.nhiemVu}`).join(" ");
      const clsText = taughtClasses.map(c => `${c.yearLabel} ${c.maLop} ${c.tenNgheVN}`).join(" ");

      if (!matchQuery(query, st.hoTen, st.cccd, st.username, st.dienThoai, st.email, st.chucVu, st.boPhan, st.coSoCongTac, st.trinhDoChuyenMon, st.chuyenNganh, st.diaChiThuongTru, st.nhiemVuKiemNhiem, ratingText, workText, clsText)) {
        return;
      }

      // Lọc theo năm nếu người dùng chọn năm cụ thể: ưu tiên hiển thị người có công tác/đánh giá/lớp trong năm đó hoặc đang làm việc
      if (yearFilter !== "all") {
        const y4 = String(yearFilter).slice(0, 4);
        const activeInYear = taughtClasses.length > 0 || ratings.length > 0 || st.trangThai === "Đang làm việc" || workText.includes(y4) || workText.includes("nay");
        if (!activeInYear) return;
      }

      out.push({
        staff: st,
        deptLabel: window.GDNN_STAFF ? window.GDNN_STAFF.getDeptLabel(st.boPhan) : st.boPhan,
        taughtClasses,
        ratings: st.danhGiaList || []
      });
    });
    return out;
  }

  function searchDocuments(state, query, yearFilter = "all") {
    const out = [];
    const years = (state && state.years) || [];

    years.forEach(y => {
      if (yearFilter !== "all" && y.id !== yearFilter) return;
      (y.lopList || []).forEach(lop => {
        const kg = fmtDateVN(lop.ngayKhaiGiang);
        const bg = fmtDateVN(lop.ngayBeGiang);
        const qdTnDate = fmtDateVN(lop.ngayQDCongNhanTN || lop.ngayBeGiang);
        const stdDocs = [
          { type: "opening", key: "pl17_ctdt",     soVB: "Phụ lục 17",                       ngayBH: kg,       ten: `Chương trình đào tạo nghề ${lop.tenNgheVN} (Phụ lục 17)` },
          { type: "opening", key: "qd_hdts",       soVB: lop.soQDHoiDongTS || "QĐ-HĐTS",     ngayBH: kg,       ten: `Quyết định thành lập Hội đồng tuyển sinh lớp ${lop.maLop}` },
          { type: "opening", key: "bb_xettuyen",   soVB: "BB-XT",                            ngayBH: kg,       ten: `Biên bản xét tuyển học viên lớp ${lop.maLop}` },
          { type: "opening", key: "qd_molop",      soVB: lop.soQDMoLop || "QĐ Mở lớp",       ngayBH: kg,       ten: `Quyết định Mở lớp, BQL & Phân công GV lớp ${lop.maLop}` },
          { type: "opening", key: "kh_daotao",     soVB: "KHĐT",                             ngayBH: kg,       ten: `Kế hoạch đào tạo nghề ${lop.tenNgheVN} lớp ${lop.maLop}` },
          { type: "opening", key: "tkb_lop",       soVB: "TKB",                              ngayBH: kg,       ten: `Thời khóa biểu lớp ${lop.maLop}` },
          { type: "opening", key: "ds_trungtuyen", soVB: "DS-TT",                            ngayBH: kg,       ten: `Danh sách trúng tuyển lớp ${lop.maLop}` },
          { type: "closing", key: "qd_hdtn",       soVB: lop.soQDHoiDongTN || "171/QĐ",      ngayBH: qdTnDate, ten: `Quyết định thành lập Hội đồng xét công nhận TN lớp ${lop.maLop}` },
          { type: "closing", key: "bb_xettn",      soVB: "BB-XTN",                           ngayBH: qdTnDate, ten: `Biên bản xét công nhận tốt nghiệp lớp ${lop.maLop}` },
          { type: "closing", key: "qd_cntn",       soVB: lop.soQDCongNhanTN || "172/QĐ",     ngayBH: qdTnDate, ten: `Quyết định công nhận tốt nghiệp & cấp chứng chỉ lớp ${lop.maLop}` },
          { type: "closing", key: "bc_ketthuc",    soVB: lop.soBaoCaoKetThuc || "239/BC",    ngayBH: bg,       ten: `Báo cáo kết thúc khóa học & DS Việc làm lớp ${lop.maLop}` },
          { type: "closing", key: "tien_an",       soVB: "NQ 39/2025",                       ngayBH: bg,       ten: `Danh sách ký nhận hỗ trợ tiền ăn lớp ${lop.maLop}` },
          { type: "budget",  key: "dutoan",        soVB: "QĐ 3966 / NQ 39",                  ngayBH: kg,       ten: `Dự toán kinh phí đào tạo 3 phần lớp ${lop.maLop}` }
        ];
        stdDocs.forEach(d => {
          if (matchQuery(query, d.ten, d.soVB, d.ngayBH, lop.maLop, lop.tenNgheVN, lop.diaDiem, y.label)) {
            out.push({
              source: d.type, key: d.key, yearId: y.id, yearLabel: y.label, lopId: lop.id, maLop: lop.maLop,
              soVanBan: d.soVB, ngayBanHanh: d.ngayBH, tenVanBan: d.ten, ngheVN: lop.tenNgheVN
            });
          }
        });
      });
    });

    // Tìm thêm trong Thư viện Quản lý Sổ sách (vnEdu)
    (state.bookLibrary || []).forEach(doc => {
      if (yearFilter !== "all" && doc.yearId && doc.yearId !== yearFilter) return;
      if (matchQuery(query, doc.title, doc.code, doc.maLop, doc.ngheVN, doc.senderName, doc.submittedAt, doc.docCategory, doc.uploadedFileName)) {
        out.push({
          source: "library", key: doc.id, yearId: doc.yearId || "", yearLabel: doc.yearId || "",
          lopId: doc.lopId || "", maLop: doc.maLop || "",
          soVanBan: `${doc.code} (v${doc.version || 1})`, ngayBanHanh: doc.submittedAt || "",
          tenVanBan: `[Thư viện vnEdu] ${doc.title}`, ngheVN: doc.ngheVN || ""
        });
      }
    });
    return out;
  }

  function searchLessonPlans(state, query, yearFilter = "all") {
    const out = [];
    ((state && state.years) || []).forEach(y => {
      if (yearFilter !== "all" && y.id !== yearFilter) return;
      const lopMap = new Map((y.lopList || []).map(l => [l.id, l]));
      (y.giaoAnList || []).forEach(ga => {
        const lop = lopMap.get(ga.lopId) || (y.lopList || [])[0] || {};
        if (!matchQuery(query, ga.tenBai, `GA ${ga.soGiaoAn}`, `Giáo án số ${ga.soGiaoAn}`, ga.moDun, ga.tenMoDun, ga.ngayThucHien, ga.mucTieuKienThuc, ga.mucTieuKyNang, lop.maLop, y.label)) {
          return;
        }
        out.push({
          id: ga.id, soGiaoAn: ga.soGiaoAn, tenBai: ga.tenBai, moDun: ga.moDun,
          loai: ga.loai === "kiem_tra" ? "Giáo án Kiểm tra" : "Giáo án Tích hợp",
          thoiLuongGio: ga.thoiLuongGio || 0, ngayThucHien: ga.ngayThucHien || "",
          yearId: y.id, yearLabel: y.label, lopId: lop.id || "", maLop: lop.maLop || "",
          signed: !!(ga.signedByTeacher || ga.signedByDeptHead)
        });
      });
    });
    return out;
  }

  // Tìm TẤT CẢ CÁC FILE trong toàn hệ thống (chỉ cần từ khóa đúng độ dài tên hoặc ngắn hơn độ dài tên file)
  function searchAllFiles(state, query, yearFilter = "all") {
    const out = [];
    const pushIfMatch = (item) => {
      if (matchQuery(query, item.fileName, item.title, item.category, item.maLop, item.extra)) {
        out.push(item);
      }
    };

    // 1. Kho Giáo trình gốc PDF/DOCX theo các năm
    ((state && state.years) || []).forEach(y => {
      if (yearFilter !== "all" && y.id !== yearFilter) return;
      (y.giaoTrinhKho || []).forEach(g => {
        pushIfMatch({
          kind: "textbook", id: g.id, yearId: y.id,
          fileName: g.originalFileName || g.tenFile,
          title: `${g.moDun} — ${g.tenFile}`,
          category: "Kho Giáo trình",
          ext: (g.pdfPath || g.tenFile.toLowerCase().endsWith(".pdf")) ? "PDF" : "DOCX",
          maLop: y.label, extra: `${g.ngheId} ${g.ghiChu || ""} ${g.pdfPath || ""}`
        });
      });

      // 2. Bộ 09 Sổ sách GV & 07 Hồ sơ Mở lớp & 05 Hồ sơ Kết thúc & File Dự toán nhập ngoài cho từng lớp
      (y.lopList || []).forEach(lop => {
        const code = lop.maLop || "Lop";
        const bookFiles = [
          ["f1_giangday", `1_Bang_theo_doi_thoi_gian_giang_day_${code}.xlsx`, "XLSX", "1. Bảng theo dõi thời gian giảng dạy"],
          ["f2_hoctap",   `2_Bang_theo_doi_thoi_gian_hoc_tap_${code}.xlsx`,   "XLSX", "2. Bảng theo dõi thời gian học tập"],
          ["f3_khgd",     `3_Ke_hoach_giang_day_${code}.xlsx`,                "XLSX", "3. Kế hoạch giảng dạy 60 ngày"],
          ["f4_diem",     `4_Tong_hop_diem_lop_${code}.xlsx`,                 "XLSX", "4. Tổng hợp điểm lớp (11 sheet)"],
          ["f5_khdt",     `5_KeHoach_DaoTao_${code}.doc`,                     "DOC",  "5. Kế hoạch đào tạo (Word)"],
          ["f6_tkb",      `6_Thoi_khoa_bieu_${code}.doc`,                     "DOC",  "6. Thời khóa biểu lớp (Word)"],
          ["b7_solenlop", `7_So_Len_Lop_TT42_${code}.doc`,                    "DOC",  "7. Sổ Lên Lớp (Mẫu số 5 TT 42)"],
          ["b8_sotaygv",  `8_So_Tay_Giao_Vien_TT42_${code}.doc`,              "DOC",  "8. Sổ Tay Giáo Viên (Mẫu số 6 TT 42)"],
          ["b9_soqlhv",   `9_So_Quan_Ly_Hoc_Vien_${code}.xlsx`,               "XLSX", "9. Sổ Quản lý Học viên (Mẫu số 10 TT 42)"]
        ];
        bookFiles.forEach(([bk, fn, ext, ttl]) => {
          pushIfMatch({ kind: "book", id: bk, yearId: y.id, lopId: lop.id, fileName: fn, title: `${ttl} — Lớp ${code}`, category: "Sổ sách GV", ext, maLop: code, extra: lop.tenNgheVN });
        });

        const otherClassFiles = [
          ["opening", "pl17_ctdt",     `0_PhuLuc17_ChuongTrinhNghe_${code}.doc`,   "DOC",  "0. Chương trình nghề (Phụ lục 17)"],
          ["opening", "qd_hdts",       `1_QD_HoiDong_TuyenSinh_${code}.doc`,       "DOC",  "1. QĐ Hội đồng tuyển sinh"],
          ["opening", "bb_xettuyen",   `1b_BienBan_XetTuyen_${code}.doc`,          "DOC",  "1b. Biên bản xét tuyển"],
          ["opening", "qd_molop",      `2_QD_MoLop_BQL_GV_${code}.doc`,            "DOC",  "2. QĐ Mở lớp (3 trang)"],
          ["opening", "ds_trungtuyen", `Danh_sach_Trung_tuyen_${code}.xlsx`,       "XLSX", "5. Danh sách trúng tuyển lớp"],
          ["closing", "qd_hdtn",       `171_QD_HoiDong_XetTN_${code}.doc`,         "DOC",  "QĐ 171 — Hội đồng xét TN"],
          ["closing", "bb_xettn",      `171_BienBan_XetTN_${code}.doc`,            "DOC",  "Biên bản xét công nhận TN"],
          ["closing", "qd_cntn",       `172_QD_CongNhan_TN_${code}.doc`,           "DOC",  "QĐ 172 & DS công nhận TN"],
          ["closing", "bc_ketthuc",    `239_BaoCao_KetThuc_${code}.doc`,           "DOC",  "Báo cáo 239 & DS Việc làm"],
          ["closing", "tien_an",       `Danh_sach_Ky_nhan_Tien_an_${code}.xlsx`,   "XLSX", "DS Ký nhận Tiền ăn (Excel)"],
          ["vpp",     "vpp",           `DS_nhan_VPP_${code}.xlsx`,                 "XLSX", "Danh sách Ký nhận VPP"],
          ["budget",  "dutoan_xlsx",   `DuToan_2026_${code}_Chinh_thuc.xlsx`,      "XLSX", "Bảng Dự toán 3 phần 2026"]
        ];
        otherClassFiles.forEach(([knd, key, fn, ext, ttl]) => {
          pushIfMatch({ kind: knd, id: key, yearId: y.id, lopId: lop.id, fileName: fn, title: `${ttl} — Lớp ${code}`, category: knd === "opening" ? "Hồ sơ Mở lớp" : (knd === "closing" ? "Hồ sơ Kết thúc" : "Nghiệp vụ lớp"), ext, maLop: code, extra: lop.tenNgheVN });
        });

        if (lop.uploadedBudget && lop.uploadedBudget.fileName) {
          pushIfMatch({ kind: "uploaded_budget", id: lop.id, yearId: y.id, lopId: lop.id, fileName: lop.uploadedBudget.fileName, title: `File dự toán đã nhập — Lớp ${code}`, category: "Dự toán nhập ngoài", ext: (lop.uploadedBudget.ext || "FILE").toUpperCase(), maLop: code, extra: lop.tenNgheVN });
        }
      });
    });

    // 3. Toàn bộ 16 tệp PDF Định mức KT-KT QĐ 3966
    const cat = window.GDNN_CATALOG || {};
    if (cat.dinhMucMasterPdfs) {
      Object.values(cat.dinhMucMasterPdfs).forEach(mp => {
        pushIfMatch({ kind: "dm_pdf", id: mp.path, fileName: mp.fileName, title: mp.title, category: "Định mức KT-KT (QĐ 3966)", ext: "PDF", maLop: "QĐ 3966", extra: mp.path });
      });
    }
    (cat.dinhMuc21Nghe || []).forEach(d => {
      if (d.pdfPath) {
        pushIfMatch({ kind: "dm_pdf", id: d.pdfPath, fileName: d.pdfFileName, title: `Phụ lục ${d.phuLuc} — ${d.tenNghe}`, category: "Định mức KT-KT (QĐ 3966)", ext: "PDF", maLop: `PL ${d.phuLuc}`, extra: d.tenNghe });
      }
    });

    // 4. Hồ sơ trong Thư viện Quản lý Sổ sách (vnEdu)
    (state.bookLibrary || []).forEach(doc => {
      pushIfMatch({ kind: "library", id: doc.id, fileName: doc.uploadedFileName || `${doc.code}_${doc.maLop}.doc`, title: `[Thư viện] ${doc.title}`, category: "Thư viện Sổ sách", ext: doc.uploadedFileName ? doc.uploadedFileName.split(".").pop().toUpperCase() : "DOC", maLop: doc.maLop, extra: `${doc.ngheVN} ${doc.senderName}` });
    });

    // 5. Tệp mới tải về trong phiên hiện tại (GDNN_SAVER)
    if (window.GDNN_SAVER && window.GDNN_SAVER.getStatus) {
      (window.GDNN_SAVER.getStatus().sessionFiles || []).forEach(sf => {
        pushIfMatch({ kind: "recent", id: sf.relPath, fileName: sf.fileName, title: `[Mới tải] ${sf.fileName}`, category: sf.folderLabel, ext: (sf.fileName.split(".").pop() || "FILE").toUpperCase(), maLop: sf.savedAt, extra: sf.relPath });
      });
    }

    return out;
  }

  function runGlobalSearch(state, query, yearFilter = "all") {
    const students = searchStudents(state, query, yearFilter);
    const staff = searchStaff(state, query, yearFilter);
    const documents = searchDocuments(state, query, yearFilter);
    const lessons = searchLessonPlans(state, query, yearFilter);
    const files = searchAllFiles(state, query, yearFilter);
    return {
      query: String(query || "").trim(),
      yearFilter,
      students, staff, documents, lessons, files,
      total: students.length + staff.length + documents.length + lessons.length + files.length
    };
  }

  return {
    normVN,
    matchQuery,
    searchStudents,
    searchStaff,
    searchDocuments,
    searchLessonPlans,
    searchAllFiles,
    runGlobalSearch
  };
})();
