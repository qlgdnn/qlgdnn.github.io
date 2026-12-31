// Bộ kiểm thử tự động toàn diện các biểu mẫu Word (.docx/.doc), Excel (.xlsx), Chứng chỉ TT 34/2018 & Tài chính 2026 trên GitHub Actions (v3.6.0)
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");
const crypto = require("crypto");

const root = path.resolve(__dirname, "..");

function tryRequire(pkgName) {
  const candidates = [];
  if (process.env.CI_DEPS_DIR) {
    candidates.push(path.join(process.env.CI_DEPS_DIR, "node_modules", pkgName));
  }
  candidates.push(path.join("/tmp/ci-deps/node_modules", pkgName));
  candidates.push(path.join(root, "node_modules", pkgName));
  candidates.push(pkgName);
  for (const c of candidates) {
    try { return require(c); } catch {}
  }
  return null;
}

const RawJSZip = tryRequire("jszip");
const XLSX = tryRequire("xlsx");

// Đảm bảo JSZip hoạt động mượt cả khi code trình duyệt gọi generateAsync({ type: "blob" }) trong Node.js
let JSZipCompat = null;
if (RawJSZip) {
  JSZipCompat = function () {
    const z = new RawJSZip();
    const origGen = z.generateAsync.bind(z);
    z.generateAsync = async function (opts = {}) {
      if (opts && opts.type === "blob") {
        const buf = await origGen(Object.assign({}, opts, { type: "nodebuffer" }));
        return {
          _isNodeBufferBlob: true,
          size: buf.length,
          type: opts.mimeType || "application/octet-stream",
          arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength),
          toBuffer: () => buf
        };
      }
      return origGen(opts);
    };
    return z;
  };
  JSZipCompat.loadAsync = RawJSZip.loadAsync.bind(RawJSZip);
}

async function blobToBuffer(b) {
  if (!b) throw new Error("Blob rỗng!");
  if (Buffer.isBuffer(b)) return b;
  if (typeof b.toBuffer === "function") return b.toBuffer();
  if (typeof b.arrayBuffer === "function") return Buffer.from(await b.arrayBuffer());
  if (b instanceof Uint8Array) return Buffer.from(b);
  throw new Error("Không chuyển được dữ liệu đầu ra sang Buffer.");
}

// Tạo sandbox trình duyệt tối giản để chạy trực tiếp các file js/*.js thật của ứng dụng
function createAppSandbox() {
  const downloaded = [];
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    Date,
    Math,
    JSON,
    Array,
    Object,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    Map,
    Set,
    Promise,
    Uint8Array,
    ArrayBuffer,
    Buffer,
    TextEncoder,
    Blob: typeof Blob !== "undefined" ? Blob : function MockBlob(parts, opts) {
      this._parts = parts;
      this.type = (opts && opts.type) || "";
      this.size = parts.reduce((s, p) => s + (p ? p.length || p.byteLength || 0 : 0), 0);
    },
    sessionStorage: (function(){const m={};return{getItem:k=>m[k]||null,setItem:(k,v)=>{m[k]=String(v);},removeItem:k=>{delete m[k];}};})(),
    localStorage: (function(){const m={};return{getItem:k=>m[k]||null,setItem:(k,v)=>{m[k]=String(v);},removeItem:k=>{delete m[k];}};})(),
    URL: {
      createObjectURL: () => "blob:ci-mock",
      revokeObjectURL: () => {}
    },
    document: {
      title: "QL-GDNN Hoài Ân",
      createElement: () => ({ click: () => {}, setAttribute: () => {}, style: {} }),
      body: { appendChild: () => {}, removeChild: () => {} },
      getElementById: () => null
    },
    crypto: crypto.webcrypto || undefined,
    XLSX: XLSX || undefined,
    JSZip: JSZipCompat || undefined,
    _downloaded: downloaded
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;

  const ctx = vm.createContext(sandbox);
  const loadOrder = [
    "js/data-catalog.js",
  "js/tt77-catalog.js",
    "js/sample-data.js",
    "js/qr-gen.js",
    "js/auth.js",
    "js/workflow.js",
    "js/signature.js",
    "js/file-saver.js",
    "js/cert-engine.js",
  "js/raw-student-converter.js",
  "js/admission-board.js",
    "js/exam-bank.js",
    "js/ooxml-export.js",
    "js/docs-templates.js",
  "js/lesson-ai-engine.js",
  "js/ppct-engine.js",
  "js/word2010-editor.js",
    "js/cover-art.js",
    "js/schedule-60days.js",
    "js/teacher-books.js",
    "js/staff-hr.js",
    "js/library-workflow.js",
  "js/center-records.js",
  "js/template-hub.js",
  "js/class-vouchers.js",
  "js/notifications.js",
  "js/agency-hub.js",
    "js/search-engine.js"
  ];
  for (const rel of loadOrder) {
    const code = fs.readFileSync(path.join(root, rel), "utf8");
    vm.runInContext(code, ctx, { filename: rel });
  }
  // Chặn downloadBlob để ghi nhận thay vì chạm DOM thật
  sandbox.GDNN_CERT.downloadBlob = (blob, filename) => {
    downloaded.push({ blob, filename });
  };
  return sandbox;
}

const results = [];
let failed = 0;

async function runCheck(suite, name, fn) {
  try {
    const detail = await fn();
    results.push({ suite, name, ok: true, detail: detail || "OK" });
    console.log(`  [PASS] [${suite}] ${name}${detail ? " — " + detail : ""}`);
  } catch (err) {
    failed++;
    results.push({ suite, name, ok: false, detail: err.message });
    console.error(`  [FAIL] [${suite}] ${name} — ${err.message}`);
  }
}

