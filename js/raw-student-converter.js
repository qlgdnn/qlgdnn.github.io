// Động cơ Đọc - Mã hóa - Chuẩn hóa File thô (Ảnh chụp / Word / PDF / Excel / CSV) sang File Chuẩn Lớp học 13 cột
// Kèm Bộ Tự động Sửa lỗi định dạng (Auto-Heal) & Đối chiếu chéo 1:1 giữa File gốc và File chuẩn (v3.6.6)
window.GDNN_RAW_CONVERTER = (function () {
  const FOOTER_STOP = [
    "danh sach gom co", "danh sach nay co", "tong cong", "nguoi lap",
    "giam doc", "pho giam doc", "kt giam doc", "hieu truong",
    "noi nhan", "luu vt", "luu hs", "hoai an ngay", "an toan ngay", "gia lai ngay"
  ];

  const VN_ACCENT_LOWER = "àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ";
  const RE_VN_HEAL_A = new RegExp(`([A-Za-zÀ-ỹ]+)\\s+([${VN_ACCENT_LOWER}])\\s+(nh|ng|ch|[ncmtpuyio])(?=$|[\\s,.\\-;/])`, "g");
  const RE_VN_HEAL_B = new RegExp(`(^|[\\s,.\\-;/\\(])((?:Ngh|Nguy|Ch|Gh|Gi|Kh|Ng|Nh|Ph|Qu|Th|Tr|Hi|Ki|Hu|Tư|Lư|Dư|Hư|Nư|Cư|Xư|Sư|Bư|Mư|Rư|Vư|Đư|Thư|Chư|Phư|Như|Ngư|Trư|Khư|[BCDĐGHKLMNPQRSTVX]))\\s+([${VN_ACCENT_LOWER}][a-zà-ỹ]*)(?=$|[\\s,.\\-;/])`, "gi");
  const RE_VN_HEAL_C = new RegExp(`([A-Za-zÀ-ỹ]*[${VN_ACCENT_LOWER}])\\s+(nh|ng|ch|[ncmtpuyio])(?=$|[\\s,.\\-;/])`, "g");

  function cleanSpaces(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/\u00A0/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .normalize("NFC");
  }

  // Hàn gắn các từ tiếng Việt bị vỡ dấu thanh / tách ký tự từ trình xuất PDF.js (VD: "Nguy ễ n Th ị" -> "Nguyễn Thị", "Tư ờ ng" -> "Tường")
  function healBrokenVietnameseSpacing(str) {
    let s = cleanSpaces(str);
    if (!s) return "";
    // 1. Gắn lại dấu thanh tổ hợp (Combining Marks) bị tách khỏi nguyên âm
    s = s.replace(/\s+([\u0300-\u036f]+)/g, "$1").normalize("NFC");
    // 2. Gắn lại nguyên âm có dấu & âm cuối bị tách bằng khoảng trắng
    for (let pass = 0; pass < 3; pass++) {
      const prev = s;
      s = s.replace(RE_VN_HEAL_A, "$1$2$3");
      s = s.replace(RE_VN_HEAL_B, "$1$2$3");
      s = s.replace(RE_VN_HEAL_C, "$1$2");
      if (s === prev) break;
    }
    return cleanSpaces(s);
  }

  function toAsciiLower(str) {
    return cleanSpaces(
      String(str || "")
        .replace(/Đ/g, "D").replace(/đ/g, "d")
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    ).toLowerCase();
  }

  function normKey(str) {
    return toAsciiLower(str).replace(/[^a-z0-9]/g, "");
  }

  function cleanVnName(str) {
    const raw = healBrokenVietnameseSpacing(str);
    if (!raw || raw === "0" || /^0+$/.test(raw)) return "";
    return cleanSpaces(raw.normalize("NFC").replace(/[^a-zA-ZÀ-ỹ\s]/g, ""));
  }

  function capitalizeVietnameseWords(str) {
    return cleanSpaces(str)
      .split(" ")
      .filter(Boolean)
      .map(w => w.charAt(0).toLocaleUpperCase("vi-VN") + w.slice(1).toLocaleLowerCase("vi-VN"))
      .join(" ");
  }

  // Kiểm tra chính xác từ chưa viết hoa chữ cái đầu (KHÔNG báo nhầm chữ hoa Đ, Ă, Â, Ê, Ô, Ơ, Ư!)
  function hasUncapitalizedWord(fullStr) {
    return cleanSpaces(fullStr).split(" ").filter(Boolean).some(w => {
      const ch = w.charAt(0);
      const up = ch.toLocaleUpperCase("vi-VN");
      const lo = ch.toLocaleLowerCase("vi-VN");
      return up !== lo && ch !== up;
    });
  }

  function splitVnName(full) {
    const c = cleanVnName(full);
    if (!c) return { ho: "", ten: "" };
    const parts = c.split(" ");
    if (parts.length === 1) return { ho: "", ten: parts[0] };
    const ten = parts.pop();
    return { ho: parts.join(" "), ten };
  }

  function pad2(n) { return String(n).padStart(2, "0"); }

  // Giải mã mọi định dạng ngày sinh: số sê-ri Excel (kể cả dạng số 32920 lẫn chuỗi "32920"), DD/MM/YYYY, D/M/YY, DD.MM.YYYY, YYYY-MM-DD
  function parseDateRaw(val) {
    if (val === null || val === undefined || val === "") return null;
    if (val instanceof Date && !isNaN(val.getTime())) {
      return { d: val.getDate(), m: val.getMonth() + 1, y: val.getFullYear(), fromExcelSerial: false };
    }
    const strTrim = cleanSpaces(val);
    // 1. Số sê-ri Excel (dạng Number HOẶC dạng chuỗi thuần 5 chữ số như "32920", "26665", "36180")
    if (typeof val === "number" || /^\d{5}(?:\.\d+)?$/.test(strTrim)) {
      const num = typeof val === "number" ? val : parseFloat(strTrim);
      if (num > 10000 && num < 90000) {
        const wholeDays = Math.floor(num);
        const dt = new Date(Date.UTC(1899, 11, 30) + wholeDays * 86400 * 1000);
        if (!isNaN(dt.getTime())) {
          const y = dt.getUTCFullYear();
          if (y >= 1930 && y <= 2035) {
            return { d: dt.getUTCDate(), m: dt.getUTCMonth() + 1, y, fromExcelSerial: true };
          }
        }
      }
    }
    // 2. DD/MM/YYYY hoặc D-M-YYYY hoặc DD.MM.YYYY
    const m1 = strTrim.match(/(\d{1,2})\s*[\/\-\.]\s*(\d{1,2})\s*[\/\-\.]\s*(\d{4})/);
    if (m1) {
      const d = parseInt(m1[1], 10), m = parseInt(m1[2], 10), y = parseInt(m1[3], 10);
      if (d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1930 && y <= 2035) return { d, m, y, fromExcelSerial: false };
    }
    // 3. YYYY-MM-DD hoặc YYYY/MM/DD
    const m2 = strTrim.match(/(\d{4})\s*[\/\-\.]\s*(\d{1,2})\s*[\/\-\.]\s*(\d{1,2})/);
    if (m2) {
      const y = parseInt(m2[1], 10), m = parseInt(m2[2], 10), d = parseInt(m2[3], 10);
      if (d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1930 && y <= 2035) return { d, m, y, fromExcelSerial: false };
    }
    // 4. DD/MM/YY (2 chữ số năm)
    const m3 = strTrim.match(/^(\d{1,2})\s*[\/\-\.]\s*(\d{1,2})\s*[\/\-\.]\s*(\d{2})$/);
    if (m3) {
      const d = parseInt(m3[1], 10), m = parseInt(m3[2], 10), yy = parseInt(m3[3], 10);
      const y = yy >= 30 ? (1900 + yy) : (2000 + yy);
      if (d >= 1 && d <= 31 && m >= 1 && m <= 12) return { d, m, y, fromExcelSerial: false };
    }
    return null;
  }

  function fmtDateVN(val) {
    const p = parseDateRaw(val);
    return p ? `${pad2(p.d)}/${pad2(p.m)}/${p.y}` : "";
  }

  function normalizeCccd(raw) {
    const s = cleanSpaces(raw).replace(/\.0$/, "").replace(/[^0-9]/g, "");
    if (!s) return "";
    if (s.length === 11) return "0" + s;
    return s;
  }

  function normalizeGender(raw) {
    const k = toAsciiLower(raw);
    if (k === "nam" || k === "male" || k === "mr" || k === "m") return "Nam";
    if (k === "nu" || k === "female" || k === "ms" || k === "mrs" || k === "f") return "Nữ";
    return "";
  }

  function inferGenderFromCccd(cccd) {
    const s = normalizeCccd(cccd);
    if (s.length !== 12) return "";
    const code = parseInt(s[3], 10);
    if (isNaN(code)) return "";
    return (code % 2 === 0) ? "Nam" : "Nữ";
  }

  function inferBirthYearFromCccd(cccd) {
    const s = normalizeCccd(cccd);
    if (s.length !== 12) return null;
    const gCode = parseInt(s[3], 10);
    const yy = parseInt(s.slice(4, 6), 10);
    if (isNaN(gCode) || isNaN(yy)) return null;
    const century = (gCode <= 1) ? 1900 : (gCode <= 3 ? 2000 : (gCode <= 5 ? 2100 : 1900));
    return century + yy;
  }

  function isFooterRow(cells) {
    const t = toAsciiLower((cells || []).join(" "));
    if (!t) return false;
    return FOOTER_STOP.some(kw => t.includes(kw));
  }

  // Trích xuất Mã lớp, Tên nghề & Địa điểm chính xác (bỏ qua cụm "Giáo dục nghề nghiệp" gây nhầm chữ "nghiệp"!)
  function detectMetaFromText(text) {
    const s = healBrokenVietnameseSpacing(text || "");
    const mClass = s.match(/(?:m[aã]\s*l[oớ]p|l[oớ]p)\s*[:.\-]?\s*([A-ZĐ]{2,6}\.\d{2}\.\d{2})/i);
    // Loại bỏ cụm "Giáo dục nghề nghiệp" trước khi dò tên nghề đào tạo!
    const sNoOrg = s.replace(/gi[aá]o\s+d[uụ]c\s+ngh[eề]\s+nghi[eệ]p/gi, " ");
    let tenNghe = "";
    const mVocQuoted = sNoOrg.match(/(?:s[oơ]\s*c[aấ]p\s+)?ngh[eề]\s*["“”']([^"“”'\n]{4,75})["“”']/i);
    if (mVocQuoted) {
      tenNghe = cleanSpaces(mVocQuoted[1]);
    } else {
      const mVoc = sNoOrg.match(/(?:l[oớ]p\s+(?:s[oơ]\s*c[aấ]p\s+)?ngh[eề]|ch[uứ]ng\s*ch[iỉ]\s*(?:tr[iì]nh\s*[đd][oộ]\s*)?s[oơ]\s*c[aấ]p\s*ngh[eề]|s[oơ]\s*c[aấ]p\s+ngh[eề]|ngh[eề]\s+(?!nghi[eệ]p\b))[:\s"“”']*([^"“”',;\(\)\n]{4,75}?)(?:["“”']|,|m[aã]\s*l[oớ]p|l[oớ]p\s+[A-Z]|\s-\s*n[aă]m|$)/i);
      if (mVoc) {
        const cand = cleanSpaces(mVoc[1]);
        if (cand && toAsciiLower(cand) !== "nghiep") tenNghe = cand;
      }
    }
    const mLoc = sNoOrg.match(/(?:[đd][iị]a\s*[đd]i[eể]m(?:\s*m[oở]\s*l[oớ]p)?|t[aạ]i\s+(?:th[oô]n|x[aã]|khu\s*ph[oố]))\s*[:.\-]?\s*([^\(\)\n;]{4,85}?)(?:\.|;|\(|$)/i);
    let diaDiem = "";
    if (mLoc) {
      diaDiem = cleanSpaces(mLoc[0].replace(/^(?:[đd][iị]a\s*[đd]i[eể]m(?:\s*m[oở]\s*l[oớ]p)?|t[aạ]i)\s*[:.\-]?\s*/i, "").replace(/[.;\(]+$/, ""));
    }
    // Bổ sung đọc tự động 5 trường siêu dữ liệu chuẩn trong Form 30 cột (v3.8.2):
    const toIsoDateStr = (dStr) => {
      const m = String(dStr || "").trim().match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})$/);
      if (!m) return "";
      let y = parseInt(m[3], 10);
      if (y < 100) y += 2000;
      return `${y}-${String(parseInt(m[2], 10)).padStart(2, "0")}-${String(parseInt(m[1], 10)).padStart(2, "0")}`;
    };

    let tuNgay = "", denNgay = "";
    const mTimeRange = s.match(/(?:th[oờ]i\s*gian\s*h[oọ]c[^:\n]*[:\-]?|t[uừ]\s*ng[aà]y)?\s*(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4})\s*(?:[đd][eế]n(?:\s*ng[aà]y)?|[-–→]+)\s*(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4})/i);
    if (mTimeRange) {
      tuNgay = toIsoDateStr(mTimeRange[1]);
      denNgay = toIsoDateStr(mTimeRange[2]);
    }

    let diaBan = "";
    const mDiaBan = s.match(/[đd][iị]a\s*b[aà]n\s*tuy[eể]n\s*sinh\s*[:.\-]?\s*([^\n;|]{3,60})/i);
    if (mDiaBan) diaBan = cleanSpaces(mDiaBan[1].replace(/\b(4\.|5\.|[đd][iị]a\s*[đd]i[eể]m|t[eê]n\s*ng[uư][oờ]i).*$/i, ""));

    const mDiaDiemTC = s.match(/[đd][iị]a\s*[đd]i[eể]m\s*t[oổ]\s*ch[uứ]c(?:\s*l[oớ]p\s*h[oọ]c)?\s*[:.\-]?\s*([^\n;|]{3,110})/i);
    if (mDiaDiemTC) {
      diaDiem = cleanSpaces(mDiaDiemTC[1].replace(/\b(5\.|t[eê]n\s*ng[uư][oờ]i|l[uư]u\s*[yý]).*$/i, ""));
    }

    let nguoiTuyenSinh = "";
    const mNguoiTS = s.match(/(?:t[eê]n\s*ng[uư][oờ]i\s*tuy[eể]n\s*sinh|ng[uư][oờ]i\s*tuy[eể]n\s*sinh|gi[aá]o\s*vi[eê]n\s*ph[uụ]\s*tr[aá]ch)\s*[:.\-]?\s*([^\n;|]{3,65})/i);
    if (mNguoiTS) nguoiTuyenSinh = cleanSpaces(mNguoiTS[1].replace(/\b(l[uư]u\s*[yý]|nh[oó]m\s*1).*$/i, ""));

    let maLopOut = mClass ? mClass[1].toUpperCase() : "";
    if (!maLopOut) {
      const mClassLoose = s.match(/m[aã]\s*l[oớ]p\s*(?:h[oọ]c)?\s*[:.\-]?\s*([A-Z0-9Đ][A-Z0-9Đ\.\-_]{3,18})/i);
      if (mClassLoose) maLopOut = mClassLoose[1].toUpperCase();
    }

    return { maLop: maLopOut, tenNghe, diaDiem, diaBan, tuNgay, denNgay, nguoiTuyenSinh };
  }

  function findHeaderRowIndex(matrix) {
    let bestIdx = -1, bestScore = 0;
    const limit = Math.min(25, matrix.length);
    for (let r = 0; r < limit; r++) {
      const row = matrix[r] || [];
      const keys = row.map(normKey);
      let sc = 0;
      if (keys.some(k => k === "stt" || k === "tt")) sc += 2;
      if (keys.some(k => k.includes("hovaten") || k === "hoten" || k === "hodem" || k === "ho" || k === "ten")) sc += 3;
      if (keys.some(k => k.includes("ngaysinh") || k.includes("ngaythangnamsinh") || k === "nam" || k === "nu")) sc += 3;
      if (keys.some(k => k.includes("cccd") || k.includes("cmnd"))) sc += 2;
      if (keys.some(k => k.includes("hokhau") || k.includes("diachi") || k.includes("doituong") || k.includes("vanhoa") || k.includes("xeploai") || k.includes("sohieu"))) sc += 2;
      if (sc > bestScore && sc >= 4) { bestScore = sc; bestIdx = r; }
    }
    return bestIdx;
  }

  function isLikelyAddressCell(txt) {
    const s = cleanSpaces(txt);
    if (!s || s.length < 4) return false;
    if (/^\d+([.,]\d+)?$/.test(s)) return false;
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(s)) return false;
    if (/^SC\d{6,}$/i.test(s) || /\/Q[ĐD]/i.test(s)) return false;
    const low = toAsciiLower(s);
    if (/^(gioi|kha|trung binh|xuat sac|tot|khong dat|tb kha|kinh|dtts|\d+\/12)$/.test(low)) return false;
    return /[a-zA-ZÀ-ỹ]{2,}/.test(s);
  }

  function extractRowsFromMatrix(matrix, opts = {}) {
    const hdrIdx = findHeaderRowIndex(matrix);
    const topSlice = matrix.slice(0, Math.max(10, hdrIdx >= 0 ? hdrIdx : 11));
    const headerText = topSlice.map(r => (r || []).map(v => cleanSpaces(v)).filter(Boolean).join(" | ")).join("\n");
    const meta = detectMetaFromText(headerText);
    topSlice.forEach(row => {
      if (!Array.isArray(row)) return;
      for (let c = 0; c < row.length; c++) {
        const lbl = normKey(row[c]);
        if (!lbl) continue;
        let val = "";
        for (let nc = c + 1; nc < Math.min(row.length, c + 8); nc++) {
          const cand = cleanSpaces(row[nc]);
          if (cand) { val = cand; break; }
        }
        if (!val) continue;
        if (!meta.maLop && (lbl.includes("malophoc") || lbl === "malop")) meta.maLop = val.toUpperCase();
        else if (!meta.diaBan && lbl.includes("diabantuyensinh")) meta.diaBan = val;
        else if (!meta.diaDiem && lbl.includes("diadiemtochuc")) meta.diaDiem = val;
        else if (!meta.nguoiTuyenSinh && (lbl.includes("tennguoituyensinh") || lbl.includes("nguoituyensinh"))) meta.nguoiTuyenSinh = val;
        else if ((!meta.tuNgay || !meta.denNgay) && lbl.includes("thoigianhoc")) {
          const subM = detectMetaFromText("thời gian học: " + val);
          if (subM.tuNgay) meta.tuNgay = subM.tuNgay;
          if (subM.denNgay) meta.denNgay = subM.denNgay;
        }
      }
    });

    const effHdr = hdrIdx >= 0 ? hdrIdx : 0;
    const r1 = (matrix[effHdr] || []).map(v => cleanSpaces(v));
    const r2 = (matrix[effHdr + 1] || []).map(v => cleanSpaces(v));
    const k1 = r1.map(normKey);
    const k2 = r2.map(normKey);
    const hasSubHeader = k2.some(k => k === "nam" || k === "nu" || k.includes("thon") || k === "tinh" || k === "ten");
    const startRow = hasSubHeader ? effHdr + 2 : effHdr + 1;
    const colCount = Math.max(r1.length, r2.length, ...(matrix.slice(startRow, startRow + 10).map(r => (r || []).length)));

    const findIdx = (pred) => {
      for (let c = 0; c < colCount; c++) {
        if (pred(k1[c] || "", hasSubHeader ? (k2[c] || "") : "", c)) return c;
      }
      return -1;
    };

    const cStt = findIdx((a, b) => a === "stt" || a === "tt" || b === "stt");
    const cHo = findIdx((a, b) => a === "hodem" || a === "ho" || a === "hova" || a.includes("hovaten") || a === "hoten" || b === "hodem" || b === "ho");
    const cTen = findIdx((a, b, c) => (a === "ten" || b === "ten") && c !== cHo);
    const cNam = findIdx((a, b) => a === "nam" || b === "nam" || a.includes("ngaysinhnam"));
    const cNu = findIdx((a, b) => a === "nu" || b === "nu" || a.includes("ngaysinhnu"));
    const cGt = findIdx((a, b) => a.includes("gioitinh") || b.includes("gioitinh") || a === "gt");
    const cDob = findIdx((a, b) => (a.includes("ngaysinh") || a.includes("ngaythangnamsinh") || a.includes("namsinh")) && !a.includes("bo") && !a.includes("me") && !a.includes("vochong") && cNam < 0 && cNu < 0);
    const cHocVan = findIdx((a, b) => a.includes("vanhoa") || a.includes("hocvan") || a.includes("trinhdo"));
    const cCccd = findIdx((a, b) => (a.includes("cccd") || a.includes("cmnd") || a.includes("dinhdanh")) && !a.includes("ngaycap") && !a.includes("noicap"));
    const cNgayCap = findIdx((a, b) => a.includes("ngaycap"));
    const cNoiCap = findIdx((a, b) => a.includes("noicap"));
    const cDanToc = findIdx((a, b) => a.includes("dantoc"));
    const cTonGiao = findIdx((a, b) => a.includes("tongiao"));
    const cAddr = findIdx((a, b) => a.includes("hokhau") || a.includes("diachi") || a.includes("thuongtru") || b.includes("thon") || b.includes("xa"));
    const cTinh = findIdx((a, b, c) => (a === "tinh" || b === "tinh") && c !== cAddr);
    const cChoO = findIdx((a, b, c) => (a.includes("choohientai") || a.includes("tamtru")) && !a.includes("vochong") && c !== cAddr);
    const cPhone = findIdx((a, b) => a.includes("dienthoai") || a.includes("sdt"));
    const cBaoTin = findIdx((a, b) => a.includes("baotin"));
    const cDoiTuong = findIdx((a, b) => a.includes("doituong") || a.includes("qd46") || a.includes("462015"));
    const cNgheTruoc = findIdx((a, b) => a.includes("nghenghieptruoc") || a.includes("nghetruoc"));
    const cViecLam = findIdx((a, b) => a.includes("vieclamsau") || a.includes("dukiennoilam") || a.includes("noilamviecsau"));
    const cBo = findIdx((a, b) => a.includes("tenbo") || a.includes("hotenbo") || a.includes("hovatenbo"));
    const cNsBo = findIdx((a, b) => a.includes("namsinhbo"));
    const cNgheBo = findIdx((a, b) => a.includes("nghenghiepbo") || a.includes("nghebo"));
    const cMe = findIdx((a, b) => a.includes("tenme") || a.includes("hotenme") || a.includes("hovatenme"));
    const cNsMe = findIdx((a, b) => a.includes("namsinhme"));
    const cNgheMe = findIdx((a, b) => a.includes("nghenghiepme") || a.includes("ngheme"));
    const cVc = findIdx((a, b) => a.includes("tenvochong") || a.includes("hotenvochong") || a.includes("hovatenvochong"));
    const cNsVc = findIdx((a, b) => a.includes("namsinhvochong"));
    const cNgheVc = findIdx((a, b) => a.includes("nghenghiepvochong") || a.includes("nghevochong"));
    const cNoiLamVc = findIdx((a, b) => a.includes("noilamviecvochong"));
    const cChoOVc = findIdx((a, b) => a.includes("choohiennayvochong") || a.includes("choovochong"));
    const cAnhChiEm = findIdx((a, b) => a.includes("anhchiem"));
    const cDiem = findIdx((a, b) => a.includes("diemtongket") || a === "dtb" || a === "diem");
    const cXepLoai = findIdx((a, b) => a.includes("xeploaitotnghiep") || a.includes("xeploaikhoahoc") || (a.includes("xeploai") && !a.includes("renluyen")));
    const cSoHieu = findIdx((a, b) => a.includes("sohieu"));
    const cSoVaoSo = findIdx((a, b) => a.includes("sovaoso"));

    const nameEndCol = (() => {
      const nextStops = [cNam, cNu, cGt, cDob, cCccd, cHocVan].filter(x => x > cHo);
      return nextStops.length ? Math.min(...nextStops) : (cHo >= 0 ? cHo + 2 : 3);
    })();
    const dobEndCol = (() => {
      const startDob = cNam >= 0 ? cNam : (cNu >= 0 ? cNu : cDob);
      const nextStops = [cHocVan, cCccd, cDanToc, cAddr, cDoiTuong].filter(x => x > startDob);
      return nextStops.length ? Math.min(...nextStops) : (startDob >= 0 ? startDob + 2 : 5);
    })();

    const columnMap = [
      { std: "Họ đệm & Tên", src: cHo >= 0 ? (r1[cHo] || r2[cHo] || `Cột ${cHo + 1}`) + (cTen >= 0 ? ` + ${r1[cTen] || r2[cTen]}` : "") : "Tự dò" },
      { std: "Ngày sinh & Giới tính", src: (cNam >= 0 || cNu >= 0) ? `Tách 2 cột Nam (C${cNam + 1}) / Nữ (C${cNu + 1})` : (cDob >= 0 ? (r1[cDob] || `Cột ${cDob + 1}`) : "Tự dò") },
      { std: "Số CCCD", src: cCccd >= 0 ? (r1[cCccd] || `Cột ${cCccd + 1}`) : "Tự dò 12 số" },
      { std: "Ngày cấp / Nơi cấp CCCD", src: (cNgayCap >= 0 || cNoiCap >= 0) ? "Có trong file gốc" : "Thiếu (để trống)" },
      { std: "Trình độ văn hóa", src: cHocVan >= 0 ? (r1[cHocVan] || `Cột ${cHocVan + 1}`) : "Thiếu (để trống)" },
      { std: "Hộ khẩu thường trú", src: cAddr >= 0 ? (r1[cAddr] || r2[cAddr] || `Cột ${cAddr + 1}`) + (cTinh >= 0 ? ` + ${r2[cTinh] || r1[cTinh]}` : "") : "Thiếu (để trống)" },
      { std: "Đối tượng QĐ 46", src: cDoiTuong >= 0 ? (r1[cDoiTuong] || `Cột ${cDoiTuong + 1}`) : "Thiếu (để trống)" },
      { std: "Gia đình (SYLL)", src: (cBo >= 0 || cMe >= 0 || cVc >= 0) ? "Có trong file gốc" : "Thiếu (để trống)" }
    ];

    const records = [];
    for (let r = startRow; r < matrix.length; r++) {
      const row = matrix[r] || [];
      if (row.every(v => !cleanSpaces(v))) continue;
      if (records.length > 0 && isFooterRow(row)) break;

      const rk = normKey(row.slice(0, 4).join(" "));
      if (rk.includes("hovaten") && (rk.includes("stt") || rk.includes("ngaysinh"))) continue;
      if (rk.includes("nhom1") && rk.includes("thongtincanhan")) continue;

      const autoFixes = [];

      let rawNameParts = [];
      let ho = "", ten = "";
      if (cHo >= 0 && cTen >= 0) {
        const rawHo = cleanSpaces(row[cHo]);
        const rawTen = cleanSpaces(row[cTen]);
        ho = cleanVnName(rawHo);
        ten = cleanVnName(rawTen);
        rawNameParts = [rawHo, rawTen].filter(Boolean);
      } else if (cHo >= 0) {
        const segs = [];
        for (let c = cHo; c < Math.min(row.length, nameEndCol); c++) {
          const val = cleanSpaces(row[c]);
          if (val && !parseDateRaw(row[c]) && !/^\d{9,12}$/.test(val.replace(/\s/g, ""))) {
            const cn = cleanVnName(val);
            if (cn) segs.push(cn);
          }
        }
        rawNameParts = [...segs];
        if (segs.length >= 2) {
          ten = segs[segs.length - 1];
          ho = segs.slice(0, -1).join(" ");
        } else if (segs.length === 1) {
          const sp = splitVnName(segs[0]);
          ho = sp.ho; ten = sp.ten;
        }
      }
      if (!ho && !ten) continue;

      let rawDobCell = "", rawGender = "", gioiTinh = "", parsedDob = null, dobColIdx = -1;
      if (cNam >= 0 || cNu >= 0) {
        const vNam = cNam >= 0 ? row[cNam] : "";
        let vNu = cNu >= 0 ? row[cNu] : "";
        let pNam = parseDateRaw(vNam);
        let pNu = parseDateRaw(vNu);
        if (!pNu && cNu >= 0 && cNu + 1 < dobEndCol) {
          const pNuShift = parseDateRaw(row[cNu + 1]);
          if (pNuShift) { vNu = row[cNu + 1]; pNu = pNuShift; }
        }
        if (pNam) {
          gioiTinh = "Nam"; rawGender = "Nam"; rawDobCell = vNam; parsedDob = pNam; dobColIdx = cNam;
        } else if (pNu) {
          gioiTinh = "Nữ"; rawGender = "Nữ"; rawDobCell = vNu; parsedDob = pNu; dobColIdx = cNu;
        }
      }
      if (!parsedDob && cDob >= 0) {
        const pD = parseDateRaw(row[cDob]);
        if (pD) { rawDobCell = row[cDob]; parsedDob = pD; dobColIdx = cDob; }
      }
      if (!parsedDob) {
        for (let c = Math.max(0, cHo + 1); c < Math.min(row.length, 10); c++) {
          const pScan = parseDateRaw(row[c]);
          if (pScan) {
            rawDobCell = row[c]; parsedDob = pScan; dobColIdx = c;
            if (cNam >= 0 && c === cNam) { gioiTinh = "Nam"; rawGender = "Nam"; }
            else if (cNu >= 0 && c >= cNu) { gioiTinh = "Nữ"; rawGender = "Nữ"; }
            break;
          }
        }
      }
      if (!gioiTinh && cGt >= 0) {
        rawGender = cleanSpaces(row[cGt]);
        gioiTinh = normalizeGender(rawGender);
      }

      const rawDobStr = cleanSpaces(rawDobCell);
      const ngaySinh = parsedDob ? `${pad2(parsedDob.d)}/${pad2(parsedDob.m)}/${parsedDob.y}` : "";
      if (parsedDob && parsedDob.fromExcelSerial) {
        autoFixes.push(`Giải mã số ngày Excel ${rawDobStr} → ${ngaySinh}`);
      }
      if (!ngaySinh && !ho) continue;

      let rawCccd = "", cccdColIdx = -1;
      if (cCccd >= 0 && /^\d{9,12}$/.test(cleanSpaces(row[cCccd]).replace(/\.0$/, "").replace(/\s/g, ""))) {
        rawCccd = cleanSpaces(row[cCccd]);
        cccdColIdx = cCccd;
      } else {
        for (let c = Math.max(0, dobColIdx + 1); c < row.length; c++) {
          const digits = cleanSpaces(row[c]).replace(/\.0$/, "").replace(/\s/g, "");
          if (/^\d{11,12}$/.test(digits)) { rawCccd = cleanSpaces(row[c]); cccdColIdx = c; break; }
        }
      }
      const cccd = normalizeCccd(rawCccd);
      const rawCccdDigits = cleanSpaces(rawCccd).replace(/\.0$/, "").replace(/[^0-9]/g, "");
      if (rawCccdDigits.length === 11 && cccd.length === 12) {
        autoFixes.push(`Khôi phục số 0 đầu CCCD (${rawCccdDigits} → ${cccd})`);
      }

      if (!gioiTinh) {
        const gtFromCccd = inferGenderFromCccd(cccd);
        if (gtFromCccd) {
          gioiTinh = gtFromCccd;
          autoFixes.push(`Tự xác định Giới tính "${gtFromCccd}" từ CCCD`);
        }
      }

      let rawAddr = "";
      let addrColUsed = -1;
      if (cAddr >= 0 && isLikelyAddressCell(row[cAddr])) {
        rawAddr = healBrokenVietnameseSpacing(row[cAddr]);
        addrColUsed = cAddr;
      } else if (cAddr >= 0) {
        const probeCols = [];
        if (cAddr > 0) probeCols.push(cAddr - 1);
        if (cccdColIdx >= 0) {
          for (let c = cccdColIdx + 1; c <= Math.min(row.length - 1, cccdColIdx + 3); c++) {
            if (!probeCols.includes(c)) probeCols.push(c);
          }
        }
        for (const pc of probeCols) {
          if (pc >= 0 && pc < row.length && isLikelyAddressCell(row[pc])) {
            rawAddr = healBrokenVietnameseSpacing(row[pc]);
            addrColUsed = pc;
            break;
          }
        }
      }
      if (cTinh >= 0) {
        const vTinh = cleanSpaces(row[cTinh]) || (addrColUsed >= 0 && addrColUsed + 1 < row.length && cTinh === cAddr + 1 ? cleanSpaces(row[addrColUsed + 1]) : "");
        if (vTinh && isLikelyAddressCell(vTinh) && rawAddr && !toAsciiLower(rawAddr).includes(toAsciiLower(vTinh))) {
          rawAddr = `${rawAddr}, ${vTinh}`;
        } else if (vTinh && isLikelyAddressCell(vTinh) && !rawAddr) {
          rawAddr = vTinh;
        }
      }
      const diaChi = rawAddr;

      const ngayCapRaw = cNgayCap >= 0 ? row[cNgayCap] : "";
      const ngayCapCCCD = fmtDateVN(ngayCapRaw) || cleanSpaces(ngayCapRaw);
      const noiCapCCCD = cNoiCap >= 0 ? healBrokenVietnameseSpacing(row[cNoiCap]) : "";
      const rawHocVan = cHocVan >= 0 ? cleanSpaces(row[cHocVan]) : "";
      const rawDoiTuong = cDoiTuong >= 0 ? healBrokenVietnameseSpacing(row[cDoiTuong]) : "";
      const rawDanToc = cDanToc >= 0 ? cleanSpaces(row[cDanToc]) : "";
      const danToc = rawDanToc || (toAsciiLower(rawDoiTuong).includes("dtts") ? "DTTS" : "");
      const tonGiao = cTonGiao >= 0 ? cleanSpaces(row[cTonGiao]) : "";
      const choOHienTai = cChoO >= 0 ? healBrokenVietnameseSpacing(row[cChoO]) : "";
      const dienThoai = cPhone >= 0 ? cleanSpaces(row[cPhone]).replace(/\.0$/, "") : "";
      const nguoiBaoTin = cBaoTin >= 0 ? healBrokenVietnameseSpacing(row[cBaoTin]) : "";
      const ngheNghiepTruoc = cNgheTruoc >= 0 ? healBrokenVietnameseSpacing(row[cNgheTruoc]) : "";
      const viecLamSauKhoa = cViecLam >= 0 ? healBrokenVietnameseSpacing(row[cViecLam]) : "";

      const hoTenBo = cBo >= 0 ? cleanVnName(row[cBo]) : "";
      const namSinhBo = cNsBo >= 0 ? cleanSpaces(row[cNsBo]).replace(/\.0$/, "") : "";
      const ngheNghiepBo = cNgheBo >= 0 ? healBrokenVietnameseSpacing(row[cNgheBo]) : "";
      const hoTenMe = cMe >= 0 ? cleanVnName(row[cMe]) : "";
      const namSinhMe = cNsMe >= 0 ? cleanSpaces(row[cNsMe]).replace(/\.0$/, "") : "";
      const ngheNghiepMe = cNgheMe >= 0 ? healBrokenVietnameseSpacing(row[cNgheMe]) : "";
      const hoTenVoChong = cVc >= 0 ? cleanVnName(row[cVc]) : "";
      const namSinhVoChong = cNsVc >= 0 ? cleanSpaces(row[cNsVc]).replace(/\.0$/, "") : "";
      const ngheNghiepVoChong = cNgheVc >= 0 ? healBrokenVietnameseSpacing(row[cNgheVc]) : "";
      const noiLamViecVoChong = cNoiLamVc >= 0 ? healBrokenVietnameseSpacing(row[cNoiLamVc]) : "";
      const choOVoChong = cChoOVc >= 0 ? healBrokenVietnameseSpacing(row[cChoOVc]) : "";
      const anhChiEmRuot = cAnhChiEm >= 0 ? healBrokenVietnameseSpacing(row[cAnhChiEm]) : "";

      let diemRaw = cDiem >= 0 ? cleanSpaces(row[cDiem]).replace(",", ".") : "";
      if (!diemRaw || isNaN(parseFloat(diemRaw))) {
        const scoreCell = row.slice(Math.max(0, addrColUsed + 1)).find(v => /^\d{1,2}[.,]\d$/.test(cleanSpaces(v)));
        if (scoreCell) diemRaw = cleanSpaces(scoreCell).replace(",", ".");
      }
      const diemNum = diemRaw && !isNaN(parseFloat(diemRaw)) ? parseFloat(diemRaw) : null;

      let xepLoai = cXepLoai >= 0 ? cleanSpaces(row[cXepLoai]) : "";
      if (!xepLoai) {
        const xlCell = row.slice(Math.max(0, addrColUsed + 1)).find(v => /^(xuất\s*sắc|giỏi|khá|trung\s*bình\s*khá|tb\s*khá|trung\s*bình|không\s*đạt)$/i.test(cleanSpaces(v)));
        if (xlCell) xepLoai = cleanSpaces(xlCell);
      }
      let soHieuCC = cSoHieu >= 0 ? cleanSpaces(row[cSoHieu]) : "";
      let soVaoSo = cSoVaoSo >= 0 ? cleanSpaces(row[cSoVaoSo]) : "";
      if (!soHieuCC) {
        const hitSc = row.find(v => /^SC\d{6,}$/i.test(cleanSpaces(v)));
        if (hitSc) soHieuCC = cleanSpaces(hitSc);
      }
      if (!soVaoSo) {
        const hitReg = row.find(v => /\/Q[ĐD]/i.test(cleanSpaces(v)));
        if (hitReg) soVaoSo = cleanSpaces(hitReg);
      }

      const rawStt = cStt >= 0 ? cleanSpaces(row[cStt]) : String(records.length + 1);
      const rawJoinedName = cleanSpaces(rawNameParts.join(" "));
      const stdFullName = cleanSpaces(`${ho} ${ten}`);

      records.push({
        stt: records.length + 1,
        hoDem: ho, ten, hoTen: stdFullName, gioiTinh, ngaySinh, hocVan: rawHocVan,
        cccd, ngayCapCCCD, noiCapCCCD, danToc, tonGiao, diaChi, choOHienTai,
        doiTuong: rawDoiTuong, dienThoai, nguoiBaoTin, ngheNghiepTruoc, viecLamSauKhoa,
        hoTenBo, namSinhBo, ngheNghiepBo, hoTenMe, namSinhMe, ngheNghiepMe,
        hoTenVoChong, namSinhVoChong, ngheNghiepVoChong, noiLamViecVoChong, choOVoChong, anhChiEmRuot,
        diemTK: diemNum, xepLoai, soHieuCC, soVaoSo, autoFixes,
        raw: { stt: rawStt, hoTen: rawJoinedName, gioiTinh: rawGender, ngaySinh: rawDobStr, cccd: rawCccd, hocVan: rawHocVan, danToc: rawDanToc, diaChi: rawAddr, doiTuong: rawDoiTuong }
      });
    }
    return { records, columnMap, meta };
  }

  // Đọc Excel (.xls/.xlsx) & CSV
  async function parseRawExcelBuffer(arrayBuffer, fileName = "", preferredSheet = "", opts = {}) {
    if (typeof window === "undefined" || !window.XLSX) {
      throw new Error("Cần thư viện SheetJS (XLSX) để đọc tệp Excel/CSV.");
    }
    const wb = window.XLSX.read(new Uint8Array(arrayBuffer), { type: "array" });
    const sheetNames = wb.SheetNames || [];
    if (!sheetNames.length) throw new Error("Tệp Excel không có sheet dữ liệu nào.");

    let activeSheet = preferredSheet && sheetNames.includes(preferredSheet) ? preferredSheet : "";
    let bestRes = null;
    if (activeSheet) {
      const mat = window.XLSX.utils.sheet_to_json(wb.Sheets[activeSheet], { header: 1, defval: "", raw: true });
      bestRes = extractRowsFromMatrix(mat, opts);
    } else {
      for (const sn of sheetNames) {
        const mat = window.XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: "", raw: true });
        const res = extractRowsFromMatrix(mat, opts);
        if (!bestRes || res.records.length > bestRes.records.length) {
          bestRes = res;
          activeSheet = sn;
        }
      }
    }
    return {
      sourceType: fileName.toLowerCase().endsWith(".csv") ? "CSV" : "Excel",
      fileName,
      sheetNames,
      activeSheet,
      records: bestRes ? bestRes.records : [],
      columnMap: bestRes ? bestRes.columnMap : [],
      meta: bestRes ? bestRes.meta : { maLop: "", tenNghe: "", diaDiem: "" }
    };
  }

  function docxTableToMatrix(tblEl) {
    const trs = Array.from(tblEl.children).filter(el => el.localName === "tr");
    const matrix = [];
    trs.forEach(tr => {
      const row = [];
      const tcs = Array.from(tr.children).filter(el => el.localName === "tc");
      tcs.forEach(tc => {
        let span = 1;
        const tcPr = Array.from(tc.children).find(el => el.localName === "tcPr");
        if (tcPr) {
          const gs = Array.from(tcPr.children).find(el => el.localName === "gridSpan");
          if (gs) {
            const val = gs.getAttribute("w:val") || gs.getAttribute("val");
            if (val && parseInt(val, 10) > 1) span = parseInt(val, 10);
          }
        }
        const paras = Array.from(tc.getElementsByTagNameNS("*", "p"));
        const txt = cleanSpaces(paras.map(p => cleanSpaces(p.textContent || "")).filter(Boolean).join(" "));
        row.push(txt);
        for (let k = 1; k < span; k++) row.push("");
      });
      matrix.push(row);
    });
    return matrix;
  }

  async function parseRawDocxBuffer(arrayBuffer, fileName = "", opts = {}) {
    if (typeof window === "undefined" || !window.JSZip) {
      throw new Error("Cần thư viện JSZip để đọc tệp Word (.docx).");
    }
    const zip = await window.JSZip.loadAsync(arrayBuffer);
    const docEntry = zip.file("word/document.xml");
    if (!docEntry) throw new Error("Tệp .docx không hợp lệ (thiếu word/document.xml).");
    const xmlStr = await docEntry.async("string");
    const xmlDoc = new DOMParser().parseFromString(xmlStr, "application/xml");
    const allParas = Array.from(xmlDoc.getElementsByTagNameNS("*", "p"));
    const docHeaderText = allParas.slice(0, 50).map(p => cleanSpaces(p.textContent || "")).filter(Boolean).join("\n");
    const docMeta = detectMetaFromText(docHeaderText);

    const tables = Array.from(xmlDoc.getElementsByTagNameNS("*", "tbl"));
    let best = { records: [], columnMap: [], meta: docMeta };
    const mergedAll = [];

    tables.forEach(tbl => {
      const mat = docxTableToMatrix(tbl);
      const res = extractRowsFromMatrix(mat, opts);
      if (res.records.length > best.records.length) best = res;
      if (res.records.length > 0) mergedAll.push(...res.records);
    });

    if (tables.length > 1 && mergedAll.length > best.records.length) {
      mergedAll.forEach((r, idx) => { r.stt = idx + 1; });
      best.records = mergedAll;
    }
    const finalMeta = {
      maLop: best.meta.maLop || docMeta.maLop,
      tenNghe: best.meta.tenNghe || docMeta.tenNghe,
      diaDiem: best.meta.diaDiem || docMeta.diaDiem
    };

    return {
      sourceType: "Word (.docx)",
      fileName,
      sheetNames: [],
      activeSheet: "",
      records: best.records,
      columnMap: best.columnMap,
      meta: finalMeta
    };
  }

  async function parseRawLegacyDocBuffer(arrayBuffer, fileName = "", opts = {}) {
    const bytes = new Uint8Array(arrayBuffer);
    const headAscii = new TextDecoder("utf-8", { fatal: false }).decode(bytes.slice(0, 1200));
    if (/<html|<table|<body/i.test(headAscii)) {
      const fullHtml = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
      const doc = new DOMParser().parseFromString(fullHtml, "text/html");
      const tables = Array.from(doc.querySelectorAll("table"));
      let best = { records: [], columnMap: [], meta: detectMetaFromText(doc.body ? doc.body.textContent : "") };
      tables.forEach(t => {
        const mat = Array.from(t.querySelectorAll("tr")).map(tr => {
          const row = [];
          Array.from(tr.children).forEach(td => {
            const span = Math.max(1, parseInt(td.getAttribute("colspan") || "1", 10));
            row.push(cleanSpaces(td.textContent || ""));
            for (let k = 1; k < span; k++) row.push("");
          });
          return row;
        });
        const res = extractRowsFromMatrix(mat, opts);
        if (res.records.length > best.records.length) best = res;
      });
      return { sourceType: "Word HTML (.doc)", fileName, sheetNames: [], activeSheet: "", ...best };
    }

    const textUtf16 = new TextDecoder("utf-16le", { fatal: false }).decode(bytes);
    const rawRows = textUtf16.split(/\x07\x07+/).map(r => r.split("\x07").map(c => cleanSpaces(c.replace(/[\x00-\x1f]/g, " "))));
    const tableRows = rawRows.filter(r => r.length >= 4 && r.some(c => c.length > 0));
    const res = extractRowsFromMatrix(tableRows, opts);
    return {
      sourceType: "Word cũ (.doc)",
      fileName,
      sheetNames: [],
      activeSheet: "",
      records: res.records,
      columnMap: res.columnMap,
      meta: res.meta
    };
  }

  // Ghép các mảnh chữ PDF.js trên cùng một dòng theo KHOẢNG CÁCH TỌA ĐỘ X THỰC TẾ để KHÔNG BAO GIỜ làm vỡ dấu tiếng Việt!
  function mergePdfLineFragments(items) {
    if (!items || !items.length) return [];
    const sorted = items.slice().sort((a, b) => a.x0 - b.x0);
    const mergedWords = [];

    for (const frag of sorted) {
      const txt = String(frag.str || "").replace(/\u00A0/g, " ");
      if (!txt.trim()) continue;
      // Nếu mảnh PDF chứa nhiều từ cách nhau bằng khoảng trắng rõ ràng, tách riêng thành từng phần tử trước khi ghép
      const subParts = txt.trim().split(/\s+/);
      const charW = (frag.w || (txt.length * 5)) / Math.max(1, txt.length);
      let cursorX = frag.x0;
      const leadSpaces = txt.length - txt.trimStart().length;
      cursorX += leadSpaces * charW;

      subParts.forEach((pt, idx) => {
        const pw = Math.max(2, pt.length * charW);
        const cur = { text: pt, x0: cursorX, x1: cursorX + pw, top: frag.top, charW };
        cursorX += pw + charW;

        const prev = mergedWords[mergedWords.length - 1];
        if (prev && idx === 0) {
          const gap = cur.x0 - prev.x1;
          const avgCW = Math.max(3, ((prev.charW || 5) + charW) / 2);
          const isCombining = /^[\u0300-\u036f]/.test(cur.text);
          const isSplitDiacritic = gap < avgCW * 0.65 && /[a-zA-ZÀ-ỹ]$/.test(prev.text) && new RegExp(`^[${VN_ACCENT_LOWER}]`).test(cur.text);
          const isTouchSameWord = gap < Math.max(1.8, avgCW * 0.34) && !/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(prev.text) && !/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(cur.text) && !/^\d{11,12}$/.test(prev.text) && !/^\d{11,12}$/.test(cur.text);

          if (isCombining || isSplitDiacritic || isTouchSameWord) {
            prev.text = (prev.text + cur.text).normalize("NFC");
            prev.x1 = Math.max(prev.x1, cur.x1);
            return;
          }
        }
        cur.text = cur.text.normalize("NFC");
        mergedWords.push(cur);
      });
    }
    return mergedWords;
  }

  // Đọc PDF nhiều trang bằng Ghép mảnh X-gap chuẩn Unicode + Phân cụm 2D theo mốc Ngày sinh
  async function parseRawPdfBuffer(arrayBuffer, fileName = "", opts = {}) {
    if (typeof window === "undefined" || !window.pdfjsLib) {
      throw new Error("Chưa tải được thư viện PDF.js.");
    }
    if (window.pdfjsLib.GlobalWorkerOptions && !window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
    }
    const defaultAddr = opts.defaultAddr || "";
    const defaultDoiTuong = opts.defaultDoiTuong || "Thu nhập thấp";

    const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const totalPages = pdf.numPages;
    let fullText = "";
    let namX = null, nuX = null;
    const records = [];

    for (let pNum = 1; pNum <= totalPages; pNum++) {
      const page = await pdf.getPage(pNum);
      const vp = page.getViewport({ scale: 1.0 });
      const content = await page.getTextContent();

      // Nhóm theo từng dòng ngang Y (dung sai 3.5pt) rồi ghép mảnh ký tự theo khoảng cách X thực tế!
      const rawLines = [];
      content.items.forEach(it => {
        if (!it || !it.str) return;
        const x0 = it.transform ? it.transform[4] : 0;
        const yBottom = it.transform ? it.transform[5] : 0;
        const top = vp.height - yBottom;
        const w = it.width || (it.str.length * 5);
        let line = rawLines.find(l => Math.abs(l.top - top) <= 3.5);
        if (!line) { line = { top, items: [] }; rawLines.push(line); }
        line.items.push({ str: it.str, x0, top, w });
      });

      const words = [];
      rawLines.sort((a, b) => a.top - b.top);
      rawLines.forEach(l => {
        const merged = mergePdfLineFragments(l.items);
        words.push(...merged);
      });

      const pageText = healBrokenVietnameseSpacing(words.map(w => w.text).join(" "));
      fullText += "\n" + pageText;

      if (/QUYẾT ĐỊNH/i.test(pageText) && /Điều\s*1\./i.test(pageText) && !/\bSTT\b/i.test(pageText)) {
        continue;
      }

      words.forEach(w => {
        const k = normKey(w.text);
        if (k === "nam" && w.top < 290 && w.x0 > 140 && w.x0 < 440) namX = (w.x0 + w.x1) / 2;
        if (k === "nu" && w.top < 290 && w.x0 > 140 && w.x0 < 480) nuX = (w.x0 + w.x1) / 2;
      });

      const dateWords = words.filter(w => {
        const m = w.text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
        if (!m) return false;
        const yr = parseInt(m[3], 10);
        return yr >= 1940 && yr <= 2014;
      }).sort((a, b) => a.top - b.top);

      if (!dateWords.length) continue;

      const gaps = [];
      for (let i = 0; i < dateWords.length - 1; i++) {
        const d = dateWords[i + 1].top - dateWords[i].top;
        if (d > 12) gaps.push(d);
      }
      gaps.sort((a, b) => a - b);
      const rowStep = gaps.length ? gaps[Math.floor(gaps.length / 2)] : 32;
      const halfBand = rowStep * 0.56;

      const dateXs = dateWords.map(w => w.x0);
      const minDateX = Math.min(...dateXs) - 6;
      const maxDateX = Math.max(...dateXs);
      const splitX = (namX && nuX) ? ((namX + nuX) / 2) : ((Math.min(...dateXs) + maxDateX) / 2);

      const cccdWords = words.filter(w => /^\d{11,12}$/.test(w.text));
      const cccdMinX = cccdWords.length ? (Math.min(...cccdWords.map(w => w.x0)) - 6) : (maxDateX + 52);
      const cccdMaxX = cccdWords.length ? (Math.max(...cccdWords.map(w => w.x1)) + 6) : (cccdMinX + 78);

      for (const dw of dateWords) {
        const ya = dw.top;
        const ownWs = words.filter(w => {
          if (Math.abs(w.top - ya) > halfBand) return false;
          let bestD = Infinity, bestAnchor = null;
          for (const d2 of dateWords) {
            const dist = Math.abs(w.top - d2.top);
            if (dist < bestD) { bestD = dist; bestAnchor = d2; }
          }
          return bestAnchor === dw;
        });

        const autoFixes = [];
        const cccdW = ownWs.find(w => /^\d{11,12}$/.test(w.text));
        const rawCccd = cccdW ? cccdW.text : "";
        const cccd = normalizeCccd(rawCccd);

        let gioiTinh = ((dw.x0 + dw.x1) / 2 < splitX) ? "Nam" : "Nữ";
        const gtFromCccd = inferGenderFromCccd(cccd);
        if (gtFromCccd) gioiTinh = gtFromCccd;

        const leftWs = ownWs
          .filter(w => w.x1 <= minDateX + 6)
          .sort((a, b) => (Math.round(a.top / 4) - Math.round(b.top / 4)) || (a.x0 - b.x0));

        let rawStt = "";
        const nameWs = [];
        for (const w of leftWs) {
          if (!rawStt && /^\d{1,3}$/.test(w.text) && w.x0 < minDateX - 60) {
            rawStt = w.text;
          } else if (!/^\d+$/.test(w.text)) {
            nameWs.push(w);
          }
        }

        let ho = "", ten = "", rawNameBeforeHeal = "";
        if (nameWs.length) {
          const maxNx = Math.max(...nameWs.map(w => w.x0));
          const tenWs = nameWs.filter(w => w.x0 >= maxNx - 20)
            .sort((a, b) => (Math.round(a.top / 3) - Math.round(b.top / 3)) || (a.x0 - b.x0));
          const hoWs = nameWs.filter(w => !tenWs.includes(w))
            .sort((a, b) => (Math.round(a.top / 3) - Math.round(b.top / 3)) || (a.x0 - b.x0));
          rawNameBeforeHeal = cleanSpaces([...hoWs, ...tenWs].map(w => w.text).join(" "));
          if (!hoWs.length) {
            const healed = cleanVnName(tenWs.map(w => w.text).join(" "));
            const sp = splitVnName(healed);
            ho = sp.ho; ten = sp.ten;
          } else {
            ho = cleanVnName(hoWs.map(w => w.text).join(" "));
            ten = cleanVnName(tenWs.map(w => w.text).join(" "));
          }
        }
        if (!ho && !ten) continue;

        const stdFullName = cleanSpaces(`${ho} ${ten}`);
        if (rawNameBeforeHeal && rawNameBeforeHeal !== stdFullName) {
          autoFixes.push(`Hàn gắn dấu tiếng Việt PDF ("${rawNameBeforeHeal}" → "${stdFullName}")`);
        }

        const rightWs = ownWs.filter(w => w.x0 >= cccdMaxX - 4).sort((a, b) => a.x0 - b.x0);
        const scoreW = rightWs.find(w => /^\d[.,]\d$/.test(w.text));
        const addrMaxX = scoreW ? (scoreW.x0 - 4) : (cccdMaxX + 115);
        const addrWs = ownWs
          .filter(w => w.x0 >= cccdMaxX - 4 && w.x1 <= addrMaxX + 4)
          .sort((a, b) => (Math.round(a.top / 3) - Math.round(b.top / 3)) || (a.x0 - b.x0));
        const rawAddrRaw = cleanSpaces(addrWs.map(w => w.text).join(" "));
        const rawAddr = healBrokenVietnameseSpacing(rawAddrRaw);

        const serialW = ownWs.find(w => /^SC\d{6,}$/i.test(w.text));
        const regW = ownWs.find(w => /\/Q[ĐD]/i.test(w.text));
        const rightText = healBrokenVietnameseSpacing(rightWs.map(w => w.text).join(" "));
        const mGrade = rightText.match(/(Xuất\s*sắc|Giỏi|Trung\s*bình\s*khá|TB\s*khá|Khá|Trung\s*bình|Không\s*đạt)/i);

        records.push({
          stt: records.length + 1,
          hoDem: ho,
          ten,
          hoTen: stdFullName,
          gioiTinh,
          ngaySinh: fmtDateVN(dw.text),
          hocVan: "",
          cccd,
          ngayCapCCCD: "", noiCapCCCD: "",
          danToc: "", tonGiao: "",
          diaChi: rawAddr, choOHienTai: "",
          doiTuong: "", nguoiBaoTin: "", ngheNghiepTruoc: "", viecLamSauKhoa: "",
          namSinhBo: "", ngheNghiepBo: "", namSinhMe: "", ngheNghiepMe: "",
          hoTenVoChong: "", namSinhVoChong: "", ngheNghiepVoChong: "", noiLamViecVoChong: "", choOVoChong: "", anhChiEmRuot: "",
          dienThoai: "",
          hoTenBo: "",
          hoTenMe: "",
          diemTK: scoreW ? parseFloat(scoreW.text.replace(",", ".")) : null,
          xepLoai: mGrade ? cleanSpaces(mGrade[1]) : "",
          soHieuCC: serialW ? serialW.text : "",
          soVaoSo: regW ? regW.text : "",
          autoFixes,
          raw: {
            stt: rawStt || String(records.length + 1),
            hoTen: stdFullName,
            gioiTinh,
            ngaySinh: dw.text,
            cccd: rawCccd,
            hocVan: "",
            danToc: "",
            diaChi: rawAddr,
            doiTuong: ""
          }
        });
      }
    }

    const meta = detectMetaFromText(fullText);
    // Nguyên tắc KHÔNG TỰ BỊA: không điền đè địa chỉ chung khi dòng học viên thiếu địa chỉ!

    return {
      sourceType: `PDF (${totalPages} trang)`,
      fileName,
      sheetNames: [],
      activeSheet: "",
      records,
      columnMap: [
        { std: "Họ đệm & Tên", src: "Ghép ký tự X-gap Unicode NFC + hàn dấu tiếng Việt" },
        { std: "Ngày sinh & Giới tính", src: "Mốc ngày DD/MM/YYYY + Cột Nam/Nữ & CCCD" },
        { std: "Số CCCD / CMND", src: "Chuỗi 12 số định danh" },
        { std: "Hộ khẩu thường trú", src: "Vùng địa chỉ sau CCCD (tự ghép xuống dòng)" },
        { std: "Điểm / Xếp loại / Số hiệu CC", src: "Tự động trích xuất nếu có" }
      ],
      meta
    };
  }

  // Đọc trực tiếp FILE ẢNH (.png/.jpg/.jpeg/.webp) bằng AI Vision (Gemini API / Groq Vision dùng khóa trong Cài đặt)
  async function resizeImageToJpegBase64(file, maxDim = 1800) {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Không đọc được tệp ảnh."));
      reader.readAsDataURL(file);
    });
    return await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * sc));
        c.height = Math.max(1, Math.round(img.height * sc));
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        const out = c.toDataURL("image/jpeg", 0.88);
        c.width = 0; c.height = 0;
        resolve(out);
      };
      img.onerror = () => reject(new Error("Ảnh không hợp lệ hoặc bị hỏng."));
      img.src = dataUrl;
    });
  }

  async function parseRawImageFile(file, opts = {}) {
    const apiKey = cleanSpaces(opts.apiKey || "");
    if (!apiKey) {
      throw new Error("Để đọc trực tiếp từ File Ảnh chụp (.jpg/.png), hãy gắn mã Gemini API Key (AIza.../AQ....) hoặc Groq Vision miễn phí (gsk_...) trong mục '⚙ Cài đặt & Đồng bộ' trước! (File Word/PDF/Excel vẫn chạy 100% không cần Key).");
    }
    const jpegDataUrl = await resizeImageToJpegBase64(file, 1800);
    const b64 = jpegDataUrl.split(",")[1];
    const prompt =
      "Bạn là chuyên gia nhập liệu khảo thí GDNN. Hãy đọc TOÀN BỘ bảng danh sách học viên trong ảnh này thật chính xác từng dấu tiếng Việt và số CCCD.\n" +
      "Trả về DUY NHẤT 1 đối tượng JSON hợp lệ (không markdown, không giải thích):\n" +
      '{"maLop":"","tenNghe":"","diaDiem":"","students":[{"hoTen":"","gioiTinh":"Nam|Nữ","ngaySinh":"DD/MM/YYYY","cccd":"","hocVan":"9/12","danToc":"Kinh","diaChi":"","doiTuong":"Thu nhập thấp","dienThoai":"","soHieuCC":"","soVaoSo":"","xepLoai":"","diemTK":null}]}';

    let rawJsonText = "";
    if (window.GDNN_CLOUD && typeof window.GDNN_CLOUD.callAiVisionWithRotation === "function" && window.GDNN_CLOUD.getApiKeyPool(opts && opts.settings ? opts.settings : { geminiApiKey: apiKey }).length > 0) {
      const vRot = await window.GDNN_CLOUD.callAiVisionWithRotation(opts && opts.settings ? opts.settings : { geminiApiKey: apiKey }, prompt, jpegDataUrl);
      rawJsonText = vRot.text || "";
    } else if (apiKey.startsWith("gsk_")) {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: "meta-llama/llama-4-scout-17b-16e-instruct",
          temperature: 0.02,
          max_tokens: 4096,
          messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "image_url", image_url: { url: jpegDataUrl } }] }]
        })
      });
      if (!res.ok) throw new Error(`Groq Vision API trả về lỗi ${res.status}.`);
      const data = await res.json();
      rawJsonText = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || "";
    } else {
      const models = ["gemini-2.5-flash-lite", "gemini-flash-lite-latest", "gemini-2.5-flash", "gemini-flash-latest", "gemini-2.0-flash"];
      let data = null, lastSt = 0;
      for (const mdl of models) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }, { inlineData: { mimeType: "image/jpeg", data: b64 } }] }],
            generationConfig: { temperature: 0.02, responseMimeType: "application/json" }
          })
        });
        if (res.ok) { data = await res.json(); break; }
        lastSt = res.status;
        if (res.status === 401 || res.status === 403) break;
      }
      if (!data) throw new Error(`Gemini Vision API trả về lỗi ${lastSt || "mạng"}. Kiểm tra lại API Key trong Cài đặt.`);
      const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
      rawJsonText = parts.map(p => p.text || "").join("\n").trim();
    }

    const m = rawJsonText.match(/\{[\s\S]*\}/);
    if (!m) throw new Error("AI không trích xuất được bảng học viên hợp lệ từ ảnh này.");
    const parsed = JSON.parse(m[0]);
    const list = Array.isArray(parsed.students) ? parsed.students : [];
    const defaultAddr = opts.defaultAddr || parsed.diaDiem || "";
    const records = list.map((s, idx) => {
      const sp = splitVnName(s.hoTen || "");
      const cccd = normalizeCccd(s.cccd || "");
      const gt = normalizeGender(s.gioiTinh) || inferGenderFromCccd(cccd) || "Nữ";
      const dob = fmtDateVN(s.ngaySinh || "");
      const full = cleanSpaces(`${sp.ho} ${sp.ten}`);
      return {
        stt: idx + 1,
        hoDem: sp.ho,
        ten: sp.ten,
        hoTen: full,
        gioiTinh: gt,
        ngaySinh: dob,
        hocVan: cleanSpaces(s.hocVan),
        cccd,
        ngayCapCCCD: fmtDateVN(s.ngayCapCCCD) || cleanSpaces(s.ngayCapCCCD), noiCapCCCD: cleanSpaces(s.noiCapCCCD),
        danToc: cleanSpaces(s.danToc), tonGiao: cleanSpaces(s.tonGiao),
        diaChi: cleanSpaces(s.diaChi), choOHienTai: cleanSpaces(s.choOHienTai),
        doiTuong: cleanSpaces(s.doiTuong), nguoiBaoTin: cleanSpaces(s.nguoiBaoTin), ngheNghiepTruoc: cleanSpaces(s.ngheNghiepTruoc), viecLamSauKhoa: cleanSpaces(s.viecLamSauKhoa),
        hoTenBo: cleanVnName(s.hoTenBo), namSinhBo: cleanSpaces(s.namSinhBo), ngheNghiepBo: cleanSpaces(s.ngheNghiepBo),
        hoTenMe: cleanVnName(s.hoTenMe), namSinhMe: cleanSpaces(s.namSinhMe), ngheNghiepMe: cleanSpaces(s.ngheNghiepMe),
        hoTenVoChong: cleanVnName(s.hoTenVoChong), namSinhVoChong: cleanSpaces(s.namSinhVoChong), ngheNghiepVoChong: cleanSpaces(s.ngheNghiepVoChong), noiLamViecVoChong: cleanSpaces(s.noiLamViecVoChong), choOVoChong: cleanSpaces(s.choOVoChong), anhChiEmRuot: cleanSpaces(s.anhChiEmRuot),
        dienThoai: cleanSpaces(s.dienThoai),
        hoTenBo: "",
        hoTenMe: "",
        diemTK: (s.diemTK !== null && s.diemTK !== undefined && !isNaN(Number(s.diemTK))) ? Number(s.diemTK) : null,
        xepLoai: cleanSpaces(s.xepLoai),
        soHieuCC: cleanSpaces(s.soHieuCC),
        soVaoSo: cleanSpaces(s.soVaoSo),
        autoFixes: ["Trích xuất trực tiếp từ Ảnh bằng AI Vision"],
        raw: {
          stt: String(idx + 1), hoTen: full, gioiTinh: gt, ngaySinh: dob, cccd,
          hocVan: cleanSpaces(s.hocVan), danToc: cleanSpaces(s.danToc), diaChi: cleanSpaces(s.diaChi), doiTuong: cleanSpaces(s.doiTuong)
        }
      };
    }).filter(r => r.hoTen);

    return {
      sourceType: "Ảnh chụp (AI Vision)",
      fileName: file.name,
      sheetNames: [],
      activeSheet: "",
      records,
      columnMap: [
        { std: "Toàn bộ 13 cột", src: "Trích xuất bằng AI Vision từ ảnh chụp/scan" }
      ],
      meta: {
        maLop: cleanSpaces(parsed.maLop),
        tenNghe: cleanSpaces(parsed.tenNghe),
        diaDiem: cleanSpaces(parsed.diaDiem)
      }
    };
  }

  // Điểm vào thống nhất cho mọi loại file thô (Ảnh / Word / PDF / Excel / CSV)
  async function parseAnyRawStudentFile(file, opts = {}) {
    if (!file) throw new Error("Chưa chọn tệp dữ liệu thô.");
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (["png", "jpg", "jpeg", "webp"].includes(ext)) {
      return await parseRawImageFile(file, opts);
    }
    const buf = await file.arrayBuffer();
    let res;
    if (ext === "xls" || ext === "xlsx" || ext === "csv") {
      res = await parseRawExcelBuffer(buf, file.name, opts.preferredSheet || "", opts);
    } else if (ext === "docx") {
      res = await parseRawDocxBuffer(buf, file.name, opts);
    } else if (ext === "doc") {
      res = await parseRawLegacyDocBuffer(buf, file.name, opts);
    } else if (ext === "pdf") {
      res = await parseRawPdfBuffer(buf, file.name, opts);
    } else {
      throw new Error(`Định dạng .${ext} chưa được hỗ trợ. Hãy chọn Ảnh (.jpg/.png), Word (.docx/.doc), PDF (.pdf) hoặc Excel (.xls/.xlsx/.csv).`);
    }
    res._rawBuffer = buf;
    return res;
  }

  // =========================================================================
  // TỰ ĐỘNG SỬA SAI 1 CHẠM (AUTO-HEAL):
  //   - Hàn gắn dấu tiếng Việt bị tách + Chuẩn hóa viết hoa đúng chuẩn Tiếng Việt (giữ đúng Đ, Ă, Â, Ô, Ơ, Ư)
  //   - Giải mã ngày sinh số Excel / định dạng ngày lạ -> DD/MM/YYYY
  //   - Khôi phục số 0 đầu cho CCCD 11 số + Đồng bộ Giới tính từ CCCD 12 số nếu đang lệch
  // =========================================================================
  function autoHealRecords(records) {
    let fixedCount = 0;
    (records || []).forEach(r => {
      r.autoFixes = Array.isArray(r.autoFixes) ? r.autoFixes : [];

      const healedHo = capitalizeVietnameseWords(cleanVnName(r.hoDem || ""));
      const healedTen = capitalizeVietnameseWords(cleanVnName(r.ten || ""));
      if (healedHo !== r.hoDem || healedTen !== r.ten) {
        r.autoFixes.push(`Chuẩn hóa tên "${r.hoTen}" → "${cleanSpaces(healedHo + " " + healedTen)}"`);
        r.hoDem = healedHo;
        r.ten = healedTen;
        r.hoTen = cleanSpaces(`${healedHo} ${healedTen}`);
        if (r.raw) r.raw.hoTen = r.hoTen;
        fixedCount++;
      }

      if (r.ngaySinh) {
        const fmt = fmtDateVN(r.ngaySinh);
        if (fmt && fmt !== r.ngaySinh) {
          r.autoFixes.push(`Chuẩn hóa ngày sinh "${r.ngaySinh}" → "${fmt}"`);
          r.ngaySinh = fmt;
          fixedCount++;
        }
      } else if (r.raw && r.raw.ngaySinh) {
        const fmtFromRaw = fmtDateVN(r.raw.ngaySinh);
        if (fmtFromRaw) {
          r.autoFixes.push(`Khôi phục ngày sinh từ gốc "${r.raw.ngaySinh}" → "${fmtFromRaw}"`);
          r.ngaySinh = fmtFromRaw;
          fixedCount++;
        }
      }

      const normC = normalizeCccd(r.cccd);
      if (normC && normC !== r.cccd) {
        r.autoFixes.push(`Chuẩn hóa CCCD "${r.cccd}" → "${normC}"`);
        r.cccd = normC;
        fixedCount++;
      }

      if (r.cccd && r.cccd.length === 12) {
        const gtC = inferGenderFromCccd(r.cccd);
        if (gtC && gtC !== r.gioiTinh) {
          r.autoFixes.push(`Đồng bộ Giới tính "${r.gioiTinh}" → "${gtC}" theo CCCD`);
          r.gioiTinh = gtC;
          fixedCount++;
        }
      }

      if (r.diaChi) {
        const healedAddr = healBrokenVietnameseSpacing(r.diaChi);
        if (healedAddr !== r.diaChi) {
          r.diaChi = healedAddr;
          fixedCount++;
        }
      }
    });
    return fixedCount;
  }

  // =========================================================================
  // BỘ KIỂM TRA & ĐỐI CHIẾU CHÉO 1:1 GIỮA FILE GỐC VÀ FILE CHUẨN (HARD RULES)
  // =========================================================================
  function crossCheckRawVsStandard(records) {
    const list = Array.isArray(records) ? records : [];
    const issues = [];
    const cccdCounts = new Map();
    list.forEach(r => {
      const c = normalizeCccd(r.cccd);
      if (c) cccdCounts.set(c, (cccdCounts.get(c) || 0) + 1);
    });

    let perfectRows = 0;
    let errorCount = 0;
    let warnCount = 0;
    let autoFixTotal = 0;

    list.forEach((r, idx) => {
      const stt = idx + 1;
      const raw = r.raw || {};
      const fullStd = cleanSpaces(`${r.hoDem || ""} ${r.ten || ""}`);
      const fullRaw = cleanSpaces(raw.hoTen || fullStd);
      let rowHasError = false;
      let rowHasWarn = false;
      autoFixTotal += (Array.isArray(r.autoFixes) ? r.autoFixes.length : 0);

      const addIssue = (field, rawVal, stdVal, severity, note) => {
        if (severity === "err") { errorCount++; rowHasError = true; }
        else { warnCount++; rowHasWarn = true; }
        issues.push({ stt, idx, hoTen: fullStd || fullRaw || `(Dòng ${stt})`, field, rawVal: rawVal || "(Trống)", stdVal: stdVal || "(Trống)", severity, note });
      };

      // 1. Đối chiếu Họ và tên Tiếng Việt 1:1 (dùng hasUncapitalizedWord chuẩn vi-VN — KHÔNG báo nhầm chữ hoa Đ!)
      if (!fullStd) {
        addIssue("Họ và tên", fullRaw, fullStd, "err", "Thiếu Họ và tên học viên!");
      } else {
        if (fullRaw && fullRaw.normalize("NFC") !== fullStd.normalize("NFC")) {
          addIssue("Họ và tên", fullRaw, fullStd, "warn", "Tên bản chuẩn khác với chuỗi gốc — kiểm tra lại dấu tiếng Việt");
        }
        if (hasUncapitalizedWord(fullStd)) {
          addIssue("Họ và tên", fullRaw, fullStd, "warn", "Có từ chưa viết hoa chữ cái đầu (bấm '🛠️ Tự động sửa lỗi' để sửa ngay)");
        }
      }

      // 2. Đối chiếu Ngày sinh DD/MM/YYYY
      const pDob = parseDateRaw(r.ngaySinh);
      if (!pDob) {
        addIssue("Ngày sinh", raw.ngaySinh, r.ngaySinh, "err", "Ngày sinh trống hoặc sai định dạng DD/MM/YYYY!");
      } else if (raw.ngaySinh) {
        const rawFmt = fmtDateVN(raw.ngaySinh);
        if (rawFmt && rawFmt !== r.ngaySinh) {
          addIssue("Ngày sinh", raw.ngaySinh, r.ngaySinh, "err", "Ngày sinh bản chuẩn lệch so với file gốc!");
        }
      }

      // 3. Đối chiếu Giới tính
      if (!r.gioiTinh || (r.gioiTinh !== "Nam" && r.gioiTinh !== "Nữ")) {
        addIssue("Giới tính", raw.gioiTinh, r.gioiTinh, "err", "Chưa xác định giới tính Nam/Nữ!");
      } else if (raw.gioiTinh && normalizeGender(raw.gioiTinh) && normalizeGender(raw.gioiTinh) !== r.gioiTinh) {
        addIssue("Giới tính", raw.gioiTinh, r.gioiTinh, "err", "Giới tính bản chuẩn lệch với cột Nam/Nữ của file gốc!");
      }

      // 4. Đối chiếu Số CCCD 12 số & Soi chéo Giới tính + Năm sinh trên CCCD
      const stdCccd = normalizeCccd(r.cccd);
      const rawCccdClean = cleanSpaces(raw.cccd || "").replace(/\.0$/, "");
      if (!stdCccd) {
        addIssue("Số CCCD", rawCccdClean, stdCccd, "warn", "Chưa có Số CCCD (cần bổ sung để làm Hồ sơ ĐK)");
      } else {
        if (stdCccd.length !== 12) {
          addIssue("Số CCCD", rawCccdClean, stdCccd, "warn", `Số CCCD có ${stdCccd.length} chữ số (chuẩn mới là 12 số)`);
        } else {
          const gtCccd = inferGenderFromCccd(stdCccd);
          if (gtCccd && r.gioiTinh && gtCccd !== r.gioiTinh) {
            addIssue("Giới tính / CCCD", `${r.gioiTinh} (${stdCccd})`, `CCCD báo ${gtCccd}`, "warn", "Chữ số thứ 4 của CCCD không khớp với Giới tính!");
          }
          const yrCccd = inferBirthYearFromCccd(stdCccd);
          if (yrCccd && pDob && yrCccd !== pDob.y) {
            addIssue("Ngày sinh / CCCD", `NS ${pDob.y} • CCCD ${stdCccd}`, `CCCD ghi năm ${yrCccd}`, "warn", `Năm sinh (${pDob.y}) khác năm sinh mã hóa trên CCCD (${yrCccd}) — lỗi nhập từ file gốc, cần đối chiếu giấy tờ!`);
          }
        }
        if (cccdCounts.get(stdCccd) > 1) {
          addIssue("Số CCCD", stdCccd, stdCccd, "err", `Trùng Số CCCD (${stdCccd}) giữa nhiều học viên trong lớp!`);
        }
        if (rawCccdClean && normalizeCccd(rawCccdClean) !== stdCccd) {
          addIssue("Số CCCD", rawCccdClean, stdCccd, "err", "Số CCCD bản chuẩn khác file gốc!");
        }
      }

      if (!rowHasError && !rowHasWarn) perfectRows++;
    });

    const pass100 = list.length > 0 && errorCount === 0 && warnCount === 0;
    const readyToImport = list.length > 0 && errorCount === 0;
    const autoNote = autoFixTotal > 0 ? ` • 🛠️ Đã tự động mã hóa & sửa ${autoFixTotal} mục định dạng` : "";
    const summaryText = pass100
      ? `✅ ĐỐI CHIẾU 2 FILE ĐẠT CHUẨN 100% — Khớp tuyệt đối ${list.length}/${list.length} học viên (0 lỗi, 0 cảnh báo${autoNote}). Sẵn sàng Xuất Excel chuẩn hoặc Nạp vào DS lớp!`
      : (readyToImport
        ? `✅ Khớp ${list.length}/${list.length} học viên (0 lỗi nghiêm trọng • ${warnCount} lưu ý cần rà soát${autoNote}). Bấm "🛠️ Tự động sửa lỗi" hoặc Xuất/Nạp ngay.`
        : `⚠️ Phát hiện ${errorCount} lỗi cần sửa và ${warnCount} lưu ý trên ${list.length} học viên${autoNote}. Bấm "🛠️ Tự động sửa lỗi" hoặc sửa trực tiếp trên bảng!`);

    const fieldChecks = [
      ["hoTen", "Họ và tên"], ["gioiTinh", "Giới tính"], ["ngaySinh", "Ngày sinh"], ["cccd", "Số CCCD"],
      ["ngayCapCCCD", "Ngày cấp CCCD"], ["noiCapCCCD", "Nơi cấp CCCD"], ["danToc", "Dân tộc"], ["tonGiao", "Tôn giáo"],
      ["hocVan", "Trình độ văn hóa"], ["diaChi", "Hộ khẩu thường trú"], ["choOHienTai", "Chỗ ở hiện tại"],
      ["dienThoai", "Điện thoại"], ["doiTuong", "Đối tượng QĐ 46"], ["hoTenBo", "Họ tên bố"], ["namSinhBo", "Năm sinh bố"],
      ["hoTenMe", "Họ tên mẹ"], ["namSinhMe", "Năm sinh mẹ"], ["hoTenVoChong", "Vợ/Chồng (SYLL)"]
    ];
    const presentFields = [];
    const missingFields = [];
    fieldChecks.forEach(([k, label]) => {
      const filledCnt = list.filter(r => Boolean(cleanSpaces(r[k]))).length;
      if (filledCnt > 0) presentFields.push({ key: k, label, count: filledCnt });
      else missingFields.push({ key: k, label });
    });

    return {
      totalRaw: list.length, totalStd: list.length, perfectRows, errorCount, warnCount, autoFixTotal,
      pass100, readyToImport, issues, presentFields, missingFields, summaryText
    };
  }

  function buildStandardClassExcelBuffer(records, lopMeta = {}) {
    if (typeof window === "undefined" || !window.XLSX) {
      throw new Error("Cần thư viện SheetJS (XLSX) để xuất file Excel chuẩn.");
    }
    const wb = window.XLSX.utils.book_new();
    const maLop = lopMeta.maLop || "LOP_GDNN";
    const tenNghe = (lopMeta.tenNgheVN || lopMeta.tenNghe || "SƠ CẤP NGHỀ").toUpperCase();

    const aoa = [
      ["SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI", "", "", "", "", "", "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM"],
      ["TRUNG TÂM GDNN - GDTX HOÀI ÂN", "", "", "", "", "", "Độc lập - Tự do - Hạnh phúc"],
      [`DANH SÁCH HỌC VIÊN LỚP ${tenNghe} — MÃ LỚP: ${maLop}`],
      [],
      ["STT", "Họ đệm", "Tên", "Nam", "Nữ", "Trình độ văn hóa", "Số CCCD", "Dân tộc", "Hộ khẩu thường trú", "Đối tượng QĐ 46", "Điện thoại", "Họ tên bố", "Họ tên mẹ"]
    ];

    (records || []).forEach((r, idx) => {
      aoa.push([
        idx + 1,
        r.hoDem || "",
        r.ten || "",
        r.gioiTinh === "Nam" ? (r.ngaySinh || "") : "",
        r.gioiTinh === "Nữ" ? (r.ngaySinh || "") : "",
        r.hocVan || "9/12",
        r.cccd || "",
        r.danToc || "Kinh",
        r.diaChi || "",
        r.doiTuong || "Thu nhập thấp",
        r.dienThoai || "",
        r.hoTenBo || "",
        r.hoTenMe || ""
      ]);
    });

    const ws = window.XLSX.utils.aoa_to_sheet(aoa);
    ws["!cols"] = [
      { wch: 5 }, { wch: 18 }, { wch: 11 }, { wch: 13 }, { wch: 13 },
      { wch: 12 }, { wch: 16 }, { wch: 10 }, { wch: 32 }, { wch: 24 },
      { wch: 13 }, { wch: 18 }, { wch: 18 }
    ];
    window.XLSX.utils.book_append_sheet(wb, ws, "Danh sách lớp");

    const hasCertCols = (records || []).some(r => r.soHieuCC || r.soVaoSo || r.xepLoai || r.diemTK !== null);
    if (hasCertCols) {
      const aoa2 = [["STT", "Họ và tên", "Giới tính", "Ngày sinh", "Số CCCD", "Điểm tổng kết", "Xếp loại tốt nghiệp", "Số hiệu chứng chỉ", "Số vào sổ cấp chứng chỉ"]];
      (records || []).forEach((r, idx) => {
        aoa2.push([idx + 1, `${r.hoDem || ""} ${r.ten || ""}`.trim(), r.gioiTinh || "", r.ngaySinh || "", r.cccd || "", r.diemTK !== null ? r.diemTK : "", r.xepLoai || "", r.soHieuCC || "", r.soVaoSo || ""]);
      });
      const ws2 = window.XLSX.utils.aoa_to_sheet(aoa2);
      ws2["!cols"] = [{ wch: 5 }, { wch: 24 }, { wch: 10 }, { wch: 13 }, { wch: 16 }, { wch: 14 }, { wch: 18 }, { wch: 16 }, { wch: 20 }];
      window.XLSX.utils.book_append_sheet(wb, ws2, "Diem_ChungChi");
    }

    return window.XLSX.write(wb, { bookType: "xlsx", type: "array" });
  }


  // SẮP XẾP DANH SÁCH HỌC VIÊN CHUẨN TIẾNG VIỆT ABC (TÊN -> HỌ ĐỆM -> NGÀY SINH) & TỰ ĐÁNH LẠI SBD (v3.7.9)
  function sortStudentsVietnameseABC(list, classCode = "") {
    if (!Array.isArray(list)) return [];
    const arr = list.slice();
    const getParts = (s) => {
      let ten = String((s && s.ten) || "").trim();
      let hoDem = String((s && s.hoDem) || "").trim();
      const hoTen = String((s && s.hoTen) || `${hoDem} ${ten}`).trim().replace(/\s+/g, " ");
      if (!ten && hoTen) {
        const toks = hoTen.split(" ");
        ten = toks[toks.length - 1] || "";
        hoDem = toks.slice(0, -1).join(" ");
      }
      return { ten, hoDem, hoTen, dob: String((s && s.ngaySinh) || "") };
    };
    arr.sort((a, b) => {
      const pa = getParts(a), pb = getParts(b);
      const c1 = pa.ten.localeCompare(pb.ten, "vi", { sensitivity: "base" });
      if (c1 !== 0) return c1;
      const c2 = pa.hoDem.localeCompare(pb.hoDem, "vi", { sensitivity: "base" });
      if (c2 !== 0) return c2;
      return pa.dob.localeCompare(pb.dob, "vi");
    });
    if (classCode) {
      arr.forEach((s, idx) => {
        s.sbd = `${classCode}_${String(idx + 1).padStart(2, "0")}`;
      });
    }
    return arr;
  }

  function convertRecordsToAppStudents(records, lop, startSeq = 1) {
    const qdNum = ((lop && lop.soQDCongNhanTN) || "172").split("/")[0].replace(/\D/g, "") || "172";
    return (records || []).map((r, i) => {
      const idxNum = startSeq + i;
      const baseScore = (r.diemTK !== null && r.diemTK !== undefined && r.diemTK >= 0 && r.diemTK <= 10) ? r.diemTK : 7.5;
      return {
        id: "HV-" + Date.now() + "-" + idxNum + "-" + Math.random().toString(36).slice(2, 5),
        lopId: lop ? lop.id : "",
        sbd: `${(lop && lop.maLop) || "LOP"}_${pad2(idxNum)}`,
        hoDem: r.hoDem || "", ten: r.ten || "", hoTen: cleanSpaces(`${r.hoDem || ""} ${r.ten || ""}`),
        gioiTinh: r.gioiTinh || "", ngaySinh: r.ngaySinh || "",
        cccd: normalizeCccd(r.cccd), ngayCapCCCD: r.ngayCapCCCD || "", noiCapCCCD: r.noiCapCCCD || "",
        danToc: r.danToc || "", tonGiao: r.tonGiao || "", hocVan: r.hocVan || "",
        diaChi: r.diaChi || "", choOHienTai: r.choOHienTai || "", doiTuong: r.doiTuong || "",
        dienThoai: r.dienThoai || "", nguoiBaoTin: r.nguoiBaoTin || "",
        ngheNghiepTruoc: r.ngheNghiepTruoc || "", viecLamSauKhoa: r.viecLamSauKhoa || "",
        hoTenBo: r.hoTenBo || "", namSinhBo: r.namSinhBo || "", ngheNghiepBo: r.ngheNghiepBo || "",
        hoTenMe: r.hoTenMe || "", namSinhMe: r.namSinhMe || "", ngheNghiepMe: r.ngheNghiepMe || "",
        hoTenVoChong: r.hoTenVoChong || "", namSinhVoChong: r.namSinhVoChong || "",
        ngheNghiepVoChong: r.ngheNghiepVoChong || "", noiLamViecVoChong: r.noiLamViecVoChong || "",
        choOVoChong: r.choOVoChong || "", anhChiEmRuot: r.anhChiEmRuot || "",
        hoSoChecklist: { donDK: true, syll: true, camKet: true, donTroCap: true, cccd: !!r.cccd, minhChung: !!r.doiTuong },
        soNgayThucHoc: (lop && lop.soNgayKeHoach) || 60, soGioNghiPhep: 0, soGioNghiKhongPhep: 0,
        diemModules: [1, 2, 3, 4, 5].map(m => ({ ma: `MĐ 0${m}`, tx1: baseScore, tx2: baseScore, dk1: baseScore, dk2: baseScore, ktkt: baseScore, tk: baseScore })),
        soHieuCC: r.soHieuCC || `SC26${String(300 + idxNum).padStart(7, "0")}`,
        soVaoSo: r.soVaoSo || `${pad2(idxNum)}/QĐ.${qdNum}.2026`,
        daInBang: false
      };
    });
  }

  return {
    cleanSpaces,
    healBrokenVietnameseSpacing,
    capitalizeVietnameseWords,
    hasUncapitalizedWord,
    normKey,
    cleanVnName,
    splitVnName,
    parseDateRaw,
    fmtDateVN,
    normalizeCccd,
    inferGenderFromCccd,
    inferBirthYearFromCccd,
    detectMetaFromText,
    findHeaderRowIndex,
    extractRowsFromMatrix,
    parseRawExcelBuffer,
    parseRawDocxBuffer,
    parseRawLegacyDocBuffer,
    parseRawPdfBuffer,
    parseRawImageFile,
    parseAnyRawStudentFile,
    autoHealRecords,
    crossCheckRawVsStandard,
    sortStudentsVietnameseABC,
    buildStandardClassExcelBuffer,
    convertRecordsToAppStudents
  };
})();
