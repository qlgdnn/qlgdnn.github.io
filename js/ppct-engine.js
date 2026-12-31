// Mô-đun Lập PPCT Tự động (Kế hoạch giảng dạy 15 cột chuẩn Trung tâm GDNN - GDTX Hoài Ân — v3.9.15)
// Tuân thủ Thông tư 05/2026/TT-BGDĐT ngày 12/02/2026 (<=8h/ngày/GV, <=40h/tuần/GV; dạy 2 lớp song song: <=20h/tuần/lớp & ma trận không trùng ngày)
// Đủ 5 mô hình lớp động theo KHĐT/Ngành nghề (KHÔNG cố định 325h/565h của môn Tin; mặc định về 0 cho GV tự chọn nghề hoặc nạp KHĐT!)
// Hỗ trợ đọc trực tiếp file KHĐT .doc (nhị phân OLE2), .docx, .xlsx, .pdf, .txt; tự động nạp tên GV, phân công MĐ & tự cân chỉnh số tiết bài con khớp 100% tổng MĐ!
window.GDNN_PPCT = (function () {
  // Lịch ngày nghỉ lễ năm 2026 theo quy định Nhà nước & Sở GD&ĐT tỉnh Gia Lai (gồm ngày 24/11/2026)
  const DEFAULT_HOLIDAYS_2026 = [
    { iso: "2026-01-01", label: "Tết Dương lịch 2026" },
    { iso: "2026-04-26", label: "Giỗ Tổ Hùng Vương (10/3 ÂL)" },
    { iso: "2026-04-30", label: "Ngày Giải phóng miền Nam 30/4" },
    { iso: "2026-05-01", label: "Ngày Quốc tế Lao động 01/5" },
    { iso: "2026-08-29", label: "Nghỉ lễ Quốc khánh (GĐ1)" },
    { iso: "2026-08-30", label: "Nghỉ lễ Quốc khánh (GĐ1)" },
    { iso: "2026-08-31", label: "Nghỉ lễ Quốc khánh (GĐ1)" },
    { iso: "2026-09-01", label: "Nghỉ lễ Quốc khánh 01/9" },
    { iso: "2026-09-02", label: "Lễ Quốc khánh 02/9" },
    { iso: "2026-11-24", label: "Ngày nghỉ 24/11/2026 (Sở GD&ĐT Gia Lai)" }
  ];

  // Khung chương trình tham khảo theo từng ngành nghề (CHỈ dùng khi GV chủ động chọn nghề; mặc định để 0 trống sạch!)
  const BUILTIN_CNTT_MODULES = [
    {
      ma: "MĐ01", ten: "MÔ ĐUN 1: AN TOÀN LAO ĐỘNG VÀ AN NINH MẠNG",
      declaredTotal: 47, declaredLT: 15, declaredTH: 28, declaredKT: 2, declaredKTMD: 2,
      items: [
        { ten: "Bài 1: An toàn lao động và bảo vệ môi trường trong sử dụng công nghệ tin", lt: 4, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: An ninh mạng", lt: 4, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 3: An toàn thông tin cơ bản khi làm việc với máy tính", lt: 3, th: 5, ktdk: 0, ktmd: 0 },
        { ten: "Bài 4: Một số vấn đề cơ bản liên quan đến pháp luật trong sử dụng công nghệ thông tin", lt: 4, th: 7, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    },
    {
      ma: "MĐ02", ten: "MÔ ĐUN 2: TÌM HIỂU CÔNG NGHỆ THÔNG TIN, SỬ DỤNG MÁY TÍNH CƠ BẢN",
      declaredTotal: 47, declaredLT: 15, declaredTH: 28, declaredKT: 2, declaredKTMD: 2,
      items: [
        { ten: "Bài 1: Kiến thức cơ bản về máy tính và mạng máy tính", lt: 3, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Các ứng dụng của công nghệ thông tin – truyền thông", lt: 2, th: 2, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: Các hiểu biết cơ bản ban đầu về máy tính", lt: 1, th: 2, ktdk: 0, ktmd: 0 },
        { ten: "Bài 4: Làm việc với Hệ điều hành", lt: 1, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 5: Quản lý thư mục và tệp", lt: 4, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Bài 6: Một số phần mềm tiện ích", lt: 1, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 7: Sử dụng tiếng Việt", lt: 2, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Bài 8: Sử dụng máy in", lt: 1, th: 2, ktdk: 0, ktmd: 0 },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    },
    {
      ma: "MĐ03", ten: "MÔ ĐUN 3: XỬ LÝ VĂN BẢN VÀ BẢNG TÍNH CƠ BẢN",
      declaredTotal: 107, declaredLT: 15, declaredTH: 86, declaredKT: 4, declaredKTMD: 2,
      items: [
        { ten: "Bài 1: Kiến thức cơ bản về văn bản, soạn thảo và xử lý văn bản", lt: 1, th: 6, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Sử dụng phần mềm Microsoft Word", lt: 1, th: 10, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: Định dạng văn bản", lt: 1, th: 11, ktdk: 0, ktmd: 0 },
        { ten: "Bài 4: Nhúng các đối tượng khác nhau vào văn bản", lt: 1, th: 12, ktdk: 0, ktmd: 0 },
        { ten: "Bài 5: Kết xuất và phân phối văn bản", lt: 1, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Bài 6: Soạn thông điệp và văn bản hành chính", lt: 1, th: 11, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Bài 7: Kiến thức cơ bản về bảng tính, Sử dụng phần mềm bảng tính Microsoft Excel", lt: 1, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Bài 8: Thao tác đối với ô (ô tính), trang tính", lt: 2, th: 6, ktdk: 0, ktmd: 0 },
        { ten: "Bài 9: Biểu thức và hàm", lt: 4, th: 14, ktdk: 0, ktmd: 0 },
        { ten: "Bài 10: Định dạng một ô, một dãy ô", lt: 1, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Bài 11: Biểu đồ", lt: 1, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Bài 12: Kết xuất và phân phối trang tính, bảng tính", lt: 0, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    },
    {
      ma: "MĐ04", ten: "MÔ ĐUN 4: SỬ DỤNG TRÌNH CHIẾU CƠ BẢN",
      declaredTotal: 47, declaredLT: 15, declaredTH: 28, declaredKT: 2, declaredKTMD: 2,
      items: [
        { ten: "Bài 1: Kiến thức cơ bản về bài thuyết trình và trình chiếu", lt: 2, th: 1, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Sử dụng phần mềm trình chiếu Microsoft PowerPoint", lt: 3, th: 7, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: Xây dựng nội dung bài thuyết trình", lt: 4, th: 10, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 4: Đưa biểu đồ, sơ đồ tổ chức vào trong trang thuyết trình", lt: 2, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Bài 5: Đưa các đối tượng đồ họa vào trong trang thuyết trình", lt: 2, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Bài 6: Chuẩn bị, trình chiếu và in bài thuyết trình", lt: 2, th: 2, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    },
    {
      ma: "MĐ05", ten: "MÔ ĐUN 5: SỬ DỤNG INTERNET VÀ LẬP TRANG ĐIỆN TỬ ĐƠN GIẢN",
      declaredTotal: 77, declaredLT: 15, declaredTH: 57, declaredKT: 3, declaredKTMD: 2,
      items: [
        { ten: "Bài 1: Kiến thức cơ bản về Internet", lt: 3, th: 2, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Sử dụng trình duyệt web", lt: 2, th: 10, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: Sử dụng Web", lt: 2, th: 9, ktdk: 0, ktmd: 0 },
        { ten: "Bài 4: Sử dụng thư điện tử", lt: 2, th: 12, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 5: Một số dạng truyền thông số thông dụng", lt: 2, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Bài 6: Lập trang điện tử cơ bản", lt: 4, th: 20, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    }
  ];

  // Chương trình chuẩn nghề May công nghiệp (4 Mô-đun • 312 giờ [1 ca] / 552 giờ [2 ca] — đúng chuẩn KHĐT lớp MAAH.09.26!)
  const BUILTIN_MAY_MODULES = [
    {
      ma: "MĐ01", ten: "MÔ ĐUN 1: AN TOÀN LAO ĐỘNG – VẬN HÀNH THIẾT BỊ MAY",
      declaredTotal: 78, declaredLT: 15, declaredTH: 57, declaredKT: 3, declaredKTMD: 3,
      items: [
        { ten: "Bài 1: Sơ lược về ngành may", lt: 1, th: 0, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Vật liệu, thiết bị và dụng cụ ngành may", lt: 2, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: An toàn lao động", lt: 3, th: 11, ktdk: 0, ktmd: 0 },
        { ten: "Bài 4: Vận hành máy may 1 kim", lt: 3, th: 16, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 5: Vận hành máy vắt sổ 2 kim 5 chỉ", lt: 2, th: 10, ktdk: 0, ktmd: 0 },
        { ten: "Bài 6: Vận hành máy thùa khuy", lt: 2, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Bài 7: Vận hành máy đính cúc", lt: 2, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 3, isExam: true }
      ]
    },
    {
      ma: "MĐ02", ten: "MÔ ĐUN 2: MAY CÁC ĐƯỜNG MAY MÁY CƠ BẢN",
      declaredTotal: 78, declaredLT: 15, declaredTH: 57, declaredKT: 3, declaredKTMD: 3,
      items: [
        { ten: "Bài 1: May đường thẳng", lt: 1, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: May đường gấp khúc", lt: 2, th: 7, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: May đường tròn", lt: 2, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 4: May đường may can rẽ, can lộn", lt: 2, th: 6, ktdk: 0, ktmd: 0 },
        { ten: "Bài 5: May đường may mí, diễu", lt: 2, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Bài 6: May đường may viền", lt: 2, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Bài 7: May đường may cuốn", lt: 2, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Bài 8: May đường xếp li, chiết li", lt: 2, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 3, isExam: true }
      ]
    },
    {
      ma: "MĐ03", ten: "MÔ ĐUN 3: MAY ÁO SƠ MI, QUẦN ÂU",
      declaredTotal: 109, declaredLT: 15, declaredTH: 86, declaredKT: 4, declaredKTMD: 4,
      items: [
        { ten: "Bài 1: May áo sơ mi nam cơ bản", lt: 8, th: 44, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Bài 2: May quần âu nam cơ bản", lt: 7, th: 42, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 4, isExam: true }
      ]
    },
    {
      ma: "MĐ04", ten: "MÔ ĐUN 4: MAY CHÂN VÁY (CHỮ A)",
      declaredTotal: 47, declaredLT: 15, declaredTH: 28, declaredKT: 2, declaredKTMD: 2,
      items: [
        { ten: "Bài 1: Tìm hiểu về chân váy chữ A", lt: 1, th: 0, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Thiết kế, cắt chân váy chữ A", lt: 8, th: 10, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 3: May chân váy chữ A", lt: 6, th: 18, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    }
  ];

  // Chương trình chuẩn May công nghiệp – Trang phục truyền thống DT (4 MĐ • 312h — theo KHĐT MAAV.04.26)
  const BUILTIN_MAY_DT_MODULES = [
    JSON.parse(JSON.stringify(BUILTIN_MAY_MODULES[0])),
    JSON.parse(JSON.stringify(BUILTIN_MAY_MODULES[1])),
    {
      ma: "MĐ03", ten: "MÔ ĐUN 3: MAY ÁO SƠ MI, QUẦN ÂU",
      declaredTotal: 78, declaredLT: 15, declaredTH: 57, declaredKT: 3, declaredKTMD: 3, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: May áo sơ mi nam cơ bản", lt: 8, th: 28, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 2: May quần âu nam cơ bản", lt: 7, th: 29, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 3, isExam: true }
      ]
    },
    {
      ma: "MĐ04", ten: "MÔ ĐUN 4: MAY TRANG PHỤC TRUYỀN THỐNG ĐỒNG BÀO DÂN TỘC",
      declaredTotal: 78, declaredLT: 15, declaredTH: 57, declaredKT: 3, declaredKTMD: 3, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Tìm hiểu về trang phục truyền thống", lt: 1, th: 0, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Vật liệu may trang phục truyền thống dân tộc Hrê, Bana, Chăm H'roi", lt: 1, th: 1, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: May áo truyền thống dân tộc Hrê, Bana, Chăm H'roi", lt: 10, th: 30, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Bài 4: May váy truyền thống dân tộc Hrê", lt: 3, th: 26, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 3, isExam: true }
      ]
    }
  ];

  // Chương trình chuẩn Điện dân dụng (5 MĐ • 325h — theo KHĐT ĐIAL.02.26)
  const BUILTIN_DIEN_MODULES = [
    {
      ma: "MĐ01", ten: "MÔ ĐUN 1: AN TOÀN ĐIỆN, KỸ THUẬT ĐIỆN",
      declaredTotal: 47, declaredLT: 15, declaredTH: 28, declaredKT: 2, declaredKTMD: 2, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: An toàn điện", lt: 8, th: 12, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 2: Kỹ thuật điện", lt: 7, th: 16, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    },
    {
      ma: "MĐ02", ten: "MÔ ĐUN 2: SỬ DỤNG ĐỒNG HỒ ĐO ĐIỆN, DỤNG CỤ VÀ TRANG THIẾT BỊ ĐIỆN",
      declaredTotal: 47, declaredLT: 15, declaredTH: 28, declaredKT: 2, declaredKTMD: 2, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Sử dụng đồng hồ đo điện", lt: 5, th: 11, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 2: Sử dụng dụng cụ cầm tay", lt: 5, th: 11, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 3: Sử dụng trang thiết bị", lt: 5, th: 6, ktdk: 0, ktmd: 0 },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    },
    {
      ma: "MĐ03", ten: "MÔ ĐUN 3: KHÍ CỤ ĐIỆN HẠ THẾ",
      declaredTotal: 47, declaredLT: 15, declaredTH: 28, declaredKT: 2, declaredKTMD: 2, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Các trạng thái và chế độ làm việc của khí cụ điện", lt: 1, th: 0, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Tiếp xúc điện, Hồ quang điện", lt: 2, th: 1, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: Công tắc", lt: 1, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Bài 4: Cầu dao", lt: 1, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Bài 5: Nút ấn", lt: 2, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Bài 6: Cầu chì", lt: 1, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 7: Áp tô mát", lt: 2, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Bài 8: Công tắc tơ", lt: 2, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Bài 9: Rơ le nhiệt", lt: 1, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 10: Khởi động từ", lt: 2, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    },
    {
      ma: "MĐ04", ten: "MÔ ĐUN 4: LẮP ĐẶT ĐIỆN SINH HOẠT TRONG GIA ĐÌNH",
      declaredTotal: 77, declaredLT: 15, declaredTH: 57, declaredKT: 3, declaredKTMD: 2, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Đọc bản vẽ thiết kế điện và sơ đồ mạch điện", lt: 2, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Đấu nối dây", lt: 3, th: 6, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 3: Đấu nối các mạch chiếu sáng cơ bản", lt: 5, th: 22, ktdk: 0, ktmd: 0 },
        { ten: "Bài 4: Lắp mạch điện sinh hoạt trong nhà", lt: 5, th: 25, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    },
    {
      ma: "MĐ05", ten: "MÔ ĐUN 5: SỬA CHỮA CÁC THIẾT BỊ ĐIỆN DÂN DỤNG TRONG GIA ĐÌNH",
      declaredTotal: 107, declaredLT: 15, declaredTH: 86, declaredKT: 4, declaredKTMD: 2, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Bàn là", lt: 1, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Bếp điện", lt: 1, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: Bếp từ", lt: 1, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Bài 4: Nồi cơm điện", lt: 1, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Bài 5: Ấm điện", lt: 1, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Bài 6: Máy nước nóng", lt: 1, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Bài 7: Bảo dưỡng, sửa chữa động cơ bơm nước một pha", lt: 4, th: 35, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Bài 8: Bảo dưỡng, sửa chữa quạt điện 3 cấp tốc độ", lt: 5, th: 33, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    }
  ];

  // Chương trình chuẩn Nuôi và phòng trị bệnh cho trâu, bò (4 MĐ • 312h — theo KHĐT TBAL.15.25)
  const BUILTIN_TRAUBO_MODULES = [
    {
      ma: "MĐ01", ten: "MÔ ĐUN 1: AN TOÀN VỆ SINH LAO ĐỘNG TRONG CHĂN NUÔI TRÂU, BÒ",
      declaredTotal: 47, declaredLT: 15, declaredTH: 28, declaredKT: 2, declaredKTMD: 2, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Sơ cấp cứu cơ bản người bị tai nạn", lt: 4, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Sử dụng thiết bị điện an toàn", lt: 3, th: 5, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: Vệ sinh chuồng trại và môi trường chăn nuôi an toàn", lt: 6, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 4: Cố định trâu, bò an toàn", lt: 2, th: 7, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    },
    {
      ma: "MĐ02", ten: "MÔ ĐUN 2: NUÔI TRÂU, BÒ CÁI SINH SẢN",
      declaredTotal: 78, declaredLT: 15, declaredTH: 57, declaredKT: 3, declaredKTMD: 3, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Chuẩn bị điều kiện chăn nuôi", lt: 3, th: 9, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Xác định giống trâu, bò cái sinh sản", lt: 3, th: 9, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: Xác định thức ăn cho trâu, bò cái sinh sản", lt: 3, th: 20, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Bài 4: Nuôi dưỡng trâu, bò cái sinh sản", lt: 3, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Bài 5: Chăm sóc trâu, bò cái sinh sản", lt: 3, th: 11, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 3, isExam: true }
      ]
    },
    {
      ma: "MĐ03", ten: "MÔ ĐUN 3: NUÔI TRÂU, BÒ THỊT",
      declaredTotal: 78, declaredLT: 15, declaredTH: 57, declaredKT: 3, declaredKTMD: 3, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Chuẩn bị điều kiện chăn nuôi", lt: 2, th: 10, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Xác định giống trâu, bò thịt", lt: 2, th: 10, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: Xác định thức ăn cho trâu, bò thịt", lt: 4, th: 13, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 4: Nuôi bê trước vỗ béo", lt: 4, th: 13, ktdk: 0, ktmd: 0 },
        { ten: "Bài 5: Nuôi vỗ béo trâu, bò", lt: 3, th: 11, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 3, isExam: true }
      ]
    },
    {
      ma: "MĐ04", ten: "MÔ ĐUN 4: PHÒNG VÀ TRỊ BỆNH CHO TRÂU, BÒ",
      declaredTotal: 109, declaredLT: 30, declaredTH: 71, declaredKT: 4, declaredKTMD: 4, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Phòng - trị bệnh viêm rốn bê nghé", lt: 2, th: 5, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Phòng - trị bệnh viêm phổi bê nghé", lt: 2, th: 5, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: Phòng - trị bệnh tiêu chảy bê nghé", lt: 2, th: 5, ktdk: 0, ktmd: 0 },
        { ten: "Bài 4: Phòng - trị bệnh tụ huyết trùng trâu, bò", lt: 3, th: 5, ktdk: 0, ktmd: 0 },
        { ten: "Bài 5: Phòng - trị bệnh chướng hơi dạ cỏ", lt: 2, th: 5, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Bài 6: Phòng - trị bệnh trúng độc rắn", lt: 1, th: 5, ktdk: 0, ktmd: 0 },
        { ten: "Bài 7: Phòng - trị bệnh kí sinh trùng ở trâu, bò", lt: 4, th: 6, ktdk: 0, ktmd: 0 },
        { ten: "Bài 8: Phòng - trị bệnh nấm da lông ở trâu, bò", lt: 1, th: 5, ktdk: 0, ktmd: 0 },
        { ten: "Bài 9: Phòng - trị bệnh lở mồm long móng", lt: 2, th: 5, ktdk: 0, ktmd: 0 },
        { ten: "Bài 10: Phòng - trị bệnh dịch tả", lt: 2, th: 5, ktdk: 0, ktmd: 0 },
        { ten: "Bài 11: Phòng - trị bệnh loát da, quăn tai ở trâu, bò", lt: 2, th: 5, ktdk: 0, ktmd: 0 },
        { ten: "Bài 12: Phòng - trị bệnh viêm da nổi cục ở trâu, bò", lt: 3, th: 5, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Bài 13: Phòng - trị bệnh rối loạn sinh sản ở trâu, bò", lt: 2, th: 5, ktdk: 0, ktmd: 0 },
        { ten: "Bài 14: Phòng - trị bệnh bại liệt ở trâu, bò", lt: 2, th: 5, ktdk: 0, ktmd: 0 },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 4, isExam: true }
      ]
    }
  ];

  // Chương trình chuẩn Trồng và nhân giống nấm (4 MĐ • 310h — theo KHĐT TNAL.01.26)
  const BUILTIN_NAM_MODULES = [
    {
      ma: "MĐ01", ten: "MÔ ĐUN 1: AN TOÀN LAO ĐỘNG, KHỞI NGHIỆP KINH DOANH",
      declaredTotal: 47, declaredLT: 15, declaredTH: 28, declaredKT: 2, declaredKTMD: 2, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: An toàn lao động trong trồng và nhân giống nấm", lt: 4, th: 2, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Sơ cấp cứu một số tai nạn thường gặp", lt: 3, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 3: Khái quát về khởi nghiệp kinh doanh", lt: 4, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Bài 4: Tổ chức, xây dựng kế hoạch kinh doanh", lt: 4, th: 14, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    },
    {
      ma: "MĐ02", ten: "MÔ ĐUN 2: NHÂN GIỐNG NẤM CẤP III",
      declaredTotal: 47, declaredLT: 15, declaredTH: 28, declaredKT: 2, declaredKTMD: 2, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Chuẩn bị nhà xưởng, dụng cụ, hóa chất dùng để nhân giống nấm", lt: 6, th: 11, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 2: Nhân giống cấp III", lt: 9, th: 17, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    },
    {
      ma: "MĐ03", ten: "MÔ ĐUN 3: TRỒNG NẤM RƠM",
      declaredTotal: 108, declaredLT: 15, declaredTH: 86, declaredKT: 4, declaredKTMD: 3, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Đặc điểm sinh học của nấm rơm", lt: 4, th: 0, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Chuẩn bị lán trại, dụng cụ trồng nấm rơm", lt: 2, th: 14, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: Trồng nấm rơm trên rơm", lt: 4, th: 30, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Bài 4: Trồng nấm rơm trên bông hạt", lt: 3, th: 26, ktdk: 0, ktmd: 0 },
        { ten: "Bài 5: Sâu bệnh hại nấm rơm và biện pháp phòng trừ", lt: 1, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Bài 6: Bảo quản và sơ chế nấm rơm", lt: 1, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 3, isExam: true }
      ]
    },
    {
      ma: "MĐ04", ten: "MÔ ĐUN 4: TRỒNG NẤM SÒ",
      declaredTotal: 108, declaredLT: 15, declaredTH: 86, declaredKT: 4, declaredKTMD: 3, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Đặc điểm sinh học của nấm sò", lt: 4, th: 0, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Chuẩn bị lán trại, dụng cụ, vật tư và nguyên liệu trồng nấm sò", lt: 2, th: 12, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: Trồng nấm sò trên mùn cưa", lt: 3, th: 20, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Bài 4: Trồng nấm sò trên bông hạt", lt: 2, th: 20, ktdk: 0, ktmd: 0 },
        { ten: "Bài 5: Trồng nấm sò trên rơm", lt: 2, th: 20, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Bài 6: Sâu bệnh hại nấm sò và biện pháp phòng trừ", lt: 1, th: 6, ktdk: 0, ktmd: 0 },
        { ten: "Bài 7: Sơ chế và bảo quản nấm sò", lt: 1, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 3, isExam: true }
      ]
    }
  ];

  // Chương trình chuẩn Trồng rau an toàn (4 MĐ • 310h — theo KHĐT TRAH.16.26 & TRAH.17.26)
  const BUILTIN_RAU_MODULES = [
    {
      ma: "MĐ01", ten: "MÔ ĐUN 1: AN TOÀN LAO ĐỘNG TRONG SẢN XUẤT RAU AN TOÀN, KHỞI NGHIỆP KINH DOANH",
      declaredTotal: 78, declaredLT: 15, declaredTH: 57, declaredKT: 3, declaredKTMD: 3, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: An toàn lao động khi sản xuất rau an toàn", lt: 2, th: 10, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Giống và gốc ghép", lt: 1, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: Quản lý đất và giá thể", lt: 1, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Bài 4: Phân bón và chất bổ sung", lt: 3, th: 10, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Bài 5: Nguồn nước", lt: 1, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Bài 6: Thuốc BVTV và hóa chất", lt: 2, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Bài 7: Thu hoạch và xử lý sau thu hoạch", lt: 2, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Bài 8: Khởi nghiệp kinh doanh và lập kế hoạch đối với nghề trồng rau an toàn", lt: 2, th: 6, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 9: Quảng bá giới thiệu sản phẩm", lt: 1, th: 3, ktdk: 0, ktmd: 0 },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 3, isExam: true }
      ]
    },
    {
      ma: "MĐ02", ten: "MÔ ĐUN 2: TRỒNG RAU NHÓM ĂN LÁ",
      declaredTotal: 77, declaredLT: 15, declaredTH: 57, declaredKT: 3, declaredKTMD: 2, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Sản xuất rau xà lách an toàn", lt: 4, th: 16, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Sản xuất rau cải xanh (cay), cải chíp (cải ngọt) an toàn", lt: 4, th: 15, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 3: Sản xuất rau mồng tơi an toàn", lt: 4, th: 15, ktdk: 0, ktmd: 0 },
        { ten: "Bài 4: Sản xuất rau muống an toàn", lt: 3, th: 11, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    },
    {
      ma: "MĐ03", ten: "MÔ ĐUN 3: TRỒNG RAU NHÓM ĂN QUẢ",
      declaredTotal: 78, declaredLT: 15, declaredTH: 57, declaredKT: 3, declaredKTMD: 3, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Sản xuất cà chua an toàn", lt: 5, th: 20, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 2: Sản xuất dưa chuột an toàn", lt: 5, th: 20, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: Sản xuất khổ qua an toàn", lt: 5, th: 17, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 3, isExam: true }
      ]
    },
    {
      ma: "MĐ04", ten: "MÔ ĐUN 4: TRỒNG RAU NHÓM ĂN CỦ",
      declaredTotal: 77, declaredLT: 15, declaredTH: 57, declaredKT: 3, declaredKTMD: 2, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Sản xuất củ hành an toàn", lt: 7, th: 28, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 2: Sản xuất củ kiệu an toàn", lt: 8, th: 29, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    }
  ];

  // Chương trình chuẩn Nuôi lợn rừng, lợn nuôi thả (5 MĐ • 328h [1 ca] / 568h [2 ca] — theo KHĐT NLAV.23.26)
  const BUILTIN_LON_MODULES = [
    {
      ma: "MĐ01", ten: "MÔ ĐUN 1: AN TOÀN LAO ĐỘNG",
      declaredTotal: 47, declaredLT: 15, declaredTH: 28, declaredKT: 2, declaredKTMD: 2, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: An toàn lao động trong chăn nuôi lợn", lt: 4, th: 9, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Vệ sinh chuồng trại và môi trường chăn nuôi an toàn", lt: 5, th: 9, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 3: Cố định lợn an toàn", lt: 6, th: 10, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    },
    {
      ma: "MĐ02", ten: "MÔ ĐUN 2: CHUẨN BỊ ĐIỀU KIỆN NUÔI LỢN RỪNG, LỢN NUÔI THẢ",
      declaredTotal: 47, declaredLT: 15, declaredTH: 28, declaredKT: 2, declaredKTMD: 2, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Chọn giống lợn rừng, lợn nuôi thả", lt: 4, th: 6, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Chuồng trại nuôi lợn rừng, lợn nuôi thả", lt: 5, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 3: Thức ăn, nước uống cho lợn rừng lợn nuôi thả", lt: 6, th: 14, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    },
    {
      ma: "MĐ03", ten: "MÔ ĐUN 3: NUÔI DƯỠNG, CHĂM SÓC LỢN RỪNG; LỢN NUÔI THẢ",
      declaredTotal: 109, declaredLT: 15, declaredTH: 86, declaredKT: 4, declaredKTMD: 4, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Nuôi dưỡng, chăm sóc lợn đực giống", lt: 4, th: 28, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Nuôi dưỡng, chăm sóc lợn nái", lt: 7, th: 34, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Bài 3: Nuôi dưỡng, chăm sóc lợn thịt", lt: 4, th: 24, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 4, isExam: true }
      ]
    },
    {
      ma: "MĐ04", ten: "MÔ ĐUN 4: PHÒNG VÀ TRỊ BỆNH CHO LỢN RỪNG, LỢN NUÔI THẢ",
      declaredTotal: 78, declaredLT: 15, declaredTH: 57, declaredKT: 3, declaredKTMD: 3, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Thuốc, vacxin và dụng cụ thú y thường dùng trong phòng trị bệnh cho lợn rừng, lợn nuôi thả", lt: 4, th: 17, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Phòng và trị một số bệnh lây lan ở lợn rừng, lợn nuôi thả", lt: 7, th: 24, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 2, ktmd: 0, isExam: true },
        { ten: "Bài 3: Phòng và trị một số bệnh không lây lan ở lợn rừng, lợn nuôi thả", lt: 4, th: 16, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 3, isExam: true }
      ]
    },
    {
      ma: "MĐ05", ten: "MÔ ĐUN 5: GIỚI THIỆU VÀ TIÊU THỤ SẢN PHẨM",
      declaredTotal: 47, declaredLT: 15, declaredTH: 28, declaredKT: 2, declaredKTMD: 2, hasSeparateKtCol: true,
      items: [
        { ten: "Bài 1: Giới thiệu sản phẩm", lt: 4, th: 4, ktdk: 0, ktmd: 0 },
        { ten: "Bài 2: Chuẩn bị địa điểm bán sản phẩm", lt: 4, th: 8, ktdk: 0, ktmd: 0 },
        { ten: "Bài 3: Bán sản phẩm", lt: 3, th: 10, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Bài 4: Tính hiệu quả kinh tế", lt: 4, th: 6, ktdk: 0, ktmd: 0 },
        { ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: 1, ktmd: 0, isExam: true },
        { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: 2, isExam: true }
      ]
    }
  ];

  const VOCATION_PRESETS = {
    cntt_co_ban:       { id: "cntt_co_ban",       name: "Kỹ năng sử dụng CNTT cơ bản",              sector: "phi_nong_nghiep", modules: BUILTIN_CNTT_MODULES },
    may_cong_nghiep:   { id: "may_cong_nghiep",   name: "May công nghiệp (Chân váy chữ A)",         sector: "phi_nong_nghiep", modules: BUILTIN_MAY_MODULES },
    may_trang_phuc_dt: { id: "may_trang_phuc_dt", name: "May công nghiệp (Trang phục truyền thống)",sector: "phi_nong_nghiep", modules: BUILTIN_MAY_DT_MODULES },
    dien_dan_dung:     { id: "dien_dan_dung",     name: "Điện dân dụng",                            sector: "phi_nong_nghiep", modules: BUILTIN_DIEN_MODULES },
    nuoi_trau_bo:      { id: "nuoi_trau_bo",      name: "Nuôi và phòng trị bệnh cho trâu, bò",      sector: "nong_nghiep",     modules: BUILTIN_TRAUBO_MODULES },
    trong_nam:         { id: "trong_nam",         name: "Trồng và nhân giống nấm",                  sector: "nong_nghiep",     modules: BUILTIN_NAM_MODULES },
    trong_rau_an_toan: { id: "trong_rau_an_toan", name: "Trồng rau an toàn",                        sector: "nong_nghiep",     modules: BUILTIN_RAU_MODULES },
    nuoi_lon_rung:     { id: "nuoi_lon_rung",     name: "Nuôi lợn rừng, lợn nuôi thả",              sector: "nong_nghiep",     modules: BUILTIN_LON_MODULES }
  };

  // ĐỦ 5 MÔ HÌNH PHÂN CÔNG CHUẨN GDNN (a, b, c, d, e) + TRƯỜNG HỢP F (1 GV DẠY SONG SONG 2 LỚP)
  const MODE_META = {
    "1gv_1ca": {
      num: 1, code: "a",
      baseLabel: "a. 1 GV dạy – Độc lập Mô-đun • 1 lớp 1 ca (18–25 HV)",
      short: "a. 1 GV – 1 ca",
      isTwoShift: false, isTwoTeacher: false, isParallel: false
    },
    "2gv_1ca_chia_md": {
      num: 2, code: "b",
      baseLabel: "b. 2 GV dạy – Độc lập Mô-đun • 1 lớp 1 ca (18–25 HV)",
      short: "b. 2 GV – 1 ca độc lập MĐ",
      isTwoShift: false, isTwoTeacher: true, isParallel: false
    },
    "2gv_1ca_song_song": {
      num: 3, code: "c",
      baseLabel: "c. 2 GV dạy – Song song Mô-đun • 1 lớp 1 ca (18–25 HV)",
      short: "c. 2 GV – 1 ca song song",
      isTwoShift: false, isTwoTeacher: true, isParallel: true
    },
    "2gv_2ca_chia_md": {
      num: 4, code: "d",
      baseLabel: "d. 2 GV dạy – Độc lập Mô-đun • 1 lớp 2 ca (26–35 HV)",
      short: "d. 2 GV – 2 ca độc lập MĐ",
      isTwoShift: true, isTwoTeacher: true, isParallel: false
    },
    "2gv_2ca_song_song": {
      num: 5, code: "e",
      baseLabel: "e. 2 GV dạy – Song song Mô-đun • 1 lớp 2 ca (26–35 HV)",
      short: "e. 2 GV – 2 ca song song",
      isTwoShift: true, isTwoTeacher: true, isParallel: true
    }
  };

  function calcProgramHoursForMode(modules, modeKey) {
    const mods = Array.isArray(modules) ? modules : [];
    const mInfo = MODE_META[modeKey] || MODE_META["1gv_1ca"];
    let lt = 0, th = 0, kt = 0, ktmd = 0;
    mods.forEach(m => {
      (m.items || []).forEach(it => {
        lt += Number(it.lt || 0);
        th += Number(it.th || 0);
        kt += Number(it.ktdk || 0);
        ktmd += Number(it.ktmd || 0);
      });
    });
    const studentHours = lt + th + kt + ktmd;
    const teacherHours = mInfo.isTwoShift ? (lt + th * 2 + kt * 2 + ktmd) : studentHours;
    return { modCount: mods.length, lt, th, kt, ktmd, studentHours, teacherHours };
  }

  function getDynamicModeLabel(modeKey, modules) {
    const mInfo = MODE_META[modeKey] || MODE_META["2gv_1ca_chia_md"];
    if (!Array.isArray(modules) || !modules.length) {
      return `${mInfo.baseLabel} — (0 giờ • Chờ chọn nghề / nạp KHĐT)`;
    }
    const hrs = calcProgramHoursForMode(modules, modeKey);
    return `${mInfo.baseLabel} — ${hrs.modCount} MĐ • ${hrs.teacherHours} giờ`;
  }

  function esc(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function xmlEsc(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  }

  function colLetter(idx) {
    let n = idx + 1, out = "";
    while (n > 0) {
      const r = (n - 1) % 26;
      out = String.fromCharCode(65 + r) + out;
      n = Math.floor((n - 1) / 26);
    }
    return out;
  }

  function normTeacherKey(name) {
    return String(name || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  function toShortTeacherName(fullName) {
    const toks = String(fullName || "").trim().split(/\s+/).filter(Boolean);
    if (toks.length >= 2) return `${toks[toks.length - 2][0].toUpperCase()} ${toks[toks.length - 1]}`;
    return fullName || "GV";
  }

  function isoToVN(iso) {
    const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : String(iso || "");
  }

  function parseAnyDateToIso(str) {
    const s = String(str || "").trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const m = s.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})$/);
    if (!m) return "";
    let y = parseInt(m[3], 10);
    if (y < 100) y += 2000;
    return `${y}-${String(parseInt(m[2], 10)).padStart(2, "0")}-${String(parseInt(m[1], 10)).padStart(2, "0")}`;
  }

  function dateObjToIso(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function getThuLabel(d) {
    const wd = d.getDay();
    return wd === 0 ? "CN" : String(wd + 1);
  }

  function getMonIndex(d) {
    return (d.getDay() + 6) % 7;
  }

  function ensurePpctStore(yearObj) {
    if (!yearObj) return [];
    if (!Array.isArray(yearObj.ppctList)) yearObj.ppctList = [];
    return yearObj.ppctList;
  }

  // =========================================================================
  // 1. TRÍCH XUẤT VĂN BẢN TIẾNG VIỆT CHUẨN TỪ FILE WORD NHỊ PHÂN `.doc` (OLE2 UTF-16LE!)
  // =========================================================================
  function decodeQuotedPrintableUtf8(str) {
    // Giải mã nội dung MHTML quoted-printable (=XX -> byte UTF-8, =\r\n -> nối dòng)
    const unwrapped = String(str || "").replace(/=\r?\n/g, "");
    const outBytes = [];
    for (let i = 0; i < unwrapped.length; i++) {
      const ch = unwrapped[i];
      if (ch === "=" && i + 2 < unwrapped.length && /^[0-9A-Fa-f]{2}$/.test(unwrapped.slice(i + 1, i + 3))) {
        outBytes.push(parseInt(unwrapped.slice(i + 1, i + 3), 16));
        i += 2;
      } else {
        const code = unwrapped.charCodeAt(i);
        if (code < 128) outBytes.push(code);
        else {
          const enc = new TextEncoder().encode(ch);
          for (let j = 0; j < enc.length; j++) outBytes.push(enc[j]);
        }
      }
    }
    try {
      return new TextDecoder("utf-8", { fatal: false }).decode(new Uint8Array(outBytes));
    } catch {
      return unwrapped;
    }
  }

  function htmlDocToStructuredLines(htmlStr) {
    let h = String(htmlStr || "");
    // Nếu là MHTML (MIME-Version: 1.0 ... Content-Type: text/html) -> bóc phần HTML & giải mã quoted-printable nếu có
    if (/MIME-Version\s*:/i.test(h.slice(0, 600)) || /Content-Type\s*:\s*multipart\//i.test(h.slice(0, 800))) {
      const htmlPartMatch = h.match(/Content-Type\s*:\s*text\/html[\s\S]*?\r?\n\r?\n([\s\S]*?)(?:\r?\n--[A-Za-z0-9_.\-=]+|\s*$)/i);
      if (htmlPartMatch) {
        const partHdr = h.slice(Math.max(0, htmlPartMatch.index), htmlPartMatch.index + 280);
        h = /quoted-printable/i.test(partHdr) ? decodeQuotedPrintableUtf8(htmlPartMatch[1]) : htmlPartMatch[1];
      } else {
        const htmlIdx = h.search(/<html\b|<body\b|<!doctype/i);
        if (htmlIdx >= 0) h = /quoted-printable/i.test(h.slice(0, htmlIdx)) ? decodeQuotedPrintableUtf8(h.slice(htmlIdx)) : h.slice(htmlIdx);
      }
    }

    // Xóa thẻ style, script, head, comment XML
    h = h
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<head[\s\S]*?<\/head>/gi, " ");

    // Dùng DOMParser nếu đang chạy trên trình duyệt để giữ nguyên 100% cấu trúc dòng <tr> và ô <td>/<th> (không gãy dòng giữa ô!)
    if (typeof DOMParser !== "undefined") {
      try {
        const dom = new DOMParser().parseFromString(h, "text/html");
        const body = dom && dom.body;
        if (body) {
          const outLines = [];
          const walk = (node) => {
            if (!node) return;
            if (node.nodeType === 3) {
              const t = String(node.textContent || "").replace(/\s+/g, " ").trim();
              if (t) outLines.push(t);
              return;
            }
            if (node.nodeType !== 1) return;
            const tag = node.tagName.toUpperCase();
            if (tag === "STYLE" || tag === "SCRIPT" || tag === "NOSCRIPT") return;
            if (tag === "TR") {
              const cells = Array.from(node.children)
                .filter(c => c.tagName && (c.tagName.toUpperCase() === "TD" || c.tagName.toUpperCase() === "TH"))
                .map(c => String(c.textContent || "").replace(/\s+/g, " ").trim());
              if (cells.some(Boolean)) outLines.push(cells.join(" | "));
              return;
            }
            if (["P", "H1", "H2", "H3", "H4", "LI"].includes(tag)) {
              const t = String(node.textContent || "").replace(/\s+/g, " ").trim();
              if (t) outLines.push(t);
              return;
            }
            if (tag === "DIV" && !node.querySelector("table,tr,p,div,h1,h2,h3,h4")) {
              const t = String(node.textContent || "").replace(/\s+/g, " ").trim();
              if (t) outLines.push(t);
              return;
            }
            Array.from(node.childNodes).forEach(walk);
          };
          walk(body);
          if (outLines.length >= 3) return outLines.join("\n");
        }
      } catch {}
    }

    // Fallback regex sạch cho môi trường không có DOMParser (Node CI / JSDOM fallback)
    const decodeEnt = (s) => s
      .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"').replace(/&#39;/gi, "'").replace(/&ndash;/gi, "–").replace(/&mdash;/gi, "—")
      .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)))
      .replace(/&#x([0-9a-f]+);/gi, (_, hx) => String.fromCharCode(parseInt(hx, 16)));

    // Chuyển từng <tr>...</tr> thành 1 dòng duy nhất các ô ngăn cách bởi ` | `
    h = h.replace(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi, (_, trInner) => {
      const cells = [];
      trInner.replace(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi, (__, tdInner) => {
        const cleanTd = decodeEnt(tdInner.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
        cells.push(cleanTd);
        return "";
      });
      return cells.some(Boolean) ? ("\n" + cells.join(" | ") + "\n") : "\n";
    });
    h = decodeEnt(
      h.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(?:p|div|h[1-6]|li)>/gi, "\n").replace(/<[^>]+>/g, " ")
    );
    return h.split(/\r?\n/).map(l => l.replace(/[ \t]+/g, " ").trim()).filter(l => l && l !== "|").join("\n");
  }

  function extractBinaryDocText(arrayBuf) {
    const bytes = new Uint8Array(arrayBuf);
    if (!bytes.length) return "";

    // Bỏ qua UTF-8 BOM (EF BB BF) nếu có trước khi nhận dạng định dạng tệp `.doc`!
    let startOff = 0;
    if (bytes.length >= 3 && bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) startOff = 3;
    const headBytes = bytes.subarray(startOff, Math.min(bytes.length, startOff + 512));
    const headAscii = new TextDecoder("utf-8", { fatal: false }).decode(headBytes);

    // 1. Nhận diện HTML-doc hoặc MHTML-doc (bao gồm file `.doc` có UTF-8 BOM xuất từ chính phần mềm QL-GDNN!)
    if (/^\s*(?:<(!doctype|html|meta|\?xml|head|body|table|div)|MIME-Version\s*:|Content-Type\s*:\s*multipart\/)/i.test(headAscii) || /<html\b|<table\b/i.test(headAscii)) {
      const dec = new TextDecoder("utf-8", { fatal: false }).decode(bytes.subarray(startOff));
      return htmlDocToStructuredLines(dec);
    }

    // 2. Nhận diện RTF `.doc` (`{\rtf1...`)
    if (/^\s*\{\\rtf/i.test(headAscii)) {
      const dec = new TextDecoder("utf-8", { fatal: false }).decode(bytes.subarray(startOff));
      return dec
        .replace(/\\u(-?\d+)\??/g, (_, n) => { const c = parseInt(n, 10); return String.fromCharCode(c < 0 ? c + 65536 : c); })
        .replace(/\\cell\b/g, " | ").replace(/\\row\b|\\par\b|\\line\b/g, "\n")
        .replace(/\\[a-z]+\d* ?/gi, "").replace(/[{}]/g, "")
        .split(/\r?\n/).map(l => l.replace(/\s+/g, " ").trim()).filter(l => l && l !== "|").join("\n");
    }

    // 3. OLE2 Binary `.doc` (D0 CF 11 E0 ...): giải mã UTF-16LE tại cả offset 0 và offset 1, chọn kênh nhiều ký tự tiếng Việt hơn!
    let best = "", bestScore = -1;
    const dec16 = new TextDecoder("utf-16le", { fatal: false });
    const vnRe = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/gi;
    const runRe = /[A-Za-z0-9\u00C0-\u024F\u1E00-\u1EFF\s.,:;()/\-\u2013\u2014=+*%"'?!|\r\x07\x0b]{6,}/g;
    for (let off = 0; off <= 1; off++) {
      const usableLen = bytes.length - off - ((bytes.length - off) % 2);
      if (usableLen <= 0) continue;
      const slice = bytes.subarray(off, off + usableLen);
      const rawStr = dec16.decode(slice);
      const chunks = rawStr.match(runRe) || [];
      const joined = chunks.join("\n");
      const score = (joined.match(vnRe) || []).length;
      if (score > bestScore) { bestScore = score; best = joined; }
    }
    // Nếu không phải OLE2 chuẩn (VD file văn bản thuần UTF-8 lưu đuôi .doc) -> thử UTF-8
    const utf8Str = new TextDecoder("utf-8", { fatal: false }).decode(bytes.subarray(startOff));
    const utf8Score = (utf8Str.match(vnRe) || []).length;
    if (utf8Score > bestScore && !/\x00\x00\x00/.test(utf8Str.slice(0, 200))) {
      return utf8Str.split(/\r?\n/).map(l => l.replace(/[ \t]+/g, " ").trim()).filter(Boolean).join("\n");
    }

    best = best.replace(/\x07\x07/g, "\n").replace(/\x07/g, " | ").replace(/\r/g, "\n").replace(/\x0b/g, " ");
    return best.split("\n").map(l => l.replace(/[ \t]+/g, " ").trim()).filter(l => l && l !== "|").join("\n");
  }

  // =========================================================================
  // 2. BÓC TÁCH KHĐT ĐA NGÀNH NGHỀ (THÔNG TIN LỚP + DANH SÁCH GIÁO VIÊN + PHÂN CÔNG MĐ + TỪNG BÀI + TỰ CÂN CHỈNH TỔNG!)
  // =========================================================================
  function reconcileModulesToDeclaredTotals(modules, grandTotals = null) {
    const autoFixes = [];
    // Kiểm tra chéo lỗi gõ nhầm dòng tiêu đề Mô-đun so với tổng các bài con & dòng Tổng cộng (VD: MAAV MĐ3 TH=75 thực tế 57; ĐIAL MĐ5 tổng=109 thực tế 107; TRAH MĐ4 KTMĐ=3 thực tế 2 để tổng=310!)
    (modules || []).forEach(m => {
      const items = m.items || [];
      if (!items.length) return;
      const sumLT = items.reduce((s, it) => s + Number(it.lt || 0), 0);
      const sumTH = items.reduce((s, it) => s + Number(it.th || 0), 0);
      const sumKT = items.reduce((s, it) => s + Number(it.ktdk || 0), 0);
      const sumKTMD = items.reduce((s, it) => s + Number(it.ktmd || 0), 0);
      const actualSum = sumLT + sumTH + sumKT + sumKTMD;
      // Nếu tổng bài con khớp đúng với declaredTotal nhưng declaredTH bị gõ nhầm (như MAAV MĐ3: 15+57+3+3=78 nhưng header TH ghi 75!) -> giữ nguyên bài con, sửa declaredTH!
      if (m.declaredTotal > 0 && actualSum === m.declaredTotal && m.declaredTH > 0 && sumTH !== m.declaredTH && (m.hasSeparateKtCol || m.declaredKT > 0)) {
        autoFixes.push(`${m.ma}: Phát hiện dòng tiêu đề MĐ gõ nhầm TH = ${m.declaredTH}h (thực tế tổng bài con TH = ${sumTH}h khớp tổng ${m.declaredTotal}h) → giữ chuẩn ${sumTH}h.`);
        m.declaredTH = sumTH;
      }
      // Nếu tổng bài con < declaredTotal nhưng khớp với tổng toàn khóa `grandTotals.total` (như ĐIAL MĐ5 ghi nhầm 109 thay vì 107!) -> sửa declaredTotal về actualSum!
      if (grandTotals && grandTotals.total > 0) {
        const sumActualAll = (modules || []).reduce((acc, mm) => acc + (mm.items || []).reduce((a, b) => a + Number(b.lt||0) + Number(b.th||0) + Number(b.ktdk||0) + Number(b.ktmd||0), 0), 0);
        if (sumActualAll === grandTotals.total && actualSum !== m.declaredTotal) {
          autoFixes.push(`${m.ma}: Phát hiện tiêu đề MĐ gõ nhầm Tổng = ${m.declaredTotal}h (tổng bài con = ${actualSum}h khớp Tổng cộng ${grandTotals.total}h) → chuẩn hóa về ${actualSum}h.`);
          m.declaredTotal = actualSum;
          m.declaredLT = sumLT; m.declaredTH = sumTH; m.declaredKT = sumKT; m.declaredKTMD = sumKTMD;
        }
      }
    });
    // Nếu tổng KTMĐ các MĐ vượt quá Tổng cộng KTMĐ (như TRAH MĐ4 KTMĐ=3 làm tổng KTMĐ=11 > 10 và tổng=311 > 310) -> tự điều chỉnh MĐ cuối khớp đúng Tổng cộng!
    if (grandTotals && grandTotals.ktmd > 0 && modules.length) {
      const curKtmdAll = modules.reduce((s, m) => s + (m.items || []).reduce((a, b) => a + Number(b.ktmd || 0), 0), 0);
      if (curKtmdAll > grandTotals.ktmd) {
        const diffK = curKtmdAll - grandTotals.ktmd;
        const lastM = modules[modules.length - 1];
        const ktItem = (lastM.items || []).find(it => it.ktmd > diffK);
        if (ktItem) {
          autoFixes.push(`${lastM.ma}: Tự điều chỉnh KTMĐ (${ktItem.ktmd}h → ${ktItem.ktmd - diffK}h) để tổng toàn khóa khớp 100% dòng Tổng cộng (${grandTotals.total}h / KTMĐ ${grandTotals.ktmd}h).`);
          ktItem.ktmd -= diffK;
          lastM.declaredKTMD = ktItem.ktmd;
          if (lastM.declaredTotal > diffK) lastM.declaredTotal -= diffK;
        }
      }
    }
    (modules || []).forEach(m => {
      const items = m.items || [];
      if (!items.length) return;
      const sumLT = items.reduce((s, it) => s + Number(it.lt || 0), 0);
      const sumTH = items.reduce((s, it) => s + Number(it.th || 0), 0);
      const sumKT = items.reduce((s, it) => s + Number(it.ktdk || 0), 0);
      const sumKTMD = items.reduce((s, it) => s + Number(it.ktmd || 0), 0);

      if (m.declaredKTMD > 0 && sumKTMD === 0) {
        items.push({ ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: m.declaredKTMD, isExam: true });
        autoFixes.push(`${m.ma}: Bổ sung mục "Ôn tập, Kiểm tra kết thúc mô đun" (${m.declaredKTMD}h) cho khớp tổng KHĐT.`);
      } else if (m.declaredKTMD > 0 && sumKTMD !== m.declaredKTMD) {
        const ktmdIt = items.find(it => it.ktmd > 0);
        if (ktmdIt) {
          autoFixes.push(`${m.ma}: Điều chỉnh KTMĐ từ ${ktmdIt.ktmd}h → ${m.declaredKTMD}h cho khớp tổng MĐ.`);
          ktmdIt.ktmd = m.declaredKTMD;
        }
      }

      if (m.declaredLT > 0 && sumLT !== m.declaredLT) {
        const diff = m.declaredLT - sumLT;
        const regItems = items.filter(it => !it.isExam && (it.lt > 0 || it.th > 0)).sort((a, b) => (b.lt + b.th) - (a.lt + a.th));
        if (regItems.length) {
          const target = regItems[0];
          const oldV = target.lt;
          target.lt = Math.max(0, target.lt + diff);
          autoFixes.push(`${m.ma}: Tự cân chỉnh LT bài "${target.ten.slice(0, 35)}" (${oldV}h → ${target.lt}h) để tổng LT = ${m.declaredLT}h.`);
        }
      }

      const expTH = (m.declaredTH > 0) ? m.declaredTH : 0;
      const curKT = items.reduce((s, it) => s + Number(it.ktdk || 0), 0);
      const effectiveExpTH = (m.hasSeparateKtCol || m.declaredKT > 0) ? expTH : Math.max(0, expTH - curKT);
      if (effectiveExpTH > 0 && sumTH !== effectiveExpTH) {
        const diff = effectiveExpTH - sumTH;
        const regItems = items.filter(it => !it.isExam && it.th >= Math.max(0, -diff)).sort((a, b) => b.th - a.th);
        if (regItems.length) {
          const target = regItems[0];
          const oldV = target.th;
          target.th = Math.max(0, target.th + diff);
          autoFixes.push(`${m.ma}: Tự cân chỉnh TH bài "${target.ten.slice(0, 35)}" (${oldV}h → ${target.th}h) để tổng TH = ${effectiveExpTH}h.`);
        }
      }

      if (m.declaredKT > 0 && curKT !== m.declaredKT) {
        const kItems = items.filter(it => it.ktdk > 0);
        if (kItems.length) {
          const lastK = kItems[kItems.length - 1];
          const oldK = lastK.ktdk;
          lastK.ktdk = Math.max(1, lastK.ktdk + (m.declaredKT - curKT));
          autoFixes.push(`${m.ma}: Tự cân chỉnh "${lastK.ten}" (${oldK}h → ${lastK.ktdk}h) để tổng KTĐK = ${m.declaredKT}h.`);
        }
      }
    });
    return autoFixes;
  }

  function scanModulesFromPpctSlice(scanText, isTwoShift) {
    const rawScanLines = String(scanText || "").split(/\r?\n+/).map(x => x.trim()).filter(Boolean);
    // Gộp dòng tiêu đề Mô-đun bị ngắt dòng sau dấu `:` (VD `| I | Mô đun 1:\nAn toàn lao động | 77 | 15 | 28 | 28 | 04 | 02`)
    const scanLines = [];
    for (let i = 0; i < rawScanLines.length; i++) {
      const cur = rawScanLines[i];
      if (/(?:M[OÔ]\s*[-\u2013\u2014]?\s*[ĐD]UN|M[ĐD]|MD)\s*0?\d{1,2}\s*[:.\-\u2013\u2014]?\s*$/i.test(cur) && i + 1 < rawScanLines.length) {
        scanLines.push(cur + " " + rawScanLines[i + 1]);
        i++;
      } else {
        scanLines.push(cur);
      }
    }

    const firstModIdx = scanLines.findIndex(ln =>
      /(?:^|\|\s*)(?:[IVX]+\s*\|\s*)?(?:M[OÔ]\s*[-\u2013\u2014]?\s*[ĐD]UN|M[ĐD]|MD)\s*0?1\b/i.test(ln)
    );
    const hdrText = scanLines.slice(0, firstModIdx > 0 ? firstModIdx : Math.min(8, scanLines.length)).join(" ");
    const hasTwoShiftHdr = /th[uự]c\s*h[aà]nh\s*\(?n2\)?/i.test(hdrText) || (isTwoShift && !/ki[eể]m\s*tra\s*[đd][iị]nh\s*k[yỳ]/i.test(hdrText));
    const hasKtHdr = /ki[eể]m\s*tra\s*[đd][iị]nh\s*k[yỳ]/i.test(hdrText);
    const hasBothTwoShiftAndKt = hasTwoShiftHdr && hasKtHdr; // Bảng 6 cột số như NLAV.23.26: Tổng | LT | TH N1 | TH N2 | KTĐK | KTMĐ
    const hasSeparateKtCol = hasKtHdr && !hasTwoShiftHdr;
    const effTwoShift = isTwoShift || hasTwoShiftHdr;

    const modules = [];
    let curMod = null;

    for (let li = 0; li < scanLines.length; li++) {
      const ln = scanLines[li];
      if (/^\|?\s*t[oổ]ng\s*(?:c[oộ]ng|s[oố])\b/i.test(ln) && modules.some(m => m.items.length > 0)) break;

      let modNum = 0, modTitleClean = "", afterModStr = "";
      const mModInline = ln.match(/(?:^|\|\s*)(?:[IVX]+\s*\|\s*)?((?:M[OÔ]\s*[-\u2013\u2014]?\s*[ĐD]UN|M[ĐD]|MD)\s*0?(\d{1,2})\s*[:.\-\u2013\u2014]\s*[^|]+)/i);
      const mModSplitCol = !mModInline ? ln.match(/(?:^|\|\s*)(?:[IVX]+\s*\|\s*)?(?:M[OÔ]\s*[-\u2013\u2014]?\s*[ĐD]UN|M[ĐD]|MD)\s*0?(\d{1,2})\s*\|\s*([^|]{4,})/i) : null;

      if (mModInline && !/^b[aà]i\s*\d+/i.test(mModInline[1].trim())) {
        modNum = parseInt(mModInline[2], 10);
        const rawT = mModInline[1].trim();
        modTitleClean = rawT.replace(/^(?:M[OÔ]\s*[-\u2013\u2014]?\s*[ĐD]UN|M[ĐD]|MD)\s*0?\d{1,2}\s*[:.\-\u2013\u2014]\s*/i, "").trim();
        afterModStr = ln.slice(ln.indexOf(rawT) + rawT.length);
      } else if (mModSplitCol && !/^b[aà]i\s*\d+/i.test(mModSplitCol[2].trim()) && !/^\d+$/.test(mModSplitCol[2].trim())) {
        modNum = parseInt(mModSplitCol[1], 10);
        modTitleClean = mModSplitCol[2].trim();
        afterModStr = ln.slice(ln.indexOf(modTitleClean) + modTitleClean.length);
      }

      if (modNum > 0 && modNum <= 20 && modTitleClean) {
        if (!/\d/.test(afterModStr) && li + 1 < scanLines.length && /^\|?\s*\d{1,3}(?:\s*\|\s*\d{1,3})*\s*$/.test(scanLines[li + 1])) {
          afterModStr = " | " + scanLines[li + 1];
          li++;
        }
        const numStr = String(modNum).padStart(2, "0");
        const hNums = afterModStr.split("|").map(x => parseInt(x.trim(), 10)).filter(n => !isNaN(n));
        let dTot = 0, dLT = 0, dTH = 0, dKT = 0, dKTMD = 0;
        if (hasBothTwoShiftAndKt && hNums.length >= 6) {
          // 6 cột số: [Tổng_2ca, LT, TH_N1, TH_N2, KTĐK_2ca, KTMĐ] -> quy chuẩn về 1 ca để động cơ 2 ca nhân đúng 100%!
          dLT = hNums[1]; dTH = hNums[2]; dKT = Math.max(1, Math.round(hNums[4] / 2)); dKTMD = hNums[5];
          dTot = dLT + dTH + dKT + dKTMD;
        } else if (hasSeparateKtCol && hNums.length >= 5) {
          dTot = hNums[0]; dLT = hNums[1]; dTH = hNums[2]; dKT = hNums[3]; dKTMD = hNums[4];
        } else if (effTwoShift && hNums.length >= 5) {
          dTot = hNums[0]; dLT = hNums[1]; dTH = hNums[2]; dKT = 0; dKTMD = hNums[4];
        } else if (hNums.length >= 4) {
          if (hNums.length >= 5 && hNums[0] <= 10 && hNums[1] >= 15 && hNums[1] === (hNums[2] + hNums[3] + hNums[4])) {
            dTot = hNums[1]; dLT = hNums[2]; dTH = hNums[3]; dKT = 0; dKTMD = hNums[4];
          } else {
            dTot = hNums[0]; dLT = hNums[1]; dTH = hNums[2]; dKT = 0; dKTMD = hNums[3];
          }
        } else if (hNums.length >= 1) {
          dTot = hNums[0];
        }
        curMod = {
          ma: `MĐ${numStr}`,
          ten: `MÔ ĐUN ${modNum}: ${modTitleClean.toUpperCase()}`,
          declaredTotal: dTot, declaredLT: dLT, declaredTH: dTH, declaredKT: dKT, declaredKTMD: dKTMD,
          hasSeparateKtCol: hasSeparateKtCol || hasBothTwoShiftAndKt,
          items: []
        };
        modules.push(curMod);
        continue;
      }
      if (!curMod) continue;

      let effLine = ln;
      if (li + 1 < scanLines.length && /^\|?\s*\d{1,2}(?:\s*\|\s*\d{1,2})*\s*$/.test(scanLines[li + 1])) {
        effLine = ln + " | " + scanLines[li + 1];
        li++;
      }

      const cols = effLine.split("|").map(x => x.trim()).filter((_, idx, arr) => !(idx === 0 && arr[0] === ""));
      const examRe = /^(?:b[aà]i\s*ki[eể]m\s*tra|ki[eể]m\s*tra|ki[eể]m\s*[đd][iị]nh\s*k[yỳ]|[oô]n(?:\s*t[aậ]p)?\s*(?:,|và|&)?\s*ki[eể]m)/i;
      let titleCell = cols.find(c => /^(?:-?\s*b[aà]i\s*\d+|b[aà]i\s*ki[eể]m\s*tra|ki[eể]m\s*tra|ki[eể]m\s*[đd][iị]nh\s*k[yỳ]|[oô]n(?:\s*t[aậ]p)?\s*(?:,|và|&)?\s*ki[eể]m)/i.test(c));
      let tIdx = titleCell ? cols.indexOf(titleCell) : -1;
      let autoLessonPrefix = "";
      if (!titleCell && cols.length >= 3 && /^\d{1,2}\.?$/.test(cols[0]) && cols[1] && cols[1].length >= 5 && !/^\d+$/.test(cols[1]) && !examRe.test(cols[1])) {
        const sttN = parseInt(cols[0], 10);
        if (sttN >= 1 && sttN <= 30) {
          titleCell = cols[1];
          tIdx = 1;
          autoLessonPrefix = `Bài ${sttN}: `;
        }
      }
      if (!titleCell) continue;

      const cleanRowTitle = (autoLessonPrefix + titleCell.replace(/^[-–—•]+\s*/, "")).replace(/\s{2,}/g, " ").trim();
      const rawTail = cols.slice(tIdx + 1);
      const nums = rawTail.map(c => (/^\d{1,3}$/.test(c) ? parseInt(c, 10) : 0));
      const posNums = nums.filter(n => n > 0);

      const isKtmd = /k[eế]t\s*th[uú]c|[oô]n\s*t[aậ]p/i.test(cleanRowTitle);
      const isExam = /ki[eể]m\s*tra|ki[eể]m\s*[đd][iị]nh\s*k[yỳ]|ki[eể]m\s*tr[aâ]/i.test(cleanRowTitle);

      if (isKtmd) {
        const hrs = posNums[0] || curMod.declaredKTMD || 2;
        if (!curMod.items.some(x => x.ktmd > 0)) {
          curMod.items.push({ ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: hrs, isExam: true });
        }
      } else if (isExam) {
        const is2 = /(?:s[oố]\s*2|\b2\s*$)/i.test(cleanRowTitle);
        let kName = is2 ? "Kiểm tra định kỳ số 2" : "Kiểm tra định kỳ số 1";
        // Nếu file KHĐT gõ nhầm "Kiểm tra định kỳ số 1" 2 lần trong cùng 1 MĐ (như NLAV.23.26 MĐ5) -> tự chuyển lần 2 thành "số 2"!
        if (kName === "Kiểm tra định kỳ số 1" && curMod.items.some(x => x.ten === "Kiểm tra định kỳ số 1")) {
          kName = "Kiểm tra định kỳ số 2";
        }
        let kHrs = posNums[0] || 1;
        if (hasBothTwoShiftAndKt) {
          // Bảng 6 cột 2 ca: cột KTĐK ghi tổng 2 ca (02 -> 1h/ca, 04 -> 2h/ca)!
          kHrs = Math.max(1, Math.round(kHrs / 2));
        } else if (effTwoShift && posNums.length >= 2) {
          if (posNums.length >= 3 && posNums[1] === posNums[2]) kHrs = posNums[1];
          else if (posNums[0] === posNums[1] * 2) kHrs = posNums[1];
        }
        if (!curMod.items.some(x => x.ten === kName)) {
          curMod.items.push({ ten: kName, lt: 0, th: 0, ktdk: kHrs, ktmd: 0, isExam: true });
        }
      } else {
        const totC = nums[0] || 0;
        const lt = nums[1] || 0;
        let th = nums[2] !== undefined ? nums[2] : Math.max(0, totC - lt);
        if (totC > 0 && lt + th === 0) th = totC;
        if (lt + th > 0) {
          curMod.items.push({ ten: cleanRowTitle, lt, th, ktdk: 0, ktmd: 0, isExam: false });
        }
      }
    }
    return modules;
  }

  function parseTrainingPlanText(rawText, fileName = "") {
    const txt = String(rawText || "");
    const meta = {
      maLop: "", tenNghe: "", vocationKey: "", diaDiem: "", tuNgay: "", denNgay: "",
      isTwoShift: false, gv1Full: "", gv2Full: "", teachers: [], moduleGvMap: {},
      detectedMode: "", modules: [], autoFixes: [], totalDeclaredHours: 0
    };

    const mLop = txt.match(/m[aã]\s*l[oớ]p\s*[:\-]?\s*([A-ZĐ]{2,6}\.\d{2}\.\d{2})/i) || String(fileName || "").match(/([A-ZĐ]{2,6}\.\d{2}\.\d{2})/i);
    if (mLop) meta.maLop = mLop[1].toUpperCase();
    const mNghe = txt.match(/(?:1\.\s*ngh[eề]\s*[đd][aà]o\s*t[aạ]o|l[oớ]p\s*s[oơ]\s*c[aấ]p\s*ngh[eề])\s*[:\-]?\s*["“”]?([^\n("“”;|]{4,90})/i);
    if (mNghe) meta.tenNghe = mNghe[1].replace(/["“”]/g, "").trim();
    const mDD = txt.match(/[đd][iị]a\s*[đd]i[eể]m(?:\s*[đd][aà]o\s*t[aạ]o)?\s*[:\-]?\s*([^\n|]{5,110})/i);
    if (mDD) meta.diaDiem = mDD[1].trim();
    const mRange = txt.match(/t[uừ]\s*ng[aà]y\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})\s*[đd][eế]n(?:\s*ng[aà]y)?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i);
    if (mRange) {
      meta.tuNgay = parseAnyDateToIso(mRange[1]);
      meta.denNgay = parseAnyDateToIso(mRange[2]);
    }
    if (/2\s*ca\s*th[uự]c\s*h[aà]nh|565\s*gi[oờ]|568\s*gi[oờ]|th[uự]c\s*h[aà]nh\s*\(?n2\)?/i.test(txt)) meta.isTwoShift = true;

    // Nhận diện tự động 7 ngành nghề phổ biến (từ tên nghề, tên file hoặc mã lớp)
    const lowNghe = normTeacherKey(`${meta.tenNghe} ${fileName} ${meta.maLop}`);
    if (lowNghe.includes("rau an toan") || /\btr[a-z]{2}\b/.test(lowNghe)) meta.vocationKey = "trong_rau_an_toan";
    else if (lowNghe.includes("nam") || /\btn[a-z]{2}\b/.test(lowNghe)) meta.vocationKey = "trong_nam";
    else if (lowNghe.includes("lon rung") || lowNghe.includes("lon nuoi tha") || /\bnl[a-z]{2}\b/.test(lowNghe)) meta.vocationKey = "nuoi_lon_rung";
    else if (lowNghe.includes("trau") || lowNghe.includes("bo") || /\btb[a-z]{2}\b/.test(lowNghe)) meta.vocationKey = "nuoi_trau_bo";
    else if (lowNghe.includes("dien dan dung") || /\bdi[a-z]{2}\b/.test(lowNghe)) meta.vocationKey = "dien_dan_dung";
    else if (lowNghe.includes("may cong nghiep") || /\bma[a-z]{2}\b/.test(lowNghe)) {
      meta.vocationKey = normTeacherKey(txt).includes("trang phuc truyen thong") ? "may_trang_phuc_dt" : "may_cong_nghiep";
    } else if (lowNghe.includes("cntt") || lowNghe.includes("cong nghe thong tin") || lowNghe.includes("tin hoc") || /\bti[a-z]{2}\b/.test(lowNghe)) {
      meta.vocationKey = "cntt_co_ban";
    }

    // Tìm TẤT CẢ vị trí xuất hiện "PHÂN PHỐI CHƯƠNG TRÌNH" (ưu tiên lần xuất hiện SAU CÙNG có chứa bảng chi tiết!)
    const ppctMatches = Array.from(txt.matchAll(/PH[AÂ]N\s*PH[OỐ]I\s*CH[UƯ][OƠ]NG\s*TR[IÌ]NH/gi)).map(m => m.index);
    const lastPpctIdx = ppctMatches.length ? ppctMatches[ppctMatches.length - 1] : -1;

    // --- BÓC TÁCH BẢNG DANH SÁCH GIÁO VIÊN GIẢNG DẠY & PHÂN CÔNG MÔ-ĐUN ---
    const gvSecIdx = txt.search(/DANH\s*S[AÁ]CH\s*GI[AÁ]O\s*VI[EÊ]N/i);
    if (gvSecIdx >= 0) {
      const gvEnd = lastPpctIdx > gvSecIdx ? lastPpctIdx : gvSecIdx + 3200;
      const gvChunk = txt.slice(gvSecIdx, gvEnd);
      const rawGvLines = gvChunk.split(/\r?\n+/).map(x => x.trim()).filter(Boolean);
      const gvLines = [];
      for (let gi0 = 0; gi0 < rawGvLines.length; gi0++) {
        const curG = rawGvLines[gi0];
        if (/^\|?\s*0?[1-9]\s*$/.test(curG) && gi0 + 1 < rawGvLines.length && rawGvLines[gi0 + 1].startsWith("|")) {
          gvLines.push(curG + " " + rawGvLines[gi0 + 1]);
          gi0++;
        } else {
          gvLines.push(curG);
        }
      }
      let curTeacherSlot = "";
      const teachersFound = [];
      let hasParallelAssign = false;

      const thOnlyCountByMod = {};
      for (let gi = 0; gi < gvLines.length; gi++) {
        const gl = gvLines[gi];
        if (/^\|?\s*t[oổ]ng\s*c[oộ]ng/i.test(gl)) break;
        if (/^\|?\s*c[oộ]ng\b/i.test(gl)) continue;
        const mRow = gl.match(/^\|?\s*0?(\d)\s*\|\s*([A-ZÀ-Ỹ][^\d|]{3,45})\s*\|\s*(?:19\d\d|20\d\d)/);
        if (mRow) {
          const nm = mRow[2].trim();
          // Bỏ qua dòng chỉ làm "Chủ nhiệm lớp" không giảng dạy mô-đun nào (như GV3 Nguyễn Thanh Kiều ở lớp NLAV.23.26)!
          const isHomeroomOnly = /ch[uủ]\s*nhi[eệ]m\s*l[oớ]p/i.test(gl) && !/(?:m[oô]\s*[đd]un|mđ|md)\s*0?\d/i.test(gl);
          if (isHomeroomOnly) {
            meta.gvChuNhiem = nm;
            curTeacherSlot = "";
          } else if (teachersFound.length === 0) {
            curTeacherSlot = "N1";
            meta.gv1Full = nm;
            teachersFound.push({ slot: "N1", name: nm, mods: [] });
          } else if (teachersFound.length === 1) {
            curTeacherSlot = "N2";
            meta.gv2Full = nm;
            teachersFound.push({ slot: "N2", name: nm, mods: [] });
          } else {
            curTeacherSlot = "";
          }
        }
        if (curTeacherSlot) {
          // Ghép nhìn trước dòng kế tiếp nếu `(Dạy TH = 30 giờ)` hoặc `(Dạy LT+TH+KT = 47 giờ)` bị xuống dòng dưới!
          const nextLn = (gi + 1 < gvLines.length && !/^\|?\s*\d\s*\|/.test(gvLines[gi + 1]) && !/(?:m[oô]\s*[-\u2013\u2014]?\s*[đd]un|mđ|md)\s*0?\d/i.test(gvLines[gi + 1]))
            ? gvLines[gi + 1]
            : "";
          const glCtx = `${gl} ${nextLn}`;
          const modMatches = Array.from(gl.matchAll(/(?:m[oô]\s*[-\u2013\u2014]?\s*[đd]un|mđ|md)\s*0?(\d{1,2})\b/gi));
          for (const mm of modMatches) {
            const mCode = `MĐ${String(parseInt(mm[1], 10)).padStart(2, "0")}`;
            const hasLtTag = /d[aạ]y\s*lt|\blt\s*\+/i.test(glCtx);
            const isOnlyTh = /\(\s*d[aạ]y\s*th\b/i.test(glCtx) && !hasLtTag;
            if (isOnlyTh) {
              hasParallelAssign = true;
              thOnlyCountByMod[mCode] = (thOnlyCountByMod[mCode] || 0) + 1;
            } else {
              // Chỉ ghi đè chủ trì Lý thuyết/Mô-đun khi có LT hoặc là mô hình chia MĐ độc lập!
              meta.moduleGvMap[mCode] = curTeacherSlot;
            }
            const tObj = teachersFound.find(t => t.slot === curTeacherSlot);
            if (tObj && !tObj.mods.includes(mCode)) tObj.mods.push(mCode);
          }
          // Hỗ trợ dạng liệt kê gộp `MĐ1,2,3,4` hoặc `MĐ 1, 2, 3, 4` (như TBAL.15.25)
          const mGrp = gl.match(/(?:m[oô]\s*[đd]un|mđ|md)\s*0?(\d(?:\s*,\s*0?\d)+)/i);
          if (mGrp) {
            mGrp[1].split(",").forEach(tok => {
              const n = parseInt(tok.trim(), 10);
              if (n >= 1 && n <= 15) {
                const mc = `MĐ${String(n).padStart(2, "0")}`;
                meta.moduleGvMap[mc] = curTeacherSlot;
                const tObj = teachersFound.find(t => t.slot === curTeacherSlot);
                if (tObj && !tObj.mods.includes(mc)) tObj.mods.push(mc);
              }
            });
          }
        }
      }
      meta.teachers = teachersFound;
      if (teachersFound.length <= 1) meta.detectedMode = "1gv_1ca";
      else if (meta.isTwoShift) meta.detectedMode = hasParallelAssign ? "2gv_2ca_song_song" : "2gv_2ca_chia_md";
      else meta.detectedMode = hasParallelAssign ? "2gv_1ca_song_song" : "2gv_1ca_chia_md";
    }

    // --- BÓC TÁCH BẢNG PHÂN PHỐI CHƯƠNG TRÌNH ĐÀO TẠO (THỬ TỪ VỊ TRÍ CUỐI -> ĐẦU -> TOÀN BỘ VĂN BẢN!) ---
    let bestMods = [];
    const candidateSlices = [];
    for (let i = ppctMatches.length - 1; i >= 0; i--) {
      candidateSlices.push(txt.slice(ppctMatches[i]));
    }
    candidateSlices.push(txt);

    for (const sl of candidateSlices) {
      const found = scanModulesFromPpctSlice(sl, meta.isTwoShift);
      const withItems = found.filter(m => m.items.length > 0);
      if (withItems.length > bestMods.filter(m => m.items.length > 0).length) {
        bestMods = withItems;
      }
      if (bestMods.length >= 2) break;
      // Giữ lại bảng tổng hợp Mô-đun (Mục 9) nếu chưa có bảng chi tiết từng bài
      if (!bestMods.length && found.length >= 2) bestMods = found;
    }

    // Xử lý an toàn khi file KHĐT chỉ có Bảng tổng hợp Mô-đun (không có chi tiết từng bài) hoặc nhận diện được ngành nghề chuẩn!
    const hasDetailedItems = bestMods.some(m => m.items && m.items.length > 0);
    if (bestMods.length > 0 && !hasDetailedItems) {
      // Nếu khớp khung chuẩn của ngành nghề đã nhận diện -> nạp chi tiết bài học từ khung chuẩn và cân chỉnh theo đúng tổng KHĐT!
      const preset = meta.vocationKey && VOCATION_PRESETS[meta.vocationKey];
      if (preset && preset.modules.length === bestMods.length) {
        bestMods = bestMods.map((m, i) => Object.assign({}, m, {
          items: JSON.parse(JSON.stringify(preset.modules[i].items))
        }));
        meta.autoFixes.push(`Đã tự động ghép chi tiết bài học chuẩn nghề ${preset.name} vào ${bestMods.length} Mô-đun của file KHĐT.`);
      } else {
        // Ngành nghề bất kỳ khác chỉ có bảng tổng hợp MĐ -> tự sinh khung bài chuẩn theo đúng số giờ LT/TH/KTĐK/KTMĐ của từng MĐ!
        bestMods.forEach(m => {
          const lt = m.declaredLT || Math.max(2, Math.round((m.declaredTotal || 40) * 0.25));
          const ktmd = m.declaredKTMD || 2;
          const ktdk = m.declaredKT || 2;
          const th = Math.max(2, (m.declaredTH || Math.max(4, (m.declaredTotal || 40) - lt - ktmd)) - (m.hasSeparateKtCol ? 0 : ktdk));
          const lt1 = Math.floor(lt / 2), lt2 = lt - lt1;
          const th1 = Math.floor(th / 2), th2 = th - th1;
          const k1 = Math.max(1, Math.floor(ktdk / 2)), k2 = Math.max(0, ktdk - k1);
          m.items = [
            { ten: `Bài 1: Nội dung lý thuyết & thực hành phần 1 (${m.ma})`, lt: lt1, th: th1, ktdk: 0, ktmd: 0 },
            { ten: "Kiểm tra định kỳ số 1", lt: 0, th: 0, ktdk: k1, ktmd: 0, isExam: true },
            { ten: `Bài 2: Nội dung lý thuyết & thực hành phần 2 (${m.ma})`, lt: lt2, th: th2, ktdk: 0, ktmd: 0 },
            ...(k2 > 0 ? [{ ten: "Kiểm tra định kỳ số 2", lt: 0, th: 0, ktdk: k2, ktmd: 0, isExam: true }] : []),
            { ten: "Ôn tập, Kiểm tra kết thúc mô đun", lt: 0, th: 0, ktdk: 0, ktmd: ktmd, isExam: true }
          ];
        });
        meta.autoFixes.push(`File KHĐT chỉ có bảng phân bổ tổng Mô-đun — đã tự động tạo khung bài chi tiết khớp 100% số giờ của ${bestMods.length} Mô-đun.`);
      }
    } else if (bestMods.length === 0 && meta.vocationKey && VOCATION_PRESETS[meta.vocationKey]) {
      // File KHĐT đã đọc đúng thông tin lớp/GV/ngành nghề nhưng bảng PPCT bị mã hóa hoặc thiếu trang cuối -> tự liên kết khung chuẩn của đúng ngành nghề đó!
      const preset = VOCATION_PRESETS[meta.vocationKey];
      bestMods = JSON.parse(JSON.stringify(preset.modules));
      meta.autoFixes.push(`Đã nhận diện nghề "${preset.name}" từ file KHĐT và tự động áp dụng khung chuẩn ${bestMods.length} Mô-đun (giữ nguyên thông tin lớp, ngày học & phân công giáo viên từ file).`);
    }

    meta.modules = bestMods.filter(m => m.items && m.items.length > 0);
    if (meta.modules.length > 0) {
      const mGrand = txt.slice(lastPpctIdx >= 0 ? lastPpctIdx : 0).match(/t[oổ]ng\s*c[oộ]ng\s*\|\s*(\d{2,3})\s*\|\s*(\d{1,3})\s*\|\s*(\d{1,3})\s*\|\s*(\d{1,3})(?:\s*\|\s*(\d{1,2}))?/i);
      const grandTotals = mGrand ? {
        total: parseInt(mGrand[1], 10) || 0,
        lt: parseInt(mGrand[2], 10) || 0,
        th: parseInt(mGrand[3], 10) || 0,
        kt: mGrand[5] ? (parseInt(mGrand[4], 10) || 0) : 0,
        ktmd: mGrand[5] ? (parseInt(mGrand[5], 10) || 0) : (parseInt(mGrand[4], 10) || 0)
      } : null;
      meta.autoFixes = meta.autoFixes.concat(reconcileModulesToDeclaredTotals(meta.modules, grandTotals));
      meta.totalDeclaredHours = meta.modules.reduce((s, m) => s + Number(m.declaredTotal || 0), 0);
    }
    return meta;
  }

  // =========================================================================
  // 3. MA TRẬN CHỐNG TRÙNG NGÀY DẠY & KIỂM SOÁT TRẦN GIỜ TUẦN (TT 05/2026/TT-BGDĐT)
  // =========================================================================
  function getIsoWeekKey(d) {
    const tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = tmp.getUTCDay() || 7;
    tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
    const wk = Math.ceil((((tmp - yearStart) / 86400000) + 1) / 7);
    return `${tmp.getUTCFullYear()}-W${String(wk).padStart(2, "0")}`;
  }

  function buildTeacherBusyDatesMap(yearObj, excludeClassCode = "", selectedParallelIds = []) {
    const busyMap = new Map(); // normTeacherKey -> { dates: Map<iso, Set<maLop>>, weekHrs: Map<isoWeek, number> }
    const addBusy = (tName, iso, maLop, hrs) => {
      const k = normTeacherKey(tName);
      if (!k || !iso) return;
      if (!busyMap.has(k)) busyMap.set(k, { dates: new Map(), weekHrs: new Map() });
      const entry = busyMap.get(k);
      if (!entry.dates.has(iso)) entry.dates.set(iso, new Set());
      entry.dates.get(iso).add(maLop);
      const dObj = new Date(iso + "T00:00:00");
      if (!isNaN(dObj.getTime())) {
        const wk = getIsoWeekKey(dObj);
        entry.weekHrs.set(wk, (entry.weekHrs.get(wk) || 0) + Number(hrs || 0));
      }
    };

    const list = ensurePpctStore(yearObj);
    const idFilter = Array.isArray(selectedParallelIds) && selectedParallelIds.length ? new Set(selectedParallelIds) : null;
    list.forEach(p => {
      if (!p || !Array.isArray(p.rows)) return;
      if (excludeClassCode && String(p.maLop || "").toUpperCase() === String(excludeClassCode || "").toUpperCase()) return;
      if (idFilter && !idFilter.has(p.id) && !idFilter.has(p.maLop)) return;
      p.rows.forEach(r => {
        if (r.isModuleHeader || !r.dateIso) return;
        const h1 = (r.thN1 || 0) + (r.ktN1 || 0) + (!r.gvN2 ? ((r.lt || 0) + (r.ktmd || 0)) : 0);
        const h2 = (r.thN2 || 0) + (r.ktN2 || 0) + (!r.gvN1 ? ((r.lt || 0) + (r.ktmd || 0)) : 0);
        if (r.gvN1) {
          addBusy(r.gvN1, r.dateIso, p.maLop, h1);
          if (p.gv1Full && normTeacherKey(r.gvN1) === normTeacherKey(p.gv1Short)) addBusy(p.gv1Full, r.dateIso, p.maLop, h1);
        }
        if (r.gvN2) {
          addBusy(r.gvN2, r.dateIso, p.maLop, h2);
          if (p.gv2Full && normTeacherKey(r.gvN2) === normTeacherKey(p.gv2Short)) addBusy(p.gv2Full, r.dateIso, p.maLop, h2);
        }
      });
    });
    return busyMap;
  }

  function isTeacherBusyOnDate(busyMap, teacherNames, iso) {
    for (const nm of teacherNames) {
      const k = normTeacherKey(nm);
      if (k && busyMap.has(k) && busyMap.get(k).dates.has(iso)) {
        return Array.from(busyMap.get(k).dates.get(iso));
      }
    }
    return null;
  }

  function getTeacherOtherClassWeekHours(busyMap, teacherNames, weekKey) {
    let mx = 0;
    for (const nm of teacherNames) {
      const k = normTeacherKey(nm);
      if (k && busyMap.has(k)) {
        mx = Math.max(mx, busyMap.get(k).weekHrs.get(weekKey) || 0);
      }
    }
    return mx;
  }

  // =========================================================================
  // 4. THUẬT TOÁN CHIA LỊCH GIẢNG DẠY ĐỈNH CAO (TT 05/2026/TT-BGDĐT — 5 MÔ HÌNH — BUỔI 3–5H — KTMĐ LIỀN MẠCH!)
  // =========================================================================
  function splitDayIntoValidSessions(dayHrs, sessionPair, preferredS1 = 4) {
    // Nguyên tắc cứng: mỗi buổi >= 3 giờ và <= 5 giờ (tối đa 8h/ngày)
    // - 3, 4, 5h -> 1 buổi (3h / 4h / 5h)
    // - 6h -> 3h + 3h
    // - 7h -> 4h + 3h
    // - 8h -> 4h + 4h (hoặc 5h + 3h / 3h + 5h theo tùy chọn!)
    if (dayHrs <= 5) {
      return [{ label: sessionPair[0], cap: dayHrs }];
    }
    if (dayHrs === 6) {
      return [{ label: sessionPair[0], cap: 3 }, { label: sessionPair[1], cap: 3 }];
    }
    if (dayHrs === 7) {
      const s1 = preferredS1 === 3 ? 3 : 4;
      return [{ label: sessionPair[0], cap: s1 }, { label: sessionPair[1], cap: 7 - s1 }];
    }
    const s1 = Math.max(3, Math.min(5, preferredS1 || 4));
    return [{ label: sessionPair[0], cap: s1 }, { label: sessionPair[1], cap: dayHrs - s1 }];
  }

  function generatePpctSchedule(cfg = {}, yearObj = null) {
    const mode = MODE_META[cfg.mode] ? cfg.mode : "2gv_1ca_chia_md";
    const modeInfo = MODE_META[mode];
    const rawMods = Array.isArray(cfg.modules) && cfg.modules.length ? JSON.parse(JSON.stringify(cfg.modules)) : [];
    if (!rawMods.length) {
      throw new Error("Chưa chọn ngành nghề hoặc chưa nạp file Kế hoạch đào tạo (0 mô-đun)! Hãy chọn nghề hoặc bấm 📎 Thêm nguồn KHĐT trước khi lập PPCT.");
    }

    const autoFixes = reconcileModulesToDeclaredTotals(rawMods);
    const maLop = String(cfg.maLop || "LOP.26").trim().toUpperCase();
    const tenNghe = String(cfg.tenNghe || "Đào tạo nghề sơ cấp").trim();
    const diaDiem = String(cfg.diaDiem || "Hoài Ân, tỉnh Gia Lai").trim();
    const startIso = parseAnyDateToIso(cfg.tuNgay) || "2026-09-27";
    const endIso = parseAnyDateToIso(cfg.denNgay) || "2026-12-27";
    const totalDaysTarget = Math.max(10, Math.min(120, parseInt(cfg.totalDays || 60, 10) || 60));
    const sessionPair = Array.isArray(cfg.sessionPair) && cfg.sessionPair.length === 2
      ? cfg.sessionPair
      : (cfg.sessionPairKey === "chieu_toi" ? ["Chiều", "Tối"] : (cfg.sessionPairKey === "sang_toi" ? ["Sáng", "Tối"] : ["Sáng", "Chiều"]));
    const prefS1 = Math.max(3, Math.min(5, parseInt(cfg.maxSession1Hours || 4, 10) || 4));
    const gv1Full = String(cfg.gv1Full || "Giáo viên 1").trim();
    const gv2Full = String(cfg.gv2Full || (modeInfo.isTwoTeacher ? "Giáo viên 2" : "")).trim();
    const gv1Short = String(cfg.gv1Short || toShortTeacherName(gv1Full)).trim();
    const gv2Short = gv2Full ? String(cfg.gv2Short || toShortTeacherName(gv2Full)).trim() : "";

    const moduleGvMap = Object.assign({}, cfg.moduleGvMap || {});
    rawMods.forEach((m, mi) => {
      const mCode = m.ma || `MĐ${String(mi + 1).padStart(2, "0")}`;
      if (!moduleGvMap[mCode]) {
        moduleGvMap[mCode] = mode === "1gv_1ca" ? "N1" : (mi < Math.ceil(rawMods.length * 0.6) ? "N1" : "N2");
      }
    });

    // Danh sách ngày lễ Sở GD&ĐT Gia Lai 2026 (gồm 24/11/2026) + ngày nghỉ GV bổ sung
    const holidaySet = new Set(DEFAULT_HOLIDAYS_2026.map(h => h.iso));
    if (cfg.customHolidaysText) {
      String(cfg.customHolidaysText).split(/[,;\n\s]+/).forEach(tok => {
        const iso = parseAnyDateToIso(tok);
        if (iso) holidaySet.add(iso);
      });
    }

    // Ma trận chống trùng ngày dạy 2 lớp song song + kiểm soát trần 40h/tuần (TT 05/2026)
    const busyMap = cfg.avoidConflict !== false
      ? buildTeacherBusyDatesMap(yearObj, maLop, cfg.parallelClassIds || [])
      : new Map();
    const isParallelTwoClasses = Boolean(cfg.parallelTwoClassesMode || (Array.isArray(cfg.parallelClassIds) && cfg.parallelClassIds.length > 0));
    const maxWeeklyPerTeacher = isParallelTwoClasses ? 20 : 40;

    // Hàng đợi nhiệm vụ (taskQueue) khớp chính xác 100% số tiết PPCT
    const taskQueue = [];
    rawMods.forEach((m, mi) => {
      const mCode = m.ma || `MĐ${String(mi + 1).padStart(2, "0")}`;
      const owner = mode === "1gv_1ca" ? "N1" : (moduleGvMap[mCode] || "N1");
      (m.items || []).forEach(it => {
        if (it.lt > 0) taskQueue.push({ modIdx: mi, modCode: mCode, modTitle: m.ten, ten: it.ten, kind: "lt", hrs: Number(it.lt), owner, isExam: false, atomic: false });
        if (it.th > 0) taskQueue.push({ modIdx: mi, modCode: mCode, modTitle: m.ten, ten: it.ten, kind: "th", hrs: Number(it.th), owner, isExam: false, atomic: false });
        if (it.ktdk > 0) taskQueue.push({ modIdx: mi, modCode: mCode, modTitle: m.ten, ten: it.ten, kind: "ktdk", hrs: Number(it.ktdk), owner, isExam: true, atomic: true });
        if (it.ktmd > 0) taskQueue.push({ modIdx: mi, modCode: mCode, modTitle: m.ten, ten: it.ten, kind: "ktmd", hrs: Number(it.ktmd), owner, isExam: true, atomic: true });
      });
    });

    const totalStudentHours = taskQueue.reduce((s, t) => s + t.hrs, 0);
    const totalTeacherHoursTarget = taskQueue.reduce((s, t) => {
      if (modeInfo.isTwoShift && (t.kind === "th" || t.kind === "ktdk")) return s + t.hrs * 2;
      return s + t.hrs;
    }, 0);

    // Sinh danh sách ngày học ứng viên (tuân thủ cứng TT 05/2026: né lễ Gia Lai 2026 gồm 24/11, ưu tiên ma trận lệch ngày 0 trùng cho Trường hợp F!)
    const dStart = new Date(startIso + "T00:00:00");
    const dEnd = new Date(endIso + "T00:00:00");
    if (isNaN(dStart.getTime())) throw new Error("Ngày bắt đầu không hợp lệ!");
    const effEnd = (!isNaN(dEnd.getTime()) && dEnd >= dStart) ? dEnd : new Date(dStart.getTime() + 95 * 86400000);

    const skippedHolidays = [];
    const avoidedConflicts = [];
    const nonOverlapDays = [];
    const shareableDays = []; // Trường hợp F dự phòng: ngày lớp kia dạy <= 4h -> lớp này có thể ghép tối đa min(4, 8 - lớp kia) giờ (vẫn >= 3h/buổi!)
    const teacherCheckList = mode === "1gv_1ca" ? [gv1Full, gv1Short] : [gv1Full, gv1Short, gv2Full, gv2Short];

    const getTeacherBusyDayHours = (iso) => {
      let mx = 0;
      const list = ensurePpctStore(yearObj);
      const idFilter = Array.isArray(cfg.parallelClassIds) && cfg.parallelClassIds.length ? new Set(cfg.parallelClassIds) : null;
      list.forEach(p => {
        if (!p || !Array.isArray(p.rows)) return;
        if (maLop && String(p.maLop || "").toUpperCase() === maLop) return;
        if (idFilter && !idFilter.has(p.id) && !idFilter.has(p.maLop)) return;
        let hDay = 0;
        p.rows.forEach(r => {
          if (r.isModuleHeader || r.dateIso !== iso) return;
          const rGv = [r.gvN1, r.gvN2].map(normTeacherKey).filter(Boolean);
          const matchT = teacherCheckList.some(t => { const nk = normTeacherKey(t); return nk && rGv.includes(nk); });
          if (matchT) hDay += (r.lt || 0) + (r.thN1 || r.thN2 || 0) + (r.ktN1 || r.ktN2 || 0) + (r.ktmd || 0);
        });
        mx = Math.max(mx, hDay);
      });
      return mx;
    };

    let cursor = new Date(dStart.getTime());
    let guard = 0;
    while (cursor <= effEnd && guard < 420) {
      guard++;
      const iso = dateObjToIso(cursor);
      if (holidaySet.has(iso)) {
        const hInfo = DEFAULT_HOLIDAYS_2026.find(h => h.iso === iso);
        skippedHolidays.push({ iso, dateVN: isoToVN(iso), label: hInfo ? hInfo.label : "Ngày nghỉ lễ" });
      } else {
        const busyWith = isTeacherBusyOnDate(busyMap, teacherCheckList, iso);
        if (busyWith) {
          avoidedConflicts.push({ iso, dateVN: isoToVN(iso), classes: busyWith });
          const otherH = getTeacherBusyDayHours(iso);
          if (isParallelTwoClasses && otherH <= 5 && (8 - otherH) >= 3) {
            shareableDays.push({ dateObj: new Date(cursor.getTime()), maxCap: Math.min(4, 8 - otherH) });
          }
        } else {
          nonOverlapDays.push({ dateObj: new Date(cursor.getTime()), maxCap: isParallelTwoClasses ? 8 : 8 });
        }
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    // Ưu tiên 1: Dùng 100% ngày LỆCH NHAU không trùng; nếu trong khung ngày chưa đủ 60 ngày -> bổ sung ngày ghép hợp lệ (<=4h/lớp, tổng 2 lớp <=8h) rồi mới mở rộng sau ngày kết thúc
    let candidatePool = nonOverlapDays.slice();
    if (candidatePool.length < totalDaysTarget && shareableDays.length) {
      for (const sd of shareableDays) {
        if (candidatePool.length >= totalDaysTarget) break;
        candidatePool.push(sd);
      }
      candidatePool.sort((a, b) => a.dateObj - b.dateObj);
    }
    while (candidatePool.length < totalDaysTarget && guard < 680) {
      guard++;
      const iso = dateObjToIso(cursor);
      if (!holidaySet.has(iso)) {
        const busyWith = isTeacherBusyOnDate(busyMap, teacherCheckList, iso);
        if (!busyWith) candidatePool.push({ dateObj: new Date(cursor.getTime()), maxCap: 8 });
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    // Chọn chính xác `totalDaysTarget` ngày trải đều (linh hoạt thứ T2 -> CN từng tuần)
    let pickedEntries = [];
    if (candidatePool.length <= totalDaysTarget) {
      pickedEntries = candidatePool.slice(0, totalDaysTarget);
    } else {
      const uniqMap = new Map();
      uniqMap.set(dateObjToIso(candidatePool[0].dateObj), candidatePool[0]);
      uniqMap.set(dateObjToIso(candidatePool[candidatePool.length - 1].dateObj), candidatePool[candidatePool.length - 1]);
      const innerCount = Math.max(0, totalDaysTarget - 2);
      const innerPool = candidatePool.slice(1, candidatePool.length - 1);
      for (let i = 0; i < innerCount; i++) {
        const idx = Math.floor(((i + 0.5) * innerPool.length) / innerCount);
        const ent = innerPool[Math.min(innerPool.length - 1, idx)];
        uniqMap.set(dateObjToIso(ent.dateObj), ent);
      }
      for (const ent of candidatePool) {
        if (uniqMap.size >= totalDaysTarget) break;
        const k = dateObjToIso(ent.dateObj);
        if (!uniqMap.has(k)) uniqMap.set(k, ent);
      }
      pickedEntries = Array.from(uniqMap.values()).sort((a, b) => a.dateObj - b.dateObj).slice(0, totalDaysTarget);
    }

    const pickedDates = pickedEntries.map(e => e.dateObj);
    const dayMaxCaps = pickedEntries.map(e => e.maxCap);
    const nDays = pickedDates.length;

    // Tính giới hạn tuần của từng ngày theo TT 05/2026 (1 lớp <= 40h/tuần; 2 lớp song song <= 40h/tuần cộng gộp & <= 20h/tuần/lớp nếu đủ sức chứa!)
    const dayWeekKeys = pickedDates.map(d => getIsoWeekKey(d));
    const uniqueWeeks = Array.from(new Set(dayWeekKeys));
    const wkAllowedMap = new Map();
    uniqueWeeks.forEach(wk => {
      const otherWk = getTeacherOtherClassWeekHours(busyMap, teacherCheckList, wk);
      const hardCap = Math.max(12, 40 - otherWk);
      const softCap = isParallelTwoClasses ? Math.min(hardCap, 20) : hardCap;
      wkAllowedMap.set(wk, { softCap, hardCap, otherWk });
    });
    // Kiểm tra tổng softCap có đủ gánh `totalStudentHours` không; nếu tổng mềm nhỏ hơn tổng giờ -> mở dần lên `hardCap` (vẫn đảm bảo tuyệt đối <= 40h/tuần!)
    let totalSoftCap = 0;
    uniqueWeeks.forEach(wk => {
      const daysInWk = dayWeekKeys.filter(w => w === wk).length;
      const capObj = wkAllowedMap.get(wk);
      totalSoftCap += Math.min(capObj.softCap, daysInWk * 8);
    });
    const useWeekCap = (wk) => {
      const c = wkAllowedMap.get(wk);
      return totalSoftCap >= totalStudentHours ? c.softCap : c.hardCap;
    };

    // Phân bổ tổng giờ học viên mỗi ngày (3..maxCap giờ/ngày, đảm bảo tổng từng tuần <= useWeekCap(wk) & tổng 60 ngày = totalStudentHours!)
    const baseH = Math.max(3, Math.min(8, Math.floor(totalStudentHours / nDays)));
    const dailyStudentHours = pickedEntries.map(e => Math.min(e.maxCap, baseH));
    const getWkSum = (wk) => dailyStudentHours.reduce((s, h, i) => dayWeekKeys[i] === wk ? s + h : s, 0);

    let rem = totalStudentHours - dailyStudentHours.reduce((a, b) => a + b, 0);
    let safety = 0;
    while (rem !== 0 && safety < 1500) {
      safety++;
      let progressed = false;
      if (rem > 0) {
        for (let i = nDays - 1; i >= 0 && rem > 0; i--) {
          const wk = dayWeekKeys[i];
          const lim = safety < 800 ? useWeekCap(wk) : wkAllowedMap.get(wk).hardCap;
          if (dailyStudentHours[i] < dayMaxCaps[i] && getWkSum(wk) < lim) {
            dailyStudentHours[i]++; rem--; progressed = true;
          }
        }
        if (!progressed) {
          for (let i = nDays - 1; i >= 0 && rem > 0; i--) {
            if (dailyStudentHours[i] < 8) { dailyStudentHours[i]++; rem--; progressed = true; }
          }
        }
      } else {
        for (let i = 0; i < nDays && rem < 0; i++) {
          if (dailyStudentHours[i] > 3) { dailyStudentHours[i]--; rem++; progressed = true; }
        }
      }
      if (!progressed) break;
    }

    // KHÓA LIỀN MẠCH BÀI KIỂM TRA (KTĐK & KTMĐ >= 2 tiết): Không xé lẻ qua 2 ngày VÀ không xé lẻ giữa Sáng–Chiều!
    const simulateAndAlignAtomic = () => {
      for (let pass = 0; pass < 6; pass++) {
        let adjusted = false;
        let qi = 0, qrem = taskQueue.length ? taskQueue[0].hrs : 0;
        for (let di = 0; di < nDays && qi < taskQueue.length; di++) {
          const sessions = splitDayIntoValidSessions(dailyStudentHours[di], sessionPair, prefS1);
          let dayConsumed = 0;
          for (let si = 0; si < sessions.length && qi < taskQueue.length; si++) {
            let srem = sessions[si].cap;
            while (srem > 0 && qi < taskQueue.length) {
              const tk = taskQueue[qi];
              if (tk.atomic && tk.hrs >= 2 && qrem === tk.hrs && srem < tk.hrs) {
                const need = tk.hrs - srem;
                // Thử tăng ngày hiện tại (nếu <= dayMaxCaps) hoặc đẩy phần thừa sang ngày kế tiếp (giữ >= 3h/ngày!)
                if (si === sessions.length - 1) {
                  if (dailyStudentHours[di] + need <= dayMaxCaps[di] && di + 1 < nDays && dailyStudentHours[di + 1] - need >= 3) {
                    dailyStudentHours[di] += need;
                    dailyStudentHours[di + 1] -= need;
                    adjusted = true; break;
                  } else if (dailyStudentHours[di] - srem >= 3 && di + 1 < nDays && dailyStudentHours[di + 1] + srem <= dayMaxCaps[di + 1]) {
                    dailyStudentHours[di] -= srem;
                    dailyStudentHours[di + 1] += srem;
                    adjusted = true; break;
                  }
                } else {
                  // Buổi 1 (Sáng) còn thiếu giờ -> điều chỉnh độ dài ngày để bài kiểm tra rơi trọn vào buổi 2 (Chiều) hoặc sang ngày sau!
                  const remainDay = dailyStudentHours[di] - dayConsumed;
                  if (dailyStudentHours[di] - srem >= 3 && di + 1 < nDays && dailyStudentHours[di + 1] + srem <= dayMaxCaps[di + 1]) {
                    dailyStudentHours[di] -= srem;
                    dailyStudentHours[di + 1] += srem;
                    adjusted = true; break;
                  }
                }
              }
              const take = Math.min(srem, qrem);
              srem -= take;
              qrem -= take;
              dayConsumed += take;
              if (qrem <= 0) {
                qi++;
                qrem = qi < taskQueue.length ? taskQueue[qi].hrs : 0;
              }
            }
            if (adjusted) break;
          }
          if (adjusted) break;
        }
        if (!adjusted) break;
      }
    };
    simulateAndAlignAtomic();

    // Tính số tuần lịch (Cột A)
    const dayMetaList = [];
    let weekNum = 1;
    pickedDates.forEach((d, idx) => {
      if (idx > 0) {
        const prev = pickedDates[idx - 1];
        const diffDays = Math.round((d - prev) / 86400000);
        if (diffDays >= 7 || getMonIndex(d) <= getMonIndex(prev)) weekNum++;
      }
      dayMetaList.push({
        week: weekNum,
        isoWeekKey: getIsoWeekKey(d),
        dayNum: idx + 1,
        dateObj: d,
        dateIso: dateObjToIso(d),
        dateVN: isoToVN(dateObjToIso(d)),
        thu: getThuLabel(d),
        targetHrs: dailyStudentHours[idx]
      });
    });

    // PHÂN BỔ BÀI HỌC VÀO TỪNG BUỔI (ĐỦ 5 MÔ HÌNH PHÂN CÔNG — TÁCH BÀI — NGẮT MÔ-ĐUN ĐỘC LẬP!)
    const rows = [];
    let qIdx = 0;
    let qRem = taskQueue.length ? taskQueue[0].hrs : 0;
    let activeModIdx = -1;
    const moduleExamDates = {};
    const weeklyAuditMap = new Map();

    const emitModuleHeaderIfNeeded = (modIdx, modCode, modTitle) => {
      if (modIdx !== activeModIdx) {
        activeModIdx = modIdx;
        rows.push({ isModuleHeader: true, modIdx, modCode, content: modTitle });
      }
    };

    for (const dm of dayMetaList) {
      const sessions = splitDayIntoValidSessions(dm.targetHrs, sessionPair, prefS1);
      for (const ses of sessions) {
        let sesRem = ses.cap;
        while (sesRem > 0 && qIdx < taskQueue.length) {
          const task = taskQueue[qIdx];
          emitModuleHeaderIfNeeded(task.modIdx, task.modCode, task.modTitle);
          const take = Math.min(sesRem, qRem);

          let gvN1 = "", gvN2 = "";
          let lt = 0, thN1 = 0, thN2 = 0, ktN1 = 0, ktN2 = 0, ktmd = 0;

          if (mode === "1gv_1ca") {
            gvN1 = gv1Short;
            if (task.kind === "lt") lt = take;
            else if (task.kind === "th") thN1 = take;
            else if (task.kind === "ktdk") ktN1 = take;
            else if (task.kind === "ktmd") ktmd = take;
          } else if (mode === "2gv_1ca_chia_md") {
            if (task.owner === "N1") {
              gvN1 = gv1Short;
              if (task.kind === "lt") lt = take;
              else if (task.kind === "th") thN1 = take;
              else if (task.kind === "ktdk") ktN1 = take;
              else if (task.kind === "ktmd") ktmd = take;
            } else {
              gvN2 = gv2Short;
              if (task.kind === "lt") lt = take;
              else if (task.kind === "th") thN2 = take;
              else if (task.kind === "ktdk") ktN2 = take;
              else if (task.kind === "ktmd") ktmd = take;
            }
          } else if (mode === "2gv_2ca_song_song") {
            if (task.kind === "lt") {
              if (task.owner === "N1") gvN1 = gv1Short; else gvN2 = gv2Short;
              lt = take;
            } else if (task.kind === "ktmd") {
              if (task.owner === "N1") gvN1 = gv1Short; else gvN2 = gv2Short;
              ktmd = take;
            } else if (task.kind === "th") {
              gvN1 = gv1Short; gvN2 = gv2Short; thN1 = take; thN2 = take;
            } else if (task.kind === "ktdk") {
              gvN1 = gv1Short; gvN2 = gv2Short; ktN1 = take; ktN2 = take;
            }
          } else if (mode === "2gv_2ca_chia_md") {
            // MÔ HÌNH 4: 2 GV dạy 2 ca KHÔNG song song — mỗi GV phụ trách trọn bộ Mô-đun riêng (dạy cả 2 ca N1 & N2 của Mô-đun đó!)
            if (task.owner === "N1") {
              gvN1 = gv1Short;
              if (task.kind === "lt") lt = take;
              else if (task.kind === "th") { thN1 = take; thN2 = take; }
              else if (task.kind === "ktdk") { ktN1 = take; ktN2 = take; }
              else if (task.kind === "ktmd") ktmd = take;
            } else {
              gvN2 = gv2Short;
              if (task.kind === "lt") lt = take;
              else if (task.kind === "th") { thN1 = take; thN2 = take; }
              else if (task.kind === "ktdk") { ktN1 = take; ktN2 = take; }
              else if (task.kind === "ktmd") ktmd = take;
            }
          } else {
            // MÔ HÌNH 5: 2 GV dạy 1 ca SONG SONG cùng Mô-đun — GV chủ trì MĐ dạy LT + KTMĐ, GV kia phối hợp dạy TH + KTĐK (1 ca)!
            if (task.kind === "lt" || task.kind === "ktmd") {
              if (task.owner === "N1") gvN1 = gv1Short; else gvN2 = gv2Short;
              if (task.kind === "lt") lt = take; else ktmd = take;
            } else {
              const thOwner = task.owner === "N1" ? "N2" : "N1";
              if (thOwner === "N1") {
                gvN1 = gv1Short;
                if (task.kind === "th") thN1 = take; else ktN1 = take;
              } else {
                gvN2 = gv2Short;
                if (task.kind === "th") thN2 = take; else ktN2 = take;
              }
            }
          }

          const displayTitle = (task.kind === "th" && !task.isExam && !/\(th/i.test(task.ten))
            ? `${task.ten} (thực hành)`
            : task.ten;
          if (task.kind === "ktmd") moduleExamDates[task.modCode] = dm.dateVN;

          rows.push({
            isModuleHeader: false,
            modIdx: task.modIdx, modCode: task.modCode,
            week: dm.week, isoWeekKey: dm.isoWeekKey, dayNum: dm.dayNum,
            dateIso: dm.dateIso, dateVN: dm.dateVN, thu: dm.thu,
            session: ses.label, content: displayTitle, rawLessonName: task.ten, kind: task.kind,
            gvN1, gvN2, lt, thN1, thN2, ktN1, ktN2, ktmd
          });

          // Ghi nhận kiểm toán tuần theo Thông tư 05/2026/TT-BGDĐT
          if (!weeklyAuditMap.has(dm.isoWeekKey)) weeklyAuditMap.set(dm.isoWeekKey, { week: dm.week, gv1: 0, gv2: 0 });
          const wa = weeklyAuditMap.get(dm.isoWeekKey);
          if (mode === "2gv_2ca_chia_md") {
            const totRow = lt + thN1 + thN2 + ktN1 + ktN2 + ktmd;
            if (gvN1) wa.gv1 += totRow; else if (gvN2) wa.gv2 += totRow;
          } else {
            if (gvN1) wa.gv1 += thN1 + ktN1 + (!gvN2 ? (lt + ktmd) : 0);
            if (gvN2) wa.gv2 += thN2 + ktN2 + (!gvN1 ? (lt + ktmd) : 0);
          }

          sesRem -= take;
          qRem -= take;
          if (qRem <= 0) {
            qIdx++;
            qRem = qIdx < taskQueue.length ? taskQueue[qIdx].hrs : 0;
          }
        }
      }
    }

    // Tổng hợp giờ giảng dạy thực tế của từng giáo viên & kiểm toán TT 05/2026/TT-BGDĐT
    let sumLT = 0, sumThN1 = 0, sumThN2 = 0, sumKtN1 = 0, sumKtN2 = 0, sumKtmd = 0;
    let gv1Hrs = 0, gv2Hrs = 0;
    rows.forEach(r => {
      if (r.isModuleHeader) return;
      sumLT += r.lt; sumThN1 += r.thN1; sumThN2 += r.thN2;
      sumKtN1 += r.ktN1; sumKtN2 += r.ktN2; sumKtmd += r.ktmd;
      if (mode === "2gv_2ca_chia_md") {
        const totRow = r.lt + r.thN1 + r.thN2 + r.ktN1 + r.ktN2 + r.ktmd;
        if (r.gvN1) gv1Hrs += totRow; else if (r.gvN2) gv2Hrs += totRow;
      } else {
        if (r.gvN1) gv1Hrs += r.thN1 + r.ktN1 + (!r.gvN2 ? (r.lt + r.ktmd) : 0);
        if (r.gvN2) gv2Hrs += r.thN2 + r.ktN2 + (!r.gvN1 ? (r.lt + r.ktmd) : 0);
      }
    });
    const grandTotalHrs = sumLT + sumThN1 + sumThN2 + sumKtN1 + sumKtN2 + sumKtmd;

    // Kiểm tra định mức TT 05/2026: max tuần của mỗi GV (cộng thêm giờ lớp song song nếu có)
    let maxWkGv1 = 0, maxWkGv2 = 0;
    weeklyAuditMap.forEach((wa, wkKey) => {
      const other1 = getTeacherOtherClassWeekHours(busyMap, [gv1Full, gv1Short], wkKey);
      const other2 = gv2Full ? getTeacherOtherClassWeekHours(busyMap, [gv2Full, gv2Short], wkKey) : 0;
      maxWkGv1 = Math.max(maxWkGv1, wa.gv1 + other1);
      maxWkGv2 = Math.max(maxWkGv2, wa.gv2 + other2);
    });
    const tt05Audit = {
      compliant: maxWkGv1 <= 40 && maxWkGv2 <= 40,
      maxWkGv1, maxWkGv2,
      weeklyLimit: maxWeeklyPerTeacher,
      dailyLimit: 8,
      sessionRange: "3 – 5 giờ/buổi",
      autoFixes
    };

    const lessonDateMap = new Map();
    rows.forEach(r => {
      if (r.isModuleHeader) return;
      const lk = `${r.modCode}||${r.rawLessonName}`;
      if (!lessonDateMap.has(lk)) {
        lessonDateMap.set(lk, { ma: r.modCode, ten: r.rawLessonName, lt: 0, th: 0, firstDate: r.dateVN, lastDate: r.dateVN, isExam: r.kind === "ktdk" || r.kind === "ktmd" });
      }
      const rec = lessonDateMap.get(lk);
      rec.lt += r.lt;
      rec.th += (r.thN1 || r.thN2 || r.ktN1 || r.ktN2 || r.ktmd);
      rec.lastDate = r.dateVN;
    });
    const syncedLessons = Array.from(lessonDateMap.values()).map((it, idx) => ({
      ma: it.ma,
      so: String(idx + 1).padStart(2, "0"),
      ten: it.ten,
      lt: it.lt,
      th: it.th,
      ngay: it.firstDate === it.lastDate ? it.firstDate : `${it.firstDate.slice(0, 5)} - ${it.lastDate.slice(0, 5)}`,
      isExam: it.isExam
    }));

    return {
      id: "PPCT-" + Date.now() + "-" + Math.floor(Math.random() * 999),
      maLop, tenNghe, diaDiem,
      mode,
      modeLabel: getDynamicModeLabel(mode, rawMods),
      tuNgay: dayMetaList.length ? dayMetaList[0].dateIso : startIso,
      denNgay: dayMetaList.length ? dayMetaList[dayMetaList.length - 1].dateIso : endIso,
      totalDays: dayMetaList.length,
      sessionPair, maxSession1Hours: prefS1,
      gv1Full, gv2Full, gv1Short, gv2Short,
      moduleGvMap,
      modulesSnapshot: rawMods,
      rows,
      totals: { lt: sumLT, thN1: sumThN1, thN2: sumThN2, ktN1: sumKtN1, ktN2: sumKtN2, ktmd: sumKtmd, total: grandTotalHrs, expected: totalTeacherHoursTarget },
      teacherHours: { gv1: gv1Hrs, gv2: gv2Hrs },
      tt05Audit,
      moduleExamDates,
      syncedLessons,
      skippedHolidays,
      avoidedConflicts,
      createdAt: new Date().toLocaleString("vi-VN"),
      customHtml: "",
      status: "nhap"
    };
  }

  function computeMergeChunks(rows, keyFn) {
    const chunks = [];
    let i = 0;
    while (i < rows.length) {
      if (rows[i].isModuleHeader) { i++; continue; }
      const k = keyFn(rows[i]);
      let j = i;
      while (j + 1 < rows.length && !rows[j + 1].isModuleHeader && keyFn(rows[j + 1]) === k) j++;
      chunks.push({ startIdx: i, endIdx: j, key: k });
      i = j + 1;
    }
    return chunks;
  }

  // =========================================================================
  // 5. XUẤT FILE EXCEL OOXML 15 CỘT CHUẨN FORM GỐC (CÔNG THỨC =SUM DẤU PHẨY + CACHED <v>)
  // =========================================================================
  async function buildPpct15ColXlsx(settings, plan) {
    if (typeof window === "undefined" || !window.JSZip) {
      throw new Error("Cần thư viện JSZip để xuất file Excel chuẩn 15 cột (.xlsx).");
    }
    const cq = String((settings && settings.coQuanChuQuan) || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const tenDV = String((settings && settings.tenDonVi) || "TRUNG TÂM GDNN - GDTX HOÀI ÂN").toUpperCase();
    const diaDanhKy = (settings && settings.diaDanhKy) || "Hoài Ân";
    const phoGD = (settings && settings.phoGiamDoc) || "Nguyễn Văn Tương";
    const toTruong = (settings && settings.toTruongChuyenMon) || "Nguyễn Dạ Quế Minh";
    const nguoiLap = plan.gv1Full || (settings && settings.giaoVienMacDinh) || "Huỳnh Khánh Nhi";
    const pStart = String(plan.tuNgay || "2026-09-27").split("-");
    const signDateStr = `${diaDanhKy}, ngày ${pStart[2] || "01"} tháng ${pStart[1] || "09"} năm ${pStart[0] || "2026"}`;

    const rows = plan.rows || [];
    const dataStartRow = 11;

    const modHeaderIndices = [];
    rows.forEach((r, idx) => { if (r.isModuleHeader) modHeaderIndices.push(idx); });
    const modRanges = new Map();
    modHeaderIndices.forEach((mIdx, k) => {
      const nextIdx = (k + 1 < modHeaderIndices.length) ? modHeaderIndices[k + 1] : rows.length;
      modRanges.set(mIdx, { startRow: dataStartRow + mIdx + 1, endRow: dataStartRow + nextIdx - 1, startIdx: mIdx + 1, endIdx: nextIdx - 1 });
    });

    const weekChunks = computeMergeChunks(rows, r => `W${r.week}`);
    const dayChunks = computeMergeChunks(rows, r => `D${r.dayNum}`);
    const sesChunks = computeMergeChunks(rows, r => `D${r.dayNum}|${r.session}`);

    const dayChunkStartMap = new Map();
    dayChunks.forEach(ch => {
      let daySum = 0;
      for (let i = ch.startIdx; i <= ch.endIdx; i++) {
        const rr = rows[i];
        daySum += rr.lt + rr.thN1 + rr.thN2 + rr.ktN1 + rr.ktN2 + rr.ktmd;
      }
      dayChunkStartMap.set(ch.startIdx, { endRow: dataStartRow + ch.endIdx, startRow: dataStartRow + ch.startIdx, sum: daySum });
    });

    const xmlRows = [
      { r: 1, h: 20, cells: [{ c: 0, v: cq, s: 1 }, { c: 8, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: tenDV, s: 3 }, { c: 8, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 4, h: 26, cells: [{ c: 0, v: "KẾ HOẠCH GIẢNG DẠY", s: 4 }] },
      { r: 5, h: 19, cells: [{ c: 0, v: `Nghề: ${plan.tenNghe}`, s: 5 }] },
      { r: 6, h: 19, cells: [{ c: 0, v: `Lớp: ${plan.maLop} (${plan.modeLabel})`, s: 5 }] },
      { r: 7, h: 19, cells: [{ c: 0, v: `Địa điểm: ${plan.diaDiem} — Thời gian: ${isoToVN(plan.tuNgay)} đến ${isoToVN(plan.denNgay)} (${plan.totalDays} ngày thực học)`, s: 5 }] },
      { r: 8, h: 22, cells: [
        { c: 0, v: "TUẦN", s: 7 }, { c: 1, v: "SỐ\nNGÀY", s: 7 }, { c: 2, v: "NGÀY\nTHÁNG", s: 7 }, { c: 3, v: "THỨ", s: 7 },
        { c: 4, v: "BUỔI", s: 7 }, { c: 5, v: "NỘI DUNG", s: 7 }, { c: 6, v: "TÊN GV", s: 7 }, { c: 7, v: "", s: 7 },
        { c: 8, v: "THỜI GIAN", s: 7 }, { c: 9, v: "", s: 7 }, { c: 10, v: "", s: 7 }, { c: 11, v: "", s: 7 }, { c: 12, v: "", s: 7 },
        { c: 13, v: "Ôn tập\nvà kiểm\ntra", s: 7 }, { c: 14, v: "Ghi\nchú", s: 7 }
      ] },
      { r: 9, h: 22, cells: [
        { c: 0, v: "", s: 7 }, { c: 1, v: "", s: 7 }, { c: 2, v: "", s: 7 }, { c: 3, v: "", s: 7 }, { c: 4, v: "", s: 7 }, { c: 5, v: "", s: 7 },
        { c: 6, v: "N1", s: 7 }, { c: 7, v: "N2", s: 7 },
        { c: 8, v: "Lý\nthuyết", s: 7 }, { c: 9, v: "Thực hành", s: 7 }, { c: 10, v: "", s: 7 }, { c: 11, v: "KTĐK", s: 7 }, { c: 12, v: "", s: 7 },
        { c: 13, v: "", s: 7 }, { c: 14, v: "", s: 7 }
      ] },
      { r: 10, h: 20, cells: [
        { c: 0, v: "", s: 7 }, { c: 1, v: "", s: 7 }, { c: 2, v: "", s: 7 }, { c: 3, v: "", s: 7 }, { c: 4, v: "", s: 7 }, { c: 5, v: "", s: 7 },
        { c: 6, v: "", s: 7 }, { c: 7, v: "", s: 7 }, { c: 8, v: "", s: 7 },
        { c: 9, v: "N1", s: 7 }, { c: 10, v: "N2", s: 7 }, { c: 11, v: "N1", s: 7 }, { c: 12, v: "N2", s: 7 },
        { c: 13, v: "", s: 7 }, { c: 14, v: "", s: 7 }
      ] }
    ];

    const merges = [
      "A1:G1", "I1:O1", "A2:G2", "I2:O2", "A4:O4", "A5:O5", "A6:O6", "A7:O7",
      "A8:A10", "B8:B10", "C8:C10", "D8:D10", "E8:E10", "F8:F10",
      "G8:H8", "G9:G10", "H9:H10",
      "I8:M8", "I9:I10", "J9:K9", "L9:M9",
      "N8:N10", "O8:O10"
    ];

    const modExcelRows = [];
    rows.forEach((r, idx) => {
      const rn = dataStartRow + idx;
      if (r.isModuleHeader) {
        modExcelRows.push(rn);
        const rg = modRanges.get(idx);
        let mLT = 0, mTh1 = 0, mTh2 = 0, mKt1 = 0, mKt2 = 0, mKtmd = 0;
        for (let k = rg.startIdx; k <= rg.endIdx; k++) {
          const rr = rows[k];
          if (!rr || rr.isModuleHeader) continue;
          mLT += rr.lt; mTh1 += rr.thN1; mTh2 += rr.thN2; mKt1 += rr.ktN1; mKt2 += rr.ktN2; mKtmd += rr.ktmd;
        }
        const mTot = mLT + mTh1 + mTh2 + mKt1 + mKt2 + mKtmd;
        const hasBody = rg.endRow >= rg.startRow;
        xmlRows.push({
          r: rn, h: 24,
          cells: [
            { c: 0, v: "", s: 11 }, { c: 1, v: "", s: 11 }, { c: 2, v: "", s: 11 }, { c: 3, v: "", s: 11 }, { c: 4, v: "", s: 11 },
            { c: 5, v: r.content, s: 13 }, { c: 6, v: "", s: 11 }, { c: 7, v: "", s: 11 },
            { c: 8, f: hasBody ? `SUM(I${rg.startRow}:I${rg.endRow})` : "", v: mLT, t: "n", s: 11 },
            { c: 9, f: hasBody ? `SUM(J${rg.startRow}:J${rg.endRow})` : "", v: mTh1, t: "n", s: 11 },
            { c: 10, f: hasBody ? `SUM(K${rg.startRow}:K${rg.endRow})` : "", v: mTh2, t: "n", s: 11 },
            { c: 11, f: hasBody ? `SUM(L${rg.startRow}:L${rg.endRow})` : "", v: mKt1, t: "n", s: 11 },
            { c: 12, f: hasBody ? `SUM(M${rg.startRow}:M${rg.endRow})` : "", v: mKt2, t: "n", s: 11 },
            { c: 13, f: hasBody ? `SUM(N${rg.startRow}:N${rg.endRow})` : "", v: mKtmd, t: "n", s: 11 },
            { c: 14, f: hasBody ? `SUM(I${rn}:N${rn})` : "", v: mTot, t: "n", s: 11 }
          ]
        });
      } else {
        const dcInfo = dayChunkStartMap.get(idx);
        const oCell = dcInfo
          ? { c: 14, f: `SUM(I${dcInfo.startRow}:N${dcInfo.endRow})`, v: dcInfo.sum, t: "n", s: 8 }
          : { c: 14, v: "", s: 8 };
        xmlRows.push({
          r: rn, h: 24,
          cells: [
            { c: 0, v: r.week, t: "n", s: 8 }, { c: 1, v: r.dayNum, t: "n", s: 8 },
            { c: 2, v: r.dateVN, s: 8 }, { c: 3, v: r.thu, s: 8 }, { c: 4, v: r.session, s: 8 },
            { c: 5, v: r.content, s: 9 }, { c: 6, v: r.gvN1 || "", s: 8 }, { c: 7, v: r.gvN2 || "", s: 8 },
            r.lt ? { c: 8, v: r.lt, t: "n", s: 8 } : { c: 8, v: "", s: 8 },
            r.thN1 ? { c: 9, v: r.thN1, t: "n", s: 8 } : { c: 9, v: "", s: 8 },
            r.thN2 ? { c: 10, v: r.thN2, t: "n", s: 8 } : { c: 10, v: "", s: 8 },
            r.ktN1 ? { c: 11, v: r.ktN1, t: "n", s: 8 } : { c: 11, v: "", s: 8 },
            r.ktN2 ? { c: 12, v: r.ktN2, t: "n", s: 8 } : { c: 12, v: "", s: 8 },
            r.ktmd ? { c: 13, v: r.ktmd, t: "n", s: 8 } : { c: 13, v: "", s: 8 },
            oCell
          ]
        });
      }
    });

    weekChunks.forEach(ch => { if (ch.endIdx > ch.startIdx) merges.push(`A${dataStartRow + ch.startIdx}:A${dataStartRow + ch.endIdx}`); });
    dayChunks.forEach(ch => {
      if (ch.endIdx > ch.startIdx) {
        const r1 = dataStartRow + ch.startIdx, r2 = dataStartRow + ch.endIdx;
        merges.push(`B${r1}:B${r2}`, `C${r1}:C${r2}`, `D${r1}:D${r2}`, `O${r1}:O${r2}`);
      }
    });
    sesChunks.forEach(ch => { if (ch.endIdx > ch.startIdx) merges.push(`E${dataStartRow + ch.startIdx}:E${dataStartRow + ch.endIdx}`); });

    const totR = dataStartRow + rows.length;
    const sumRefs = (colL) => modExcelRows.length ? `SUM(${modExcelRows.map(r => `${colL}${r}`).join(",")})` : "";
    const t = plan.totals;
    xmlRows.push({
      r: totR, h: 25,
      cells: [
        { c: 0, v: "Tổng cộng", s: 11 }, { c: 1, v: "", s: 11 }, { c: 2, v: "", s: 11 }, { c: 3, v: "", s: 11 }, { c: 4, v: "", s: 11 }, { c: 5, v: "", s: 11 }, { c: 6, v: "", s: 11 }, { c: 7, v: "", s: 11 },
        { c: 8, f: sumRefs("I"), v: t.lt, t: "n", s: 11 },
        { c: 9, f: sumRefs("J"), v: t.thN1, t: "n", s: 11 },
        { c: 10, f: sumRefs("K"), v: t.thN2, t: "n", s: 11 },
        { c: 11, f: sumRefs("L"), v: t.ktN1, t: "n", s: 11 },
        { c: 12, f: sumRefs("M"), v: t.ktN2, t: "n", s: 11 },
        { c: 13, f: sumRefs("N"), v: t.ktmd, t: "n", s: 11 },
        { c: 14, f: sumRefs("O"), v: t.total, t: "n", s: 11 }
      ]
    });
    merges.push(`A${totR}:H${totR}`);

    const noteR = totR + 1;
    xmlRows.push({ r: noteR, h: 20, cells: [{ c: 0, v: `Ghi chú: Tổng thực học ${plan.totalDays} ngày (${t.total} giờ giảng) • ${plan.gv1Full}: ${plan.teacherHours.gv1} giờ${plan.teacherHours.gv2 ? ` • ${plan.gv2Full}: ${plan.teacherHours.gv2} giờ` : ""} • Tuân thủ TT 05/2026/TT-BGDĐT & tránh lễ Gia Lai 2026 (gồm 24/11).`, s: 6 }] });
    merges.push(`A${noteR}:O${noteR}`);

    const s1 = totR + 3;
    xmlRows.push({ r: s1, h: 19, cells: [{ c: 0, v: "XÁC NHẬN CỦA CHUYÊN MÔN", s: 2 }, { c: 5, v: "TỔ TRƯỞNG", s: 2 }, { c: 11, v: signDateStr, s: 5 }] });
    xmlRows.push({ r: s1 + 1, h: 19, cells: [{ c: 0, v: "PHÓ GIÁM ĐỐC", s: 2 }, { c: 11, v: "NGƯỜI LẬP", s: 2 }] });
    xmlRows.push({ r: s1 + 6, h: 20, cells: [{ c: 0, v: phoGD, s: 2 }, { c: 5, v: toTruong, s: 2 }, { c: 11, v: nguoiLap, s: 2 }] });
    merges.push(`A${s1}:E${s1}`, `F${s1}:K${s1}`, `L${s1}:O${s1}`, `A${s1 + 1}:E${s1 + 1}`, `L${s1 + 1}:O${s1 + 1}`, `A${s1 + 6}:E${s1 + 6}`, `F${s1 + 6}:K${s1 + 6}`, `L${s1 + 6}:O${s1 + 6}`);

    const buildWsXml = (rList, widths, mList) => {
      const colsXml = widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("");
      const rowsXml = rList.map(r => {
        const ht = r.h ? ` ht="${r.h}" customHeight="1"` : "";
        const cXml = r.cells.map(c => {
          const ref = `${colLetter(c.c)}${r.r}`;
          const sA = c.s !== undefined ? ` s="${c.s}"` : "";
          if (c.f) return `<c r="${ref}"${sA}><f>${xmlEsc(c.f)}</f><v>${c.v}</v></c>`;
          if (c.t === "n") return `<c r="${ref}"${sA}><v>${c.v}</v></c>`;
          if (c.v === "" || c.v === null || c.v === undefined) return `<c r="${ref}"${sA}/>`;
          return `<c r="${ref}" t="inlineStr"${sA}><is><t xml:space="preserve">${xmlEsc(c.v)}</t></is></c>`;
        }).join("");
        return `<row r="${r.r}"${ht}>${cXml}</row>`;
      }).join("");
      const mXml = mList.length ? `<mergeCells count="${mList.length}">${mList.map(m => `<mergeCell ref="${m}"/>`).join("")}</mergeCells>` : "";
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
  <sheetViews><sheetView workbookViewId="0"/></sheetViews>
  <sheetFormatPr defaultRowHeight="20"/>
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml}</sheetData>
  ${mXml}
  <printOptions horizontalCentered="1"/>
  <pageMargins left="0.394" right="0.394" top="0.394" bottom="0.394" header="0.2" footer="0.2"/>
  <pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;
    };

    const sheet1Xml = buildWsXml(xmlRows, [6.5, 7, 12.5, 5.5, 8.5, 44, 8.5, 8.5, 7, 7, 7, 6.5, 6.5, 8, 8.5], merges);
    const s2Rows = [
      { r: 1, h: 24, cells: [{ c: 0, v: `PHÂN CÔNG GIẢNG DẠY & KIỂM TOÁN TT 05/2026/TT-BGDĐT — LỚP ${plan.maLop}`, s: 4 }] },
      { r: 3, h: 22, cells: [{ c: 0, v: "STT", s: 7 }, { c: 1, v: "Họ tên Giáo viên", s: 7 }, { c: 2, v: "Ký hiệu", s: 7 }, { c: 3, v: "Số giờ giảng dạy", s: 7 }, { c: 4, v: "Mô hình & Kiểm toán TT 05/2026", s: 7 }] },
      { r: 4, h: 22, cells: [{ c: 0, v: 1, t: "n", s: 8 }, { c: 1, v: plan.gv1Full, s: 9 }, { c: 2, v: plan.gv1Short, s: 8 }, { c: 3, v: plan.teacherHours.gv1, t: "n", s: 11 }, { c: 4, v: `${plan.modeLabel} (Max tuần: ${plan.tt05Audit ? plan.tt05Audit.maxWkGv1 : 0}h/40h)`, s: 9 }] },
      ...(plan.teacherHours.gv2 > 0 ? [{ r: 5, h: 22, cells: [{ c: 0, v: 2, t: "n", s: 8 }, { c: 1, v: plan.gv2Full, s: 9 }, { c: 2, v: plan.gv2Short, s: 8 }, { c: 3, v: plan.teacherHours.gv2, t: "n", s: 11 }, { c: 4, v: `${plan.modeLabel} (Max tuần: ${plan.tt05Audit ? plan.tt05Audit.maxWkGv2 : 0}h/40h)`, s: 9 }] }] : []),
      { r: 7, h: 20, cells: [{ c: 0, v: `Ngày nghỉ lễ Gia Lai 2026 đã tránh: ${(plan.skippedHolidays || []).map(h => `${h.dateVN} (${h.label})`).join("; ") || "Không phát sinh trong kỳ"}`, s: 6 }] },
      { r: 8, h: 20, cells: [{ c: 0, v: `Ngày trùng lớp dạy song song đã tránh: ${(plan.avoidedConflicts || []).map(c => `${c.dateVN} (trùng ${c.classes.join(",")})`).join("; ") || "Không trùng ngày nào"}`, s: 6 }] }
    ];
    const sheet2Xml = buildWsXml(s2Rows, [6, 26, 12, 18, 52], ["A1:E1", "A7:E7", "A8:E8"]);

    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="6">
    <font><sz val="12"/><name val="Times New Roman"/></font>
    <font><b/><sz val="12"/><name val="Times New Roman"/></font>
    <font><b/><u/><sz val="12"/><name val="Times New Roman"/></font>
    <font><b/><sz val="15"/><name val="Times New Roman"/></font>
    <font><i/><sz val="12"/><name val="Times New Roman"/></font>
    <font><b/><sz val="11"/><name val="Times New Roman"/></font>
  </fonts>
  <fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/><diagonal/></border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="14">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="5" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
  </cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

    const zip = new window.JSZip();
    zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`);
    zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`);
    zip.file("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Kehoachgiangday" sheetId="1" r:id="rId1"/><sheet name="PhanCong_GV" sheetId="2" r:id="rId2"/></sheets>
</workbook>`);
    zip.file("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`);
    zip.file("xl/styles.xml", stylesXml);
    zip.file("xl/worksheets/sheet1.xml", sheet1Xml);
    zip.file("xl/worksheets/sheet2.xml", sheet2Xml);
    return await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }

  // =========================================================================
  // 5B. XUẤT FILE EXCEL OOXML FORM CHUẨN 1 CA - 12 CỘT (A -> L, CHUẨN MẪU TIAT.26.26 — v3.9.15)
  // =========================================================================
  async function buildPpct12ColXlsx(settings, plan) {
    if (typeof window === "undefined" || !window.JSZip) {
      throw new Error("Cần thư viện JSZip để xuất file Excel chuẩn 1 ca (12 cột).");
    }
    const cq = String((settings && settings.coQuanChuQuan) || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const tenDV = String((settings && settings.tenDonVi) || "TRUNG TÂM GDNN - GDTX HOÀI ÂN").toUpperCase();
    const diaDanhKy = (settings && settings.diaDanhKy) || "Hoài Ân";
    const phoGD = (settings && settings.phoGiamDoc) || "Nguyễn Văn Tương";
    const toTruong = (settings && settings.toTruongChuyenMon) || "Nguyễn Dạ Quế Minh";
    const nguoiLap = plan.gv1Full || (settings && settings.giaoVienMacDinh) || "Huỳnh Khánh Nhi";
    const pStart = String(plan.tuNgay || "2026-09-27").split("-");
    const signDateStr = `${diaDanhKy}, ngày ${pStart[2] || "01"} tháng ${pStart[1] || "09"} năm ${pStart[0] || "2026"}`;

    const rows = plan.rows || [];
    const dataStartRow = 10;

    const modHeaderIndices = [];
    rows.forEach((r, idx) => { if (r.isModuleHeader) modHeaderIndices.push(idx); });
    const modRanges = new Map();
    modHeaderIndices.forEach((mIdx, k) => {
      const nextIdx = (k + 1 < modHeaderIndices.length) ? modHeaderIndices[k + 1] : rows.length;
      modRanges.set(mIdx, { startRow: dataStartRow + mIdx + 1, endRow: dataStartRow + nextIdx - 1, startIdx: mIdx + 1, endIdx: nextIdx - 1 });
    });

    const weekChunks = computeMergeChunks(rows, r => `W${r.week}`);
    const dayChunks = computeMergeChunks(rows, r => `D${r.dayNum}`);
    const sesChunks = computeMergeChunks(rows, r => `D${r.dayNum}|${r.session}`);

    const getRow1Ca = (rr) => {
      const th = (rr.thN1 || 0) + (rr.thN2 || 0);
      const kt = (rr.ktN1 || 0) + (rr.ktN2 || 0);
      const gv = rr.gvN1 && rr.gvN2 ? `${rr.gvN1}/${rr.gvN2}` : (rr.gvN1 || rr.gvN2 || "");
      return { gv, lt: rr.lt || 0, th, kt, ktmd: rr.ktmd || 0, sum: (rr.lt || 0) + th + kt + (rr.ktmd || 0) };
    };

    const dayChunkStartMap = new Map();
    dayChunks.forEach(ch => {
      let daySum = 0;
      for (let i = ch.startIdx; i <= ch.endIdx; i++) daySum += getRow1Ca(rows[i]).sum;
      dayChunkStartMap.set(ch.startIdx, { endRow: dataStartRow + ch.endIdx, startRow: dataStartRow + ch.startIdx, sum: daySum });
    });

    const xmlRows = [
      { r: 1, h: 20, cells: [{ c: 0, v: cq, s: 1 }, { c: 6, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: tenDV, s: 3 }, { c: 6, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 4, h: 26, cells: [{ c: 0, v: "KẾ HOẠCH GIẢNG DẠY", s: 4 }] },
      { r: 5, h: 19, cells: [{ c: 0, v: `Nghề: ${plan.tenNghe} — Lớp: ${plan.maLop}`, s: 5 }] },
      { r: 6, h: 19, cells: [{ c: 0, v: `Địa điểm: ${plan.diaDiem} — Thời gian: ${isoToVN(plan.tuNgay)} đến ${isoToVN(plan.denNgay)} (${plan.totalDays} ngày thực học)`, s: 5 }] },
      { r: 8, h: 22, cells: [
        { c: 0, v: "TUẦN", s: 7 }, { c: 1, v: "SỐ\nNGÀY", s: 7 }, { c: 2, v: "NGÀY\nTHÁNG", s: 7 }, { c: 3, v: "THỨ", s: 7 },
        { c: 4, v: "BUỔI", s: 7 }, { c: 5, v: "NỘI DUNG", s: 7 }, { c: 6, v: "TÊN GV", s: 7 },
        { c: 7, v: "THỜI GIAN", s: 7 }, { c: 8, v: "", s: 7 }, { c: 9, v: "", s: 7 },
        { c: 10, v: "Ôn tập\nvà kiểm\ntra", s: 7 }, { c: 11, v: "Ghi\nchú", s: 7 }
      ] },
      { r: 9, h: 22, cells: [
        { c: 0, v: "", s: 7 }, { c: 1, v: "", s: 7 }, { c: 2, v: "", s: 7 }, { c: 3, v: "", s: 7 },
        { c: 4, v: "", s: 7 }, { c: 5, v: "", s: 7 }, { c: 6, v: "", s: 7 },
        { c: 7, v: "Lý\nthuyết", s: 7 }, { c: 8, v: "Thực\nhành", s: 7 }, { c: 9, v: "KTĐK", s: 7 },
        { c: 10, v: "", s: 7 }, { c: 11, v: "", s: 7 }
      ] }
    ];

    const merges = [
      "A1:F1", "G1:L1", "A2:F2", "G2:L2", "A4:L4", "A5:L5", "A6:L6",
      "A8:A9", "B8:B9", "C8:C9", "D8:D9", "E8:E9", "F8:F9", "G8:G9",
      "H8:J8", "K8:K9", "L8:L9"
    ];

    const modExcelRows = [];
    rows.forEach((r, idx) => {
      const rn = dataStartRow + idx;
      if (r.isModuleHeader) {
        modExcelRows.push(rn);
        const rg = modRanges.get(idx);
        let mLT = 0, mTH = 0, mKT = 0, mKTMD = 0;
        for (let k = rg.startIdx; k <= rg.endIdx; k++) {
          const rr = rows[k];
          if (!rr || rr.isModuleHeader) continue;
          const v1 = getRow1Ca(rr);
          mLT += v1.lt; mTH += v1.th; mKT += v1.kt; mKTMD += v1.ktmd;
        }
        const mTot = mLT + mTH + mKT + mKTMD;
        const hasBody = rg.endRow >= rg.startRow;
        xmlRows.push({
          r: rn, h: 24,
          cells: [
            { c: 0, v: "", s: 11 }, { c: 1, v: "", s: 11 }, { c: 2, v: "", s: 11 }, { c: 3, v: "", s: 11 }, { c: 4, v: "", s: 11 },
            { c: 5, v: r.content, s: 13 }, { c: 6, v: "", s: 11 },
            { c: 7, f: hasBody ? `SUM(H${rg.startRow}:H${rg.endRow})` : "", v: mLT, t: "n", s: 11 },
            { c: 8, f: hasBody ? `SUM(I${rg.startRow}:I${rg.endRow})` : "", v: mTH, t: "n", s: 11 },
            { c: 9, f: hasBody ? `SUM(J${rg.startRow}:J${rg.endRow})` : "", v: mKT, t: "n", s: 11 },
            { c: 10, f: hasBody ? `SUM(K${rg.startRow}:K${rg.endRow})` : "", v: mKTMD, t: "n", s: 11 },
            { c: 11, f: hasBody ? `SUM(H${rn}:K${rn})` : "", v: mTot, t: "n", s: 11 }
          ]
        });
      } else {
        const v1 = getRow1Ca(r);
        const dcInfo = dayChunkStartMap.get(idx);
        const lCell = dcInfo
          ? { c: 11, f: `SUM(H${dcInfo.startRow}:K${dcInfo.endRow})`, v: dcInfo.sum, t: "n", s: 8 }
          : { c: 11, v: "", s: 8 };
        xmlRows.push({
          r: rn, h: 23,
          cells: [
            { c: 0, v: r.week, t: "n", s: 8 }, { c: 1, v: r.dayNum, t: "n", s: 8 },
            { c: 2, v: r.dateVN, s: 8 }, { c: 3, v: r.thu, s: 8 }, { c: 4, v: r.session, s: 8 },
            { c: 5, v: r.content, s: 9 }, { c: 6, v: v1.gv, s: 8 },
            v1.lt ? { c: 7, v: v1.lt, t: "n", s: 8 } : { c: 7, v: "", s: 8 },
            v1.th ? { c: 8, v: v1.th, t: "n", s: 8 } : { c: 8, v: "", s: 8 },
            v1.kt ? { c: 9, v: v1.kt, t: "n", s: 8 } : { c: 9, v: "", s: 8 },
            v1.ktmd ? { c: 10, v: v1.ktmd, t: "n", s: 8 } : { c: 10, v: "", s: 8 },
            lCell
          ]
        });
      }
    });

    weekChunks.forEach(ch => { if (ch.endIdx > ch.startIdx) merges.push(`A${dataStartRow + ch.startIdx}:A${dataStartRow + ch.endIdx}`); });
    dayChunks.forEach(ch => {
      if (ch.endIdx > ch.startIdx) {
        const r1 = dataStartRow + ch.startIdx, r2 = dataStartRow + ch.endIdx;
        merges.push(`B${r1}:B${r2}`, `C${r1}:C${r2}`, `D${r1}:D${r2}`, `L${r1}:L${r2}`);
      }
    });
    sesChunks.forEach(ch => { if (ch.endIdx > ch.startIdx) merges.push(`E${dataStartRow + ch.startIdx}:E${dataStartRow + ch.endIdx}`); });

    const totR = dataStartRow + rows.length;
    const sumRefs = (colL) => modExcelRows.length ? `SUM(${modExcelRows.map(r => `${colL}${r}`).join(",")})` : "";
    const t = plan.totals;
    const totTh = (t.thN1 || 0) + (t.thN2 || 0);
    const totKt = (t.ktN1 || 0) + (t.ktN2 || 0);
    xmlRows.push({
      r: totR, h: 25,
      cells: [
        { c: 0, v: "Tổng cộng", s: 11 }, { c: 1, v: "", s: 11 }, { c: 2, v: "", s: 11 }, { c: 3, v: "", s: 11 }, { c: 4, v: "", s: 11 }, { c: 5, v: "", s: 11 }, { c: 6, v: "", s: 11 },
        { c: 7, f: sumRefs("H"), v: t.lt, t: "n", s: 11 },
        { c: 8, f: sumRefs("I"), v: totTh, t: "n", s: 11 },
        { c: 9, f: sumRefs("J"), v: totKt, t: "n", s: 11 },
        { c: 10, f: sumRefs("K"), v: t.ktmd, t: "n", s: 11 },
        { c: 11, f: sumRefs("L"), v: t.total, t: "n", s: 11 }
      ]
    });
    merges.push(`A${totR}:G${totR}`);

    const noteR = totR + 1;
    xmlRows.push({ r: noteR, h: 20, cells: [{ c: 0, v: `Ghi chú: Form chuẩn 1 ca (12 cột) • Tổng thực học ${plan.totalDays} ngày (${t.total} giờ) • ${plan.gv1Full}: ${plan.teacherHours.gv1} giờ${plan.teacherHours.gv2 ? ` • ${plan.gv2Full}: ${plan.teacherHours.gv2} giờ` : ""} • Tuân thủ TT 05/2026/TT-BGDĐT & tránh lễ Gia Lai 2026 (24/11).`, s: 6 }] });
    merges.push(`A${noteR}:L${noteR}`);

    const s1 = totR + 3;
    xmlRows.push({ r: s1, h: 19, cells: [{ c: 0, v: "XÁC NHẬN CỦA CHUYÊN MÔN", s: 2 }, { c: 5, v: "TỔ TRƯỞNG", s: 2 }, { c: 8, v: signDateStr, s: 5 }] });
    xmlRows.push({ r: s1 + 1, h: 19, cells: [{ c: 0, v: "PHÓ GIÁM ĐỐC", s: 2 }, { c: 8, v: "NGƯỜI LẬP", s: 2 }] });
    xmlRows.push({ r: s1 + 6, h: 20, cells: [{ c: 0, v: phoGD, s: 2 }, { c: 5, v: toTruong, s: 2 }, { c: 8, v: nguoiLap, s: 2 }] });
    merges.push(`A${s1}:D${s1}`, `F${s1}:G${s1}`, `I${s1}:L${s1}`, `A${s1 + 1}:D${s1 + 1}`, `I${s1 + 1}:L${s1 + 1}`, `A${s1 + 6}:D${s1 + 6}`, `F${s1 + 6}:G${s1 + 6}`, `I${s1 + 6}:L${s1 + 6}`);

    const buildWsXml = (rList, widths, mList) => {
      const colsXml = widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("");
      const rowsXml = rList.map(r => {
        const ht = r.h ? ` ht="${r.h}" customHeight="1"` : "";
        const cXml = r.cells.map(c => {
          const ref = `${colLetter(c.c)}${r.r}`;
          const sA = c.s !== undefined ? ` s="${c.s}"` : "";
          if (c.f) return `<c r="${ref}"${sA}><f>${xmlEsc(c.f)}</f><v>${c.v}</v></c>`;
          if (c.t === "n") return `<c r="${ref}"${sA}><v>${c.v}</v></c>`;
          if (c.v === "" || c.v === null || c.v === undefined) return `<c r="${ref}"${sA}/>`;
          return `<c r="${ref}" t="inlineStr"${sA}><is><t xml:space="preserve">${xmlEsc(c.v)}</t></is></c>`;
        }).join("");
        return `<row r="${r.r}"${ht}>${cXml}</row>`;
      }).join("");
      const mXml = mList.length ? `<mergeCells count="${mList.length}">${mList.map(m => `<mergeCell ref="${m}"/>`).join("")}</mergeCells>` : "";
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
  <sheetViews><sheetView workbookViewId="0"/></sheetViews>
  <sheetFormatPr defaultRowHeight="20"/>
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml}</sheetData>
  ${mXml}
  <printOptions horizontalCentered="1"/>
  <pageMargins left="0.394" right="0.394" top="0.394" bottom="0.394" header="0.2" footer="0.2"/>
  <pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;
    };

    const sheet1Xml = buildWsXml(xmlRows, [6.5, 7, 12.5, 5.5, 8.5, 48, 11, 8, 8.5, 7.5, 9, 8.5], merges);
    const s2Rows = [
      { r: 1, h: 24, cells: [{ c: 0, v: `PHÂN CÔNG GIẢNG DẠY & KIỂM TOÁN TT 05/2026 (FORM 1 CA - 12 CỘT) — LỚP ${plan.maLop}`, s: 4 }] },
      { r: 3, h: 22, cells: [{ c: 0, v: "STT", s: 7 }, { c: 1, v: "Họ tên Giáo viên", s: 7 }, { c: 2, v: "Ký hiệu", s: 7 }, { c: 3, v: "Số giờ giảng dạy", s: 7 }, { c: 4, v: "Mô hình & Kiểm toán TT 05/2026", s: 7 }] },
      { r: 4, h: 22, cells: [{ c: 0, v: 1, t: "n", s: 8 }, { c: 1, v: plan.gv1Full, s: 9 }, { c: 2, v: plan.gv1Short, s: 8 }, { c: 3, v: plan.teacherHours.gv1, t: "n", s: 11 }, { c: 4, v: `${plan.modeLabel} (Max tuần: ${plan.tt05Audit ? plan.tt05Audit.maxWkGv1 : 0}h/40h)`, s: 9 }] },
      ...(plan.teacherHours.gv2 > 0 ? [{ r: 5, h: 22, cells: [{ c: 0, v: 2, t: "n", s: 8 }, { c: 1, v: plan.gv2Full, s: 9 }, { c: 2, v: plan.gv2Short, s: 8 }, { c: 3, v: plan.teacherHours.gv2, t: "n", s: 11 }, { c: 4, v: `${plan.modeLabel} (Max tuần: ${plan.tt05Audit ? plan.tt05Audit.maxWkGv2 : 0}h/40h)`, s: 9 }] }] : []),
      { r: 7, h: 20, cells: [{ c: 0, v: `Ngày nghỉ lễ Gia Lai 2026 đã tránh: ${(plan.skippedHolidays || []).map(h => `${h.dateVN} (${h.label})`).join("; ") || "Không phát sinh trong kỳ"}`, s: 6 }] },
      { r: 8, h: 20, cells: [{ c: 0, v: `Ngày trùng lớp dạy song song đã tránh: ${(plan.avoidedConflicts || []).map(c => `${c.dateVN} (trùng ${c.classes.join(",")})`).join("; ") || "Không trùng ngày nào"}`, s: 6 }] }
    ];
    const sheet2Xml = buildWsXml(s2Rows, [6, 26, 12, 18, 56], ["A1:E1", "A7:E7", "A8:E8"]);

    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="6">
    <font><sz val="12"/><name val="Times New Roman"/></font>
    <font><b/><sz val="12"/><name val="Times New Roman"/></font>
    <font><b/><u/><sz val="12"/><name val="Times New Roman"/></font>
    <font><b/><sz val="15"/><name val="Times New Roman"/></font>
    <font><i/><sz val="12"/><name val="Times New Roman"/></font>
    <font><b/><sz val="11"/><name val="Times New Roman"/></font>
  </fonts>
  <fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/><diagonal/></border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="14">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="5" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
  </cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

    const zip = new window.JSZip();
    zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`);
    zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`);
    zip.file("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Kehoachgiangday" sheetId="1" r:id="rId1"/><sheet name="PhanCong_GV" sheetId="2" r:id="rId2"/></sheets>
</workbook>`);
    zip.file("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`);
    zip.file("xl/styles.xml", stylesXml);
    zip.file("xl/worksheets/sheet1.xml", sheet1Xml);
    zip.file("xl/worksheets/sheet2.xml", sheet2Xml);
    return await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }

  async function buildPpctExcelAuto(settings, plan, colMode = "auto") {
    const mInfoAuto = MODE_META[plan && plan.mode] || MODE_META["1gv_1ca"];
    const use12 = colMode === "12" || (colMode === "auto" && !mInfoAuto.isTwoShift);
    const blob = use12 ? await buildPpct12ColXlsx(settings, plan) : await buildPpct15ColXlsx(settings, plan);
    return { blob, cols: use12 ? 12 : 15, suffix: use12 ? "1ca_12cot" : "2ca_15cot" };
  }

  function renderPpctPreviewHtml(settings, plan, ignoreCustom = false) {
    if (!ignoreCustom && plan && plan.customHtml && String(plan.customHtml).trim()) return plan.customHtml;
    const cq = String((settings && settings.coQuanChuQuan) || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const tenDV = String((settings && settings.tenDonVi) || "TRUNG TÂM GDNN - GDTX HOÀI ÂN").toUpperCase();
    const diaDanhKy = (settings && settings.diaDanhKy) || "Hoài Ân";
    const phoGD = (settings && settings.phoGiamDoc) || "Nguyễn Văn Tương";
    const toTruong = (settings && settings.toTruongChuyenMon) || "Nguyễn Dạ Quế Minh";
    const nguoiLap = plan.gv1Full || (settings && settings.giaoVienMacDinh) || "Huỳnh Khánh Nhi";
    const rows = plan.rows || [];

    const weekChunks = computeMergeChunks(rows, r => `W${r.week}`);
    const dayChunks = computeMergeChunks(rows, r => `D${r.dayNum}`);
    const sesChunks = computeMergeChunks(rows, r => `D${r.dayNum}|${r.session}`);
    const wSpan = new Map(), wSkip = new Set();
    weekChunks.forEach(ch => { wSpan.set(ch.startIdx, ch.endIdx - ch.startIdx + 1); for (let i = ch.startIdx + 1; i <= ch.endIdx; i++) wSkip.add(i); });
    const dSpan = new Map(), dSkip = new Set(), dSum = new Map();
    dayChunks.forEach(ch => {
      dSpan.set(ch.startIdx, ch.endIdx - ch.startIdx + 1);
      let s = 0;
      for (let i = ch.startIdx; i <= ch.endIdx; i++) {
        if (i > ch.startIdx) dSkip.add(i);
        const rr = rows[i];
        s += rr.lt + rr.thN1 + rr.thN2 + rr.ktN1 + rr.ktN2 + rr.ktmd;
      }
      dSum.set(ch.startIdx, s);
    });
    const sSpan = new Map(), sSkip = new Set();
    sesChunks.forEach(ch => { sSpan.set(ch.startIdx, ch.endIdx - ch.startIdx + 1); for (let i = ch.startIdx + 1; i <= ch.endIdx; i++) sSkip.add(i); });
    const modIdxs = [];
    rows.forEach((r, i) => { if (r.isModuleHeader) modIdxs.push(i); });

    const mInfoPv = MODE_META[plan && plan.mode] || MODE_META["1gv_1ca"];
    const isOneShift = !mInfoPv.isTwoShift;

    const bodyRows = rows.map((r, idx) => {
      if (r.isModuleHeader) {
        const pos = modIdxs.indexOf(idx);
        const nxt = pos + 1 < modIdxs.length ? modIdxs[pos + 1] : rows.length;
        let mLT = 0, mTh1 = 0, mTh2 = 0, mKt1 = 0, mKt2 = 0, mKtmd = 0;
        for (let k = idx + 1; k < nxt; k++) {
          const rr = rows[k];
          if (!rr || rr.isModuleHeader) continue;
          mLT += rr.lt; mTh1 += rr.thN1; mTh2 += rr.thN2; mKt1 += rr.ktN1; mKt2 += rr.ktN2; mKtmd += rr.ktmd;
        }
        const mTot = mLT + mTh1 + mTh2 + mKt1 + mKt2 + mKtmd;
        if (isOneShift) {
          return `<tr style="font-weight:bold;">
            <td></td><td></td><td></td><td></td><td></td><td>${esc(r.content)}</td><td></td>
            <td style="text-align:center;">${mLT}</td><td style="text-align:center;">${mTh1 + mTh2}</td>
            <td style="text-align:center;">${mKt1 + mKt2}</td><td style="text-align:center;">${mKtmd}</td>
            <td style="text-align:center;">${mTot}</td>
          </tr>`;
        }
        return `<tr style="font-weight:bold;">
          <td></td><td></td><td></td><td></td><td></td><td>${esc(r.content)}</td><td></td><td></td>
          <td style="text-align:center;">${mLT}</td><td style="text-align:center;">${mTh1}</td><td style="text-align:center;">${mTh2}</td>
          <td style="text-align:center;">${mKt1}</td><td style="text-align:center;">${mKt2}</td><td style="text-align:center;">${mKtmd}</td>
          <td style="text-align:center;">${mTot}</td>
        </tr>`;
      }
      if (isOneShift) {
        const gv1c = r.gvN1 && r.gvN2 ? `${r.gvN1}/${r.gvN2}` : (r.gvN1 || r.gvN2 || "");
        const th1c = (r.thN1 || 0) + (r.thN2 || 0);
        const kt1c = (r.ktN1 || 0) + (r.ktN2 || 0);
        return `<tr>
          ${!wSkip.has(idx) ? `<td rowspan="${wSpan.get(idx) || 1}" style="text-align:center;">${r.week}</td>` : ""}
          ${!dSkip.has(idx) ? `<td rowspan="${dSpan.get(idx) || 1}" style="text-align:center;">${r.dayNum}</td><td rowspan="${dSpan.get(idx) || 1}" style="text-align:center;white-space:nowrap;">${esc(r.dateVN)}</td><td rowspan="${dSpan.get(idx) || 1}" style="text-align:center;">${esc(r.thu)}</td>` : ""}
          ${!sSkip.has(idx) ? `<td rowspan="${sSpan.get(idx) || 1}" style="text-align:center;">${esc(r.session)}</td>` : ""}
          <td>${esc(r.content)}</td>
          <td style="text-align:center;">${esc(gv1c)}</td>
          <td style="text-align:center;">${r.lt || ""}</td>
          <td style="text-align:center;">${th1c || ""}</td>
          <td style="text-align:center;">${kt1c || ""}</td>
          <td style="text-align:center;">${r.ktmd || ""}</td>
          ${!dSkip.has(idx) ? `<td rowspan="${dSpan.get(idx) || 1}" style="text-align:center;font-weight:bold;">${dSum.get(idx) || ""}</td>` : ""}
        </tr>`;
      }
      return `<tr>
        ${!wSkip.has(idx) ? `<td rowspan="${wSpan.get(idx) || 1}" style="text-align:center;">${r.week}</td>` : ""}
        ${!dSkip.has(idx) ? `<td rowspan="${dSpan.get(idx) || 1}" style="text-align:center;">${r.dayNum}</td><td rowspan="${dSpan.get(idx) || 1}" style="text-align:center;white-space:nowrap;">${esc(r.dateVN)}</td><td rowspan="${dSpan.get(idx) || 1}" style="text-align:center;">${esc(r.thu)}</td>` : ""}
        ${!sSkip.has(idx) ? `<td rowspan="${sSpan.get(idx) || 1}" style="text-align:center;">${esc(r.session)}</td>` : ""}
        <td>${esc(r.content)}</td>
        <td style="text-align:center;">${esc(r.gvN1 || "")}</td>
        <td style="text-align:center;">${esc(r.gvN2 || "")}</td>
        <td style="text-align:center;">${r.lt || ""}</td>
        <td style="text-align:center;">${r.thN1 || ""}</td>
        <td style="text-align:center;">${r.thN2 || ""}</td>
        <td style="text-align:center;">${r.ktN1 || ""}</td>
        <td style="text-align:center;">${r.ktN2 || ""}</td>
        <td style="text-align:center;">${r.ktmd || ""}</td>
        ${!dSkip.has(idx) ? `<td rowspan="${dSpan.get(idx) || 1}" style="text-align:center;font-weight:bold;">${dSum.get(idx) || ""}</td>` : ""}
      </tr>`;
    }).join("");

    const t = plan.totals;
    const GAP = `<div style="height:44pt;"></div>`;
    const tableHtml = isOneShift ? `
      <table style="font-size:10pt;">
        <thead>
          <tr>
            <th rowspan="2">TUẦN</th><th rowspan="2">SỐ NGÀY</th><th rowspan="2">NGÀY THÁNG</th><th rowspan="2">THỨ</th><th rowspan="2">BUỔI</th>
            <th rowspan="2" style="width:34%;">NỘI DUNG</th><th rowspan="2">TÊN GV</th><th colspan="3">THỜI GIAN</th><th rowspan="2">Ôn tập<br/>KTMĐ</th><th rowspan="2">Ghi chú</th>
          </tr>
          <tr><th>LT</th><th>Thực hành</th><th>KTĐK</th></tr>
        </thead>
        <tbody>
          ${bodyRows}
          <tr style="font-weight:bold;">
            <td colspan="7" style="text-align:center;">Tổng cộng</td>
            <td style="text-align:center;">${t.lt}</td><td style="text-align:center;">${(t.thN1 || 0) + (t.thN2 || 0)}</td>
            <td style="text-align:center;">${(t.ktN1 || 0) + (t.ktN2 || 0)}</td><td style="text-align:center;">${t.ktmd}</td>
            <td style="text-align:center;">${t.total}</td>
          </tr>
        </tbody>
      </table>` : `
      <table style="font-size:9.5pt;">
        <thead>
          <tr>
            <th rowspan="3">TUẦN</th><th rowspan="3">SỐ NGÀY</th><th rowspan="3">NGÀY THÁNG</th><th rowspan="3">THỨ</th><th rowspan="3">BUỔI</th>
            <th rowspan="3" style="width:28%;">NỘI DUNG</th><th colspan="2">TÊN GV</th><th colspan="5">THỜI GIAN</th><th rowspan="3">Ôn tập<br/>KT</th><th rowspan="3">Ghi chú</th>
          </tr>
          <tr><th rowspan="2">N1</th><th rowspan="2">N2</th><th rowspan="2">LT</th><th colspan="2">Thực hành</th><th colspan="2">KTĐK</th></tr>
          <tr><th>N1</th><th>N2</th><th>N1</th><th>N2</th></tr>
        </thead>
        <tbody>
          ${bodyRows}
          <tr style="font-weight:bold;">
            <td colspan="8" style="text-align:center;">Tổng cộng</td>
            <td style="text-align:center;">${t.lt}</td><td style="text-align:center;">${t.thN1}</td><td style="text-align:center;">${t.thN2}</td>
            <td style="text-align:center;">${t.ktN1}</td><td style="text-align:center;">${t.ktN2}</td><td style="text-align:center;">${t.ktmd}</td>
            <td style="text-align:center;">${t.total}</td>
          </tr>
        </tbody>
      </table>`;

    return `
      <table class="no-border" style="width:100%;margin-bottom:4pt;text-align:center;">
        <tr>
          <td style="width:45%;"><div>${esc(cq)}</div><div><b><u>${esc(tenDV)}</u></b></div></td>
          <td style="width:55%;"><div><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b></div><div><b><u>Độc lập - Tự do - Hạnh phúc</u></b></div></td>
        </tr>
      </table>
      <h2 style="text-align:center;font-size:15pt;font-weight:bold;margin:4pt 0 2pt 0;">KẾ HOẠCH GIẢNG DẠY</h2>
      <div style="text-align:center;font-style:italic;margin-bottom:6pt;">Nghề: ${esc(plan.tenNghe)} • Lớp: <b>${esc(plan.maLop)}</b> (${isOneShift ? "Form chuẩn 1 ca - 12 cột" : "Form chuẩn 2 ca - 15 cột"}) • Địa điểm: ${esc(plan.diaDiem)} (${isoToVN(plan.tuNgay)} → ${isoToVN(plan.denNgay)} • ${plan.totalDays} ngày)</div>
      ${tableHtml}
      <p style="font-style:italic;font-size:10.5pt;margin:5pt 0;">Ghi chú: Tổng thực học ${plan.totalDays} ngày (${t.total} giờ giảng) • ${esc(plan.gv1Full)}: <b>${plan.teacherHours.gv1} giờ</b>${plan.teacherHours.gv2 ? ` • ${esc(plan.gv2Full)}: <b>${plan.teacherHours.gv2} giờ</b>` : ""} • Tuân thủ Thông tư 05/2026/TT-BGDĐT (≤8h/ngày, ≤40h/tuần, 3–5h/buổi) &amp; đã tránh lễ Gia Lai 2026 (gồm 24/11/2026).</p>
      <table class="no-border" style="margin-top:10pt;text-align:center;">
        <tr>
          <td style="width:33%;"><b>XÁC NHẬN CỦA CHUYÊN MÔN<br/>PHÓ GIÁM ĐỐC</b>${GAP}<b>${esc(phoGD)}</b></td>
          <td style="width:33%;"><b>TỔ TRƯỞNG</b>${GAP}<b>${esc(toTruong)}</b></td>
          <td style="width:34%;"><i>${esc(diaDanhKy)}, ngày ...... tháng ...... năm 2026</i><br/><b>NGƯỜI LẬP</b>${GAP}<b>${esc(nguoiLap)}</b></td>
        </tr>
      </table>`;
  }

  function buildSuperPpctPrompt(cfg = {}, settings = {}) {
    const mods = Array.isArray(cfg.modules) ? cfg.modules : [];
    const modeLabel = getDynamicModeLabel(cfg.mode || "2gv_1ca_chia_md", mods);
    return [
      `VAI TRÒ: Bạn là Giáo viên Giáo dục nghề nghiệp (GDNN) 20 năm kinh nghiệm & chuyên gia tối ưu hóa lịch giảng dạy theo Thông tư 05/2026/TT-BGDĐT (hiệu lực 12/02/2026) tại Trung tâm GDNN - GDTX Hoài Ân (Sở GD&ĐT tỉnh Gia Lai).`,
      `NHIỆM VỤ: Phân tích Kế hoạch đào tạo (KHĐT) của lớp, tự động đối soát & cân chỉnh chi tiết bài học khớp 100% tổng giờ Mô-đun, lập Kế hoạch giảng dạy (PPCT) và xuất file Excel chuẩn 15 cột (A→O).`,
      ``,
      `1. THÔNG SỐ LỚP HỌC ĐẦU VÀO:`,
      `- Nghề đào tạo: ${cfg.tenNghe || "(Theo KHĐT đính kèm)"} | Mã lớp: ${cfg.maLop || "(Theo KHĐT)"} | Số mô-đun: ${mods.length}`,
      `- Địa điểm: ${cfg.diaDiem || "Hoài Ân, tỉnh Gia Lai"}`,
      `- Thời gian khóa học: Từ ${isoToVN(cfg.tuNgay || "")} đến ${isoToVN(cfg.denNgay || "")} | BẮT BUỘC CHỐT ĐÚNG ${cfg.totalDays || 60} NGÀY THỰC HỌC`,
      `- Mô hình lớp (5 mô hình chuẩn GDNN): ${modeLabel}`,
      `- Cặp buổi học: ${(cfg.sessionPair || ["Sáng", "Chiều"]).join(" – ")} | Nguyên tắc buổi học: MỖI BUỔI TỐI THIỂU 3 GIỜ, TỐI ĐA 5 GIỜ (VD: ngày 8h chia 4-4 hoặc 5-3; 7h chia 4-3; 6h chia 3-3; 4-5h học 1 buổi).`,
      `- Giáo viên 1 (N1): ${cfg.gv1Full || "(Theo KHĐT)"} | Giáo viên 2 (N2): ${cfg.gv2Full || "(Nếu có)"}`,
      ``,
      `2. NGUYÊN TẮC CỨNG THEO THÔNG TƯ 05/2026/TT-BGDĐT & SỞ GD&ĐT GIA LAI:`,
      `- Định mức nhà giáo GDNN trình độ Sơ cấp (46 tuần/năm, 450–580 giờ chuẩn/năm; 1 giờ tích hợp/TH = 60 phút): Khống chế TỐI ĐA 8 giờ/ngày và 40 giờ/tuần cho 1 giáo viên.`,
      `- Nếu 1 giáo viên dạy SONG SONG 2 LỚP trong cùng tuần: Tổng cộng gộp cả 2 lớp <= 8 giờ/ngày và <= 40 giờ/tuần (mỗi lớp <= 20 giờ/tuần), lập ma trận ngày dạy LỆCH NGÀY không trùng ngày dạy giữa 2 lớp.`,
      `- Lịch học linh hoạt từ Thứ 2 đến Chủ nhật (số ngày và thứ từng tuần có thể thay đổi linh hoạt để chốt đúng 60 ngày), BẮT BUỘC NÉ TRƯỚC ngày lễ Gia Lai 2026: 01/01, 26/04, 30/04–01/05, 29/08–02/09 và ĐẶC BIỆT 24/11/2026${cfg.customHolidaysText ? `, kèm: ${cfg.customHolidaysText}` : ""}.`,
      `- Tiết Kiểm tra kết thúc Mô-đun (KTMĐ) và Kiểm tra định kỳ (KTĐK) PHẢI LIỀN MẠCH TRONG CÙNG 1 NGÀY (tuyệt đối không xé lẻ sang 2 ngày). Mỗi Mô-đun chỉ có KTĐK số 1, KTĐK số 2 và Ôn tập, Kiểm tra kết thúc mô đun.`,
      `- Đối soát KHĐT: Nếu tổng các bài chi tiết bị lệch với tổng Mô-đun trong bảng phân bổ thì TỰ ĐỘNG điều chỉnh bài chi tiết cho khớp 100% tổng Mô-đun và báo cáo lại.`,
      `- Xuất Excel 15 cột (A→O): TUẦN | SỐ NGÀY | NGÀY THÁNG | THỨ | BUỔI | NỘI DUNG | TÊN GV (N1, N2) | THỜI GIAN (LT, TH N1, TH N2, KTĐK N1, KTĐK N2) | Ôn tập & KT | Ghi chú; công thức =SUM(...) dùng dấu phẩy (,), nhúng cached <v>, khổ A4 ngang lề 1cm, Times New Roman 12pt, khối ký 3 cấp (Phó GĐ ${settings.phoGiamDoc || "Nguyễn Văn Tương"} | Tổ trưởng ${settings.toTruongChuyenMon || "Nguyễn Dạ Quế Minh"} | Người lập ${cfg.gv1Full || ""}).`
    ].join("\n");
  }

  return {
    DEFAULT_HOLIDAYS_2026,
    BUILTIN_CNTT_MODULES,
    BUILTIN_MAY_MODULES,
    BUILTIN_MAY_DT_MODULES,
    BUILTIN_DIEN_MODULES,
    BUILTIN_TRAUBO_MODULES,
    BUILTIN_NAM_MODULES,
    BUILTIN_RAU_MODULES,
    BUILTIN_LON_MODULES,
    VOCATION_PRESETS,
    MODE_META,
    calcProgramHoursForMode,
    getDynamicModeLabel,
    ensurePpctStore,
    extractBinaryDocText,
    htmlDocToStructuredLines,
    reconcileModulesToDeclaredTotals,
    parseTrainingPlanText,
    buildTeacherBusyDatesMap,
    generatePpctSchedule,
    buildPpct12ColXlsx,
    buildPpct15ColXlsx,
    buildPpctExcelAuto,
    renderPpctPreviewHtml,
    buildSuperPpctPrompt
  };
})();