(async () => {
  console.log("======================================================================");
  console.log("KIỂM THỬ TỰ ĐỘNG BIỂU MẪU WORD, EXCEL, CHỨNG CHỈ & TÀI CHÍNH (v3.6.0)");
  console.log(`Thư viện kiểm thử: JSZip=${RawJSZip ? "CÓ" : "KHÔNG"} | SheetJS(XLSX)=${XLSX ? "CÓ" : "KHÔNG"}`);
  console.log("======================================================================\n");

  const win = createAppSandbox();
  const state = JSON.parse(fs.readFileSync(path.join(__dirname, "ci-sample-fixture.json"), "utf8"));
  const settings = state.settings;
  const y26 = state.years.find(y => y.id === "2026-2027");
  const lopTIAL = y26.lopList.find(l => l.maLop === "TIAL.12.26");
  const lopAI = y26.lopList.find(l => l.maLop === "AIHA.01.26");
  const stTIAL = y26.hocVienList.filter(h => h.lopId === lopTIAL.id);
  const stAI = y26.hocVienList.filter(h => h.lopId === lopAI.id);

  // =========================================================================
  // SUITE 1: LUỒNG DỮ LIỆU, ĐIỂM & TÀI CHÍNH 2026
  // =========================================================================
  await runCheck("1. Tài chính & Điểm", "Dự toán 3 phần & Quyết toán lớp TIAL.12.26 (32 HV / 1.870 ngày)", () => {
    const fin = win.GDNN_WORKFLOW.calculateClassFinance2026(y26, lopTIAL.id);
    assert.strictEqual(fin.siSo, 32, "Sĩ số phải là 32");
    assert.strictEqual(fin.tongNgayCongThucTe, 1870, "Tổng ngày công thực tế phải là 1.870");
    assert.strictEqual(fin.tongPhanA, 64000000, "Trần Phần A phải là 64.000.000 đ");
    assert.strictEqual(fin.phanB.vuotTranA, false, "Tổng Phần B không được vượt Trần Phần A");
    assert.strictEqual(fin.phanC.tongDuToan, 96000000, "Dự toán tiền ăn 32×60×50.000 phải là 96.000.000 đ");
    assert.strictEqual(fin.phanC.quyetToanTienAn, 93500000, "Quyết toán tiền ăn 1.870×50.000 phải là 93.500.000 đ");
    assert.strictEqual(fin.phanC.tietKiemTienAn, 2500000, "Tiết kiệm tiền ăn phải là 2.500.000 đ");
    const words = win.GDNN_WORKFLOW.numberToVietnameseWords(93500000);
    assert(words.includes("Chín mươi ba triệu năm trăm nghìn"), "Đọc tiền bằng chữ sai: " + words);
    return `A=64tr, B=${(fin.phanB.tong/1e6).toFixed(2)}tr, C_QT=93,5tr`;
  });

  await runCheck("1. Tài chính & Điểm", "Tính ĐTB lớp Đào tạo thường xuyên 2 mô-đun có ô trống MĐ 3..5", () => {
    const hvMock = { diemModules: [{ tk: 8.7 }, { tk: 8.4 }, null, null, null] };
    const r = win.GDNN_WORKFLOW.calcStudentCourseResult(hvMock);
    assert.strictEqual(r.dtbDisplay, "8.6", "ĐTB 2 mô-đun (8.7, 8.4) phải là 8.6, nhận: " + r.dtbDisplay);
    assert.strictEqual(r.xepLoai, "Giỏi", "Xếp loại phải là Giỏi");
    assert.strictEqual(r.dat, true);
    return `ĐTB=${r.dtbDisplay} (${r.xepLoai})`;
  });

  await runCheck("1. Tài chính & Điểm", "Kiểm toán chéo QA toàn lớp TIAL.12.26 không có lỗi đỏ", () => {
    const audits = win.GDNN_WORKFLOW.auditClassConsistency(y26, lopTIAL.id);
    const errs = audits.filter(a => a.level === "error");
    assert.strictEqual(errs.length, 0, "Có lỗi QA: " + errs.map(e => e.msg).join("; "));
    return `${audits.length} hạng mục đạt chuẩn`;
  });

  // =========================================================================
  // SUITE 2: BIỂU MẪU WORD HÀNH CHÍNH NĐ 30, ĐĂNG KÝ HỌC NGHỀ & GIÁO ÁN
  // =========================================================================
  await runCheck("2. Biểu mẫu Word", "Bộ Hồ sơ Đăng ký học nghề (Tờ 0 → 1/1.1 → 2 → 3 → 4) chuẩn thể thức", () => {
    const blankPack = win.GDNN_DOCS.renderRegistrationPack(settings, lopTIAL, null, { includeCover: true, isTransfer: false });
    const filledPack = win.GDNN_DOCS.renderRegistrationPack(settings, lopTIAL, stTIAL[0], { includeCover: false, isTransfer: true });
    for (const s of [
      "THIẾT LẬP HỒ SƠ TUYỂN SINH VÀ BẤM HỒ SƠ",
      "ĐƠN ĐĂNG KÝ HỌC NGHỀ",
      "Đối tượng 1", "Đối tượng 5",
      "SƠ YẾU LÝ LỊCH", "I. PHẦN BẢN THÂN", "II. PHẦN GIA ĐÌNH",
      "BẢN CAM KẾT GIẢI QUYẾT VIỆC LÀM",
      "ĐƠN XIN XÁC NHẬN ĐỂ HƯỞNG TRỢ CẤP HỌC NGHỀ"
    ]) {
      assert(blankPack.includes(s), "Thiếu mục bắt buộc trong Bộ ĐK: " + s);
    }
    assert(filledPack.includes("ĐƠN XIN HỌC NGHỀ") && filledPack.includes(stTIAL[0].hoTen), "Mail Merge Bộ ĐK chuyển đổi nghề thiếu dữ liệu");
    assert(!blankPack.includes("undefined") && !filledPack.includes("undefined"), "Phát hiện chuỗi undefined trong Bộ ĐK");
    return `Đủ 5 tờ mẫu (${blankPack.length.toLocaleString()} ký tự)`;
  });

  await runCheck("2. Biểu mẫu Word", "Các quyết định & biên bản NĐ 30 (Print Layout, tiêu đề 1 dòng, 4 dòng ký)", () => {
    const docs = [
      ["BienBan_XetTuyen", win.GDNN_DOCS.renderBienBanXetTuyen(settings, lopTIAL, stTIAL)],
      ["QD_MoLop", win.GDNN_DOCS.renderQDMoLop(settings, lopTIAL, stTIAL)],
      ["QD_171", win.GDNN_DOCS.renderQDHoiDongXetTN(settings, lopTIAL)],
      ["BienBan_171", win.GDNN_DOCS.renderBienBanXetTN(settings, lopTIAL, stTIAL)],
      ["QD_172", win.GDNN_DOCS.renderQDCongNhanTN(settings, lopTIAL, stTIAL)],
      ["BaoCao_239", win.GDNN_DOCS.renderBaoCaoKetThuc(settings, lopTIAL, stTIAL)],
      ["DuToan_2026", win.GDNN_DOCS.renderDuToan2026Doc(settings, win.GDNN_WORKFLOW.calculateClassFinance2026(y26, lopTIAL.id))]
    ];
    for (const [label, body] of docs) {
      const wrapped = win.GDNN_DOCS.wrapWordDoc(body, false);
      assert(wrapped.includes("<w:View>Print</w:View>"), `${label} thiếu XML Print Layout`);
      assert(wrapped.includes("Times New Roman"), `${label} thiếu font Times New Roman`);
      assert(!/<div style="height:(?:[2-9]\d|\d{3,})(?:pt|px);">\s*<\/div>/.test(body), `${label} còn thẻ div chữ ký rỗng dễ bị co trên Word`);
      assert(!body.includes("undefined") && !body.includes("NaN"), `${label} có giá trị undefined/NaN`);
      assert(body.includes("TRUNG TÂM GDNN-GDTX HOÀI ÂN"), `${label} chưa chuẩn hóa tiêu đề gọn 1 dòng`);
    }
    // Kiểm tra riêng Biên bản 171 chuẩn mẫu gốc
    const bb = docs.find(d => d[0] === "BienBan_171")[1];
    assert(bb.includes("* <b>Chủ trì:</b>") && bb.includes("* <b>Thư ký:</b>"), "Biên bản xét TN thiếu Chủ trì / Thư ký");
    assert(bb.includes("<b>CHỦ TRÌ<br/>GIÁM ĐỐC</b>"), "Biên bản xét TN thiếu khối ký CHỦ TRÌ / GIÁM ĐỐC");
    return `7/7 biểu mẫu hành chính đạt chuẩn NĐ 30`;
  });

  await runCheck("2. Biểu mẫu Word", "Giáo án Tích hợp (Bìa + 5 bước + 4 Phụ lục) & Giáo án Kiểm tra", () => {
    const gaTH = y26.giaoAnList.find(g => g.loai === "tich_hop");
    const gaKT = y26.giaoAnList.find(g => g.loai === "kiem_tra");
    const htmlTH = win.GDNN_DOCS.renderLessonPlanDoc(settings, gaTH, lopTIAL);
    const htmlKT = win.GDNN_DOCS.renderLessonPlanDoc(settings, gaKT, lopTIAL);
    for (const s of ["GIÁO ÁN TÍCH HỢP", "I. ỔN ĐỊNH LỚP", "II. THỰC HIỆN BÀI GIẢNG", "PHIẾU HƯỚNG DẪN THỰC HÀNH", "BẢNG SAI HỎNG THƯỜNG GẶP", "PHIẾU ĐÁNH GIÁ KẾT QUẢ NGƯỜI HỌC", "PHIẾU HỌC TẬP, KIỂM TRA TRẮC NGHIỆM"]) {
      assert(htmlTH.includes(s), "Giáo án tích hợp thiếu: " + s);
    }
    assert(htmlKT.includes("PHỤ LỤC ĐÍNH KÈM: ĐỀ KIỂM TRA VÀ HƯỚNG DẪN CHẤM"), "Giáo án kiểm tra thiếu phụ lục đề");
    return "Đủ 2 dạng giáo án & đủ 4 phụ lục";
  });

  // =========================================================================
  // SUITE 3: BỘ 09 SỔ SÁCH GIÁO VIÊN (WORD + EXCEL)
  // =========================================================================
  await runCheck("3. Sổ sách GV", "5 Sổ Word nguyên bản (KHĐT 4 phần, TKB 2 mẫu, SLL 10 mục, STGV 6 mục, SQLHV)", () => {
    const f5 = win.GDNN_BOOKS.buildFile5TrainingPlanHtml(settings, lopTIAL);
    assert(f5.includes("TIẾN ĐỘ ĐÀO TẠO") && f5.includes("DANH SÁCH GIÁO VIÊN GIẢNG DẠY") && f5.includes("PHÂN PHỐI CHƯƠNG TRÌNH ĐÀO TẠO"), "KHĐT thiếu 4 phần");
    const f6 = win.GDNN_BOOKS.buildFile6TimetableHtml(settings, lopTIAL);
    assert(f6.includes("THỜI KHÓA BIỂU (LƯU SỔ LÊN LỚP)"), "TKB thiếu Mẫu 2");
    const sll = win.GDNN_BOOKS.buildBook7SoLenLopHtml(settings, lopTIAL, stTIAL);
    for (const sec of ["SỔ LÊN LỚP", "data:image/png;base64,", "1. DANH SÁCH GIÁO VIÊN", "2. Thời khóa biểu", "3. THEO DÕI NGÀY HỌC TẬP", "4. BẢNG TÓM TẮT NỘI DUNG", "5. BẢNG GHI ĐIỂM", "6. XẾP LOẠI KẾT QUẢ RÈN LUYỆN", "7. TỔNG HỢP KẾT QUẢ HỌC TẬP", "8. TỔNG HỢP ĐÁNH GIÁ CUỐI KHÓA", "9. KIỂM TRA TÌNH HÌNH DẠY HỌC", "10. HƯỚNG DẪN SỬ DỤNG"]) {
      assert(sll.includes(sec), "Sổ Lên Lớp thiếu mục: " + sec);
    }
    const stgv = win.GDNN_BOOKS.buildBook8SoTayGVHtml(settings, lopTIAL, stTIAL);
    for (const sec of ["SỔ TAY GIÁO VIÊN", "data:image/png;base64,", "I. THÔNG TIN VỀ KHÓA HỌC", "II. KẾT QUẢ HỌC TẬP", "III. TỔNG HỢP SỐ GIỜ NGHỈ HỌC MÔ – ĐUN: V", "IV. QUẢN LÝ HỌC VIÊN CÁ BIỆT (MÔ – ĐUN 5)", "VI. HƯỚNG DẪN SỬ DỤNG"]) {
      assert(stgv.includes(sec), "Sổ Tay GV thiếu mục: " + sec);
    }
    const sqlhv = win.GDNN_BOOKS.buildBook9SoQLHVHtml(settings, lopTIAL, stTIAL);
    assert(sqlhv.includes("TRANG CHỨNG NHẬN") && sqlhv.includes("Trang: 32"), "Sổ QLHV thiếu trang chứng nhận hoặc thiếu đủ 32 phiếu HV");
    return `SLL=${sll.length.toLocaleString()}c, STGV=${stgv.length.toLocaleString()}c, SQLHV=32 phiếu`;
  });

  if (XLSX) {
    await runCheck("3. Sổ sách GV", "4 File Excel kết thúc lớp + Excel Sổ QLHV + Mẫu DS lớp (đọc kiểm chứng SheetJS)", () => {
      const wb1 = XLSX.read(win.GDNN_BOOKS.buildFile1TeachingTimeXlsx(settings, lopTIAL), { type: "array" });
      assert(wb1.SheetNames.includes("Tonghop") && wb1.SheetNames.includes("LT-TH-KT"), "File 1 thiếu sheet Tonghop/LT-TH-KT");

      const wb2 = XLSX.read(win.GDNN_BOOKS.buildFile2StudyTimeXlsx(settings, lopTIAL, stTIAL), { type: "array" });
      assert(wb2.SheetNames.includes("Danh sách lớp") && wb2.SheetNames.includes("Bảng tổng hợp") && wb2.SheetNames.includes("Ký nhan"), "File 2 thiếu sheet chuẩn");

      const wb3 = XLSX.read(win.GDNN_BOOKS.buildFile3TeachingPlanXlsx(settings, lopTIAL), { type: "array" });
      assert(wb3.SheetNames.includes("CNTT"), "File 3 thiếu sheet CNTT");
      const sh3Rows = XLSX.utils.sheet_to_json(wb3.Sheets["CNTT"], { header: 1 });
      assert(sh3Rows.length >= 140, "File 3 không đủ 60 ngày học!");

      const wb4 = XLSX.read(win.GDNN_BOOKS.buildFile4GradesXlsx(settings, lopTIAL, stTIAL), { type: "array" });
      assert.strictEqual(wb4.SheetNames.length, 11, "File 4 Tổng hợp điểm phải đủ 11 sheet, nhận: " + wb4.SheetNames.length);
      for (const sn of ["Danh sách lớp", "Diem_MD1", "Diem_MD5", "Diem_ToanKhoa", "QĐ_CNTN", "DS(BCKT)", "SOCCC(BC)", "SOCCC(BS)"]) {
        assert(wb4.SheetNames.includes(sn), "File 4 thiếu sheet: " + sn);
      }

      const wb9 = XLSX.read(win.GDNN_BOOKS.buildBook9SoQLHVXlsx(settings, lopTIAL, stTIAL), { type: "array" });
      assert(wb9.SheetNames.includes("Lylich"), "File 9 thiếu sheet Lylich");

      await win.GDNN_BOOKS.downloadClassListTemplateXlsx(lopTIAL, settings);
      assert(win._downloaded.some(d => d.filename.includes("Mau_DanhSach_Lop") || d.filename.includes("Form_Mau_DauVao_Chuan")), "Tải mẫu DS lớp không hoạt động");
      return `F1(${wb1.SheetNames.length}sh), F2(${wb2.SheetNames.length}sh), F3(${sh3Rows.length}r), F4(11sh), F9(Lylich)`;
    });
  }

  // =========================================================================
  // SUITE 4: EXCEL GỐC OOXML DANH SÁCH KÝ NHẬN TIỀN ĂN (.XLSX)
  // =========================================================================
  if (RawJSZip && XLSX) {
    await runCheck("4. Excel OOXML Tiền ăn", "Sinh & giải nén .xlsx chuẩn mẫu Danh sach Ky nhan cho 2 lớp khác nhau", async () => {
      const blob1 = await win.GDNN_OOXML.buildStyledMealAllowanceXlsx(settings, lopTIAL, stTIAL);
      const buf1 = await blobToBuffer(blob1);
      const z1 = await RawJSZip.loadAsync(buf1);
      const stylesXml = await z1.file("xl/styles.xml").async("string");
      const sh2Xml = await z1.file("xl/worksheets/sheet2.xml").async("string");

      assert(stylesXml.includes('applyNumberFormat="1"'), "styles.xml thiếu applyNumberFormat='1'");
      assert(!stylesXml.includes('applyNumFmt="1"'), "styles.xml dính lỗi cũ applyNumFmt!");
      assert(stylesXml.includes("Times New Roman"), "styles.xml thiếu Times New Roman");
      assert(sh2Xml.includes("<f>H8*I8+J8</f><v>"), "Thiếu công thức + cached value ở K8");
      assert(sh2Xml.includes("<f>SUM(K8:K39)</f><v>93500000</v>"), "Thiếu công thức SUM + cached 93500000 cho TIAL.12.26");
      assert(sh2Xml.includes("TIAL.12.26") && sh2Xml.includes("Chín mươi ba triệu năm trăm nghìn"), "Thiếu mã lớp hoặc số tiền bằng chữ");

      // Kiểm chứng bằng SheetJS đọc lại file .xlsx
      const wb1 = XLSX.read(buf1, { type: "buffer" });
      assert.deepStrictEqual(wb1.SheetNames, ["DS_Lop", "Kynhan"], "Phải có đủ 2 sheet DS_Lop & Kynhan");

      // Kiểm chứng tiêu đề động đổi sang lớp thứ 2 (AIHA.01.26)
      const blob2 = await win.GDNN_OOXML.buildStyledMealAllowanceXlsx(settings, lopAI, stAI);
      const z2 = await RawJSZip.loadAsync(await blobToBuffer(blob2));
      const sh2AiXml = await z2.file("xl/worksheets/sheet2.xml").async("string");
      assert(sh2AiXml.includes("AIHA.01.26") && sh2AiXml.includes("Ứng dụng trí tuệ nhân tạo"), "Tiêu đề Excel không đổi động theo lớp AIHA.01.26!");
      assert(!sh2AiXml.includes("TIAL.12.26"), "Bị sót mã lớp cũ TIAL.12.26 trong file của AIHA.01.26!");

      return `2 lớp kiểm chứng OK (${buf1.length.toLocaleString()} bytes, công thức + cached value chuẩn)`;
    });
  }

  // =========================================================================
  // SUITE 5: NGÂN HÀNG ĐỀ 05 MÔ-ĐUN, 9 TỔ HỢP, CÂN BẰNG 25% & WORD GỐC .DOCX
  // =========================================================================
  await runCheck("5. Đề kiểm tra & .DOCX", "Kiểm tra đủ 5 Mô-đun (60 câu), 9 tổ hợp đề & cân bằng tuyệt đối 25% (3A-3B-3C-3D)", () => {
    const mods = ["MĐ 01", "MĐ 02", "MĐ 03", "MĐ 04", "MĐ 05"];
    let totalMcqs = 0;
    for (const m of mods) {
      const b = win.GDNN_EXAM_BANK[m];
      assert(b && b.mcqs && b.mcqs.length === 12, `${m} phải có đủ 12 câu TN`);
      totalMcqs += b.mcqs.length;
      const gen = win.GDNN_DOCS.generateBalancedExamDoc(settings, lopTIAL, { moduleCode: m, mode: "tich_hop", examForm: "ktmd" });
      assert.deepStrictEqual(gen.counts, { A: 3, B: 3, C: 3, D: 3 }, `${m} lệch tỷ lệ 25%: ${JSON.stringify(gen.counts)}`);
    }
    // Thử cả 9 tổ hợp trên MĐ 01
    for (const mode of ["tich_hop", "thuc_hanh", "ly_thuyet"]) {
      for (const examForm of ["ktdk1", "ktdk2", "ktmd"]) {
        const g = win.GDNN_DOCS.generateBalancedExamDoc(settings, lopTIAL, { moduleCode: "MĐ 01", mode, examForm, durationMin: mode === "tich_hop" ? 120 : 50 });
        assert(g.html && g.html.length > 500, `Tổ hợp ${mode}/${examForm} rỗng`);
        assert(!g.html.includes("undefined"), `Tổ hợp ${mode}/${examForm} dính undefined`);
      }
    }
    return `5 MĐ (${totalMcqs} câu TN), 9/9 tổ hợp OK, tỷ lệ 3A-3B-3C-3D tuyệt đối`;
  });

  if (RawJSZip && XLSX) {
    await runCheck("5. Đề kiểm tra & .DOCX", "Sinh & giải nén file Word gốc OOXML (.docx) cho Tích hợp, Thực hành, Lý thuyết", async () => {
      for (const mode of ["tich_hop", "thuc_hanh", "ly_thuyet"]) {
        const gen = win.GDNN_DOCS.generateBalancedExamDoc(settings, lopTIAL, { moduleCode: "MĐ 01", mode, examForm: mode === "thuc_hanh" ? "ktdk1" : "ktmd" });
        const blob = await win.GDNN_OOXML.buildNativeExamDocx(gen.examObj);
        const buf = await blobToBuffer(blob);
        const z = await RawJSZip.loadAsync(buf);
        assert(z.file("[Content_Types].xml") && z.file("_rels/.rels") && z.file("word/document.xml"), `DOCX (${mode}) thiếu file OOXML bắt buộc`);
        const docXml = await z.file("word/document.xml").async("string");
        assert(docXml.includes('w:w="11906" w:h="16838"'), `DOCX (${mode}) sai khổ A4 dọc`);
        assert(docXml.includes('w:left="1134"'), `DOCX (${mode}) sai lề trái 20mm`);
        assert(docXml.includes("Cán bộ duyệt đề") && docXml.includes("TRUNG TÂM GDNN-GDTX HOÀI ÂN"), `DOCX (${mode}) thiếu khung tiêu đề chuẩn`);
        assert(!docXml.includes("undefined"), `DOCX (${mode}) có chuỗi undefined`);
      }
      // Kiểm tra Mẫu file tải Ngân hàng đề (.xlsx)
      const tplWb = XLSX.read(win.GDNN_OOXML.buildExamBankTemplateXlsx(), { type: "array" });
      assert.deepStrictEqual(tplWb.SheetNames, ["CauHoi_TracNghiem", "De_ThucHanh"]);
      return "3/3 file .docx OOXML hợp lệ (A4 dọc 210×297mm) + Mẫu Excel ngân hàng đề OK";
    });
  }

  // =========================================================================
  // SUITE 6: PHÂN HỆ IN BẰNG & SỔ GỐC (THÔNG TƯ 34/2018)
  // =========================================================================
  await runCheck("6. In Bằng TT 34/2018", "Chuyển đổi 12 cột, lọc '0' tên 1 chữ ('Khuer'), 'Trung bình' -> 'Ordinary', 22 nghề Anh-Việt", () => {
    const vocs = win.GDNN_CATALOG.bilingualVocations;
    assert(vocs.length >= 22, "Phải có ít nhất 22 nghề song ngữ");
    const dien = vocs.find(v => v.id === "dien_dan_dung");
    assert.strictEqual(dien.en, "Household electrics", "Điện dân dụng phải là 'Household electrics'");

    // Kiểm tra ma trận bảng có học viên 1 chữ tên bị số '0' ở cột Họ đệm & cột Xếp loại rèn luyện đứng sát Xếp loại tốt nghiệp
    const mockMatrix = [
      ["DANH SÁCH CÔNG NHẬN TỐT NGHIỆP"],
      ["STT", "Họ và tên", "", "Ngày sinh", "", "Số CCCD", "Xếp loại rèn luyện", "Xếp loại tốt nghiệp", "Số hiệu chứng chỉ", "Số vào sổ cấp chứng chỉ"],
      ["", "", "", "Nam", "Nữ", "", "", "", "", ""],
      [1, "0", "Khuer", "", "01/01/1995", "064195016418", "Xuất sắc", "Trung bình", "SC260000343", "10/QĐ.190.2026"],
      [2, "Đinh Thị", "Cầu", "", "08/11/2005", "052305001041", "Tốt", "Khá", "SC260000343", "11/QĐ.190.2026"],
      ["", "Danh sách này có 2 người", "", "", "", "", "", "", "", ""],
      ["", "GIÁM ĐỐC", "", "", "", "", "", "", "", ""]
    ];
    const extracted = win.GDNN_CERT.extractStudentsFromMatrix(mockMatrix, [], true);
    assert.strictEqual(extracted.length, 2, "Phải trích đúng 2 HV (chặn dòng chữ ký cuối), nhận: " + extracted.length);
    assert.strictEqual(extracted[0].hoVN, "", "Phải lọc sạch số '0' ở cột Họ đệm của Khuer");
    assert.strictEqual(extracted[0].tenVN, "Khuer");
    assert.strictEqual(extracted[0].gradeVN, "Trung bình", "Không được lấy nhầm cột Xếp loại rèn luyện ('Xuất sắc')!");
    assert.strictEqual(extracted[0].gradeEN, "Ordinary", "Theo Điểm 20 TT 34/2018 Trung bình phải là 'Ordinary'");

    // Kiểm tra QA phát hiện trùng Số hiệu SC260000343
    const qa = win.GDNN_CERT.runQaCheck(extracted);
    assert(qa[0].warns.some(w => w.includes("Trùng Số hiệu")), "QA phải cảnh báo trùng Số hiệu!");

    // Kiểm tra render 3 loại phôi (Sơ cấp, Bản sao, Đào tạo thường xuyên) + Word/Excel 12 cột + SOCCC
    const list32 = win.GDNN_CERT.convertClassToCertList(y26, lopTIAL.id, true);
    assert.strictEqual(list32.length, 32);
    for (const certType of ["so_cap", "ban_sao", "thuong_xuyen"]) {
      const h = win.GDNN_CERT.buildCertificateHTML(list32[0], { certType, vocVN: lopTIAL.tenNgheVN, vocEN: lopTIAL.tenNgheEN });
      assert(h.includes("cert-page") && !h.includes("undefined"), `Phôi ${certType} bị lỗi`);
    }
    const word12 = win.GDNN_CERT.buildWord12ColsHtml(list32);
    const wordCerts = win.GDNN_CERT.buildWordCertsDocHtml(list32.slice(0, 2), { vocVN: lopTIAL.tenNgheVN, vocEN: lopTIAL.tenNgheEN });
    const soccc = win.GDNN_CERT.buildSOCCCHtml(list32, { vocVN: lopTIAL.tenNgheVN, classCode: lopTIAL.maLop }, false);
    assert(word12.includes("XLTN T.A") && wordCerts.includes("Ảnh 3x4") && soccc.includes("SỔ CẤP CHỨNG CHỈ SƠ CẤP"));
    if (XLSX) {
      const wb12 = XLSX.read(win.GDNN_CERT.buildExcel12ColsBuffer(list32), { type: "array" });
      const rows12 = XLSX.utils.sheet_to_json(wb12.Sheets["DS_ChuanHoa_12Cot"]);
      assert.strictEqual(rows12.length, 32);
      assert.strictEqual(Object.keys(rows12[0]).length, 12, "Excel DS_inbang phải có đúng 12 cột");
    }
    return `22 nghề, 3 loại phôi TT34, 12 cột & QA trùng số hiệu đạt chuẩn`;
  });


  // =========================================================================
  // SUITE 7: KIỂM ĐỊNH CÁC TÍNH NĂNG MỚI v3.6.0 (KÝ TÙY CHỌN THÔNG MINH, ĐƠN LẺ 0..4, EXCEL DỰ TOÁN, IN TÙY CHỌN 1-3)
  // =========================================================================
  await runCheck("7. Nâng cấp v3.6.0", "Nhận biết thông minh sổ có/không có tên GV & đặt chữ ký đúng vị trí tên GV", () => {
    // 5 sổ KHÔNG có mục GV ký -> false
    for (const k of ["f1_giangday", "f4_diem", "f5_khdt", "f6_tkb", "b9_soqlhv"]) {
      assert.strictEqual(win.GDNN_BOOKS.isTeacherSignableBook(k, "", lopTIAL, settings), false, `${k} không có tên GV, phải trả về false`);
    }
    // 4 sổ CÓ mục GV ký -> true & đặt chữ ký đúng vị trí GV
    for (const k of ["f2_hoctap", "f3_khgd", "b7_solenlop", "b8_sotaygv"]) {
      assert.strictEqual(win.GDNN_BOOKS.isTeacherSignableBook(k, "", lopTIAL, settings), true, `${k} có mục GV ký, phải trả về true`);
    }
    const f3Html = win.GDNN_BOOKS.buildFile3TeachingPlanHtml(settings, lopTIAL);
    const signedF3 = win.GDNN_BOOKS.applyTeacherSignatureInPlace("f3_khgd", f3Html, { hash: "TESTSHA1234", timestamp: "25/12/2026" }, "", lopTIAL, settings);
    assert(signedF3.includes("TESTSHA1234"), "Chữ ký không được chèn đúng vị trí vào Kế hoạch giảng dạy!");
    const f1Html = win.GDNN_BOOKS.buildFile1TeachingTimeHtml(settings, lopTIAL);
    const attemptF1 = win.GDNN_BOOKS.applyTeacherSignatureInPlace("f1_giangday", f1Html, { hash: "SHOULDNOTAPPEAR", timestamp: "25/12/2026" }, "", lopTIAL, settings);
    assert(!attemptF1.includes("SHOULDNOTAPPEAR"), "Sổ không có tên GV (f1_giangday) bị chèn nhầm chữ ký GV!");
    return "Chặn 5/5 sổ không có GV, chèn đúng vị trí 4/4 sổ có GV";
  });

  await runCheck("7. Nâng cấp v3.6.0", "Chọn lẻ 6 mẫu đơn ĐK (0, 1, 1.1, 2, 3, 4), bỏ tiêu đề phôi CC & In tùy chọn (1-3 / 1,2,3,4,5)", () => {
    for (const [fk, mustHave] of [
      ["f0_huongdan", "THIẾT LẬP HỒ SƠ TUYỂN SINH"],
      ["f1_dondk", "ĐƠN ĐĂNG KÝ HỌC NGHỀ"],
      ["f11_chuyendoi", "học lại để chuyển đổi nghề"],
      ["f2_syll", "SƠ YẾU LÝ LỊCH"],
      ["f3_camket", "BẢN CAM KẾT GIẢI QUYẾT VIỆC LÀM"],
      ["f4_trocap", "ĐƠN XIN XÁC NHẬN ĐỂ HƯỞNG TRỢ CẤP HỌC NGHỀ"]
    ]) {
      const h = win.GDNN_DOCS.renderRegistrationPack(settings, lopTIAL, null, { formKey: fk });
      assert(h.includes(mustHave), `Mẫu đơn lẻ ${fk} thiếu nội dung: ${mustHave}`);
    }
    const list32 = win.GDNN_CERT.convertClassToCertList(y26, lopTIAL.id, true);
    const certHtml = win.GDNN_CERT.buildCertificateHTML(list32[0], { isPreview: true, vocVN: lopTIAL.tenNgheVN, vocEN: lopTIAL.tenNgheEN });
    assert(!certHtml.includes("cert-guide-top"), "Dòng tiêu đề trên phôi chứng chỉ chưa được bỏ!");
    assert.deepStrictEqual(win.GDNN_CERT.parsePrintRange("1-3", 32), [0, 1, 2]);
    assert.deepStrictEqual(win.GDNN_CERT.parsePrintRange("1-5", 32), [0, 1, 2, 3, 4]);
    assert.deepStrictEqual(win.GDNN_CERT.parsePrintRange("1,2,3,4,5", 32), [0, 1, 2, 3, 4]);
    assert.deepStrictEqual(win.GDNN_CERT.parsePrintRange("1 đến 3, 7", 32), [0, 1, 2, 6]);
    return "6/6 mẫu đơn lẻ + sạch phôi CC + parsePrintRange chuẩn";
  });

  if (RawJSZip && XLSX) {
    await runCheck("7. Nâng cấp v3.6.0", "Xuất Excel Dự toán 3 phần 2026 (.xlsx OOXML) có công thức + cached + chuẩn A4 dọc", async () => {
      const fin = win.GDNN_WORKFLOW.calculateClassFinance2026(y26, lopTIAL.id);
      const blob = await win.GDNN_OOXML.buildStyledBudget2026Xlsx(settings, fin);
      const buf = await blobToBuffer(blob);
      const z = await RawJSZip.loadAsync(buf);
      const shXml = await z.file("xl/worksheets/sheet1.xml").async("string");
      assert(shXml.includes("TIAL.12.26") && shXml.includes("160000000"), "Excel Dự toán thiếu mã lớp hoặc tổng dự toán 160.000.000");
      assert(shXml.includes("orientation=\"portrait\""), "Excel Dự toán phải định hướng A4 dọc");
      const wb = XLSX.read(buf, { type: "buffer" });
      assert.deepStrictEqual(wb.SheetNames, ["DuToan_2026"]);
      return `DuToan_2026.xlsx hợp lệ (${buf.length.toLocaleString()} bytes)`;
    });
  }


  // =========================================================================
  // SUITE 8: KIỂM ĐỊNH v3.6.0 (TÁCH RIÊNG ĐIỂM 5 MĐ, CHẤM CÔNG TIỀN ĂN & KÝ NHẬN VPP)
  // =========================================================================
  await runCheck("8. Nâng cấp v3.6.0", "Render A4 sạch cho Bảng điểm MĐ 1..5, Điểm toàn khóa, DS lớp 11 cột & VPP 10 cột", () => {
    const md1 = win.GDNN_DOCS.renderModuleGradeSheetHtml(settings, lopTIAL, stTIAL, 0);
    const md5 = win.GDNN_DOCS.renderModuleGradeSheetHtml(settings, lopTIAL, stTIAL, 4);
    const tk = win.GDNN_DOCS.renderCourseSummaryGradeHtml(settings, lopTIAL, stTIAL);
    const dsl = win.GDNN_DOCS.renderClassListStandardHtml(settings, lopTIAL, stTIAL);
    const vpp = win.GDNN_DOCS.renderVppSignListHtml(settings, lopTIAL, stTIAL, { taiLieu: 1, vo: 1, butBi: 1, hoSo: 1 });
    assert(md1.includes("BẢNG TỔNG HỢP ĐIỂM MÔ ĐUN 1") && md1.includes("TX1") && md1.includes("KTKT"));
    assert(md5.includes("BẢNG TỔNG HỢP ĐIỂM MÔ ĐUN 5"));
    assert(tk.includes("BẢNG TỔNG HỢP ĐIỂM TOÀN KHÓA") && tk.includes("MĐ5") && tk.includes("Xếp loại"));
    assert(dsl.includes("DANH SÁCH HỌC VIÊN") && dsl.includes("Đối tượng theo"));
    assert(vpp.includes("KÝ NHẬN VĂN PHÒNG PHẨM, TÀI LIỆU HỌC TẬP") && vpp.includes("Hồ sơ học nghề"));
    return "5/5 mẫu A4 (MĐ1, MĐ5, Toàn khóa, DS Lớp, VPP) hợp lệ";
  });

  if (RawJSZip && XLSX) {
    await runCheck("8. Nâng cấp v3.6.0", "Xuất & giải nén Excel 11 sheet Điểm (.xlsx) & Excel Ký nhận VPP (.xlsx)", async () => {
      const bGrades = await win.GDNN_OOXML.buildStyledGrades11SheetsXlsx(settings, lopTIAL, stTIAL);
      const bufG = await blobToBuffer(bGrades);
      const wbG = XLSX.read(bufG, { type: "buffer" });
      assert.deepStrictEqual(wbG.SheetNames, [
        "Danh sách lớp", "Diem_MD1", "Diem_MD2", "Diem_MD3", "Diem_MD4", "Diem_MD5",
        "Diem_ToanKhoa", "QĐ_CNTN", "DS(BCKT)", "SOCCC(BC)", "SOCCC(BS)"
      ], "Excel điểm phải đúng tên & thứ tự 11 sheet chuẩn!");
      const zG = await RawJSZip.loadAsync(bufG);
      const md1Xml = await zG.file("xl/worksheets/sheet2.xml").async("string");
      assert(md1Xml.includes("((I12+J12+2*K12+2*L12)/6)*0.4+M12*0.6"), "Diem_MD1 thiếu công thức chuẩn TT 42");
      const tkXml = await zG.file("xl/worksheets/sheet7.xml").async("string");
      assert(tkXml.includes("AVERAGE(I12:M12)"), "Diem_ToanKhoa thiếu công thức AVERAGE");

      const bVpp = await win.GDNN_OOXML.buildStyledVppXlsx(settings, lopTIAL, stTIAL, { taiLieu: 1, vo: 2, butBi: 2, hoSo: 1 });
      const bufV = await blobToBuffer(bVpp);
      const wbV = XLSX.read(bufV, { type: "buffer" });
      assert.deepStrictEqual(wbV.SheetNames, ["DS_Nhan_VPP"]);
      const zV = await RawJSZip.loadAsync(bufV);
      const vppXml = await zV.file("xl/worksheets/sheet1.xml").async("string");
      assert(vppXml.includes("KÝ NHẬN VĂN PHÒNG PHẨM, TÀI LIỆU HỌC TẬP") && vppXml.includes("TIAL.12.26") && vppXml.includes("SUM(F10:F41)"));
      return `11-sheet Grades (${bufG.length.toLocaleString()}B) & VPP (${bufV.length.toLocaleString()}B) OK`;
    });
  }


  // =========================================================================
  // SUITE 9: KIỂM ĐỊNH v3.6.0 (KHẮC PHỤC SCOPE CERT/OOXML, THƯ MỤC QL-GDNN, CHỮ KÝ SẠCH & 16 PDF ĐỊNH MỨC)
  // =========================================================================
  await runCheck("9. Nâng cấp v3.6.0", "Ánh xạ thư mục QL-GDNN theo 4 phân hệ & từng thẻ, chữ ký mặc định sạch (chỉ ảnh chữ ký) & 16 PDF ĐM", () => {
    win.GDNN_SAVER.setContext("hoso", "sosach");
    assert.strictEqual(win.GDNN_SAVER.getActiveFolderLabel(), "QL-GDNN / 2. Hồ sơ Giáo viên / 1. Sổ sách GV (6 file + 3 Sổ)");
    win.GDNN_SAVER.setContext("inbang", "print");
    assert.strictEqual(win.GDNN_SAVER.getActiveFolderLabel(), "QL-GDNN / 3. In Chứng chỉ & Sổ gốc / 1. In chứng chỉ");
    win.GDNN_SAVER.setContext("chiphi", "dm21");
    assert.strictEqual(win.GDNN_SAVER.getActiveFolderLabel(), "QL-GDNN / 4. Chi phí & Định mức KT-KT / 2. Định mức 21 nghề (QĐ 3966)");

    // Kiểm tra chữ ký mặc định ("image_only") KHÔNG sinh khung SHA-256 trên trang giấy
    const cleanSettings = Object.assign({}, settings, { signatureStyle: "image_only" });
    const f3 = win.GDNN_BOOKS.buildFile3TeachingPlanHtml(cleanSettings, lopTIAL);
    const signedClean = win.GDNN_BOOKS.applyTeacherSignatureInPlace("f3_khgd", f3, { hash: "CLEANHASH99", timestamp: "25/12/2026", actorName: "Huỳnh Khánh Nhi" }, "data:image/png;base64,iVBORw0KGgo=", lopTIAL, cleanSettings);
    assert(signedClean.includes("data:image/png;base64,"), "Chữ ký mặc định phải hiển thị ảnh chữ ký PNG");
    assert(!signedClean.includes("✓ Đã ký số:"), "Chữ ký mặc định image_only KHÔNG được hiện dòng chú thích 'Đã ký số'!");

    // Kiểm tra đủ 16 PDF Định mức KT-KT được gắn trong catalog
    const dmWithPdf = win.GDNN_CATALOG.dinhMuc21Nghe.filter(x => !!x.pdfPath);
    assert.strictEqual(dmWithPdf.length, 14, "Phải có đủ 14 nghề gắn PDF phụ lục chi tiết");
    assert(win.GDNN_CATALOG.dinhMucMasterPdfs.qd3966 && win.GDNN_CATALOG.dinhMucMasterPdfs.dm21);
    return `QL-GDNN folder map OK, chữ ký sạch (image_only) OK, 16/16 PDF ĐM sẵn sàng`;
  });


  // =========================================================================
  // SUITE 10: KIỂM ĐỊNH v3.6.0 (MHTML ẢNH WORD KHÔNG LỖI [X], BÌA CHỈ GA 01, TỔNG PHÚT KHÔNG GẤP ĐÔI, MA TRẬN ĐỀ)
  // =========================================================================
  await runCheck("10. Nâng cấp v3.6.0", "wrapWordDoc đóng gói MHTML chuẩn khi có ảnh chữ ký PNG, GA 02+ không in trang bìa, tổng phút GA khớp 100%", () => {
    const fakePng = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    const setWithSig = JSON.parse(JSON.stringify(settings));
    setWithSig.signatures.teacher.imageData = fakePng;

    // 1. GA số 01 -> CÓ trang bìa & ảnh chữ ký đóng gói MHTML chuẩn Word (không còn data:image trong HTML!)
    const ga01 = y26.giaoAnList.find(g => g.soGiaoAn === "01");
    const h01 = win.GDNN_DOCS.renderLessonPlanDoc(setWithSig, ga01, lopTIAL);
    assert(h01.includes("GIÁO ÁN TÍCH HỢP") && h01.includes("NĂM HỌC 2026 - 2027"), "GA 01 phải có Trang bìa chuẩn năm học 2026 - 2027");
    const wrappedMhtml = win.GDNN_DOCS.wrapWordDoc(h01, false);
    assert(wrappedMhtml.startsWith("MIME-Version: 1.0") && wrappedMhtml.includes("Content-Transfer-Encoding: base64") && wrappedMhtml.includes("file:///C:/gdnn_media/img_1.png"), "wrapWordDoc phải đóng gói MHTML để Word hiển thị ảnh chữ ký!");

    // 2. GA số 16 -> KHÔNG in trang bìa
    const ga16 = Object.assign({}, ga01, { soGiaoAn: "16", includeCover: undefined });
    const h16 = win.GDNN_DOCS.renderLessonPlanDoc(setWithSig, ga16, lopTIAL);
    assert(!h16.includes("GIÁO ÁN TÍCH HỢP"), "GA số 16 không được in trang bìa!");
    assert(h16.includes("GIÁO ÁN SỐ: 16"), "GA số 16 phải mở thẳng bảng đầu trang");

    // 3. Tổng số phút GA 01 = 720 phút = 12 giờ (không bị cộng gấp đôi dòng cha 3 + con 3.1..3.5!)
    const mins01 = win.GDNN_WORKFLOW.calcLessonPlanMinutes(ga01);
    assert.strictEqual(mins01, 720, "GA 01 (12 giờ) phải cộng đúng 720 phút, nhận: " + mins01);

    // 4. Trộn đề theo ma trận không trùng lặp + khóa 'Tất cả đều đúng' ở vị trí D + hậu kiểm 100%
    const dupPool = [
      ...win.GDNN_EXAM_BANK["MĐ 01"].mcqs,
      win.GDNN_EXAM_BANK["MĐ 01"].mcqs[0], // cố ý chèn câu trùng
      { q: "Câu kiểm thử khóa đáp án D?", opts: ["Tất cả đều đúng", "Sai 1", "Sai 2", "Sai 3"], ans: 0, level: "VD" }
    ];
    const examRes = win.GDNN_DOCS.generateBalancedExamDoc(settings, lopTIAL, { moduleCode: "MĐ 01", mode: "ly_thuyet", examForm: "ktmd", questionCount: 13, rawQuestions: dupPool, examCode: "0002" });
    assert.strictEqual(examRes.qaIntegrityOk, true, "Hậu kiểm ma trận & khóa đáp án phải đạt 100%");
    assert.strictEqual(new Set(examRes.examObj.qs.map(x => x.q)).size, examRes.examObj.qs.length, "Tuyệt đối không được trùng câu hỏi!");
    const lockedQ = examRes.examObj.qs.find(x => x.q.includes("khóa đáp án D"));
    assert(lockedQ && lockedQ.ansLetter === "D", "Phương án 'Tất cả đều đúng' phải được khóa cố định tại D!");
    return `MHTML Word OK, GA01=720p(có bìa), GA16(không bìa), Ma trận 0 trùng & khóa D OK`;
  });


  // =========================================================================
  // SUITE 11: KIỂM ĐỊNH v3.6.0 (AUTH SHA-256, PHÂN QUYỀN ADMIN -> GV, INVITE TOKEN & MÃ .MSI)
  // =========================================================================
  await runCheck("11. Bảo mật & Auth v3.0", "SHA-256 chuẩn RFC, đăng nhập Admin, tạo TK con GV, Invite Token, RBAC & Mã .MSI", () => {
    // 1. Xác thực SHA-256 chuẩn đối chiếu test vector "abc"
    assert.strictEqual(win.GDNN_AUTH.sha256Hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad", "SHA-256 sai test vector chuẩn!");

    // 2. Đảm bảo khởi tạo Admin mặc định & đăng nhập thành công
    const stClone = JSON.parse(JSON.stringify(state));
    win.GDNN_AUTH.ensureAuthState(stClone);
    const lFail = win.GDNN_AUTH.login(stClone, "admin", "SaiMatKhau", false);
    assert.strictEqual(lFail.ok, false);
    const lOk = win.GDNN_AUTH.login(stClone, "admin", "HoaiAn@2026", false);
    assert.strictEqual(lOk.ok, true);
    assert.strictEqual(win.GDNN_AUTH.isAdmin(lOk.user), true);

    // 3. Admin tạo tài khoản con cho Giáo viên chỉ quản lý lớp TIAL.12.26
    const created = win.GDNN_AUTH.createSubAccount(stClone, {
      username: "lethinhigv", fullName: "Lê Thị Nhi", password: "Nhi@2026",
      role: "teacher", assignedClasses: [lopTIAL.id], mustChangePassword: true
    });
    assert.strictEqual(created.ok, true, "Tạo tài khoản con thất bại: " + created.message);
    assert.strictEqual(win.GDNN_AUTH.isAdmin(created.user), false);

    // 4. Kiểm tra RBAC lọc lớp cho giáo viên
    const vis = win.GDNN_AUTH.filterClassesForUser(created.user, y26.lopList);
    assert.strictEqual(vis.length, 1 && vis[0].id === lopTIAL.id ? 1 : 99, "Giáo viên chỉ được thấy đúng 1 lớp được phân công!");

    // 5. Xuất & nạp Invite Token sang máy trắng mới -> đăng nhập được bằng mật khẩu GV đã cấp!
    const invTok = win.GDNN_AUTH.buildTeacherInviteToken(stClone, created.user);
    assert(invTok.startsWith("GDNN-ACC-") && !invTok.includes("Nhi@2026"), "Invite Token không được chứa mật khẩu rõ!");
    const freshMachine = JSON.parse(JSON.stringify(state));
    win.GDNN_AUTH.ensureAuthState(freshMachine);
    const imp = win.GDNN_AUTH.importTeacherInviteToken(freshMachine, invTok);
    assert.strictEqual(imp.ok, true, "Nạp Invite Token thất bại: " + imp.message);
    const gvLogin = win.GDNN_AUTH.login(freshMachine, "lethinhigv", "Nhi@2026", true);
    assert.strictEqual(gvLogin.ok, true, "Giáo viên đăng nhập sau nạp mã thất bại!");

    // 6. Cấp & xác thực mã bản quyền Windows .MSI Offline
    const msiKey = win.GDNN_AUTH.generateMsiLicenseKey(stClone, "Lê Thị Nhi", "20281231", "PC02");
    assert(msiKey.startsWith("GDNN-MSI-20281231-PC02-"));
    const vOk = win.GDNN_AUTH.verifyMsiLicenseKey(stClone, msiKey);
    assert.strictEqual(vOk.ok, true, "Xác thực mã .MSI hợp lệ thất bại!");
    const vBad = win.GDNN_AUTH.verifyMsiLicenseKey(stClone, msiKey.slice(0, -1) + (msiKey.endsWith("A") ? "B" : "A"));
    assert.strictEqual(vBad.ok, false, "Mã .MSI bị sửa phải bị từ chối!");

    return `SHA-256 RFC OK, RBAC lọc lớp OK, Invite Token OK, Key .MSI hợp lệ/giả mạo OK`;
  });


  // =========================================================================
  // SUITE 12: KIỂM ĐỊNH v3.6.0 (TOTP RFC 6238, MÃ QR OFFLINE, PHÂN QUYỀN CHI TIẾT & QUÊN MK ADMIN)
  // =========================================================================
  await runCheck("12. Phân quyền & 2FA v3.1", "TOTP RFC 6238 khớp chuẩn Google Authenticator, QR SVG Offline, Phân quyền chi tiết & Khôi phục Admin", () => {
    // 1. TOTP RFC 6238 chuẩn đối chiếu test vector JBSWY3DPEHPK3PXP tại t=59 => 996554
    assert.strictEqual(win.GDNN_AUTH.computeTotp("JBSWY3DPEHPK3PXP", 59), "996554", "TOTP RFC 6238 sai test vector chuẩn!");

    // 2. Tạo mã QR SVG Offline cho otpauth URI & Recovery token
    const svg = win.GDNN_QR.toSvg("otpauth://totp/QL-GDNN-HoaiAn:admin?secret=JBSWY3DPEHPK3PXP&issuer=QL-GDNN-HoaiAn", 160);
    assert(svg.startsWith("<svg") && svg.includes("<rect"), "GDNN_QR.toSvg phải tạo SVG hợp lệ!");

    // 3. Phân quyền chi tiết (Chỉ xem vs Chỉ Ký số) + truyền qua Invite Token
    const st31 = JSON.parse(JSON.stringify(state));
    win.GDNN_AUTH.ensureAuthState(st31);
    const gv = win.GDNN_AUTH.createSubAccount(st31, {
      username: "gv_signonly", fullName: "GV Ký Số", password: "Sign@2026",
      role: "teacher", assignedClasses: [lopTIAL.id],
      permissions: win.GDNN_AUTH.PERMISSION_PRESETS.sign_only
    });
    assert.strictEqual(gv.ok, true);
    assert.strictEqual(win.GDNN_AUTH.hasPerm(gv.user, "canSign"), true);
    assert.strictEqual(win.GDNN_AUTH.hasPerm(gv.user, "canDownload"), false);
    assert.strictEqual(win.GDNN_AUTH.hasPerm(gv.user, "canEdit"), false);
    assert.strictEqual(win.GDNN_AUTH.canAccessModule(gv.user, "hoso"), true);
    assert.strictEqual(win.GDNN_AUTH.canAccessModule(gv.user, "chiphi"), false);

    // 4. Đăng ký 2FA & Khôi phục mật khẩu Admin bằng cả 3 phương thức (TOTP 6 số, QR Token, Backup Code)
    const draft = win.GDNN_AUTH.initAdmin2FADraft(st31, "0987654321");
    const live6 = win.GDNN_AUTH.computeTotp(draft.secret);
    const act = win.GDNN_AUTH.activateAdmin2FA(st31, draft, live6, true);
    assert.strictEqual(act.ok, true);

    const rTotp = win.GDNN_AUTH.verifyAdminRecoveryAndReset(st31, "totp", win.GDNN_AUTH.computeTotp(draft.secret), "AdminNew@2026");
    assert.strictEqual(rTotp.ok, true, "Khôi phục Admin bằng TOTP thất bại");
    const rQr = win.GDNN_AUTH.verifyAdminRecoveryAndReset(st31, "qr_token", draft.recToken, "AdminQR@2026");
    assert.strictEqual(rQr.ok, true, "Khôi phục Admin bằng Mã QR thất bại");
    const rBak = win.GDNN_AUTH.verifyAdminRecoveryAndReset(st31, "backup_code", draft.backupPlain[0], "AdminBak@2026");
    assert.strictEqual(rBak.ok, true, "Khôi phục Admin bằng Mã dự phòng thất bại");
    const rBakReuse = win.GDNN_AUTH.verifyAdminRecoveryAndReset(st31, "backup_code", draft.backupPlain[0], "AdminBak2@2026");
    assert.strictEqual(rBakReuse.ok, false, "Mã dự phòng đã dùng phải bị từ chối khi dùng lại!");

    return "TOTP 996554 OK, QR SVG OK, Phân quyền 5 thao tác + 7 mục OK, Khôi phục Admin 3 cách OK";
  });


  // =========================================================================
  // SUITE 13: KIỂM ĐỊNH v3.6.0 (THƯ VIỆN TRỐNG MẶC ĐỊNH, KHÓA TUẦN TỰ VNEDU GĐ CHỜ TỔ TRƯỞNG, SẮP XẾP TIAL.01->TNAL.02 & QUYỀN XEM NHẬT KÝ)
  // =========================================================================
  await runCheck("13. Thư viện vnEdu v3.3", "Thư viện trống ban đầu, Khóa tuần tự GĐ chờ Tổ CM duyệt, Sắp xếp mã lớp tăng dần & Quyền canViewAudit", () => {
    const st33 = JSON.parse(JSON.stringify(state));
    win.GDNN_AUTH.ensureAuthState(st33);
    win.GDNN_LIBRARY.ensureLibraryState(st33);
    // 1. Thư viện phải TRỐNG hoàn toàn khi chưa có GV gửi nộp!
    assert.strictEqual(st33.bookLibrary.length, 0, "Thư viện ban đầu phải trống (0 hồ sơ) khi GV chưa gửi!");

    // 2. Tạo Tổ trưởng (không có quyền xem Nhật ký) & Giám đốc (được Admin cấp canViewAudit)
    const tt = win.GDNN_AUTH.createSubAccount(st33, {
      username: "totruong.cm", fullName: "Nguyễn Diệp An", password: "Tt@2026",
      role: "to_truong", assignedClasses: ["ALL"], permissions: win.GDNN_AUTH.PERMISSION_PRESETS.leader_full
    });
    const gdPerms = Object.assign({}, win.GDNN_AUTH.PERMISSION_PRESETS.leader_full, { canViewAudit: true });
    const gd = win.GDNN_AUTH.createSubAccount(st33, {
      username: "giamdoc.tt", fullName: "Nguyễn Thanh Trực", password: "Gd@2026",
      role: "giam_doc", assignedClasses: ["ALL"], permissions: gdPerms
    });
    assert.strictEqual(tt.ok && gd.ok, true);
    assert.strictEqual(win.GDNN_AUTH.hasPerm(tt.user, "canViewAudit"), false, "Tổ trưởng mặc định không được xem Nhật ký khi Admin chưa tích");
    assert.strictEqual(win.GDNN_AUTH.hasPerm(gd.user, "canViewAudit"), true, "Giám đốc được Admin tích canViewAudit thì được xem Nhật ký");

    // 3. GV gửi nộp tới Tổ trưởng -> Giám đốc CHỈ ĐƯỢC XEM, KHÔNG ĐƯỢC Ký số hay Duyệt!
    const d1 = win.GDNN_LIBRARY.submitDocument(st33, { title: "GA 01", maLop: "TNAL.02", ngheVN: "Kỹ năng sử dụng CNTT cơ bản", senderName: "Lê Thị Nhi", targetRole: "to_truong" });
    const d2 = win.GDNN_LIBRARY.submitDocument(st33, { title: "GA 02", maLop: "TIAL.01", ngheVN: "Kỹ năng sử dụng CNTT cơ bản", senderName: "Huỳnh Khánh Nhi", targetRole: "to_truong" });
    const gdGateBefore = win.GDNN_LIBRARY.getActorDocGate(d1, gd.user);
    assert.strictEqual(gdGateBefore.canView, true, "Giám đốc phải được quyền Xem");
    assert.strictEqual(gdGateBefore.canSign, false, "Giám đốc KHÔNG được Ký số khi Tổ trưởng chưa duyệt!");
    assert.strictEqual(gdGateBefore.canApprove, false, "Giám đốc KHÔNG được Duyệt khi Tổ trưởng chưa duyệt!");
    const gdEarlyAttempt = win.GDNN_LIBRARY.signDocumentByRole(st33, d1.id, gd.user);
    assert.strictEqual(gdEarlyAttempt.ok, false, "Cố ký vượt cấp phải bị chặn!");

    // 4. Tổ trưởng ký số riêng -> Duyệt chuyển Giám đốc -> Lúc này Giám đốc MỚI mở khóa Ký số & Duyệt!
    const ttSign = win.GDNN_LIBRARY.signDocumentByRole(st33, d1.id, tt.user);
    assert.strictEqual(ttSign.ok, true);
    const ttApp = win.GDNN_LIBRARY.approveAndSignDocument(st33, d1.id, tt.user, { finalize: false, nextRole: "giam_doc" });
    assert.strictEqual(ttApp.ok && ttApp.doc.status === "da_duyet_to", true);
    const gdGateAfter = win.GDNN_LIBRARY.getActorDocGate(d1, gd.user);
    assert.strictEqual(gdGateAfter.canSign && gdGateAfter.canApprove, true, "Sau khi Tổ trưởng duyệt, Giám đốc phải được mở khóa Ký số & Duyệt!");
    const gdApp = win.GDNN_LIBRARY.approveAndSignDocument(st33, d1.id, gd.user, { finalize: true });
    assert.strictEqual(gdApp.ok && gdApp.doc.status === "da_duyet_hoan_tat", true);

    // 5. Sắp xếp mã lớp tăng dần tự nhiên: TIAL.01 đứng trước TNAL.02
    const sorted = win.GDNN_LIBRARY.sortLibraryItems([d1, d2], "class_asc", gd.user);
    assert.strictEqual(sorted[0].maLop, "TIAL.01");
    assert.strictEqual(sorted[1].maLop, "TNAL.02");

    return "Thư viện trống OK, Khóa tuần tự GĐ chờ Tổ CM OK, Sắp xếp TIAL.01→TNAL.02 OK, canViewAudit OK";
  });


  // =========================================================================
  // SUITE 14: KIỂM ĐỊNH v3.6.0 (HỒ SƠ VIÊN CHỨC, EXCEL MẪU & IMPORT, CHỮ KÝ CÁ NHÂN & ĐA CHỨC VỤ ĐƠN VỊ)
  // =========================================================================
  await runCheck("14. Hồ sơ Viên chức v3.4", "Đa chức vụ đơn vị (2 Phó GĐ, 2 Kế toán), Hồ sơ viên chức 6 thẻ, Tải mẫu & Import Excel & Chữ ký cá nhân", () => {
    const st34 = JSON.parse(JSON.stringify(state));
    win.GDNN_AUTH.ensureAuthState(st34);
    const list = win.GDNN_STAFF.ensureStaffState(st34);
    assert(list.length >= 6, "Phải có sẵn danh sách nhân sự TT GDNN-GDTX Hoài Ân");

    // 1. Hỗ trợ thêm nhiều Phó Giám đốc, Kế toán, Giáo vụ, Văn phòng
    const positions = win.GDNN_STAFF.ensureUnitPositions(st34.settings);
    positions.push({ id: "POS-PGD2", group: "ban_giam_doc", chucVu: "Phó Giám đốc 2", hoTen: "Trần Văn C", ghiChu: "Cơ sở 2" });
    positions.push({ id: "POS-KT2", group: "hanh_chinh", chucVu: "Kế toán 2", hoTen: "Nguyễn Thị D", ghiChu: "Cơ sở 1" });
    assert(positions.filter(p => p.chucVu.includes("Phó Giám đốc")).length >= 2);
    assert(positions.filter(p => p.chucVu.includes("Kế toán")).length >= 2);

    // 2. Import ngược từ ma trận Excel (tự nhận diện cột + không làm mất chữ ký cũ)
    const testPng = "data:image/png;base64,iVBORw0KGgo=";
    const nhi = list.find(x => x.username === "admin");
    nhi.signatureData = testPng;
    const imp = win.GDNN_STAFF.importStaffFromMatrix(st34, [
      ["STT", "Tài khoản", "Họ và tên", "Giới tính", "Ngày sinh", "Bộ phận", "Chức vụ", "Hệ số lương", "Xếp loại"],
      [1, "admin", "Huỳnh Khánh Nhi", "Nam", "18/10/1990", "giao_vien", "Giáo viên giảng dạy", "3.00", "Hoàn thành xuất sắc nhiệm vụ"],
      [2, "phogiamdoc2", "Trần Văn Minh", "Nam", "05/04/1982", "Ban Giám đốc", "Phó Giám đốc", "4.40", "Hoàn thành tốt nhiệm vụ"]
    ]);
    assert.strictEqual(imp.ok && imp.added === 1 && imp.updated === 1, true, "Import Excel nhân sự phải thêm 1 và cập nhật 1");
    assert.strictEqual(nhi.signatureData, testPng, "Import cập nhật tuyệt đối không được làm mất chữ ký cá nhân đã có!");
    assert.strictEqual(win.GDNN_STAFF.getStaffSignatureForUser(st34, { username: "admin", fullName: "Huỳnh Khánh Nhi", role: "admin" }), testPng);

    // 3. Tải mẫu Excel & In phiếu A4
    if (XLSX) {
      const tplWb = XLSX.read(win.GDNN_STAFF.buildStaffTemplateXlsx(), { type: "array" });
      assert(tplWb.SheetNames.includes("HoSo_VienChuc") && tplWb.SheetNames.includes("Huong_Dan"));
      const expWb = XLSX.read(win.GDNN_STAFF.exportStaffDirectoryXlsx(st34.staffList), { type: "array" });
      assert(expWb.SheetNames.includes("DS_HoSo_VienChuc"));
    }
    const a4 = win.GDNN_STAFF.renderStaffProfileA4Html(st34.settings, nhi);
    assert(a4.includes("PHIẾU HỒ SƠ VIÊN CHỨC") && a4.includes("HUỲNH KHÁNH NHI"));
    return "Đa chức vụ (2 PGĐ/2 KT) OK, Import Excel giữ chữ ký OK, Mẫu Excel & Phiếu A4 OK";
  });


  // =========================================================================
  // SUITE 15: KIỂM ĐỊNH v3.6.0 (7 FILE HỒ SƠ MỞ LỚP, EXCEL DANH SÁCH TRÚNG TUYỂN 2 SHEET & ĐỒNG BỘ BAN GĐ)
  // =========================================================================
  await runCheck("15. Hồ sơ Mở lớp v3.5", "Đủ 7 biểu mẫu Mở lớp (PL17, QĐ HĐTS, BB XT, QĐ Mở lớp, KHĐT, TKB, DS Trúng tuyển) & Excel DS Trúng tuyển 2 sheet", async () => {
    const pl17 = win.GDNN_DOCS.renderChuongTrinhNghePL17(settings, lopTIAL);
    const hdts = win.GDNN_DOCS.renderQDHoiDongTuyenSinh(settings, lopTIAL);
    const dstt = win.GDNN_DOCS.renderDanhSachTrungTuyenHtml(settings, lopTIAL, stTIAL);
    assert(pl17.includes("Phụ lục 17") && pl17.includes("CHƯƠNG TRÌNH ĐÀO TẠO TRÌNH ĐỘ SƠ CẤP") && pl17.includes("MĐ 05"));
    assert(hdts.includes("Hội đồng tuyển sinh") && hdts.includes(lopTIAL.maLop));
    assert(dstt.includes("DANH SÁCH HỌC VIÊN TRÚNG TUYỂN") && dstt.includes("32 học viên"));

    if (RawJSZip && XLSX) {
      const bTT = await win.GDNN_OOXML.buildStyledAdmittedListXlsx(settings, lopTIAL, stTIAL);
      const bufTT = await blobToBuffer(bTT);
      const wbTT = XLSX.read(bufTT, { type: "buffer" });
      assert.deepStrictEqual(wbTT.SheetNames, ["Tin", "DS_DuTuyen"], "Excel DS trúng tuyển phải có đủ 2 sheet Tin & DS_DuTuyen!");
      const zTT = await RawJSZip.loadAsync(bufTT);
      const sh1Xml = await zTT.file("xl/worksheets/sheet1.xml").async("string");
      assert(sh1Xml.includes("DANH SÁCH HỌC VIÊN TRÚNG TUYỂN") && sh1Xml.includes("TIAL.12.26") && sh1Xml.includes("Nguyễn Thanh Trực"));
      return `PL17 + QĐ HĐTS + DS Trúng tuyển 2-sheet .xlsx (${bufTT.length.toLocaleString()}B) OK`;
    }
    return "PL17 + QĐ HĐTS + DS Trúng tuyển A4 OK";
  });


  // =========================================================================
  // SUITE 16: KIỂM ĐỊNH v3.6.0 (TRA CỨU TOÀN HỆ THỐNG, HỖ TRỢ ZALO 0567477477 & 6 PDF GIÁO TRÌNH GỐC 187 TRANG)
  // =========================================================================
  await runCheck("16. Tra cứu & GT gốc v3.6", "Tra cứu không dấu HV (Tên/CCCD), GV/NV, Văn bản/Số QĐ, Giáo án, Tất cả File & 6 PDF Giáo trình gốc", () => {
    assert.strictEqual(settings.supportPhone, "0567477477", "Số ĐT/Zalo hỗ trợ phải là 0567477477");
    const st36 = JSON.parse(JSON.stringify(state));
    win.GDNN_STAFF.ensureStaffState(st36);
    win.GDNN_LIBRARY.ensureLibraryState(st36);

    // 1. Tra cứu Học viên theo tên không dấu & theo CCCD -> trả đủ lớp, nghề, địa chỉ, năm học
    const rHvName = win.GDNN_SEARCH.searchStudents(st36, "nguyen thi dieu");
    assert(rHvName.length >= 1 && rHvName[0].maLop === "TIAL.12.26" && rHvName[0].yearLabel.includes("2026"));
    const rHvCccd = win.GDNN_SEARCH.searchStudents(st36, stTIAL[0].cccd.slice(0, 8));
    assert(rHvCccd.length >= 1 && rHvCccd[0].hoTen === stTIAL[0].hoTen);

    // 2. Tra cứu Giáo viên / Nhân sự theo tên
    const rStaff = win.GDNN_SEARCH.searchStaff(st36, "khanh nhi");
    assert(rStaff.length >= 1 && rStaff[0].taughtClasses.length >= 1 && rStaff[0].ratings.length >= 1);

    // 3. Tra cứu Văn bản theo Số QĐ ("172") và Giáo án theo tên ("an toan")
    const rDocs = win.GDNN_SEARCH.searchDocuments(st36, "172");
    assert(rDocs.length >= 1 && rDocs.some(d => d.soVanBan.includes("172")));
    const rGa = win.GDNN_SEARCH.searchLessonPlans(st36, "an toan");
    assert(rGa.length >= 1);

    // 4. Tra cứu tất cả File bằng từ khóa ngắn ("MD03", "PL06", "VPP")
    assert(win.GDNN_SEARCH.searchAllFiles(st36, "MD03").length >= 1, "Phải tìm thấy file giáo trình MD03");
    assert(win.GDNN_SEARCH.searchAllFiles(st36, "PL06").length >= 1, "Phải tìm thấy PDF Định mức PL06");
    assert(win.GDNN_SEARCH.searchAllFiles(st36, "VPP").length >= 1, "Phải tìm thấy file VPP");

    // 5. Đủ 6 Giáo trình gốc nguyên bản (MĐ 01..05 + Toàn khóa 187 trang)
    const gtList = y26.giaoTrinhKho || [];
    assert.strictEqual(gtList.length, 6, "Kho Giáo trình phải có đủ 6 tệp PDF nguyên bản (MĐ 01..05 + Toàn khóa)");
    assert(gtList.every(g => g.isFullOriginal === true && g.pdfPath && g.pages > 0));
    return "Tra cứu 5 đối tượng (không dấu/CCCD/QĐ/File) OK, Zalo 0567477477 OK, 6 PDF Giáo trình gốc (187tr) OK";
  });

  // Ghi bảng tổng hợp đẹp vào GitHub Actions Job Summary ($GITHUB_STEP_SUMMARY)
  const summaryLines = [
    "## ✅ Báo cáo Kiểm thử Tự động Biểu mẫu Word, Excel & Chứng chỉ (QL-GDNN Hoài Ân v3.6.0)",
    "",
    "| Phân hệ kiểm thử | Nội dung kiểm định | Kết quả | Chi tiết |",
    "| :--- | :--- | :---: | :--- |",
    ...results.map(r => `| ${r.suite} | ${r.name} | ${r.ok ? "✅ PASS" : "❌ FAIL"} | ${r.detail} |`),
    "",
    `**Tổng kết:** ${results.filter(r => r.ok).length}/${results.length} hạng mục đạt chuẩn (${failed} lỗi).`
  ];
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summaryLines.join("\n") + "\n", "utf8");
  }

  // [16] Kiểm thử v3.6.1 & v3.6.2: Xuất Chứng chỉ Word gốc (.docx OOXML) & Hồ sơ máy in EPSON L310 Series
  console.log("\n=== [16] Kiểm thử Word Chứng chỉ (.docx OOXML) & Máy in EPSON L310 (v3.6.2) ===");
  {
    const samplePrinters = (win.GDNN_SAMPLE.settings && win.GDNN_SAMPLE.settings.printers) || [];
    assert(samplePrinters.some(p => p.id === "epson_l310" && p.name.includes("EPSON L310")), "Thiếu hồ sơ máy in EPSON L310 Series!");
    const certList2 = win.GDNN_CERT.convertClassToCertList(y26, lopTIAL.id, true).slice(0, 2);
    const docxBlob = await win.GDNN_OOXML.buildNativeCertsDocx(certList2, {
      vocVN: "Nuôi lợn rừng, lợn nuôi thả",
      vocEN: "Wild pigs, free pigs",
      issuePlace: "Gia Lai",
      issueDate: "2026-12-26",
      signerRole: "GIÁM ĐỐC",
      signerName: "Nguyễn Thanh Trực",
      topStart: 86, marginLeft: 13, marginRight: 12, marginBottom: 10, fontSize: 14
    });
    const zc = await JSZip.loadAsync(await docxBlob.arrayBuffer());
    assert(zc.file("[Content_Types].xml") && zc.file("word/document.xml") && zc.file("word/settings.xml"), "DOCX Chứng chỉ thiếu tệp OOXML bắt buộc!");
    const certDocXml = await zc.file("word/document.xml").async("string");
    assert(certDocXml.includes('w:orient="landscape"') && certDocXml.includes('w:w="16838"'), "DOCX Chứng chỉ phải là khổ A4 ngang!");
    assert(certDocXml.includes("Times New Roman") && certDocXml.includes("Nguyễn Thanh Trực") && certDocXml.includes("Ảnh 3x4"), "DOCX Chứng chỉ thiếu nội dung chuẩn mẫu!");
    assert(certDocXml.includes('<w:br w:type="page"/>'), "DOCX Chứng chỉ nhiều học viên thiếu ngắt trang!");
    assert(!certDocXml.includes("undefined"), "DOCX Chứng chỉ chứa chuỗi undefined!");
    const htmlCheck = win.GDNN_CERT.buildCertificateHTML(certList2[0], { isPreview: true, signGap: 84, wordSignGap: 52 });
    assert(htmlCheck.includes("--sign-gap:84mm"), "Phôi HTML phải giữ khoảng ký --sign-gap:84mm để GIÁM ĐỐC không đè lên Nguyễn Thanh Trực!");
    const htmlGuard = win.GDNN_CERT.buildCertificateHTML(certList2[0], { isPreview: true, signGap: 52 });
    assert(!htmlGuard.includes("--sign-gap:52mm"), "buildCertificateHTML phải chặn signGap < 64mm để chống chồng chữ!");
    console.log("  [OK] DOCX Chứng chỉ A4 ngang (.docx OOXML), chống chồng chữ ký & Hồ sơ EPSON L310 Series đạt chuẩn 100%!");
    const coloredHtml = win.GDNN_CERT.buildCertificateHTML(certList2[0], { isPreview: true, colorVoc: "#0b3b75", colorData: "#0f172a", colorLabel: "#1e3a8a", colorBorder: "#1e3a8a" });
    assert(coloredHtml.includes("--cert-color-voc:#0b3b75") && coloredHtml.includes("--cert-color-border:#1e3a8a"), "Thiếu hỗ trợ màu sắc tùy chỉnh trên form chứng chỉ!");
    const customHtmlOut = win.GDNN_CERT.buildCertificateHTML(certList2[0], { isPreview: true, customFormHtml: "<div class='my-form'>{{FULL_VN}} - {{SERIAL_NO}}</div>" });
    assert(customHtmlOut.includes("my-form") && customHtmlOut.includes(win.GDNN_CERT.getFullVN(certList2[0])), "Form HTML tùy chỉnh chưa trộn đúng dữ liệu học viên!");
    const coloredDocx = await win.GDNN_OOXML.buildNativeCertsDocx(certList2.slice(0, 1), { vocVN: "CNTT", vocEN: "IT", colorVoc: "#991b1b", colorBorder: "#991b1b" });
    const zCol = await JSZip.loadAsync(await coloredDocx.arrayBuffer());
    const colXml = await zCol.file("word/document.xml").async("string");
    assert(colXml.includes('w:val="991B1B"'), "DOCX Chứng chỉ chưa áp dụng màu sắc tùy chỉnh!");
    console.log("  [OK] Form chứng chỉ tùy chỉnh (Màu sắc + HTML form + DOCX màu) đạt chuẩn 100%!");
  }

  // [17] Kiểm thử v3.6.5: Bộ đọc, mã hóa & đối chiếu 1:1 File thô (Word/PDF/Excel) sang File chuẩn 13 cột
  console.log("\n=== [17] Kiểm thử Mã hóa File thô & Đối chiếu 2 file 1:1 (v3.6.5) ===");
  {
    const mockRawMatrix = [
      ["DANH SÁCH HỌC VIÊN TRÚNG TUYỂN NGHỀ KỸ NĂNG SỬ DỤNG CNTT CƠ BẢN"],
      ["MÃ LỚP: TIAT.26.26, TẠI XÃ AN TOÀN, TỈNH GIA LAI"],
      ["TT", "Họ và Tên", "", "Ngày tháng năm sinh", "", "Trình độ văn hóa", "Số CMND", "Hộ khẩu thường trú", "", "Đối tượng theo QĐ số 46/2015/QĐ-TTg", "Ghi chú"],
      ["", "", "", "Nam", "Nữ", "", "", "Thôn, xã", "Tỉnh", "", ""],
      [1, "Đinh Thị ", "Cắp", "", "01/01/1982", "6/12", "52182002009", "Thôn Hòn Chiêng, An Toàn", "Gia Lai", "DTTS, thu nhập thấp", ""],
      [2, "Đinh Văn", "Cường", "01/01/1988", "", "6/12", "052088002126", "Thôn Hòn Chiêng, An Toàn", "Gia Lai", "DTTS, thu nhập thấp", ""],
      ["", "- Danh sách gồm có: 02 học viên (Nữ: 01).", "", "", "", "", "", "", "", "", ""]
    ];
    const parsed = win.GDNN_RAW_CONVERTER.extractRowsFromMatrix(mockRawMatrix, { defaultAddr: "An Toàn" });
    assert.strictEqual(parsed.records.length, 2, "Phải trích đúng 2 học viên (chặn dòng tổng kết cuối)!");
    assert.strictEqual(parsed.meta.maLop, "TIAT.26.26", "Phải tự phát hiện Mã lớp TIAT.26.26!");
    assert.strictEqual(parsed.records[0].cccd, "052182002009", "Phải tự khôi phục số 0 đầu cho CCCD 11 số!");
    assert.strictEqual(parsed.records[0].gioiTinh, "Nữ");
    assert.strictEqual(parsed.records[1].gioiTinh, "Nam");
    assert.strictEqual(parsed.records[0].diaChi, "Thôn Hòn Chiêng, An Toàn, Gia Lai", "Phải gộp chuẩn cột Thôn, xã + Tỉnh!");
    assert.strictEqual(parsed.records[0].danToc, "DTTS");
    const audit = win.GDNN_RAW_CONVERTER.crossCheckRawVsStandard(parsed.records);
    assert.strictEqual(audit.pass100, true, "Đối chiếu 2 file chuẩn phải đạt pass100 = true!");
    const stdBuf = win.GDNN_RAW_CONVERTER.buildStandardClassExcelBuffer(parsed.records, { maLop: "TIAT.26.26", tenNgheVN: "CNTT cơ bản" });
    const wbStd = XLSX.read(stdBuf, { type: "array" });
    assert(wbStd.SheetNames.includes("Danh sách lớp"), "Excel chuẩn phải có sheet 'Danh sách lớp'!");
    const appSt = win.GDNN_RAW_CONVERTER.convertRecordsToAppStudents(parsed.records, lopTIAL, 1);
    assert.strictEqual(appSt.length, 2);
    assert.strictEqual(appSt[0].hoTen, "Đinh Thị Cắp");
    console.log("  [OK] Bộ mã hóa File thô + Đối chiếu 2 file 1:1 + Xuất Excel chuẩn 13 cột đạt 100%!");
    // Kiểm thử v3.6.6: Giải mã số sê-ri ngày sinh Excel (cả số & chuỗi "32920"), hàn gắn dấu PDF & không báo nhầm chữ hoa Đ
    assert.strictEqual(win.GDNN_RAW_CONVERTER.fmtDateVN(32920), "16/02/1990", "Số Excel 32920 phải giải mã thành 16/02/1990!");
    assert.strictEqual(win.GDNN_RAW_CONVERTER.fmtDateVN("32049"), "29/09/1987", "Chuỗi số Excel '32049' phải giải mã thành 29/09/1987!");
    assert.strictEqual(win.GDNN_RAW_CONVERTER.fmtDateVN("26665"), "01/01/1973");
    assert.strictEqual(win.GDNN_RAW_CONVERTER.fmtDateVN("36180"), "20/01/1999");
    assert.strictEqual(win.GDNN_RAW_CONVERTER.healBrokenVietnameseSpacing("Nguy ễ n Th ị Bình"), "Nguyễn Thị Bình", "Phải hàn gắn chuẩn tên vỡ dấu PDF!");
    assert.strictEqual(win.GDNN_RAW_CONVERTER.healBrokenVietnameseSpacing("Liên H ộ i - Ân Tư ờ ng"), "Liên Hội - Ân Tường", "Phải hàn gắn chuẩn địa chỉ vỡ dấu PDF!");
    assert.strictEqual(win.GDNN_RAW_CONVERTER.hasUncapitalizedWord("Đinh Thị Chăn"), false, "Không được báo nhầm chữ hoa 'Đ' là chưa viết hoa!");
    assert.strictEqual(win.GDNN_RAW_CONVERTER.hasUncapitalizedWord("Huỳnh Thị kim Tuyến"), true, "Phải bắt đúng từ 'kim' viết thường!");
    const metaPdf = win.GDNN_RAW_CONVERTER.detectMetaFromText("Trung tâm Giáo dục nghề nghiệp - Giáo dục thường xuyên Hoài Ân. Nghề May công nghiệp, mã lớp MAAT.08.26");
    assert(!metaPdf.tenNghe.toLowerCase().includes("nghiệp") || metaPdf.tenNghe.toLowerCase().includes("may công nghiệp"), "Không được bắt nhầm chữ 'nghiệp' làm tên nghề!");
    console.log("  [OK] v3.6.6: Excel Serial Date + Hàn dấu PDF + Chữ hoa Đ + Auto-Heal đạt chuẩn 100%!");
    // Kiểm thử v3.6.7: Form 30 cột TNR 12pt + Không tự bịa + Đồng bộ ĐK/SYLL + Ban Tuyển sinh 4 Xã (NN/Phi NN)
    const masterBlob = await win.GDNN_OOXML.buildStyledMasterClassFormXlsx(settings, lopTIAL, []);
    const zm = await JSZip.loadAsync(await masterBlob.arrayBuffer());
    const zmStyles = await zm.file("xl/styles.xml").async("string");
    assert(zmStyles.includes("Times New Roman") && zmStyles.includes("FFD9E8FB") && zmStyles.includes("FFFEF0D5"), "Form 30 cột thiếu font TNR 12pt hoặc màu phân nhóm!");
    const wbMaster = XLSX.read(await masterBlob.arrayBuffer(), { type: "array" });
    assert.deepStrictEqual(wbMaster.SheetNames, ["Danh sách lớp", "Huong_Dan_Nhap"]);
    const sparseParsed = win.GDNN_RAW_CONVERTER.extractRowsFromMatrix([["STT", "Họ và tên", "Nam", "Nữ", "Số CCCD"], [1, "Đinh Thị Chăn", "", "03/07/1999", "052199001655"]]);
    assert.strictEqual(sparseParsed.records[0].danToc, "");
    assert.strictEqual(sparseParsed.records[0].hocVan, "");
    assert.strictEqual(sparseParsed.records[0].diaChi, "");
    assert.strictEqual(sparseParsed.records[0].doiTuong, "");
    const fullHv = Object.assign({}, stTIAL[0], { ngayCapCCCD: "15/08/2021", noiCapCCCD: "Cục CS QLHC", namSinhBo: "1964", hoTenVoChong: "Trần Văn Bình" });
    const fullPack = win.GDNN_DOCS.renderRegistrationPack(settings, lopTIAL, fullHv, { includeCover: false });
    assert(fullPack.includes("15/08/2021") && fullPack.includes("Cục CS QLHC") && fullPack.includes("Trần Văn Bình"));
    // Kiểm thử Ban Tuyển sinh & Chỉ tiêu 4 Xã
    const admSt = win.GDNN_ADMISSION.ensureAdmissionState(st, y26);
    assert.strictEqual(admSt.quotas.byCommune.length, 9, "Phải đủ 9 xã (5 xã Hoài Ân cũ + 4 xã An Lão cũ)!");
    const intakeRec = win.GDNN_ADMISSION.createOrUpdateTeacherIntake(y26, { maLop: "TIAT.26.26", tenNgheVN: "Kỹ năng sử dụng CNTT cơ bản", commune: "Xã An Toàn", nguoiTuyenSinh: "Huỳnh Khánh Nhi", students: sparseParsed.records });
    assert.strictEqual(intakeRec.sector, "phi_nong_nghiep");
    assert.strictEqual(win.GDNN_ADMISSION.teacherConfirmIntake(y26, intakeRec.id, "Huỳnh Khánh Nhi").ok, true);
    assert.strictEqual(win.GDNN_ADMISSION.teacherSubmitToBoard(y26, intakeRec.id, "Huỳnh Khánh Nhi").ok, true);
    assert.strictEqual(win.GDNN_ADMISSION.teacherRecallFromBoard(y26, intakeRec.id, "Huỳnh Khánh Nhi").ok, true);
    assert.strictEqual(win.GDNN_ADMISSION.teacherSubmitToBoard(y26, intakeRec.id, "Huỳnh Khánh Nhi").ok, true);
    assert.strictEqual(win.GDNN_ADMISSION.boardApproveAndSign(y26, intakeRec.id, { fullName: "Nguyễn Thanh Trực" }).ok, true);
    const repBuf = win.GDNN_ADMISSION.buildAdmissionReportExcelBuffer(y26, settings);
    const wbRep = XLSX.read(repBuf, { type: "array" });
    assert.deepStrictEqual(wbRep.SheetNames, ["TheoDoi_TuyenSinh", "ChiTieu_9Xa"]);
    console.log("  [OK] v3.6.7: Form 30 cột + Không bịa dữ liệu + Dữ liệu Đầu vào GV + Ban Tuyển sinh 4 Xã đạt chuẩn 100%!");
    // Kiểm thử v3.6.8: File Mẫu Chỉ tiêu 4 Xã (.xlsx 3 sheet + SUM cached), Đọc file chỉ tiêu tải lên & Cộng dồn Chi tiết Nghề
    const qTplBlob = await win.GDNN_OOXML.buildStyledQuotaTemplateXlsx(settings, y26);
    const zq = await JSZip.loadAsync(await qTplBlob.arrayBuffer());
    const qSh1Xml = await zq.file("xl/worksheets/sheet1.xml").async("string");
    assert(qSh1Xml.includes("SUM(D7:D15)") && qSh1Xml.includes("Xã An Toàn") && qSh1Xml.includes("Xã An Vinh"), "File mẫu Chỉ tiêu 4 Xã thiếu công thức SUM hoặc thiếu 4 xã!");
    const wbQ = XLSX.read(await qTplBlob.arrayBuffer(), { type: "array" });
    assert.deepStrictEqual(wbQ.SheetNames, ["ChiTieu_9Xa", "KeHoach_ChiTiet_Nghe", "Huong_Dan_Nap"], "File mẫu Chỉ tiêu phải đủ 3 sheet!");
    const parsedQ = win.GDNN_ADMISSION.parseQuotaMatrix(XLSX.utils.sheet_to_json(wbQ.Sheets["ChiTieu_9Xa"], { header: 1, defval: "" }), "ChiTieu_9Xa");
    assert.strictEqual(parsedQ.byCommune.length, 9, "Phải đọc lại đúng 9 xã từ file mẫu Chỉ tiêu!");
    const syncRes = win.GDNN_ADMISSION.syncCommuneTotalsFromVocationPlan(y26);
    assert.strictEqual(syncRes.ok, true, "Cộng dồn chi tiết nghề lên bảng 4 Xã phải thành công!");
    console.log("  [OK] v3.6.8: File Mẫu Chỉ tiêu 4 Xã (.xlsx 3 sheet) + Nạp file Chỉ tiêu + Nhập thủ công đạt chuẩn 100%!");
  }

  // [18] Kiểm thử v3.7.0: Khởi tạo sạch hoàn toàn (0 lớp nháp, 0 HV nháp, 0 GA nháp) + Bảo toàn 100% Form & 6 Giáo trình gốc + Round-trip Form 30 cột
  console.log("\n=== [18] Kiểm thử Khởi tạo sạch v3.7.0 & Round-trip Form 30 cột chuẩn ===");
  {
    const cleanProd = win.SAMPLE_DATA;
    assert(cleanProd && Array.isArray(cleanProd.years) && cleanProd.years.length >= 1, "SAMPLE_DATA thiếu danh sách năm học!");
    const yClean = cleanProd.years[0];
    assert.strictEqual((yClean.lopList || []).length, 0, "Bản chính thức v3.7.0 phải có 0 lớp nháp!");
    assert.strictEqual((yClean.hocVienList || []).length, 0, "Bản chính thức v3.7.0 phải có 0 học viên nháp!");
    assert.strictEqual((yClean.giaoAnList || []).length, 0, "Bản chính thức v3.7.0 phải có 0 giáo án nháp!");
    assert.strictEqual((cleanProd.signingAuditLog || []).length, 0, "Nhật ký ký số nháp phải trống!");
    assert.strictEqual((yClean.giaoTrinhKho || []).length, 6, "Phải giữ nguyên trọn bộ 6 Giáo trình gốc nguyên bản (187 trang)!");
    assert(cleanProd.settings.printers.some(p => p.id === "epson_l310") && cleanProd.settings.printers.some(p => p.id === "canon_2900"), "Phải giữ đủ máy in EPSON L310 & Canon 2900!");

    // Kiểm tra Round-trip Form 30 cột: Xuất Excel 30 cột -> Đọc lại bằng parseRawExcelBuffer -> Bảo toàn 100% 30 trường không mất trường nào!
    const masterBlob30 = await win.GDNN_OOXML.buildStyledMasterClassFormXlsx(cleanProd.settings, { maLop: "TIAL.01.26", tenNgheVN: "Kỹ năng sử dụng CNTT cơ bản" }, []);
    const parsedBack = await win.GDNN_RAW_CONVERTER.parseRawExcelBuffer(await masterBlob30.arrayBuffer(), "Form_30cot.xlsx", "Danh sách lớp");
    assert.strictEqual(parsedBack.records.length, 2, "Form 30 cột phải đọc ngược lại đủ 2 dòng ví dụ!");
    assert.strictEqual(parsedBack.records[0].ngayCapCCCD, "15/08/2021", "Round-trip 30 cột phải giữ nguyên Ngày cấp CCCD!");
    assert.strictEqual(parsedBack.records[0].noiCapCCCD, "Cục Cảnh sát QLHC về TTXH", "Round-trip 30 cột phải giữ nguyên Nơi cấp CCCD!");
    assert.strictEqual(parsedBack.records[0].hoTenBo, "Nguyễn Minh Tâm", "Round-trip 30 cột phải giữ nguyên Họ tên bố!");
    assert.strictEqual(parsedBack.records[0].namSinhBo, "1964", "Round-trip 30 cột phải giữ nguyên Năm sinh bố!");
    assert.strictEqual(parsedBack.records[0].hoTenVoChong, "Trần Văn Bình", "Round-trip 30 cột phải giữ nguyên Họ tên Vợ/Chồng!");
    assert.strictEqual(parsedBack.records[1].hoTenVoChong, "", "Ô trống Vợ/Chồng phải giữ trống tuyệt đối (không tự bịa)!");
    console.log("  [OK] v3.7.0: Khởi tạo sạch (0 nháp) + Bảo toàn 6 Giáo trình gốc + Round-trip Form 30 cột đạt 100%!");
  }

  // [19] Kiểm thử v3.7.1: Đủ 9 Xã (Hoài Ân + An Lão), Chặn khởi tạo lớp ngoài Giáo viên, Chặn lộ nháp chưa gửi & Phân tách liên kết vai trò
  console.log("\n=== [19] Kiểm thử 9 Xã (Hoài Ân & An Lão) & Phân cấp Luồng 1 chiều (v3.7.1) ===");
  {
    const all9 = win.GDNN_ADMISSION.COMMUNES;
    for (const reqC of ["Xã Hoài Ân", "Xã Ân Tường", "Xã Kim Sơn", "Xã Vạn Đức", "Xã Ân Hảo", "Xã An Lão", "Xã An Hòa", "Xã An Vinh", "Xã An Toàn"]) {
      assert(all9.includes(reqC), "Thiếu xã mới bắt buộc: " + reqC);
    }
    assert.strictEqual(win.GDNN_ADMISSION.detectCommuneFromText("Thôn Đak Mang, Ân Tường, Gia Lai"), "Xã Ân Tường");
    assert.strictEqual(win.GDNN_ADMISSION.detectCommuneFromText("Thôn Bok Tới, Kim Sơn"), "Xã Kim Sơn");
    assert.strictEqual(win.GDNN_ADMISSION.detectCommuneFromText("Ân Mỹ, Vạn Đức"), "Xã Vạn Đức");
    assert.strictEqual(win.GDNN_ADMISSION.detectCommuneFromText("Ân Hảo Đông, Gia Lai"), "Xã Ân Hảo");
    assert.strictEqual(win.GDNN_ADMISSION.detectCommuneFromText("TT Tăng Bạt Hổ, Hoài Ân"), "Xã Hoài Ân");

    // Kiểm tra chỉ Giáo viên mới được khởi tạo danh sách lớp đầu vào
    const uTeacher = { role: "teacher", permissions: win.GDNN_AUTH.defaultPermissionsForRole("teacher") };
    const uDirector = { role: "giam_doc", permissions: win.GDNN_AUTH.defaultPermissionsForRole("giam_doc") };
    const uViceDir = { role: "pho_giam_doc", permissions: win.GDNN_AUTH.defaultPermissionsForRole("pho_giam_doc") };
    const uOrgHead = { role: "to_truong", permissions: win.GDNN_AUTH.defaultPermissionsForRole("to_truong") };
    assert.strictEqual(win.GDNN_AUTH.canOriginateClassData(uTeacher), true, "Giáo viên phải được khởi tạo lớp đầu vào!");
    assert.strictEqual(win.GDNN_AUTH.canOriginateClassData(uDirector), false, "Giám đốc KHÔNG được tự khởi tạo danh sách lớp!");
    assert.strictEqual(win.GDNN_AUTH.canOriginateClassData(uViceDir), false, "Phó Giám đốc KHÔNG được tự khởi tạo danh sách lớp!");
    assert.strictEqual(win.GDNN_AUTH.canOriginateClassData(uOrgHead), false, "Tổ trưởng KHÔNG được tự khởi tạo danh sách lớp!");

    // Kiểm tra phân tách liên kết giữa các phân cấp (Giáo viên không liên kết sang quyền Ban Giám đốc & ngược lại)
    assert.strictEqual(win.GDNN_AUTH.canLinkToModule(uTeacher, "bantuyensinh"), false, "Giáo viên mặc định KHÔNG được liên kết sang Ban Tuyển sinh!");
    assert.strictEqual(win.GDNN_AUTH.canLinkToModule(uTeacher, "chiphi"), false, "Giáo viên mặc định KHÔNG được liên kết sang Chi phí & Quyết toán!");
    assert.strictEqual(win.GDNN_AUTH.canLinkToModule(uTeacher, "admin_users"), false, "Giáo viên KHÔNG được vào Quản trị Tài khoản!");
    assert.strictEqual(win.GDNN_AUTH.canLinkToModule(uDirector, "hosotrungtam"), true, "Ban Giám đốc hoạt động cố định tại Hồ sơ Trung tâm!");
    assert.strictEqual(win.GDNN_AUTH.canLinkToModule(uDirector, "chiphi"), false, "Ban Giám đốc KHÔNG được nhảy ngang sang Kế toán!");
    assert.strictEqual(win.GDNN_AUTH.canLinkToModule(uDirector, "tuyensinh"), false, "Ban Giám đốc mặc định KHÔNG liên kết trái cấp sang mục nhập thô Tuyển sinh của GV!");

    // Kiểm tra cổng chặn 1 chiều: Nháp GV chưa bấm Gửi -> Ban Tuyển sinh KHÔNG nhìn thấy!
    const yGate = { id: "gate-test", label: "2026 - 2027", admissionSubmissions: [] };
    win.GDNN_ADMISSION.ensureAdmissionState(null, yGate);
    const draftRec = win.GDNN_ADMISSION.createOrUpdateTeacherIntake(yGate, { maLop: "HA01.01.26", tenNgheVN: "CNTT cơ bản", commune: "Xã Hoài Ân", students: [{ hoTen: "Nguyễn A" }] });
    assert.strictEqual(win.GDNN_ADMISSION.getBoardVisibleSubmissions(yGate).length, 0, "Bản nháp GV chưa gửi KHÔNG được xuất hiện ở Ban Tuyển sinh!");
    win.GDNN_ADMISSION.teacherSubmitToBoard(yGate, draftRec.id, "Huỳnh Khánh Nhi");
    assert.strictEqual(win.GDNN_ADMISSION.getBoardVisibleSubmissions(yGate).length, 1, "Sau khi GV bấm Gửi, Ban Tuyển sinh mới nhận được dữ liệu!");
    console.log("  [OK] v3.7.1: Đủ 9 Xã (Hoài Ân + An Lão) + Khóa khởi tạo GV + Cổng chặn Nhập→Gửi→Xử lý + Phân tách liên kết đạt 100%!");
  }

  // [20] Kiểm thử v3.7.2: Hồ sơ Trung tâm (Mở lớp + Kết thúc), Hồ sơ Kế toán (Giải ngân Xã), Vai trò Kế toán & Fix undefined tháng
  console.log("\n=== [20] Kiểm thử Hồ sơ Trung tâm, Hồ sơ Kế toán & Vai trò Kế toán (v3.7.2) ===");
  {
    const yCtr = JSON.parse(JSON.stringify(y26));
    const lopTest = yCtr.lopList[0];
    const opRec = win.GDNN_CENTER.pushClassDossierToCenter(yCtr, lopTest, "opening", { senderName: "Huỳnh Khánh Nhi" });
    const clRec = win.GDNN_CENTER.pushClassDossierToCenter(yCtr, lopTest, "closing", { senderName: "Huỳnh Khánh Nhi" });
    assert.strictEqual(opRec.docs.length, 7, "Hồ sơ Mở lớp gửi Trung tâm phải đủ 7 biểu mẫu!");
    assert.strictEqual(clRec.docs.length, 5, "Hồ sơ Kết thúc gửi Trung tâm phải đủ 5 biểu mẫu!");
    assert.strictEqual(win.GDNN_CENTER.approveCenterRecord(yCtr, opRec.id, "Nguyễn Thanh Trực").ok, true);
    const groups = win.GDNN_CENTER.buildCenterClassGroups(yCtr.centerRecords);
    assert.strictEqual(groups.length, 1);
    assert(groups[0].openingRec && groups[0].closingRec, "Nhóm theo Mã lớp phải gộp đủ Mở lớp + Kết thúc!");
    const accRec = win.GDNN_CENTER.syncClassToAccounting(yCtr, lopTest, { stage: "closing", senderName: "Huỳnh Khánh Nhi" });
    assert(accRec && accRec.tongQuyetToanBC > 0, "Hồ sơ Kế toán phải tự đồng bộ đúng kinh phí quyết toán!");
    assert.strictEqual(win.GDNN_CENTER.updateAccountingStatus(yCtr, accRec.id, "da_gui_giai_ngan", "Lê Thị Phước").ok, true);
    const accBuf = win.GDNN_CENTER.buildAccountingSummaryExcelBuffer(yCtr, settings);
    const wbAcc = XLSX.read(accBuf, { type: "array" });
    assert(wbAcc.SheetNames.includes("HoSo_KeToan_GiaiNgan"), "Excel Kế toán thiếu sheet HoSo_KeToan_GiaiNgan!");
    // Kiểm tra vai trò Kế toán Trung tâm (ke_toan)
    const uKt = { role: "ke_toan", permissions: win.GDNN_AUTH.defaultPermissionsForRole("ke_toan") };
    assert.strictEqual(win.GDNN_AUTH.canAccessModule(uKt, "chiphi"), true);
    assert.strictEqual(win.GDNN_AUTH.canAccessModule(uKt, "hosotrungtam"), false, "Kế toán chỉ làm cố định tại Hồ sơ Kế toán & Dự toán!");
    assert.strictEqual(win.GDNN_AUTH.canOriginateClassData(uKt), false, "Kế toán KHÔNG được khởi tạo danh sách lớp đầu vào!");
    // Kiểm tra fix lỗi `undefined tháng` khi lớp thiếu soThang/trinhDo
    const minLop = Object.assign({}, lopTest, { soThang: undefined, trinhDo: undefined, khoaHoc: undefined });
    const dtHtml = win.GDNN_DOCS.renderDuToan2026Doc(settings, Object.assign({}, win.GDNN_WORKFLOW.calculateClassFinance2026(yCtr, lopTest.id), { lop: minLop }));
    assert(!dtHtml.includes("undefined"), "Dự toán 3 phần KHÔNG được chứa chữ undefined!");
    console.log("  [OK] v3.7.2: Hồ sơ Trung tâm + Hồ sơ Kế toán + Vai trò Kế toán + Fix undefined tháng đạt 100%!");
  }

  // [21] Kiểm thử v3.7.3: Cô lập 1 mục lớn cố định cho từng bộ phận (GV, Ban TS, Giáo vụ, Tổ CM, Ban GĐ, Kế toán)
  console.log("\n=== [21] Kiểm thử Cô lập 1 Mục cố định theo 7 Vị trí & Không nút nhảy ngang (v3.7.3) ===");
  {
    const mkU = (r) => ({ role: r, permissions: win.GDNN_AUTH.defaultPermissionsForRole(r) });
    const uGv = mkU("teacher"), uBts = mkU("ban_tuyen_sinh"), uGvu = mkU("giao_vu"), uTo = mkU("to_truong"), uGd = mkU("giam_doc"), uKt = mkU("ke_toan");
    assert.strictEqual(win.GDNN_AUTH.canAccessModule(uBts, "bantuyensinh"), true);
    assert.strictEqual(win.GDNN_AUTH.canAccessModule(uBts, "chiphi"), false);
    assert.strictEqual(win.GDNN_AUTH.canAccessModule(uBts, "tuyensinh"), false);
    assert.strictEqual(win.GDNN_AUTH.canAccessModule(uGvu, "inbang"), true);
    assert.strictEqual(win.GDNN_AUTH.canAccessModule(uGvu, "chiphi"), false);
    assert.strictEqual(win.GDNN_AUTH.canAccessModule(uTo, "thuvien"), true);
    assert.strictEqual(win.GDNN_AUTH.canAccessModule(uTo, "hosotrungtam"), true, "Tổ trưởng vào Hồ sơ Trung tâm chỉ mở được tab 3. Hồ sơ chuyên môn!");
    assert.strictEqual(win.GDNN_AUTH.canAccessSubTab(uTo, "hosotrungtam", "all"), false, "Tổ trưởng không thấy tab 1 Kho lưu trữ Ban GĐ!");
    assert.strictEqual(win.GDNN_AUTH.canAccessSubTab(uTo, "hosotrungtam", "chuyenmon"), true, "Tổ trưởng mở được tab 3. Hồ sơ chuyên môn!");
    assert.strictEqual(win.GDNN_AUTH.canAccessModule(uGd, "hosotrungtam"), true);
    assert.strictEqual(win.GDNN_AUTH.canAccessModule(uGd, "chiphi"), false);
    assert.strictEqual(win.GDNN_AUTH.canAccessModule(uKt, "chiphi"), true);
    assert.strictEqual(win.GDNN_AUTH.canAccessModule(uKt, "inbang"), false);
    assert.strictEqual(win.GDNN_AUTH.canOriginateClassData(uGv), true);
    assert.strictEqual(win.GDNN_AUTH.canOriginateClassData(uBts), false);
    assert.strictEqual(win.GDNN_AUTH.canOriginateClassData(uGvu), false);
    assert.strictEqual(win.GDNN_AUTH.canOriginateClassData(uGd), false);
    assert.strictEqual(win.GDNN_AUTH.canOriginateClassData(uKt), false);
    console.log("  [OK] v3.7.3: Cô lập 7 vị trí pháp lý & Luồng 5 bước không nhảy ngang đạt 100%!");
  }

  // [22] Kiểm thử v3.7.4: Fix lỗi undefined.toUpperCase() cho lớp cũ, Nháp cập nhật -> Duyệt mới đồng bộ, Quyền Tải lại mẫu Hồ sơ Trung tâm
  console.log("\n=== [22] Kiểm thử Null-Safety toUpperCase, Bộ đệm Nháp Cập nhật & Quyền Tải lại mẫu (v3.7.4) ===");
  {
    const legacyLop = { id: "L-OLD", maLop: "TIAL.26.26", tenNgheVN: "Kỹ năng sử dụng CNTT cơ bản", diaDiem: "An Toàn", ngayKhaiGiang: "2026-10-05", ngayBeGiang: "2026-12-25" };
    // Không có trinhDo, soThang, khoaHoc -> phải chạy mượt không bao giờ văng lỗi toUpperCase!
    const vppHtml = win.GDNN_DOCS.renderVppSignListHtml(settings, legacyLop, stTIAL.slice(0, 2));
    assert(vppHtml.includes("KÝ NHẬN VĂN PHÒNG PHẨM") && !vppHtml.includes("undefined"), "VPP phải chạy an toàn khi lop.trinhDo bị undefined!");
    const clsHtml = win.GDNN_DOCS.renderClassListStandardHtml(settings, legacyLop, stTIAL.slice(0, 2));
    assert(clsHtml.includes("DANH SÁCH HỌC VIÊN") && !clsHtml.includes("undefined"), "DS lớp chuẩn phải chạy an toàn khi lop.trinhDo bị undefined!");
    const mealBlob = await win.GDNN_OOXML.buildStyledMealAllowanceXlsx(settings, legacyLop, stTIAL.slice(0, 2));
    assert(mealBlob && mealBlob.size > 1000, "Excel Tiền ăn phải xuất an toàn khi lop.trinhDo bị undefined!");

    // Kiểm tra quyền khởi tạo lớp & quyền tải lại mẫu Mở lớp/Kết thúc
    assert.strictEqual(win.GDNN_AUTH.canOriginateClassData({ role: "admin" }), true, "Admin phải có nút khởi tạo lớp ngay!");
    assert.strictEqual(win.GDNN_AUTH.canOriginateClassData({ role: "teacher" }), true, "Giáo viên phải có nút khởi tạo lớp!");
    assert.strictEqual(win.GDNN_AUTH.canReloadCenterTemplates({ role: "admin" }), true);
    assert.strictEqual(win.GDNN_AUTH.canReloadCenterTemplates({ role: "giam_doc" }), false, "Mặc định chỉ Admin tại Cài đặt -> 5. Mẫu hồ sơ mới được sửa mẫu!");
    assert.strictEqual(win.GDNN_AUTH.canReloadCenterTemplates({ role: "teacher" }), false, "Giáo viên KHÔNG được tải lại mẫu Mở lớp/Kết thúc!");
    assert.strictEqual(win.GDNN_AUTH.canReloadCenterTemplates({ role: "ke_toan" }), false);

    // Kiểm tra Bộ đệm Nháp cập nhật DS lớp: chưa bấm Duyệt thì bản lưu ở bộ phận KHÔNG đổi!
    const yRev = { id: "rev-test", label: "2026 - 2027", admissionSubmissions: [] };
    win.GDNN_ADMISSION.ensureAdmissionState(null, yRev);
    const sub1 = win.GDNN_ADMISSION.createOrUpdateTeacherIntake(yRev, { maLop: "TIAT.26.26", tenNgheVN: "CNTT cơ bản", commune: "Xã An Toàn", students: [{ hoTen: "HV 1" }] });
    win.GDNN_ADMISSION.teacherSubmitToBoard(yRev, sub1.id, "GV");
    win.GDNN_ADMISSION.boardApproveAndSign(yRev, sub1.id, { fullName: "Ban TS" });
    assert.strictEqual(sub1.students.length, 1);
    win.GDNN_ADMISSION.stageDraftUpdate(yRev, sub1.id, [{ hoTen: "HV 1" }, { hoTen: "HV 2" }], "DS_Moi.xlsx", "GV");
    assert.strictEqual(sub1.hasPendingDraft, true, "Phải đánh dấu đang có bản nháp chưa duyệt!");
    assert.strictEqual(sub1.students.length, 1, "Khi chưa bấm Duyệt, dữ liệu đang lưu ở các bộ phận phải giữ nguyên 1 HV!");
    assert.strictEqual(sub1.draftStudents.length, 2, "Bản nháp mới phải giữ đủ 2 HV!");
    const cm = win.GDNN_ADMISSION.commitAndApproveTeacherIntake(yRev, sub1.id, "GV");
    assert.strictEqual(cm.ok, true);
    assert.strictEqual(sub1.hasPendingDraft, false);
    assert.strictEqual(sub1.students.length, 2, "Sau khi GV bấm Duyệt, dữ liệu mới 2 HV được chốt cập nhật!");
    console.log("  [OK] v3.7.4: Null-Safety toUpperCase + Quyền Tải lại mẫu + Nháp Cập nhật DS lớp đạt 100%!");
  }

  // [23] Kiểm thử v3.7.5: Thông tư 77/2026/TT-BGDĐT (1.021 SC + 652 THN/TC/CĐ) & Phân quyền Nâng cao (Tự động / Thủ công, Thẻ con, 12 Chuyên môn)
  console.log("\n=== [23] Kiểm thử Mã ngành Thông tư 77/2026 & Phân quyền Nâng cao 4 lớp (v3.7.5) ===");
  {
    assert(win.GDNN_TT77 && win.GDNN_TT77.SC_ITEMS.length >= 1000, "Thiếu danh mục Phụ lục II Sơ cấp TT 77/2026!");
    assert(win.GDNN_TT77.HI_ITEMS.length >= 600, "Thiếu danh mục Phụ lục I THN/TC/CĐ TT 77/2026!");
    assert.strictEqual(win.GDNN_TT77.resolveCode("Kỹ năng sử dụng CNTT cơ bản", "Sơ cấp bậc 1").code, "4802025", "Sai mã SC cho CNTT cơ bản (4802025)!");
    assert.strictEqual(win.GDNN_TT77.resolveCode("Ứng dụng trí tuệ nhân tạo trong công việc", "Sơ cấp bậc 1").code, "4801009", "Sai mã SC cho Ứng dụng AI (4801009)!");
    assert.strictEqual(win.GDNN_TT77.resolveCode("Điện dân dụng", "Sơ cấp bậc 1").code, "5202022", "Sai mã SC cho Điện dân dụng (5202022)!");
    assert.strictEqual(win.GDNN_TT77.resolveCode("May công nghiệp", "Sơ cấp bậc 1").code, "5402009", "Sai mã SC cho May công nghiệp (5402009)!");
    assert.strictEqual(win.GDNN_TT77.resolveCode("Kỹ thuật chế biến món ăn", "Sơ cấp bậc 1").code, "8102007", "Sai mã SC cho Chế biến món ăn (8102007)!");
    assert.strictEqual(win.GDNN_TT77.resolveCode("Trồng và nhân giống nấm", "Sơ cấp bậc 1").code, "6201005", "Sai mã SC cho Trồng nấm (6201005)!");
    assert.strictEqual(win.GDNN_TT77.resolveCode("Nghiệp vụ lưu trú", "Sơ cấp bậc 1").code, "8102004", "Sai mã SC cho Nghiệp vụ lưu trú (8102004)!");
    assert.strictEqual(win.GDNN_TT77.resolveCode("Điện dân dụng", "Trung cấp").code, "520226", "Sai mã 6 số TC cho Điện dân dụng (520226)!");
    const proposed = win.GDNN_TT77.resolveCode("Kỹ thuật drone nông nghiệp thông minh mới", "Sơ cấp bậc 1", "6201");
    assert(proposed.code.startsWith("6201") && proposed.code.length === 7 && proposed.isProposedNew, "Phải tự sinh mã 7 số theo nhóm 6201 cho nghề mới!");

    // Kiểm tra Phân quyền Nâng cao 4 lớp (Tự động theo vị trí việc làm vs Thủ công)
    const uGvAuto = { role: "teacher", permissions: win.GDNN_AUTH.defaultPermissionsForRole("teacher") };
    assert.strictEqual(uGvAuto.permissions.permMode, "auto");
    assert.strictEqual(win.GDNN_AUTH.canAccessSubTab(uGvAuto, "hoso", "giaotrinh"), true);
    assert.strictEqual(win.GDNN_AUTH.canAccessSubTab(uGvAuto, "hoso", "diem"), false, "GV Tự động KHÔNG có thẻ Hồ sơ Kết thúc!");
    assert.strictEqual(win.GDNN_AUTH.hasSpecialPerm(uGvAuto, "canOriginateClass"), true);
    assert.strictEqual(win.GDNN_AUTH.hasSpecialPerm(uGvAuto, "canReloadCenterTemplates"), false);
    assert.strictEqual(win.GDNN_AUTH.hasSpecialPerm(uGvAuto, "canEditTT77Code"), false);

    // Chuyển sang Thủ công -> Admin mở thêm quyền sửa mã TT 77 và thẻ Hồ sơ Kết thúc cho riêng 1 GV!
    const customP = JSON.parse(JSON.stringify(uGvAuto.permissions));
    customP.permMode = "manual";
    customP.allowedSubTabs.hoso.push("diem");
    customP.specialPerms.canEditTT77Code = true;
    const uGvManual = { role: "teacher", permissions: customP };
    assert.strictEqual(win.GDNN_AUTH.canAccessSubTab(uGvManual, "hoso", "diem"), true, "Chế độ Thủ công phải cho phép Admin mở riêng thẻ con!");
    assert.strictEqual(win.GDNN_AUTH.hasSpecialPerm(uGvManual, "canEditTT77Code"), true, "Chế độ Thủ công phải cho phép Admin cấp riêng quyền chuyên môn!");
    console.log("  [OK] v3.7.5: Thông tư 77/2026 (1.673 ngành nghề) + Phân quyền Nâng cao Tự động/Thủ công đạt 100%!");
  }

  // [24] Kiểm thử v3.7.6: Kho Đề GV (Lưu Nháp -> Sửa -> Không lộ trước khi gửi -> Gửi Trung tâm) & Hồ sơ Chuyên môn Ban GĐ (Ký duyệt / Phản hồi làm lại)
  console.log("\n=== [24] Kiểm thử Kho Đề GV & Hồ sơ Chuyên môn Trung tâm (v3.7.6) ===");
  {
    const yProf = JSON.parse(JSON.stringify(y26));
    const l0 = yProf.lopList[0];
    const ex1 = win.GDNN_CENTER.saveTeacherExamToVault(yProf, l0, { moduleCode: "MĐ 01", examForm: "ktdk1", examMode: "tich_hop", title: "KTĐK số 1 MĐ 01", durationMin: 120, html: "<p>De 1</p>", actorName: "Huỳnh Khánh Nhi" });
    const ex2 = win.GDNN_CENTER.saveTeacherExamToVault(yProf, l0, { moduleCode: "MĐ 01", examForm: "ktdk2", examMode: "thuc_hanh", title: "KTĐK số 2 MĐ 01", durationMin: 45, html: "<p>De 2</p>", actorName: "Huỳnh Khánh Nhi" });
    const ex3 = win.GDNN_CENTER.saveTeacherExamToVault(yProf, l0, { moduleCode: "MĐ 01", examForm: "ktmd",  examMode: "tich_hop", title: "KT Kết thúc MĐ 01", durationMin: 120, html: "<p>De 3</p>", actorName: "Huỳnh Khánh Nhi" });

    // Nháp của GV chưa gửi -> Hồ sơ Chuyên môn (Ban Giám đốc) tuyệt đối chưa nhìn thấy!
    assert.strictEqual(win.GDNN_CENTER.getCenterVisibleProfExams(yProf).length, 0, "Đề Nháp trong Kho GV KHÔNG được lộ sang Hồ sơ Trung tâm trước khi GV bấm Gửi!");
    // GV sửa đề trong kho
    assert.strictEqual(win.GDNN_CENTER.updateTeacherExamDraft(yProf, ex1.id, { title: "KTĐK số 1 MĐ 01 (Đã sửa)" }, "Huỳnh Khánh Nhi").ok, true);
    // GV gửi cả 3 đề của MĐ 01 lên Hồ sơ Trung tâm
    win.GDNN_CENTER.submitExamToCenter(yProf, ex1.id, "Huỳnh Khánh Nhi");
    win.GDNN_CENTER.submitExamToCenter(yProf, ex2.id, "Huỳnh Khánh Nhi");
    win.GDNN_CENTER.submitExamToCenter(yProf, ex3.id, "Huỳnh Khánh Nhi");
    const visCenter = win.GDNN_CENTER.getCenterVisibleProfExams(yProf);
    assert.strictEqual(visCenter.length, 3, "Sau khi GV gửi, Hồ sơ Chuyên môn phải nhận đủ 3 đề (KTĐK 1, KTĐK 2, KTMĐ)!");

    const grouped = win.GDNN_CENTER.groupExamsByClassAndModule(visCenter);
    assert.strictEqual(grouped.length, 1);
    assert.strictEqual(grouped[0].modules[0].ktdk1.length, 1);
    assert.strictEqual(grouped[0].modules[0].ktdk2.length, 1);
    assert.strictEqual(grouped[0].modules[0].ktmd.length, 1);

    // Ban GĐ ký duyệt ex1, phản hồi yêu cầu làm lại ex2
    assert.strictEqual(win.GDNN_CENTER.directorApproveSignExam(yProf, ex1.id, { actorName: "Nguyễn Thanh Trực", hash: "EXD-TEST01" }).ok, true);
    assert.strictEqual(ex1.status, "da_ky_duyet");
    assert.strictEqual(win.GDNN_CENTER.directorReturnExam(yProf, ex2.id, "Nguyễn Thanh Trực", "Bổ sung thang điểm thực hành").ok, true);
    assert.strictEqual(ex2.status, "chua_dat_lam_lai");
    assert(ex2.directorFeedback.includes("thang điểm"));
    // Đề đã duyệt không bị GV sửa đè
    assert.strictEqual(win.GDNN_CENTER.updateTeacherExamDraft(yProf, ex1.id, { title: "Sua de da duyet" }).ok, false, "Đề đã Ban GĐ ký duyệt không được sửa đè!");
    // Kiểm tra quyền chuyên môn mới canApproveProfExam
    assert.strictEqual(win.GDNN_AUTH.hasSpecialPerm({ role: "giam_doc", permissions: win.GDNN_AUTH.defaultPermissionsForRole("giam_doc") }, "canApproveProfExam"), true);
    assert.strictEqual(win.GDNN_AUTH.hasSpecialPerm({ role: "teacher", permissions: win.GDNN_AUTH.defaultPermissionsForRole("teacher") }, "canApproveProfExam"), false);
    console.log("  [OK] v3.7.6: Kho Đề GV + Luồng gửi Hồ sơ Chuyên môn (Nhóm lớp → Mô-đun → KTĐK 1/2/KTMĐ) + Ban GĐ Ký duyệt/Phản hồi đạt 100%!");
  }

  // [25] Kiểm thử v3.7.9: Tự động sắp xếp ABC, Cô lập dữ liệu từng tài khoản, Table Normal Giáo án + Deep NotebookLM Engine & File 2 Học tập 60N OOXML
  console.log("\n=== [25] Kiểm thử Sắp xếp ABC, Cô lập Tài khoản, Giáo án Deep-NotebookLM (Table Normal) & File 2 Học tập 60N (v3.7.9) ===");
  {
    const unsorted = [
      { hoDem: "Nguyễn Văn", ten: "Tùng", ngaySinh: "01/01/1995" },
      { hoDem: "Đinh Thị", ten: "An", ngaySinh: "02/02/1990" },
      { hoDem: "Trần Văn", ten: "Cường", ngaySinh: "03/03/1992" },
      { hoDem: "Lê Thị", ten: "An", ngaySinh: "04/04/1991" }
    ];
    const sorted = win.GDNN_RAW_CONVERTER.sortStudentsVietnameseABC(unsorted, "TIAT.26.26");
    assert.strictEqual(sorted[0].hoDem + " " + sorted[0].ten, "Đinh Thị An");
    assert.strictEqual(sorted[1].hoDem + " " + sorted[1].ten, "Lê Thị An");
    assert.strictEqual(sorted[2].ten, "Cường");
    assert.strictEqual(sorted[3].ten, "Tùng");
    assert.strictEqual(sorted[0].sbd, "TIAT.26.26_01");

    const uGv1 = { username: "gv_an", role: "teacher", fullName: "Nguyễn Văn An", assignedClasses: ["ALL"] };
    const uGv2 = { username: "gv_binh", role: "teacher", fullName: "Trần Thị Bình", assignedClasses: ["ALL"] };
    const sampleLops = [
      { id: "L1", maLop: "L1", ownerUsername: "gv_an", giaoVienCN: "Nguyễn Văn An" },
      { id: "L2", maLop: "L2", ownerUsername: "gv_binh", giaoVienCN: "Trần Thị Bình" }
    ];
    assert.strictEqual(win.GDNN_AUTH.filterClassesForUser(uGv1, sampleLops).length, 1);
    assert.strictEqual(win.GDNN_AUTH.filterClassesForUser(uGv1, sampleLops)[0].id, "L1");
    assert.strictEqual(win.GDNN_AUTH.filterClassesForUser(uGv2, sampleLops)[0].id, "L2");

    const deepGa = win.GDNN_LESSON_AI.synthesizeDeepLessonPlanOffline({
      lop: lopTIAL, settings, sources: [],
      moDun: "MĐ 01", so: "01", tenBai: "Bài 1: An toàn lao động và bảo vệ môi trường trong sử dụng CNTT",
      lt: 4, th: 8, ngay: "01/08 - 02/08", formType: "tich_hop", includeCover: false, prevBaiFromCatalog: "Không có"
    });
    const gaHtml = win.GDNN_DOCS.renderLessonPlanDoc(settings, deepGa, lopTIAL);
    assert(gaHtml.includes("table-normal-ga") && gaHtml.includes("border:none"), "Khung đầu Giáo án phải là Table Normal ẩn viền!");
    assert(gaHtml.includes("Power Options") && gaHtml.includes("PHỤ LỤC 1") && gaHtml.includes("PHỤ LỤC 4") && gaHtml.includes("ĐÁP ÁN ĐỐI CHIẾU"), "Giáo án phải trích sâu kiến thức & đủ 4 Phụ lục + Đáp án!");
    deepGa.customHtml = "<p>Bản sửa Word 2010 tùy chỉnh</p>";
    assert.strictEqual(win.GDNN_DOCS.renderLessonPlanDoc(settings, deepGa, lopTIAL), "<p>Bản sửa Word 2010 tùy chỉnh</p>");

    const studyBlob = await win.GDNN_OOXML.buildStyledStudyTimeTrackingXlsx(settings, lopTIAL, stTIAL.slice(0, 5));
    assert(studyBlob && studyBlob.size > 4000, "File 2 Bảng theo dõi học tập OOXML phải > 4KB!");
    const wbStudy = XLSX.read(await studyBlob.arrayBuffer(), { type: "array" });
    assert(wbStudy.SheetNames.includes("DS_Lop") && wbStudy.SheetNames.includes("Bang_TongHop") && wbStudy.SheetNames.includes("Kynhan"), "Thiếu sheet chuẩn trong File 2 Học tập!");
    console.log("  [OK] v3.7.9: ABC Sort + Cô lập Tài khoản + Giáo án Deep-NotebookLM (Table Normal + Word 2010) + File 2 Học tập 60N OOXML đạt 100%!");
  }

  // [26] Kiểm thử v3.8.0: Trung tâm Mẫu Hồ sơ tập trung (Cài đặt -> 5. Mẫu hồ sơ: Mở lớp / Kết thúc / Chuyên môn) & Cô lập hoàn toàn với các bộ phận khác
  console.log("\n=== [26] Kiểm thử Cài đặt -> 5. Mẫu hồ sơ (Tải / Cập nhật / Xóa / Gửi hệ thống) & Hồ sơ Trung tâm 2 thẻ gọn (v3.8.0) ===");
  {
    const setTmp = JSON.parse(JSON.stringify(settings));
    assert.strictEqual(win.GDNN_TEMPLATES.CATEGORIES.length, 5, "Phải có đủ 5 loại mẫu: Mở lớp, Kết thúc, Chuyên môn, Chứng từ lớp, Phiếu ĐG & Giấy đi đường!");
    assert(win.GDNN_TEMPLATES.getAllTemplatesForCategory(setTmp, "molop").length >= 7);
    assert(win.GDNN_TEMPLATES.getAllTemplatesForCategory(setTmp, "ketthuc").length >= 5);
    assert(win.GDNN_TEMPLATES.getAllTemplatesForCategory(setTmp, "chuyenmon").length >= 8);

    const stg = win.GDNN_TEMPLATES.stageTemplateUpload(setTmp, "qd_molop", { fileName: "QD_MoLop_2026_Moi.docx", ext: "DOCX", html: "<p>Mau QD Mo Lop Moi</p>", actorName: "Admin" });
    assert.strictEqual(stg.ok, true);
    assert.strictEqual(win.GDNN_TEMPLATES.getRecordState(setTmp, "qd_molop").status, "draft");
    assert(!setTmp.customOpeningForms.qd_molop, "Khi đang là Nháp chưa bấm Gửi, hệ thống chưa được áp dụng đè!");

    const pub = win.GDNN_TEMPLATES.publishTemplateToSystem(setTmp, "qd_molop", "Admin");
    assert.strictEqual(pub.ok, true);
    assert.strictEqual(setTmp.customOpeningForms.qd_molop, "<p>Mau QD Mo Lop Moi</p>", "Sau khi bấm Gửi, mẫu mới phải tự động chạy vào các bộ phận liên quan!");

    const del = win.GDNN_TEMPLATES.deleteCustomTemplate(setTmp, "qd_molop", "Admin");
    assert.strictEqual(del.ok, true);
    assert(!setTmp.customOpeningForms.qd_molop, "Sau khi xóa mẫu, phải khôi phục sạch về mẫu chuẩn gốc!");

    assert.strictEqual(win.GDNN_AUTH.MODULE_SUBTABS.hosotrungtam.length, 4, "Hồ sơ Trung tâm có đúng 4 thẻ: 1. Kho Lưu trữ • 2. Hồ sơ CM • 3. Duyệt Chứng từ • 4. Thư viện Trung tâm!");
    assert.strictEqual(win.GDNN_AUTH.MODULE_SUBTABS.caidat.length, 5, "Cài đặt phải có đủ 5 thẻ gồm 5. Mẫu hồ sơ!");
    assert.strictEqual(win.GDNN_AUTH.canReloadCenterTemplates({ role: "teacher" }), false);
    assert.strictEqual(win.GDNN_AUTH.canReloadCenterTemplates({ role: "ke_toan" }), false);
    assert.strictEqual(win.GDNN_AUTH.canReloadCenterTemplates({ role: "admin" }), true);
    console.log("  [OK] v3.8.0: Cài đặt -> 5. Mẫu hồ sơ (3 loại + Tải/Cập nhật/Xóa/Gửi hệ thống) & Hồ sơ Trung tâm 2 thẻ đạt 100%!");
  }

  // [27] Kiểm thử v3.8.1: Tự động chuyển mẫu khi cập nhật, Xóa/Khôi phục mẫu, Vị trí #3 Mẫu hồ sơ & Khóa xóa khi đã gửi Ban TS
  console.log("\n=== [27] Kiểm thử Auto-Publish Mẫu hồ sơ, Xóa/Khôi phục mẫu & Vị trí #3 Cài đặt (v3.8.1) ===");
  {
    const set2 = JSON.parse(JSON.stringify(settings));
    const up = win.GDNN_TEMPLATES.uploadAndAutoPublishTemplate(set2, "qd_cntn", { fileName: "QD172_Moi.docx", ext: "DOCX", html: "<p>QD 172 Moi</p>", actorName: "Admin" });
    assert.strictEqual(up.ok, true);
    assert.strictEqual(set2.customClosingForms.qd_cntn, "<p>QD 172 Moi</p>", "Cập nhật mẫu phải tự động chuyển ngay vào các bộ phận liên quan!");
    win.GDNN_TEMPLATES.deleteCustomTemplate(set2, "qd_cntn", "Admin", false);
    assert(!set2.customClosingForms.qd_cntn);
    const delCard = win.GDNN_TEMPLATES.deleteCustomTemplate(set2, "qd_cntn", "Admin", true);
    assert.strictEqual(delCard.removedCard, true);
    assert(!win.GDNN_TEMPLATES.getAllTemplatesForCategory(set2, "ketthuc").some(x => x.key === "qd_cntn"));
    assert.strictEqual(win.GDNN_TEMPLATES.restoreHiddenTemplates(set2), 1);
    assert(win.GDNN_TEMPLATES.getAllTemplatesForCategory(set2, "ketthuc").some(x => x.key === "qd_cntn"));
    assert.strictEqual(win.GDNN_AUTH.MODULE_SUBTABS.caidat[2].key, "mauhoso", "Mẫu hồ sơ phải nằm ở vị trí số 3 trong Cài đặt!");
    console.log("  [OK] v3.8.1: Auto-Publish Mẫu hồ sơ + Xóa/Khôi phục mẫu + Vị trí #3 Cài đặt đạt 100%!");
  }

  // [28] Kiểm thử v3.8.2: 5 trường lớp trong Form 30 cột + Auto-parse, Duyệt 2 cấp Tổ trưởng->Phó GĐ CM, Khóa xóa, Tiến độ Báo ĐỎ & Word 2010 Editor
  console.log("\n=== [28] Kiểm thử Form 30 cột (5 trường lớp), Duyệt 2 cấp CM, Tiến độ Báo ĐỎ & Word 2010 Engine (v3.8.2) ===");
  {
    // 1. Xuất Form 30 cột có 5 trường lớp & đọc ngược lại tự động nhận đủ 5 trường!
    const f30Blob = await win.GDNN_OOXML.buildStyledMasterClassFormXlsx(settings, {
      maLop: "TIAL.26.26", tenNgheVN: "Kỹ năng sử dụng CNTT cơ bản",
      commune: "Xã An Lão", diaDiem: "Thôn Hưng Nhơn, xã An Lão, tỉnh Gia Lai",
      ngayKhaiGiang: "2026-09-09", ngayBeGiang: "2026-12-09", nguoiTuyenSinh: "Huỳnh Khánh Nhi"
    }, []);
    const parsed30 = win.GDNN_RAW_CONVERTER.parseRawExcelBuffer(await f30Blob.arrayBuffer(), "Form30.xlsx", "");
    assert.strictEqual(parsed30.meta.maLop, "TIAL.26.26");
    assert.strictEqual(parsed30.meta.tuNgay, "2026-09-09");
    assert.strictEqual(parsed30.meta.denNgay, "2026-12-09");
    assert(parsed30.meta.diaBan.includes("An Lão"));
    assert(parsed30.meta.diaDiem.includes("Hưng Nhơn"));
    assert(parsed30.meta.nguoiTuyenSinh.includes("Huỳnh Khánh Nhi"));

    // 2. Luồng duyệt 2 cấp (Tổ trưởng CM -> Phó GĐ CM), Khóa xóa sau khi gửi, Mở khóa khi trả về kèm tin nhắn, Tiến độ Báo ĐỎ & Lịch sử
    const yCM = JSON.parse(JSON.stringify(y26));
    const lCM = yCM.lopList[0];
    const exA = win.GDNN_CENTER.saveTeacherExamToVault(yCM, lCM, { moduleCode: "MĐ 01", examForm: "ktdk1", title: "KTĐK 1 MĐ 01", html: "<p>De A</p>", actorName: "Huỳnh Khánh Nhi" });
    win.GDNN_CENTER.submitExamToCenter(yCM, exA.id, "Huỳnh Khánh Nhi");
    assert.strictEqual(exA.status, "cho_to_truong", "GV gửi xong phải chờ Tổ trưởng CM duyệt!");
    assert.strictEqual(win.GDNN_CENTER.deleteTeacherExam(yCM, exA.id, false).ok, false, "GV KHÔNG được xóa đề đã duyệt gửi!");
    assert.strictEqual(win.GDNN_CENTER.deptHeadApproveExam(yCM, exA.id, { actorName: "Nguyễn Dạ Quế Minh" }).ok, true);
    assert.strictEqual(exA.status, "cho_pgd_cm", "Tổ trưởng duyệt xong phải chuyển Phó GĐ CM!");
    assert.strictEqual(win.GDNN_CENTER.directorReturnExam(yCM, exA.id, "Nguyễn Văn Tương", "Bổ sung câu hỏi vận dụng", "Phó Giám đốc").ok, true);
    assert.strictEqual(exA.status, "chua_dat_lam_lai");
    assert.strictEqual(win.GDNN_CENTER.deleteTeacherExam(yCM, exA.id, false).ok, true, "Sau khi trả về phải mở khóa cho GV sửa/xóa!");
    assert(win.GDNN_CENTER.ensureProfActivityLog(yCM).length >= 3, "Phải ghi đủ lịch sử hành động chuyên môn!");

    // 3. Tiến độ báo ĐỎ khi quá hạn
    win.GDNN_CENTER.setClassProfDeadline(yCM, lCM.maLop, { lessonDeadline: "2020-01-01", examDeadline: "2020-01-01", lessonTarget: 5, examTarget: 3 });
    const prog = win.GDNN_CENTER.computeProfProgressReport(yCM, { bookLibrary: [] });
    assert.strictEqual(prog[0].hasAnyRedAlert, true, "Quá hạn chưa nộp đủ phải tự động BÁO ĐỎ!");
    assert(win.GDNN_W2010 && typeof win.GDNN_W2010.parseWordFileToRichHtml === "function", "Thiếu mô-đun Word 2010 Editor!");
    console.log("  [OK] v3.8.2: Form 30 cột (5 trường auto-fill) + Thư viện & HS Chuyên môn 4 thẻ + Duyệt 2 cấp + Tiến độ Báo ĐỎ + Word 2010 đạt 100%!");
  }

  // [29] Kiểm thử v3.8.3: Hồ sơ chứng từ lớp học (5 mẫu Đợt 1 + 3 Hợp đồng Nông nghiệp), Luồng Giáo vụ <-> Ban GĐ (Khóa In trước duyệt) & Mẫu 4 loại
  console.log("\n=== [29] Kiểm thử Hồ sơ Chứng từ lớp học (Phi NN vs Nông nghiệp), Khóa In & Mẫu 4 loại (v3.8.3) ===");
  {
    const yVc = JSON.parse(JSON.stringify(y26));
    const lopPhiNN = { id: "LP1", maLop: "TIAT.26.26", tenNgheVN: "Kỹ năng sử dụng CNTT cơ bản", maNghe: "4802025", trinhDo: "Sơ cấp bậc 1", diaDiem: "Xã An Toàn, Gia Lai", ngayKhaiGiang: "2026-10-05", ngayBeGiang: "2026-12-25", siSo: 35 };
    const lopNN = { id: "LP2", maLop: "NLAL.01.26", tenNgheVN: "Nuôi lợn rừng, lợn nuôi thả", maNghe: "6201052", trinhDo: "Sơ cấp bậc 1", diaDiem: "Xã An Lão, Gia Lai", ngayKhaiGiang: "2026-10-05", ngayBeGiang: "2026-12-25", siSo: 30 };

    const v1 = win.GDNN_VOUCHERS.getOrCreateClassVoucher(yVc, lopPhiNN, [], settings);
    const v2 = win.GDNN_VOUCHERS.getOrCreateClassVoucher(yVc, lopNN, [], settings);
    assert.strictEqual(v1.sector, "phi_nong_nghiep");
    assert.strictEqual(v2.sector, "nong_nghiep");
    assert.strictEqual(win.GDNN_VOUCHERS.getDocsForSector(v1.sector).length, 25, "Phi nông nghiệp phải có đủ 25 chứng từ (Nhóm A->E)!");
    assert.strictEqual(win.GDNN_VOUCHERS.getDocsForSector(v2.sector).length, 41, "Nông nghiệp phải có đủ 41 chứng từ (Nhóm A->H)!");
    assert.strictEqual(win.GDNN_VOUCHERS.calcTotalAmount(v1), 2100000, "35 HV × 60.000đ/HV phải bằng đúng 2.100.000đ như mẫu gốc!");

    // Kiểm tra tên đơn vị mới Hoài Ân & năm 2026 trên các biểu mẫu render
    const htmlBG = win.GDNN_VOUCHERS.renderVoucherDocHtml(settings, lopPhiNN, v1, "bg_kg_vpp");
    assert(htmlBG.includes("HOÀI ÂN") || htmlBG.includes("Hoài Ân"), "Báo giá phải đổi sang Trung tâm GDNN-GDTX Hoài Ân!");
    assert(htmlBG.includes("TUYẾT TRINH") && htmlBG.includes("THỊ THẬT") && htmlBG.includes("LÝ VIỆT") && htmlBG.includes("NGUYỄN THỊ VÂN"), "Phải đủ 4 phiếu báo giá!");
    assert(!htmlBG.includes("Nguyễn Tấn Tỉnh"), "Không được còn tên Giám đốc cũ!");

    // Luồng Giáo vụ gửi -> Khóa In -> Ban GĐ trả sai -> Khóa In -> Ban GĐ duyệt đồng ý -> Mở khóa In!
    assert.strictEqual(win.GDNN_VOUCHERS.getStatusMeta(v1.status).canPrint, false, "Nháp phải khóa In!");
    win.GDNN_VOUCHERS.submitToDirector(yVc, v1.lopId, "Nguyễn Diệp An");
    assert.strictEqual(win.GDNN_VOUCHERS.getStatusMeta(v1.status).canPrint, false, "Chờ duyệt phải khóa In!");
    win.GDNN_VOUCHERS.directorReturnVoucher(yVc, v1.lopId, "Nguyễn Thanh Trực", "Kiểm tra lại số hóa đơn");
    assert.strictEqual(v1.status, "bgd_tra_sua");
    assert.strictEqual(win.GDNN_VOUCHERS.getStatusMeta(v1.status).canPrint, false, "Bị trả sửa phải khóa In!");
    win.GDNN_VOUCHERS.directorApproveVoucher(yVc, v1.lopId, { actorName: "Nguyễn Thanh Trực" });
    assert.strictEqual(win.GDNN_VOUCHERS.getStatusMeta(v1.status).canPrint, true, "Sau khi Ban GĐ duyệt đồng ý phải mở khóa In!");
    assert.strictEqual(win.GDNN_TEMPLATES.getAllTemplatesForCategory(settings, "chungtu").length, 41, "Cài đặt -> Mẫu hồ sơ (4 loại) phải có đủ 41 mẫu Chứng từ lớp!");
    console.log("  [OK] v3.8.3: Hồ sơ Chứng từ lớp học (5 mẫu Đợt 1 + 3 Hợp đồng NN), Khóa/Mở In & Mẫu 4 loại đạt 100%!");
  }

  // [30] Kiểm thử v3.8.4: Render toàn bộ 41/41 biểu mẫu Chứng từ (8 nhóm A->H), 0 tên đơn vị/Giám đốc cũ & Xuất Excel chuẩn
  console.log("\n=== [30] Kiểm thử Render đủ 41/41 Biểu mẫu Chứng từ (Nhóm A->H), Tên đơn vị mới & Xuất Excel (v3.8.4) ===");
  {
    const yAll = JSON.parse(JSON.stringify(y26));
    const lopAgri = { id: "AG1", maLop: "NLAL.26.26", tenNgheVN: "Nuôi lợn rừng, lợn nuôi thả", maNghe: "6201052", trinhDo: "Sơ cấp bậc 1", diaDiem: "Xã An Lão, tỉnh Gia Lai", ngayKhaiGiang: "2026-09-09", ngayBeGiang: "2026-12-09", siSo: 30 };
    const setNew = Object.assign({}, settings, { tenDonVi: "TRUNG TÂM GDNN - GDTX HOÀI ÂN", giamDoc: "Nguyễn Thanh Trực", keToan: "Lê Thị Phước" });
    const vAll = win.GDNN_VOUCHERS.getOrCreateClassVoucher(yAll, lopAgri, stTIAL.slice(0, 5), setNew);
    const docs41 = win.GDNN_VOUCHERS.getDocsForSector("nong_nghiep");
    assert.strictEqual(docs41.length, 41);
    let xlsxChecked = 0;
    for (const d of docs41) {
      const html = win.GDNN_VOUCHERS.renderVoucherDocHtml(setNew, lopAgri, vAll, d.key, false, stTIAL.slice(0, 5));
      assert(html && html.length > 250, `Biểu mẫu ${d.key} render quá ngắn!`);
      assert(!html.includes("Nguyễn Tấn Tỉnh"), `Biểu mẫu ${d.key} còn sót tên Giám đốc cũ!`);
      assert(!html.includes("Thái Văn Xong"), `Biểu mẫu ${d.key} còn sót tên Giám đốc cũ!`);
      assert(!html.includes("GDNN-GDTX AN LÃO") && !html.includes("GDNN-GDTX An Lão"), `Biểu mẫu ${d.key} còn sót tên đơn vị cũ!`);
      if (d.ext === "XLSX") {
        const buf = win.GDNN_VOUCHERS.buildVoucherExcelArray(setNew, lopAgri, vAll, d.key, stTIAL.slice(0, 5));
        assert(buf && buf.byteLength > 2000, `Xuất Excel ${d.key} lỗi!`);
        xlsxChecked++;
      }
    }
    console.log(`  [OK] v3.8.4: Render sạch 41/41 biểu mẫu Chứng từ + ${xlsxChecked}/${xlsxChecked} file Excel + 0 tên cũ đạt 100%!`);
  }

  // [31] Kiểm thử v3.8.6: Hợp nhất Thư viện & HS Chuyên môn vào bên trong Hồ sơ Trung tâm thành tab `3. Hồ sơ chuyên môn`
  console.log("\n=== [31] Kiểm thử tab 3. Hồ sơ chuyên môn trong Hồ sơ Trung tâm & phân quyền gọn theo vai trò (v3.8.6) ===");
  {
    assert.strictEqual(win.GDNN_AUTH.MODULE_SUBTABS.hosotrungtam[1].key, "chuyenmon");
    assert(win.GDNN_AUTH.MODULE_SUBTABS.hosotrungtam[1].label.includes("2. Hồ sơ chuyên môn"));
    assert.strictEqual(win.GDNN_AUTH.MODULE_SUBTABS.hosotrungtam[2].key, "chungtu");
    const uGv = { role: "teacher", permissions: win.GDNN_AUTH.defaultPermissionsForRole("teacher") };
    assert.strictEqual(win.GDNN_AUTH.canAccessSubTab(uGv, "hosotrungtam", "all"), false);
    assert.strictEqual(win.GDNN_AUTH.canAccessSubTab(uGv, "hosotrungtam", "chungtu"), false);
    assert.strictEqual(win.GDNN_AUTH.canAccessSubTab(uGv, "hosotrungtam", "chuyenmon"), true);
    const uGd = { role: "giam_doc", permissions: win.GDNN_AUTH.defaultPermissionsForRole("giam_doc") };
    assert.strictEqual(win.GDNN_AUTH.canAccessSubTab(uGd, "hosotrungtam", "all"), true);
    assert.strictEqual(win.GDNN_AUTH.canAccessSubTab(uGd, "hosotrungtam", "chungtu"), true);
    assert.strictEqual(win.GDNN_AUTH.canAccessSubTab(uGd, "hosotrungtam", "chuyenmon"), true);
    console.log("  [OK] v3.8.6: Di chuyển gọn 3. Hồ sơ chuyên môn vào Hồ sơ Trung tâm & cô lập quyền vai trò đạt 100%!");
  }

  // [32] Kiểm thử v3.8.9: Hệ thống Hộp thoại Thông báo Tương tác 2 chiều (Đỏ=Chưa đọc / Xanh=Đã đọc) & Kho Chứng từ dạng List
  console.log("\n=== [32] Kiểm thử Hộp thoại Thông báo 2 chiều (Đỏ/Xanh) & Kho Chứng từ lớp (v3.8.9) ===");
  {
    const stNotif = { notifications: [] };
    const uGv = { username: "gv_nhi", role: "teacher", fullName: "Huỳnh Khánh Nhi" };
    const uTo = { username: "to_minh", role: "to_truong", fullName: "Nguyễn Dạ Quế Minh" };
    const uGd = { username: "gd_truc", role: "giam_doc", fullName: "Nguyễn Thanh Trực" };

    // 1. GV gửi Giáo án -> Tổ trưởng CM thấy 1 thông báo ĐỎ (Chưa đọc), GV tự thấy ĐÃ ĐỌC (Xanh)
    const n1 = win.GDNN_NOTIF.pushNotification(stNotif, {
      channel: "gv_tocm", category: "giaoan", actionType: "gui", maLop: "TIAL.26.26",
      title: "GV gửi Giáo án số 01", message: "Nhờ Tổ trưởng kiểm duyệt.",
      senderKey: "gv_nhi", senderName: "Huỳnh Khánh Nhi", senderRole: "Giáo viên",
      targetRoles: ["to_truong", "to_pho"], targetLabel: "Tổ chuyên môn"
    });
    assert.strictEqual(win.GDNN_NOTIF.getStatsForUser(stNotif, uTo).unread, 1, "Tổ trưởng phải có 1 thông báo ĐỎ chưa đọc!");
    assert.strictEqual(win.GDNN_NOTIF.getStatsForUser(stNotif, uGv).unread, 0, "Người gửi mặc định đã đọc tin của chính mình!");

    // 2. Tổ trưởng bấm Đọc -> chuyển sang XANH (0 chưa đọc)
    assert.strictEqual(win.GDNN_NOTIF.markAsRead(stNotif, n1.id, uTo), true);
    assert.strictEqual(win.GDNN_NOTIF.getStatsForUser(stNotif, uTo).unread, 0, "Sau khi đọc phải chuyển XANH (0 chưa đọc)!");

    // 3. Ban GĐ trả sửa Đề thi -> GV nhận 1 thông báo ĐỎ kèm nội dung phản hồi
    win.GDNN_NOTIF.pushNotification(stNotif, {
      channel: "gv_bgd", category: "dekt", actionType: "tra_ve", maLop: "TIAL.26.26",
      title: "Trả sửa Đề KT MĐ 01", message: "Cần bổ sung câu hỏi thực hành.",
      senderKey: "gd_truc", senderName: "Nguyễn Thanh Trực", senderRole: "Giám đốc",
      targetRoles: ["teacher"], targetUsers: ["gv_nhi", "Huỳnh Khánh Nhi"], targetLabel: "Huỳnh Khánh Nhi"
    });
    assert.strictEqual(win.GDNN_NOTIF.getStatsForUser(stNotif, uGv).unread, 1, "GV phải nhận 1 thông báo ĐỎ khi Ban GĐ trả sửa!");
    assert.strictEqual(win.GDNN_NOTIF.markAllReadForUser(stNotif, uGv), 1);
    assert.strictEqual(win.GDNN_NOTIF.getStatsForUser(stNotif, uGv).unread, 0);

    // 4. Kiểm tra các hàm Kho Chứng từ mới (depth-1 export sạch sẽ)
    const yV = JSON.parse(JSON.stringify(y26));
    const listF = win.GDNN_VOUCHERS.listAllVoucherFolders(yV, settings);
    assert(listF.length >= 1);
    const addEx = win.GDNN_VOUCHERS.addExtraDocToVoucher(listF[0], "Biên bản kiểm tra CSVC", "A", "DOC", "Bổ sung");
    assert.strictEqual(addEx.ok, true);
    assert(win.GDNN_VOUCHERS.getDocsForVoucher(listF[0]).some(d => d.key === addEx.doc.key));
    console.log("  [OK] v3.8.9: Thông báo 2 chiều (Đỏ=Chưa đọc / Xanh=Đã đọc) & Kho Chứng từ dạng List đạt 100%!");
  }

  // [33] Kiểm thử v3.9.0: Mẫu 30 cột dạng List dọc (5 dòng chuẩn) + Tự đọc 5 trường + Nhận diện & Bóc tách PPCT đa nghề
  console.log("\n=== [33] Kiểm thử Form 30 cột List dọc 5 dòng & Nhận diện/Bóc tách PPCT đa nghề (v3.9.0) ===");
  {
    const blob30 = await win.GDNN_OOXML.buildStyledMasterClassFormXlsx(settings, {
      maLop: "TIAL.26.26", tenNgheVN: "Kỹ năng sử dụng CNTT cơ bản",
      commune: "Xã An Toàn", diaDiem: "Thôn Hòn Chiêng, xã An Toàn, tỉnh Gia Lai",
      ngayKhaiGiang: "2026-09-09", ngayBeGiang: "2026-12-09", nguoiTuyenSinh: "Huỳnh Khánh Nhi"
    }, []);
    const p30 = win.GDNN_RAW_CONVERTER.parseRawExcelBuffer(await blob30.arrayBuffer(), "Form30_ListDoc.xlsx", "");
    assert.strictEqual(p30.meta.maLop, "TIAL.26.26");
    assert.strictEqual(p30.meta.tuNgay, "2026-09-09");
    assert.strictEqual(p30.meta.denNgay, "2026-12-09");
    assert(p30.meta.diaBan.includes("An Toàn"));
    assert(p30.meta.diaDiem.includes("Hòn Chiêng"));
    assert(p30.meta.nguoiTuyenSinh.includes("Huỳnh Khánh Nhi"));
    assert(p30.records.length >= 2, "Form mẫu 30 cột phải đọc được đủ dòng học viên mẫu!");

    // Nhận diện & Bóc tách PPCT
    assert.strictEqual(win.GDNN_LESSON_AI.isPpctFile("PPCT_MayCongNghiep_2026.docx"), true);
    assert.strictEqual(win.GDNN_LESSON_AI.isPpctFile("Ke_hoach_giang_day_NuoiLon.xlsx"), true);
    assert.strictEqual(win.GDNN_LESSON_AI.isPpctFile("GiaoTrinh_MD01.pdf"), false);
    const samplePpct = "MĐ 01: An toàn nghề May\nBài 1: Sơ lược về ngành may (LT: 2, TH: 4)\nBài 2: Vận hành máy may 1 kim (LT: 2, TH: 10)\nKiểm tra định kỳ số 1 (LT: 0, TH: 2)";
    const parsedLes = win.GDNN_LESSON_AI.parsePpctLessonsFromText(samplePpct, "May công nghiệp");
    assert.strictEqual(parsedLes.length, 3);
    assert.strictEqual(parsedLes[0].ma, "MĐ 01");
    assert.strictEqual(parsedLes[2].isExam, true);
    console.log("  [OK] v3.9.0: Form 30 cột dạng List dọc (5 dòng) + Bóc tách PPCT đa nghề đạt 100%!");
  }

  // [34] Kiểm thử v3.9.1: Cô lập tuyệt đối Thông báo theo bộ phận + Lập PPCT tự động 3 chế độ (60N, tránh lễ 24/11, chống trùng 2 lớp, Excel 15 cột)
  console.log("\n=== [34] Kiểm thử Cô lập Thông báo theo Bộ phận & Lập PPCT Tự động 15 cột (v3.9.1) ===");
  {
    // 1. Cô lập thông báo tuyệt đối theo vai trò / bộ phận (chỉ bộ phận đó & Admin thấy!)
    const stIso = { notifications: [] };
    const uAdmin = { username: "admin", role: "admin", fullName: "Admin" };
    const uGv1 = { username: "gv1", role: "teacher", fullName: "Huỳnh Khánh Nhi" };
    const uGv2 = { username: "gv2", role: "teacher", fullName: "Lê Thị Nhi" };
    const uTo  = { username: "to1", role: "to_truong", fullName: "Nguyễn Dạ Quế Minh" };
    const uGvu = { username: "gvu1", role: "giao_vu", fullName: "Nguyễn Diệp An" };
    const uBts = { username: "bts1", role: "ban_tuyen_sinh", fullName: "Ban Tuyển sinh" };
    const uKt  = { username: "kt1", role: "ke_toan", fullName: "Lê Thị Phước" };

    win.GDNN_NOTIF.pushNotification(stIso, {
      channel: "gvu_bgd", category: "chungtu", title: "Giáo vụ gửi chứng từ", message: "Duyệt chứng từ",
      senderKey: "gvu1", senderName: "Nguyễn Diệp An", senderRole: "Giáo vụ",
      targetRoles: ["giam_doc", "pho_giam_doc"], targetLabel: "Ban Giám đốc"
    });
    win.GDNN_NOTIF.pushNotification(stIso, {
      channel: "gv_tocm", category: "ppct", title: "GV1 gửi PPCT", message: "Duyệt PPCT",
      senderKey: "gv1", senderName: "Huỳnh Khánh Nhi", senderRole: "Giáo viên",
      targetRoles: ["to_truong", "to_pho"], targetLabel: "Tổ chuyên môn"
    });
    assert.strictEqual(win.GDNN_NOTIF.getStatsForUser(stIso, uAdmin).total, 2, "Admin phải thấy tất cả 2 thông báo!");
    assert.strictEqual(win.GDNN_NOTIF.getStatsForUser(stIso, uGvu).total, 1, "Giáo vụ chỉ thấy tin của Giáo vụ!");
    assert.strictEqual(win.GDNN_NOTIF.getStatsForUser(stIso, uTo).total, 1, "Tổ trưởng chỉ thấy tin gửi Tổ CM!");
    assert.strictEqual(win.GDNN_NOTIF.getStatsForUser(stIso, uGv1).total, 1, "GV1 chỉ thấy tin của mình!");
    assert.strictEqual(win.GDNN_NOTIF.getStatsForUser(stIso, uGv2).total, 0, "GV2 KHÔNG được thấy tin của GV1 hoặc Giáo vụ!");
    assert.strictEqual(win.GDNN_NOTIF.getStatsForUser(stIso, uBts).total, 0, "Ban Tuyển sinh KHÔNG thấy tin của Tổ CM/Giáo vụ!");
    assert.strictEqual(win.GDNN_NOTIF.getStatsForUser(stIso, uKt).total, 0, "Kế toán KHÔNG thấy tin của bộ phận khác!");

    // 2. Lập PPCT tự động chế độ 2GV-1ca chia MĐ (325h / 60 ngày, tránh lễ 24/11/2026)
    const yPpct = { ppctList: [] };
    const plan1 = win.GDNN_PPCT.generatePpctSchedule({
      maLop: "TIAT.26.26", tenNghe: "Kỹ năng sử dụng CNTT cơ bản", diaDiem: "Xã An Toàn, Gia Lai",
      tuNgay: "2026-09-27", denNgay: "2026-12-27", totalDays: 60, mode: "2gv_1ca_chia_md",
      gv1Full: "Huỳnh Khánh Nhi", gv2Full: "Lê Thị Nhi", sessionPairKey: "sang_chieu", modules: win.GDNN_PPCT.BUILTIN_CNTT_MODULES, moduleGvMap: { MĐ01: "N2", MĐ02: "N2", MĐ03: "N1", MĐ04: "N2", MĐ05: "N1" }
    }, yPpct);
    assert.strictEqual(plan1.totalDays, 60, "Phải chốt chính xác 60 ngày thực học!");
    assert.strictEqual(plan1.totals.total, 325, "Chế độ 1 ca phải khớp 325 giờ!");
    assert.strictEqual(plan1.teacherHours.gv1, 184, "GV1 dạy MĐ3+MĐ5 phải đúng 184h!");
    assert.strictEqual(plan1.teacherHours.gv2, 141, "GV2 dạy MĐ1+MĐ2+MĐ4 phải đúng 141h!");
    assert(!plan1.rows.some(r => r.dateIso === "2026-11-24"), "Bắt buộc tránh ngày nghỉ 24/11/2026!");
    yPpct.ppctList.push(plan1);

    // 3. Lập PPCT lớp thứ 2 dạy song song (2GV-2ca song song 565h) -> kiểm tra Ma trận chống trùng ngày dạy 100%!
    const plan2 = win.GDNN_PPCT.generatePpctSchedule({
      maLop: "TIAL.12.26", tenNghe: "Kỹ năng sử dụng CNTT cơ bản", diaDiem: "Xã An Lão, Gia Lai",
      tuNgay: "2026-08-01", denNgay: "2026-12-30", totalDays: 60, mode: "2gv_2ca_song_song",
      gv1Full: "Huỳnh Khánh Nhi", gv2Full: "Lê Thị Nhi", sessionPairKey: "sang_chieu", modules: win.GDNN_PPCT.BUILTIN_CNTT_MODULES, moduleGvMap: { MĐ01: "N2", MĐ02: "N2", MĐ03: "N1", MĐ04: "N2", MĐ05: "N1" }, avoidConflict: true
    }, yPpct);
    assert.strictEqual(plan2.totalDays, 60);
    assert.strictEqual(plan2.totals.total, 565, "Chế độ 2 ca song song phải khớp 565 giờ!");
    assert.strictEqual(plan2.teacherHours.gv1, 291, "GV1 song song phải đúng 291h!");
    assert.strictEqual(plan2.teacherHours.gv2, 274, "GV2 song song phải đúng 274h!");
    const dates1 = new Set(plan1.rows.filter(r => !r.isModuleHeader).map(r => r.dateIso));
    const overlap = plan2.rows.filter(r => !r.isModuleHeader && dates1.has(r.dateIso));
    assert.strictEqual(overlap.length, 0, "Ma trận chống trùng 2 lớp song song phải đảm bảo 0 ngày trùng!");

    // 4. Xuất Excel 15 cột chuẩn OOXML có công thức SUM dấu phẩy & cached <v>!
    const xBlob = await win.GDNN_PPCT.buildPpct15ColXlsx(settings, plan1);
    assert(xBlob && xBlob.size > 5000, "File Excel PPCT 15 cột phải > 5KB!");
    const wbP = XLSX.read(await xBlob.arrayBuffer(), { type: "array" });
    assert(wbP.SheetNames.includes("Kehoachgiangday") && wbP.SheetNames.includes("PhanCong_GV"));
    console.log("  [OK] v3.9.1: Cô lập Thông báo theo Bộ phận + Lập PPCT 3 chế độ (325h/565h, tránh 24/11, 0 ngày trùng 2 lớp) + Excel 15 cột đạt 100%!");
  }

  // [35] Kiểm thử v3.9.3: Thông báo cơ quan (chỉ BGD/Tổ CM/Admin đăng), Thư viện cá nhân cô lập, 6 Mẫu phiếu & Đối soát KHĐT/PPCT/Giáo án
  console.log("\n=== [35] Kiểm thử Thông báo Cơ quan, Thư viện Cá nhân, 6 Mẫu phiếu & Đối soát KHĐT/PPCT/Giáo án (v3.9.3) ===");
  {
    const uAdm = { username: "admin", role: "admin", fullName: "Admin" };
    const uGd  = { username: "gd1", role: "giam_doc", fullName: "Nguyễn Thanh Trực" };
    const uTo  = { username: "to1", role: "to_truong", fullName: "Nguyễn Dạ Quế Minh" };
    const uGv1 = { username: "gv_nhi", role: "teacher", fullName: "Huỳnh Khánh Nhi" };
    const uGv2 = { username: "gv_lan", role: "teacher", fullName: "Lê Thị Lan" };
    const uKt  = { username: "kt1", role: "ke_toan", fullName: "Lê Thị Phước" };

    // 1. Phân quyền đăng Thông báo cơ quan: chỉ Admin, BGD, Tổ trưởng/Tổ phó
    assert.strictEqual(win.GDNN_HUB.canPostAgencyNotice(uAdm), true);
    assert.strictEqual(win.GDNN_HUB.canPostAgencyNotice(uGd), true);
    assert.strictEqual(win.GDNN_HUB.canPostAgencyNotice(uTo), true);
    assert.strictEqual(win.GDNN_HUB.canPostAgencyNotice(uGv1), false, "Giáo viên chỉ xem, không được đăng Thông báo cơ quan!");
    assert.strictEqual(win.GDNN_HUB.canPostAgencyNotice(uKt), false);

    const yTest = { id: "2026-2027", agencyNotices: [], personalVaults: {} };
    const anc = win.GDNN_HUB.createOrUpdateAgencyNotice(yTest, { title: "Họp hội đồng tháng 10", category: "hoatdong", content: "Toàn thể CBGV họp 8h00." }, uGd);
    assert.strictEqual(win.GDNN_HUB.countUnreadAgencyNotices(yTest, uGv1), 1);
    win.GDNN_HUB.markAgencyNoticeRead(yTest, anc.id, uGv1);
    assert.strictEqual(win.GDNN_HUB.countUnreadAgencyNotices(yTest, uGv1), 0);

    // 2. Cô lập Thư viện cá nhân giữa GV1 và GV2
    const v1 = win.GDNN_HUB.ensurePersonalVault(yTest, uGv1);
    v1.files.push({ id: "F1", title: "Tài liệu mật của GV1", folderKey: "giaoan" });
    const v2 = win.GDNN_HUB.ensurePersonalVault(yTest, uGv2);
    assert.strictEqual(v2.files.length, 0, "GV2 tuyệt đối không thấy tài liệu trong Thư viện cá nhân của GV1!");

    // 3. Kiểm tra 6 Mẫu phiếu (3 Hội giảng + HS03 LLVC + C16-HD + Tự báo Công tác phí = 5.790.000đ)
    const ctp = win.GDNN_HUB.calcCongTacPhi({ soNguoi: 2, km: 115, dgKm: 1500, soNgay: 4.5, dgNgay: 300000, soDem: 4, dgDem: 300000 });
    assert.strictEqual(ctp.tong, 5790000, "Tự báo công tác phí phải khớp đúng 5.790.000 đồng!");
    const hgHtml = win.GDNN_HUB.renderHoiGiangTemplateHtml(settings, "pl3_tichhop", { teacherName: "Huỳnh Khánh Nhi" }, {}, true);
    assert(hgHtml.includes("PHIẾU ĐÁNH GIÁ BÀI GIẢNG TÍCH HỢP") && hgHtml.includes("THEO DÕI THỰC HIỆN BÀI GIẢNG"));
    const llvcHtml = win.GDNN_HUB.renderPhieuBoSungLLVCHtml(settings, { hoTen: "Huỳnh Khánh Nhi" }, {});
    assert(llvcHtml.includes("HS03-VC/BNV"));
    const gddHtml = win.GDNN_HUB.renderGiayDiDuongHtml(settings, { hoTen: "Huỳnh Khánh Nhi" });
    assert(gddHtml.includes("C16-HD") && !gddHtml.includes("Nguyễn Thị Thu Hải"), "Giấy đi đường phải lấy Kế toán từ Cài đặt, bỏ tên cũ!");

    // 4. Đối soát tự động KHĐT <-> PPCT khớp 100%
    const plTest = win.GDNN_PPCT.generatePpctSchedule({ maLop: "TIAT.26.26", tuNgay: "2026-09-27", denNgay: "2026-12-27", totalDays: 60, mode: "2gv_1ca_chia_md", gv1Full: "Huỳnh Khánh Nhi", gv2Full: "Lê Thị Nhi", modules: win.GDNN_PPCT.BUILTIN_CNTT_MODULES }, { ppctList: [] });
    const auP = win.GDNN_HUB.auditKHDTvsPPCT(win.GDNN_PPCT.BUILTIN_CNTT_MODULES, plTest);
    assert.strictEqual(auP.allOk, true, "Đối soát KHĐT <-> PPCT phải khớp 100%!");
    console.log("  [OK] v3.9.3: Thông báo cơ quan + Thư viện cá nhân bảo mật + 6 Mẫu phiếu + Đối soát tự động KHĐT/PPCT/Giáo án đạt 100%!");
  }

  // [36] Kiểm thử v3.9.4: Full Word 2010 Ribbon dùng chung, Readiness Mở/Kết thúc lớp cho Giám đốc & Mẫu Hồ sơ 5 loại (Phiếu ĐG & Giấy đi đường)
  console.log("\n=== [36] Kiểm thử Word 2010 Ribbon thống nhất, Tiến độ Mở/Kết thúc GĐ & Mẫu Hồ sơ 5 loại (v3.9.4) ===");
  {
    const rib = win.GDNN_W2010.renderFullRibbonHtml();
    assert(rib.includes("Quay lại") && rib.includes("Kẻ bảng mới") && rib.includes("Gộp ô đã chọn") && rib.includes("Tách ô") && rib.includes("Tìm/Thay"), "Ribbon Word 2010 dùng chung phải đủ 100% 2 hàng công cụ!");
    assert.strictEqual(win.GDNN_TEMPLATES.getAllTemplatesForCategory(settings, "phieudg").length, 6, "Loại 5 phải có đủ 6 mẫu Phiếu đánh giá & Giấy đi đường!");
    const rd = win.GDNN_CENTER.computeClassDossierReadiness(y26, y26.lopList[0], state);
    assert.strictEqual(rd.openTotal, 7);
    assert.strictEqual(rd.closeTotal, 5);
    assert.strictEqual(win.GDNN_AUTH.MODULE_SUBTABS.hoso[2].key, "sosach", "Mục 3 Hồ sơ GV phải là Sổ sách GV!");
    assert.strictEqual(win.GDNN_AUTH.MODULE_SUBTABS.hoso[5].key, "hoigiang", "Mục 6 Hồ sơ GV phải là Mẫu phiếu đánh giá & Giấy đi đường!");
    assert.strictEqual(win.GDNN_AUTH.MODULE_SUBTABS.hoso[6].key, "chamcong", "Mục 7 Hồ sơ GV phải là Chấm công 60 ngày!");
    console.log("  [OK] v3.9.4: Ribbon Word 2010 chuẩn + Readiness Mở/Kết thúc + Thứ tự Hồ sơ GV mới + 5 loại Mẫu đạt 100%!");
  }

  // [37] Kiểm thử v3.9.5: Mẫu Dự toán đầu vào (.xlsx) <-> Bộ Chứng từ, Đồng bộ Dự toán Kế toán, ZIP theo nhóm & SOCCC gạch chân chuẩn
  console.log("\n=== [37] Kiểm thử Dự toán đầu vào Chứng từ, ZIP phân nhóm & SOCCC chuẩn gạch chân (v3.9.5) ===");
  {
    const yV = JSON.parse(JSON.stringify(y26));
    const lV = yV.lopList[0];
    const stV = (yV.hocVienList || []).filter(h => h.lopId === lV.id);
    const vObj = win.GDNN_VOUCHERS.getOrCreateClassVoucher(yV, lV, stV, settings);

    const tplArr = await win.GDNN_VOUCHERS.buildVoucherBudgetTemplateXlsx(settings, lV, vObj);
    assert(tplArr && tplArr.byteLength > 2000, "Mẫu File Dự toán (.xlsx) phải > 2KB!");
    const applied = win.GDNN_VOUCHERS.applyBudgetExcelToVoucher(tplArr, vObj, lV);
    assert(applied.updated.includes("Số QĐ") && applied.updated.includes("Số KH"), "Phải đọc được Số QĐ & Số KH từ mẫu dự toán!");

    const rd = win.GDNN_VOUCHERS.computeVoucherReadiness(vObj, lV, stV);
    assert(rd && rd.totalGroups >= 5);
    const zRes = await win.GDNN_VOUCHERS.buildGroupedVouchersZipBlob(settings, lV, vObj, stV, false);
    assert(zRes.count >= 25 && zRes.blob.size > 8000, "ZIP phân nhóm phải có đủ >= 25 file!");

    const socccHtml = win.GDNN_CERT.buildSOCCCHtml(stV.map(s => ({ hoDem: s.hoDem, ten: s.ten, dobVN: s.ngaySinh, serialNo: "SC2601", regNo: "01/QĐ", gradeVN: "Khá" })), { vocVN: lV.tenNgheVN, classCode: lV.maLop }, false);
    assert(socccHtml.includes("border-bottom:1pt solid #000"), "Sổ cấp CC phải có gạch chân ngang dưới tên đơn vị & tiêu ngữ!");

    assert.strictEqual(win.GDNN_AUTH.MODULE_SUBTABS.chiphi[0].key, "khoitao_dt");
    assert.strictEqual(win.GDNN_AUTH.MODULE_SUBTABS.chiphi[4].key, "thuvien_cn");
    assert.strictEqual(win.GDNN_AUTH.MODULE_SUBTABS.inbang[5].label, "6. Lịch sử");
    assert.strictEqual(win.GDNN_AUTH.MODULE_SUBTABS.inbang[7].key, "thuvien_cn");
    console.log("  [OK] v3.9.5: Mẫu Dự toán đầu vào, ZIP chứng từ theo nhóm, SOCCC gạch chân & tab Kế toán/Giáo vụ đạt 100%!");
  }

  // [38] Kiểm thử v3.9.6: Quyền Khởi tạo năm học (chỉ Admin/Ban GĐ phân quyền), 4 thẻ Hồ sơ Trung tâm, gỡ tab thừa Tuyển sinh/Hồ sơ GV
  console.log("\n=== [38] Kiểm thử Quyền Năm học mới, Cấu trúc 4 thẻ Hồ sơ Trung tâm & Dọn sạch tab trùng (v3.9.6) ===");
  {
    const uAdm = { role: "admin", permissions: win.GDNN_AUTH.defaultPermissionsForRole("admin") };
    const uGd  = { role: "giam_doc", permissions: win.GDNN_AUTH.defaultPermissionsForRole("giam_doc") };
    const uGv  = { role: "teacher", permissions: win.GDNN_AUTH.defaultPermissionsForRole("teacher") };
    assert.strictEqual(win.GDNN_AUTH.hasSpecialPerm(uAdm, "canCreateAcademicYear"), true, "Admin mặc định tạo được năm học mới!");
    assert.strictEqual(win.GDNN_AUTH.hasSpecialPerm(uGd, "canCreateAcademicYear"), false, "Ban GĐ chỉ tạo được năm học mới khi Admin cấp quyền!");
    assert.strictEqual(win.GDNN_AUTH.hasSpecialPerm(uGv, "canCreateAcademicYear"), false, "Giáo viên không tạo được năm học mới!");

    assert.strictEqual(win.GDNN_AUTH.MODULE_SUBTABS.tuyensinh.length, 3, "Tuyển sinh còn đúng 3 thẻ (Mở lớp đã chuyển sang Hồ sơ Trung tâm)!");
    assert(!win.GDNN_AUTH.MODULE_SUBTABS.hoso.some(s => s.key === "diem"), "Hồ sơ Giáo viên không còn thẻ Hồ sơ Kết thúc (đã chuyển sang Hồ sơ Trung tâm)!");
    assert.strictEqual(win.GDNN_AUTH.MODULE_SUBTABS.hosotrungtam[3].key, "thuvien_bgd", "Hồ sơ Trung tâm phải có thẻ 4 Thư viện Trung tâm (BGĐ)!");
    const finChk = win.GDNN_WORKFLOW.calculateClassFinance2026(y26, y26.lopList[0].id);
    assert(typeof finChk.tongDuToanBC === "number" && finChk.tongDuToanBC > 0, "calculateClassFinance2026 phải trả về tongDuToanBC hợp lệ!");
    console.log("  [OK] v3.9.6: Phân quyền Năm học, 4 thẻ Hồ sơ Trung tâm, Dọn tab trùng & Fix tongDuToanBC đạt 100%!");
  }

  // [39] Kiểm thử v3.9.7: Mẫu Dự toán OOXML có bảng đẹp giống Form 30 cột + Đồng bộ Số QĐ/KH từ Hồ sơ Mở lớp
  console.log("\n=== [39] Kiểm thử Mẫu Dự toán OOXML chuẩn bảng & Đồng bộ QĐ/KH từ Hồ sơ Mở lớp (v3.9.7) ===");
  {
    const yT = JSON.parse(JSON.stringify(y26));
    const lT = yT.lopList[0];
    const stT = (yT.hocVienList || []).filter(h => h.lopId === lT.id);
    const vT = win.GDNN_VOUCHERS.getOrCreateClassVoucher(yT, lT, stT, settings);
    vT.soQDMoLop = ".../QĐ-TTGDNN-GDTX";
    vT.soKeHoach = ".../KH-TTGDNN-GDTX";
    const fakeState = { openingDocEdits: { [`${lT.id}::qd_molop`]: "<p>Số: 48/QĐ-TTGDNN-GDTX ngày 12 tháng 09 năm 2026</p>", [`${lT.id}::kh_daotao`]: "<p>Số: 52/KH-TTGDNN-GDTX ngày 12 tháng 09 năm 2026</p>" } };
    const syncRes = win.GDNN_VOUCHERS.syncDecisionFromOpeningDossier(yT, lT, vT, fakeState);
    assert.strictEqual(syncRes.ok, true);
    assert.strictEqual(vT.soQDMoLop, "48/QĐ-TTGDNN-GDTX");
    assert.strictEqual(vT.soKeHoach, "52/KH-TTGDNN-GDTX");
    assert.strictEqual(vT.ngayQDMoLop, "2026-09-12");

    const styledBuf = await win.GDNN_VOUCHERS.buildVoucherBudgetTemplateXlsx(settings, lT, vT);
    assert(styledBuf && styledBuf.byteLength > 2500, "File Mẫu Dự toán OOXML phải có đầy đủ styles.xml & bảng!");
    const reparsed = win.GDNN_VOUCHERS.applyBudgetExcelToVoucher(styledBuf, vT, lT);
    assert(reparsed.updated.includes("Số QĐ") && reparsed.updated.includes("Số KH"), "Phải đọc lại chuẩn xác từ Mẫu Dự toán OOXML 5 cột!");
    console.log("  [OK] v3.9.7: Mẫu Dự toán OOXML chuẩn bảng + Đồng bộ Số QĐ/KH từ Hồ sơ Mở lớp đạt 100%!");
  }

  // [40] Kiểm thử v3.9.9: 5 Mô hình phân công động (May công nghiệp 4 MĐ 312h / 552h), TT 05/2026 (3-5h/buổi, <=40h/tuần), KTMĐ liền mạch & Tự cân chỉnh KHĐT!
  console.log("\n=== [40] Kiểm thử 5 Mô hình PPCT đa nghề (May 312h), TT 05/2026 & KTMĐ liền mạch (v3.9.9) ===");
  {
    assert.strictEqual(Object.keys(win.GDNN_PPCT.MODE_META).length, 5, "Phải có đủ 5 mô hình phân công giảng dạy!");
    // 1. Không chọn nghề / không có modules -> báo lỗi an toàn (mặc định về 0, không cứng CNTT!)
    let threwEmpty = false;
    try { win.GDNN_PPCT.generatePpctSchedule({ maLop: "TEST", modules: [] }, { ppctList: [] }); } catch { threwEmpty = true; }
    assert.strictEqual(threwEmpty, true, "Không có modules phải báo yêu cầu chọn nghề/nạp KHĐT!");

    // 2. Lớp May công nghiệp MAAH.09.26 (4 MĐ • 312h, 2GV-1ca chia MĐ: My = MĐ1,2,3 = 265h, Minh = MĐ4 = 47h)
    const mayPlan = win.GDNN_PPCT.generatePpctSchedule({
      maLop: "MAAH.09.26", tenNghe: "May công nghiệp", diaDiem: "An Hòa, Gia Lai",
      tuNgay: "2026-07-10", denNgay: "2026-10-11", totalDays: 60, mode: "2gv_1ca_chia_md",
      gv1Full: "Nguyễn Thị Thanh My", gv2Full: "Nguyễn Dạ Quế Minh",
      modules: win.GDNN_PPCT.BUILTIN_MAY_MODULES,
      moduleGvMap: { MĐ01: "N1", MĐ02: "N1", MĐ03: "N1", MĐ04: "N2" }
    }, { ppctList: [] });
    assert.strictEqual(mayPlan.totalDays, 60);
    assert.strictEqual(mayPlan.totals.total, 312, "May công nghiệp 1 ca phải đúng 312 giờ!");
    assert.strictEqual(mayPlan.teacherHours.gv1, 265, "GV1 (My) MĐ1+2+3 phải đúng 265h!");
    assert.strictEqual(mayPlan.teacherHours.gv2, 47, "GV2 (Minh) MĐ4 phải đúng 47h!");
    // Kiểm tra tiết KTMĐ của từng MĐ nằm TRỌN VẸN trong đúng 1 ngày (không xé lẻ qua 2 ngày!)
    ["MĐ01","MĐ02","MĐ03","MĐ04"].forEach(mc => {
      const ktDays = new Set(mayPlan.rows.filter(r => !r.isModuleHeader && r.modCode === mc && r.kind === "ktmd").map(r => r.dateIso));
      assert.strictEqual(ktDays.size, 1, `Tiết KTMĐ của ${mc} phải liền mạch trong đúng 1 ngày!`);
    });

    // 3. Mô hình 4 (2gv_2ca_chia_md) & Mô hình 5 (2gv_1ca_song_song) cho May công nghiệp
    const mayM4 = win.GDNN_PPCT.generatePpctSchedule({
      maLop: "MAAH.09.26B", tenNghe: "May công nghiệp", tuNgay: "2026-07-10", denNgay: "2026-10-11", totalDays: 60,
      mode: "2gv_2ca_chia_md", gv1Full: "Nguyễn Thị Thanh My", gv2Full: "Nguyễn Dạ Quế Minh",
      modules: win.GDNN_PPCT.BUILTIN_MAY_MODULES, moduleGvMap: { MĐ01: "N1", MĐ02: "N1", MĐ03: "N1", MĐ04: "N2" }
    }, { ppctList: [] });
    assert.strictEqual(mayM4.totals.total, 552, "May công nghiệp 2 ca (M4) phải đúng 552 giờ (60 LT + 228*2 TH + 12*2 KTĐK + 12 KTMĐ)!");

    const mayM5 = win.GDNN_PPCT.generatePpctSchedule({
      maLop: "MAAH.09.26C", tenNghe: "May công nghiệp", tuNgay: "2026-07-10", denNgay: "2026-10-11", totalDays: 60,
      mode: "2gv_1ca_song_song", gv1Full: "Nguyễn Thị Thanh My", gv2Full: "Nguyễn Dạ Quế Minh",
      modules: win.GDNN_PPCT.BUILTIN_MAY_MODULES, moduleGvMap: { MĐ01: "N1", MĐ02: "N1", MĐ03: "N1", MĐ04: "N2" }
    }, { ppctList: [] });
    assert.strictEqual(mayM5.totals.total, 312, "May công nghiệp 2 GV 1 ca song song (M5) phải đúng 312 giờ!");
    console.log("  [OK] v3.9.9: Đủ 5 mô hình PPCT động (May 312h/552h), TT 05/2026, KTMĐ liền mạch & mặc định về 0 đạt 100%!");
  }

  // [41] Kiểm thử v3.9.10: Chuẩn hóa sạch 100% ký tự Giáo án (0 ký tự `|`, 0 `:;`/`.;`/`;;`, 0 `Theo PPCT/2026`, 0 đuôi `.docx/.xlsx`!)
  console.log("\n=== [41] Kiểm thử Chuẩn hóa sạch ký tự Giáo án & Parse Excel PPCT không sót `|` (v3.9.10) ===");
  {
    const dirtyExcelPpct = [
      "MÔ ĐUN 1: AN TOÀN LAO ĐỘNG – VẬN HÀNH THIẾT BỊ MAY",
      "1 | 10/07/2026 | 6 | sáng | Bài 1: Sơ lược về ngành may | My | 1 | 7",
      "Bài 2: Vật liệu, thiết bị và dụng cụ ngành may | My | 2 | 1",
      "Chiều | Bài 2: Vật liệu, thiết bị và dụng cụ ngành may(tt) | My | 3"
    ].join("\n");
    const parsed = win.GDNN_LESSON_AI.parsePpctLessonsFromText(dirtyExcelPpct, "May công nghiệp");
    assert.strictEqual(parsed.length, 2, "Phải bóc đúng cả Bài 1 và Bài 2 (gộp sáng+chiều)!");
    assert.strictEqual(parsed[0].ten, "Bài 1: Sơ lược về ngành may", "Tên Bài 1 phải sạch tuyệt đối, không sót `6 | sáng |` hay `| My | 1 | 7`!");
    assert.strictEqual(parsed[1].ten, "Bài 2: Vật liệu, thiết bị và dụng cụ ngành may", "Tên Bài 2 phải sạch tuyệt đối!");
    assert.strictEqual(parsed[1].lt, 2);
    assert.strictEqual(parsed[1].th, 4);
    assert.strictEqual(parsed[1].ngay, "10/07/2026");

    const gaClean = win.GDNN_LESSON_AI.synthesizeDeepLessonPlanOffline({
      lop: { id: "L_MAY", maLop: "MAAH.09.26", tenNgheVN: "May công nghiệp", diaDiem: "THÔN XUÂN PHONG NAM , XÃ AN HÒA, TỈNH GIA LAI", siSo: 23 },
      settings,
      sources: [
        { name: "Giáo trình may 2025_My-Kiều.docx", text: "III. Nội dung mô đun:\nBài 2: Vật liệu, thiết bị và dụng cụ ngành may\n2.1. Khái niệm:\n2.2. Đặc điểm cơ bản:\n- Thực hiện đúng các quy định về an toàn lao động trong sản xuất;\n- Khắc phục những sai hỏng thường gặp trên thiết bị may." },
        { name: "KẾ HOẠCH GIẢNG DẠY LƠP MAAH.09.26 60 ngày.xlsx", text: dirtyExcelPpct }
      ],
      moDun: "MĐ 01", so: "02",
      tenBai: "Bài 2: Vật liệu, thiết bị và dụng cụ ngành may | My | 2 | 1",
      lt: 2, th: 4, ngay: "Theo PPCT", formType: "tich_hop", includeCover: false, prevBaiFromCatalog: ""
    });
    assert(!gaClean.tenBai.includes("|"), "Tên bài giáo án không được chứa `|`!");
    assert.strictEqual(gaClean.baiHocTruoc, "Bài 1: Sơ lược về ngành may", "Tên bài học trước phải sạch 100%!");
    assert(!gaClean.ngayThucHien.includes("Theo PPCT"), "Ngày thực hiện không được có `Theo PPCT/2026`!");
    assert(!gaClean.mucTieuKienThuc.includes(":;") && !gaClean.mucTieuKienThuc.includes("Nội dung mô đun"), "Mục tiêu kiến thức không được có `:;` hay heading `Nội dung mô đun`!");
    assert(!gaClean.mucTieuKyNang.includes(";;") && !gaClean.mucTieuKyNang.includes(".;"), "Mục tiêu kỹ năng không được có `;;` hay `.;`!");
    const allStepText = gaClean.buocLenLop.map(b => b.chiTietNoiDung || "").join("\n");
    assert(!allStepText.includes(".docx") && !allStepText.includes(".xlsx") && !allStepText.includes("|"), "Nội dung các bước lên lớp không được chứa `.docx`, `.xlsx` hay `|`!");
    console.log("  [OK] v3.9.10: Giáo án đầu ra sạch 100% ký tự văn bản chuẩn (0 `|`, 0 `:;`/`.;`/`;;`, 0 `.docx/.xlsx`, 0 `Theo PPCT/2026`)!");
  }

  // [42] Kiểm thử v3.9.11: Đọc triệt để mọi biến thể file KHĐT .doc (HTML có UTF-8 BOM, MHTML quoted-printable, sớm nhắc PPCT & Tổng cộng) — KHÔNG BAO GIỜ 0 mô-đun!
  console.log("\n=== [42] Kiểm thử đọc KHĐT .doc (UTF-8 BOM HTML, MHTML, bảng tổng hợp) không bao giờ báo 0 mô-đun (v3.9.11) ===");
  {
    // 1. Chính file KHĐT `.doc` xuất từ app (UTF-8 BOM + HTML từ buildFile5TrainingPlanHtml!)
    const khHtml = win.GDNN_BOOKS.buildFile5TrainingPlanHtml(settings, y26.lopList[0]);
    const docWrapped = "\ufeff" + win.GDNN_DOCS.wrapWordDoc(khHtml, false);
    const encBytes = new TextEncoder().encode(docWrapped);
    const extractedTxt = win.GDNN_PPCT.extractBinaryDocText(encBytes.buffer);
    const parsedFromAppDoc = win.GDNN_PPCT.parseTrainingPlanText(extractedTxt, "3. KeHoach_DaoTao_Nghe Kỹ năng sử dụng CNTT cơ bản_Mã lớp TIAL.26.26.doc");
    assert(parsedFromAppDoc.modules.length === 5, `File KHĐT .doc xuất từ app phải đọc đủ 5 mô-đun (thực tế: ${parsedFromAppDoc.modules.length})!`);
    const hrs1 = win.GDNN_PPCT.calcProgramHoursForMode(parsedFromAppDoc.modules, "2gv_1ca_chia_md");
    assert(hrs1.studentHours === 325, `Tổng giờ 1 ca phải đúng 325h (thực tế: ${hrs1.studentHours}h)!`);

    // 2. File KHĐT có câu nhắc "theo Phân phối chương trình" ở đầu + bảng Tổng cộng phía trước bảng PPCT thật
    const trickyTxt = [
      "KẾ HOẠCH ĐÀO TẠO LỚP SƠ CẤP NGHỀ MAY CÔNG NGHIỆP",
      "Mã lớp: MAAH.09.26 — Thời gian: Từ ngày 10/07/2026 đến ngày 11/10/2026",
      "Ghi chú: Giảng dạy theo Phân phối chương trình đính kèm.",
      "Tổng cộng | 312",
      "DANH SÁCH GIÁO VIÊN GIẢNG DẠY",
      "1 | Nguyễn Thị Thanh My | 1990 | CĐ May | MĐ1: An toàn; MĐ2: Đường may; MĐ3: Sơ mi | 265",
      "2 | Nguyễn Dạ Quế Minh | 1990 | ĐH TT | MĐ4: Chân váy | 47",
      "Tổng cộng | 312",
      "PHÂN PHỐI CHƯƠNG TRÌNH ĐÀO TẠO",
      "I | Mô-đun 1 – An toàn lao động | 78 | 15 | 57 | 03 | 03",
      "1 | Bài 1: Sơ lược | 72 | 15 | 57",
      "- | Kiểm tra định kỳ số 1 | 01 | 01",
      "- | Kiểm tra định kỳ số 2 | 02 | 02",
      "- | Ôn tập, kiểm tra kết thúc mô đun | 03 | 03",
      "II | MĐ 02 | May cơ bản | 78 | 15 | 57 | 03 | 03",
      "1 | Bài 1: May thẳng | 72 | 15 | 57",
      "- | Kiểm tra định kỳ số 1 | 03 | 03",
      "- | Ôn tập, kiểm tra kết thúc mô đun | 03 | 03",
      "Tổng cộng | 156"
    ].join("\n");
    const parsedTricky = win.GDNN_PPCT.parseTrainingPlanText(trickyTxt, "KH_May.doc");
    assert.strictEqual(parsedTricky.modules.length, 2, "Phải vượt qua câu nhắc PPCT đầu trang để đọc đúng 2 Mô-đun (kể cả tiêu đề dấu `–` và tách cột `MĐ 02 | Tên`)!");
    assert.strictEqual(parsedTricky.gv1Full, "Nguyễn Thị Thanh My");
    assert.strictEqual(parsedTricky.gv2Full, "Nguyễn Dạ Quế Minh");

    // 3. File KHĐT chỉ nhận diện được tên nghề CNTT (thiếu bảng bài con) -> tự liên kết khung chuẩn 5 MĐ, không bao giờ ra 0 mô-đun!
    const shortKh = "KẾ HOẠCH ĐÀO TẠO\n1. Nghề đào tạo: Kỹ năng sử dụng công nghệ thông tin cơ bản\nMã lớp: TIAL.26.26\nThời gian: Từ ngày 27/09/2026 đến ngày 27/12/2026";
    const parsedShort = win.GDNN_PPCT.parseTrainingPlanText(shortKh, "3. KeHoach_DaoTao_TIAL.26.26.doc");
    assert.strictEqual(parsedShort.modules.length, 5, "File KHĐT thiếu bảng chi tiết vẫn phải tự liên kết đủ 5 MĐ chuẩn CNTT!");
    console.log("  [OK] v3.9.11: Đọc triệt để HTML-doc có BOM, MHTML, tiêu đề đa định dạng & fallback không bao giờ báo 0 mô-đun đạt 100%!");
  }

  // [43] Kiểm thử v3.9.12: Đọc chuẩn 100% file KHĐT 2 GV 2 ca song song (TIAL.12.26.doc) -> Mode 3, K.Nhi 291h + T.Nhi 274h = 565h, KTĐK = 13h/ca!
  console.log("\n=== [43] Kiểm thử KHĐT 2 GV 2 ca song song TIAL.12.26 (291h + 274h = 565h, KTĐK 13h/ca — v3.9.12) ===");
  {
    const tialRaw = [
      "KẾ HOẠCH ĐÀO TẠO LỚP SƠ CẤP NGHỀ KỸ NĂNG SỬ DỤNG CÔNG NGHỆ THÔNG TIN CƠ BẢN",
      "Mã lớp: TIAL.12.26 – Khóa: 01/2026",
      "Thời gian đào tạo: Từ ngày 01/8/2026 đến 01/11/2026",
      "Địa điểm: Thôn Hưng Nhơn, xã An Lão, tỉnh Gia Lai",
      "DANH SÁCH GIÁO VIÊN GIẢNG DẠY",
      "1 | Huỳnh Khánh Nhi | 1990 | Đại học phần mềm | -MĐ1: An toàn (Dạy LT+TH+KT = 47 giờ) | 356",
      "-MĐ2: Tìm hiểu CNTT (Dạy TH = 30 giờ)",
      "-MĐ3: Xử lý văn bản (Dạy LT+TH+KT = 107 giờ)",
      "-MĐ4: Trình chiếu cơ bản",
      "(Dạy LT+TH+KT = 47 giờ)",
      "-MĐ5: Internet (Dạy TH = 60 giờ)",
      "2 | Lê Thị Nhi | 1991 | ĐHSP Tin | -MĐ1: An toàn (Dạy TH = 30 giờ) | 274",
      "-MĐ2: Tìm hiểu CNTT (Dạy LT+TH+KT = 47 giờ)",
      "-MĐ3: Xử lý văn bản (Dạy TH = 90 giờ)",
      "-MĐ4: Trình chiếu cơ bản",
      "(Dạy TH = 30 giờ)",
      "-MĐ5: Internet",
      "(Dạy LT+TH+KT = 77 giờ)",
      "Tổng cộng | 630",
      "PHÂN PHỐI CHƯƠNG TRÌNH ĐÀO TẠO",
      "TT | Nội dung | Tổng số tiết | Lý thuyết | Thực hành (N1) | Thực hành (N2) | Ôn tập, kiểm tra KTMĐ",
      "I | Mô đun 1: AN TOÀN LAO ĐỘNG, AN NINH MẠNG | 77 | 15 | 30 | 30 | 02",
      "1 | Bài 1: An toàn lao động | 20 | 04 | 08 | 08",
      "2 | Bài 2: An ninh mạng | 20 | 04 | 08 | 08",
      "- | Kiểm tra định kỳ số 1 | 02 | 01 | 01",
      "3 | Bài 3: An toàn thông tin | 13 | 03 | 05 | 05",
      "4 | Bài 4: Pháp luật CNTT | 18 | 04 | 07 | 07",
      "- | Kiểm tra định kỳ số 2 | 02 | 01 | 01",
      "- | Ôn tập, Kiểm tra kết thúc mô đun | 02 | 02",
      "IV | Mô đun 4: SỬ DỤNG TRÌNH CHIẾU CƠ BẢN | 77 | 15 | 30 | 30 | 02",
      "1 | Bài 1: Thuyết trình | 04 | 02 | 01 | 01",
      "2 | Bài 2: PowerPoint | 17 | 03 | 07 | 07",
      "3 | Bài 3: Nội dung | 24 | 04 | 10 | 10",
      "- | Kiểm định kỳ tra số 1 | 02 | 01 | 01",
      "4 | Bài 4: Biểu đồ | 10 | 02 | 04 | 04",
      "5 | Bài 5: Đồ họa | 10 | 02 | 04 | 04",
      "6 | Bài 6: Trình chiếu | 06 | 02 | 02 | 02",
      "- | Kiểm tra định kỳ số 2 | 02 | 01 | 01",
      "- | Ôn tập Kiểm tra kết thúc mô đun | 02 | 02",
      "Tổng cộng | 154"
    ].join("\n");
    const parsedTial = win.GDNN_PPCT.parseTrainingPlanText(tialRaw, "3. KeHoach_DaoTao_TIAL.12.26.doc");
    assert.strictEqual(parsedTial.detectedMode, "2gv_2ca_song_song", "Phải tự nhận diện đúng Mô hình 3 (2 GV 2 ca song song)!");
    assert.strictEqual(parsedTial.gv1Full, "Huỳnh Khánh Nhi");
    assert.strictEqual(parsedTial.gv2Full, "Lê Thị Nhi");
    assert.strictEqual(parsedTial.moduleGvMap.MĐ01, "N1", "MĐ01 phải thuộc GV1 (K.Nhi)!");
    assert.strictEqual(parsedTial.moduleGvMap.MĐ02, "N2", "MĐ02 phải thuộc GV2 (T.Nhi)!");
    assert.strictEqual(parsedTial.moduleGvMap.MĐ03, "N1", "MĐ03 phải thuộc GV1 (K.Nhi)!");
    assert.strictEqual(parsedTial.moduleGvMap.MĐ04, "N1", "MĐ04 (dòng xuống hàng) phải thuộc GV1 (K.Nhi)!");
    assert.strictEqual(parsedTial.moduleGvMap.MĐ05, "N2", "MĐ05 (dòng xuống hàng) phải thuộc GV2 (T.Nhi)!");
    assert.strictEqual(parsedTial.modules[0].declaredKT, 0, "Bảng 2 ca N1/N2 không được nhận nhầm TH_N2 = 30 thành KTĐK!");
    const m4Kt = parsedTial.modules[1].items.filter(x => x.ktdk > 0).reduce((s, x) => s + x.ktdk, 0);
    assert.strictEqual(m4Kt, 2, "MĐ04 phải nhận diện đủ cả 'Kiểm định kỳ tra số 1' + KTĐK số 2 = 2h/ca!");
    console.log("  [OK] v3.9.12: Đọc chuẩn 2 GV 2 ca song song (đủ 2 GV, đúng 565h, 0 lỗi thổi phồng KTĐK) đạt 100%!");
  }

  // [44] Kiểm thử v3.9.13: Bộ Nguyên Tắc Cứng (TT 05/2026) trên 7 ngành nghề thực tế, đủ 5 mô hình (a-e) & Trường hợp F (1 GV dạy song song 2 lớp TRAH.16 & TRAH.17)
  console.log("\n=== [44] Kiểm thử 7 nghề thực tế, 5 mô hình (a–e) & Trường hợp F song song 2 lớp (v3.9.13) ===");
  {
    assert.strictEqual(Object.keys(win.GDNN_PPCT.VOCATION_PRESETS).length, 8, "Phải có đủ 8 khung nghề chuẩn thực tế!");
    // 1. Kiểm thử Trường hợp F: Cô Nguyễn Thị Thanh My dạy song song TRAH.16.26 (310h) và TRAH.17.26 (MĐ3+MĐ4 = 155h)
    const yPar = { ppctList: [] };
    const p16 = win.GDNN_PPCT.generatePpctSchedule({
      maLop: "TRAH.16.26", tenNghe: "Trồng rau an toàn", diaDiem: "Thôn Long Hòa, xã An Hòa",
      tuNgay: "2026-08-17", denNgay: "2026-12-06", totalDays: 60, mode: "1gv_1ca",
      gv1Full: "Nguyễn Thị Thanh My", modules: win.GDNN_PPCT.BUILTIN_RAU_MODULES,
      parallelTwoClassesMode: true
    }, yPar);
    assert.strictEqual(p16.totalDays, 60);
    assert.strictEqual(p16.totals.total, 310);
    assert(!p16.rows.some(r => !r.isModuleHeader && r.dateIso === "2026-11-24"), "Phải né ngày lễ Gia Lai 24/11/2026!");
    yPar.ppctList.push(p16);

    const p17 = win.GDNN_PPCT.generatePpctSchedule({
      maLop: "TRAH.17.26", tenNghe: "Trồng rau an toàn", diaDiem: "Thôn Xuân Phong Nam, xã An Hòa",
      tuNgay: "2026-08-17", denNgay: "2026-12-13", totalDays: 60, mode: "2gv_1ca_chia_md",
      gv1Full: "Trần Công Minh", gv2Full: "Nguyễn Thị Thanh My",
      modules: win.GDNN_PPCT.BUILTIN_RAU_MODULES,
      moduleGvMap: { MĐ01: "N1", MĐ02: "N1", MĐ03: "N2", MĐ04: "N2" },
      parallelClassIds: [p16.id], parallelTwoClassesMode: true
    }, yPar);
    assert.strictEqual(p17.totalDays, 60);
    assert.strictEqual(p17.totals.total, 310);
    assert.strictEqual(p17.teacherHours.gv1, 155);
    assert.strictEqual(p17.teacherHours.gv2, 155);
    assert.strictEqual(p17.tt05Audit.compliant, true, "Cộng gộp 2 lớp song song phải tuân thủ tuyệt đối <=40h/tuần theo TT 05/2026!");

    // 2. Kiểm thử đọc KHĐT không có chữ "Bài" (TNAL.01.26) & STT 01 + gộp MĐ1,2,3,4 (TBAL.15.25)
    const tnalSample = [
      "KẾ HOẠCH ĐÀO TẠO LỚP SƠ CẤP NGHỀ TRỒNG VÀ NHÂN GIỐNG NẤM",
      "Mã lớp: TNAL.01.26 — Thời gian: Từ ngày 09/5/2026 đến 09/8/2026",
      "DANH SÁCH GIÁO VIÊN",
      "01 | Tăng Thị Thu Vân | 1989 | Kỹ sư Nông học | MĐ1,2,3,4 | 310",
      "PHÂN PHỐI CHƯƠNG TRÌNH ĐÀO TẠO",
      "TT | Nội dung | Tổng số giờ | Lý thuyết | Thực hành | Kiểm tra định kỳ | Ôn, KTKTMĐ",
      "I | MĐ 01. An toàn lao động, khởi nghiệp kinh doanh | 47 | 15 | 28 | 02 | 02",
      "1 | An toàn lao động trong trồng và nhân giống nấm | 06 | 04 | 02",
      "2 | Sơ cấp cứu một số tai nạn thường gặp | 11 | 03 | 08",
      "- | Kiểm tra định kỳ số 1 | 01 | 01",
      "3 | Khái quát về khởi nghiệp kinh doanh | 08 | 04 | 04",
      "4 | Tổ chức, xây dựng kế hoạch kinh doanh | 18 | 04 | 14",
      "- | Kiểm tra định kỳ số 2 | 01 | 01",
      "- | Ôn tập, kiểm tra kết thúc mô đun | 02 | 02",
      "Tổng cộng | 47 | 15 | 28 | 02 | 02"
    ].join("\n");
    const parsedTnal = win.GDNN_PPCT.parseTrainingPlanText(tnalSample, "3. Ke hoach dao tao_Lop TNAL.01.26.pdf");
    assert.strictEqual(parsedTnal.gv1Full, "Tăng Thị Thu Vân");
    assert.strictEqual(parsedTnal.modules.length, 1);
    assert.strictEqual(parsedTnal.modules[0].items.length, 7, "Phải bóc đủ 7 mục của MĐ01 kể cả khi tên bài không có chữ 'Bài'!");
    console.log("  [OK] v3.9.13: Đủ 7 nghề thực tế, 5 mô hình (a–e), Trường hợp F song song 2 lớp (TT 05/2026) & parser đa định dạng đạt 100%!");
  }

  // [45] Kiểm thử v3.9.14: Lớp NLAV.23.26 (Nuôi lợn rừng — 5 MĐ • 568h • Mô hình d: 2 GV 2 ca độc lập MĐ, bảng 6 cột, bỏ qua dòng Chủ nhiệm lớp & sửa trùng KTĐK số 1!)
  console.log("\n=== [45] Kiểm thử NLAV.23.26 (Bảng 6 cột 2 ca + KTĐK, bỏ qua dòng Chủ nhiệm, 353h + 215h = 568h — v3.9.14) ===");
  {
    const nlavTxt = [
      "KẾ HOẠCH ĐÀO TẠO LỚP SƠ CẤP NGHỀ NUÔI LỢN RỪNG, LỢN NUÔI THẢ",
      "Mã lớp: NLAV.23.26 - Khóa: 02/2026",
      "Thời gian đào tạo: Từ ngày 18/9/2026 đến 20/12/2026",
      "DANH SÁCH GIÁO VIÊN GIẢNG DẠY, CHỦ NHIỆM",
      "1",
      "| Trần Thị Huệ | 1995 | Bác sĩ Thú y | - MĐ 1: An toàn lao động | 77",
      "- MĐ 2: Chuẩn bị điều kiện | 77",
      "- MĐ 3: Nuôi dưỡng | 199",
      "Cộng | 353",
      "2 | Dường Minh Tín | 1980 | Kỹ sư | - MĐ 4: Phòng trị bệnh | 138",
      "- MĐ 5: Tiêu thụ sản phẩm | 77",
      "Cộng | 215",
      "3 | Nguyễn Thanh Kiều | 1990 | CĐ May | Chủ nhiệm lớp | 113",
      "Tổng cộng | 681",
      "PHÂN PHỐI CHƯƠNG TRÌNH ĐÀO TẠO",
      "TT | Tên môn học, mô đun | Tổng số giờ | Lý thuyết | Thực Hành N1 | Thực Hành N2 | Kiểm tra định kỳ | Ôn, KTKTMĐ",
      "| I | Mô đun 1:",
      "An toàn lao động | 77 | 15 | 28 | 28 | 04 | 02",
      "1 | Bài 1. An toàn lao động | 22 | 4 | 9 | 9",
      "2 | Bài 2. Vệ sinh chuồng trại | 23 | 5 | 9 | 9",
      "- | Kiểm tra định kỳ số 1 | 02 | 02",
      "3 | Bài 3. Cố định lợn an toàn | 26 | 6 | 10 | 10",
      "- | Kiểm tra định kỳ số 1 | 02 | 02",
      "- | Ôn tập, kiểm tra kết thúc MĐ1 | 02 | 02",
      "Tổng cộng | 77 | 15 | 28 | 28 | 04 | 02"
    ].join("\n");
    const pNl = win.GDNN_PPCT.parseTrainingPlanText(nlavTxt, "3. KeHoachDaoTaoNghe_NuoiLonRung_LopNLAV.23.26.doc");
    assert.strictEqual(pNl.gv1Full, "Trần Thị Huệ", "Phải ghép được dòng '1\\n| Trần Thị Huệ'!");
    assert.strictEqual(pNl.gv2Full, "Dường Minh Tín");
    assert.strictEqual(pNl.detectedMode, "2gv_2ca_chia_md", "Phải nhận diện đúng Mô hình d (2 GV 2 ca độc lập MĐ)!");
    assert.strictEqual(pNl.modules.length, 1);
    const kts = pNl.modules[0].items.filter(x => x.ktdk > 0);
    assert.strictEqual(kts.length, 2, "Phải tự nâng dòng trùng 'Kiểm tra định kỳ số 1' lần 2 thành 'số 2'!");
    const h2 = win.GDNN_PPCT.calcProgramHoursForMode(pNl.modules, "2gv_2ca_chia_md");
    assert.strictEqual(h2.teacherHours, 77, "Tổng MĐ1 2 ca phải khớp đúng 77h!");

    // Chạy full 5 mô-đun NLAV.23.26 từ preset chuẩn
    const fullNl = win.GDNN_PPCT.generatePpctSchedule({
      maLop: "NLAV.23.26", tenNghe: "Nuôi lợn rừng, lợn nuôi thả", tuNgay: "2026-09-18", denNgay: "2026-12-20", totalDays: 60,
      mode: "2gv_2ca_chia_md", gv1Full: "Trần Thị Huệ", gv2Full: "Dường Minh Tín",
      modules: win.GDNN_PPCT.BUILTIN_LON_MODULES, moduleGvMap: { MĐ01: "N1", MĐ02: "N1", MĐ03: "N1", MĐ04: "N2", MĐ05: "N2" }
    }, { ppctList: [] });
    assert.strictEqual(fullNl.totals.total, 568, "NLAV.23.26 phải khớp chính xác 568 giờ!");
    assert.strictEqual(fullNl.teacherHours.gv1, 353, "GV1 (Huệ) phải đúng 353h!");
    assert.strictEqual(fullNl.teacherHours.gv2, 215, "GV2 (Tín) phải đúng 215h!");
    console.log("  [OK] v3.9.14: Đọc & lập PPCT lớp Nuôi lợn rừng NLAV.23.26 (568h = 353h + 215h, bảng 6 cột, bỏ dòng Chủ nhiệm) đạt 100%!");
  }

  // [46] Kiểm thử v3.9.15: Xuất song song Form chuẩn 1 ca (12 cột A-L) & Form chuẩn 2 ca (15 cột A-O) tự động theo số ca của 5 mô hình (a-e)
  console.log("\n=== [46] Kiểm thử xuất tự động Form chuẩn 1 ca (12 cột) & Form chuẩn 2 ca (15 cột) (v3.9.15) ===");
  {
    const p1ca = win.GDNN_PPCT.generatePpctSchedule({
      maLop: "TIAT.26.26", tenNghe: "Kỹ năng sử dụng CNTT cơ bản", diaDiem: "Thôn Hòn Chiêng, xã An Toàn",
      tuNgay: "2026-09-27", denNgay: "2026-12-27", totalDays: 60, mode: "2gv_1ca_chia_md",
      gv1Full: "Huỳnh Khánh Nhi", gv2Full: "Lê Thị Nhi",
      modules: win.GDNN_PPCT.BUILTIN_CNTT_MODULES,
      moduleGvMap: { MĐ01: "N2", MĐ02: "N2", MĐ03: "N1", MĐ04: "N2", MĐ05: "N1" }
    }, { ppctList: [] });
    const auto1 = await win.GDNN_PPCT.buildPpctExcelAuto(settings, p1ca, "auto");
    assert.strictEqual(auto1.cols, 12, "Mô hình 1 ca (a,b,c) phải tự động xuất Form chuẩn 1 ca (12 cột)!");
    assert(auto1.blob && auto1.blob.size > 4000, "File Excel 12 cột phải > 4KB!");
    const html1 = win.GDNN_PPCT.renderPpctPreviewHtml(settings, p1ca);
    assert(html1.includes("Form chuẩn 1 ca - 12 cột") && !html1.includes("<th>N2</th>"), "Xem trước 1 ca phải dùng bảng 12 cột gọn sạch!");

    const p2ca = win.GDNN_PPCT.generatePpctSchedule({
      maLop: "TIAL.12.26", tenNghe: "Kỹ năng sử dụng CNTT cơ bản", diaDiem: "Thôn Hưng Nhơn, xã An Lão",
      tuNgay: "2026-08-01", denNgay: "2026-11-01", totalDays: 60, mode: "2gv_2ca_song_song",
      gv1Full: "Huỳnh Khánh Nhi", gv2Full: "Lê Thị Nhi",
      modules: win.GDNN_PPCT.BUILTIN_CNTT_MODULES,
      moduleGvMap: { MĐ01: "N1", MĐ02: "N2", MĐ03: "N1", MĐ04: "N1", MĐ05: "N2" }
    }, { ppctList: [] });
    const auto2 = await win.GDNN_PPCT.buildPpctExcelAuto(settings, p2ca, "auto");
    assert.strictEqual(auto2.cols, 15, "Mô hình 2 ca (d,e) phải tự động xuất Form chuẩn 2 ca (15 cột)!");
    assert(auto2.blob && auto2.blob.size > 4500, "File Excel 15 cột phải > 4.5KB!");
    console.log("  [OK] v3.9.15: Xuất tự động Form chuẩn 1 ca (12 cột) & Form chuẩn 2 ca (15 cột) đạt 100%!");
  }

  // [47] Kiểm thử v3.9.16: Đồng bộ 2 chiều Supabase theo từng bản ghi (không ghi đè bài GV khác) + Xoay vòng 3 API Key + Token Link 15 máy
  console.log("\n=== [47] Kiểm thử Đồng bộ 2 chiều Supabase theo từng dòng & Xoay vòng 3 API Key (v3.9.16) ===");
  {
    assert(win.GDNN_CLOUD.SUPABASE_SQL_SCHEMA.includes("gdnn_users") && win.GDNN_CLOUD.SUPABASE_SQL_SCHEMA.includes("gdnn_records"), "Phải có đủ lệnh SQL tạo 3 bảng Supabase!");
    const pool = win.GDNN_CLOUD.getApiKeyPool({
      geminiApiKey: "AIzaSyTestKeyOne123456789",
      geminiApiKey2: "gsk_TestGroqKeyTwo123456789",
      geminiApiKey3: "AIzaSyTestKeyThree12345678"
    });
    assert.strictEqual(pool.length, 3, "Phải nhận đủ 3 API Key xoay vòng!");
    assert.strictEqual(pool[0].provider, "gemini");
    assert.strictEqual(pool[1].provider, "groq");

    const stateA = JSON.parse(JSON.stringify(state));
    const stateB = JSON.parse(JSON.stringify(state));
    stateA.years[0].lopList.push({ id: "LOP_GV_A", maLop: "MAAH.01.26", tenNgheVN: "May công nghiệp", _updatedAt: "2026-10-01T08:00:00.000Z" });
    stateB.years[0].lopList.push({ id: "LOP_GV_B", maLop: "ĐIAL.02.26", tenNgheVN: "Điện dân dụng", _updatedAt: "2026-10-01T08:05:00.000Z" });
    const rowsFromB = win.GDNN_CLOUD.extractLocalRows(stateB, "gv_b");
    const mergeRes = win.GDNN_CLOUD.mergeRemoteRowsIntoState(stateA, rowsFromB);
    assert(mergeRes.pulledNew >= 1, "Phải kéo được lớp mới của GV B vào máy GV A!");
    assert(stateA.years[0].lopList.some(l => l.id === "LOP_GV_A"), "Lớp của GV A phải được giữ nguyên!");
    assert(stateA.years[0].lopList.some(l => l.id === "LOP_GV_B"), "Lớp của GV B phải xuất hiện song song!");

    const tok = win.GDNN_CLOUD.encodeCloudConfigToken("https://demo123.supabase.co/", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9");
    const dec = win.GDNN_CLOUD.decodeCloudConfigToken(tok);
    assert.strictEqual(dec.url, "https://demo123.supabase.co");
    assert.strictEqual(dec.anonKey, "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9");
    console.log("  [OK] v3.9.16: Gộp 2 chiều không ghi đè + Xoay vòng 3 API Key + Link cấu hình 15 máy đạt 100%!");
  }

  console.log("\n======================================================================");
  console.log(`TỔNG KẾT CI TEST: ${results.filter(r => r.ok).length}/${results.length} PASS | ${failed} FAIL`);
  console.log("======================================================================");
  if (failed > 0) process.exit(1);
})();
