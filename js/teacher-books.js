// Mô-đun Sổ sách Giáo viên GDNN chuẩn 100% nguyên bản (KHÔNG cắt xén nội dung & đủ trang chuẩn Word Print Layout) — v2.3.0
window.GDNN_BOOKS = (function () {
  const esc = (s) => window.GDNN_CERT.escapeHtml(s);
  const fmtVN = (v) => (window.GDNN_DOCS && window.GDNN_DOCS.fmtDateVN) ? window.GDNN_DOCS.fmtDateVN(v) : (window.GDNN_CERT && window.GDNN_CERT.formatDateVN ? window.GDNN_CERT.formatDateVN(v) : String(v || ""));
  const mkDateLine = (settings, lop, key, fallbackVal = "") => {
    const dm = (lop && lop.docMeta && lop.docMeta[key]) || {};
    const v = dm.ngayKy || fallbackVal || "";
    const yr = ((lop && lop.ngayKhaiGiang) || "2026").slice(0, 4) || "2026";
    if (window.GDNN_DOCS && window.GDNN_DOCS.buildDateLine) return window.GDNN_DOCS.buildDateLine(settings, v, "......", yr);
    return `${esc((settings && settings.diaDanhKy) || "Hoài Ân")}, ngày ...... tháng ...... năm ${yr}`;
  };
  const PB = `<div class="page-break"></div>`;
  const SIG_GAP_4 = `<p style="margin:0;line-height:1.15;">&nbsp;</p><p style="margin:0;line-height:1.15;">&nbsp;</p><p style="margin:0;line-height:1.15;">&nbsp;</p><p style="margin:0;line-height:1.15;">&nbsp;</p>`;

  const MODULES_META = [
    { num: 1, roman: "I", ma: "MĐ01", ten: "AN TOÀN LAO ĐỘNG, AN NINH MẠNG", tenThuong: "An toàn lao động và an ninh mạng", tc: 2, lt: 15, th1: 30, th2: 30, kt: 2, tong: 77, lichKT: "11/8/2026" },
    { num: 2, roman: "II", ma: "MĐ02", ten: "TÌM HIỂU CÔNG NGHỆ THÔNG TIN, SỬ DỤNG MÁY TÍNH CƠ BẢN", tenThuong: "Tìm hiểu công nghệ thông tin, sử dụng máy tính cơ bản", tc: 2, lt: 15, th1: 30, th2: 30, kt: 2, tong: 77, lichKT: "23/8/2026" },
    { num: 3, roman: "III", ma: "MĐ03", ten: "XỬ LÝ VĂN BẢN CƠ BẢN VÀ BẢNG TÍNH CƠ BẢN", tenThuong: "Xử lý văn bản và bảng tính cơ bản", tc: 4, lt: 15, th1: 90, th2: 90, kt: 2, tong: 197, lichKT: "24/9/2026" },
    { num: 4, roman: "IV", ma: "MĐ04", ten: "SỬ DỤNG TRÌNH CHIẾU CƠ BẢN", tenThuong: "Sử dụng trình chiếu cơ bản", tc: 2, lt: 15, th1: 30, th2: 30, kt: 2, tong: 77, lichKT: "08/10/2026" },
    { num: 5, roman: "V", ma: "MĐ05", ten: "SỬ DỤNG INTERNET VÀ LẬP TRANG ĐIỆN TỬ ĐƠN GIẢN", tenThuong: "Sử dụng Internet và lập trang điện tử đơn giản", tc: 3, lt: 15, th1: 60, th2: 60, kt: 2, tong: 137, lichKT: "01/11/2026" }
  ];

  function getSchedule60() {
    return Array.isArray(window.GDNN_SCHEDULE_60) ? window.GDNN_SCHEDULE_60 : [];
  }

  function getStudyMonths(lop) {
    const start = window.GDNN_CERT.parseDateFlexible(lop.ngayKhaiGiang) || { d: 1, m: 8, y: 2026 };
    const end = window.GDNN_CERT.parseDateFlexible(lop.ngayBeGiang) || { d: 1, m: 11, y: 2026 };
    const months = [];
    let y = start.y, m = start.m;
    while (y < end.y || (y === end.y && m <= end.m)) {
      const lastDay = new Date(y, m, 0).getDate();
      months.push({ m, y, lastDay });
      m++; if (m > 12) { m = 1; y++; }
      if (months.length >= 6) break;
    }
    return months.length ? months : [{ m: 8, y: 2026, lastDay: 31 }, { m: 9, y: 2026, lastDay: 30 }, { m: 10, y: 2026, lastDay: 31 }, { m: 11, y: 2026, lastDay: 30 }];
  }

  function getDaySetByMonth() {
    const map = {};
    getSchedule60().filter(r => !r.isMod && r.curDate).forEach(r => {
      const p = window.GDNN_CERT.parseDateFlexible(r.curDate);
      if (!p) return;
      const key = `${p.m}-${p.y}`;
      if (!map[key]) map[key] = new Set();
      map[key].add(p.d);
    });
    return map;
  }

  function renderBookCoverFrame(settings, titleBig, infoLinesHtml, footerLine) {
    const art = window.GDNN_BOOK_COVER_ART || "";
    return `
      <table style="width:100%;border:2.25pt double #000000;border-collapse:separate;">
        <tr>
          <td style="border:0.75pt solid #000000;padding:24pt 22pt;height:24.2cm;vertical-align:top;text-align:center;">
            <div style="font-size:14pt;font-weight:normal;line-height:1.35;">${esc(settings.coQuanChuQuan)}</div>
            <div style="font-size:14.5pt;font-weight:bold;line-height:1.35;text-decoration:underline;">${esc(settings.tenDonVi)}</div>
            <div style="margin:36pt auto 26pt auto;text-align:center;">
              ${art ? `<img src="${art}" style="width:220px;height:auto;display:inline-block;" alt="Bìa sổ" />` : ""}
            </div>
            <div style="font-size:30pt;font-weight:bold;letter-spacing:1pt;margin:18pt 0 38pt 0;">${esc(titleBig)}</div>
            <div style="text-align:left;width:86%;margin:0 auto;font-size:14pt;line-height:2.1;">
              ${infoLinesHtml}
            </div>
            <div style="margin-top:46pt;font-size:14pt;font-weight:bold;">${esc(footerLine)}</div>
          </td>
        </tr>
      </table>`;
  }

  // FILE 1: BẢNG THEO DÕI THỜI GIAN GIẢNG DẠY
  function buildFile1TeachingTimeHtml(settings, lop) {
    const gv1 = lop.giaoVienCN || "Huỳnh Khánh Nhi";
    const gv2 = lop.giaoVienPhu || "";
    const g1 = Number(lop.gioGV1 || 291), g2 = Number(lop.gioGV2 || 0);
    const lt = Number(lop.soGioLT || 75), th = Number(lop.soGioTH || 480), kt = Number(lop.soGioKT || 10);
    const g1LT = gv2 ? 45 : lt, g2LT = gv2 ? lt - g1LT : 0;
    const g1TH = gv2 ? 240 : th, g2TH = gv2 ? th - g1TH : 0;
    const g1KT = gv2 ? 6 : kt, g2KT = gv2 ? kt - g1KT : 0;
    const months = getStudyMonths(lop);

    return `
      ${window.GDNN_DOCS.headerND30(settings)}
      <h2 style="font-size:13.5pt;font-weight:bold;">BẢNG THEO DÕI THỜI GIAN GIẢNG DẠY TOÀN KHÓA</h2>
      <div style="text-align:center;font-weight:bold;">Nghề: ${esc(lop.tenNgheVN)}; Mã lớp: ${esc(lop.maLop)}</div>
      <div style="text-align:center;font-style:italic;margin-bottom:8pt;">Thời gian đào tạo: Từ ${esc(fmtVN(lop.ngayKhaiGiang))} đến ${esc(fmtVN(lop.ngayBeGiang))}; Địa điểm: ${esc(lop.diaDiem)}</div>
      <table style="font-size:11pt;margin-bottom:14pt;">
        <thead><tr>
          <th>STT</th><th>Họ và tên giáo viên</th><th>Môn học / Mô đun</th>
          ${months.map(mo => `<th>Số giờ<br/>tháng ${mo.m}</th>`).join("")}
          <th>Tổng số<br/>giờ dạy</th><th>Tổng số<br/>ngày dạy</th><th>Ghi chú</th>
        </tr></thead>
        <tbody>
          <tr>
            <td style="text-align:center;">1</td><td><b>${esc(gv1)}</b></td><td>${esc(lop.tenNgheVN)}</td>
            ${months.map((_, i) => `<td style="text-align:center;">${[102, 103, 82, 4][i] ?? Math.round(g1 / months.length)}</td>`).join("")}
            <td style="text-align:center;font-weight:bold;">${g1}</td><td style="text-align:center;">54,5</td><td></td>
          </tr>
          ${gv2 ? `<tr>
            <td style="text-align:center;">2</td><td><b>${esc(gv2)}</b></td><td>${esc(lop.tenNgheVN)}</td>
            ${months.map((_, i) => `<td style="text-align:center;">${[101, 79, 88, 6][i] ?? Math.round(g2 / months.length)}</td>`).join("")}
            <td style="text-align:center;font-weight:bold;">${g2}</td><td style="text-align:center;">43,5</td><td></td>
          </tr>` : ""}
          <tr style="font-weight:bold;">
            <td colspan="3" style="text-align:center;">Tổng cộng</td>
            ${months.map((_, i) => `<td style="text-align:center;">${gv2 ? ([203, 182, 170, 10][i] ?? "") : ""}</td>`).join("")}
            <td style="text-align:center;">${g1 + g2}</td><td style="text-align:center;">${gv2 ? 98 : 54.5}</td><td></td>
          </tr>
        </tbody>
      </table>
      ${PB}
      ${window.GDNN_DOCS.headerND30(settings)}
      <h2 style="font-size:13.5pt;font-weight:bold;">BẢNG THEO DÕI THỜI GIAN GIẢNG DẠY TOÀN KHÓA</h2>
      <div style="text-align:center;font-style:italic;">(Theo số tiết lý thuyết, thực hành, ôn tập và kiểm tra)</div>
      <div style="text-align:center;font-weight:bold;">Nghề: ${esc(lop.tenNgheVN)}; Mã lớp: ${esc(lop.maLop)} - Năm 2026</div>
      <div style="text-align:center;font-style:italic;margin-bottom:8pt;">Thời gian đào tạo: Từ ${esc(fmtVN(lop.ngayKhaiGiang))} đến ${esc(fmtVN(lop.ngayBeGiang))}; Địa điểm: ${esc(lop.diaDiem)}</div>
      <table style="font-size:11pt;">
        <thead><tr>
          <th>STT</th><th>Họ và tên giáo viên</th><th>Môn học / Mô đun</th>
          <th>Số giờ lý thuyết</th><th>Số giờ thực hành</th><th>Số giờ Ôn tập, KT</th>
          <th>Tổng số giờ dạy</th><th>Tổng số ngày dạy</th><th>Ghi chú</th>
        </tr></thead>
        <tbody>
          <tr>
            <td style="text-align:center;">1</td><td><b>${esc(gv1)}</b></td><td>${esc(lop.tenNgheVN)}</td>
            <td style="text-align:center;">${g1LT}</td><td style="text-align:center;">${g1TH}</td><td style="text-align:center;">${g1KT}</td>
            <td style="text-align:center;font-weight:bold;">${g1}</td><td style="text-align:center;">54,5</td><td></td>
          </tr>
          ${gv2 ? `<tr>
            <td style="text-align:center;">2</td><td><b>${esc(gv2)}</b></td><td>${esc(lop.tenNgheVN)}</td>
            <td style="text-align:center;">${g2LT}</td><td style="text-align:center;">${g2TH}</td><td style="text-align:center;">${g2KT}</td>
            <td style="text-align:center;font-weight:bold;">${g2}</td><td style="text-align:center;">43,5</td><td></td>
          </tr>` : ""}
          <tr style="font-weight:bold;">
            <td colspan="3" style="text-align:center;">Tổng cộng</td>
            <td style="text-align:center;">${lt}</td><td style="text-align:center;">${th}</td><td style="text-align:center;">${kt}</td>
            <td style="text-align:center;">${g1 + g2}</td><td style="text-align:center;">${gv2 ? 98 : 54.5}</td><td></td>
          </tr>
        </tbody>
      </table>
      <table class="no-border" style="margin-top:14pt;text-align:center;">
        <tr>
          <td style="width:50%;"><b>NGƯỜI LẬP</b>${SIG_GAP_4}<b>${esc(settings.toTruongVPGV)}</b></td>
          <td style="width:50%;"><i>${esc(settings.diaDanhKy || "Hoài Ân")}, ngày ..... tháng ..... năm 2026</i><br/><b>KT. GIÁM ĐỐC<br/>PHÓ GIÁM ĐỐC</b>${SIG_GAP_4}<b>${esc(settings.phoGiamDoc)}</b></td>
        </tr>
      </table>`;
  }

  function buildFile1TeachingTimeXlsx(settings, lop) {
    if (!window.XLSX) throw new Error("Cần kết nối Internet để tải thư viện Excel (SheetJS).");
    const wb = window.XLSX.utils.book_new();
    const gv1 = lop.giaoVienCN || "Huỳnh Khánh Nhi", gv2 = lop.giaoVienPhu || "";
    const g1 = Number(lop.gioGV1 || 291), g2 = Number(lop.gioGV2 || 0);
    const lt = Number(lop.soGioLT || 75), th = Number(lop.soGioTH || 480), kt = Number(lop.soGioKT || 10);
    const months = getStudyMonths(lop);
    const dayMap = getDaySetByMonth();

    months.forEach(mo => {
      const studyDays = dayMap[`${mo.m}-${mo.y}`] || new Set();
      const hdrDays = Array.from({ length: mo.lastDay }, (_, i) => i + 1);
      const aoa = [
        [settings.coQuanChuQuan], [settings.tenDonVi],
        [`BẢNG THEO DÕI THỜI GIAN GIẢNG DẠY — THÁNG ${mo.m} NĂM ${mo.y}`],
        [`Nghề: ${lop.tenNgheVN}; Mã lớp: ${lop.maLop}; Địa điểm: ${lop.diaDiem}`],
        [],
        ["STT", "Họ và tên giáo viên", "Môn học/Mô đun", ...hdrDays, "Tổng giờ"],
        [1, gv1, lop.tenNgheVN, ...hdrDays.map(d => studyDays.has(d) ? 6 : ""), ""]
      ];
      if (gv2) aoa.push([2, gv2, lop.tenNgheVN, ...hdrDays.map(d => studyDays.has(d) ? 4 : ""), ""]);
      window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(aoa), `Tháng ${mo.m}`);
    });

    const shTH = [
      [settings.coQuanChuQuan, "", "", "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"],
      [settings.tenDonVi, "", "", "Độc lập - Tự do - Hạnh phúc"],
      ["BẢNG THEO DÕI THỜI GIAN GIẢNG DẠY TOÀN KHÓA"],
      [`Nghề: ${lop.tenNgheVN}; Mã lớp: ${lop.maLop}`],
      [],
      ["STT", "Họ và tên giáo viên", "Môn học/Mô đun", ...months.map(mo => `Số giờ tháng ${mo.m}`), "Tổng số giờ dạy", "Tổng số ngày dạy", "Ghi chú"],
      [1, gv1, lop.tenNgheVN, ...months.map((_, i) => [102, 103, 82, 4][i] ?? ""), g1, 54.5, ""]
    ];
    if (gv2) shTH.push([2, gv2, lop.tenNgheVN, ...months.map((_, i) => [101, 79, 88, 6][i] ?? ""), g2, 43.5, ""]);
    shTH.push(["Tổng cộng", "", "", ...months.map((_, i) => gv2 ? ([203, 182, 170, 10][i] ?? "") : ""), g1 + g2, gv2 ? 98 : 54.5, ""]);
    window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(shTH), "Tonghop");

    const shLT = [
      [settings.coQuanChuQuan, "", "", "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"],
      [settings.tenDonVi, "", "", "Độc lập - Tự do - Hạnh phúc"],
      ["BẢNG THEO DÕI THỜI GIAN GIẢNG DẠY TOÀN KHÓA (LT - TH - KT)"],
      [],
      ["STT", "Họ và tên giáo viên", "Môn học/Mô đun", "Số giờ lý thuyết", "Số giờ thực hành", "Số giờ Ôn tập, KT", "Tổng số giờ dạy", "Tổng số ngày dạy", "Ghi chú"],
      [1, gv1, lop.tenNgheVN, gv2 ? 45 : lt, gv2 ? 240 : th, gv2 ? 6 : kt, g1, 54.5, ""]
    ];
    if (gv2) shLT.push([2, gv2, lop.tenNgheVN, lt - 45, th - 240, kt - 6, g2, 43.5, ""]);
    shLT.push(["Tổng cộng", "", "", lt, th, kt, g1 + g2, gv2 ? 98 : 54.5, ""]);
    window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(shLT), "LT-TH-KT");
    return window.XLSX.write(wb, { bookType: "xlsx", type: "array" });
  }

  // FILE 2: BẢNG THEO DÕI THỜI GIAN HỌC TẬP
  function buildFile2StudyTimeHtml(settings, lop, students) {
    const khDays = Number(lop.soNgayKeHoach || 60);
    let totHoc = 0, totP = 0, totK = 0;
    const rows = students.map((s, i) => {
      const logVals = (s.attendanceLog && typeof s.attendanceLog === "object") ? Object.values(s.attendanceLog) : [];
      const h = logVals.length ? logVals.filter(v => v === "X").length : Number(s.soNgayThucHoc || 0);
      const pCnt = logVals.length ? logVals.filter(v => v === "P").length : Math.max(0, khDays - h);
      const kCnt = logVals.length ? logVals.filter(v => v === "K").length : 0;
      totHoc += h; totP += pCnt; totK += kCnt;
      const pct = khDays ? Math.round(h / khDays * 100) : 100;
      return `<tr>
        <td style="text-align:center;">${i + 1}</td><td>${esc(s.hoDem)}</td><td>${esc(s.ten)}</td>
        <td style="text-align:center;">${s.gioiTinh === "Nam" ? esc(s.ngaySinh) : ""}</td>
        <td style="text-align:center;">${s.gioiTinh === "Nữ" ? esc(s.ngaySinh) : ""}</td>
        <td style="text-align:center;">${khDays}</td><td style="text-align:center;font-weight:bold;">${h}</td>
        <td style="text-align:center;">${pCnt}</td><td style="text-align:center;">${kCnt}</td>
        <td style="text-align:center;">${pct}%</td><td style="text-align:center;">${pct >= 80 ? "Đủ ĐK" : "Thiếu"}</td>
      </tr>`;
    }).join("");
    return `
      ${window.GDNN_DOCS.headerND30(settings)}
      <h2 style="font-size:13.5pt;font-weight:bold;">BẢNG TỔNG HỢP THEO DÕI THỜI GIAN HỌC TẬP TOÀN KHÓA</h2>
      <div style="text-align:center;font-weight:bold;">Nghề: ${esc(lop.tenNgheVN)} — Mã lớp: ${esc(lop.maLop)} — Năm 2026</div>
      <div style="text-align:center;font-style:italic;margin-bottom:8pt;">Thời gian đào tạo: Từ ${esc(fmtVN(lop.ngayKhaiGiang))} đến ${esc(fmtVN(lop.ngayBeGiang))}; Địa điểm: ${esc(lop.diaDiem)}</div>
      <table style="font-size:10.5pt;">
        <thead>
          <tr><th rowspan="2">STT</th><th rowspan="2" colspan="2">Họ và tên</th><th colspan="2">Ngày sinh</th><th rowspan="2">Ngày KH</th><th rowspan="2">Ngày thực học</th><th rowspan="2">Nghỉ P</th><th rowspan="2">Nghỉ K</th><th rowspan="2">Tỷ lệ %</th><th rowspan="2">Ghi chú</th></tr>
          <tr><th>Nam</th><th>Nữ</th></tr>
        </thead>
        <tbody>${rows}<tr style="font-weight:bold;"><td colspan="6" style="text-align:center;">Tổng cộng</td><td style="text-align:center;">${totHoc}</td><td style="text-align:center;">${totP}</td><td style="text-align:center;">${totK}</td><td></td><td></td></tr></tbody>
      </table>
      <table class="no-border" style="margin-top:12pt;text-align:center;">
        <tr>
          <td style="width:50%;"><b>GIÁO VIÊN CHỦ NHIỆM</b><!--GV_SIG_SLOT-->${SIG_GAP_4}<b>${esc(lop.giaoVienCN || settings.giaoVienMacDinh)}</b></td>
          <td style="width:50%;"><i>${esc(settings.diaDanhKy || "Hoài Ân")}, ngày ..... tháng ..... năm 2026</i><br/><b>KT. GIÁM ĐỐC<br/>PHÓ GIÁM ĐỐC</b>${SIG_GAP_4}<b>${esc(settings.phoGiamDoc)}</b></td>
        </tr>
      </table>
      ${PB}
      ${window.GDNN_DOCS.renderBangTienAn(settings, lop, students)}`;
  }

  function buildFile2StudyTimeXlsx(settings, lop, students) {
    if (!window.XLSX) throw new Error("Cần kết nối Internet để tải thư viện Excel (SheetJS).");
    const wb = window.XLSX.utils.book_new();
    const khDays = Number(lop.soNgayKeHoach || 60);
    const donGiaAn = (lop.duToanConfig && lop.duToanConfig.hoTroTienAnNgay) || 50000;
    const months = getStudyMonths(lop);
    const dayMap = getDaySetByMonth();

    const shDS = [
      [settings.coQuanChuQuan, "", "", "", "", "", "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"],
      [settings.tenDonVi, "", "", "", "", "", "Độc lập - Tự do - Hạnh phúc"],
      [`DANH SÁCH HỌC VIÊN LỚP ${String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase()} — MÃ LỚP: ${lop.maLop}`],
      [],
      ["TT", "Họ đệm", "Tên", "Nam", "Nữ", "Trình độ văn hóa", "Số CCCD", "Thôn, xã", "Tỉnh", "Đối tượng QĐ 46", "Ghi chú"]
    ];
    students.forEach((s, i) => shDS.push([i+1, s.hoDem, s.ten, s.gioiTinh==="Nam"?s.ngaySinh:"", s.gioiTinh==="Nữ"?s.ngaySinh:"", s.hocVan, s.cccd, s.diaChi, "Gia Lai", s.doiTuong, ""]));
    window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(shDS), "Danh sách lớp");

    months.forEach(mo => {
      const studyDays = dayMap[`${mo.m}-${mo.y}`] || new Set();
      const hdrDays = Array.from({ length: mo.lastDay }, (_, i) => i + 1);
      const aoa = [
        [settings.coQuanChuQuan], [settings.tenDonVi],
        [`BẢNG THEO DÕI THỜI GIAN HỌC TẬP — THÁNG ${String(mo.m).padStart(2,"0")}/${mo.y}`],
        [`Nghề: ${lop.tenNgheVN} - Mã lớp: ${lop.maLop}; Địa điểm: ${lop.diaDiem}`],
        [],
        ["STT", "Họ đệm", "Tên", ...hdrDays, "Tổng ngày học", "Có phép (P)", "Không phép (K)"]
      ];
      students.forEach((s, i) => {
        const marks = hdrDays.map(d => studyDays.has(d) ? "X" : "");
        aoa.push([i+1, s.hoDem, s.ten, ...marks, studyDays.size, 0, 0]);
      });
      window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(aoa), `Tháng ${String(mo.m).padStart(2,"0")}`);
    });

    const shTH = [["BẢNG TỔNG HỢP THỜI GIAN HỌC TẬP TOÀN KHÓA — LỚP " + lop.maLop], ["STT", "Họ đệm", "Tên", "Nam", "Nữ", "Ngày KH", "Ngày thực học", "Nghỉ phép (P)", "Không phép (K)", "Tỷ lệ %"]];
    let tHoc = 0;
    students.forEach((s, i) => {
      const h = Number(s.soNgayThucHoc || 0); tHoc += h;
      shTH.push([i+1, s.hoDem, s.ten, s.gioiTinh==="Nam"?s.ngaySinh:"", s.gioiTinh==="Nữ"?s.ngaySinh:"", khDays, h, Math.max(0, khDays-h), 0, `${Math.round(h/khDays*100)}%`]);
    });
    shTH.push(["Tổng cộng", "", "", "", "", "", tHoc, "", "", ""]);
    window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(shTH), "Bảng tổng hợp");

    const shAn = [["DANH SÁCH HỌC VIÊN ĐƯỢC HỖ TRỢ TIỀN ĂN, ĐI LẠI — LỚP " + lop.maLop], ["STT", "Họ đệm", "Tên", "Nam", "Nữ", "Số CCCD", "Hộ khẩu thường trú", "Số ngày hỗ trợ", "Đơn giá/ngày", "Tiền đi lại", "Tổng tiền hỗ trợ", "Ký nhận"]];
    let tMoney = 0;
    students.forEach((s, i) => {
      const elig = window.GDNN_WORKFLOW.isPolicyEligibleForMeal(s.doiTuong);
      const d = elig ? Number(s.soNgayThucHoc || 0) : 0;
      const amt = d * donGiaAn; tMoney += amt;
      shAn.push([i+1, s.hoDem, s.ten, s.gioiTinh==="Nam"?s.ngaySinh:"", s.gioiTinh==="Nữ"?s.ngaySinh:"", s.cccd, s.diaChi, d, donGiaAn, 0, amt, ""]);
    });
    shAn.push(["Tổng cộng", "", "", "", "", "", "", tHoc, "", 0, tMoney, ""]);
    shAn.push(["Số tiền bằng chữ:", window.GDNN_WORKFLOW.numberToVietnameseWords(tMoney)]);
    window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(shAn), "Ký nhan");
    return window.XLSX.write(wb, { bookType: "xlsx", type: "array" });
  }

  // FILE 3: KẾ HOẠCH GIẢNG DẠY CHI TIẾT ĐẦY ĐỦ 60 NGÀY (565 GIỜ)
  function buildFile3TeachingPlanHtml(settings, lop) {
    const rows = getSchedule60();
    const bodyRows = rows.map(r => r.isMod
      ? `<tr style="font-weight:bold;"><td style="text-align:center;">${r.day}</td><td style="text-align:center;">${esc(r.date)}</td><td style="text-align:center;">${esc(r.thu)}</td><td style="text-align:center;">${esc(r.buoi)}</td><td>${esc(r.content)}</td><td></td><td></td><td style="text-align:center;">${r.lt}</td><td style="text-align:center;">${r.th1}</td><td style="text-align:center;">${r.th2}</td><td style="text-align:center;">${r.dk1}</td><td style="text-align:center;">${r.dk2}</td><td style="text-align:center;">${r.ktmd}</td></tr>`
      : `<tr><td style="text-align:center;">${r.day}</td><td style="text-align:center;">${esc(r.date)}</td><td style="text-align:center;">${esc(r.thu)}</td><td style="text-align:center;">${esc(r.buoi)}</td><td>${esc(r.content)}</td><td style="text-align:center;">${esc(r.gv1)}</td><td style="text-align:center;">${esc(r.gv2)}</td><td style="text-align:center;">${r.lt||""}</td><td style="text-align:center;">${r.th1||""}</td><td style="text-align:center;">${r.th2||""}</td><td style="text-align:center;">${r.dk1||""}</td><td style="text-align:center;">${r.dk2||""}</td><td style="text-align:center;">${r.ktmd||""}</td></tr>`
    ).join("");
    return `
      ${window.GDNN_DOCS.headerND30(settings)}
      <h2 style="font-size:14pt;font-weight:bold;">KẾ HOẠCH GIẢNG DẠY</h2>
      <div style="text-align:center;font-weight:bold;">Nghề: ${esc(lop.tenNgheVN)} — Lớp: ${esc(lop.maLop)}</div>
      <div style="text-align:center;font-style:italic;margin-bottom:8pt;">Địa điểm: ${esc(lop.diaDiem)}</div>
      <table style="font-size:9.5pt;">
        <thead>
          <tr><th rowspan="3">SỐ NGÀY</th><th rowspan="3">NGÀY THÁNG</th><th rowspan="3">THỨ</th><th rowspan="3">BUỔI</th><th rowspan="3">NỘI DUNG</th><th colspan="2">TÊN GV</th><th colspan="6">THỜI GIAN (GIỜ)</th></tr>
          <tr><th rowspan="2">N1</th><th rowspan="2">N2</th><th rowspan="2">Lý thuyết</th><th colspan="2">Thực hành</th><th colspan="2">KTĐK</th><th rowspan="2">Ôn tập, KTMĐ</th></tr>
          <tr><th>N1</th><th>N2</th><th>N1</th><th>N2</th></tr>
        </thead>
        <tbody>
          ${bodyRows}
          <tr style="font-weight:bold;"><td colspan="7" style="text-align:center;">TỔNG CỘNG (60 NGÀY — 565 GIỜ)</td><td style="text-align:center;">75</td><td style="text-align:center;">227</td><td style="text-align:center;">227</td><td style="text-align:center;">13</td><td style="text-align:center;">13</td><td style="text-align:center;">10</td></tr>
        </tbody>
      </table>
      <table class="no-border" style="margin-top:14pt;text-align:center;">
        <tr>
          <td style="width:33%;"><b>XÁC NHẬN CỦA CHUYÊN MÔN<br/>PHÓ GIÁM ĐỐC</b>${SIG_GAP_4}<b>${esc(settings.phoGiamDoc)}</b></td>
          <td style="width:33%;"><b>TỔ TRƯỞNG</b>${SIG_GAP_4}<b>${esc(settings.toTruongChuyenMon)}</b></td>
          <td style="width:34%;"><i>${esc(settings.diaDanhKy || "Hoài Ân")}, ngày ..... tháng ..... năm 2026</i><br/><b>NGƯỜI LẬP</b><!--GV_SIG_SLOT-->${SIG_GAP_4}<b>${esc(lop.giaoVienCN)}</b></td>
        </tr>
      </table>`;
  }

  function buildFile3TeachingPlanXlsx(settings, lop) {
    if (!window.XLSX) throw new Error("Cần kết nối Internet để tải thư viện Excel (SheetJS).");
    const wb = window.XLSX.utils.book_new();
    const rows = getSchedule60();
    const aoa = [
      [settings.coQuanChuQuan, "", "", "", "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"],
      [settings.tenDonVi, "", "", "", "Độc lập - Tự do - Hạnh phúc"],
      ["KẾ HOẠCH GIẢNG DẠY"],
      [`Nghề: ${lop.tenNgheVN} | Lớp: ${lop.maLop} | Địa điểm: ${lop.diaDiem}`],
      [],
      ["SỐ NGÀY", "NGÀY THÁNG", "THỨ", "BUỔI", "NỘI DUNG", "GV N1", "GV N2", "Lý thuyết", "TH N1", "TH N2", "KTĐK N1", "KTĐK N2", "Ôn tập KTMĐ"]
    ];
    rows.forEach(r => aoa.push([r.day, r.date, r.thu, r.buoi, r.content, r.gv1, r.gv2, r.lt||"", r.th1||"", r.th2||"", r.dk1||"", r.dk2||"", r.ktmd||""]));
    aoa.push(["Tổng cộng", "", "", "", "", "", "", 75, 227, 227, 13, 13, 10]);
    window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(aoa), "CNTT");
    return window.XLSX.write(wb, { bookType: "xlsx", type: "array" });
  }

  // FILE 4: BẢNG TỔNG HỢP ĐIỂM LỚP (11 SHEETS)
  function buildFile4GradesXlsx(settings, lop, students) {
    if (!window.XLSX) throw new Error("Cần kết nối Internet để tải thư viện Excel (SheetJS).");
    const wb = window.XLSX.utils.book_new();
    const shDS = [["DANH SÁCH LỚP " + lop.maLop], ["STT", "Họ đệm", "Tên", "Nam", "Nữ", "Học vấn", "Số CCCD", "Địa chỉ", "Đối tượng"]];
    students.forEach((s, i) => shDS.push([i+1, s.hoDem, s.ten, s.gioiTinh==="Nam"?s.ngaySinh:"", s.gioiTinh==="Nữ"?s.ngaySinh:"", s.hocVan, s.cccd, s.diaChi, s.doiTuong]));
    window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(shDS), "Danh sách lớp");

    for (let m = 0; m < 5; m++) {
      const shM = [[`BẢNG TỔNG HỢP ĐIỂM MÔ ĐUN ${m + 1} — LỚP ${lop.maLop}`], ["STT", "Họ đệm", "Tên", "Nam", "Nữ", "Số CCCD", "Hộ khẩu", "Số báo danh", "TX1", "TX2", "ĐK1", "ĐK2", "KTKT", "Điểm TK MĐ"]];
      students.forEach((s, i) => {
        const md = (s.diemModules && s.diemModules[m]) || { tx1: 7, tx2: 7, dk1: 7, dk2: 7, ktkt: 7, tk: 7 };
        const tk = window.GDNN_WORKFLOW.calcModuleScore(md);
        shM.push([i+1, s.hoDem, s.ten, s.gioiTinh==="Nam"?s.ngaySinh:"", s.gioiTinh==="Nữ"?s.ngaySinh:"", s.cccd, s.diaChi, s.sbd, md.tx1||tk, md.tx2||tk, md.dk1||tk, md.dk2||tk, md.ktkt||tk, tk]);
      });
      window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(shM), m === 2 ? "Diem MD3" : `Diem_MD${m + 1}`);
    }

    const shTK = [["BẢNG TỔNG HỢP ĐIỂM TOÀN KHÓA — LỚP " + lop.maLop], ["STT", "Họ đệm", "Tên", "Nam", "Nữ", "CCCD", "SBD", "MĐ1", "MĐ2", "MĐ3", "MĐ4", "MĐ5", "Điểm TKKH", "XL Rèn luyện", "XL Tốt nghiệp"]];
    const shQD = [["DANH SÁCH CÔNG NHẬN TỐT NGHIỆP & CẤP CHỨNG CHỈ — LỚP " + lop.maLop], ["STT", "Họ đệm", "Tên", "Nam", "Nữ", "CCCD", "Hộ khẩu", "Điểm TKKH", "XL Rèn luyện", "XL Tốt nghiệp", "Số hiệu CC", "Số vào sổ"]];
    const shVL = [["DANH SÁCH NGƯỜI HỌC CÓ VIỆC LÀM SAU KHÓA HỌC — LỚP " + lop.maLop], ["STT", "Họ đệm", "Tên", "Nam", "Nữ", "CCCD", "Hộ khẩu", "Điểm TKKH", "XL Tốt nghiệp", "Dự kiến việc làm sau khóa"]];
    const shBC = [["SỔ CẤP CHỨNG CHỈ SƠ CẤP (BẢN CHÍNH) — LỚP " + lop.maLop], ["STT", "Họ đệm", "Tên", "Ngày sinh", "Số hiệu chứng chỉ", "Số vào sổ cấp CC", "Ngày nhận", "Chữ ký người nhận", "Ghi chú"]];
    const shBS = [["SỔ CẤP BẢN SAO CHỨNG CHỈ SƠ CẤP — LỚP " + lop.maLop], ["STT", "Họ đệm", "Tên", "Ngày sinh", "Số hiệu chứng chỉ", "Số vào sổ cấp CC", "Số bản sao", "Ngày nhận", "Chữ ký người nhận"]];

    students.forEach((s, i) => {
      const r = window.GDNN_WORKFLOW.calcStudentCourseResult(s);
      const ms = r.moduleScores || [];
      shTK.push([i+1, s.hoDem, s.ten, s.gioiTinh==="Nam"?s.ngaySinh:"", s.gioiTinh==="Nữ"?s.ngaySinh:"", s.cccd, s.sbd, ms[0]||"", ms[1]||"", ms[2]||"", ms[3]||"", ms[4]||"", r.dtb, r.xepLoaiRL, r.xepLoai]);
      if (r.dat) {
        shQD.push([i+1, s.hoDem, s.ten, s.gioiTinh==="Nam"?s.ngaySinh:"", s.gioiTinh==="Nữ"?s.ngaySinh:"", s.cccd, s.diaChi, r.dtb, r.xepLoaiRL, r.xepLoai, s.soHieuCC, s.soVaoSo]);
        shVL.push([i+1, s.hoDem, s.ten, s.gioiTinh==="Nam"?s.ngaySinh:"", s.gioiTinh==="Nữ"?s.ngaySinh:"", s.cccd, s.diaChi, r.dtb, r.xepLoai, s.viecLamSauKhoa || "Tự tạo việc làm"]);
        shBC.push([i+1, s.hoDem, s.ten, s.ngaySinh, s.soHieuCC, s.soVaoSo, "", "", ""]);
        shBS.push([i+1, s.hoDem, s.ten, s.ngaySinh, "", "", "", "", ""]);
      }
    });
    window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(shTK), "Diem_ToanKhoa");
    window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(shQD), "QĐ_CNTN");
    window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(shVL), "DS(BCKT)");
    window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(shBC), "SOCCC(BC)");
    window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(shBS), "SOCCC(BS)");
    return window.XLSX.write(wb, { bookType: "xlsx", type: "array" });
  }

  // FILE 5: KẾ HOẠCH ĐÀO TẠO — ĐỦ 4 PHẦN NGUYÊN BẢN (~8 TRANG)
  function buildFile5TrainingPlanHtml(settings, lop) {
    const ppct = Array.isArray(window.GDNN_PPCT_CNTT) ? window.GDNN_PPCT_CNTT : [];
    const ppctRows = ppct.map(r => r.isMod
      ? `<tr style="font-weight:bold;"><td style="text-align:center;">${esc(r.tt)}</td><td>${esc(r.ten)}</td><td style="text-align:center;">${r.tong}</td><td style="text-align:center;">${r.lt}</td><td style="text-align:center;">${r.th1}</td><td style="text-align:center;">${r.th2}</td><td style="text-align:center;">${String(r.kt).padStart(2,"0")}</td><td></td></tr>`
      : `<tr><td style="text-align:center;">${esc(r.tt)}</td><td>${esc(r.ten)}</td><td style="text-align:center;">${String(r.tong).padStart(2,"0")}</td><td style="text-align:center;">${r.lt ? String(r.lt).padStart(2,"0") : ""}</td><td style="text-align:center;">${r.th1 ? String(r.th1).padStart(2,"0") : ""}</td><td style="text-align:center;">${r.th2 ? String(r.th2).padStart(2,"0") : ""}</td><td style="text-align:center;">${r.kt ? String(r.kt).padStart(2,"0") : ""}</td><td></td></tr>`
    ).join("");
    const dLineKh = mkDateLine(settings, lop, "kh_daotao", lop.ngayKeHoach);
    const soKh = (lop.docMeta && lop.docMeta.kh_daotao && lop.docMeta.kh_daotao.soVB) || lop.soKeHoach || "....../KH-TTGDNN-GDTX";
    const signBlock = `<table class="no-border" style="margin-top:12pt;text-align:center;">
      <tr><td style="width:52%;"></td><td style="width:48%;"><i>${dLineKh}</i><br/><b>KT. GIÁM ĐỐC<br/>PHÓ GIÁM ĐỐC</b>${SIG_GAP_4}<b>${esc(settings.phoGiamDoc)}</b></td></tr>
    </table>`;

    return `
      ${window.GDNN_DOCS.headerND30(settings, soKh, dLineKh)}
      <h2 style="font-size:14pt;font-weight:bold;">KẾ HOẠCH ĐÀO TẠO</h2>
      <div style="text-align:center;font-weight:bold;margin-bottom:8pt;">LỚP SƠ CẤP NGHỀ ${esc(String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase())}, MÃ LỚP: ${esc(lop.maLop)} – KHÓA: ${esc(lop.khoaHoc)}</div>
      <p><b>1. Nghề đào tạo:</b> ${esc(lop.tenNgheVN)} &nbsp;&nbsp; <b>Mã lớp:</b> ${esc(lop.maLop)} – <b>Khóa:</b> ${esc(lop.khoaHoc)}</p>
      <p><b>2. Trình độ đào tạo:</b> ${esc(lop.trinhDo)}</p>
      <p><b>3. Đối tượng tuyển sinh:</b> Người trong độ tuổi lao động từ đủ tuổi tối thiểu đến tuổi nghỉ hưu theo quy định tại khoản 2 Điều 169 Bộ luật Lao động, có nhu cầu học nghề, có trình độ học vấn và sức khỏe phù hợp với nghề.</p>
      <p><b>4. Mục tiêu đào tạo:</b></p>
      <p style="margin-left:10pt;">- <i>Kiến thức:</i> Trang bị kiến thức chuyên môn cơ bản, an toàn lao động, bảo vệ môi trường, máy tính và mạng máy tính, xử lý văn bản, bảng tính, trình chiếu, sử dụng Internet và lập trang điện tử đơn giản.<br/>
      - <i>Kỹ năng nghề:</i> Thực hiện đúng thao tác an toàn, vận hành máy tính, soạn thảo văn bản, sử dụng bảng tính, trình chiếu, lập trang điện tử (Fanpage, Google Sites) giới thiệu sản phẩm địa phương.<br/>
      - <i>Năng lực tự chủ và trách nhiệm:</i> Rèn luyện kỹ năng thuyết trình, xử lý thông tin, làm việc độc lập với thái độ lao động chuyên nghiệp, chấp hành nghiêm Luật An ninh mạng.</p>
      <p><b>5. Thời gian của khóa học:</b> 0${lop.soThang} tháng (từ ngày ${esc(fmtVN(lop.ngayKhaiGiang))} đến ${esc(fmtVN(lop.ngayBeGiang))}).</p>
      <p><b>6. Thời gian thực học:</b> Tổng số <b>565 giờ</b>; trong đó, thời gian thực học 555 giờ; thời gian ôn, kiểm tra hết mô-đun: 10 giờ (áp dụng cho lớp 2 ca thực hành).</p>
      <p><b>7. Thời gian Khai giảng, bế giảng:</b> 02 ngày.</p>
      <p><b>8. Quyết định phê duyệt chương trình đào tạo:</b> Quyết định số 26/QĐ-TTGDNN-GDTX ngày 17/03/2026 của Giám đốc Trung tâm GDNN – GDTX Hoài Ân.</p>
      <p><b>9. Phân bổ thời gian đào tạo:</b></p>
      <table style="font-size:10.5pt;">
        <thead>
          <tr><th rowspan="2">Mã MĐ</th><th rowspan="2">Tên Mô đun</th><th rowspan="2">Số TC</th><th rowspan="2">Tổng giờ</th><th colspan="4">Trong đó</th><th rowspan="2">Dự kiến lịch KT KTMĐ</th></tr>
          <tr><th>Lý thuyết</th><th>TH, KTĐK (N1)</th><th>TH, KTĐK (N2)</th><th>KT KTMĐ</th></tr>
        </thead>
        <tbody>
          ${MODULES_META.map(m => `<tr><td style="text-align:center;">${m.ma}</td><td>${esc(m.tenThuong)}</td><td style="text-align:center;">${m.tc}</td><td style="text-align:center;">${m.tong}</td><td style="text-align:center;">${m.lt}</td><td style="text-align:center;">${m.th1}</td><td style="text-align:center;">${m.th2}</td><td style="text-align:center;">${m.kt}</td><td style="text-align:center;">${m.lichKT}</td></tr>`).join("")}
          <tr style="font-weight:bold;"><td colspan="2" style="text-align:center;">Tổng số</td><td style="text-align:center;">13</td><td style="text-align:center;">565</td><td style="text-align:center;">75</td><td style="text-align:center;">240</td><td style="text-align:center;">240</td><td style="text-align:center;">10</td><td></td></tr>
        </tbody>
      </table>
      <p style="font-style:italic;font-size:11pt;">*Ghi chú (theo Thông tư 79/2026/TT-BGDĐT): Lớp lý thuyết tối đa 45 học viên, lớp thực hành/tích hợp tối đa 25 học viên, nghề nặng nhọc/độc hại/nguy hiểm tối đa 15 học viên (được vượt tối đa 10% khi bảo đảm an toàn, chất lượng); Các tiết kiểm tra định kỳ tính vào giờ thực hành.</p>
      <p><b>10. Quy định kiểm tra kết thúc mô đun/tín chỉ:</b></p>
      <table style="font-size:10.5pt;">
        <thead><tr><th style="width:45%;">Bài tập kỹ năng tổng hợp</th><th style="width:25%;">Điều kiện kiểm tra</th><th style="width:30%;">Phương pháp đánh giá</th></tr></thead>
        <tbody><tr>
          <td>Kiểm tra, đánh giá kiến thức, kỹ năng cốt lõi toàn khóa: ATLĐ &amp; bảo vệ môi trường, vận hành máy tính, soạn thảo Word, xử lý bảng tính Excel, trình chiếu PowerPoint, Internet và lập trang điện tử.</td>
          <td>- Phòng thi đủ ánh sáng, bàn ghế, máy tính.<br/>- Học viên tham dự ≥70% LT, ≥80% TH và ĐTB KT ≥ 5,0.</td>
          <td>Đánh giá bằng hình thức tích hợp trắc nghiệm &amp; thực hành trực tiếp trên máy tính, thang điểm 10, làm tròn 1 chữ số thập phân.</td>
        </tr></tbody>
      </table>
      <table class="no-border" style="margin-top:10pt;">
        <tr><td style="width:50%;font-size:10.5pt;"><b><i>Nơi nhận:</i></b><br/>- Phòng VH-XH xã;<br/>- GĐ, PGĐ Trung tâm;<br/>- Kế toán, Giáo vụ, GVCN;<br/>- Lưu: VT, HSĐTN.</td>
        <td style="width:50%;text-align:center;"><b>KT. GIÁM ĐỐC<br/>PHÓ GIÁM ĐỐC</b>${SIG_GAP_4}<b>${esc(settings.phoGiamDoc)}</b></td></tr>
      </table>

      ${PB}
      ${window.GDNN_DOCS.headerND30(settings)}
      <h2 style="font-size:14pt;font-weight:bold;">TIẾN ĐỘ ĐÀO TẠO</h2>
      <div style="text-align:center;font-weight:bold;margin-bottom:8pt;">LỚP SƠ CẤP NGHỀ ${esc(String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase())} — MÃ LỚP: ${esc(lop.maLop)} – KHÓA: ${esc(lop.khoaHoc)}</div>
      <table style="font-size:9.5pt;text-align:center;">
        <thead>
          <tr><th rowspan="3">TT</th><th rowspan="3" style="width:22%;">Nội dung hoạt động (Mô đun)</th><th rowspan="3">Tổng giờ</th><th colspan="5">Tháng 8</th><th colspan="4">Tháng 9</th><th colspan="4">Tháng 10</th><th>Th.11</th><th rowspan="3">Ghi chú</th></tr>
          <tr><th>T1</th><th>T2</th><th>T3</th><th>T4</th><th>T5</th><th>T6</th><th>T7</th><th>T8</th><th>T9</th><th>T10</th><th>T11</th><th>T12</th><th>T13</th><th>T14</th></tr>
          <tr><th>01-02</th><th>03-09</th><th>10-16</th><th>17-23</th><th>24-30</th><th>01-06</th><th>07-13</th><th>14-20</th><th>21-27</th><th>28-04</th><th>05-11</th><th>12-18</th><th>19-25</th><th>26-01</th></tr>
        </thead>
        <tbody>
          <tr><td>1</td><td style="text-align:left;">An toàn lao động và an ninh mạng</td><td>77h</td><td>20</td><td>50</td><td>07</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
          <tr><td>2</td><td style="text-align:left;">Tìm hiểu CNTT, sử dụng máy tính cơ bản</td><td>77h</td><td></td><td></td><td>33</td><td>44</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
          <tr><td>3</td><td style="text-align:left;">Xử lý văn bản và bảng tính cơ bản</td><td>197h</td><td></td><td></td><td></td><td>05</td><td>44</td><td>32</td><td>40</td><td>40</td><td>36</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
          <tr><td>4</td><td style="text-align:left;">Sử dụng trình chiếu cơ bản</td><td>77h</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td>14</td><td>40</td><td>23</td><td></td><td></td><td></td><td></td></tr>
          <tr><td>5</td><td style="text-align:left;">Sử dụng Internet và lập trang điện tử đơn giản</td><td>137h</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td>17</td><td>40</td><td>40</td><td>40</td><td>KT, BG</td></tr>
          <tr style="font-weight:bold;"><td colspan="2">Tổng cộng</td><td>565h</td><td>20<sup>2</sup></td><td>50<sup>5</sup></td><td>40<sup>5</sup></td><td>49<sup>5</sup></td><td>44<sup>5</sup></td><td>32<sup>4</sup></td><td>40<sup>4</sup></td><td>40<sup>5</sup></td><td>50<sup>5</sup></td><td>40<sup>4</sup></td><td>40<sup>4</sup></td><td>40<sup>4</sup></td><td>40<sup>4</sup></td><td>40<sup>4</sup></td><td>60 ngày</td></tr>
        </tbody>
      </table>
      <p style="font-style:italic;font-size:11pt;margin-top:4pt;">Ghi chú: Ký hiệu 20<sup>2</sup> có nghĩa: 20 là số giờ trong tuần, chỉ số trên 2 là số ngày học trong tuần.</p>
      ${signBlock}

      ${PB}
      ${window.GDNN_DOCS.headerND30(settings)}
      <h2 style="font-size:14pt;font-weight:bold;">DANH SÁCH GIÁO VIÊN GIẢNG DẠY</h2>
      <div style="text-align:center;font-weight:bold;">LỚP SƠ CẤP NGHỀ ${esc(String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase())} — MÃ LỚP: ${esc(lop.maLop)} – KHÓA: ${esc(lop.khoaHoc)}</div>
      <div style="text-align:center;font-style:italic;margin-bottom:8pt;">Thời gian đào tạo: Từ ngày ${esc(fmtVN(lop.ngayKhaiGiang))} đến ${esc(fmtVN(lop.ngayBeGiang))}; Địa điểm: ${esc(lop.diaDiem)}</div>
      <table style="font-size:11pt;">
        <thead><tr><th>TT</th><th>Họ tên giáo viên, người dạy nghề</th><th>Năm sinh</th><th>Trình độ CM</th><th>Giảng dạy các mô đun / môn học</th><th>Số giờ giảng dạy</th></tr></thead>
        <tbody>
          <tr>
            <td style="text-align:center;">1</td><td><b>${esc(lop.giaoVienCN)}</b></td><td style="text-align:center;">1990</td><td>Đại học phần mềm</td>
            <td>- MĐ1: An toàn lao động và an ninh mạng (LT+TH+KT = 47 giờ)<br/>- MĐ2: Tìm hiểu CNTT, sử dụng máy tính CB (TH = 30 giờ)<br/>- MĐ3: Xử lý văn bản và bảng tính CB (LT+TH+KT = 107 giờ)<br/>- MĐ4: Sử dụng trình chiếu cơ bản (LT+TH+KT = 47 giờ)<br/>- MĐ5: Sử dụng Internet và lập trang ĐT (TH = 60 giờ)<br/>- <b>Chủ nhiệm lớp: 65 giờ (= 20% × 325 giờ)</b></td>
            <td style="text-align:center;"><b>356</b><br/><i>(Giảng dạy: 291 giờ)</i></td>
          </tr>
          ${lop.giaoVienPhu ? `<tr>
            <td style="text-align:center;">2</td><td><b>${esc(lop.giaoVienPhu)}</b></td><td style="text-align:center;">1991</td><td>ĐHSP Tin</td>
            <td>- MĐ1: An toàn lao động và an ninh mạng (TH = 30 giờ)<br/>- MĐ2: Tìm hiểu CNTT, sử dụng máy tính CB (LT+TH+KT = 47 giờ)<br/>- MĐ3: Xử lý văn bản và bảng tính CB (TH = 90 giờ)<br/>- MĐ4: Sử dụng trình chiếu cơ bản (TH = 30 giờ)<br/>- MĐ5: Sử dụng Internet và lập trang ĐT (LT+TH+KT = 77 giờ)</td>
            <td style="text-align:center;"><b>274</b></td>
          </tr>` : ""}
          <tr style="font-weight:bold;"><td colspan="5" style="text-align:center;">Tổng cộng</td><td style="text-align:center;">630<br/><i>(GD: 565h, CN: 65h)</i></td></tr>
        </tbody>
      </table>
      ${signBlock}

      ${PB}
      ${window.GDNN_DOCS.headerND30(settings)}
      <h2 style="font-size:14pt;font-weight:bold;">PHÂN PHỐI CHƯƠNG TRÌNH ĐÀO TẠO</h2>
      <div style="text-align:center;font-weight:bold;margin-bottom:8pt;">LỚP SƠ CẤP NGHỀ ${esc(String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase())}; MÃ LỚP: ${esc(lop.maLop)} – KHÓA: ${esc(lop.khoaHoc)}</div>
      <table style="font-size:10.5pt;">
        <thead>
          <tr><th rowspan="2">Số TT</th><th rowspan="2">Nội dung</th><th colspan="5">Thời gian khóa học (tiết/giờ)</th><th rowspan="2">Ghi chú</th></tr>
          <tr><th>Tổng số</th><th>Lý thuyết</th><th>Thực hành (N1)</th><th>Thực hành (N2)</th><th>Ôn tập, KTMĐ</th></tr>
        </thead>
        <tbody>
          ${ppctRows}
          <tr style="font-weight:bold;"><td colspan="2" style="text-align:center;">Tổng cộng</td><td style="text-align:center;">565</td><td style="text-align:center;">75</td><td style="text-align:center;">240</td><td style="text-align:center;">240</td><td style="text-align:center;">10</td><td></td></tr>
        </tbody>
      </table>
      <p style="font-style:italic;font-size:11pt;margin-top:4pt;">*Ghi chú: Các giờ kiểm tra định kỳ được tính vào giờ thực hành.</p>
      ${signBlock}`;
  }

  // FILE 6: THỜI KHÓA BIỂU LỚP (ĐỦ CẢ 2 MẪU)
  function buildFile6TimetableHtml(settings, lop) {
    const weeks = [
      { w: "Tuần 1", d: ["", "", "", "", "", "Theo PPCT|8-10", "Theo PPCT|8-10"] },
      { w: "Từ Tuần 2", d: ["", "Theo PPCT|8-10", "Theo PPCT|8-10", "Theo PPCT|8-10", "", "Theo PPCT|8-10", "Theo PPCT|8-10"] },
      { w: "Từ Tuần 5", d: ["Theo PPCT|8-10", "Theo PPCT|8-10", "Theo PPCT|8-10", "Theo PPCT|8-10", "Theo PPCT|8-10", "", ""] },
      { w: "Từ Tuần 6", d: ["Theo PPCT|8-10", "Theo PPCT|8-10", "Theo PPCT|8-10", "Theo PPCT|8-10", "", "", ""] },
      { w: "Từ Tuần 7", d: ["Theo PPCT|8-10", "Theo PPCT|8-10", "Theo PPCT|8-10", "Theo PPCT|8-10", "Theo PPCT|8-10", "", ""] },
      { w: "Tuần 8-9", d: ["Theo PPCT|8-10", "Theo PPCT|8-10", "Theo PPCT|8-10", "Theo PPCT|8-10", "Theo PPCT|8-10", "Theo PPCT|8-10", ""] },
      { w: "Từ Tuần 10", d: ["Theo PPCT|8-10", "Theo PPCT|8-10", "Theo PPCT|8-10", "Theo PPCT|8-10", "", "", ""] }
    ];
    const wRows = weeks.map(wk => `<tr>${wk.d.map(c => { const [nd, sg] = c ? c.split("|") : ["", ""]; return `<td style="text-align:center;">${esc(nd)}</td><td style="text-align:center;">${esc(sg)}</td>`; }).join("")}<td style="text-align:center;font-weight:bold;">${esc(wk.w)}</td></tr>`).join("");

    const dLineTkb = mkDateLine(settings, lop, "tkb_lop", lop.ngayTKB);
    return `
      ${window.GDNN_DOCS.headerND30(settings, "", dLineTkb)}
      <h2 style="font-size:14pt;font-weight:bold;">THỜI KHÓA BIỂU</h2>
      <div style="text-align:center;font-weight:bold;">LỚP ${esc(String(lop.trinhDo || (lop.heDaoTao === "thuong_xuyen" ? "Đào tạo thường xuyên" : "Sơ cấp")).toUpperCase())} NGHỀ ${esc(String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase())}</div>
      <div style="text-align:center;font-weight:bold;">MÃ LỚP: ${esc(lop.maLop)} – KHÓA: ${esc(lop.khoaHoc)}</div>
      <div style="text-align:center;font-style:italic;">Thời gian: Áp dụng từ ngày: ${esc(fmtVN(lop.ngayKhaiGiang))} đến ngày ${esc(fmtVN(lop.ngayBeGiang))}</div>
      <div style="text-align:center;font-style:italic;margin-bottom:8pt;">Địa điểm: ${esc(lop.diaDiem)}</div>
      <table style="font-size:10pt;">
        <thead>
          <tr><th colspan="2">Thứ 2</th><th colspan="2">Thứ 3</th><th colspan="2">Thứ 4</th><th colspan="2">Thứ 5</th><th colspan="2">Thứ 6</th><th colspan="2">Thứ 7</th><th colspan="2">Chủ nhật</th><th rowspan="2">Tuần</th></tr>
          <tr><th>Nội dung</th><th>Số giờ</th><th>Nội dung</th><th>Số giờ</th><th>Nội dung</th><th>Số giờ</th><th>Nội dung</th><th>Số giờ</th><th>Nội dung</th><th>Số giờ</th><th>Nội dung</th><th>Số giờ</th><th>Nội dung</th><th>Số giờ</th></tr>
        </thead>
        <tbody>${wRows}</tbody>
      </table>
      <p style="margin-top:6pt;font-style:italic;"><b>*Ghi chú:</b><br/>- Lớp học lý thuyết (≤45 HV), thực hành/tích hợp (≤25 HV), nghề nặng nhọc/độc hại (≤15 HV, vượt tối đa 10%); Giờ dạy trong khung 06–22 giờ, không quá 08 giờ/ngày và 40 giờ/tuần (TT 79/2026);<br/>- Thời khóa biểu có thể thay đổi tùy theo thời điểm.</p>
      <table class="no-border" style="margin-top:12pt;text-align:center;">
        <tr><td style="width:55%;"></td><td style="width:45%;"><b>KT. GIÁM ĐỐC<br/>PHÓ GIÁM ĐỐC</b>${SIG_GAP_4}<b>${esc(settings.phoGiamDoc)}</b></td></tr>
      </table>

      ${PB}
      ${window.GDNN_DOCS.headerND30(settings, "", dLineTkb)}
      <h2 style="font-size:14pt;font-weight:bold;">THỜI KHÓA BIỂU (LƯU SỔ LÊN LỚP)</h2>
      <div style="text-align:center;font-weight:bold;">LỚP ${esc(String(lop.trinhDo || (lop.heDaoTao === "thuong_xuyen" ? "Đào tạo thường xuyên" : "Sơ cấp")).toUpperCase())} NGHỀ ${esc(String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase())} — MÃ LỚP: ${esc(lop.maLop)}</div>
      <div style="text-align:center;font-style:italic;margin-bottom:8pt;">Thời gian: Từ ngày ${esc(fmtVN(lop.ngayKhaiGiang))} đến ngày ${esc(fmtVN(lop.ngayBeGiang))} — Địa điểm: ${esc(lop.diaDiem)}</div>
      <table style="font-size:10.5pt;text-align:center;">
        <thead><tr><th>Buổi</th><th>Thời gian</th><th>Thứ 2</th><th>Thứ 3</th><th>Thứ 4</th><th>Thứ 5</th><th>Thứ 6</th><th>Thứ 7</th><th>Chủ nhật</th></tr></thead>
        <tbody>
          <tr style="height:44pt;"><td><b>Sáng</b></td><td>7h30 – 11h30</td><td>Theo PPCT<br/>(4 giờ)</td><td>Theo PPCT<br/>(4 giờ)</td><td>Theo PPCT<br/>(4 giờ)</td><td>Theo PPCT<br/>(4 giờ)</td><td>Theo PPCT<br/>(4 giờ)</td><td>Theo PPCT<br/>(4 giờ)</td><td>Theo PPCT<br/>(4 giờ)</td></tr>
          <tr style="height:44pt;"><td><b>Chiều</b></td><td>13h30 – 17h30</td><td>Theo PPCT<br/>(4 giờ)</td><td>Theo PPCT<br/>(4 giờ)</td><td>Theo PPCT<br/>(4 giờ)</td><td>Theo PPCT<br/>(4 giờ)</td><td>Theo PPCT<br/>(4 giờ)</td><td>Theo PPCT<br/>(4 giờ)</td><td>Theo PPCT<br/>(4 giờ)</td></tr>
        </tbody>
      </table>
      <table class="no-border" style="margin-top:14pt;text-align:center;">
        <tr><td style="width:55%;"></td><td style="width:45%;"><b>KT. GIÁM ĐỐC<br/>PHÓ GIÁM ĐỐC</b>${SIG_GAP_4}<b>${esc(settings.phoGiamDoc)}</b></td></tr>
      </table>`;
  }

  // SỔ 7: SỔ LÊN LỚP — ĐỦ 10 PHẦN NGUYÊN BẢN (~44 TRANG)
  function buildBook7SoLenLopHtml(settings, lop, students) {
    const months = getStudyMonths(lop);
    const dayMap = getDaySetByMonth();
    const sched = getSchedule60().filter(r => !r.isMod);
    const khDays = Number(lop.soNgayKeHoach || 60);

    const coverHtml = renderBookCoverFrame(
      settings, "SỔ LÊN LỚP",
      `<b>Lớp:</b> ${esc(lop.maLop)}<br/><b>Trình độ:</b> ${esc(String(lop.trinhDo || (lop.heDaoTao === "thuong_xuyen" ? "Đào tạo thường xuyên" : "Sơ cấp")).toUpperCase())}<br/><b>Nghề:</b> ${esc(String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase())}<br/><b>Khóa:</b> ${esc(lop.khoaHoc)}`,
      `Năm học: 2026`
    );

    const tocHtml = `${PB}
      <h2 style="font-size:15pt;font-weight:bold;margin:10pt 0 12pt 0;">MỤC LỤC SỔ LÊN LỚP</h2>
      <table style="font-size:12pt;">
        <thead><tr><th style="width:12%;">Số TT</th><th>Nội dung</th><th style="width:18%;">Trang</th></tr></thead>
        <tbody>
          <tr><td style="text-align:center;">1</td><td>Danh sách giáo viên</td><td style="text-align:center;">3</td></tr>
          <tr><td style="text-align:center;">2</td><td>Thời khóa biểu</td><td style="text-align:center;">4–8</td></tr>
          <tr><td style="text-align:center;">3</td><td>Theo dõi ngày học tập</td><td style="text-align:center;">9–16</td></tr>
          <tr><td style="text-align:center;">4</td><td>Bảng ghi tóm tắt nội dung</td><td style="text-align:center;">17–26</td></tr>
          <tr><td style="text-align:center;">5</td><td>Bảng ghi điểm</td><td style="text-align:center;">27–36</td></tr>
          <tr><td style="text-align:center;">6</td><td>Xếp loại kết quả rèn luyện</td><td style="text-align:center;">37–38</td></tr>
          <tr><td style="text-align:center;">7</td><td>Tổng hợp kết quả học tập</td><td style="text-align:center;">39–40</td></tr>
          <tr><td style="text-align:center;">8</td><td>Tổng hợp đánh giá cuối năm - cuối khóa</td><td style="text-align:center;">41–42</td></tr>
          <tr><td style="text-align:center;">9</td><td>Kiểm tra tình hình dạy học</td><td style="text-align:center;">43</td></tr>
          <tr><td style="text-align:center;">10</td><td>Hướng dẫn sử dụng</td><td style="text-align:center;">44</td></tr>
        </tbody>
      </table>`;

    const sec1Html = `${PB}
      <h2 style="font-size:14pt;font-weight:bold;margin-bottom:8pt;">1. DANH SÁCH GIÁO VIÊN GIẢNG DẠY</h2>
      <table style="font-size:11.5pt;margin-bottom:14pt;">
        <thead><tr><th style="width:8%;">TT</th><th style="width:30%;">Họ và tên giáo viên</th><th>Giảng dạy mô-đun</th><th style="width:18%;">Số tiết giảng dạy</th></tr></thead>
        <tbody>
          <tr><td style="text-align:center;">01</td><td>${esc(lop.giaoVienCN)}</td><td>Mô đun 1: An toàn lao động, an ninh mạng</td><td style="text-align:center;">47</td></tr>
          <tr><td style="text-align:center;">02</td><td>${esc(lop.giaoVienCN)}</td><td>Mô đun 2: Tìm hiểu CNTT, sử dụng máy tính cơ bản</td><td style="text-align:center;">30</td></tr>
          <tr><td style="text-align:center;">03</td><td>${esc(lop.giaoVienCN)}</td><td>Mô đun 3: Xử lý văn bản và bảng tính cơ bản</td><td style="text-align:center;">107</td></tr>
          <tr><td style="text-align:center;">04</td><td>${esc(lop.giaoVienCN)}</td><td>Mô đun 4: Sử dụng trình chiếu cơ bản</td><td style="text-align:center;">47</td></tr>
          <tr><td style="text-align:center;">05</td><td>${esc(lop.giaoVienCN)}</td><td>Mô đun 5: Sử dụng Internet và lập trang điện tử</td><td style="text-align:center;">60</td></tr>
          <tr><td style="text-align:center;">06</td><td>${esc(lop.giaoVienCN)}</td><td>Chủ nhiệm lớp</td><td style="text-align:center;">65</td></tr>
          <tr style="font-weight:bold;"><td colspan="3" style="text-align:center;">Tổng (${esc(lop.giaoVienCN)})</td><td style="text-align:center;">356</td></tr>
          ${lop.giaoVienPhu ? `<tr><td style="text-align:center;">07</td><td>${esc(lop.giaoVienPhu)}</td><td>Giảng dạy thực hành MĐ 1–5</td><td style="text-align:center;">274</td></tr>
          <tr style="font-weight:bold;"><td colspan="3" style="text-align:center;">Tổng toàn lớp</td><td style="text-align:center;">630</td></tr>` : ""}
        </tbody>
      </table>
      <table style="font-size:11.5pt;">
        <thead><tr><th style="width:8%;">TT</th><th style="width:36%;">Giáo viên chủ nhiệm</th><th style="width:24%;">Sđt</th><th>Ghi chú</th></tr></thead>
        <tbody>
          <tr><td style="text-align:center;">1</td><td><b>${esc(lop.giaoVienCN)}</b></td><td style="text-align:center;">0567477477</td><td></td></tr>
          <tr style="height:22pt;"><td style="text-align:center;">2</td><td></td><td></td><td></td></tr>
        </tbody>
      </table>`;

    const sec2Html = months.map(mo => {
      const emptyRows = Array.from({ length: 6 }, () => `<tr>${Array.from({ length: 7 }, () => `<td></td><td style="font-size:8.5pt;text-align:center;">Từ....<br/>đến....</td>`).join("")}</tr>`).join("");
      return `${PB}
        <p style="font-weight:bold;font-size:12.5pt;">2. Thời khóa biểu &nbsp;&nbsp; <i>(Thực hiện từ ngày 01 tháng ${mo.m} năm ${mo.y} đến ngày ${mo.lastDay} tháng ${mo.m} năm ${mo.y})</i></p>
        <table style="font-size:9.5pt;">
          <thead>
            <tr><th colspan="2">Thứ 2</th><th colspan="2">Thứ 3</th><th colspan="2">Thứ 4</th><th colspan="2">Thứ 5</th><th colspan="2">Thứ 6</th><th colspan="2">Thứ 7</th><th colspan="2">Chủ nhật</th></tr>
            <tr><th>ND</th><th>T/gian</th><th>ND</th><th>T/gian</th><th>ND</th><th>T/gian</th><th>ND</th><th>T/gian</th><th>ND</th><th>T/gian</th><th>ND</th><th>T/gian</th><th>ND</th><th>T/gian</th></tr>
          </thead>
          <tbody>${emptyRows}</tbody>
        </table>`;
    }).join("") + `
      <table class="no-border" style="margin-top:16pt;text-align:center;">
        <tr><td style="width:52%;"></td><td style="width:48%;"><b>QUẢN LÝ ĐÀO TẠO<br/>PHÓ GIÁM ĐỐC</b><br/><i>(Ký tên, đóng dấu, ghi rõ họ tên)</i>${SIG_GAP_4}<b>${esc(settings.phoGiamDoc)}</b></td></tr>
      </table>`;

    const sec3Html = months.map(mo => {
      const dayHdr = Array.from({ length: 31 }, (_, i) => `<th style="padding:1.5pt;font-size:7.5pt;width:14pt;">${i + 1}</th>`).join("");
      const stRows = students.map((s, i) => {
        const dayCells = Array.from({ length: 31 }, () => `<td style="padding:1pt;text-align:center;font-size:7.5pt;"></td>`).join("");
        return `<tr><td style="text-align:center;font-size:8pt;">${i + 1}</td><td style="font-size:8.5pt;white-space:nowrap;">${esc(s.hoTen)}</td>${dayCells}<td style="text-align:center;font-size:8pt;">0</td><td style="text-align:center;font-size:8pt;">0</td><td></td></tr>`;
      }).join("");
      const blank31 = Array.from({ length: 31 }, () => `<td></td>`).join("");
      return `${PB}
        <h3 style="font-size:13pt;font-weight:bold;margin-bottom:2pt;">3. THEO DÕI NGÀY HỌC TẬP — THÁNG ${mo.m} NĂM ${mo.y}</h3>
        <table style="font-size:8.5pt;">
          <thead>
            <tr><th rowspan="2">TT</th><th rowspan="2">Họ và tên</th><th colspan="31">Ngày</th><th rowspan="2">Nghỉ P</th><th rowspan="2">Nghỉ K</th><th rowspan="2">Ghi chú</th></tr>
            <tr>${dayHdr}</tr>
          </thead>
          <tbody>
            ${stRows}
            <tr style="font-weight:bold;"><td rowspan="3" style="text-align:center;">Cộng</td><td>Ngày học</td>${blank31}<td></td><td></td><td></td></tr>
            <tr style="font-weight:bold;"><td>Có phép</td>${blank31}<td></td><td></td><td></td></tr>
            <tr style="font-weight:bold;"><td>Không phép</td>${blank31}<td></td><td></td><td></td></tr>
          </tbody>
        </table>`;
    }).join("");

    const sec4Html = MODULES_META.map(m => {
      const mSessions = sched.filter(r => r.mod === m.num);
      const rows = mSessions.map(r => `<tr>
        <td style="text-align:center;white-space:nowrap;">${esc(r.curDate)}</td>
        <td style="text-align:center;">${r.lt || ""}</td>
        <td style="text-align:center;">${(r.th1 || 0) || ""}</td>
        <td style="text-align:center;">${(r.dk1 || 0) + (r.ktmd || 0) || ""}</td>
        <td>${esc(r.content)}</td>
        <td style="text-align:center;">0</td><td></td>
      </tr>`).join("");
      const padEmpty = Array.from({ length: Math.max(2, 12 - mSessions.length) }, () => `<tr style="height:20pt;"><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join("");
      return `${PB}
        <h3 style="font-size:13pt;font-weight:bold;">4. BẢNG TÓM TẮT NỘI DUNG</h3>
        <p><b>Họ và tên giáo viên:</b> ${esc(lop.giaoVienCN)}<br/><b>Mô-đun ${m.num}: ${esc(m.ten)}</b></p>
        <table style="font-size:10pt;">
          <thead>
            <tr><th rowspan="2" style="width:12%;">Ngày lên lớp</th><th colspan="3">Số giờ</th><th rowspan="2">Tóm tắt nội dung bài dạy, kiểm tra</th><th rowspan="2" style="width:10%;">Số HS vắng mặt</th><th rowspan="2" style="width:12%;">Chữ ký giáo viên</th></tr>
            <tr><th style="width:7%;">LT</th><th style="width:7%;">TH</th><th style="width:7%;">KT</th></tr>
          </thead>
          <tbody>${rows}${padEmpty}</tbody>
        </table>`;
    }).join("");

    const sec5Html = MODULES_META.map((m, mi) => {
      const sRows = students.map((s, idx) => {
        const md = (s.diemModules && s.diemModules[mi]) || { tx1: 7, tx2: 7, dk1: 7, dk2: 7, ktkt: 7, tk: 7 };
        const tk = window.GDNN_WORKFLOW.calcModuleScore(md);
        return `<tr>
          <td style="text-align:center;">${idx + 1}</td><td>${esc(s.hoTen)}</td>
          <td style="text-align:center;">${md.tx1 ?? tk}</td><td style="text-align:center;">${md.tx2 ?? tk}</td>
          <td style="text-align:center;">${md.dk1 ?? tk}</td><td style="text-align:center;">${md.dk2 ?? tk}</td>
          <td style="text-align:center;">${md.ktkt ?? tk}</td>
          <td style="text-align:center;font-weight:bold;">${tk.toFixed(1)}</td><td></td>
        </tr>`;
      }).join("");
      return `${PB}
        <h3 style="font-size:13pt;font-weight:bold;">5. BẢNG GHI ĐIỂM</h3>
        <p style="font-weight:bold;">Mô-đun ${m.num}: ${esc(m.ten)}</p>
        <table style="font-size:10pt;">
          <thead>
            <tr><th rowspan="3" style="width:6%;">Số TT</th><th rowspan="3">Họ và tên học viên</th><th colspan="5">Ngày kiểm tra</th><th rowspan="3" style="width:11%;">Điểm tổng kết mô-đun</th><th rowspan="3" style="width:10%;">Ghi chú</th></tr>
            <tr><th colspan="2">Điểm KTTX</th><th colspan="2">Điểm KTĐK</th><th rowspan="2">Điểm KTKT mô-đun</th></tr>
            <tr><th>Lần 1</th><th>Lần 2</th><th>TH 1</th><th>TH 2</th></tr>
          </thead>
          <tbody>${sRows}</tbody>
        </table>
        <p style="font-style:italic;font-size:10.5pt;margin-top:4pt;">Ghi chú: Mỗi mô đun mở 1 trang để ghi điểm của học sinh.</p>`;
    }).join("");

    const levelsRL = ["Xuất sắc", "Tốt", "Khá", "TB khá", "Trung bình", "Yếu", "Kém"];
    const sec6Html = `${PB}
      <h3 style="font-size:13.5pt;font-weight:bold;">6. XẾP LOẠI KẾT QUẢ RÈN LUYỆN</h3>
      <p>Kỳ học (đợt học): Toàn khóa (${esc(lop.khoaHoc)})</p>
      <table style="font-size:10pt;">
        <thead>
          <tr><th rowspan="2" style="width:6%;">Số TT</th><th rowspan="2">Họ và tên học viên</th><th rowspan="2" style="width:22%;">Nhận xét tóm tắt</th><th colspan="7">Xếp loại</th></tr>
          <tr>${levelsRL.map(lv => `<th style="width:7%;font-size:9pt;">${lv}</th>`).join("")}</tr>
        </thead>
        <tbody>
          ${students.map((s, i) => {
            const r = window.GDNN_WORKFLOW.calcStudentCourseResult(s);
            return `<tr><td style="text-align:center;">${i + 1}</td><td>${esc(s.hoTen)}</td><td>Chấp hành tốt nội quy lớp học</td>${levelsRL.map(lv => `<td style="text-align:center;font-weight:bold;">${r.xepLoaiRL === lv ? "X" : ""}</td>`).join("")}</tr>`;
          }).join("")}
        </tbody>
      </table>`;

    const sec7Html = `${PB}
      <h3 style="font-size:13.5pt;font-weight:bold;">7. TỔNG HỢP KẾT QUẢ HỌC TẬP</h3>
      <table style="font-size:10pt;">
        <thead>
          <tr><th rowspan="3" style="width:6%;">Số TT</th><th rowspan="3">Họ và tên học viên</th><th colspan="5">Kết quả học tập mô - đun</th><th rowspan="3" style="width:14%;">Mô-đun phải học lại</th></tr>
          <tr>${MODULES_META.map(m => `<th>Tên MĐ: ${m.roman}<br/>Hệ số: ${m.tc}</th>`).join("")}</tr>
          <tr>${MODULES_META.map(() => `<th>Điểm MĐ</th>`).join("")}</tr>
        </thead>
        <tbody>
          ${students.map((s, i) => {
            const r = window.GDNN_WORKFLOW.calcStudentCourseResult(s);
            const ms = r.moduleScores || [];
            return `<tr><td style="text-align:center;">${i + 1}</td><td>${esc(s.hoTen)}</td>${[0,1,2,3,4].map(k => `<td style="text-align:center;">${ms[k] !== undefined ? Number(ms[k]).toFixed(1) : ""}</td>`).join("")}<td style="text-align:center;">${r.dat ? "Không" : "Có"}</td></tr>`;
          }).join("")}
        </tbody>
      </table>`;

    const sec8Html = `${PB}
      <h3 style="font-size:13.5pt;font-weight:bold;">8. TỔNG HỢP ĐÁNH GIÁ CUỐI KHÓA</h3>
      <table style="font-size:10pt;">
        <thead>
          <tr><th rowspan="2" style="width:6%;">Số TT</th><th rowspan="2">Họ và tên học viên</th><th colspan="3">Số giờ nghỉ học</th><th rowspan="2">Điểm TB chung</th><th rowspan="2">Kết quả rèn luyện</th><th rowspan="2">Mô-đun phải học lại</th><th rowspan="2">Ghi chú</th></tr>
          <tr><th>Tổng số</th><th>Có phép</th><th>Không phép</th></tr>
        </thead>
        <tbody>
          ${students.map((s, i) => {
            const r = window.GDNN_WORKFLOW.calcStudentCourseResult(s);
            const nghiGio = Math.max(0, khDays - Number(s.soNgayThucHoc || 0)) * 4;
            return `<tr><td style="text-align:center;">${i + 1}</td><td>${esc(s.hoTen)}</td><td style="text-align:center;">${nghiGio}</td><td style="text-align:center;">${nghiGio}</td><td style="text-align:center;">0</td><td style="text-align:center;font-weight:bold;">${r.dtbDisplay}</td><td style="text-align:center;">${esc(r.xepLoaiRL)}</td><td style="text-align:center;">${r.dat ? "Không" : "Có"}</td><td>${esc(r.xepLoai)}</td></tr>`;
          }).join("")}
        </tbody>
      </table>`;

    const sec9_10Html = `${PB}
      <h3 style="font-size:13.5pt;font-weight:bold;">9. KIỂM TRA TÌNH HÌNH DẠY HỌC</h3>
      <table style="font-size:10.5pt;">
        <thead><tr><th>Số TT</th><th>Thời gian kiểm tra</th><th>Thành phần đoàn kiểm tra</th><th>Nội dung kiểm tra</th><th>Kết quả kiểm tra</th><th>Kiến nghị / yêu cầu của đoàn kiểm tra</th><th>Ghi chú</th></tr></thead>
        <tbody>${Array.from({ length: 10 }, (_, i) => `<tr style="height:26pt;"><td style="text-align:center;">${i + 1}</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join("")}</tbody>
      </table>
      ${PB}
      <h3 style="font-size:14pt;font-weight:bold;">10. HƯỚNG DẪN SỬ DỤNG</h3>
      <p class="indent">Sổ lên lớp dùng để theo dõi toàn bộ quá trình học tập và kết quả học tập của học sinh và giảng dạy của giáo viên trong toàn khóa học. Sổ được đặt tại Phòng đào tạo hoặc bộ phận phụ trách đào tạo (gọi chung là phòng đào tạo). Phòng đào tạo quy định hình thức nhận sổ trước khi lên lớp và trả sổ sau khi kết thúc ngày học đối với người giáo viên sử dụng.</p>
      <p><b>Phương pháp ghi sổ:</b></p>
      <p>1. Danh sách giáo viên giảng dạy và thời khóa biểu do Phòng đào tạo ghi trong một khóa học.</p>
      <p>2. Theo dõi ngày học tập của học sinh:<br/>
      - Học sinh có mặt: Để trống<br/>
      - Học sinh vắng mặt: Vắng mặt có lý do ghi <b>P</b>; Vắng mặt không lý do ghi <b>K</b><br/>
      - Không có lịch học: để trống. Trong thời gian học sinh nghỉ một số giờ học trong ngày thì giáo viên ghi số giờ nghỉ của học sinh.</p>
      <p>3. Điểm ghi trong sổ là điểm kiểm tra thường xuyên, kiểm tra định kỳ, điểm kiểm tra kết thúc mô-đun và điểm mô-đun.</p>`;

    const gvSignEnd = `<table class="no-border" style="margin-top:14pt;text-align:center;"><tr><td style="width:55%;"></td><td style="width:45%;"><b>GIÁO VIÊN CHỦ NHIỆM</b><!--GV_SIG_SLOT-->${SIG_GAP_4}<b>${esc(lop.giaoVienCN || settings.giaoVienMacDinh)}</b></td></tr></table>`;
    return coverHtml + tocHtml + sec1Html + sec2Html + sec3Html + sec4Html + sec5Html + sec6Html + sec7Html + sec8Html + gvSignEnd + sec9_10Html;
  }

  // SỔ 8: SỔ TAY GIÁO VIÊN — ĐỦ 6 PHẦN NGUYÊN BẢN (~29 TRANG)
  function buildBook8SoTayGVHtml(settings, lop, students) {
    const khDays = Number(lop.soNgayKeHoach || 60);
    const coverHtml = renderBookCoverFrame(
      settings, "SỔ TAY GIÁO VIÊN",
      `<b>Môn học/Mô - đun:</b> MĐ1 ; MĐ2 ; MĐ3 ; MĐ4 ; MĐ5<br/><b>Lớp:</b> ${esc(lop.maLop)}<br/><b>Nghề:</b> ${esc(String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase())}<br/><b>Họ và tên giáo viên:</b> ${esc((lop.giaoVienCN || "").toUpperCase())}<br/><b>Khóa:</b> ${esc(lop.khoaHoc)}`,
      `Năm: 2026`
    );

    const tocHtml = `${PB}
      <h2 style="font-size:15pt;font-weight:bold;margin:10pt 0 12pt 0;">MỤC LỤC SỔ TAY GIÁO VIÊN</h2>
      <table style="font-size:12pt;">
        <thead><tr><th style="width:12%;">Số TT</th><th>Nội dung</th><th style="width:18%;">Trang</th></tr></thead>
        <tbody>
          <tr><td style="text-align:center;">1</td><td>Thông tin về lớp học</td><td style="text-align:center;">3</td></tr>
          <tr><td style="text-align:center;">2</td><td>Kết quả học tập (MĐ 1 → MĐ 5)</td><td style="text-align:center;">4–13</td></tr>
          <tr><td style="text-align:center;">3</td><td>Số giờ nghỉ học mô - đun (MĐ I → MĐ V)</td><td style="text-align:center;">14–23</td></tr>
          <tr><td style="text-align:center;">4</td><td>Quản lý học viên cá biệt</td><td style="text-align:center;">24–28</td></tr>
          <tr><td style="text-align:center;">5</td><td>Đánh giá quá trình giảng dạy mô - đun</td><td style="text-align:center;">24–28</td></tr>
          <tr><td style="text-align:center;">6</td><td>Hướng dẫn sử dụng</td><td style="text-align:center;">29</td></tr>
        </tbody>
      </table>`;

    const sec1Html = `${PB}
      <h2 style="font-size:14pt;font-weight:bold;margin-bottom:10pt;">I. THÔNG TIN VỀ KHÓA HỌC/LỚP HỌC</h2>
      <p><b>1. Nghề đào tạo:</b> ${esc(lop.tenNgheVN)}</p>
      <p><b>2. Trình độ đào tạo:</b> ${esc(lop.trinhDo)}</p>
      <p><b>3. Trình độ đầu vào và hình thức đánh giá đầu vào:</b><br/>
      - Trình độ đầu vào: Học viên có trình độ học vấn từ lớp 5 trở lên có sức khỏe phù hợp với nghề.<br/>
      - Hình thức đánh giá đầu vào: Tuyển sinh.</p>
      <p><b>4. Quyết định thành lập lớp học:</b> Số ${esc(lop.soQDMoLop)} của Giám đốc ${esc(settings.tenDonVi)}.</p>
      <p><b>5. Tổ chức lớp học:</b><br/>
      a) Sĩ số lớp học: <b>${students.length} Học viên</b><br/>
      b) Bộ máy quản lý lớp:<br/>
      - Giáo viên chủ nhiệm: <b>${esc(lop.giaoVienCN)}</b><br/>
      - Lớp trưởng: <b>${students[7] ? esc(students[7].hoTen) : (students[0] ? esc(students[0].hoTen) : "...................................")}</b><br/>
      - Lớp phó: <b>${students[2] ? esc(students[2].hoTen) : (students[1] ? esc(students[1].hoTen) : "...................................")}</b><br/>
      - Các tổ trưởng:<br/>
      &nbsp;&nbsp;+ Tổ 1: <b>${students[5] ? esc(students[5].hoTen) : "..................................."}</b><br/>
      &nbsp;&nbsp;+ Tổ 2: <b>${students[21] ? esc(students[21].hoTen) : "..................................."}</b><br/>
      c) Phương thức tổ chức đào tạo: <b>Tích hợp</b><br/>
      - Lý thuyết tập trung<br/>
      - Thực hành cá nhân thực hiện</p>`;

    const sec2Html = MODULES_META.map((m, mi) => {
      const sRows = students.map((s, idx) => {
        const md = (s.diemModules && s.diemModules[mi]) || { tx1: 7, tx2: 7, dk1: 7, dk2: 7, ktkt: 7, tk: 7 };
        const tk = window.GDNN_WORKFLOW.calcModuleScore(md);
        return `<tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td>${esc(s.hoDem)}</td><td>${esc(s.ten)}</td>
          <td style="text-align:center;">${md.tx1 ?? tk} ; ${md.tx2 ?? tk} ; ${md.dk1 ?? tk} ; ${md.dk2 ?? tk}</td>
          <td style="text-align:center;">${md.ktkt ?? tk}</td><td></td>
          <td style="text-align:center;font-weight:bold;">${tk.toFixed(1)}</td>
        </tr>`;
      }).join("");
      return `${PB}
        <h3 style="font-size:13.5pt;font-weight:bold;">II. KẾT QUẢ HỌC TẬP</h3>
        <p style="font-weight:bold;">Mô – đun/Môn học (${m.ma}): ${esc(m.tenThuong)}</p>
        <table style="font-size:10.5pt;">
          <thead>
            <tr><th rowspan="2" style="width:7%;">Số TT</th><th rowspan="2" colspan="2">Họ và tên học viên</th><th rowspan="2" style="width:26%;">Điểm KTTX và điểm KTĐK mô - đun</th><th colspan="2">Điểm KTKT mô - đun</th><th rowspan="2" style="width:12%;">Điểm mô - đun</th></tr>
            <tr><th style="width:10%;">Lần 1</th><th style="width:10%;">Lần 2</th></tr>
          </thead>
          <tbody>${sRows}</tbody>
        </table>`;
    }).join("");

    const sec3Html = MODULES_META.map((m, mi) => {
      const sRows = students.map((s, idx) => {
        const totalNghiGio = Math.max(0, khDays - Number(s.soNgayThucHoc || 0)) * 4;
        const perMod = mi === 0 ? totalNghiGio : 0;
        const empty11 = Array.from({ length: 11 }, () => `<td></td>`).join("");
        return `<tr><td style="text-align:center;">${idx + 1}</td><td>${esc(s.hoDem)}</td><td>${esc(s.ten)}</td>${empty11}<td style="text-align:center;">${perMod || 0}</td></tr>`;
      }).join("");
      const hdr11 = Array.from({ length: 11 }, (_, i) => `<th style="width:4.5%;font-size:8.5pt;">N${i + 1}</th>`).join("");
      return `${PB}
        <h3 style="font-size:13.5pt;font-weight:bold;">III. TỔNG HỢP SỐ GIỜ NGHỈ HỌC MÔ – ĐUN: ${m.roman}</h3>
        <p style="font-style:italic;margin-bottom:4pt;">(${esc(m.tenThuong)})</p>
        <table style="font-size:10pt;">
          <thead>
            <tr><th rowspan="2" style="width:6%;">Số TT</th><th rowspan="2" colspan="2">Họ và tên học viên</th><th colspan="11">Kỳ học (đợt học) / Ngày</th><th rowspan="2" style="width:9%;">Tổng số</th></tr>
            <tr>${hdr11}</tr>
          </thead>
          <tbody>${sRows}</tbody>
        </table>`;
    }).join("");

    const dotsBlock = Array.from({ length: 7 }, () => `<p style="margin:6pt 0;">................................................................................................................................................</p>`).join("");
    const sec4_5Html = MODULES_META.map(m => `${PB}
      <h3 style="font-size:13.5pt;font-weight:bold;">IV. QUẢN LÝ HỌC VIÊN CÁ BIỆT (MÔ – ĐUN ${m.num})</h3>
      <p style="font-style:italic;text-align:center;">(Tên học sinh, đặc điểm, hình thức quản lý giáo dục, đánh giá phát triển)</p>
      ${dotsBlock}
      <h3 style="font-size:13.5pt;font-weight:bold;margin-top:16pt;">V. ĐÁNH GIÁ QUÁ TRÌNH GIẢNG DẠY MÔ – ĐUN ${m.num}: ${esc(m.ten)}</h3>
      <p style="font-style:italic;text-align:center;">(Đánh giá chung quá trình tổ chức đào tạo, quản lý lớp học và kết quả học tập của lớp học, kinh nghiệm giảng dạy mô-đun)</p>
      ${dotsBlock}`).join("");

    const sec6Html = `${PB}
      <h3 style="font-size:14pt;font-weight:bold;">VI. HƯỚNG DẪN SỬ DỤNG</h3>
      <p class="indent">Sổ tay giáo viên là sổ ghi chép của giáo viên trong quá trình quản lý giảng dạy trên lớp học. Nội dung phản ánh kế hoạch học tập và các quá trình diễn ra trong triển khai kế hoạch học tập mô-đun mà giáo viên tham gia giảng dạy.</p>
      <p><b>Phương pháp ghi:</b></p>
      <p>1. Thông tin lớp học và thời khóa biểu được xác định khi bắt đầu tổ chức giảng dạy mô-đun.<br/>
      - Trình độ đầu vào: ghi yêu cầu trình độ đầu vào quy định chung của học sinh tham gia học tập mô-đun hoặc yêu cầu các mô-đun học sinh phải học trước khi vào học mô-đun.<br/>
      - Hình thức đánh giá đầu vào là hình thức tuyển sinh hoặc đánh giá kết quả các mô-đun học sinh đã học làm tiền đề cho việc học tập mô-đun.<br/>
      - Phương thức tổ chức đào tạo: ghi những nét cơ bản của phương thức tổ chức lớp học, phương pháp giảng dạy và đánh giá kết quả học tập trong giảng dạy mô-đun.</p>
      <p>2. Kết quả học tập: ghi kết quả kiểm tra định kỳ, kiểm tra kết thúc mô-đun.</p>
      <p>3. Theo dõi giờ lên lớp của học sinh.</p>
      <p>4. Ghi về học sinh cá biệt.</p>
      <p>5. Đánh giá quá trình giảng dạy mô-đun: ghi đặc điểm chung các hoạt động của lớp học, các phương thức tổ chức đào tạo đã đưa ra, đánh giá tác động của từng phương thức tổ chức đào tạo, nội dung đào tạo và kết quả học tập chung của lớp học.</p>`;

    const gvSignEnd = `<table class="no-border" style="margin-top:14pt;text-align:center;"><tr><td style="width:55%;"></td><td style="width:45%;"><b>GIÁO VIÊN GIẢNG DẠY</b><!--GV_SIG_SLOT-->${SIG_GAP_4}<b>${esc(lop.giaoVienCN || settings.giaoVienMacDinh)}</b></td></tr></table>`;
    return coverHtml + tocHtml + sec1Html + sec2Html + sec3Html + sec4_5Html + gvSignEnd + sec6Html;
  }

  // SỔ 9: SỔ QUẢN LÝ HỌC VIÊN (MẪU SỐ 10 TT 42)
  function buildBook9SoQLHVHtml(settings, lop, students) {
    const coverHtml = renderBookCoverFrame(
      settings, "SỔ QUẢN LÝ HỌC VIÊN",
      `<b>Trình độ đào tạo:</b> ${esc(lop.trinhDo)}<br/><b>Lớp:</b> ${esc(lop.maLop)}<br/><b>Nghề:</b> ${esc(lop.tenNgheVN)}<br/><b>Quyển số:</b> 01/${esc(lop.maLop)}`,
      `Năm học: 2026`
    );
    const certPage = `${PB}
      <h2 style="font-size:14pt;font-weight:bold;margin-bottom:14pt;">TRANG CHỨNG NHẬN SỔ QUẢN LÝ HỌC VIÊN (CHUẨN THÔNG TƯ 79/2026/TT-BGDĐT)</h2>
      <table style="font-size:12pt;">
        <tr>
          <td style="width:50%;padding:12pt;">
            <div style="text-align:center;font-weight:bold;margin-bottom:8pt;">CHỨNG NHẬN MỞ SỔ</div>
            Sổ quản lý học sinh này có: <b>${students.length + 2}</b> trang<br/>
            Đánh số trang từ số: <b>01</b> đến số: <b>${students.length}</b><br/>
            Mở sổ ngày: ...... tháng ...... năm 2026<br/>
            <div style="text-align:center;margin-top:14pt;"><b>GIÁM ĐỐC</b><br/><i>(Ký tên, đóng dấu)</i>${SIG_GAP_4}<b>${esc(settings.giamDoc)}</b></div>
          </td>
          <td style="width:50%;padding:12pt;">
            <div style="text-align:center;font-weight:bold;margin-bottom:8pt;">CHỨNG NHẬN KHÓA SỔ</div>
            Số thứ tự đăng ký từ số: <b>${students[0]?esc(students[0].sbd):"01"}</b><br/>
            Đến số: <b>${students[students.length-1]?esc(students[students.length-1].sbd):students.length}</b><br/>
            Khóa sổ ngày: ...... tháng ...... năm 2026<br/>
            <div style="text-align:center;margin-top:14pt;"><b>GIÁM ĐỐC</b><br/><i>(Ký tên, đóng dấu)</i>${SIG_GAP_4}<b>${esc(settings.giamDoc)}</b></div>
          </td>
        </tr>
      </table>`;

    const profiles = students.map((s, idx) => {
      const r = window.GDNN_WORKFLOW.calcStudentCourseResult(s);
      const ms = r.moduleScores || [];
      return `${PB}
        <table class="no-border" style="margin-bottom:4pt;">
          <tr>
            <td style="width:24%;vertical-align:top;"><div style="width:3.2cm;height:4.2cm;border:1pt solid #000;display:flex;align-items:center;justify-content:center;font-size:11pt;">Ảnh 4x6</div></td>
            <td style="width:76%;vertical-align:top;">
              <div style="font-weight:bold;font-size:13pt;">I. Sơ yếu lý lịch</div>
              <div><b>Số đăng ký:</b> ${esc(s.sbd)}</div>
              <div>Họ và tên khai sinh: <b>${esc(s.hoTen)}</b> &nbsp;&nbsp; Giới tính: <b>${esc(s.gioiTinh)}</b></div>
              <div>Tên thường gọi: ........................................................................</div>
              <div>Ngày tháng năm sinh: <b>${esc(s.ngaySinh)}</b> &nbsp;&nbsp; Số CCCD: <b>${esc(s.cccd)}</b></div>
              <div>Quê quán &amp; Nơi thường trú: ${esc(s.diaChi)}</div>
              <div>Dân tộc: ${esc(s.danToc)} &nbsp; Tôn giáo: Không &nbsp; Trình độ học vấn: ${esc(s.hocVan)}</div>
            </td>
          </tr>
        </table>
        <p>Họ và tên bố: ${esc(s.hoTenBo || "............................")} &nbsp;&nbsp; Nghề nghiệp: Nông</p>
        <p>Họ và tên mẹ: ${esc(s.hoTenMe || "............................")} &nbsp;&nbsp; Nghề nghiệp: Nông</p>
        <p>Thuộc diện đối tượng: <b>${esc(s.doiTuong)}</b> &nbsp;&nbsp; Nghề nghiệp trước khi vào học: Nông</p>
        <p>Địa chỉ liên lạc: ${esc(s.diaChi)} &nbsp;&nbsp; Điện thoại: ${esc(s.dienThoai)}</p>
        <p>Nơi làm việc sau khi kết thúc khóa học: ${esc(s.viecLamSauKhoa || "Tự tạo việc làm")}</p>
        <p style="font-weight:bold;margin:8pt 0 4pt 0;">II. Kết quả học tập toàn khóa</p>
        <p>Lớp: <b>${esc(lop.maLop)}</b> &nbsp; Khóa: <b>${esc(lop.khoaHoc)}</b> &nbsp; Thời gian: 0${lop.soThang} tháng (Từ ${esc(fmtVN(lop.ngayKhaiGiang))} đến ${esc(fmtVN(lop.ngayBeGiang))})</p>
        <table style="font-size:10.5pt;margin-top:4pt;">
          <thead><tr><th style="width:7%;">TT</th><th>Tên mô-đun</th><th style="width:13%;">Điểm MĐ</th><th style="width:38%;">Kết quả học tập cuối khóa</th></tr></thead>
          <tbody>
            ${MODULES_META.map((m, mi) => `<tr>
              <td style="text-align:center;">${mi + 1}</td>
              <td>${m.ma}: ${esc(m.tenThuong)}</td>
              <td style="text-align:center;font-weight:bold;">${ms[mi] !== undefined ? Number(ms[mi]).toFixed(1) : ""}</td>
              ${mi === 0 ? `<td rowspan="5" style="vertical-align:top;">
                Điểm xếp loại tốt nghiệp: <b>${r.dtbDisplay}</b><br/>
                Xếp loại: <b>${esc(r.xepLoai)}</b><br/>
                Quyết định công nhận tốt nghiệp số: <b>${esc(lop.soQDCongNhanTN)}</b><br/>
                Chứng chỉ sơ cấp số: <b>${esc(s.soHieuCC)}</b><br/>
                Số vào sổ cấp CC: <b>${esc(s.soVaoSo)}</b><br/>
                Ngày cấp chứng chỉ: <b>${esc(lop.ngayQDCongNhanTN || "...")}</b>
              </td>` : ""}
            </tr>`).join("")}
          </tbody>
        </table>
        <div style="text-align:right;font-size:10.5pt;margin-top:6pt;">Trang: ${String(idx + 1).padStart(2, "0")}</div>`;
    }).join("");

    return coverHtml + certPage + profiles;
  }

  function buildBook9SoQLHVXlsx(settings, lop, students) {
    if (!window.XLSX) throw new Error("Cần kết nối Internet để tải thư viện Excel (SheetJS).");
    const wb = window.XLSX.utils.book_new();
    const sh = [
      ["SỔ QUẢN LÝ HỌC VIÊN (CSDL LÝ LỊCH & KẾT QUẢ TOÀN KHÓA) — LỚP " + lop.maLop],
      ["STT", "Số đăng ký", "Họ và tên khai sinh", "Giới tính", "Ngày sinh", "Số CCCD", "Địa chỉ thường trú", "Dân tộc", "Học vấn", "Họ tên bố", "Họ tên mẹ", "Đối tượng", "Lớp", "MĐ1", "MĐ2", "MĐ3", "MĐ4", "MĐ5", "Điểm TKKH", "Xếp loại", "Số hiệu CC", "Số vào sổ", "Nơi làm việc sau khóa"]
    ];
    students.forEach((s, i) => {
      const r = window.GDNN_WORKFLOW.calcStudentCourseResult(s);
      const ms = r.moduleScores || [];
      sh.push([i+1, s.sbd, s.hoTen, s.gioiTinh, s.ngaySinh, s.cccd, s.diaChi, s.danToc, s.hocVan, s.hoTenBo||"", s.hoTenMe||"", s.doiTuong, lop.maLop, ms[0]||"", ms[1]||"", ms[2]||"", ms[3]||"", ms[4]||"", r.dtb, r.xepLoai, s.soHieuCC, s.soVaoSo, s.viecLamSauKhoa||""]);
    });
    window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.aoa_to_sheet(sh), "Lylich");
    return window.XLSX.write(wb, { bookType: "xlsx", type: "array" });
  }

  // TẢI FILE MẪU DANH SÁCH LỚP CHUẨN (.XLSX) ĐỂ GIÁO VIÊN NHẬP & NẠP ĐỒNG BỘ 100% SỔ SÁCH
  async function downloadClassListTemplateXlsx(lop, settings = null, students = null) {
    const fileName = `Form_Mau_DauVao_Chuan_${lop ? lop.maLop : "GDNN"}_30cot.xlsx`;
    if (typeof window !== "undefined" && window.GDNN_OOXML && typeof window.GDNN_OOXML.buildStyledMasterClassFormXlsx === "function" && window.JSZip) {
      const blob = await window.GDNN_OOXML.buildStyledMasterClassFormXlsx(settings || {}, lop || {}, students || []);
      window.GDNN_CERT.downloadBlob(blob, fileName);
      return;
    }
    if (!window.XLSX) throw new Error("Cần kết nối Internet để tải thư viện Excel (SheetJS).");
    const wb = window.XLSX.utils.book_new();
    const aoa = [
      ["SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI", "", "", "", "", "", "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"],
      ["TRUNG TÂM GDNN - GDTX HOÀI ÂN", "", "", "", "", "", "Độc lập - Tự do - Hạnh phúc"],
      [`FORM MẪU DỮ LIỆU ĐẦU VÀO CHUẨN — LỚP ${lop ? String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase() : "SƠ CẤP NGHỀ"} — MÃ LỚP: ${lop ? lop.maLop : "TIAL.XX.26"}`],
      [],
      [
        "STT", "Họ đệm", "Tên", "Ngày sinh Nam", "Ngày sinh Nữ", "Trình độ văn hóa",
        "Số CCCD", "Ngày cấp CCCD", "Nơi cấp CCCD", "Dân tộc", "Tôn giáo", "Nơi ĐK hộ khẩu thường trú", "Chỗ ở hiện tại", "Điện thoại liên hệ", "Khi cần báo tin cho",
        "Đối tượng theo QĐ 46", "Nghề nghiệp trước khi học", "Dự kiến nơi làm việc sau khóa học",
        "Họ và tên bố", "Năm sinh bố", "Nghề nghiệp bố", "Họ và tên mẹ", "Năm sinh mẹ", "Nghề nghiệp mẹ",
        "Họ và tên Vợ/Chồng", "Năm sinh Vợ/Chồng", "Nghề nghiệp Vợ/Chồng", "Nơi làm việc Vợ/Chồng", "Chỗ ở hiện nay (Vợ/Chồng)", "Anh/chị/em ruột"
      ]
    ];
    const ws = window.XLSX.utils.aoa_to_sheet(aoa);
    window.XLSX.utils.book_append_sheet(wb, ws, "Danh sách lớp");
    const buf = window.XLSX.write(wb, { bookType: "xlsx", type: "array" });
    window.GDNN_CERT.downloadBlob(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), fileName);
  }

  // Đóng gói trọn bộ Sổ sách Giáo viên (.zip) — bản đầy đủ 100% không cắt xén
  async function exportAll6TeacherFilesZip(settings, lop, students) {
    if (!window.JSZip) throw new Error("Cần thư viện JSZip để đóng gói.");
    const zip = new window.JSZip();
    const code = (lop.maLop || "LopGDNN").replace(/[^\w\.\-]+/g, "_");
    const folder = `HoSo_GiaoVien_${code}`;
    const toWordDoc = (html, land) => {
      const d = window.GDNN_DOCS.wrapWordDoc(html, land);
      return d.startsWith("MIME-Version:") ? d : "\ufeff" + d;
    };
    zip.file(`${folder}/1_Bang_theo_doi_thoi_gian_giang_day_${code}.xlsx`, buildFile1TeachingTimeXlsx(settings, lop));
    zip.file(`${folder}/2_Bang_theo_doi_thoi_gian_hoc_tap_${code}.xlsx`, buildFile2StudyTimeXlsx(settings, lop, students));
    zip.file(`${folder}/3_Ke_hoach_giang_day_60ngay_${code}.xlsx`, buildFile3TeachingPlanXlsx(settings, lop));
    zip.file(`${folder}/4_Tong_hop_diem_lop_11sheet_${code}.xlsx`, buildFile4GradesXlsx(settings, lop, students));
    zip.file(`${folder}/5_KeHoach_DaoTao_4phan_${code}.doc`, toWordDoc(buildFile5TrainingPlanHtml(settings, lop), false));
    zip.file(`${folder}/6_Thoi_khoa_bieu_2mau_${code}.doc`, toWordDoc(buildFile6TimetableHtml(settings, lop), true));
    zip.file(`${folder}/7_So_Len_Lop_DayDu_10Muc_${code}.doc`, toWordDoc(buildBook7SoLenLopHtml(settings, lop, students), false));
    zip.file(`${folder}/8_So_Tay_Giao_Vien_DayDu_6Muc_${code}.doc`, toWordDoc(buildBook8SoTayGVHtml(settings, lop, students), false));
    zip.file(`${folder}/9_So_Quan_Ly_Hoc_Vien_${code}.xlsx`, buildBook9SoQLHVXlsx(settings, lop, students));
    zip.file(`${folder}/9_Phieu_So_Quan_Ly_Hoc_Vien_${code}.doc`, toWordDoc(buildBook9SoQLHVHtml(settings, lop, students), false));
    const blob = await zip.generateAsync({ type: "blob" });
    window.GDNN_CERT.downloadBlob(blob, `TronBo_SoSach_GiaoVien_DayDu_${code}.zip`);
  }


  // Tự động nhận biết sổ nào có mục chữ ký của Giáo viên (GVCN / GV giảng dạy / Người lập là GV)
  // Các sổ cuối trang chỉ có Văn phòng - Phó Giám đốc - Giám đốc (không có tên GV) -> trả về false, KHÔNG ký!
  function isTeacherSignableBook(key, html, lop, settings) {
    const teacherOnlyKeys = new Set(["f2_hoctap", "f3_khgd", "b7_solenlop", "b8_sotaygv"]);
    if (teacherOnlyKeys.has(key)) return true;
    const nonTeacherKeys = new Set(["f1_giangday", "f4_diem", "f5_khdt", "f6_tkb", "b9_soqlhv"]);
    if (nonTeacherKeys.has(key)) return false;
    // Fallback phân tích văn bản cuối trang cho mẫu tùy chỉnh
    const tail = String(html || "").slice(-1600).toLowerCase();
    const gvName = String((lop && lop.giaoVienCN) || (settings && settings.giaoVienMacDinh) || "").trim().toLowerCase();
    return tail.includes("gv_sig_slot") || tail.includes("giáo viên chủ nhiệm") || tail.includes("giáo viên giảng dạy") || (gvName && tail.includes(gvName));
  }

  function applyTeacherSignatureInPlace(key, html, sigInfo, sigImgDataUrl, lop, settings) {
    if (!sigInfo) return html;
    if (!isTeacherSignableBook(key, html, lop, settings)) return html;
    if (html.includes(`<!--SIGNED:${sigInfo.hash}-->`) || html.includes(sigInfo.hash)) return html;

    const styleMode = sigInfo.style || (settings && settings.signatureStyle) || "image_only";
    const imgTag = sigImgDataUrl
      ? `<img src="${sigImgDataUrl}" width="132" height="48" style="display:block;margin:6pt auto 4pt auto;height:48px;width:auto;max-width:160px;"/>`
      : `<p style="margin:8pt 0;font-style:italic;color:#1e3a8a;font-size:11pt;">(Đã ký: ${esc(sigInfo.actorName || (lop && lop.giaoVienCN) || "")})</p>`;

    let inlineBlock = "";
    if (styleMode === "full_stamp") {
      inlineBlock = `<!--SIGNED:${sigInfo.hash}-->
      <div style="margin:4pt auto 2pt auto;text-align:center;">
        ${imgTag}
        <div style="display:inline-block;border:0.75pt solid #0b4a8b;border-radius:4px;padding:2pt 6pt;background:#f0f7ff;color:#0b3b75;font-family:Arial,sans-serif;font-size:8pt;line-height:1.25;">
          ✓ Đã ký số: <b>${esc(sigInfo.hash)}</b> (${esc(sigInfo.timestamp)})
        </div>
      </div>`;
    } else if (styleMode === "image_date") {
      const shortDate = String(sigInfo.timestamp || "").split(" ").pop() || new Date().toLocaleDateString("vi-VN");
      inlineBlock = `<!--SIGNED:${sigInfo.hash}-->
      <div style="margin:4pt auto 2pt auto;text-align:center;">
        ${imgTag}
        <div style="font-size:8.5pt;font-style:italic;color:#334155;">Ký ngày ${esc(shortDate)}</div>
      </div>`;
    } else {
      // MẶC ĐỊNH ("image_only"): CHỈ CHÈN CHỮ KÝ GIÁO VIÊN, BỎ TOÀN BỘ CHÚ THÍCH / KHUNG XÁC THỰC!
      inlineBlock = `<!--SIGNED:${sigInfo.hash}--><div style="margin:4pt auto 2pt auto;text-align:center;">${imgTag}</div>`;
    }

    if (html.includes("<!--GV_SIG_SLOT-->")) {
      return html.replace("<!--GV_SIG_SLOT-->" + SIG_GAP_4, inlineBlock).replace("<!--GV_SIG_SLOT-->", inlineBlock);
    }
    return html + inlineBlock;
  }

  return {
    buildFile1TeachingTimeHtml, buildFile1TeachingTimeXlsx,
    buildFile2StudyTimeHtml, buildFile2StudyTimeXlsx,
    buildFile3TeachingPlanHtml, buildFile3TeachingPlanXlsx,
    buildFile4GradesXlsx,
    buildFile5TrainingPlanHtml,
    buildFile6TimetableHtml,
    buildBook7SoLenLopHtml,
    buildBook8SoTayGVHtml,
    buildBook9SoQLHVHtml, buildBook9SoQLHVXlsx,
    downloadClassListTemplateXlsx,
    exportAll6TeacherFilesZip,
    isTeacherSignableBook,
    applyTeacherSignatureInPlace
  };
})();
