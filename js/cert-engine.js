// Động cơ Chuẩn hoá 12 cột & In Chứng chỉ Sơ cấp / Bản sao / Đào tạo thường xuyên (Chuẩn TT 34/2018)
// Đã khắc phục toàn bộ lỗi bản v1: bổ sung parseDocxMultiPage & findMatrixHeaderRowIdx, lọc sạch "0" tên 1 chữ, chuẩn hóa Ordinary, tách sạch Ảnh 3x4
window.GDNN_CERT = (function () {
  const MONTHS_EN = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const FOOTER_STOP_KEYWORDS = [
    "danh sach nay co", "danh sach gom co", "tong cong", "nguoi lap",
    "quan ly dao tao", "giam doc", "pho giam doc", "kt giam doc",
    "giao vu", "hieu truong", "hoai an ngay", "gia lai ngay",
    "noi nhan", "luu vt", "luu hs", "luu:"
  ];

  function cleanSpaces(str) {
    return String(str === null || str === undefined ? "" : str).replace(/\s+/g, " ").trim();
  }

  function cleanVietnameseName(str) {
    const raw = cleanSpaces(str);
    if (!raw || raw === "0" || /^0+$/.test(raw)) return "";
    return cleanSpaces(raw.normalize("NFC").replace(/[^a-zA-ZÀ-ỹ\s]/g, ""));
  }

  function toAsciiName(str) {
    if (!str) return "";
    return cleanSpaces(
      String(str)
        .replace(/Đ/g, "D").replace(/đ/g, "d")
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z\s]/g, "")
    );
  }

  function normalizeKey(str) {
    return toAsciiName(String(str || "")).toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function normalizeFooterText(str) {
    return cleanSpaces(
      String(str || "")
        .replace(/Đ/g, "D").replace(/đ/g, "d")
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .toLowerCase().replace(/[^a-z0-9:\s]/g, " ")
    );
  }

  function isFooterStopRow(rowCells) {
    const text = normalizeFooterText((rowCells || []).join(" "));
    if (!text) return false;
    return FOOTER_STOP_KEYWORDS.some(kw => text.includes(kw));
  }

  function escapeHtml(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function pad2(n) { return String(n).padStart(2, "0"); }

  function splitFullNameVN(full) {
    const cleaned = cleanVietnameseName(full);
    if (!cleaned) return { ho: "", ten: "" };
    const parts = cleaned.split(" ");
    if (parts.length === 1) return { ho: "", ten: parts[0] };
    const ten = parts.pop();
  

  return { ho: parts.join(" "), ten };
  }

  function normalizeGender(raw) {
    const s = cleanSpaces(raw).toLowerCase();
    if (s === "nam" || s === "male" || s === "mr" || s === "m") return "Nam";
    return "Nữ";
  }

  function genderToSalutation(gender) {
    return normalizeGender(gender) === "Nam" ? "Mr" : "Ms";
  }

  function isFailGrade(gradeVN) {
    const k = toAsciiName(gradeVN).toLowerCase();
    return k.includes("khong dat") || k.includes("chua dat") || k === "fail";
  }

  function normalizeStandardGradeVN(rawText) {
    const s = cleanSpaces(String(rawText || "").normalize("NFC"));
    if (!s) return "Khá";
    const k = toAsciiName(s).toLowerCase();
    if (k.includes("khong dat") || k.includes("chua dat") || k === "fail") return "Không đạt";
    if (k.includes("xuat sac") || k === "excellent") return "Xuất sắc";
    if (k.includes("gioi") || k === "very good") return "Giỏi";
    if (k.includes("trung binh kha")) return "Trung bình khá";
    if (k.includes("tb kha") || k === "average good") return "TB Khá";
    if (k.includes("trung binh") || k === "tb" || k === "ordinary" || k === "average") return "Trung bình";
    if (k === "kha" || /\bkha\b/.test(k) || k === "good") return "Khá";
    return s;
  }

  function gradeToEnglish(gradeVN, useOrdinary = true) {
    const k = toAsciiName(gradeVN).toLowerCase();
    if (k.includes("khong dat") || k.includes("chua dat") || k === "fail") return "Fail";
    if (k.includes("xuat sac") || k === "excellent") return "Excellent";
    if (k.includes("gioi") || k === "very good") return "Very good";
    if (k.includes("tb kha") || k.includes("trung binh kha") || k === "average good") return "Average good";
    if (k.includes("trung binh") || k === "tb" || k === "ordinary" || k === "average") return useOrdinary ? "Ordinary" : "Average";
    if (k === "kha" || /\bkha\b/.test(k) || k === "good") return "Good";
    return cleanSpaces(gradeVN) || "Good";
  }

  function normalizeGradeEN(rawEN, gradeVN, useOrdinary = true) {
    const s = cleanSpaces(rawEN);
    const valid = ["Excellent", "Very good", "Good", "Average good", "Ordinary", "Average", "Fail"];
    const matched = valid.find(v => v.toLowerCase() === s.toLowerCase());
    if (matched) {
      if (matched === "Average" && useOrdinary) return "Ordinary";
      return matched;
    }
    return gradeToEnglish(gradeVN, useOrdinary);
  }

  function parseDateFlexible(val) {
    if (val === null || val === undefined || val === "") return null;
    if (typeof val === "number") {
      if (val < 1000) return null;
      if (typeof window !== "undefined" && window.XLSX && window.XLSX.SSF && window.XLSX.SSF.parse_date_code) {
        const p = window.XLSX.SSF.parse_date_code(val);
        if (p && p.y >= 1900 && p.m >= 1 && p.m <= 12 && p.d >= 1 && p.d <= 31) {
          return { d: p.d, m: p.m, y: p.y };
        }
      }
      const dt = new Date(Math.round((val - 25569) * 86400 * 1000));
      if (!isNaN(dt.getTime()) && dt.getUTCFullYear() >= 1900) {
        return { d: dt.getUTCDate(), m: dt.getUTCMonth() + 1, y: dt.getUTCFullYear() };
      }
      return null;
    }
    if (val instanceof Date && !isNaN(val.getTime())) {
      if (val.getFullYear() < 1900) return null;
      return { d: val.getDate(), m: val.getMonth() + 1, y: val.getFullYear() };
    }
    const str = cleanSpaces(val);
    if (!str || /^00:00(:00)?$/.test(str)) return null;

    let m = str.match(/(\d{1,2})\s*[\/\-\.]\s*(\d{1,2})\s*[\/\-\.]\s*(\d{4})/);
    if (m) return { d: parseInt(m[1], 10), m: parseInt(m[2], 10), y: parseInt(m[3], 10) };

    m = str.match(/(\d{4})\s*[\/\-\.]\s*(\d{1,2})\s*[\/\-\.]\s*(\d{1,2})/);
    if (m) return { d: parseInt(m[3], 10), m: parseInt(m[2], 10), y: parseInt(m[1], 10) };

    m = str.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
    if (m) {
      const mi = MONTHS_EN.findIndex(mn => mn.toLowerCase() === m[2].toLowerCase());
      if (mi >= 0) return { d: parseInt(m[1], 10), m: mi + 1, y: parseInt(m[3], 10) };
    }
    return null;
  }

  function formatDateVN(val) {
    const p = parseDateFlexible(val);
    if (!p) return cleanSpaces(val);
    return `${pad2(p.d)}/${pad2(p.m)}/${p.y}`;
  }

  function formatDateEN(val, padDay = false) {
    const p = parseDateFlexible(val);
    if (!p || p.m < 1 || p.m > 12) return cleanSpaces(val);
    return `${padDay ? pad2(p.d) : p.d} ${MONTHS_EN[p.m - 1]} ${p.y}`;
  }

  function isValidSerialCode(val) {
    const s = cleanSpaces(val);
    if (!s || /[^\x00-\x7F]/.test(s)) return false;
    return /^[A-Za-z0-9\-\/\.]{4,}$/.test(s);
  }

  function isValidRegNo(val) {
    const s = cleanSpaces(val);
    if (!s) return false;
    return /\d+\s*\/\s*QĐ/i.test(s) || /^[A-Za-z0-9\.\-\/Đđ]{3,}$/.test(s);
  }

  function makeCertStudent(raw, useOrdinary = true) {
    const hoVN = cleanVietnameseName(raw.hoVN || raw.hoDem || "");
    const tenVN = cleanVietnameseName(raw.tenVN || raw.ten || "");
    let finalHo = hoVN, finalTen = tenVN;
    if (!finalHo && !finalTen && raw.hoTen) {
      const sp = splitFullNameVN(raw.hoTen);
      finalHo = sp.ho; finalTen = sp.ten;
    } else if (finalHo && !finalTen) {
      const sp = splitFullNameVN(finalHo);
      finalHo = sp.ho; finalTen = sp.ten;
    }

    const gender = normalizeGender(raw.gender || raw.gioiTinh || "Nữ");
    const salutation = cleanSpaces(raw.salutation || raw.m) || genderToSalutation(gender);
    const hoTA = cleanSpaces(raw.hoTA) || toAsciiName(finalHo);
    const tenTA = cleanSpaces(raw.tenTA) || toAsciiName(finalTen);
    const dobVN = formatDateVN(raw.dobVN || raw.ngaySinh || "");
    const dobEN = cleanSpaces(raw.dobEN) || formatDateEN(dobVN, false);
    const gradeVN = normalizeStandardGradeVN(raw.gradeVN || raw.xepLoai || "Khá");
    const gradeEN = normalizeGradeEN(raw.gradeEN || "", gradeVN, useOrdinary);
    const fail = isFailGrade(gradeVN);
    const serialNo = fail ? "" : cleanSpaces(raw.serialNo || raw.soHieuCC || "").replace(/\s+/g, "");
    const regNo = fail ? "" : cleanSpaces(raw.regNo || raw.soVaoSo || "").replace(/\s*\/\s*/g, "/").replace(/\s+/g, "");

    return {
      id: raw.id || ("CERT-" + Math.random().toString(36).slice(2, 8)),
      checked: raw.checked !== undefined ? !!raw.checked : !fail,
      printed: !!(raw.printed || raw.daInBang),
      salutation, hoTA, tenTA, dobEN, gradeEN,
      hoVN: finalHo, tenVN: finalTen, dobVN, gender, gradeVN,
      serialNo, regNo
    };
  }

  function getFullVN(st) { return cleanSpaces(`${st.hoVN || ""} ${st.tenVN || ""}`); }
  function getFullEN(st) { return cleanSpaces(`${st.hoTA || ""} ${st.tenTA || ""}`); }

  function findMatrixHeaderRowIdx(matrix) {
    if (!Array.isArray(matrix) || matrix.length === 0) return -1;
    const limit = Math.min(matrix.length, 35);
    for (let r = 0; r < limit; r++) {
      const row = matrix[r] || [];
      const keys = row.map(normalizeKey);
      const joined = keys.join("|");
      if (!joined) continue;
      if (joined.includes("cancu") || joined.includes("quyetdinhso") || joined.includes("conghoaxahoi")) continue;
      const hasName = joined.includes("hovaten") || joined.includes("hota") || (keys.includes("ho") && keys.includes("ten")) || keys.includes("hoten");
      const hasAnchor = keys.includes("stt") || keys.includes("tt") || joined.includes("ngaysinh") || joined.includes("namsinh") || joined.includes("sohieu") || joined.includes("sovaoso") || joined.includes("xeploai") || keys.includes("m");
      if (hasName && hasAnchor) return r;
    }
    return -1;
  }

  function extractStudentsFromMatrix(matrix, merges = [], useOrdinary = true) {
    if (!matrix || matrix.length === 0) return [];
    let headerRowIdx = findMatrixHeaderRowIdx(matrix);
    if (headerRowIdx === -1) headerRowIdx = 0;

    const hRow1 = matrix[headerRowIdx] || [];
    const hRow2 = matrix[headerRowIdx + 1] || [];
    const hRow3 = matrix[headerRowIdx + 2] || [];
    const rowHasSubKeys = (row) => (row || []).some(c => {
      const k = normalizeKey(c);
      return k === "nam" || k === "nu" || k === "totnghiep" || k === "renluyen";
    });
    const hasSubHeader2 = rowHasSubKeys(hRow2);
    const hasSubHeader3 = !hasSubHeader2 && rowHasSubKeys(hRow3);
    const activeSubRow = hasSubHeader2 ? hRow2 : (hasSubHeader3 ? hRow3 : []);
    const headerSpanRows = hasSubHeader3 ? 3 : (hasSubHeader2 ? 2 : 1);

    const colCount = Math.max(hRow1.length, activeSubRow.length);
    const cols = {
      stt: -1, m: -1, hoTA: -1, tenTA: -1, dobEN: -1, gradeEN: -1,
      hoVN: -1, tenVN: -1, fullVN: -1, dobVN: -1, dobMale: -1, dobFemale: -1,
      gender: -1, gradeVN: -1, serial: -1, regNo: -1
    };

    const inheritedParentKey = (c) => {
      const mg = (merges || []).find(m => m.s.r === headerRowIdx && c >= m.s.c && c <= m.e.c);
      return mg ? normalizeKey(hRow1[mg.s.c]) : normalizeKey(hRow1[c]);
    };

    let hoVaTenMergedSpan = false;
    for (let c = 0; c < colCount; c++) {
      const k1 = normalizeKey(hRow1[c]);
      const kParent = inheritedParentKey(c);
      const k2 = headerSpanRows > 1 ? normalizeKey(activeSubRow[c]) : "";
      const kComb = (kParent || k1) + k2;

      if (k2 === "nam") { cols.dobMale = c; continue; }
      if (k2 === "nu") { cols.dobFemale = c; continue; }
      if (k1 === "stt" || k1 === "tt") { cols.stt = c; continue; }
      if (k1 === "m" || k1.includes("danhxung")) { cols.m = c; continue; }
      if (k1 === "hota") { cols.hoTA = c; continue; }
      if (k1 === "tenta") { cols.tenTA = c; continue; }
      if (k1.includes("ngaysinhta") || k1.includes("dateofbirth")) { cols.dobEN = c; continue; }
      if (k1.includes("xltnta") || k1.includes("graduationgrade")) { cols.gradeEN = c; continue; }
      if (k1 === "ho" || k1 === "hodem" || k1 === "hovatendem") { cols.hoVN = c; continue; }
      if (k1 === "ten") { cols.tenVN = c; continue; }

      if (k1.includes("hovaten") || k1 === "hoten") {
        const isMergedRight = (merges || []).some(mg => mg.s.r === headerRowIdx && mg.s.c === c && mg.e.c > c);
        const nextEmpty = (c + 1 < colCount) && normalizeKey(hRow1[c + 1]) === "" && normalizeKey(activeSubRow[c + 1]) === "";
        if (isMergedRight || nextEmpty) { cols.hoVN = c; cols.tenVN = c + 1; hoVaTenMergedSpan = true; }
        else { cols.fullVN = c; }
        continue;
      }

      if (k1.includes("ngaysinh") || k1.includes("namsinh")) { if (cols.dobVN === -1) cols.dobVN = c; continue; }
      if (k1.includes("gioitinh") || k1 === "gender") { cols.gender = c; continue; }
      if (kComb.includes("renluyen")) continue;
      if ((kComb.includes("xeploai") && kComb.includes("totnghiep")) || kComb === "xltn" || kComb === "xeploaitn" || k2 === "totnghiep") {
        cols.gradeVN = c; continue;
      }
      if (k1.includes("xeploai") && !kComb.includes("renluyen") && cols.gradeVN === -1) { cols.gradeVN = c; continue; }
      if (k1.includes("sohieu") || k1.includes("serial")) { cols.serial = c; continue; }
      if (k1.includes("sovaoso") || k1.includes("vaoso") || k1.includes("regno")) { cols.regNo = c; continue; }
    }

    const list = [];
    for (let r = headerRowIdx + headerSpanRows; r < matrix.length; r++) {
      const row = matrix[r];
      if (!row || row.every(cell => cleanSpaces(cell) === "")) continue;
      if (list.length > 0 && isFooterStopRow(row)) break;

      if (cols.stt !== -1) {
        const sttVal = cleanSpaces(row[cols.stt]);
        if (sttVal && !/^\d+$/.test(sttVal)) { if (list.length > 0) break; continue; }
        if (!sttVal && list.length > 0 && !row.some(c => parseDateFlexible(c) !== null)) continue;
      }

      let gender = "Nữ";
      let rawDob = cols.dobVN !== -1 ? row[cols.dobVN] : "";
      if (cols.gender !== -1 && cleanSpaces(row[cols.gender]) !== "") {
        gender = normalizeGender(row[cols.gender]);
      } else if (cols.dobMale !== -1 || cols.dobFemale !== -1) {
        const mVal = cols.dobMale !== -1 ? row[cols.dobMale] : "";
        const fVal = cols.dobFemale !== -1 ? row[cols.dobFemale] : "";
        if (parseDateFlexible(mVal)) { gender = "Nam"; if (!rawDob) rawDob = mVal; }
        else if (parseDateFlexible(fVal)) { gender = "Nữ"; if (!rawDob) rawDob = fVal; }
      }
      const hasValidDob = parseDateFlexible(rawDob) !== null;

      let hoVN = "", tenVN = "";
      if (cols.hoVN !== -1 && cols.tenVN !== -1) {
        hoVN = cleanVietnameseName(row[cols.hoVN]);
        tenVN = cleanVietnameseName(row[cols.tenVN]);
        if (hoVN && !tenVN && (!hoVaTenMergedSpan || hasValidDob)) {
          const sp = splitFullNameVN(hoVN); hoVN = sp.ho; tenVN = sp.ten;
        }
      } else if (cols.fullVN !== -1) {
        const sp = splitFullNameVN(row[cols.fullVN]); hoVN = sp.ho; tenVN = sp.ten;
      }
      if (!hoVN && !tenVN) continue;

      const cleanSerialCell = cols.serial !== -1 ? cleanSpaces(row[cols.serial]).replace(/\s+/g, "") : "";
      const cleanRegCell = cols.regNo !== -1 ? cleanSpaces(row[cols.regNo]).replace(/\s*\/\s*/g, "/").replace(/\s+/g, "") : "";
      let serialNo = isValidSerialCode(cleanSerialCell) ? cleanSerialCell : "";
      let regNo = isValidRegNo(cleanRegCell) ? cleanRegCell : "";
      if (!serialNo || !regNo) {
        row.forEach(cell => {
          const s = cleanSpaces(cell).replace(/\s*\/\s*/g, "/").replace(/\s+/g, "");
          if (!serialNo && /^(SC|DT)\d{4,}$/i.test(s)) serialNo = s;
          if (!regNo && /^\d+\/QĐ/i.test(s)) regNo = s;
        });
      }

      const rawGrade = cols.gradeVN !== -1 ? cleanSpaces(row[cols.gradeVN]) : "";
      const gradeVN = normalizeStandardGradeVN(rawGrade || "Khá");
      if (!hasValidDob && (!tenVN || (!serialNo && !regNo && !rawGrade))) continue;

      list.push(makeCertStudent({
        salutation: cols.m !== -1 ? row[cols.m] : "",
        hoTA: cols.hoTA !== -1 ? row[cols.hoTA] : "",
        tenTA: cols.tenTA !== -1 ? row[cols.tenTA] : "",
        dobEN: cols.dobEN !== -1 ? row[cols.dobEN] : "",
        gradeEN: cols.gradeEN !== -1 ? row[cols.gradeEN] : "",
        hoVN, tenVN, dobVN: rawDob, gender, gradeVN, serialNo, regNo
      }, useOrdinary));
    }
    return list;
  }

  function extractDocxCellText(tc) {
    const paras = Array.from(tc.getElementsByTagNameNS("*", "p"));
    if (paras.length === 0) return cleanSpaces(String(tc.textContent || "").normalize("NFC"));
    const pTexts = paras.map(p => {
      let out = "";
      const nodes = p.getElementsByTagNameNS("*", "*");
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        let insideFallback = false;
        for (let cur = el.parentNode; cur && cur !== p; cur = cur.parentNode) {
          if (cur.localName === "Fallback") { insideFallback = true; break; }
        }
        if (insideFallback) continue;
        if (el.localName === "t") out += el.textContent || "";
        else if (el.localName === "tab" || el.localName === "br") out += " ";
      }
      return cleanSpaces(out.normalize("NFC"));
    }).filter(Boolean);
    return cleanSpaces(pTexts.join(" "));
  }

  function parseDocxTableElement(tbl) {
    const rows = Array.from(tbl.childNodes).filter(n => n.localName === "tr");
    const matrix = [], merges = [];
    rows.forEach((tr, rIdx) => {
      const cells = Array.from(tr.childNodes).filter(n => n.localName === "tc");
      const rowArr = [];
      let colIdx = 0;
      cells.forEach(tc => {
        const tcPr = Array.from(tc.childNodes).find(n => n.localName === "tcPr");
        let gridSpan = 1;
        if (tcPr) {
          const gs = Array.from(tcPr.childNodes).find(n => n.localName === "gridSpan");
          if (gs) {
            const val = gs.getAttribute("w:val") || gs.getAttribute("val");
            if (val && parseInt(val, 10) > 1) gridSpan = parseInt(val, 10);
          }
        }
        const txt = extractDocxCellText(tc);
        if (gridSpan > 1) merges.push({ s: { r: rIdx, c: colIdx }, e: { r: rIdx, c: colIdx + gridSpan - 1 } });
        rowArr.push(txt);
        for (let k = 1; k < gridSpan; k++) rowArr.push("");
        colIdx += gridSpan;
      });
      matrix.push(rowArr);
    });
    return { matrix, merges };
  }

  async function parseDocxMultiPage(arrayBuffer, fileName = "", useOrdinary = true) {
    if (typeof window === "undefined" || !window.JSZip) throw new Error("Cần thư viện JSZip để đọc file Word (.docx).");
    const zip = await window.JSZip.loadAsync(arrayBuffer);
    const docEntry = zip.file("word/document.xml");
    if (!docEntry) throw new Error("Tệp .docx không hợp lệ (thiếu word/document.xml).");
    const xmlStr = await docEntry.async("string");
    const xmlDoc = new DOMParser().parseFromString(xmlStr, "application/xml");
    const allParas = Array.from(xmlDoc.getElementsByTagNameNS("*", "p"));
    const headerText = allParas.slice(0, 60).map(p => cleanSpaces(p.textContent || "")).filter(Boolean).join("\n");
    const tables = Array.from(xmlDoc.getElementsByTagNameNS("*", "tbl"));
    if (tables.length === 0) return { students: [], info: "Không có bảng dữ liệu", rawText: headerText };

    let bestStudents = [], bestTableInfo = "";
    tables.forEach((tbl, idx) => {
      const { matrix, merges } = parseDocxTableElement(tbl);
      const list = extractStudentsFromMatrix(matrix, merges, useOrdinary);
      if (list.length > bestStudents.length) { bestStudents = list; bestTableInfo = `Bảng ${idx + 1}/${tables.length}`; }
    });
    if (tables.length > 1) {
      const mergedAll = []; let matchedCount = 0;
      tables.forEach(tbl => {
        const { matrix, merges } = parseDocxTableElement(tbl);
        const list = extractStudentsFromMatrix(matrix, merges, useOrdinary);
        if (list.length > 0) { matchedCount++; mergedAll.push(...list); }
      });
      if (mergedAll.length > bestStudents.length) { bestStudents = mergedAll; bestTableInfo = `Gộp ${matchedCount}/${tables.length} bảng`; }
    }
    return { students: bestStudents, info: bestTableInfo || "Word .docx", rawText: headerText };
  }

  async function parsePdfMultiPage(arrayBuffer, fileName = "", useOrdinary = true) {
    if (typeof window === "undefined" || !window.pdfjsLib) throw new Error("Chưa tải được thư viện PDF.js.");
    if (window.pdfjsLib.GlobalWorkerOptions && !window.pdfjsLib.GlobalWorkerOptions.workerSrc) window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
    const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const totalPages = pdf.numPages;
    let totalChars = 0, fullText = "";
    const allStudents = [], matchedPages = [];

    for (let pNum = 1; pNum <= totalPages; pNum++) {
      const page = await pdf.getPage(pNum);
      const content = await page.getTextContent();
      const linesMap = [];
      content.items.forEach(it => {
        if (!it || !it.str || !it.str.trim()) return;
        const x = it.transform ? it.transform[4] : 0;
        const y = it.transform ? it.transform[5] : 0;
        totalChars += it.str.length;
        let line = linesMap.find(l => Math.abs(l.y - y) <= 3.5);
        if (!line) { line = { y, items: [] }; linesMap.push(line); }
        line.items.push({ str: it.str, x });
      });
      linesMap.sort((a, b) => b.y - a.y);

      const pageLines = linesMap.map(l => {
        l.items.sort((a, b) => a.x - b.x);
        return { y: l.y, text: cleanSpaces(l.items.map(i => i.str).join(" ")) };
      });
      fullText += "\n" + pageLines.map(l => l.text).join("\n");

      let pageFound = 0;
      for (const l of pageLines) {
        if (isFooterStopRow([l.text])) break;
        const mStt = l.text.match(/^(\d{1,3})\s+(.+?)\s+(\d{1,2}\/\d{1,2}\/\d{4})\s*(.*)$/);
        if (!mStt) continue;
        const rawName = cleanVietnameseName(mStt[2]);
        if (!rawName || rawName.length < 2) continue;
        const rest = mStt[4] || "";
        const sp = splitFullNameVN(rawName);
        const mSerial = rest.match(/((?:SC|DT)\d{5,})/i);
        const mReg = rest.match(/(\d+\/QĐ[\.\w]*)/i);
        let gender = (/\bNam\b/i.test(rest) || /\bVăn\b|\bNhật\b|\bCông\b|\bQuốc\b|\bMinh\b/.test(sp.ho)) ? "Nam" : "Nữ";
        let gradeVN = "Khá";
        if (/Xuất\s*sắc/i.test(rest)) gradeVN = "Xuất sắc";
        else if (/Giỏi/i.test(rest)) gradeVN = "Giỏi";
        else if (/TB\s*Khá|Trung\s*bình\s*khá/i.test(rest)) gradeVN = "TB Khá";
        else if (/Trung\s*bình/i.test(rest)) gradeVN = "Trung bình";
        else if (/Không\s*đạt/i.test(rest)) gradeVN = "Không đạt";

        allStudents.push(makeCertStudent({
          hoVN: sp.ho, tenVN: sp.ten, dobVN: mStt[3], gender, gradeVN,
          serialNo: mSerial ? mSerial[1] : "", regNo: mReg ? mReg[1] : ""
        }, useOrdinary));
        pageFound++;
      }
      if (pageFound > 0) matchedPages.push(pNum);
    }
    if (totalChars < 20) return { isScanned: true, students: [], info: "PDF Scan", rawText: "" };
    return { isScanned: false, students: allStudents, info: matchedPages.length ? `Trang ${matchedPages.join(", ")} / ${totalPages}` : `0 / ${totalPages} trang`, rawText: fullText };
  }

  function detectMetadataFromText(rawText, fileName = "", vocations = []) {
    const nfc = String(rawText || "").normalize("NFC");
    const norm = toAsciiName(nfc).toLowerCase();
    const result = {};
    const mClass = nfc.match(/mã\s*lớp[:\s]*([A-Z]{2,6}\.\d{1,2}\.\d{2,4})/i) || fileName.match(/([A-Z]{2,6}\.\d{1,2}\.\d{2,4})/i);
    if (mClass) result.classCode = mClass[1].trim().toUpperCase();
    for (const v of vocations) {
      const k = toAsciiName(v.vn).toLowerCase();
      if (k && norm.includes(k)) { result.vocationId = v.id; break; }
    }
    if (!result.vocationId) {
      if (norm.includes("cntt") || norm.includes("cong nghe thong tin")) result.vocationId = "cntt_co_ban";
      else if (norm.includes("dien dan dung")) result.vocationId = "dien_dan_dung";
      else if (norm.includes("may cong nghiep")) result.vocationId = "may_cong_nghiep";
      else if (norm.includes("che bien mon an")) result.vocationId = "che_bien_mon_an";
      else if (norm.includes("nhan giong nam") || /nấm/i.test(nfc)) result.vocationId = "trong_nam";
      else if (norm.includes("lon rung") || norm.includes("lon nuoi tha")) result.vocationId = "nuoi_lon";
      else if (norm.includes("trong rau")) result.vocationId = "trong_rau_an_toan";
    }
    const mDate = nfc.match(/kèm\s*theo\s*quyết\s*định[^\n]*?ngày\s*(\d{1,2})\s*[\/\-\.]\s*(\d{1,2})\s*[\/\-\.]\s*(\d{4})/i) ||
                  nfc.match(/(?:hoài\s*ân|gia\s*lai)[,\s]+ngày\s*(\d{1,2})\s*tháng\s*(\d{1,2})\s*năm\s*(\d{4})/i);
    if (mDate) result.issueDate = `${mDate[3]}-${pad2(parseInt(mDate[2], 10))}-${pad2(parseInt(mDate[1], 10))}`;
    return result;
  }

  function convertClassToCertList(yearData, lopId, useOrdinary = true) {
    const lop = yearData.lopList.find(l => l.id === lopId);
    if (!lop) return [];
    const students = yearData.hocVienList.filter(h => h.lopId === lopId);
    return students.map((hv, idx) => {
      const res = window.GDNN_WORKFLOW ? window.GDNN_WORKFLOW.calcStudentCourseResult(hv) : { xepLoai: "Khá", dat: true };
      const qdNum = (lop.soQDCongNhanTN || "172").split("/")[0].replace(/\D/g, "") || "172";
      const yr = (lop.ngayQDCongNhanTN || "2026").slice(0, 4) || "2026";
      return makeCertStudent({
        id: hv.id, hoVN: hv.hoDem, tenVN: hv.ten, hoTen: hv.hoTen,
        gender: hv.gioiTinh, dobVN: hv.ngaySinh, gradeVN: res.xepLoai,
        serialNo: hv.soHieuCC || "", regNo: hv.soVaoSo || `${pad2(idx + 1)}/QĐ.${qdNum}.${yr}`,
        printed: !!hv.daInBang
      }, useOrdinary);
    });
  }

  function runQaCheck(list) {
    const serialCounts = {}, regCounts = {};
    list.forEach(s => {
      if (s.serialNo) serialCounts[s.serialNo] = (serialCounts[s.serialNo] || 0) + 1;
      if (s.regNo) regCounts[s.regNo] = (regCounts[s.regNo] || 0) + 1;
    });
    return list.map((st, idx) => {
      const warns = [];
      if (isFailGrade(st.gradeVN)) warns.push("Không đạt (tự động bỏ qua không in phôi)");
      else {
        if (!st.tenVN) warns.push("Thiếu Tên tiếng Việt");
        if (!parseDateFlexible(st.dobVN)) warns.push("Ngày sinh sai định dạng DD/MM/YYYY");
        if (!st.serialNo) warns.push("Thiếu Số hiệu chứng chỉ");
        if (!st.regNo) warns.push("Thiếu Số vào sổ cấp chứng chỉ");
        if (st.serialNo && serialCounts[st.serialNo] > 1) warns.push(`Trùng Số hiệu (${st.serialNo})`);
        if (st.regNo && regCounts[st.regNo] > 1) warns.push(`Trùng Số vào sổ (${st.regNo})`);
        if (/[^a-zA-Z\s]/.test(getFullEN(st))) warns.push("Tên tiếng Anh còn dấu");
      }
      return { index: idx, student: st, warns };
    });
  }

  function buildCertificateHTML(st, opts = {}) {
    const certType = opts.certType || "so_cap";
    const vocVN = opts.vocVN || "Kỹ năng sử dụng CNTT cơ bản";
    const vocEN = opts.vocEN || "Basic skills of using information technology";
    const place = opts.issuePlace || "Gia Lai";
    const pDate = parseDateFlexible(opts.issueDate || "2026-12-01") || { d: 1, m: 12, y: 2026 };
    const dateVN = `${place}, ngày ${pad2(pDate.d)} tháng ${pad2(pDate.m)} năm ${pDate.y}`;
    const dateEN = `${place}, ${pDate.d} ${MONTHS_EN[pDate.m - 1]} ${pDate.y}`;
    const signerRole = opts.signerRole || "GIÁM ĐỐC";
    const signerName = opts.signerName || "Nguyễn Thanh Trực";
    const showPhoto = opts.showPhotoBox !== false;
    const dataOnly = !!opts.dataOnlyMode;
    const isPreview = opts.isPreview !== false;
    const showGrid = !!opts.showGrid;
    const ox = opts.offsetX || 0, oy = opts.offsetY || 0;
    const topStart = opts.topStart || 86, fontSize = opts.fontSize || 14;
    const colGap = opts.colGap || 0, signGap = Math.max(64, Number(opts.signGap) || 84), footerGap = opts.footerGap || 105;
    const bgImg = opts.bgImageDataUrl || "", bgOpacity = opts.bgOpacity || 0.5, hideBgOnPrint = opts.bgHideOnPrint !== false;
    const fail = isFailGrade(st.gradeVN);
    const courseDays = opts.courseDays || 15;
    const courseFrom = formatDateVN(opts.courseFrom || "2026-10-05");
    const courseTo = formatDateVN(opts.courseTo || "2026-10-25");
    const courseLocationVN = opts.courseLocationVN || "Trung tâm GDNN-GDTX Hoài Ân, Gia Lai";
    const courseLocationEN = toAsciiName(courseLocationVN) || "Hoai An VET Center, Gia Lai";

    const typeBadge = certType === "ban_sao"
      ? "BẢN SAO CHỨNG CHỈ SƠ CẤP (Phụ lục 2 — TT 34/2018)"
      : (certType === "thuong_xuyen"
        ? "CHỨNG CHỈ ĐÀO TẠO THƯỜNG XUYÊN (Phụ lục 3 — TT 34/2018)"
        : "CHỨNG CHỈ SƠ CẤP BẬC 1 (Phụ lục 1 — TT 34/2018)");

    const bgHtml = bgImg ? `<img src="${bgImg}" class="cert-bg-img ${hideBgOnPrint ? "hide-bg-on-print" : ""}" style="opacity:${bgOpacity};" alt="Phôi" />` : "";
    const gridHtml = showGrid ? `<div class="test-grid-overlay"></div><div class="test-grid-label">LƯỚI CANH PHÔI 10mm × 10mm (X=${ox}mm, Y=${oy}mm)</div>` : "";
    const guideHtml = isPreview ? `<div class="cert-guide"></div>` : "";
    const failBanner = (isPreview && fail) ? `<div class="cert-guide-fail-banner">⚠️ HỌC VIÊN KHÔNG ĐẠT (FAIL) — KHÔNG IN PHÔI CHỨNG CHỈ</div>` : "";
    const colorVoc = opts.colorVoc || "#000000";
    const colorData = opts.colorData || "#000000";
    const colorLabel = opts.colorLabel || "#000000";
    const colorBorder = opts.colorBorder || "#000000";
    const formAccentBg = opts.formAccentBg || "#ffffff";
    const customFormHtml = String(opts.customFormHtml || "").trim();
    const styleVars = `--offset-x:${ox}mm; --offset-y:${oy}mm; --top-start:${topStart}mm; --cert-font-size:${fontSize}pt; --col-gap:${colGap}mm; --sign-gap:${signGap}mm; --footer-gap:${footerGap}mm; --cert-color-voc:${colorVoc}; --cert-color-data:${colorData}; --cert-color-label:${colorLabel}; --cert-color-border:${colorBorder};`;

    const middleLeft = certType === "thuong_xuyen"
      ? `<div class="abs-field en-grade-lbl field-lbl">Course duration:</div>
         <div class="abs-field en-grade-val" style="left:49mm;font-weight:normal;"><b>${courseDays}</b> days (${courseFrom} - ${courseTo})</div>
         <div class="abs-field" style="left:13mm;top:calc(var(--top-start,86mm) + 41mm);font-size:12pt;">At: <b>${escapeHtml(courseLocationEN)}</b></div>`
      : `<div class="abs-field en-grade-lbl field-lbl">Graduation grade:</div>
         <div class="abs-field en-grade-val">${escapeHtml(st.gradeEN)}</div>`;

    const middleRight = certType === "thuong_xuyen"
      ? `<div class="abs-field vn-grade-lbl field-lbl">Thời gian học:</div>
         <div class="abs-field vn-grade-val" style="left:calc(183mm + var(--col-gap,0mm));font-weight:normal;"><b>${courseDays}</b> ngày (${courseFrom} - ${courseTo})</div>
         <div class="abs-field" style="left:calc(149.5mm + var(--col-gap,0mm));top:calc(var(--top-start,86mm) + 41mm);font-size:12pt;">Tại: <b>${escapeHtml(courseLocationVN)}</b></div>`
      : `<div class="abs-field vn-grade-lbl field-lbl">Xếp loại tốt nghiệp:</div>
         <div class="abs-field vn-grade-val">${escapeHtml(st.gradeVN)}</div>`;

    const copyTagEN = certType === "ban_sao" ? `<div class="abs-field field-lbl" style="left:6mm;top:calc(var(--top-start,86mm) - 10mm);width:138mm;text-align:center;font-size:11pt;color:#b91c1c;font-weight:bold;">CERTIFIED COPY</div>` : "";
    const copyTagVN = certType === "ban_sao" ? `<div class="abs-field field-lbl" style="left:calc(149mm + var(--col-gap,0mm));top:calc(var(--top-start,86mm) - 10mm);width:134mm;text-align:center;font-size:11pt;color:#b91c1c;font-weight:bold;">BẢN SAO</div>` : "";

    if (customFormHtml) {
      const mergedCustom = customFormHtml
        .replace(/\{\{\s*VOC_VN\s*\}\}/gi, escapeHtml(vocVN))
        .replace(/\{\{\s*VOC_EN\s*\}\}/gi, escapeHtml(vocEN))
        .replace(/\{\{\s*FULL_VN\s*\}\}/gi, escapeHtml(getFullVN(st)))
        .replace(/\{\{\s*FULL_EN\s*\}\}/gi, escapeHtml(getFullEN(st)))
        .replace(/\{\{\s*SALUTATION\s*\}\}/gi, escapeHtml(st.salutation))
        .replace(/\{\{\s*GENDER\s*\}\}/gi, escapeHtml(st.gender))
        .replace(/\{\{\s*DOB_VN\s*\}\}/gi, escapeHtml(st.dobVN))
        .replace(/\{\{\s*DOB_EN\s*\}\}/gi, escapeHtml(st.dobEN))
        .replace(/\{\{\s*GRADE_VN\s*\}\}/gi, escapeHtml(st.gradeVN))
        .replace(/\{\{\s*GRADE_EN\s*\}\}/gi, escapeHtml(st.gradeEN))
        .replace(/\{\{\s*DATE_VN\s*\}\}/gi, escapeHtml(dateVN))
        .replace(/\{\{\s*DATE_EN\s*\}\}/gi, escapeHtml(dateEN))
        .replace(/\{\{\s*SIGNER_ROLE\s*\}\}/gi, escapeHtml(signerRole))
        .replace(/\{\{\s*SIGNER_NAME\s*\}\}/gi, escapeHtml(signerName))
        .replace(/\{\{\s*SERIAL_NO\s*\}\}/gi, escapeHtml(st.serialNo))
        .replace(/\{\{\s*REG_NO\s*\}\}/gi, escapeHtml(st.regNo));
      return `
        <div class="cert-page ${showPhoto ? "" : "hide-photo-border"} ${dataOnly ? "data-only-mode" : ""}" style="background:${escapeHtml(formAccentBg)};">
          ${bgHtml}${guideHtml}${failBanner}${gridHtml}
          <div class="cert-inner" style="${styleVars}">${mergedCustom}</div>
        </div>`;
    }

    return `
      <div class="cert-page ${showPhoto ? "" : "hide-photo-border"} ${dataOnly ? "data-only-mode" : ""}" style="background:${escapeHtml(formAccentBg)};">
        ${bgHtml}${guideHtml}${failBanner}${gridHtml}
        <div class="cert-inner" style="${styleVars}">
          ${copyTagEN}
          <div class="abs-field en-vocation">${escapeHtml(vocEN)}</div>
          <div class="abs-field en-upon-lbl field-lbl">Upon:</div>
          <div class="abs-field en-upon-val">${escapeHtml(st.salutation)} ${escapeHtml(getFullEN(st))}</div>
          <div class="abs-field en-dob-lbl field-lbl">Date of birth:</div>
          <div class="abs-field en-dob-val">${escapeHtml(st.dobEN)}</div>
          ${middleLeft}
          <div class="en-photo-box">Ảnh 3x4</div>
          <div class="abs-field en-date">${escapeHtml(dateEN)}</div>
          <div class="abs-field en-reg-lbl field-lbl">Reg. No:</div>
          <div class="abs-field en-reg-val">${escapeHtml(st.regNo)}</div>

          ${copyTagVN}
          <div class="abs-field vn-vocation">${escapeHtml(vocVN)}</div>
          <div class="abs-field vn-cho-lbl field-lbl">Cho:</div>
          <div class="abs-field vn-cho-val">${escapeHtml(getFullVN(st))}</div>
          <div class="abs-field vn-gender-lbl field-lbl">Giới tính:</div>
          <div class="abs-field vn-gender-val">${escapeHtml(st.gender)}</div>
          <div class="abs-field vn-dob-lbl field-lbl">Ngày sinh:</div>
          <div class="abs-field vn-dob-val">${escapeHtml(st.dobVN)}</div>
          ${middleRight}
          <div class="abs-field vn-date">${escapeHtml(dateVN)}</div>
          <div class="abs-field vn-role">${escapeHtml(signerRole)}</div>
          <div class="abs-field vn-signer">${escapeHtml(signerName)}</div>
          <div class="abs-field vn-serial-lbl field-lbl">Số hiệu:</div>
          <div class="abs-field vn-serial-val">${escapeHtml(st.serialNo)}</div>
          <div class="abs-field vn-reg-lbl field-lbl">Số vào sổ cấp chứng chỉ:</div>
          <div class="abs-field vn-reg-val">${escapeHtml(st.regNo)}</div>
        </div>
      </div>`;
  }

  function buildExcel12ColsBuffer(list) {
    if (typeof window === "undefined" || !window.XLSX) throw new Error("Cần thư viện SheetJS (XLSX) để xuất Excel.");
    const rows = list.map(st => ({
      "M": st.salutation, "Họ TA": st.hoTA, "Tên TA": st.tenTA, "Ngày Sinh TA": st.dobEN, "XLTN T.A": st.gradeEN,
      "Họ": st.hoVN, "Tên": st.tenVN, "Ngày sinh": st.dobVN, "Giới tính": st.gender,
      "Xếp loại tốt nghiệp": st.gradeVN, "Số hiệu chứng chỉ": st.serialNo, "Số vào sổ cấp chứng chỉ": st.regNo
    }));
    const wb = window.XLSX.utils.book_new();
    const ws = window.XLSX.utils.json_to_sheet(rows);
    ws["!cols"] = [{ wch: 5 }, { wch: 18 }, { wch: 11 }, { wch: 18 }, { wch: 14 }, { wch: 18 }, { wch: 11 }, { wch: 13 }, { wch: 10 }, { wch: 16 }, { wch: 16 }, { wch: 18 }];
    window.XLSX.utils.book_append_sheet(wb, ws, "DS_ChuanHoa_12Cot");
    return window.XLSX.write(wb, { bookType: "xlsx", type: "array" });
  }

  function buildWord12ColsHtml(list) {
    const rowsHtml = list.map(st => `<tr>
      <td style="text-align:center;">${escapeHtml(st.salutation)}</td><td>${escapeHtml(st.hoTA)}</td><td>${escapeHtml(st.tenTA)}</td>
      <td>${escapeHtml(st.dobEN)}</td><td>${escapeHtml(st.gradeEN)}</td><td>${escapeHtml(st.hoVN)}</td><td>${escapeHtml(st.tenVN)}</td>
      <td style="text-align:center;">${escapeHtml(st.dobVN)}</td><td style="text-align:center;">${escapeHtml(st.gender)}</td>
      <td>${escapeHtml(st.gradeVN)}</td><td style="text-align:center;">${escapeHtml(st.serialNo)}</td><td style="text-align:center;">${escapeHtml(st.regNo)}</td>
    </tr>`).join("");
    return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8" /><style>
  @page Section1 { size: 29.7cm 21.0cm; mso-page-orientation: landscape; margin: 0.6cm; }
  div.Section1 { page: Section1; font-family: "Times New Roman", serif; font-size: 10pt; }
  table { width: 100%; border-collapse: collapse; font-family: "Times New Roman", serif; font-size: 10pt; }
  th, td { border: 0.75pt solid #000; padding: 3pt 4pt; }
  th { font-weight: bold; text-align: center; background: #f2f2f2; }
</style></head><body><div class="Section1"><table><thead><tr>
  <th>M</th><th>Họ TA</th><th>Tên TA</th><th>Ngày Sinh TA</th><th>XLTN T.A</th><th>Họ</th><th>Tên</th>
  <th>Ngày sinh</th><th>Giới tính</th><th>Xếp loại tốt nghiệp</th><th>Số hiệu chứng chỉ</th><th>Số vào sổ cấp chứng chỉ</th>
</tr></thead><tbody>${rowsHtml}</tbody></table></div></body></html>`;
  }

  function buildWordCertsDocHtml(list, opts = {}) {
    const certType = opts.certType || "so_cap";
    const vocVN = opts.vocVN || "", vocEN = opts.vocEN || "", place = opts.issuePlace || "Gia Lai";
    const pDate = parseDateFlexible(opts.issueDate || "2026-12-01") || { d: 1, m: 12, y: 2026 };
    const dateVN = `${place}, ngày ${pad2(pDate.d)} tháng ${pad2(pDate.m)} năm ${pDate.y}`;
    const dateEN = `${place}, ${pDate.d} ${MONTHS_EN[pDate.m - 1]} ${pDate.y}`;
    const signerRole = opts.signerRole || "GIÁM ĐỐC", signerName = opts.signerName || "Nguyễn Thanh Trực";
    const showPhoto = opts.showPhotoBox !== false;
    const dataOnly = !!opts.dataOnlyMode;
    const ox = Number(opts.offsetX || 0), oy = Number(opts.offsetY || 0);
    const topCm = (Math.max(10, Math.min(145, (Number(opts.topStart) || 86) + oy)) / 10).toFixed(2);
    const leftCm = (Math.max(5, Math.min(50, (opts.marginLeft !== undefined ? Number(opts.marginLeft) : 13) + ox)) / 10).toFixed(2);
    const rightCm = (Math.max(5, Math.min(50, (opts.marginRight !== undefined ? Number(opts.marginRight) : 12) - ox)) / 10).toFixed(2);
    const botCm = (Math.max(5, Math.min(40, opts.marginBottom !== undefined ? Number(opts.marginBottom) : 10)) / 10).toFixed(2);
    const fs = Number(opts.fontSize) || 14;
    const signPt = opts.wordSignGap !== undefined ? Number(opts.wordSignGap) : 52;
    const cVoc = opts.colorVoc || "#000000";
    const cData = opts.colorData || "#000000";
    const cLbl = opts.colorLabel || "#000000";
    const cBdr = opts.colorBorder || "#000000";
    const lblStyle = dataOnly ? "color:#ffffff;" : `color:${cLbl};`;
    const courseDays = opts.courseDays || 15;
    const courseFrom = formatDateVN(opts.courseFrom || "2026-10-05");
    const courseTo = formatDateVN(opts.courseTo || "2026-10-25");
    const courseLocationVN = opts.courseLocationVN || "Trung tâm GDNN-GDTX Hoài Ân, Gia Lai";
    const courseLocationEN = toAsciiName(courseLocationVN) || "Hoai An VET Center, Gia Lai";

    const sections = list.map((st, idx) => {
      const br = idx < list.length - 1 ? `<br clear="all" style="page-break-before:always" />` : "";
      const midEN = certType === "thuong_xuyen"
        ? `<p style="margin:5pt 0;"><span style="${lblStyle}">Course duration:&nbsp;&nbsp;</span><b>${courseDays} days (${escapeHtml(courseFrom)} - ${escapeHtml(courseTo)})</b></p>
           <p style="margin:3pt 0;font-size:${Math.max(11, fs - 2)}pt;"><span style="${lblStyle}">At:&nbsp;</span><b>${escapeHtml(courseLocationEN)}</b></p>`
        : `<p style="margin:5pt 0;"><span style="${lblStyle}">Graduation grade:&nbsp;&nbsp;</span><b>${escapeHtml(st.gradeEN)}</b></p>`;
      const midVN = certType === "thuong_xuyen"
        ? `<p style="margin:5pt 0;"><span style="${lblStyle}">Thời gian học:&nbsp;&nbsp;</span><b>${courseDays} ngày (${escapeHtml(courseFrom)} - ${escapeHtml(courseTo)})</b></p>
           <p style="margin:3pt 0;font-size:${Math.max(11, fs - 2)}pt;"><span style="${lblStyle}">Tại:&nbsp;</span><b>${escapeHtml(courseLocationVN)}</b></p>`
        : `<p style="margin:5pt 0;"><span style="${lblStyle}">Xếp loại tốt nghiệp:&nbsp;&nbsp;</span><b>${escapeHtml(st.gradeVN)}</b></p>`;

      return `<table style="width:100%;border-collapse:collapse;"><tr>
        <td style="width:49%;vertical-align:top;padding-right:0.8cm;">
          ${certType === "ban_sao" ? `<p style="text-align:center;font-weight:bold;font-size:11pt;color:#b91c1c;margin:0 0 4pt 0;${lblStyle}">CERTIFIED COPY</p>` : ""}
          <p style="text-align:center;font-weight:bold;font-size:${fs}pt;margin:0 0 12pt 0;color:${cVoc};">${escapeHtml(vocEN)}</p>
          <p style="margin:5pt 0;"><span style="${lblStyle}">Upon:&nbsp;&nbsp;&nbsp;&nbsp;</span><b>${escapeHtml(st.salutation)} ${escapeHtml(getFullEN(st))}</b></p>
          <p style="margin:5pt 0;"><span style="${lblStyle}">Date of birth:&nbsp;&nbsp;</span><b>${escapeHtml(st.dobEN)}</b></p>
          ${midEN}
          <table style="width:100%;margin-top:16pt;border-collapse:collapse;"><tr>
            <td style="width:3.0cm;height:3.8cm;${showPhoto ? "border:1pt solid ${cBdr};" : ""}text-align:center;vertical-align:middle;font-size:12pt;${lblStyle}">${showPhoto ? "Ảnh 3x4" : "&nbsp;"}</td>
            <td style="vertical-align:top;text-align:center;font-style:italic;padding-left:0.6cm;padding-top:4pt;">${escapeHtml(dateEN)}</td>
          </tr></table>
          <p style="margin:24pt 0 0 0;font-size:${Math.max(11, fs - 1)}pt;"><b style="${lblStyle}"><i>Reg. No:</i></b>&nbsp;&nbsp;<i>${escapeHtml(st.regNo)}</i></p>
        </td>
        <td style="width:51%;vertical-align:top;padding-left:0.6cm;">
          ${certType === "ban_sao" ? `<p style="text-align:center;font-weight:bold;font-size:11pt;color:#b91c1c;margin:0 0 4pt 0;${lblStyle}">BẢN SAO</p>` : ""}
          <p style="text-align:center;font-weight:bold;font-size:${fs}pt;margin:0 0 12pt 0;color:${cVoc};">${escapeHtml(vocVN)}</p>
          <p style="margin:5pt 0;"><span style="${lblStyle}">Cho:&nbsp;&nbsp;&nbsp;&nbsp;</span><b>${escapeHtml(getFullVN(st))}</b>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="${lblStyle}">Giới tính:&nbsp;&nbsp;</span><b>${escapeHtml(st.gender)}</b></p>
          <p style="margin:5pt 0;"><span style="${lblStyle}">Ngày sinh:&nbsp;&nbsp;&nbsp;&nbsp;</span><b>${escapeHtml(st.dobVN)}</b></p>
          ${midVN}
          <div style="text-align:center;margin-left:3.4cm;margin-top:14pt;">
            <p style="margin:2pt 0;font-style:italic;">${escapeHtml(dateVN)}</p>
            <p style="margin:2pt 0;font-weight:bold;">${escapeHtml(signerRole)}</p>
            <p style="margin:${signPt}pt 0 0 0;font-weight:bold;">${escapeHtml(signerName)}</p>
          </div>
          <p style="margin:14pt 0 2pt 0;font-size:${Math.max(11, fs - 1)}pt;"><b style="${lblStyle}"><i>Số hiệu:</i></b>&nbsp;&nbsp;<i>${escapeHtml(st.serialNo)}</i></p>
          <p style="margin:2pt 0;font-size:${Math.max(11, fs - 1)}pt;"><b style="${lblStyle}"><i>Số vào sổ cấp chứng chỉ:</i></b>&nbsp;&nbsp;<i>${escapeHtml(st.regNo)}</i></p>
        </td>
      </tr></table>${br}`;
    }).join("");
    return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8" /><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>90</w:Zoom></w:WordDocument></xml><![endif]--><style>
  @page Section1 { size: 29.7cm 21.0cm; mso-page-orientation: landscape; margin: ${topCm}cm ${rightCm}cm ${botCm}cm ${leftCm}cm; }
  div.Section1 { page: Section1; font-family: "Times New Roman", serif; font-size: ${fs}pt; }
  td, p { font-family: "Times New Roman", serif; font-size: ${fs}pt; color: ${cData}; }
</style></head><body><div class="Section1">${sections}</div></body></html>`;
  }

  function buildSOCCCHtml(list, meta = {}, isCopy = false) {
    const isDaoTao = meta && meta.certBookKind === "dao_tao";
    const baseBookTitle = isDaoTao ? "CHỨNG CHỈ ĐÀO TẠO (CHƯƠNG TRÌNH NGHỀ KHÁC < 03 THÁNG)" : "CHỨNG CHỈ SƠ CẤP";
    const title = isCopy ? `SỔ CẤP BẢN SAO ${baseBookTitle}` : `SỔ CẤP ${baseBookTitle}`;
    const rows = list.filter(s => !isFailGrade(s.gradeVN) && !s.blockedByRemediation).map((st, idx) => `<tr>
      <td style="text-align:center;">${idx + 1}</td><td>${escapeHtml(getFullVN(st))}</td>
      <td style="text-align:center;">${escapeHtml(st.dobVN)}</td><td style="text-align:center;">${escapeHtml(st.serialNo)}</td>
      <td style="text-align:center;">${escapeHtml(st.regNo)}</td>
      ${isCopy ? `<td style="text-align:center;">BS-${pad2(idx + 1)}</td>` : ""}
      <td></td><td></td><td></td>
    </tr>`).join("");
    return `<div style="font-family:'Times New Roman',serif;font-size:12pt;color:#000;">
      <table class="no-border" style="width:100%;margin-bottom:10pt;border-collapse:collapse;">
        <tr>
          <td style="width:46%;text-align:center;vertical-align:top;border:none;">
            <div style="font-weight:normal;">SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI</div>
            <div style="font-weight:bold;">TRUNG TÂM GDNN - GDTX HOÀI ÂN</div>
            <div style="width:110pt;border-bottom:1pt solid #000;margin:3pt auto 0 auto;"></div>
          </td>
          <td style="width:54%;text-align:center;vertical-align:top;border:none;">
            <div style="font-weight:bold;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
            <div style="font-weight:bold;">Độc lập - Tự do - Hạnh phúc</div>
            <div style="width:130pt;border-bottom:1pt solid #000;margin:3pt auto 0 auto;"></div>
          </td>
        </tr>
      </table>
      <h2 style="text-align:center;margin:8px 0 4px 0;font-size:15pt;">${title}</h2>
      <div style="text-align:center;font-style:italic;margin-bottom:10px;">Nghề: ${escapeHtml(meta.vocVN || "")} — Mã lớp: ${escapeHtml(meta.classCode || "")}</div>
      <table style="width:100%;border-collapse:collapse;font-size:11pt;">
        <thead><tr style="background:#f3f4f6;">
          <th style="border:1px solid #000;padding:5px;">STT</th><th style="border:1px solid #000;padding:5px;">Họ và tên</th>
          <th style="border:1px solid #000;padding:5px;">Ngày sinh</th><th style="border:1px solid #000;padding:5px;">Số hiệu CC</th>
          <th style="border:1px solid #000;padding:5px;">Số vào sổ</th>${isCopy ? `<th style="border:1px solid #000;padding:5px;">Số bản sao</th>` : ""}
          <th style="border:1px solid #000;padding:5px;">Ngày nhận</th><th style="border:1px solid #000;padding:5px;">Ký nhận</th><th style="border:1px solid #000;padding:5px;">Ghi chú</th>
        </tr></thead><tbody>${rows}</tbody>
      </table></div>`;
  }

  function downloadBlob(blob, filename, folderHint = null) {
    if (typeof window !== "undefined" && window.GDNN_SAVER && typeof window.GDNN_SAVER.saveBlob === "function") {
      return window.GDNN_SAVER.saveBlob(blob, filename, folderHint);
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function sanitizePathSegment(name, fallback = "ChuaDatTen") {
    return cleanSpaces(name).replace(/[\\\/:*?"<>|\x00-\x1F]/g, "_").replace(/\.+$/g, "").trim() || fallback;
  }

  async function exportLibraryZip(entries) {
    if (typeof window === "undefined" || !window.JSZip) throw new Error("Cần thư viện JSZip để đóng gói thư viện.");
    const zip = new window.JSZip();
    const rootName = "DS_Inbang_nghe_2026";
    entries.forEach(entry => {
      if (!entry.students || entry.students.length === 0) return;
      const base = `${rootName}/${sanitizePathSegment(entry.vocVN, "Nhom_Nghe")}/${sanitizePathSegment(entry.classCode, "Lop_So_Cap")}`;
      const f = sanitizePathSegment(entry.classCode, "Lop_So_Cap");
      if (window.XLSX) zip.file(`${base}/${f}.xlsx`, buildExcel12ColsBuffer(entry.students));
      zip.file(`${base}/${f}.doc`, "\ufeff" + buildWord12ColsHtml(entry.students));
    });
    downloadBlob(await zip.generateAsync({ type: "blob" }), `${rootName}.zip`);
  }


  // Phân tích chuỗi in tùy chọn: "1-3", "1-5", "1,2,3,4,5", "1-3, 5, 8-10" hoặc "1 đến 3" -> mảng chỉ số 0-based hợp lệ
  function parsePrintRange(expr, maxLen) {
    const raw = cleanSpaces(String(expr || "").replace(/đến|tới|to/gi, "-").replace(/[;\s]+/g, ","));
    if (!raw || !maxLen || maxLen <= 0) return [];
    const tokens = raw.split(",").map(t => t.trim()).filter(Boolean);
    const seen = new Set();
    const out = [];
    for (const tok of tokens) {
      const mRange = tok.match(/^(\d+)\s*[-–—]\s*(\d+)$/);
      if (mRange) {
        let a = parseInt(mRange[1], 10), b = parseInt(mRange[2], 10);
        if (a > b) [a, b] = [b, a];
        for (let k = a; k <= b; k++) {
          if (k >= 1 && k <= maxLen && !seen.has(k - 1)) { seen.add(k - 1); out.push(k - 1); }
        }
      } else if (/^\d+$/.test(tok)) {
        const k = parseInt(tok, 10);
        if (k >= 1 && k <= maxLen && !seen.has(k - 1)) { seen.add(k - 1); out.push(k - 1); }
      }
    }
    return out;
  }

  return {
    cleanSpaces, cleanVietnameseName, toAsciiName, normalizeKey, escapeHtml, pad2,
    splitFullNameVN, normalizeGender, genderToSalutation, isFailGrade,
    normalizeStandardGradeVN, gradeToEnglish, normalizeGradeEN,
    parseDateFlexible, formatDateVN, formatDateEN, makeCertStudent, getFullVN, getFullEN,
    findMatrixHeaderRowIdx, extractStudentsFromMatrix, parseDocxMultiPage, parsePdfMultiPage,
    detectMetadataFromText, convertClassToCertList, runQaCheck,
    buildCertificateHTML, buildExcel12ColsBuffer, buildWord12ColsHtml,
    buildWordCertsDocHtml, buildSOCCCHtml, downloadBlob, exportLibraryZip, parsePrintRange
  };
})();
