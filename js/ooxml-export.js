// Động cơ xuất file Office gốc (OOXML .docx & .xlsx có định dạng Times New Roman, viền bảng, công thức cached, chuẩn in A4) — v2.4.0
window.GDNN_OOXML = (function () {
  function xmlEsc(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function colLetter(idx) {
    let n = idx + 1, s = "";
    while (n > 0) {
      const m = (n - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  function fmtDateVN(str) {
    return window.GDNN_CERT ? window.GDNN_CERT.formatDateVN(str) : String(str || "");
  }

  // =========================================================================
  // 1. XUẤT FILE ĐỀ KIỂM TRA WORD GỐC (.DOCX) — KHỚP 100% Kiem_tra_modun_1..5.docx
  //    A4 dọc (210x297mm), lề T=15 R=15 B=15 L=20mm, Times New Roman 12pt,
  //    Bảng tiêu đề 45%/55%, đường chấm cắt phách, Bảng ký duyệt 5 cột đều,
  //    Hỗ trợ 3 loại đề: Tích hợp / Thực hành / Lý thuyết + Nhúng chữ ký PNG
  // =========================================================================
  function pXml(runsXml, opts = {}) {
    const jc = opts.align ? `<w:jc w:val="${opts.align}"/>` : "";
    const spBefore = opts.before !== undefined ? opts.before : 40;
    const spAfter = opts.after !== undefined ? opts.after : 40;
    const line = opts.line || 260;
    const indent = opts.left ? `<w:ind w:left="${opts.left}"/>` : "";
    const keepNext = opts.keepNext ? `<w:keepNext/>` : "";
    return `<w:p><w:pPr>${jc}<w:spacing w:before="${spBefore}" w:after="${spAfter}" w:line="${line}" w:lineRule="auto"/>${indent}${keepNext}</w:pPr>${runsXml}</w:p>`;
  }

  function rXml(text, opts = {}) {
    const sz = (opts.sz || 12) * 2;
    const b = opts.bold ? "<w:b/><w:bCs/>" : "";
    const it = opts.italic ? "<w:i/><w:iCs/>" : "";
    const u = opts.underline ? `<w:u w:val="single"/>` : "";
    const lines = String(text === null || text === undefined ? "" : text).split("\n");
    const content = lines.map((ln, idx) => (idx > 0 ? "<w:br/>" : "") + `<w:t xml:space="preserve">${xmlEsc(ln)}</w:t>`).join("");
    return `<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>${b}${it}${u}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr>${content}</w:r>`;
  }

  function cellXml(innerXml, widthTwips, opts = {}) {
    const vAlign = opts.vAlign || "center";
    const gs = opts.gridSpan && opts.gridSpan > 1 ? `<w:gridSpan w:val="${opts.gridSpan}"/>` : "";
    const mar = `<w:tcMar><w:top w:w="70" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tcMar>`;
    return `<w:tc><w:tcPr><w:tcW w:w="${widthTwips}" w:type="dxa"/>${gs}<w:vAlign w:val="${vAlign}"/>${mar}</w:tcPr>${innerXml}</w:tc>`;
  }

  function tblXml(gridCols, rowsXml) {
    const totalW = gridCols.reduce((a, b) => a + b, 0);
    const grid = gridCols.map(w => `<w:gridCol w:w="${w}"/>`).join("");
    return `<w:tbl>
      <w:tblPr>
        <w:tblW w:w="${totalW}" w:type="dxa"/>
        <w:tblLayout w:type="fixed"/>
        <w:tblBorders>
          <w:top w:val="single" w:sz="6" w:space="0" w:color="000000"/>
          <w:left w:val="single" w:sz="6" w:space="0" w:color="000000"/>
          <w:bottom w:val="single" w:sz="6" w:space="0" w:color="000000"/>
          <w:right w:val="single" w:sz="6" w:space="0" w:color="000000"/>
          <w:insideH w:val="single" w:sz="6" w:space="0" w:color="000000"/>
          <w:insideV w:val="single" w:sz="6" w:space="0" w:color="000000"/>
        </w:tblBorders>
      </w:tblPr>
      <w:tblGrid>${grid}</w:tblGrid>
      ${rowsXml}
    </w:tbl>`;
  }

  function imgDrawingXml(rId, cxEmu = 1280000, cyEmu = 560000) {
    return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">
      <wp:extent cx="${cxEmu}" cy="${cyEmu}"/>
      <wp:docPr id="1" name="SigApprover"/>
      <a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
        <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
          <pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
            <pic:nvPicPr><pic:cNvPr id="0" name="sig.png"/><pic:cNvPicPr/></pic:nvPicPr>
            <pic:blipFill><a:blip r:embed="${rId}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>
            <pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cxEmu}" cy="${cyEmu}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>
          </pic:pic>
        </a:graphicData>
      </a:graphic>
    </wp:inline></w:drawing></w:r>`;
  }

  async function buildNativeExamDocx(examObj) {
    if (typeof window === "undefined" || !window.JSZip) {
      throw new Error("Cần thư viện JSZip để xuất file Word (.docx).");
    }
    const zip = new window.JSZip();
    const {
      settings, lop, examTitle, moduleTitle, examTypeLabel, durationMin,
      mode, qs, counts, rubricRows, rubricTotal, sigApproverDataUrl
    } = examObj;

    let hasSig = false;
    if (sigApproverDataUrl && sigApproverDataUrl.startsWith("data:image/png;base64,")) {
      const b64 = sigApproverDataUrl.split(",")[1];
      if (b64 && b64.length > 50) {
        zip.file("word/media/sig_approver.png", b64, { base64: true });
        hasSig = true;
      }
    }

    const bodyParts = [];

    // 1. Bảng Tiêu đề 1x2 (4465 + 5457 = 9922 twips = 175mm)
    const leftCell =
      pXml(rXml("SỞ GDĐT GIA LAI", { bold: true, sz: 11 }), { align: "center", before: 20, after: 10 }) +
      pXml(rXml(String(settings.tenDonVi || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").replace(/\s*-\s*/g, "-"), { bold: true, sz: 11 }), { align: "center", before: 0, after: 10 }) +
      pXml(rXml("------o0o------", { sz: 10.5 }), { align: "center", before: 0, after: 60 }) +
      pXml(rXml("Họ và tên: ................................................", { sz: 11.5 }), { align: "left", before: 20, after: 20 }) +
      pXml(rXml(`SBD: .....................   Lớp: `, { sz: 11.5 }) + rXml(lop ? lop.maLop : "..................", { bold: true, sz: 11.5 }), { align: "left", before: 10, after: 20 });

    const rightCell =
      pXml(rXml(examTitle, { bold: true, sz: 12 }), { align: "center", before: 20, after: 20 }) +
      pXml(rXml(moduleTitle, { bold: true, sz: 11.5 }), { align: "center", before: 10, after: 20 }) +
      pXml(rXml(`NGHỀ: ${(lop ? lop.tenNgheVN : "KỸ NĂNG SỬ DỤNG CNTT CƠ BẢN").toUpperCase()}`, { bold: true, sz: 11 }), { align: "center", before: 10, after: 20 }) +
      pXml(rXml(`Đề kiểm tra: ${examTypeLabel}` + (mode !== "thuc_hanh" ? `  |  Mã đề: ${examObj.examCode || "0001"}` : ""), { sz: 11.5 }), { align: "center", before: 10, after: 15 }) +
      pXml(rXml(`Thời gian: ${durationMin} phút (Không kể thời gian phát đề)`, { italic: true, sz: 11 }), { align: "center", before: 10, after: 20 });

    bodyParts.push(tblXml([4465, 5457], `<w:tr>${cellXml(leftCell, 4465, { vAlign: "top" })}${cellXml(rightCell, 5457, { vAlign: "top" })}</w:tr>`));

    // 2. Đường chấm cắt phách chuẩn Kiem_tra_modun_1.docx
    bodyParts.push(pXml(rXml("..............................................................................................................................................", { sz: 11 }), { align: "center", before: 40, after: 40 }));

    // 3. Bảng ký duyệt & Chấm điểm 2x5 (1984 x 5 = 9920 twips)
    const gHdr = ["Cán bộ duyệt đề", "Giám thị", "Giám khảo", "Điểm bằng số", "Điểm bằng chữ"]
      .map(t => cellXml(pXml(rXml(t, { bold: true, sz: 11.5 }), { align: "center", before: 30, after: 30 }), 1984))
      .join("");
    const sigCellInner = hasSig ? pXml(imgDrawingXml("rIdSig1"), { align: "center", before: 20, after: 20 }) : pXml(rXml(""), { align: "center" });
    const gBody =
      cellXml(sigCellInner, 1984) +
      cellXml(pXml(rXml("")), 1984) +
      cellXml(pXml(rXml("")), 1984) +
      cellXml(pXml(rXml("")), 1984) +
      cellXml(pXml(rXml("")), 1984);
    bodyParts.push(tblXml([1984, 1984, 1984, 1984, 1984],
      `<w:tr>${gHdr}</w:tr><w:tr><w:trPr><w:trHeight w:val="1050" w:hRule="atLeast"/></w:trPr>${gBody}</w:tr>`
    ));

    // 4. Phần Trắc nghiệm (cho loại Tích hợp hoặc Lý thuyết)
    if ((mode === "tich_hop" || mode === "ly_thuyet") && Array.isArray(qs) && qs.length > 0) {
      const totalPts = mode === "ly_thuyet" ? 10.0 : 3.0;
      const perQ = (totalPts / qs.length).toFixed(2);
      const secTitle = mode === "ly_thuyet"
        ? `PHẦN TRẮC NGHIỆM LÝ THUYẾT (${totalPts.toFixed(1)} điểm - Mỗi câu ${perQ} điểm)`
        : `I. PHẦN TRẮC NGHIỆM (${totalPts.toFixed(1)} điểm - Mỗi câu ${perQ} điểm)`;
      bodyParts.push(pXml(rXml(secTitle, { bold: true, sz: 12 }), { before: 120, after: 30, keepNext: true }));
      bodyParts.push(pXml(rXml("Hãy khoanh tròn vào câu trả lời có kết quả đúng nhất", { italic: true, sz: 12 }), { before: 0, after: 60, keepNext: true }));

      qs.forEach((item, idx) => {
        bodyParts.push(pXml(rXml(`Câu ${idx + 1}: `, { bold: true, sz: 12 }) + rXml(item.q, { sz: 12 }), { before: 60, after: 20, keepNext: true }));
        ["A", "B", "C", "D"].forEach((L, oi) => {
          bodyParts.push(pXml(rXml(`${L}. `, { bold: true, sz: 12 }) + rXml(item.opts[oi] || "", { sz: 12 }), { before: 10, after: 10, left: 280 }));
        });
      });
    }

    // 5. Phần Thực hành (cho loại Tích hợp hoặc Thực hành)
    if (mode === "tich_hop" || mode === "thuc_hanh") {
      const thTitle = mode === "thuc_hanh"
        ? `PHẦN THỰC HÀNH KỸ NĂNG NGHỀ (${rubricTotal || "10"} điểm)`
        : `II. PHẦN THỰC HÀNH KỸ NĂNG NGHỀ (${rubricTotal || "7.0"} điểm)`;
      bodyParts.push(pXml(rXml(thTitle, { bold: true, sz: 12 }), { before: 140, after: 40, keepNext: true }));
      bodyParts.push(pXml(
        rXml("Đề: ", { bold: true, sz: 12 }) +
        rXml("Anh/Chị hãy thực hiện các yêu cầu dưới đây trực tiếp trên máy tính. Kết quả lưu vào thư mục làm việc theo quy định.", { italic: true, sz: 12 }),
        { before: 20, after: 80, keepNext: true }
      ));

      const rCols = [650, 5600, 1272, 2400]; // = 9922 twips
      const rHdr = ["TT", "Nội dung yêu cầu", "Điểm tối đa", "GV Nhận xét, ghi điểm"]
        .map((t, i) => cellXml(pXml(rXml(t, { bold: true, sz: 11.5 }), { align: "center", before: 30, after: 30 }), rCols[i]))
        .join("");

      const rBodyRows = (rubricRows || []).map(row => {
        const isMain = ["I", "II", "III", "IV"].includes(String(row.tt || "").trim());
        return `<w:tr>
          ${cellXml(pXml(rXml(row.tt || "", { bold: isMain, sz: 11.5 }), { align: "center" }), rCols[0], { vAlign: "top" })}
          ${cellXml(pXml(rXml(row.nd || "", { bold: isMain, sz: 11.5 }), { align: "left" }), rCols[1], { vAlign: "top" })}
          ${cellXml(pXml(rXml(row.diem || "", { bold: isMain, sz: 11.5 }), { align: "center" }), rCols[2], { vAlign: "center" })}
          ${cellXml(pXml(rXml("")), rCols[3])}
        </w:tr>`;
      }).join("");

      const rTotalRow = `<w:tr>
        ${cellXml(pXml(rXml("Tổng cộng:", { bold: true, sz: 11.5 }), { align: "center" }), rCols[0] + rCols[1], { gridSpan: 2 })}
        ${cellXml(pXml(rXml(String(rubricTotal || (mode === "thuc_hanh" ? "10" : "7.0")), { bold: true, sz: 11.5 }), { align: "center" }), rCols[2])}
        ${cellXml(pXml(rXml("")), rCols[3])}
      </w:tr>`;

      bodyParts.push(tblXml(rCols, `<w:tr>${rHdr}</w:tr>${rBodyRows}${rTotalRow}`));

      if (mode === "thuc_hanh") {
        bodyParts.push(pXml(rXml("Ghi chú: Đối với bài kiểm tra Thực hành, Giáo viên thu lại đề và chấm điểm, nhận xét trực tiếp trên đề thi của học viên.", { italic: true, sz: 11.5 }), { before: 80, after: 40 }));
      }
    }

    // 6. Trang Đáp án & Hướng dẫn chấm (cho Tích hợp / Lý thuyết)
    if ((mode === "tich_hop" || mode === "ly_thuyet") && Array.isArray(qs) && qs.length > 0) {
      bodyParts.push(`<w:p><w:r><w:br w:type="page"/></w:r></w:p>`);
      bodyParts.push(pXml(rXml("ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM", { bold: true, sz: 13 }), { align: "center", before: 40, after: 20 }));
      bodyParts.push(pXml(rXml(`(${examTitle} — ${moduleTitle})`, { bold: true, sz: 12 }), { align: "center", before: 0, after: 100 }));
      const totalPts = mode === "ly_thuyet" ? 10.0 : 3.0;
      const perQ = (totalPts / qs.length).toFixed(2);
      bodyParts.push(pXml(
        rXml(`I. PHẦN TRẮC NGHIỆM (${totalPts.toFixed(1)} điểm - Mỗi câu ${perQ} điểm)`, { bold: true, sz: 12 }) +
        rXml(` — Cân bằng 25%: ${counts.A}A – ${counts.B}B – ${counts.C}C – ${counts.D}D`, { italic: true, sz: 11.5 }),
        { before: 40, after: 60 }
      ));

      // Chia bảng đáp án thành từng nhóm 12 câu cho gọn lề 175mm
      for (let start = 0; start < qs.length; start += 12) {
        const chunk = qs.slice(start, start + 12);
        const cw = Math.floor(9922 / chunk.length);
        const cols = chunk.map(() => cw);
        const hRow = chunk.map((_, idx) => cellXml(pXml(rXml(`C.${start + idx + 1}`, { bold: true, sz: 11 }), { align: "center" }), cw)).join("");
        const vRow = chunk.map(x => cellXml(pXml(rXml(x.ansLetter, { bold: true, sz: 11.5 }), { align: "center" }), cw)).join("");
        bodyParts.push(tblXml(cols, `<w:tr>${hRow}</w:tr><w:tr>${vRow}</w:tr>`));
        bodyParts.push(pXml(rXml(""), { before: 20, after: 20 }));
      }

      if (mode === "tich_hop") {
        bodyParts.push(pXml(rXml(`II. PHẦN THỰC HÀNH KỸ NĂNG NGHỀ (${rubricTotal || "7.0"} điểm)`, { bold: true, sz: 12 }), { before: 100, after: 30 }));
        bodyParts.push(pXml(rXml("Giáo viên chấm điểm trực tiếp dựa trên bảng Yêu cầu công việc (Rubric) trong đề thi Thực hành của học viên.", { sz: 12 }), { before: 10, after: 40 }));
      }
    }

    const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${bodyParts.join("\n")}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="850" w:right="850" w:bottom="850" w:left="1134" w:header="450" w:footer="450" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

    const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${hasSig ? `<Relationship Id="rIdSig1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/sig_approver.png"/>` : ""}
</Relationships>`;

    zip.file("[Content_Types].xml", contentTypes);
    zip.file("_rels/.rels", rootRels);
    zip.file("word/_rels/document.xml.rels", docRels);
    zip.file("word/document.xml", docXml);

    return await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }

  // =========================================================================
  // 2. XUẤT FILE EXCEL CHUẨN MẪU DANH SÁCH KÝ NHẬN TIỀN ĂN (.XLSX OOXML CÓ ĐỊNH DẠNG)
  //    Khớp 100% mẫu Danh sach Ky nhan TIAT.26.26_Chính thức.xls (2 sheet: DS_Lop + Kynhan)
  //    Times New Roman 12pt, viền mảnh đen, gạch chân tiêu ngữ, công thức + cached value,
  //    tiêu đề động theo tên nghề / mã lớp / địa điểm / thời gian, căn giữa A4 ngang!
  // =========================================================================
  function buildSheetXml(rowsDef, colWidths, merges, opts = {}) {
    const colsXml = colWidths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("");
    const rowsXml = rowsDef.map((r, rIdx) => {
      const rowNum = r.r || (rIdx + 1);
      const rowH = r.h || r.ht;
      const ht = rowH ? ` ht="${rowH}" customHeight="1"` : "";
      const cellsXml = r.cells.map(c => {
        const ref = `${colLetter(c.c)}${rowNum}`;
        const sAttr = c.s !== undefined ? ` s="${c.s}"` : "";
        if (c.f) {
          const tAttr = c.t === "str" ? ` t="str"` : "";
          const vXml = (c.v !== undefined && c.v !== null) ? `<v>${c.t === "str" ? xmlEsc(c.v) : c.v}</v>` : "";
          return `<c r="${ref}"${tAttr}${sAttr}><f>${xmlEsc(c.f)}</f>${vXml}</c>`;
        }
        if (c.t === "n") {
          return `<c r="${ref}"${sAttr}><v>${c.v}</v></c>`;
        }
        if (c.v === "" || c.v === null || c.v === undefined) {
          return `<c r="${ref}"${sAttr}/>`;
        }
        return `<c r="${ref}" t="inlineStr"${sAttr}><is><t xml:space="preserve">${xmlEsc(c.v)}</t></is></c>`;
      }).join("");
      return `<row r="${rowNum}"${ht}>${cellsXml}</row>`;
    }).join("");

    const mergeXml = merges.length
      ? `<mergeCells count="${merges.length}">${merges.map(m => `<mergeCell ref="${m}"/>`).join("")}</mergeCells>`
      : "";

    const orient = opts.landscape !== false ? "landscape" : "portrait";
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
  <sheetViews><sheetView workbookViewId="0"/></sheetViews>
  <sheetFormatPr defaultRowHeight="19"/>
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml}</sheetData>
  ${mergeXml}
  <printOptions horizontalCentered="1"/>
  <pageMargins left="0.35" right="0.35" top="0.5" bottom="0.5" header="0.2" footer="0.2"/>
  <pageSetup paperSize="9" orientation="${orient}" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;
  }

  function buildStylesXml() {
    // Style indices (cellXfs):
    // 0: normal TNR 12 left
    // 1: TNR 12 center no-border
    // 2: TNR 12 bold center no-border
    // 3: TNR 12 bold underline center no-border (Độc lập - Tự do - Hạnh phúc & Tên TT)
    // 4: TNR 12 bold center wrap no-border (Tiêu đề lớn 3 dòng)
    // 5: TNR 12 italic center no-border (Ngày tháng ký)
    // 6: TNR 12 italic left no-border (Số tiền bằng chữ / Thống kê cuối)
    // 7: TNR 12 bold center wrap + thin border (Tiêu đề bảng)
    // 8: TNR 12 center + thin border (STT, Ngày sinh, CCCD, Số ngày)
    // 9: TNR 12 left + thin border (Họ đệm, Tên, Địa chỉ, Đối tượng)
    // 10: TNR 12 right #,##0 + thin border (Đơn giá, Tiền đi lại, Thành tiền)
    // 11: TNR 12 bold center + thin border (Tổng cộng label & tổng ngày)
    // 12: TNR 12 bold right #,##0 + thin border (Tổng cộng tiền)
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0"/><numFmt numFmtId="165" formatCode="0.0"/></numFmts>
  <fonts count="6">
    <font><sz val="12"/><name val="Times New Roman"/></font>
    <font><b/><sz val="12"/><name val="Times New Roman"/></font>
    <font><b/><u/><sz val="12"/><name val="Times New Roman"/></font>
    <font><i/><sz val="12"/><name val="Times New Roman"/></font>
    <font><b/><sz val="13"/><name val="Times New Roman"/></font>
    <font><u/><sz val="12"/><color rgb="FF1155CC"/><name val="Times New Roman"/></font>
  </fonts>
  <fills count="7">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFD9E8FB"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFDCF5E7"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFEDE4FF"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEF0D5"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FF000000"/></left>
      <right style="thin"><color rgb="FF000000"/></right>
      <top style="thin"><color rgb="FF000000"/></top>
      <bottom style="thin"><color rgb="FF000000"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="21">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" applyFont="1"/>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="4" fillId="0" borderId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="3" fillId="0" borderId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="0" borderId="0" applyFont="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="1" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="164" fontId="1" fillId="0" borderId="1" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="165" fontId="0" fillId="0" borderId="1" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="165" fontId="1" fillId="0" borderId="1" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="4" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="5" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="3" fillId="6" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="5" fillId="0" borderId="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
  </cellXfs>
</styleSheet>`;
  }

  async function buildStyledMealAllowanceXlsx(settings, lop, students) {
    if (typeof window === "undefined" || !window.JSZip) {
      throw new Error("Cần thư viện JSZip để xuất file Excel chuẩn (.xlsx).");
    }
    const zip = new window.JSZip();
    const yr = (lop.ngayBeGiang || "2026").slice(0, 4) || "2026";
    const endMonth = (lop.ngayBeGiang || "2026-12-01").slice(5, 7) || "12";
    const tuNgay = fmtDateVN(lop.ngayKhaiGiang);
    const denNgay = fmtDateVN(lop.ngayBeGiang);
    const donGia = Number((lop.duToanConfig && lop.duToanConfig.hoTroTienAnNgay) || 50000);
    const diLaiDefault = Number((lop.duToanConfig && lop.duToanConfig.hoTroDiLaiKhoa) || 0);

    // --- SHEET 1: DS_Lop (khớp mẫu sheet Tin trong Danh sach Ky nhan TIAT.26.26_Chính thức.xls) ---
    const dsRows = [
      { r: 1, h: 20, cells: [{ c: 0, v: settings.coQuanChuQuan, s: 1 }, { c: 7, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: settings.tenDonVi, s: 3 }, { c: 7, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 3, h: 24, cells: [{ c: 0, v: `DANH SÁCH HỌC VIÊN LỚP ${String(lop.trinhDo || (lop.heDaoTao === "thuong_xuyen" ? "Đào tạo thường xuyên" : "Sơ cấp")).toUpperCase()} NGHỀ ${String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase()}`, s: 4 }] },
      { r: 4, h: 21, cells: [{ c: 0, v: `MÃ LỚP: ${lop.maLop} - NĂM ${yr}, TẠI ${String(lop.diaDiem || "").toUpperCase()}`, s: 2 }] },
      { r: 6, h: 24, cells: [
        { c: 0, v: "TT", s: 7 }, { c: 1, v: "Họ và Tên", s: 7 }, { c: 2, v: "", s: 7 },
        { c: 3, v: "Ngày tháng năm sinh", s: 7 }, { c: 4, v: "", s: 7 },
        { c: 5, v: "Trình độ văn hóa", s: 7 }, { c: 6, v: "Số CCCD", s: 7 },
        { c: 7, v: "Hộ khẩu thường trú", s: 7 }, { c: 8, v: "", s: 7 },
        { c: 9, v: "Đối tượng theo\nNĐ số 338/2025/NĐ-CP", s: 7 }, { c: 10, v: "Ghi chú", s: 7 }
      ]},
      { r: 7, h: 22, cells: [
        { c: 0, v: "", s: 7 }, { c: 1, v: "", s: 7 }, { c: 2, v: "", s: 7 },
        { c: 3, v: "Nam", s: 7 }, { c: 4, v: "Nữ", s: 7 },
        { c: 5, v: "", s: 7 }, { c: 6, v: "", s: 7 },
        { c: 7, v: "Thôn, xã", s: 7 }, { c: 8, v: "Tỉnh", s: 7 },
        { c: 9, v: "", s: 7 }, { c: 10, v: "", s: 7 }
      ]}
    ];

    students.forEach((s, idx) => {
      dsRows.push({
        r: 8 + idx, h: 21,
        cells: [
          { c: 0, t: "n", v: idx + 1, s: 8 },
          { c: 1, v: s.hoDem || "", s: 9 }, { c: 2, v: s.ten || "", s: 9 },
          { c: 3, v: s.gioiTinh === "Nam" ? s.ngaySinh : "", s: 8 },
          { c: 4, v: s.gioiTinh === "Nữ" ? s.ngaySinh : "", s: 8 },
          { c: 5, v: s.hocVan || "9/12", s: 8 },
          { c: 6, v: s.cccd || "", s: 8 },
          { c: 7, v: s.diaChi || lop.diaDiem, s: 9 },
          { c: 8, v: settings.diaDanh || "Gia Lai", s: 8 },
          { c: 9, v: s.doiTuong || "", s: 9 },
          { c: 10, v: "", s: 8 }
        ]
      });
    });

    const dsLast = 7 + students.length;
    const nuCnt = students.filter(s => s.gioiTinh === "Nữ").length;
    dsRows.push({ r: dsLast + 1, h: 21, cells: [{ c: 1, v: `- Danh sách gồm có: ${students.length} học viên (Nữ: ${String(nuCnt).padStart(2, "0")}).`, s: 6 }] });
    dsRows.push({ r: dsLast + 2, h: 21, cells: [{ c: 7, v: `${settings.diaDanhKy || "Hoài Ân"}, ngày ...... tháng ${endMonth} năm ${yr}`, s: 5 }] });
    dsRows.push({ r: dsLast + 3, h: 21, cells: [{ c: 7, v: "NGƯỜI LẬP", s: 2 }] });
    dsRows.push({ r: dsLast + 7, h: 21, cells: [{ c: 7, v: lop.giaoVienCN || settings.giaoVienMacDinh, s: 2 }] });

    const dsMerges = [
      "A1:D1", "H1:K1", "A2:D2", "H2:K2", "A3:K3", "A4:K4",
      "A6:A7", "B6:C7", "D6:E6", "F6:F7", "G6:G7", "H6:I6", "J6:J7", "K6:K7",
      `B${dsLast + 1}:J${dsLast + 1}`, `H${dsLast + 2}:K${dsLast + 2}`,
      `H${dsLast + 3}:K${dsLast + 3}`, `H${dsLast + 7}:K${dsLast + 7}`
    ];
    const sheet1Xml = buildSheetXml(dsRows, [5, 18, 10, 12, 12, 11, 16, 26, 10, 22, 10], dsMerges, { landscape: true });

    // --- SHEET 2: Kynhan (KHỚP 100% SHEET "Kynhan" FILE Danh sach Ky nhan TIAT.26.26_Chính thức.xls) ---
    const titleBlock =
      `DANH SÁCH HỌC VIÊN LAO ĐỘNG NÔNG THÔN HỌC NGHỀ ĐƯỢC HỖ TRỢ TIỀN ĂN, ĐI LẠI\n` +
      `Nghề: ${lop.tenNgheVN}; Mã lớp: ${lop.maLop} - Năm ${yr}; Trình độ đào tạo: ${lop.trinhDo}\n` +
      `Thời gian đào tạo: Từ ngày ${tuNgay} đến ngày ${denNgay}, Tại ${lop.diaDiem}`;

    const knRows = [
      { r: 1, h: 20, cells: [{ c: 1, v: settings.coQuanChuQuan, s: 1 }, { c: 7, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 1, v: settings.tenDonVi, s: 3 }, { c: 7, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 4, h: 62, cells: [{ c: 0, v: titleBlock, s: 4 }] },
      { r: 6, h: 26, cells: [
        { c: 0, v: "Số\nTT", s: 7 }, { c: 1, v: "Họ và tên", s: 7 }, { c: 2, v: "", s: 7 },
        { c: 3, v: "Năm sinh", s: 7 }, { c: 4, v: "", s: 7 },
        { c: 5, v: "Số\nCCCD", s: 7 }, { c: 6, v: "Hộ khẩu\nthường trú", s: 7 },
        { c: 7, v: "Hỗ trợ tiền ăn", s: 7 }, { c: 8, v: "", s: 7 },
        { c: 9, v: "Hỗ trợ tiền đi lại\n(đồng/khóa học)", s: 7 },
        { c: 10, v: "Tổng số tiền\nđược hỗ trợ (đồng)", s: 7 },
        { c: 11, v: "Ký nhận\n(Ký, ghi rõ họ tên)", s: 7 }
      ]},
      { r: 7, h: 36, cells: [
        { c: 0, v: "", s: 7 }, { c: 1, v: "", s: 7 }, { c: 2, v: "", s: 7 },
        { c: 3, v: "Nam", s: 7 }, { c: 4, v: "Nữ", s: 7 },
        { c: 5, v: "", s: 7 }, { c: 6, v: "", s: 7 },
        { c: 7, v: "Số ngày được hỗ trợ\n(ngày)", s: 7 }, { c: 8, v: "Số tiền được hỗ trợ\n(đồng/ngày)", s: 7 },
        { c: 9, v: "", s: 7 }, { c: 10, v: "", s: 7 }, { c: 11, v: "", s: 7 }
      ]}
    ];

    let totalDays = 0, totalDiLai = 0, totalMoney = 0;
    students.forEach((s, idx) => {
      const rn = 8 + idx;
      const elig = window.GDNN_WORKFLOW ? window.GDNN_WORKFLOW.isPolicyEligibleForMeal(s.doiTuong) : true;
      const days = elig ? Number(s.soNgayThucHoc || 0) : 0;
      const dl = (elig && days > 0) ? diLaiDefault : 0;
      const amt = days * donGia + dl;
      totalDays += days; totalDiLai += dl; totalMoney += amt;

      knRows.push({
        r: rn, h: 22,
        cells: [
          { c: 0, t: "n", v: idx + 1, s: 8 },
          { c: 1, v: s.hoDem || "", s: 9 }, { c: 2, v: s.ten || "", s: 9 },
          { c: 3, v: s.gioiTinh === "Nam" ? s.ngaySinh : "", s: 8 },
          { c: 4, v: s.gioiTinh === "Nữ" ? s.ngaySinh : "", s: 8 },
          { c: 5, v: s.cccd || "", s: 8 },
          { c: 6, v: s.diaChi || lop.diaDiem, s: 9 },
          { c: 7, t: "n", v: days, s: 8 },
          { c: 8, t: "n", v: donGia, s: 10 },
          { c: 9, t: "n", v: dl, s: 10 },
          { c: 10, f: `H${rn}*I${rn}+J${rn}`, v: amt, s: 10 },
          { c: 11, v: "", s: 8 }
        ]
      });
    });

    const lastDataRow = Math.max(8, 7 + students.length);
    const totRow = 8 + students.length;
    knRows.push({
      r: totRow, h: 24,
      cells: [
        { c: 0, v: "Tổng cộng", s: 11 }, { c: 1, v: "", s: 11 }, { c: 2, v: "", s: 11 }, { c: 3, v: "", s: 11 },
        { c: 4, v: "", s: 11 }, { c: 5, v: "", s: 11 }, { c: 6, v: "", s: 11 },
        { c: 7, f: `SUM(H8:H${lastDataRow})`, v: totalDays, s: 11 },
        { c: 8, v: "", s: 11 },
        { c: 9, f: `SUM(J8:J${lastDataRow})`, v: totalDiLai, s: 12 },
        { c: 10, f: `SUM(K8:K${lastDataRow})`, v: totalMoney, s: 12 },
        { c: 11, v: "", s: 11 }
      ]
    });

    const wordsStr = window.GDNN_WORKFLOW ? window.GDNN_WORKFLOW.numberToVietnameseWords(totalMoney) : `${totalMoney.toLocaleString("vi-VN")} đồng./.`;
    knRows.push({ r: totRow + 1, h: 22, cells: [{ c: 1, v: `Số tiền bằng chữ: ${wordsStr}`, s: 6 }] });
    knRows.push({ r: totRow + 2, h: 21, cells: [{ c: 7, v: `${settings.diaDanhKy || "Hoài Ân"}, ngày ...... tháng ${endMonth} năm ${yr}`, s: 5 }] });
    knRows.push({ r: totRow + 3, h: 21, cells: [{ c: 2, v: "NGƯỜI LẬP", s: 2 }, { c: 7, v: settings.chucVuGiamDoc || "GIÁM ĐỐC", s: 2 }] });
    knRows.push({ r: totRow + 8, h: 22, cells: [{ c: 2, v: settings.keToan || "Lê Thị Phước", s: 2 }, { c: 7, v: settings.giamDoc || "Nguyễn Thanh Trực", s: 2 }] });

    const knMerges = [
      "B1:E1", "H1:L1", "B2:E2", "H2:L2", "A4:L4",
      "A6:A7", "B6:C7", "D6:E6", "F6:F7", "G6:G7", "H6:I6", "J6:J7", "K6:K7", "L6:L7",
      `A${totRow}:G${totRow}`, `B${totRow + 1}:L${totRow + 1}`,
      `H${totRow + 2}:K${totRow + 2}`, `C${totRow + 3}:D${totRow + 3}`, `H${totRow + 3}:K${totRow + 3}`,
      `C${totRow + 8}:D${totRow + 8}`, `H${totRow + 8}:K${totRow + 8}`
    ];
    const sheet2Xml = buildSheetXml(knRows, [5.5, 17, 10, 12, 12, 15.5, 25, 12, 13, 12, 16, 18], knMerges, { landscape: true });

    // Đóng gói OOXML .xlsx hợp lệ 100%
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
  <sheets>
    <sheet name="DS_Lop" sheetId="1" r:id="rId1"/>
    <sheet name="Kynhan" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>`);
    zip.file("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`);
    zip.file("xl/styles.xml", buildStylesXml());
    zip.file("xl/worksheets/sheet1.xml", sheet1Xml);
    zip.file("xl/worksheets/sheet2.xml", sheet2Xml);

    return await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }

  // =========================================================================
  // 3. MẪU FILE TẢI NGÂN HÀNG ĐỀ (.XLSX) & BỘ ĐỌC FILE WORD/EXCEL/PDF LÊN NGÂN HÀNG ĐỀ
  // =========================================================================
  function buildExamBankTemplateXlsx() {
    if (!window.XLSX) throw new Error("Cần thư viện SheetJS (XLSX).");
    const wb = window.XLSX.utils.book_new();
    const shMCQ = [
      ["STT", "Mô-đun", "Câu hỏi", "Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D", "Đáp án đúng (A/B/C/D)"],
      [1, "MĐ 01", "Tư thế ngồi máy tính chuẩn nhất để đảm bảo an toàn lao động là gì?", "Lưng giữ thẳng, mắt nhìn ngang tầm màn hình, chân chạm đất.", "Lưng uốn cong tự do, mắt nhìn cao hơn màn hình.", "Lưng ngả ra sau, mắt nhìn thấp hơn màn hình.", "Lưng tựa lệch, chân co lại phía sau.", "A"],
      [2, "MĐ 01", "Khoảng cách an toàn từ mắt đến màn hình máy tính nên duy trì ở mức nào?", "20 cm đến 30 cm.", "50 cm đến 60 cm.", "80 cm đến 90 cm.", "10 cm đến 15 cm.", "B"]
    ];
    const ws1 = window.XLSX.utils.aoa_to_sheet(shMCQ);
    ws1["!cols"] = [{ wch: 5 }, { wch: 10 }, { wch: 45 }, { wch: 28 }, { wch: 28 }, { wch: 28 }, { wch: 28 }, { wch: 18 }];
    window.XLSX.utils.book_append_sheet(wb, ws1, "CauHoi_TracNghiem");

    const shTH = [
      ["STT", "Mô-đun", "Loại đề (KTDK1 / KTDK2 / KTMD)", "Mục (I/II/III)", "Nội dung yêu cầu thực hành", "Điểm tối đa"],
      [1, "MĐ 01", "KTMD", "I", "Chuẩn bị công cụ, dụng cụ, thiết bị: Khởi động máy và tạo thư mục KTHP_SBD.", "0.5"],
      [2, "MĐ 01", "KTMD", "II", "Yêu cầu cần đạt về kỹ năng nghề: Soạn file Word, đặt mật khẩu, nén tệp và chia sẻ mạng LAN.", "6.0"],
      [3, "MĐ 01", "KTMD", "III", "An toàn lao động, vệ sinh công nghiệp và kỹ năng mềm.", "0.5"]
    ];
    const ws2 = window.XLSX.utils.aoa_to_sheet(shTH);
    ws2["!cols"] = [{ wch: 5 }, { wch: 10 }, { wch: 26 }, { wch: 14 }, { wch: 56 }, { wch: 12 }];
    window.XLSX.utils.book_append_sheet(wb, ws2, "De_ThucHanh");
    return window.XLSX.write(wb, { bookType: "xlsx", type: "array" });
  }

  async function parseUploadedExamFile(file, targetModule = "MĐ 01") {
    const ext = file.name.split(".").pop().toLowerCase();
    const mcqs = [];
    const rubric = [];
    const letters = ["A", "B", "C", "D"];

    const parseTextQuestions = (rawText) => {
      const lines = String(rawText || "").split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      let cur = null;
      const ansFound = [];
      for (const ln of lines) {
        const mQ = ln.match(/^(?:Câu|Question)\s*\d+\s*[:\.\)]\s*(.+)$/i);
        if (mQ) {
          if (cur && cur.opts.length >= 2) {
            while (cur.opts.length < 4) cur.opts.push("...");
            mcqs.push(cur);
          }
          cur = { q: mQ[1].trim(), opts: [], ans: 0 };
          continue;
        }
        const mO = ln.match(/^([A-D])[\.\)]\s*(.+)$/);
        if (mO && cur) {
          const idx = letters.indexOf(mO[1].toUpperCase());
          let txt = mO[2].trim();
          if (txt.startsWith("*")) { cur.ans = idx; txt = txt.slice(1).trim(); }
          cur.opts[idx] = txt;
          continue;
        }
        const mAnsLine = ln.match(/^(?:Đáp án|Key)\s*[:\-]\s*([A-D])$/i);
        if (mAnsLine && cur) {
          cur.ans = letters.indexOf(mAnsLine[1].toUpperCase());
          continue;
        }
        // Dòng đáp án dạng Câu 1: B | Câu 2: C
        const pairs = [...ln.matchAll(/(?:Câu|C\.?)\s*(\d+)\s*[:\-]\s*([A-D])\b/gi)];
        if (pairs.length >= 2) {
          pairs.forEach(p => ansFound.push([parseInt(p[1], 10) - 1, letters.indexOf(p[2].toUpperCase())]));
        }
      }
      if (cur && cur.opts.length >= 2) {
        while (cur.opts.length < 4) cur.opts.push("...");
        mcqs.push(cur);
      }
      ansFound.forEach(([qi, ai]) => { if (mcqs[qi] && ai >= 0) mcqs[qi].ans = ai; });
    };

    if (ext === "xls" || ext === "xlsx" || ext === "csv") {
      if (!window.XLSX) throw new Error("Cần kết nối Internet để tải thư viện Excel (SheetJS).");
      const wb = window.XLSX.read(new Uint8Array(await file.arrayBuffer()), { type: "array" });
      const shQ = wb.SheetNames.find(n => /cauhoi|tracnghiem|mcq/i.test(n)) || wb.SheetNames[0];
      const rows = window.XLSX.utils.sheet_to_json(wb.Sheets[shQ], { defval: "" });
      rows.forEach(r => {
        const q = String(r["Câu hỏi"] || r["NoiDung"] || r["Question"] || "").trim();
        if (!q) return;
        const oA = String(r["Đáp án A"] || r["A"] || "").trim();
        const oB = String(r["Đáp án B"] || r["B"] || "").trim();
        const oC = String(r["Đáp án C"] || r["C"] || "").trim();
        const oD = String(r["Đáp án D"] || r["D"] || "").trim();
        const ansRaw = String(r["Đáp án đúng (A/B/C/D)"] || r["Đáp án đúng"] || r["Đáp án"] || "A").trim().toUpperCase().charAt(0);
        const ansIdx = Math.max(0, letters.indexOf(ansRaw));
        mcqs.push({ q, opts: [oA, oB, oC, oD], ans: ansIdx, mod: String(r["Mô-đun"] || targetModule).trim() });
      });
      const shTH = wb.SheetNames.find(n => /thuchanh|rubric/i.test(n));
      if (shTH) {
        const rTH = window.XLSX.utils.sheet_to_json(wb.Sheets[shTH], { defval: "" });
        rTH.forEach(r => {
          const nd = String(r["Nội dung yêu cầu thực hành"] || r["Nội dung"] || "").trim();
          if (!nd) return;
          rubric.push({ tt: String(r["Mục (I/II/III)"] || r["TT"] || "").trim(), nd, diem: String(r["Điểm tối đa"] || "").trim() });
        });
      }
    } else if (ext === "docx") {
      if (!window.JSZip) throw new Error("Thiếu JSZip để đọc file .docx");
      const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
      const xml = await zip.file("word/document.xml").async("string");
      const doc = new DOMParser().parseFromString(xml, "application/xml");
      const paras = Array.from(doc.getElementsByTagNameNS("*", "p")).map(p =>
        Array.from(p.getElementsByTagNameNS("*", "t")).map(t => t.textContent).join("")
      );
      parseTextQuestions(paras.join("\n"));
      // Nếu trong Word có bảng đáp án 2 dòng (C.1..C.12)
      const tbls = Array.from(doc.getElementsByTagNameNS("*", "tbl"));
      tbls.forEach(tbl => {
        const trs = Array.from(tbl.childNodes).filter(n => n.localName === "tr");
        if (trs.length === 2) {
          const hCells = Array.from(trs[0].childNodes).filter(n => n.localName === "tc").map(c => (c.textContent || "").trim());
          const vCells = Array.from(trs[1].childNodes).filter(n => n.localName === "tc").map(c => (c.textContent || "").trim().toUpperCase());
          if (hCells.length >= 6 && /^C\.?1$/i.test(hCells[0])) {
            vCells.forEach((v, i) => {
              const ai = letters.indexOf(v);
              if (mcqs[i] && ai >= 0) mcqs[i].ans = ai;
            });
          }
        }
      });
    } else if (ext === "pdf") {
      if (!window.pdfjsLib) throw new Error("Chưa tải thư viện PDF.js");
      if (window.pdfjsLib.GlobalWorkerOptions && !window.pdfjsLib.GlobalWorkerOptions.workerSrc) window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
      const pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
      let txt = "";
      for (let p = 1; p <= Math.min(pdf.numPages, 25); p++) {
        const pg = await pdf.getPage(p);
        const content = await pg.getTextContent();
        const linesMap = [];
        content.items.forEach(it => {
          if (!it || !it.str) return;
          const y = it.transform ? it.transform[5] : 0;
          let ln = linesMap.find(l => Math.abs(l.y - y) <= 3.5);
          if (!ln) { ln = { y, s: "" }; linesMap.push(ln); }
          ln.s += (ln.s ? " " : "") + it.str;
        });
        linesMap.sort((a, b) => b.y - a.y);
        txt += linesMap.map(l => l.s).join("\n") + "\n";
      }
      parseTextQuestions(txt);
    } else {
      parseTextQuestions(await file.text());
    }

  
    return { mcqs, rubric, fileName: file.name, ext };
  }


  // =========================================================================
  // 4. XUẤT FILE EXCEL DỰ TOÁN 3 PHẦN 2026 (.XLSX OOXML CHUẨN IN A4 DỌC NĐ 30)
  //    Khớp chuẩn mẫu DU TOAN TIAL.12.26_Chính thức.xls — công thức thực + cached XML, không sai chính tả
  // =========================================================================
  async function buildStyledBudget2026Xlsx(settings, fin) {
    if (typeof window === "undefined" || !window.JSZip) {
      throw new Error("Cần thư viện JSZip để xuất file Excel Dự toán (.xlsx).");
    }
    const zip = new window.JSZip();
    const { lop, phanARows, tongPhanA, phanB, phanC, dmQuanLy3966, detail3966, cfg } = fin;
    const ct = phanB.chiTiet;
    const yr = (lop.ngayKhaiGiang || "2026").slice(0, 4) || "2026";
    const unitClean = String(settings.tenDonVi || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").replace(/\s*-\s*/g, "-");

    const rows = [
      { r: 1, h: 20, cells: [{ c: 0, v: settings.coQuanChuQuan, s: 1 }, { c: 3, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: unitClean, s: 3 }, { c: 3, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 3, h: 20, cells: [{ c: 3, v: `${settings.diaDanhKy || "Hoài Ân"}, ngày ...... tháng ...... năm ${yr}`, s: 5 }] },
      { r: 5, h: 42, cells: [{ c: 0, v: `DỰ TOÁN KINH PHÍ ĐÀO TẠO NGHỀ ${String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase()}\nLỚP ${lop.maLop}`, s: 4 }] },
      { r: 7, h: 20, cells: [{ c: 0, v: "I. Thông tin chung", s: 6 }] },
      { r: 8, h: 19, cells: [{ c: 0, v: `- Tên cơ sở đào tạo: ${unitClean}`, s: 0 }] },
      { r: 9, h: 19, cells: [{ c: 0, v: `- Tên nghề: ${lop.tenNgheVN}`, s: 0 }] },
      { r: 10, h: 19, cells: [{ c: 0, v: `- Trình độ đào tạo: ${lop.trinhDo}`, s: 0 }] },
      { r: 11, h: 19, cells: [{ c: 0, v: `- Địa điểm đào tạo: ${lop.diaDiem}`, s: 0 }] },
      { r: 12, h: 19, cells: [{ c: 0, v: `- Thời gian đào tạo: 0${lop.soThang} tháng (${lop.soNgayKeHoach} ngày thực học, có Kế hoạch chi tiết kèm theo)`, s: 0 }] },
      { r: 13, h: 19, cells: [{ c: 0, v: `- Số lượng học viên: ${fin.siSo} học viên.`, s: 0 }] },
      { r: 15, h: 20, cells: [{ c: 0, v: "II. Dự toán kinh phí chi tiết", s: 6 }] },
      { r: 16, h: 44, cells: [
        { c: 0, v: "TT", s: 7 }, { c: 1, v: "Nội dung", s: 7 }, { c: 2, v: "Đơn vị tính", s: 7 },
        { c: 3, v: "Số lượng", s: 7 },
        { c: 4, v: "Đơn giá theo TT 152, TT 55 & QĐ 3966 (đồng)", s: 7 },
        { c: 5, v: "Đơn giá áp theo thực tế (đồng)", s: 7 },
        { c: 6, v: "Thành tiền (đồng)", s: 7 }
      ]}
    ];

    const merges = [
      "A1:C1", "D1:G1", "A2:C2", "D2:G2", "D3:G3", "A5:G5",
      "A7:G7", "A8:G8", "A9:G9", "A10:G10", "A11:G11", "A12:G12", "A13:G13", "A15:G15"
    ];

    let rn = 17;
    // A. Kinh phí hỗ trợ đào tạo
    const rA = rn++;
    const aStart = rn;
    phanARows.forEach((ar, idx) => {
      rows.push({
        r: rn, h: 26,
        cells: [
          { c: 0, t: "n", v: idx + 1, s: 8 },
          { c: 1, v: ar.label, s: 9 },
          { c: 2, v: "Học viên", s: 8 },
          { c: 3, t: "n", v: ar.count, s: 8 },
          { c: 4, t: "n", v: ar.tran, s: 10 },
          { c: 5, t: "n", v: ar.donGiaThucTe, s: 10 },
          { c: 6, f: `D${rn}*F${rn}`, v: ar.thanhTien, s: 10 }
        ]
      });
      rn++;
    });
    const aEnd = rn - 1;
    rows.push({
      r: rA, h: 23,
      cells: [
        { c: 0, v: "A", s: 11 }, { c: 1, v: "Kinh phí hỗ trợ đào tạo (Trần ngân sách)", s: 7 },
        { c: 2, v: "", s: 11 }, { c: 3, f: `SUM(D${aStart}:D${aEnd})`, v: fin.siSo, s: 11 },
        { c: 4, v: "", s: 11 }, { c: 5, v: "", s: 11 },
        { c: 6, f: `SUM(G${aStart}:G${aEnd})`, v: tongPhanA, s: 12 }
      ]
    });

    // B. Chi phí đào tạo
    const rB = rn++;
    // I. Chi phí chung
    const rBI = rn++;
    const biStart = rn;
    const biItems = [
      ["Tuyển sinh", "Học viên", fin.siSo, 200000, cfg.tuyenSinhHV, ct.b1_tuyenSinh],
      ["Khai giảng, bế giảng", "Lần", 2, 1500000, cfg.khaiBeGiangLan, ct.b1_khaiBe],
      ["Hội đồng xét công nhận tốt nghiệp", "Người", 5, 200000, cfg.hoiDongTNNguoi, ct.b1_hdXetTN],
      ["Phôi, in và cấp chứng chỉ", "Cái", fin.siSo, 50000, cfg.phoiBangCai, ct.b1_phoiBang],
      ["Hồ sơ tuyển sinh, giáo trình, tài liệu học, văn phòng phẩm", "Bộ", fin.siSo, 60000, cfg.hoSoVPPBo, ct.b1_hoSoVPP]
    ];
    biItems.forEach((it, idx) => {
      rows.push({
        r: rn, h: 24,
        cells: [
          { c: 0, t: "n", v: idx + 1, s: 8 }, { c: 1, v: it[0], s: 9 }, { c: 2, v: it[1], s: 8 },
          { c: 3, t: "n", v: it[2], s: 8 }, { c: 4, t: "n", v: it[3], s: 10 }, { c: 5, t: "n", v: it[4], s: 10 },
          { c: 6, f: `D${rn}*F${rn}`, v: it[5], s: 10 }
        ]
      });
      rn++;
    });
    const biEnd = rn - 1;
    rows.push({
      r: rBI, h: 22,
      cells: [
        { c: 0, v: "I", s: 11 }, { c: 1, v: "Chi phí chung", s: 7 }, { c: 2, v: "", s: 11 },
        { c: 3, v: "", s: 11 }, { c: 4, v: "", s: 11 }, { c: 5, v: "", s: 11 },
        { c: 6, f: `SUM(G${biStart}:G${biEnd})`, v: phanB.I, s: 12 }
      ]
    });

    // II. Chi phí lao động
    const rBII = rn++;
    const biiStart = rn;
    const biiItems = [
      ["Giảng dạy lý thuyết", "Giờ", ct.soGioLT, 129300, cfg.donGiaGioDayThucTe, ct.b2_lt],
      ["Giảng dạy thực hành và kiểm tra", "Giờ", ct.soGioTHKT, 129300, cfg.donGiaGioDayThucTe, ct.b2_th],
      ["Cán bộ quản lý lớp", "Lớp", 1, dmQuanLy3966, ct.b2_ql, ct.b2_ql]
    ];
    biiItems.forEach((it, idx) => {
      rows.push({
        r: rn, h: 22,
        cells: [
          { c: 0, t: "n", v: idx + 1, s: 8 }, { c: 1, v: it[0], s: 9 }, { c: 2, v: it[1], s: 8 },
          { c: 3, t: "n", v: it[2], s: 8 }, { c: 4, t: "n", v: it[3], s: 10 }, { c: 5, t: "n", v: it[4], s: 10 },
          { c: 6, f: `D${rn}*F${rn}`, v: it[5], s: 10 }
        ]
      });
      rn++;
    });
    const biiEnd = rn - 1;
    rows.push({
      r: rBII, h: 22,
      cells: [
        { c: 0, v: "II", s: 11 }, { c: 1, v: "Chi phí lao động", s: 7 }, { c: 2, v: "", s: 11 },
        { c: 3, v: "", s: 11 }, { c: 4, v: "", s: 11 }, { c: 5, v: "", s: 11 },
        { c: 6, f: `SUM(G${biiStart}:G${biiEnd})`, v: phanB.II, s: 12 }
      ]
    });

    // III, IV, V
    const rBIII = rn++;
    rows.push({ r: rBIII, h: 22, cells: [{ c: 0, v: "III", s: 11 }, { c: 1, v: "Chi phí thiết bị / Bảo trì, bảo dưỡng", s: 9 }, { c: 2, v: "Lớp", s: 8 }, { c: 3, t: "n", v: 1, s: 8 }, { c: 4, t: "n", v: detail3966 ? detail3966.III : 0, s: 10 }, { c: 5, t: "n", v: phanB.III, s: 10 }, { c: 6, f: `D${rBIII}*F${rBIII}`, v: phanB.III, s: 10 }] });
    const rBIV = rn++;
    rows.push({ r: rBIV, h: 22, cells: [{ c: 0, v: "IV", s: 11 }, { c: 1, v: "Chi phí nguyên vật liệu thực hành", s: 9 }, { c: 2, v: "Lớp", s: 8 }, { c: 3, t: "n", v: 1, s: 8 }, { c: 4, t: "n", v: detail3966 ? detail3966.IV : 0, s: 10 }, { c: 5, t: "n", v: phanB.IV, s: 10 }, { c: 6, f: `D${rBIV}*F${rBIV}`, v: phanB.IV, s: 10 }] });
    const rBV = rn++;
    rows.push({ r: rBV, h: 22, cells: [{ c: 0, v: "V", s: 11 }, { c: 1, v: "Chi phí điện năng", s: 9 }, { c: 2, v: "Lớp", s: 8 }, { c: 3, t: "n", v: 1, s: 8 }, { c: 4, t: "n", v: detail3966 ? detail3966.V : 0, s: 10 }, { c: 5, t: "n", v: phanB.V, s: 10 }, { c: 6, f: `D${rBV}*F${rBV}`, v: phanB.V, s: 10 }] });

    // VI. Cơ sở vật chất
    const rBVI = rn++;
    const rBVI1 = rn++;
    const qtyPhong = ct.isLuuDong ? ct.soThang : 0;
    rows.push({ r: rBVI1, h: 22, cells: [{ c: 0, t: "n", v: 1, s: 8 }, { c: 1, v: "Thuê phòng học", s: 9 }, { c: 2, v: "Tháng", s: 8 }, { c: 3, t: "n", v: qtyPhong, s: 8 }, { c: 4, t: "n", v: 2000000, s: 10 }, { c: 5, t: "n", v: cfg.thuePhongThang, s: 10 }, { c: 6, f: `D${rBVI1}*F${rBVI1}`, v: phanB.VI, s: 10 }] });
    rows.push({ r: rBVI, h: 22, cells: [{ c: 0, v: "VI", s: 11 }, { c: 1, v: `Định mức chi phí cơ sở vật chất (${ct.isLuuDong ? "Dạy học lưu động" : "Dạy tại Trung tâm"})`, s: 7 }, { c: 2, v: "", s: 11 }, { c: 3, v: "", s: 11 }, { c: 4, v: "", s: 11 }, { c: 5, v: "", s: 11 }, { c: 6, f: `G${rBVI1}`, v: phanB.VI, s: 12 }] });

    // Tổng Phần B
    rows.push({
      r: rB, h: 24,
      cells: [
        { c: 0, v: "B", s: 11 }, { c: 1, v: "Kinh phí chi phí đào tạo (I + II + III + IV + V + VI)", s: 7 },
        { c: 2, v: "", s: 11 }, { c: 3, v: "", s: 11 }, { c: 4, v: "", s: 11 }, { c: 5, v: "", s: 11 },
        { c: 6, f: `G${rBI}+G${rBII}+G${rBIII}+G${rBIV}+G${rBV}+G${rBVI}`, v: phanB.tong, s: 12 }
      ]
    });

    // C. Tiền ăn NQ 39/2025/NQ-HĐND tỉnh Gia Lai
    const rC = rn++;
    const qtyNgayAn = fin.soHVHuongAn * fin.soNgayKH;
    rows.push({
      r: rC, h: 32,
      cells: [
        { c: 0, v: "C", s: 11 },
        { c: 1, v: `Kinh phí hỗ trợ tiền ăn theo NQ 39/2025/NQ-HĐND tỉnh Gia Lai (${fin.soHVHuongAn} HV × ${fin.soNgayKH} ngày)`, s: 9 },
        { c: 2, v: "Ngày-HV", s: 8 },
        { c: 3, t: "n", v: qtyNgayAn, s: 8 },
        { c: 4, t: "n", v: 50000, s: 10 },
        { c: 5, t: "n", v: cfg.hoTroTienAnNgay, s: 10 },
        { c: 6, f: `D${rC}*F${rC}`, v: phanC.tongDuToan, s: 12 }
      ]
    });

    // Tổng dự toán B + C
    const rTot = rn++;
    rows.push({
      r: rTot, h: 26,
      cells: [
        { c: 0, v: "TỔNG DỰ TOÁN (B + C)", s: 11 }, { c: 1, v: "", s: 11 }, { c: 2, v: "", s: 11 },
        { c: 3, v: "", s: 11 }, { c: 4, v: "", s: 11 }, { c: 5, v: "", s: 11 },
        { c: 6, f: `G${rB}+G${rC}`, v: fin.tongDuToanBC, s: 12 }
      ]
    });
    merges.push(`A${rTot}:F${rTot}`);

    // Bằng chữ & Chữ ký
    rows.push({ r: rTot + 1, h: 24, cells: [{ c: 0, v: `Bằng chữ: ${fin.bangChuDuToan}`, s: 6 }] });
    rows.push({ r: rTot + 3, h: 20, cells: [{ c: 0, v: "Kế toán", s: 2 }, { c: 4, v: settings.chucVuGiamDoc || "GIÁM ĐỐC", s: 2 }] });
    rows.push({ r: rTot + 8, h: 22, cells: [{ c: 0, v: settings.keToan || "Lê Thị Phước", s: 2 }, { c: 4, v: settings.giamDoc || "Nguyễn Thanh Trực", s: 2 }] });
    merges.push(`A${rTot + 1}:G${rTot + 1}`, `A${rTot + 3}:C${rTot + 3}`, `E${rTot + 3}:G${rTot + 3}`, `A${rTot + 8}:C${rTot + 8}`, `E${rTot + 8}:G${rTot + 8}`);

    // Sắp xếp lại rows tăng dần theo chỉ số r để XML Excel chuẩn tuyệt đối
    rows.sort((x, y) => x.r - y.r);
    const sheetXml = buildSheetXml(rows, [6, 38, 11, 10, 16, 15, 17], merges, { landscape: false });

    zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`);
    zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`);
    zip.file("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="DuToan_2026" sheetId="1" r:id="rId1"/></sheets>
</workbook>`);
    zip.file("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`);
    zip.file("xl/styles.xml", buildStylesXml());
    zip.file("xl/worksheets/sheet1.xml", sheetXml);

    return await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }


  // Helper đóng gói nhiều sheet OOXML .xlsx hợp lệ 100%
  async function packMultiSheetXlsx(sheets) {
    if (typeof window === "undefined" || !window.JSZip) {
      throw new Error("Cần thư viện JSZip để xuất file Excel chuẩn (.xlsx).");
    }
    const zip = new window.JSZip();
    const ctOverrides = sheets.map((_, i) =>
      `  <Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    ).join("\n");
    const wbSheets = sheets.map((s, i) =>
      `    <sheet name="${xmlEsc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`
    ).join("\n");
    const wbRels = sheets.map((_, i) =>
      `  <Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
    ).join("\n");
    const styleRid = sheets.length + 1;

    zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
${ctOverrides}
</Types>`);
    zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`);
    zip.file("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
${wbSheets}
  </sheets>
</workbook>`);
    zip.file("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
${wbRels}
  <Relationship Id="rId${styleRid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`);
    zip.file("xl/styles.xml", buildStylesXml());
    sheets.forEach((s, i) => zip.file(`xl/worksheets/sheet${i + 1}.xml`, s.xml));
    return await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }

  // =========================================================================
  // 5. XUẤT FILE EXCEL TỔNG HỢP ĐIỂM LỚP ĐỦ 11 SHEET CHUẨN MẪU 4. Tong hop diem lop_TIAT.26.26-v2.xlsx
  //    (Danh sách lớp, Diem_MD1..5, Diem_ToanKhoa, QĐ_CNTN, DS(BCKT), SOCCC(BC), SOCCC(BS))
  //    Đủ công thức thực + giá trị cached XML, Times New Roman 12pt, 0.0, không tô nền, A4 ngang căn giữa
  // =========================================================================
  async function buildStyledGrades11SheetsXlsx(settings, lop, students) {
    const yr = (lop.ngayBeGiang || "2026").slice(0, 4) || "2026";
    const endMonth = (lop.ngayBeGiang || "2026-12-01").slice(5, 7) || "12";
    const tuNgay = fmtDateVN(lop.ngayKhaiGiang);
    const denNgay = fmtDateVN(lop.ngayBeGiang);
    const unitClean = String(settings.tenDonVi || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").replace(/\s*-\s*/g, "-");
    const nuCnt = students.filter(s => s.gioiTinh === "Nữ").length;
    const namCnt = students.length - nuCnt;
    const dateSignLine = `${settings.diaDanhKy || "Hoài Ân"}, ngày ...... tháng ${endMonth} năm ${yr}`;
    const sheets = [];

    // --- SHEET 1: Danh sách lớp ---
    const dsRows = [
      { r: 1, h: 20, cells: [{ c: 0, v: settings.coQuanChuQuan, s: 1 }, { c: 6, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: unitClean, s: 3 }, { c: 6, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 3, h: 24, cells: [{ c: 0, v: `DANH SÁCH HỌC VIÊN LỚP ${String(lop.trinhDo || (lop.heDaoTao === "thuong_xuyen" ? "Đào tạo thường xuyên" : "Sơ cấp")).toUpperCase()} NGHỀ ${String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase()}`, s: 4 }] },
      { r: 4, h: 20, cells: [{ c: 0, v: `MÃ LỚP: ${lop.maLop}, KHÓA: ${lop.khoaHoc || "01/2026"}; ĐỊA ĐIỂM MỞ LỚP: ${String(lop.diaDiem || "").toUpperCase()}`, s: 2 }] },
      { r: 5, h: 20, cells: [{ c: 0, v: `(Kèm theo QĐ thành lập lớp số: ${lop.soQDMoLop || "......../QĐ-TTGDNN-GDTX"} của Giám đốc ${unitClean})`, s: 5 }] },
      { r: 7, h: 24, cells: [
        { c: 0, v: "TT", s: 7 }, { c: 1, v: "Họ và Tên", s: 7 }, { c: 2, v: "", s: 7 },
        { c: 3, v: "Ngày tháng năm sinh", s: 7 }, { c: 4, v: "", s: 7 },
        { c: 5, v: "Trình độ\nvăn hóa", s: 7 }, { c: 6, v: "Số CCCD/CMND", s: 7 },
        { c: 7, v: "Hộ khẩu thường trú", s: 7 }, { c: 8, v: "", s: 7 },
        { c: 9, v: "Đối tượng theo\nNĐ số 338/2025/NĐ-CP", s: 7 }, { c: 10, v: "Ghi chú", s: 7 }
      ]},
      { r: 8, h: 22, cells: [
        { c: 0, v: "", s: 7 }, { c: 1, v: "", s: 7 }, { c: 2, v: "", s: 7 },
        { c: 3, v: "Nam", s: 7 }, { c: 4, v: "Nữ", s: 7 }, { c: 5, v: "", s: 7 },
        { c: 6, v: "", s: 7 }, { c: 7, v: "Thôn, xã", s: 7 }, { c: 8, v: "Tỉnh", s: 7 },
        { c: 9, v: "", s: 7 }, { c: 10, v: "", s: 7 }
      ]}
    ];
    students.forEach((s, i) => {
      dsRows.push({
        r: 9 + i, h: 21,
        cells: [
          { c: 0, t: "n", v: i + 1, s: 8 }, { c: 1, v: s.hoDem || "", s: 9 }, { c: 2, v: s.ten || "", s: 9 },
          { c: 3, v: s.gioiTinh === "Nam" ? s.ngaySinh : "", s: 8 }, { c: 4, v: s.gioiTinh === "Nữ" ? s.ngaySinh : "", s: 8 },
          { c: 5, v: s.hocVan || "9/12", s: 8 }, { c: 6, v: s.cccd || "", s: 8 },
          { c: 7, v: s.diaChi || lop.diaDiem, s: 9 }, { c: 8, v: settings.diaDanh || "Gia Lai", s: 8 },
          { c: 9, v: s.doiTuong || "", s: 9 }, { c: 10, v: "", s: 8 }
        ]
      });
    });
    const dsLast = 8 + students.length;
    dsRows.push({ r: dsLast + 1, h: 21, cells: [{ c: 1, v: `- Danh sách gồm có: ${students.length} học viên (Trong đó: Nam: ${String(namCnt).padStart(2, "0")}; Nữ: ${String(nuCnt).padStart(2, "0")}).`, s: 6 }] });
    dsRows.push({ r: dsLast + 3, h: 20, cells: [{ c: 6, v: dateSignLine, s: 5 }] });
    dsRows.push({ r: dsLast + 4, h: 20, cells: [{ c: 1, v: "GIÁO VỤ", s: 2 }, { c: 6, v: settings.chucVuGiamDoc || "GIÁM ĐỐC", s: 2 }] });
    dsRows.push({ r: dsLast + 9, h: 21, cells: [{ c: 1, v: settings.toTruongVPGV || "Nguyễn Diệp An", s: 2 }, { c: 6, v: settings.giamDoc || "Nguyễn Thanh Trực", s: 2 }] });
    const dsMerges = [
      "A1:E1", "G1:K1", "A2:E2", "G2:K2", "A3:K3", "A4:K4", "A5:K5",
      "A7:A8", "B7:C8", "D7:E7", "F7:F8", "G7:G8", "H7:I7", "J7:J8", "K7:K8",
      `B${dsLast + 1}:J${dsLast + 1}`, `G${dsLast + 3}:K${dsLast + 3}`,
      `B${dsLast + 4}:D${dsLast + 4}`, `G${dsLast + 4}:K${dsLast + 4}`,
      `B${dsLast + 9}:D${dsLast + 9}`, `G${dsLast + 9}:K${dsLast + 9}`
    ];
    sheets.push({ name: "Danh sách lớp", xml: buildSheetXml(dsRows, [5, 18, 10, 12, 12, 11, 16, 25, 10, 22, 10], dsMerges, { landscape: true }) });

    // --- SHEETS 2..6: Diem_MD1 .. Diem_MD5 (đúng 15 cột mẫu 4. Tong hop diem lop_TIAT.26.26-v2.xlsx) ---
    for (let m = 0; m < 5; m++) {
      const mNum = m + 1;
      const mdRows = [
        { r: 1, h: 20, cells: [{ c: 0, v: settings.coQuanChuQuan, s: 1 }, { c: 7, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
        { r: 2, h: 20, cells: [{ c: 0, v: unitClean, s: 3 }, { c: 7, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
        { r: 4, h: 24, cells: [{ c: 0, v: `BẢNG TỔNG HỢP ĐIỂM MÔ ĐUN ${mNum}`, s: 4 }] },
        { r: 5, h: 20, cells: [{ c: 0, v: `Lớp nghề: ${lop.tenNgheVN}; Mã lớp: ${lop.maLop} - Năm ${yr}`, s: 2 }] },
        { r: 6, h: 19, cells: [{ c: 0, v: `* Thời gian đào tạo: Từ ${tuNgay} đến ${denNgay}`, s: 5 }] },
        { r: 7, h: 19, cells: [{ c: 0, v: `* Địa điểm mở lớp: ${lop.diaDiem}`, s: 5 }] },
        { r: 9, h: 22, cells: [
          { c: 0, v: "STT", s: 7 }, { c: 1, v: "Họ và tên", s: 7 }, { c: 2, v: "", s: 7 },
          { c: 3, v: "Năm sinh", s: 7 }, { c: 4, v: "", s: 7 }, { c: 5, v: "Số\nCCCD/CMND", s: 7 },
          { c: 6, v: "Hộ khẩu thường trú", s: 7 }, { c: 7, v: "Số báo\ndanh", s: 7 },
          { c: 8, v: "Điểm KTTX và KTĐK", s: 7 }, { c: 9, v: "", s: 7 }, { c: 10, v: "", s: 7 }, { c: 11, v: "", s: 7 },
          { c: 12, v: `Điểm KTKT\nMô đun ${mNum}`, s: 7 }, { c: 13, v: `Điểm\ntổng kết\nMô đun ${mNum}`, s: 7 }, { c: 14, v: "Ghi\nchú", s: 7 }
        ]},
        { r: 10, h: 20, cells: [
          { c: 0, v: "", s: 7 }, { c: 1, v: "", s: 7 }, { c: 2, v: "", s: 7 }, { c: 3, v: "", s: 7 }, { c: 4, v: "", s: 7 },
          { c: 5, v: "", s: 7 }, { c: 6, v: "", s: 7 }, { c: 7, v: "", s: 7 },
          { c: 8, v: "KTTX", s: 7 }, { c: 9, v: "", s: 7 }, { c: 10, v: "KTĐK", s: 7 }, { c: 11, v: "", s: 7 },
          { c: 12, v: "", s: 7 }, { c: 13, v: "", s: 7 }, { c: 14, v: "", s: 7 }
        ]},
        { r: 11, h: 20, cells: [
          { c: 0, v: "", s: 7 }, { c: 1, v: "", s: 7 }, { c: 2, v: "", s: 7 },
          { c: 3, v: "Nam", s: 7 }, { c: 4, v: "Nữ", s: 7 }, { c: 5, v: "", s: 7 }, { c: 6, v: "", s: 7 }, { c: 7, v: "", s: 7 },
          { c: 8, v: "TX1", s: 7 }, { c: 9, v: "TX2", s: 7 }, { c: 10, v: "ĐK1", s: 7 }, { c: 11, v: "ĐK2", s: 7 },
          { c: 12, v: "", s: 7 }, { c: 13, v: "", s: 7 }, { c: 14, v: "", s: 7 }
        ]}
      ];

      students.forEach((s, i) => {
        const rn = 12 + i;
        const srcR = 9 + i;
        const md = s.diemModules && s.diemModules[m];
        const hasScore = md && (md.tk !== undefined || md.ktkt !== undefined);
        const tx1 = hasScore ? Number(md.tx1 ?? md.tk ?? 0) : null;
        const tx2 = hasScore ? Number(md.tx2 ?? md.tk ?? 0) : null;
        const dk1 = hasScore ? Number(md.dk1 ?? md.tk ?? 0) : null;
        const dk2 = hasScore ? Number(md.dk2 ?? md.tk ?? 0) : null;
        const ktkt = hasScore ? Number(md.ktkt ?? md.tk ?? 0) : null;
        const tk = hasScore ? Number((((tx1 + tx2 + 2 * dk1 + 2 * dk2) / 6) * 0.4 + ktkt * 0.6).toFixed(4)) : null;

        mdRows.push({
          r: rn, h: 21,
          cells: [
            { c: 0, f: `'Danh sách lớp'!A${srcR}`, v: i + 1, s: 8 },
            { c: 1, f: `'Danh sách lớp'!B${srcR}`, v: s.hoDem || "", s: 9 },
            { c: 2, f: `'Danh sách lớp'!C${srcR}`, v: s.ten || "", s: 9 },
            { c: 3, f: `IF('Danh sách lớp'!D${srcR}="","",'Danh sách lớp'!D${srcR})`, v: s.gioiTinh === "Nam" ? s.ngaySinh : "", s: 8 },
            { c: 4, f: `IF('Danh sách lớp'!E${srcR}="","",'Danh sách lớp'!E${srcR})`, v: s.gioiTinh === "Nữ" ? s.ngaySinh : "", s: 8 },
            { c: 5, f: `'Danh sách lớp'!G${srcR}`, v: s.cccd || "", s: 8 },
            { c: 6, f: `'Danh sách lớp'!H${srcR}`, v: s.diaChi || lop.diaDiem, s: 9 },
            { c: 7, v: s.sbd || `${lop.maLop}_${String(i + 1).padStart(2, "0")}`, s: 8 },
            hasScore ? { c: 8, t: "n", v: tx1, s: 13 } : { c: 8, v: "", s: 13 },
            hasScore ? { c: 9, t: "n", v: tx2, s: 13 } : { c: 9, v: "", s: 13 },
            hasScore ? { c: 10, t: "n", v: dk1, s: 13 } : { c: 10, v: "", s: 13 },
            hasScore ? { c: 11, t: "n", v: dk2, s: 13 } : { c: 11, v: "", s: 13 },
            hasScore ? { c: 12, t: "n", v: ktkt, s: 13 } : { c: 12, v: "", s: 13 },
            hasScore
              ? { c: 13, f: `IF(COUNT(I${rn}:M${rn})<5,"",((I${rn}+J${rn}+2*K${rn}+2*L${rn})/6)*0.4+M${rn}*0.6)`, v: tk, s: 14 }
              : { c: 13, f: `IF(COUNT(I${rn}:M${rn})<5,"",((I${rn}+J${rn}+2*K${rn}+2*L${rn})/6)*0.4+M${rn}*0.6)`, v: "", s: 14 },
            { c: 14, v: "", s: 8 }
          ]
        });
      });

      const mdLast = 11 + students.length;
      mdRows.push({ r: mdLast + 1, h: 20, cells: [{ c: 1, v: `*Danh sách này có: ${students.length} học viên (Nữ: ${String(nuCnt).padStart(2, "0")})`, s: 6 }] });
      mdRows.push({ r: mdLast + 2, h: 20, cells: [{ c: 9, v: dateSignLine, s: 5 }] });
      mdRows.push({ r: mdLast + 3, h: 20, cells: [{ c: 1, v: "GIÁO VIÊN CHỦ NHIỆM", s: 2 }, { c: 9, v: "KT. GIÁM ĐỐC", s: 2 }] });
      mdRows.push({ r: mdLast + 4, h: 20, cells: [{ c: 9, v: "PHÓ GIÁM ĐỐC", s: 2 }] });
      mdRows.push({ r: mdLast + 9, h: 21, cells: [{ c: 1, v: lop.giaoVienCN || settings.giaoVienMacDinh, s: 2 }, { c: 9, v: settings.phoGiamDoc || "Nguyễn Văn Tương", s: 2 }] });

      const mdMerges = [
        "A1:F1", "H1:O1", "A2:F2", "H2:O2", "A4:O4", "A5:O5", "A6:O6", "A7:O7",
        "A9:A11", "B9:C11", "D9:E10", "F9:F11", "G9:G11", "H9:H11",
        "I9:L9", "I10:J10", "K10:L10", "M9:M11", "N9:N11", "O9:O11",
        `B${mdLast + 1}:H${mdLast + 1}`, `J${mdLast + 2}:O${mdLast + 2}`,
        `B${mdLast + 3}:E${mdLast + 3}`, `J${mdLast + 3}:O${mdLast + 3}`, `J${mdLast + 4}:O${mdLast + 4}`,
        `B${mdLast + 9}:E${mdLast + 9}`, `J${mdLast + 9}:O${mdLast + 9}`
      ];
      sheets.push({ name: `Diem_MD${mNum}`, xml: buildSheetXml(mdRows, [5, 17, 9, 11.5, 11.5, 14.5, 22, 14, 6.5, 6.5, 6.5, 6.5, 10, 10.5, 8], mdMerges, { landscape: true }) });
    }

    // --- SHEET 7: Diem_ToanKhoa (16 cột chuẩn) ---
    const tkRows = [
      { r: 1, h: 20, cells: [{ c: 0, v: settings.coQuanChuQuan, s: 1 }, { c: 7, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: unitClean, s: 3 }, { c: 7, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 4, h: 24, cells: [{ c: 0, v: "BẢNG TỔNG HỢP ĐIỂM TOÀN KHÓA", s: 4 }] },
      { r: 5, h: 20, cells: [{ c: 0, v: `Lớp nghề: ${lop.tenNgheVN}; Mã lớp: ${lop.maLop} - Năm ${yr}`, s: 2 }] },
      { r: 6, h: 19, cells: [{ c: 0, v: `* Thời gian đào tạo: Từ ${tuNgay} đến ${denNgay}`, s: 5 }] },
      { r: 7, h: 19, cells: [{ c: 0, v: `* Địa điểm mở lớp: ${lop.diaDiem}`, s: 5 }] },
      { r: 9, h: 24, cells: [
        { c: 0, v: "STT", s: 7 }, { c: 1, v: "Họ và tên", s: 7 }, { c: 2, v: "", s: 7 },
        { c: 3, v: "Năm sinh", s: 7 }, { c: 4, v: "", s: 7 }, { c: 5, v: "Số\nCCCD/CMND", s: 7 },
        { c: 6, v: "Hộ khẩu thường trú", s: 7 }, { c: 7, v: "Số báo\ndanh", s: 7 },
        { c: 8, v: "Điểm tổng kết các Mô đun", s: 7 }, { c: 9, v: "", s: 7 }, { c: 10, v: "", s: 7 }, { c: 11, v: "", s: 7 }, { c: 12, v: "", s: 7 },
        { c: 13, v: "Điểm\nTKKH", s: 7 }, { c: 14, v: "Xếp loại\nrèn luyện", s: 7 }, { c: 15, v: "Ghi\nchú", s: 7 }
      ]},
      { r: 10, h: 14, cells: Array.from({ length: 16 }, (_, c) => ({ c, v: "", s: 7 })) },
      { r: 11, h: 21, cells: [
        { c: 0, v: "", s: 7 }, { c: 1, v: "", s: 7 }, { c: 2, v: "", s: 7 },
        { c: 3, v: "Nam", s: 7 }, { c: 4, v: "Nữ", s: 7 }, { c: 5, v: "", s: 7 }, { c: 6, v: "", s: 7 }, { c: 7, v: "", s: 7 },
        { c: 8, v: "MĐ1", s: 7 }, { c: 9, v: "MĐ2", s: 7 }, { c: 10, v: "MĐ3", s: 7 }, { c: 11, v: "MĐ4", s: 7 }, { c: 12, v: "MĐ5", s: 7 },
        { c: 13, v: "", s: 7 }, { c: 14, v: "", s: 7 }, { c: 15, v: "", s: 7 }
      ]}
    ];

    students.forEach((s, i) => {
      const rn = 12 + i, srcR = 9 + i;
      const res = window.GDNN_WORKFLOW.calcStudentCourseResult(s);
      const ms = res.moduleScores || [];
      tkRows.push({
        r: rn, h: 21,
        cells: [
          { c: 0, f: `'Danh sách lớp'!A${srcR}`, v: i + 1, s: 8 },
          { c: 1, f: `'Danh sách lớp'!B${srcR}`, v: s.hoDem || "", s: 9 },
          { c: 2, f: `'Danh sách lớp'!C${srcR}`, v: s.ten || "", s: 9 },
          { c: 3, f: `IF('Danh sách lớp'!D${srcR}="","",'Danh sách lớp'!D${srcR})`, v: s.gioiTinh === "Nam" ? s.ngaySinh : "", s: 8 },
          { c: 4, f: `IF('Danh sách lớp'!E${srcR}="","",'Danh sách lớp'!E${srcR})`, v: s.gioiTinh === "Nữ" ? s.ngaySinh : "", s: 8 },
          { c: 5, f: `'Danh sách lớp'!G${srcR}`, v: s.cccd || "", s: 8 },
          { c: 6, f: `'Danh sách lớp'!H${srcR}`, v: s.diaChi || lop.diaDiem, s: 9 },
          { c: 7, f: `Diem_MD1!H${rn}`, v: s.sbd || `${lop.maLop}_${String(i + 1).padStart(2, "0")}`, s: 8 },
          ...[0, 1, 2, 3, 4].map(mi => ({
            c: 8 + mi,
            f: `IF(Diem_MD${mi + 1}!N${rn}="","",Diem_MD${mi + 1}!N${rn})`,
            v: ms[mi] !== undefined ? ms[mi] : "",
            s: 13
          })),
          { c: 13, f: `IF(COUNT(I${rn}:M${rn})=0,"",AVERAGE(I${rn}:M${rn}))`, v: res.dtb, s: 14 },
          { c: 14, f: `IF(N${rn}="","",IF(ROUND(N${rn},1)>=8,"Xuất sắc",IF(ROUND(N${rn},1)>=7,"Tốt",IF(ROUND(N${rn},1)>=5,"Khá","Trung bình"))))`, v: res.xepLoaiRL, s: 8 },
          { c: 15, v: "", s: 8 }
        ]
      });
    });
    const tkLast = 11 + students.length;
    tkRows.push({ r: tkLast + 1, h: 20, cells: [{ c: 1, v: `*Danh sách này có: ${students.length} học viên (Nữ: ${String(nuCnt).padStart(2, "0")})`, s: 6 }] });
    tkRows.push({ r: tkLast + 2, h: 20, cells: [{ c: 10, v: dateSignLine, s: 5 }] });
    tkRows.push({ r: tkLast + 3, h: 20, cells: [{ c: 1, v: "GIÁO VIÊN CHỦ NHIỆM", s: 2 }, { c: 10, v: "KT. GIÁM ĐỐC", s: 2 }] });
    tkRows.push({ r: tkLast + 4, h: 20, cells: [{ c: 10, v: "PHÓ GIÁM ĐỐC", s: 2 }] });
    tkRows.push({ r: tkLast + 9, h: 21, cells: [{ c: 1, v: lop.giaoVienCN || settings.giaoVienMacDinh, s: 2 }, { c: 10, v: settings.phoGiamDoc || "Nguyễn Văn Tương", s: 2 }] });
    const tkMerges = [
      "A1:F1", "H1:P1", "A2:F2", "H2:P2", "A4:P4", "A5:P5", "A6:P6", "A7:P7",
      "A9:A11", "B9:C11", "D9:E10", "F9:F11", "G9:G11", "H9:H11",
      "I9:M10", "N9:N11", "O9:O11", "P9:P11",
      `B${tkLast + 1}:I${tkLast + 1}`, `K${tkLast + 2}:P${tkLast + 2}`,
      `B${tkLast + 3}:E${tkLast + 3}`, `K${tkLast + 3}:P${tkLast + 3}`, `K${tkLast + 4}:P${tkLast + 4}`,
      `B${tkLast + 9}:E${tkLast + 9}`, `K${tkLast + 9}:P${tkLast + 9}`
    ];
    sheets.push({ name: "Diem_ToanKhoa", xml: buildSheetXml(tkRows, [5, 17, 9, 11.5, 11.5, 14.5, 22, 14, 7, 7, 7, 7, 7, 9, 12, 8], tkMerges, { landscape: true }) });

    // --- SHEET 8: QĐ_CNTN (13 cột chuẩn) ---
    const qdRows = [
      { r: 1, h: 20, cells: [{ c: 0, v: settings.coQuanChuQuan, s: 1 }, { c: 7, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: unitClean, s: 3 }, { c: 7, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 4, h: 24, cells: [{ c: 0, v: "DANH SÁCH NGƯỜI HỌC ĐƯỢC CÔNG NHẬN TỐT NGHIỆP VÀ CẤP CHỨNG CHỈ SƠ CẤP", s: 4 }] },
      { r: 5, h: 28, cells: [{ c: 0, v: `(Ban hành kèm theo Quyết định số: ${lop.soQDCongNhanTN || "......./QĐ-TTGDNN-GDTX"} của ${unitClean} về việc Công nhận tốt nghiệp và cấp chứng chỉ nghề ${lop.tenNgheVN}, mã lớp ${lop.maLop})`, s: 5 }] },
      { r: 6, h: 19, cells: [{ c: 0, v: `Nghề đào tạo: ${lop.tenNgheVN}; Mã lớp: ${lop.maLop} - Năm ${yr}`, s: 2 }] },
      { r: 7, h: 19, cells: [{ c: 0, v: `Thời gian: Từ ngày ${tuNgay} đến ${denNgay}; Địa điểm: ${lop.diaDiem}`, s: 5 }] },
      { r: 9, h: 26, cells: [
        { c: 0, v: "STT", s: 7 }, { c: 1, v: "HỌ VÀ TÊN", s: 7 }, { c: 2, v: "", s: 7 },
        { c: 3, v: "NGÀY SINH", s: 7 }, { c: 4, v: "", s: 7 }, { c: 5, v: "Số CCCD", s: 7 },
        { c: 6, v: "Hộ khẩu thường trú", s: 7 }, { c: 7, v: "Điểm tổng kết\nkhóa học", s: 7 },
        { c: 8, v: "Xếp loại\nrèn luyện", s: 7 }, { c: 9, v: "Xếp loại\ntốt nghiệp", s: 7 },
        { c: 10, v: "Số hiệu\nchứng chỉ", s: 7 }, { c: 11, v: "Số vào sổ cấp\nchứng chỉ", s: 7 }, { c: 12, v: "Ghi\nchú", s: 7 }
      ]},
      { r: 10, h: 20, cells: [
        { c: 0, v: "", s: 7 }, { c: 1, v: "", s: 7 }, { c: 2, v: "", s: 7 },
        { c: 3, v: "Nam", s: 7 }, { c: 4, v: "Nữ", s: 7 },
        ...Array.from({ length: 8 }, (_, k) => ({ c: 5 + k, v: "", s: 7 }))
      ]}
    ];
    students.forEach((s, i) => {
      const rn = 11 + i, srcR = 9 + i, tkR = 12 + i;
      const res = window.GDNN_WORKFLOW.calcStudentCourseResult(s);
      qdRows.push({
        r: rn, h: 21,
        cells: [
          { c: 0, f: `'Danh sách lớp'!A${srcR}`, v: i + 1, s: 8 },
          { c: 1, f: `'Danh sách lớp'!B${srcR}`, v: s.hoDem || "", s: 9 },
          { c: 2, f: `'Danh sách lớp'!C${srcR}`, v: s.ten || "", s: 9 },
          { c: 3, f: `IF('Danh sách lớp'!D${srcR}="","",'Danh sách lớp'!D${srcR})`, v: s.gioiTinh === "Nam" ? s.ngaySinh : "", s: 8 },
          { c: 4, f: `IF('Danh sách lớp'!E${srcR}="","",'Danh sách lớp'!E${srcR})`, v: s.gioiTinh === "Nữ" ? s.ngaySinh : "", s: 8 },
          { c: 5, f: `'Danh sách lớp'!G${srcR}`, v: s.cccd || "", s: 8 },
          { c: 6, f: `'Danh sách lớp'!H${srcR}`, v: s.diaChi || lop.diaDiem, s: 9 },
          { c: 7, f: `IF(Diem_ToanKhoa!N${tkR}="","",Diem_ToanKhoa!N${tkR})`, v: res.dtb, s: 14 },
          { c: 8, f: `IF(Diem_ToanKhoa!O${tkR}="","",Diem_ToanKhoa!O${tkR})`, v: res.xepLoaiRL, s: 8 },
          { c: 9, f: `IF(H${rn}="","",IF(ROUND(H${rn},1)>=9,"Xuất sắc",IF(ROUND(H${rn},1)>=8,"Giỏi",IF(ROUND(H${rn},1)>=7,"Khá",IF(ROUND(H${rn},1)>=6,"TB Khá",IF(ROUND(H${rn},1)>=5,"Trung bình","Không đạt"))))))`, v: res.xepLoai, s: 8 },
          { c: 10, v: s.soHieuCC || "", s: 8 },
          { c: 11, v: s.soVaoSo || "", s: 8 },
          { c: 12, v: "", s: 8 }
        ]
      });
    });
    const qdLast = 10 + students.length;
    qdRows.push({ r: qdLast + 1, h: 20, cells: [{ c: 1, v: `*Danh sách này có: ${students.length} học viên (Nữ: ${String(nuCnt).padStart(2, "0")})`, s: 6 }, { c: 9, v: dateSignLine, s: 5 }] });
    qdRows.push({ r: qdLast + 2, h: 20, cells: [{ c: 1, v: "NGƯỜI LẬP", s: 2 }, { c: 5, v: "QUẢN LÝ ĐÀO TẠO", s: 2 }, { c: 9, v: settings.chucVuGiamDoc || "GIÁM ĐỐC", s: 2 }] });
    qdRows.push({ r: qdLast + 7, h: 21, cells: [{ c: 1, v: settings.toTruongVPGV || "Nguyễn Diệp An", s: 2 }, { c: 5, v: settings.phoGiamDoc || "Nguyễn Văn Tương", s: 2 }, { c: 9, v: settings.giamDoc || "Nguyễn Thanh Trực", s: 2 }] });
    const qdMerges = [
      "A1:F1", "H1:M1", "A2:F2", "H2:M2", "A4:M4", "A5:M5", "A6:M6", "A7:M7",
      "A9:A10", "B9:C10", "D9:E9", "F9:F10", "G9:G10", "H9:H10", "I9:I10", "J9:J10", "K9:K10", "L9:L10", "M9:M10",
      `B${qdLast + 1}:G${qdLast + 1}`, `J${qdLast + 1}:M${qdLast + 1}`,
      `B${qdLast + 2}:D${qdLast + 2}`, `F${qdLast + 2}:H${qdLast + 2}`, `J${qdLast + 2}:M${qdLast + 2}`,
      `B${qdLast + 7}:D${qdLast + 7}`, `F${qdLast + 7}:H${qdLast + 7}`, `J${qdLast + 7}:M${qdLast + 7}`
    ];
    sheets.push({ name: "QĐ_CNTN", xml: buildSheetXml(qdRows, [5, 17, 9, 11.5, 11.5, 14.5, 22, 11, 11, 12, 14, 15, 8], qdMerges, { landscape: true }) });

    // --- SHEET 9: DS(BCKT) (11 cột) ---
    const vlRows = [
      { r: 1, h: 20, cells: [{ c: 0, v: settings.coQuanChuQuan, s: 1 }, { c: 6, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: unitClean, s: 3 }, { c: 6, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 4, h: 24, cells: [{ c: 0, v: "DANH SÁCH NGƯỜI HỌC CÓ VIỆC LÀM SAU KHI HOÀN THÀNH KHÓA HỌC", s: 4 }] },
      { r: 5, h: 26, cells: [{ c: 0, v: `(Kèm theo Báo cáo số ${lop.soBaoCaoKetThuc || "......./BC-GDNN-GDTX"} của ${unitClean} — Lớp: ${lop.maLop})`, s: 5 }] },
      { r: 6, h: 19, cells: [{ c: 0, v: `Nghề đào tạo: ${lop.tenNgheVN}; Mã lớp: ${lop.maLop} - Năm ${yr}`, s: 2 }] },
      { r: 7, h: 19, cells: [{ c: 0, v: `Thời gian: Từ ngày ${tuNgay} đến ${denNgay}; Địa điểm: ${lop.diaDiem}`, s: 5 }] },
      { r: 9, h: 26, cells: [
        { c: 0, v: "STT", s: 7 }, { c: 1, v: "HỌ VÀ TÊN", s: 7 }, { c: 2, v: "", s: 7 },
        { c: 3, v: "NGÀY SINH", s: 7 }, { c: 4, v: "", s: 7 }, { c: 5, v: "Số CCCD", s: 7 },
        { c: 6, v: "Hộ khẩu thường trú", s: 7 }, { c: 7, v: "Điểm tổng kết\nkhóa học", s: 7 },
        { c: 8, v: "Xếp loại\nrèn luyện", s: 7 }, { c: 9, v: "Xếp loại\ntốt nghiệp", s: 7 }, { c: 10, v: "Dự kiến việc làm\nsau khóa học", s: 7 }
      ]},
      { r: 10, h: 20, cells: [
        { c: 0, v: "", s: 7 }, { c: 1, v: "", s: 7 }, { c: 2, v: "", s: 7 },
        { c: 3, v: "Nam", s: 7 }, { c: 4, v: "Nữ", s: 7 },
        ...Array.from({ length: 6 }, (_, k) => ({ c: 5 + k, v: "", s: 7 }))
      ]}
    ];
    students.forEach((s, i) => {
      const rn = 11 + i, qdR = 11 + i;
      const res = window.GDNN_WORKFLOW.calcStudentCourseResult(s);
      vlRows.push({
        r: rn, h: 21,
        cells: [
          { c: 0, f: `QĐ_CNTN!A${qdR}`, v: i + 1, s: 8 },
          { c: 1, f: `QĐ_CNTN!B${qdR}`, v: s.hoDem || "", s: 9 },
          { c: 2, f: `QĐ_CNTN!C${qdR}`, v: s.ten || "", s: 9 },
          { c: 3, f: `QĐ_CNTN!D${qdR}`, v: s.gioiTinh === "Nam" ? s.ngaySinh : "", s: 8 },
          { c: 4, f: `QĐ_CNTN!E${qdR}`, v: s.gioiTinh === "Nữ" ? s.ngaySinh : "", s: 8 },
          { c: 5, f: `QĐ_CNTN!F${qdR}`, v: s.cccd || "", s: 8 },
          { c: 6, f: `QĐ_CNTN!G${qdR}`, v: s.diaChi || lop.diaDiem, s: 9 },
          { c: 7, f: `QĐ_CNTN!H${qdR}`, v: res.dtb, s: 14 },
          { c: 8, f: `QĐ_CNTN!I${qdR}`, v: res.xepLoaiRL, s: 8 },
          { c: 9, f: `QĐ_CNTN!J${qdR}`, v: res.xepLoai, s: 8 },
          { c: 10, v: s.viecLamSauKhoa || "Tự tạo việc làm tại hộ gia đình", s: 9 }
        ]
      });
    });
    const vlLast = 10 + students.length;
    vlRows.push({ r: vlLast + 1, h: 20, cells: [{ c: 1, v: `*Danh sách này có: ${students.length} học viên (Nữ: ${String(nuCnt).padStart(2, "0")})`, s: 6 }] });
    vlRows.push({ r: vlLast + 2, h: 20, cells: [{ c: 8, v: dateSignLine, s: 5 }] });
    vlRows.push({ r: vlLast + 3, h: 20, cells: [{ c: 1, v: "NGƯỜI LẬP", s: 2 }, { c: 8, v: "KT. GIÁM ĐỐC", s: 2 }] });
    vlRows.push({ r: vlLast + 4, h: 20, cells: [{ c: 8, v: "PHÓ GIÁM ĐỐC", s: 2 }] });
    vlRows.push({ r: vlLast + 9, h: 21, cells: [{ c: 1, v: settings.toTruongVPGV || "Nguyễn Diệp An", s: 2 }, { c: 8, v: settings.phoGiamDoc || "Nguyễn Văn Tương", s: 2 }] });
    const vlMerges = [
      "A1:E1", "G1:K1", "A2:E2", "G2:K2", "A4:K4", "A5:K5", "A6:K6", "A7:K7",
      "A9:A10", "B9:C10", "D9:E9", "F9:F10", "G9:G10", "H9:H10", "I9:I10", "J9:J10", "K9:K10",
      `B${vlLast + 1}:G${vlLast + 1}`, `I${vlLast + 2}:K${vlLast + 2}`,
      `B${vlLast + 3}:D${vlLast + 3}`, `I${vlLast + 3}:K${vlLast + 3}`, `I${vlLast + 4}:K${vlLast + 4}`,
      `B${vlLast + 9}:D${vlLast + 9}`, `I${vlLast + 9}:K${vlLast + 9}`
    ];
    sheets.push({ name: "DS(BCKT)", xml: buildSheetXml(vlRows, [5, 17, 9, 11.5, 11.5, 14.5, 22, 11, 11, 12, 26], vlMerges, { landscape: true }) });

    // --- SHEET 10: SOCCC(BC) & SHEET 11: SOCCC(BS) ---
    const buildSOCCCSheet = (isCopy) => {
      const sRows = [
        { r: 1, h: 26, cells: [{ c: 0, v: isCopy ? "SỔ CẤP BẢN SAO CHỨNG CHỈ SƠ CẤP" : "SỔ CẤP CHỨNG CHỈ SƠ CẤP", s: 4 }] },
        { r: 3, h: 28, cells: [
          { c: 0, v: "STT", s: 7 }, { c: 1, v: "HỌ VÀ TÊN", s: 7 }, { c: 2, v: "", s: 7 },
          { c: 3, v: "NGÀY SINH", s: 7 }, { c: 4, v: "", s: 7 },
          { c: 5, v: "Số hiệu\nchứng chỉ", s: 7 }, { c: 6, v: "Số vào sổ\ncấp chứng chỉ", s: 7 },
          ...(isCopy
            ? [{ c: 7, v: "Số bản sao\nchứng chỉ sơ cấp", s: 7 }, { c: 8, v: "Ngày nhận\nchứng chỉ", s: 7 }, { c: 9, v: "Chữ ký của\nngười nhận", s: 7 }, { c: 10, v: "Ghi\nchú", s: 7 }]
            : [{ c: 7, v: "Ngày nhận\nchứng chỉ", s: 7 }, { c: 8, v: "Chữ ký của\nngười nhận", s: 7 }, { c: 9, v: "Ghi\nchú", s: 7 }])
        ]},
        { r: 4, h: 20, cells: [
          { c: 0, v: "", s: 7 }, { c: 1, v: "", s: 7 }, { c: 2, v: "", s: 7 },
          { c: 3, v: "Nam", s: 7 }, { c: 4, v: "Nữ", s: 7 },
          ...Array.from({ length: isCopy ? 6 : 5 }, (_, k) => ({ c: 5 + k, v: "", s: 7 }))
        ]}
      ];
      students.forEach((s, i) => {
        const rn = 5 + i, qdR = 11 + i;
        sRows.push({
          r: rn, h: 22,
          cells: [
            { c: 0, f: `QĐ_CNTN!A${qdR}`, v: i + 1, s: 8 },
            { c: 1, f: `QĐ_CNTN!B${qdR}`, v: s.hoDem || "", s: 9 },
            { c: 2, f: `QĐ_CNTN!C${qdR}`, v: s.ten || "", s: 9 },
            { c: 3, f: `QĐ_CNTN!D${qdR}`, v: s.gioiTinh === "Nam" ? s.ngaySinh : "", s: 8 },
            { c: 4, f: `QĐ_CNTN!E${qdR}`, v: s.gioiTinh === "Nữ" ? s.ngaySinh : "", s: 8 },
            { c: 5, v: isCopy ? "" : (s.soHieuCC || ""), s: 8 },
            { c: 6, v: isCopy ? "" : (s.soVaoSo || ""), s: 8 },
            ...(isCopy ? [{ c: 7, v: "", s: 8 }, { c: 8, v: "", s: 8 }, { c: 9, v: "", s: 8 }, { c: 10, v: "", s: 8 }] : [{ c: 7, v: "", s: 8 }, { c: 8, v: "", s: 8 }, { c: 9, v: "", s: 8 }])
          ]
        });
      });
      const lastCol = isCopy ? "K" : "J";
      const sMerges = [
        `A1:${lastCol}1`, "A3:A4", "B3:C4", "D3:E3", "F3:F4", "G3:G4", "H3:H4", "I3:I4", "J3:J4",
        ...(isCopy ? ["K3:K4"] : [])
      ];
      const widths = isCopy ? [5, 18, 10, 12, 12, 15, 16, 15, 13, 16, 10] : [5, 18, 10, 12, 12, 15, 16, 14, 18, 12];
      return buildSheetXml(sRows, widths, sMerges, { landscape: true });
    };
    sheets.push({ name: "SOCCC(BC)", xml: buildSOCCCSheet(false) });
    sheets.push({ name: "SOCCC(BS)", xml: buildSOCCCSheet(true) });

    return await packMultiSheetXlsx(sheets);
  }

  // =========================================================================
  // 6. XUẤT FILE EXCEL KÝ NHẬN VĂN PHÒNG PHẨM (.XLSX OOXML CHUẨN MẪU DS nhận VPP.xls)
  // =========================================================================
  async function buildStyledVppXlsx(settings, lop, students, vppDefaults = {}) {
    const def = Object.assign({ taiLieu: 1, vo: 1, butBi: 1, hoSo: 1 }, vppDefaults || {});
    const yr = (lop.ngayKhaiGiang || "2026").slice(0, 4) || "2026";
    const unitClean = String(settings.tenDonVi || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").replace(/\s*-\s*/g, "-");

    const rows = [
      { r: 1, h: 20, cells: [{ c: 0, v: settings.coQuanChuQuan, s: 1 }, { c: 5, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: unitClean, s: 3 }, { c: 5, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 4, h: 24, cells: [{ c: 0, v: `DANH SÁCH HỌC VIÊN LỚP ${String(lop.trinhDo || (lop.heDaoTao === "thuong_xuyen" ? "Đào tạo thường xuyên" : "Sơ cấp")).toUpperCase()} NGHỀ ${String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase()}`, s: 4 }] },
      { r: 5, h: 21, cells: [{ c: 0, v: `MÃ LỚP: ${lop.maLop}, KHÓA: ${lop.khoaHoc || "01/2026"}`, s: 2 }] },
      { r: 6, h: 22, cells: [{ c: 0, v: "KÝ NHẬN VĂN PHÒNG PHẨM, TÀI LIỆU HỌC TẬP", s: 4 }] },
      { r: 8, h: 24, cells: [
        { c: 0, v: "TT", s: 7 }, { c: 1, v: "Họ và Tên", s: 7 }, { c: 2, v: "", s: 7 },
        { c: 3, v: "Ngày tháng năm sinh", s: 7 }, { c: 4, v: "", s: 7 },
        { c: 5, v: "Tên loại văn phòng phẩm, tài liệu", s: 7 }, { c: 6, v: "", s: 7 }, { c: 7, v: "", s: 7 }, { c: 8, v: "", s: 7 },
        { c: 9, v: "Ký nhận", s: 7 }
      ]},
      { r: 9, h: 26, cells: [
        { c: 0, v: "", s: 7 }, { c: 1, v: "", s: 7 }, { c: 2, v: "", s: 7 },
        { c: 3, v: "Nam", s: 7 }, { c: 4, v: "Nữ", s: 7 },
        { c: 5, v: "Tài liệu (tập)", s: 7 }, { c: 6, v: "Vở (quyển)", s: 7 },
        { c: 7, v: "Bút bi (cây)", s: 7 }, { c: 8, v: "Hồ sơ học nghề (bộ)", s: 7 },
        { c: 9, v: "", s: 7 }
      ]}
    ];

    let t1 = 0, t2 = 0, t3 = 0, t4 = 0;
    students.forEach((s, i) => {
      const v = Object.assign({}, def, s.vpp || {});
      const c1 = Number(v.taiLieu ?? 1), c2 = Number(v.vo ?? 1), c3 = Number(v.butBi ?? 1), c4 = Number(v.hoSo ?? 1);
      t1 += c1; t2 += c2; t3 += c3; t4 += c4;
      rows.push({
        r: 10 + i, h: 22,
        cells: [
          { c: 0, t: "n", v: i + 1, s: 8 },
          { c: 1, v: s.hoDem || "", s: 9 }, { c: 2, v: s.ten || "", s: 9 },
          { c: 3, v: s.gioiTinh === "Nam" ? s.ngaySinh : "", s: 8 },
          { c: 4, v: s.gioiTinh === "Nữ" ? s.ngaySinh : "", s: 8 },
          { c: 5, t: "n", v: c1, s: 8 }, { c: 6, t: "n", v: c2, s: 8 },
          { c: 7, t: "n", v: c3, s: 8 }, { c: 8, t: "n", v: c4, s: 8 },
          { c: 9, v: "", s: 8 }
        ]
      });
    });

    const lastData = Math.max(10, 9 + students.length);
    const totR = 10 + students.length;
    rows.push({
      r: totR, h: 23,
      cells: [
        { c: 0, v: "Tổng cộng", s: 11 }, { c: 1, v: "", s: 11 }, { c: 2, v: "", s: 11 }, { c: 3, v: "", s: 11 }, { c: 4, v: "", s: 11 },
        { c: 5, f: `SUM(F10:F${lastData})`, v: t1, s: 11 },
        { c: 6, f: `SUM(G10:G${lastData})`, v: t2, s: 11 },
        { c: 7, f: `SUM(H10:H${lastData})`, v: t3, s: 11 },
        { c: 8, f: `SUM(I10:I${lastData})`, v: t4, s: 11 },
        { c: 9, v: "", s: 11 }
      ]
    });

    rows.push({ r: totR + 1, h: 20, cells: [{ c: 6, v: `${settings.diaDanhKy || "Hoài Ân"}, ngày ...... tháng ...... năm ${yr}`, s: 5 }] });
    rows.push({ r: totR + 2, h: 20, cells: [{ c: 0, v: "NGƯỜI LẬP", s: 2 }, { c: 6, v: settings.chucVuGiamDoc || "GIÁM ĐỐC", s: 2 }] });
    rows.push({ r: totR + 7, h: 21, cells: [{ c: 0, v: settings.toTruongVPGV || "Nguyễn Diệp An", s: 2 }, { c: 6, v: settings.giamDoc || "Nguyễn Thanh Trực", s: 2 }] });

    const merges = [
      "A1:E1", "F1:J1", "A2:E2", "F2:J2", "A4:J4", "A5:J5", "A6:J6",
      "A8:A9", "B8:C9", "D8:E8", "F8:I8", "J8:J9",
      `A${totR}:E${totR}`, `G${totR + 1}:J${totR + 1}`,
      `A${totR + 2}:E${totR + 2}`, `G${totR + 2}:J${totR + 2}`,
      `A${totR + 7}:E${totR + 7}`, `G${totR + 7}:J${totR + 7}`
    ];

    const sheetXml = buildSheetXml(rows, [5.5, 18, 10, 12.5, 12.5, 12.5, 11.5, 11.5, 15, 18], merges, { landscape: true });
    return await packMultiSheetXlsx([{ name: "DS_Nhan_VPP", xml: sheetXml }]);
  }



  // =========================================================================
  // 7. XUẤT FILE EXCEL DANH SÁCH TRÚNG TUYỂN LỚP (.XLSX OOXML CHUẨN MẪU Danh sach Trung tuyen...xls)
  //    Đủ 2 sheet: 'Tin' (DS Trúng tuyển — Người lập + Giám đốc) & 'DS_DuTuyen' (DS Đăng ký dự tuyển)
  // =========================================================================
  async function buildStyledAdmittedListXlsx(settings, lop, students) {
    const yr = (lop.ngayKhaiGiang || "2026").slice(0, 4) || "2026";
    const startMonth = parseInt((lop.ngayKhaiGiang || "2026-09-01").slice(5, 7), 10) || 9;
    const unitClean = String(settings.tenDonVi || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").replace(/\s*-\s*/g, "-");
    const nuCnt = students.filter(s => s.gioiTinh === "Nữ").length;
    const namCnt = students.length - nuCnt;

    // Thống kê tự động theo nhóm đối tượng QĐ 46
    const dtMap = new Map();
    students.forEach(s => {
      const k = String(s.doiTuong || "Khác").trim() || "Khác";
      dtMap.set(k, (dtMap.get(k) || 0) + 1);
    });
    const dtSummary = Array.from(dtMap.entries()).map(([k, v]) => `${k}: ${String(v).padStart(2, "0")} người`).join("; ");

    function buildAdmittedSheet(isAdmitted) {
      const titleLine1 = isAdmitted
        ? `DANH SÁCH HỌC VIÊN TRÚNG TUYỂN\nLỚP ${String(lop.trinhDo || (lop.heDaoTao === "thuong_xuyen" ? "Đào tạo thường xuyên" : "Sơ cấp")).toUpperCase()} NGHỀ "${String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase()}"`
        : `DANH SÁCH HỌC VIÊN ĐĂNG KÝ DỰ TUYỂN LỚP ${String(lop.trinhDo || (lop.heDaoTao === "thuong_xuyen" ? "Đào tạo thường xuyên" : "Sơ cấp")).toUpperCase()} NGHỀ ${String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase()}`;
      const titleLine2 = isAdmitted
        ? `MÃ LỚP: ${lop.maLop}, KHÓA ${lop.khoaHoc || "1/2026"}, TẠI ${String(lop.diaDiem || "").toUpperCase()}`
        : `NĂM ${yr}, TẠI ${String(lop.diaDiem || "").toUpperCase()}`;

      const rows = [
        { r: 1, h: 20, cells: [{ c: 0, v: settings.coQuanChuQuan, s: 1 }, { c: 7, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
        { r: 2, h: 20, cells: [{ c: 0, v: unitClean, s: 3 }, { c: 7, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
        { r: 3, h: isAdmitted ? 36 : 24, cells: [{ c: 0, v: titleLine1, s: 4 }] },
        { r: 4, h: 21, cells: [{ c: 0, v: titleLine2, s: 2 }] },
        { r: 7, h: 24, cells: [
          { c: 0, v: "TT", s: 7 }, { c: 1, v: "Họ và Tên", s: 7 }, { c: 2, v: "", s: 7 },
          { c: 3, v: "Ngày tháng năm sinh", s: 7 }, { c: 4, v: "", s: 7 },
          { c: 5, v: "Trình độ\nvăn hóa", s: 7 }, { c: 6, v: "Số CCCD/CMND", s: 7 },
          { c: 7, v: "Hộ khẩu thường trú", s: 7 }, { c: 8, v: "", s: 7 },
          { c: 9, v: "Đối tượng theo\nNĐ số 338/2025/NĐ-CP", s: 7 }, { c: 10, v: "Ghi\nchú", s: 7 }
        ]},
        { r: 8, h: 22, cells: [
          { c: 0, v: "", s: 7 }, { c: 1, v: "", s: 7 }, { c: 2, v: "", s: 7 },
          { c: 3, v: "Nam", s: 7 }, { c: 4, v: "Nữ", s: 7 },
          { c: 5, v: "", s: 7 }, { c: 6, v: "", s: 7 },
          { c: 7, v: "Thôn, xã", s: 7 }, { c: 8, v: "Tỉnh", s: 7 },
          { c: 9, v: "", s: 7 }, { c: 10, v: "", s: 7 }
        ]}
      ];

      students.forEach((s, i) => {
        rows.push({
          r: 9 + i, h: 21,
          cells: [
            { c: 0, t: "n", v: i + 1, s: 8 },
            { c: 1, v: s.hoDem || "", s: 9 },
            { c: 2, v: s.ten || "", s: 9 },
            { c: 3, v: s.gioiTinh === "Nam" ? s.ngaySinh : "", s: 8 },
            { c: 4, v: s.gioiTinh === "Nữ" ? s.ngaySinh : "", s: 8 },
            { c: 5, v: s.hocVan || "9/12", s: 8 },
            { c: 6, v: s.cccd || "", s: 8 },
            { c: 7, v: s.diaChi || lop.diaDiem, s: 9 },
            { c: 8, v: settings.diaDanh || "Gia Lai", s: 8 },
            { c: 9, v: s.doiTuong || "", s: 9 },
            { c: 10, v: "", s: 8 }
          ]
        });
      });

      const lastR = 8 + students.length;
      rows.push({ r: lastR + 1, h: 20, cells: [{ c: 1, v: `- Danh sách gồm có: ${students.length} học viên (Trong đó: Nam: ${String(namCnt).padStart(2, "0")}; Nữ: ${String(nuCnt).padStart(2, "0")}).`, s: 6 }] });
      rows.push({ r: lastR + 2, h: 20, cells: [{ c: 1, v: `- Đối tượng: ${dtSummary}.`, s: 6 }] });
      rows.push({ r: lastR + 3, h: 20, cells: [{ c: 7, v: `${settings.diaDanhKy || "Hoài Ân"}, ngày ...... tháng ${startMonth} năm ${yr}`, s: 5 }] });

      if (isAdmitted) {
        rows.push({ r: lastR + 4, h: 20, cells: [{ c: 0, v: "NGƯỜI LẬP", s: 2 }, { c: 7, v: settings.chucVuGiamDoc || "GIÁM ĐỐC", s: 2 }] });
        rows.push({ r: lastR + 9, h: 21, cells: [{ c: 0, v: settings.toTruongVPGV || "Nguyễn Diệp An", s: 2 }, { c: 7, v: settings.giamDoc || "Nguyễn Thanh Trực", s: 2 }] });
      } else {
        rows.push({ r: lastR + 4, h: 20, cells: [{ c: 7, v: "NGƯỜI LẬP", s: 2 }] });
        rows.push({ r: lastR + 9, h: 21, cells: [{ c: 7, v: lop.giaoVienCN || settings.giaoVienMacDinh || "Huỳnh Khánh Nhi", s: 2 }] });
      }

      const merges = [
        "A1:E1", "H1:K1", "A2:E2", "H2:K2", "A3:K3", "A4:K4",
        "A7:A8", "B7:C8", "D7:E7", "F7:F8", "G7:G8", "H7:I7", "J7:J8", "K7:K8",
        `B${lastR + 1}:K${lastR + 1}`, `B${lastR + 2}:K${lastR + 2}`, `H${lastR + 3}:K${lastR + 3}`,
        `A${lastR + 4}:E${lastR + 4}`, `H${lastR + 4}:K${lastR + 4}`,
        `A${lastR + 9}:E${lastR + 9}`, `H${lastR + 9}:K${lastR + 9}`
      ];

      return buildSheetXml(rows, [5, 17, 10, 12, 12, 11, 15.5, 25, 10, 23, 9], merges, { landscape: true });
    }

    return await packMultiSheetXlsx([
      { name: "Tin", xml: buildAdmittedSheet(true) },
      { name: "DS_DuTuyen", xml: buildAdmittedSheet(false) }
    ]);
  }



  // =========================================================================
  // 8. XUẤT FILE WORD GỐC (.DOCX OOXML) IN CHỨNG CHỈ A4 NGANG CHUẨN MẪU WORD (v3.6.1+)
  //    Khớp chuẩn mẫu In chứng chỉ_NLAV.22.26.doc: A4 ngang (297x210mm),
  //    Times New Roman 14pt, lề tùy chỉnh theo máy in (EPSON L310 / Canon 2900),
  //    bố cục 2 cột song ngữ Anh-Việt, mở trực tiếp bằng Microsoft Word không báo lỗi!
  // =========================================================================
  async function buildNativeCertsDocx(list, opts = {}) {
    if (typeof window === "undefined" || !window.JSZip) {
      throw new Error("Cần thư viện JSZip để xuất file Word (.docx).");
    }
    const items = Array.isArray(list) ? list : [];
    const zip = new window.JSZip();
    const cert = window.GDNN_CERT;

    const certType = opts.certType || "so_cap";
    const vocVN = String(opts.vocVN || "Kỹ năng sử dụng CNTT cơ bản").trim();
    const vocEN = String(opts.vocEN || "Basic skills of using information technology").trim();
    const place = String(opts.issuePlace || "Gia Lai").trim();
    const MONTHS_EN = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const pDate = (cert && cert.parseDateFlexible)
      ? (cert.parseDateFlexible(opts.issueDate || "2026-12-01") || { d: 1, m: 12, y: 2026 })
      : { d: 1, m: 12, y: 2026 };
    const pad2 = n => String(n).padStart(2, "0");
    const dateVN = `${place}, ngày ${pad2(pDate.d)} tháng ${pad2(pDate.m)} năm ${pDate.y}`;
    const dateEN = `${place}, ${pDate.d} ${MONTHS_EN[pDate.m - 1]} ${pDate.y}`;
    const signerRole = String(opts.signerRole || "GIÁM ĐỐC").trim();
    const signerName = String(opts.signerName || "Nguyễn Thanh Trực").trim();
    const showPhoto = opts.showPhotoBox !== false;
    const dataOnly = !!opts.dataOnlyMode;
    const showGrid = !!opts.showGrid;

    const mmToTwip = mm => Math.round(Number(mm || 0) * 56.6929);
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

    const ox = Number(opts.offsetX || 0);
    const oy = Number(opts.offsetY || 0);
    const topMm = clamp((Number(opts.topStart) || 86) + oy, 10, 145);
    const leftMm = clamp((opts.marginLeft !== undefined ? Number(opts.marginLeft) : 13) + ox, 5, 50);
    const rightMm = clamp((opts.marginRight !== undefined ? Number(opts.marginRight) : 12) - ox, 5, 50);
    const bottomMm = clamp(opts.marginBottom !== undefined ? Number(opts.marginBottom) : 10, 5, 40);
    const fs = clamp(Number(opts.fontSize) || 14, 10, 18);
    const fsSmall = Math.max(11, fs - 1);
    const signBeforePt = clamp(opts.wordSignGap !== undefined ? Number(opts.wordSignGap) : 52, 20, 110);
    const signBeforeTwip = Math.round(signBeforePt * 20);

    const contentWidthTwip = Math.max(10000, 16838 - mmToTwip(leftMm) - mmToTwip(rightMm));
    const colGapTwip = clamp(mmToTwip(Number(opts.colGap || 0)), -400, 1200);
    const leftColW = Math.round(contentWidthTwip * 0.49);
    const rightColW = contentWidthTwip - leftColW;

    const cleanHex = (c, fb = "000000") => {
      const m = String(c || "").trim().match(/^#?([0-9a-fA-F]{6})$/);
      return m ? m[1].toUpperCase() : fb;
    };
    const vocColor = cleanHex(opts.colorVoc, "000000");
    const dataColor = cleanHex(opts.colorData, "000000");
    const lblColor = dataOnly ? "FFFFFF" : cleanHex(opts.colorLabel, "000000");
    const borderColor = cleanHex(opts.colorBorder, "000000");
    const mkRun = (txt, ro = {}) => {
      const sz = Math.round((ro.sz || fs) * 2);
      const b = ro.bold ? "<w:b/><w:bCs/>" : "";
      const it = ro.italic ? "<w:i/><w:iCs/>" : "";
      const effCol = ro.color || (dataColor !== "000000" ? dataColor : "");
      const col = effCol ? `<w:color w:val="${effCol}"/>` : "";
      return `<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>${b}${it}${col}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr><w:t xml:space="preserve">${xmlEsc(txt)}</w:t></w:r>`;
    };
    const mkP = (runs, po = {}) => {
      const jc = po.align ? `<w:jc w:val="${po.align}"/>` : "";
      const bef = po.before !== undefined ? po.before : 60;
      const aft = po.after !== undefined ? po.after : 60;
      const line = po.line || 260;
      const indL = po.left ? `<w:ind w:left="${po.left}"/>` : "";
      return `<w:p><w:pPr>${jc}<w:spacing w:before="${bef}" w:after="${aft}" w:line="${line}" w:lineRule="auto"/>${indL}</w:pPr>${runs}</w:p>`;
    };

    const borderSpec = showGrid
      ? `<w:top w:val="dashed" w:sz="4" w:space="0" w:color="94A3B8"/><w:left w:val="dashed" w:sz="4" w:space="0" w:color="94A3B8"/><w:bottom w:val="dashed" w:sz="4" w:space="0" w:color="94A3B8"/><w:right w:val="dashed" w:sz="4" w:space="0" w:color="94A3B8"/><w:insideH w:val="none"/><w:insideV w:val="dashed" w:sz="4" w:space="0" w:color="94A3B8"/>`
      : `<w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/>`;

    const photoBorders = showPhoto
      ? `<w:top w:val="single" w:sz="6" w:space="0" w:color="${borderColor}"/><w:left w:val="single" w:sz="6" w:space="0" w:color="${borderColor}"/><w:bottom w:val="single" w:sz="6" w:space="0" w:color="${borderColor}"/><w:right w:val="single" w:sz="6" w:space="0" w:color="${borderColor}"/>`
      : `<w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/>`;

    const noCellBorders = `<w:tcBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/></w:tcBorders>`;

    const courseDays = opts.courseDays || 15;
    const courseFrom = (cert && cert.formatDateVN) ? cert.formatDateVN(opts.courseFrom || "2026-10-05") : String(opts.courseFrom || "05/10/2026");
    const courseTo = (cert && cert.formatDateVN) ? cert.formatDateVN(opts.courseTo || "2026-10-25") : String(opts.courseTo || "25/10/2026");
    const courseLocationVN = opts.courseLocationVN || "Trung tâm GDNN-GDTX Hoài Ân, Gia Lai";
    const courseLocationEN = (cert && cert.toAsciiName) ? cert.toAsciiName(courseLocationVN) : "Hoai An VET Center, Gia Lai";

    const pageBlocks = items.map((st, idx) => {
      const fullEN = (cert && cert.getFullEN) ? cert.getFullEN(st) : `${st.hoTA || ""} ${st.tenTA || ""}`.trim();
      const fullVN = (cert && cert.getFullVN) ? cert.getFullVN(st) : `${st.hoVN || ""} ${st.tenVN || ""}`.trim();
      const sal = st.salutation || "Ms";
      const dobEN = st.dobEN || "";
      const dobVN = st.dobVN || "";
      const gradeEN = st.gradeEN || "";
      const gradeVN = st.gradeVN || "";
      const gender = st.gender || "Nữ";
      const serialNo = st.serialNo || "";
      const regNo = st.regNo || "";

      const copyEN = certType === "ban_sao"
        ? mkP(mkRun("CERTIFIED COPY", { bold: true, sz: 11, color: dataOnly ? "FFFFFF" : "B91C1C" }), { align: "center", before: 0, after: 40 })
        : "";
      const copyVN = certType === "ban_sao"
        ? mkP(mkRun("BẢN SAO", { bold: true, sz: 11, color: dataOnly ? "FFFFFF" : "B91C1C" }), { align: "center", before: 0, after: 40 })
        : "";

      const midLeft = certType === "thuong_xuyen"
        ? mkP(mkRun("Course duration:  ", { color: lblColor }) + mkRun(`${courseDays} days (${courseFrom} - ${courseTo})`, { bold: true }), { before: 80, after: 40 }) +
          mkP(mkRun("At:  ", { color: lblColor, sz: fsSmall }) + mkRun(courseLocationEN, { bold: true, sz: fsSmall }), { before: 20, after: 80 })
        : mkP(mkRun("Graduation grade:  ", { color: lblColor }) + mkRun(gradeEN, { bold: true }), { before: 80, after: 140 });

      const midRight = certType === "thuong_xuyen"
        ? mkP(mkRun("Thời gian học:  ", { color: lblColor }) + mkRun(`${courseDays} ngày (${courseFrom} - ${courseTo})`, { bold: true }), { before: 80, after: 40 }) +
          mkP(mkRun("Tại:  ", { color: lblColor, sz: fsSmall }) + mkRun(courseLocationVN, { bold: true, sz: fsSmall }), { before: 20, after: 80 })
        : mkP(mkRun("Xếp loại tốt nghiệp:   ", { color: lblColor }) + mkRun(gradeVN, { bold: true }), { before: 80, after: 120 });

      const photoW = 1701; // 30mm
      const dateColW = Math.max(2400, leftColW - photoW - 500);
      const photoRowTbl = `<w:tbl>
        <w:tblPr><w:tblW w:w="${photoW + dateColW}" w:type="dxa"/><w:tblBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/></w:tblBorders></w:tblPr>
        <w:tblGrid><w:gridCol w:w="${photoW}"/><w:gridCol w:w="${dateColW}"/></w:tblGrid>
        <w:tr>
          <w:trPr><w:trHeight w:val="2210" w:hRule="atLeast"/></w:trPr>
          <w:tc>
            <w:tcPr><w:tcW w:w="${photoW}" w:type="dxa"/><w:tcBorders>${photoBorders}</w:tcBorders><w:vAlign w:val="center"/></w:tcPr>
            ${mkP(mkRun(showPhoto ? "Ảnh 3x4" : " ", { sz: 12, color: dataOnly ? "FFFFFF" : "000000" }), { align: "center", before: 0, after: 0 })}
          </w:tc>
          <w:tc>
            <w:tcPr><w:tcW w:w="${dateColW}" w:type="dxa"/>${noCellBorders}<w:vAlign w:val="top"/><w:tcMar><w:left w:w="260" w:type="dxa"/></w:tcMar></w:tcPr>
            ${mkP(mkRun(dateEN, { italic: true, sz: fs }), { align: "center", before: 40, after: 0 })}
          </w:tc>
        </w:tr>
      </w:tbl>`;

      const leftCellContent =
        copyEN +
        mkP(mkRun(vocEN, { bold: true, sz: fs, color: vocColor }), { align: "center", before: 0, after: 220 }) +
        mkP(mkRun("Upon:    ", { color: lblColor }) + mkRun(`${sal} ${fullEN}`, { bold: true }), { before: 60, after: 80 }) +
        mkP(mkRun("Date of birth:  ", { color: lblColor }) + mkRun(dobEN, { bold: true }), { before: 60, after: 80 }) +
        midLeft +
        photoRowTbl +
        mkP(mkRun("Reg. No:  ", { bold: true, italic: true, sz: fsSmall, color: lblColor }) + mkRun(regNo, { italic: true, sz: fsSmall }), { before: 280, after: 0 });

      const signIndent = Math.round(rightColW * 0.28);
      const rightCellContent =
        copyVN +
        mkP(mkRun(vocVN, { bold: true, sz: fs, color: vocColor }), { align: "center", before: 0, after: 220 }) +
        mkP(
          mkRun("Cho:     ", { color: lblColor }) +
          mkRun(fullVN, { bold: true }) +
          mkRun("          Giới tính:  ", { color: lblColor }) +
          mkRun(gender, { bold: true }),
          { before: 60, after: 80 }
        ) +
        mkP(mkRun("Ngày sinh:     ", { color: lblColor }) + mkRun(dobVN, { bold: true }), { before: 60, after: 80 }) +
        midRight +
        mkP(mkRun(dateVN, { italic: true, sz: fs }), { align: "center", before: 100, after: 20, left: signIndent }) +
        mkP(mkRun(signerRole, { bold: true, sz: fs }), { align: "center", before: 20, after: 0, left: signIndent }) +
        mkP(mkRun(signerName, { bold: true, sz: fs }), { align: "center", before: signBeforeTwip, after: 140, left: signIndent }) +
        mkP(mkRun("Số hiệu:   ", { bold: true, italic: true, sz: fsSmall, color: lblColor }) + mkRun(serialNo, { italic: true, sz: fsSmall }), { before: 80, after: 40 }) +
        mkP(mkRun("Số vào sổ cấp chứng chỉ:  ", { bold: true, italic: true, sz: fsSmall, color: lblColor }) + mkRun(regNo, { italic: true, sz: fsSmall }), { before: 20, after: 0 });

      const rightPadLeft = Math.max(120, 360 + colGapTwip);
      const pageTbl = `<w:tbl>
        <w:tblPr>
          <w:tblW w:w="${contentWidthTwip}" w:type="dxa"/>
          <w:tblLayout w:type="fixed"/>
          <w:tblBorders>${borderSpec}</w:tblBorders>
        </w:tblPr>
        <w:tblGrid><w:gridCol w:w="${leftColW}"/><w:gridCol w:w="${rightColW}"/></w:tblGrid>
        <w:tr>
          <w:tc>
            <w:tcPr><w:tcW w:w="${leftColW}" w:type="dxa"/><w:tcMar><w:top w:w="0" w:type="dxa"/><w:left w:w="60" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="340" w:type="dxa"/></w:tcMar></w:tcPr>
            ${leftCellContent}
          </w:tc>
          <w:tc>
            <w:tcPr><w:tcW w:w="${rightColW}" w:type="dxa"/><w:tcMar><w:top w:w="0" w:type="dxa"/><w:left w:w="${rightPadLeft}" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tcMar></w:tcPr>
            ${rightCellContent}
          </w:tc>
        </w:tr>
      </w:tbl>`;

      const pageBreak = idx < items.length - 1 ? `<w:p><w:r><w:br w:type="page"/></w:r></w:p>` : "";
      return pageTbl + pageBreak;
    }).join("");

    const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${pageBlocks || mkP(mkRun("Chưa có học viên nào được chọn để in chứng chỉ."), { align: "center" })}
    <w:sectPr>
      <w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/>
      <w:pgMar w:top="${mmToTwip(topMm)}" w:right="${mmToTwip(rightMm)}" w:bottom="${mmToTwip(bottomMm)}" w:left="${mmToTwip(leftMm)}" w:header="400" w:footer="400" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

    const settingsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:view w:val="print"/>
  <w:zoom w:percent="90"/>
  <w:defaultTabStop w:val="720"/>
</w:settings>`;

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
</Types>`;

    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

    const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdSet1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
</Relationships>`;

    zip.file("[Content_Types].xml", contentTypes);
    zip.file("_rels/.rels", rootRels);
    zip.file("word/_rels/document.xml.rels", docRels);
    zip.file("word/document.xml", docXml);
    zip.file("word/settings.xml", settingsXml);

    return await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }



  async function buildStyledMasterClassFormXlsx(settings, lop, records = []) {
    const donVi = String((settings && settings.tenDonVi) || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").toUpperCase();
    const cq = String((settings && settings.coQuanChuQuan) || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const maLop = (lop && lop.maLop) || "TIAL.26.26";
    const tenNghe = String((lop && lop.tenNgheVN) || "KỸ NĂNG SỬ DỤNG CNTT CƠ BẢN").toUpperCase();
    const diaDiem = String((lop && lop.diaDiem) || "Thôn Hòn Chiêng, xã An Toàn, tỉnh Gia Lai").trim();
    const diaBan = String((lop && lop.commune) || (window.GDNN_ADMISSION && window.GDNN_ADMISSION.detectCommuneFromText ? window.GDNN_ADMISSION.detectCommuneFromText(`${diaDiem} ${maLop}`) : "Xã An Lão")).trim();
    const tuNgayVN = (lop && lop.ngayKhaiGiang) ? fmtDateVN(lop.ngayKhaiGiang) : "09/09/2026";
    const denNgayVN = (lop && lop.ngayBeGiang) ? fmtDateVN(lop.ngayBeGiang) : "09/12/2026";
    const nguoiTS = String((lop && (lop.nguoiTuyenSinh || lop.giaoVienCN)) || (settings && settings.giaoVienMacDinh) || "Huỳnh Khánh Nhi").trim();

    const colsMeta = [
      { title: "STT", w: 6, gs: 15, align: 8 },
      { title: "Họ đệm", w: 19, gs: 15, align: 9 },
      { title: "Tên", w: 11, gs: 15, align: 9 },
      { title: "Ngày sinh Nam\n(DD/MM/YYYY)", w: 17, gs: 15, align: 8 },
      { title: "Ngày sinh Nữ\n(DD/MM/YYYY)", w: 17, gs: 15, align: 8 },
      { title: "Trình độ\nvăn hóa", w: 11, gs: 15, align: 8 },
      { title: "Số CCCD\n(12 số)", w: 17, gs: 16, align: 8 },
      { title: "Ngày cấp\nCCCD", w: 14, gs: 16, align: 8 },
      { title: "Nơi cấp\nCCCD", w: 24, gs: 16, align: 9 },
      { title: "Dân tộc", w: 11, gs: 16, align: 8 },
      { title: "Tôn giáo", w: 11, gs: 16, align: 8 },
      { title: "Nơi ĐK hộ khẩu\nthường trú", w: 30, gs: 16, align: 9 },
      { title: "Chỗ ở hiện tại", w: 26, gs: 16, align: 9 },
      { title: "Điện thoại\nliên hệ", w: 14, gs: 16, align: 8 },
      { title: "Khi cần\nbáo tin cho", w: 20, gs: 16, align: 9 },
      { title: "Đối tượng\ntheo QĐ 46", w: 24, gs: 17, align: 9 },
      { title: "Nghề nghiệp\ntrước khi học", w: 16, gs: 17, align: 9 },
      { title: "Dự kiến nơi làm\nviệc sau khóa học", w: 20, gs: 17, align: 9 },
      { title: "Họ và tên bố", w: 20, gs: 18, align: 9 },
      { title: "Năm sinh\nbố", w: 11, gs: 18, align: 8 },
      { title: "Nghề nghiệp\nbố", w: 15, gs: 18, align: 9 },
      { title: "Họ và tên mẹ", w: 20, gs: 18, align: 9 },
      { title: "Năm sinh\nmẹ", w: 11, gs: 18, align: 8 },
      { title: "Nghề nghiệp\nmẹ", w: 15, gs: 18, align: 9 },
      { title: "Họ và tên\nVợ/Chồng", w: 20, gs: 18, align: 9 },
      { title: "Năm sinh\nVợ/Chồng", w: 11, gs: 18, align: 8 },
      { title: "Nghề nghiệp\nVợ/Chồng", w: 15, gs: 18, align: 9 },
      { title: "Nơi làm việc\nVợ/Chồng", w: 20, gs: 18, align: 9 },
      { title: "Chỗ ở hiện nay\n(Vợ/Chồng)", w: 24, gs: 18, align: 9 },
      { title: "Anh/chị/em ruột\n(Họ tên, nghề, nơi ở)", w: 28, gs: 18, align: 9 }
    ];

    // Bảng 5 dòng thông tin lớp dạng LIST DỌC chuẩn dễ nhìn & dễ nhập (v3.9.0)
    const makeInfoRow = (rowNum, label, val, hint) => ({
      r: rowNum, h: 23,
      cells: [
        { c: 0, v: label, s: 15 }, { c: 1, v: "", s: 15 }, { c: 2, v: "", s: 15 },
        { c: 3, v: val, s: 9 }, { c: 4, v: "", s: 9 }, { c: 5, v: "", s: 9 }, { c: 6, v: "", s: 9 }, { c: 7, v: "", s: 9 }, { c: 8, v: "", s: 9 },
        { c: 9, v: hint, s: 6 }
      ]
    });
    const rows = [
      { r: 1, h: 20, cells: [{ c: 0, v: cq, s: 2 }, { c: 6, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: donVi, s: 3 }, { c: 6, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 3, h: 25, cells: [{ c: 0, v: `FORM MẪU DỮ LIỆU ĐẦU VÀO CHUẨN 30 CỘT — LỚP ${tenNghe}`, s: 4 }] },
      makeInfoRow(4, "1. Mã lớp học:", maLop, "VD: TIAL.26.26 (Tự động điền vào ô Mã lớp khi úp file)"),
      makeInfoRow(5, "2. Thời gian học (từ ngày đến ngày):", `${tuNgayVN} đến ${denNgayVN}`, "VD: 09/09/2026 đến 09/12/2026 (Tự điền Từ ngày – Đến ngày)"),
      makeInfoRow(6, "3. Địa bàn tuyển sinh:", diaBan, "VD: Xã An Lão, Xã An Toàn, Xã Hoài Ân..."),
      makeInfoRow(7, "4. Địa điểm tổ chức lớp học:", diaDiem, "Ghi rõ Thôn/Khu phố, Xã, Tỉnh Gia Lai"),
      makeInfoRow(8, "5. Tên người tuyển sinh:", nguoiTS, "Họ và tên Giáo viên / Cán bộ phụ trách tuyển sinh"),
      { r: 9, h: 24, cells: [{ c: 0, v: "Lưu ý: Điền đầy đủ 5 dòng thông tin lớp phía trên để hệ thống TỰ ĐỘNG ĐIỀN vào khung Khởi tạo Lớp. Cột học viên nào chưa có dữ liệu thì để trống (không tự bịa).", s: 19 }] }
    ];

    const groupRowCells = [];
    for (let i = 0; i < 30; i++) {
      let txt = "";
      if (i === 0) txt = "NHÓM 1: THÔNG TIN CÁ NHÂN (Cột A–F)";
      else if (i === 6) txt = "NHÓM 2: CCCD, CƯ TRÚ & LIÊN HỆ — ĐỒNG BỘ ĐƠN ĐK HỌC NGHỀ (Cột G–O)";
      else if (i === 15) txt = "NHÓM 3: ĐỐI TƯỢNG QĐ 46 & NGHỀ NGHIỆP (Cột P–R)";
      else if (i === 18) txt = "NHÓM 4: PHẦN GIA ĐÌNH — ĐỒNG BỘ SƠ YẾU LÝ LỊCH (Cột S–AD)";
      groupRowCells.push({ c: i, v: txt, s: colsMeta[i].gs });
    }
    rows.push({ ht: 25, cells: groupRowCells });
    rows.push({ ht: 38, cells: colsMeta.map((m, idx) => ({ c: idx, v: m.title, s: m.gs })) });

    const listToWrite = (Array.isArray(records) && records.length > 0)
      ? records
      : [
          {
            hoDem: "Nguyễn Thị", ten: "Diệu", gioiTinh: "Nữ", ngaySinh: "20/10/1990", hocVan: "9/12",
            cccd: "052190002870", ngayCapCCCD: "15/08/2021", noiCapCCCD: "Cục Cảnh sát QLHC về TTXH",
            danToc: "Kinh", tonGiao: "Không", diaChi: "Thôn Hưng Nhơn, xã An Lão, tỉnh Gia Lai", choOHienTai: "Thôn Hưng Nhơn, xã An Lão, tỉnh Gia Lai",
            dienThoai: "0912345671", nguoiBaoTin: "Nguyễn Minh Tâm", doiTuong: "Thu nhập thấp", ngheNghiepTruoc: "Nông", viecLamSauKhoa: "Tự tạo việc làm",
            hoTenBo: "Nguyễn Minh Tâm", namSinhBo: "1964", ngheNghiepBo: "Nông",
            hoTenMe: "Lê Thị Hiền", namSinhMe: "1966", ngheNghiepMe: "Nông",
            hoTenVoChong: "Trần Văn Bình", namSinhVoChong: "1988", ngheNghiepVoChong: "Nông", noiLamViecVoChong: "Xã An Lão", choOVoChong: "Thôn Hưng Nhơn, xã An Lão",
            anhChiEmRuot: "Nguyễn Văn An (Nông, An Lão)"
          },
          {
            hoDem: "Nguyễn Nhật", ten: "Hào", gioiTinh: "Nam", ngaySinh: "03/06/2011", hocVan: "9/12",
            cccd: "052211009616", ngayCapCCCD: "10/05/2025", noiCapCCCD: "Bộ Công an",
            danToc: "Kinh", tonGiao: "Không", diaChi: "Thôn Hưng Nhơn, xã An Lão, tỉnh Gia Lai", choOHienTai: "Thôn Hưng Nhơn, xã An Lão, tỉnh Gia Lai",
            dienThoai: "0912345673", nguoiBaoTin: "Nguyễn Văn A", doiTuong: "Hộ thoát nghèo 36 tháng", ngheNghiepTruoc: "Học sinh", viecLamSauKhoa: "Tự tạo việc làm",
            hoTenBo: "Nguyễn Văn A", namSinhBo: "1980", ngheNghiepBo: "Nông",
            hoTenMe: "Dương Thị Thanh Hằng", namSinhMe: "1983", ngheNghiepMe: "Nông",
            hoTenVoChong: "", namSinhVoChong: "", ngheNghiepVoChong: "", noiLamViecVoChong: "", choOVoChong: "", anhChiEmRuot: ""
          }
        ];

    listToWrite.forEach((r, idx) => {
      const vals = [
        idx + 1, r.hoDem || "", r.ten || "",
        r.gioiTinh === "Nam" ? (r.ngaySinh || "") : "", r.gioiTinh === "Nữ" ? (r.ngaySinh || "") : "",
        r.hocVan || "", r.cccd || "", r.ngayCapCCCD || "", r.noiCapCCCD || "",
        r.danToc || "", r.tonGiao || "", r.diaChi || "", r.choOHienTai || "",
        r.dienThoai || "", r.nguoiBaoTin || "", r.doiTuong || "", r.ngheNghiepTruoc || "", r.viecLamSauKhoa || "",
        r.hoTenBo || "", r.namSinhBo || "", r.ngheNghiepBo || "",
        r.hoTenMe || "", r.namSinhMe || "", r.ngheNghiepMe || "",
        r.hoTenVoChong || "", r.namSinhVoChong || "", r.ngheNghiepVoChong || "", r.noiLamViecVoChong || "", r.choOVoChong || "",
        r.anhChiEmRuot || ""
      ];
      rows.push({ ht: 22, cells: vals.map((v, ci) => ({ c: ci, v, s: colsMeta[ci].align })) });
    });

    const merges = ["A1:E1", "G1:L1", "A2:E2", "G2:L2", "A3:L3", "A4:C4", "D4:I4", "J4:P4", "A5:C5", "D5:I5", "J5:P5", "A6:C6", "D6:I6", "J6:P6", "A7:C7", "D7:I7", "J7:P7", "A8:C8", "D8:I8", "J8:P8", "A9:AD9", "A10:F10", "G10:O10", "P10:R10", "S10:AD10"];
    const sheetMainXml = buildSheetXml(rows, colsMeta.map(m => m.w), merges, { landscape: true });

    const guideRows = [
      { ht: 24, cells: [{ c: 0, v: "HƯỚNG DẪN SỬ DỤNG FORM DỮ LIỆU ĐẦU VÀO CHUẨN 30 CỘT (QL-GDNN HOÀI ÂN)", s: 4 }] },
      { ht: 24, cells: [{ c: 0, v: "Nhóm màu", s: 7 }, { c: 1, v: "Cột tương ứng", s: 7 }, { c: 2, v: "Tự động đồng bộ sang các hồ sơ nào?", s: 7 }, { c: 3, v: "Quy tắc nhập chuẩn", s: 7 }] },
      { ht: 32, cells: [{ c: 0, v: "Nhóm 1: Xanh dương", s: 15 }, { c: 1, v: "A – F (STT, Họ đệm, Tên, Nam/Nữ, Văn hóa)", s: 9 }, { c: 2, v: "100% hồ sơ: Danh sách lớp, Ban Tuyển sinh, Sổ sách GV, Điểm, Chấm công, VPP, In Bằng", s: 9 }, { c: 3, v: "Nhập ngày sinh DD/MM/YYYY vào đúng 1 trong 2 cột Nam hoặc Nữ.", s: 9 }] },
      { ht: 36, cells: [{ c: 0, v: "Nhóm 2: Xanh lá", s: 16 }, { c: 1, v: "G – O (CCCD, Ngày cấp, Nơi cấp, Dân tộc, Tôn giáo, HKTT, Chỗ ở, ĐT, Báo tin)", s: 9 }, { c: 2, v: "Đơn ĐK học nghề (Tờ 1), Đơn chuyển đổi (1.1), Sơ yếu lý lịch (Tờ 2), DS Trúng tuyển", s: 9 }, { c: 3, v: "CCCD nhập đủ 12 số. Thiếu trường nào cứ để trống — hệ thống báo thiếu rõ ràng.", s: 9 }] },
      { ht: 32, cells: [{ c: 0, v: "Nhóm 3: Tím nhạt", s: 17 }, { c: 1, v: "P – R (Đối tượng QĐ 46, Nghề trước học, Việc làm sau học)", s: 9 }, { c: 2, v: "Tự đánh dấu [x] đúng 1 trong 14 đối tượng trên Đơn ĐK, Đơn trợ cấp & Dự toán tiền ăn", s: 9 }, { c: 3, v: "Ghi rõ đối tượng: Hộ nghèo, Hộ cận nghèo, Thu nhập thấp, DTTS, Hộ thoát nghèo 36 tháng...", s: 9 }] },
      { ht: 36, cells: [{ c: 0, v: "Nhóm 4: Vàng cam", s: 18 }, { c: 1, v: "S – AD (Bố, Mẹ, Vợ/Chồng, Anh/chị/em ruột)", s: 9 }, { c: 2, v: "Điền tự động toàn bộ mục II. PHẦN GIA ĐÌNH trên Sơ yếu lý lịch (Tờ 2) và Sổ QLHV", s: 9 }, { c: 3, v: "Chưa lập gia đình thì để trống các cột Vợ/Chồng (khi in hiện dòng chấm sạch đẹp).", s: 9 }] }
    ];
    const sheetsToPack = [
      { name: "Danh sách lớp", xml: sheetMainXml },
      { name: "Huong_Dan_Nhap", xml: buildSheetXml(guideRows, [20, 34, 48, 42], ["A1:D1"], { landscape: true }) }
    ];

    const hasCertData = Array.isArray(records) && records.some(r => r.soHieuCC || r.soVaoSo || r.xepLoai || (r.diemTK !== null && r.diemTK !== undefined));
    if (hasCertData) {
      const cRows = [
        { ht: 24, cells: [{ c: 0, v: `DỮ LIỆU ĐIỂM & CHỨNG CHỈ TRÍCH XUẤT TỪ FILE GỐC — LỚP ${maLop}`, s: 4 }] },
        { ht: 28, cells: ["STT", "Họ và tên", "Giới tính", "Ngày sinh", "Số CCCD", "Điểm tổng kết", "Xếp loại TN", "Số hiệu CC", "Số vào sổ"].map((t, ci) => ({ c: ci, v: t, s: 15 })) }
      ];
      records.forEach((r, idx) => {
        cRows.push({
          ht: 21,
          cells: [
            { c: 0, v: idx + 1, s: 8 }, { c: 1, v: `${r.hoDem || ""} ${r.ten || ""}`.trim(), s: 9 },
            { c: 2, v: r.gioiTinh || "", s: 8 }, { c: 3, v: r.ngaySinh || "", s: 8 },
            { c: 4, v: r.cccd || "", s: 8 }, { c: 5, v: (r.diemTK !== null && r.diemTK !== undefined) ? r.diemTK : "", s: 8 },
            { c: 6, v: r.xepLoai || "", s: 8 }, { c: 7, v: r.soHieuCC || "", s: 8 }, { c: 8, v: r.soVaoSo || "", s: 8 }
          ]
        });
      });
      sheetsToPack.push({ name: "Diem_ChungChi", xml: buildSheetXml(cRows, [6, 24, 10, 14, 17, 14, 16, 17, 20], ["A1:I1"], { landscape: true }) });
    }

    return await packMultiSheetXlsx(sheetsToPack);
  }



  // =========================================================================
  // 10. XUẤT FILE MẪU CHỈ TIÊU TUYỂN SINH TRUNG TÂM ↔ UBND 4 XÃ (.XLSX OOXML — TNR 12PT)
  //     Gồm 3 sheet: ChiTieu_9Xa (công thức SUM + cached values), KeHoach_ChiTiet_Nghe, Huong_Dan_Nap
  // =========================================================================
  async function buildStyledQuotaTemplateXlsx(settings, yearObj) {
    const donVi = String((settings && settings.tenDonVi) || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").toUpperCase();
    const cq = String((settings && settings.coQuanChuQuan) || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const adm = window.GDNN_ADMISSION ? window.GDNN_ADMISSION.ensureAdmissionState(null, yearObj) : { quotas: { planNo: "KH-TS/2026", planDate: "2026-01-15", byCommune: [], byVocationPlan: [] } };
    const q = adm.quotas;
    const byCommune = Array.isArray(q.byCommune) ? q.byCommune : [];
    const byVoc = Array.isArray(q.byVocationPlan) ? q.byVocationPlan : [];
    const yrLabel = (yearObj && yearObj.label) || "2026 - 2027";

    // SHEET 1: ChiTieu_9Xa (11 cột A..K)
    const rows1 = [
      { ht: 20, cells: [{ c: 0, v: cq, s: 2 }, { c: 5, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { ht: 20, cells: [{ c: 0, v: donVi, s: 3 }, { c: 5, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { ht: 24, cells: [{ c: 0, v: `KẾ HOẠCH GIAO CHỈ TIÊU ĐÀO TẠO NGHỀ TRÌNH ĐỘ SƠ CẤP NĂM HỌC ${yrLabel}`, s: 4 }] },
      { ht: 20, cells: [{ c: 0, v: `Số kế hoạch: ${q.planNo || "KH-TS/2026"} — Ngày ban hành: ${q.planDate || "2026-01-15"} (Phối hợp giữa Trung tâm GDNN-GDTX và UBND các Xã)`, s: 5 }] },
      { ht: 24, cells: [{ c: 0, v: "Hướng dẫn: Nhập số lớp và số học viên Nông nghiệp (C–D) & Phi nông nghiệp (E–F) của từng xã. Các cột Tổng (G, H) và dòng Tổng cộng tự tính bằng công thức Excel.", s: 19 }] },
      {
        ht: 34,
        cells: [
          { c: 0, v: "STT", s: 15 },
          { c: 1, v: "Địa bàn Xã", s: 15 },
          { c: 2, v: "CT Lớp NN", s: 16 },
          { c: 3, v: "CT HV NN", s: 16 },
          { c: 4, v: "CT Lớp Phi NN", s: 15 },
          { c: 5, v: "CT HV Phi NN", s: 15 },
          { c: 6, v: "Tổng Lớp", s: 17 },
          { c: 7, v: "Tổng HV", s: 17 },
          { c: 8, v: "Nguồn kinh phí / Chương trình", s: 18 },
          { c: 9, v: "Đầu mối UBND xã", s: 18 },
          { c: 10, v: "Ghi chú định hướng nghề", s: 18 }
        ]
      }
    ];

    let sumNnC = 0, sumNnH = 0, sumPnnC = 0, sumPnnH = 0;
    byCommune.forEach((r, idx) => {
      const xlRow = 7 + idx; // 1-based Excel row (header is row 6)
      const nnC = Number(r.nnClasses || 0), nnH = Number(r.nnStudents || 0);
      const pnnC = Number(r.pnnClasses || 0), pnnH = Number(r.pnnStudents || 0);
      sumNnC += nnC; sumNnH += nnH; sumPnnC += pnnC; sumPnnH += pnnH;
      rows1.push({
        ht: 24,
        cells: [
          { c: 0, v: idx + 1, s: 8 },
          { c: 1, v: r.commune || "", s: 9 },
          { c: 2, v: nnC, s: 8 },
          { c: 3, v: nnH, s: 8 },
          { c: 4, v: pnnC, s: 8 },
          { c: 5, v: pnnH, s: 8 },
          { c: 6, f: `C${xlRow}+E${xlRow}`, v: nnC + pnnC, s: 11 },
          { c: 7, f: `D${xlRow}+F${xlRow}`, v: nnH + pnnH, s: 11 },
          { c: 8, v: r.programSource || "", s: 9 },
          { c: 9, v: r.communeContact || "", s: 9 },
          { c: 10, v: r.note || "", s: 9 }
        ]
      });
    });

    const lastDataR = 6 + byCommune.length;
    if (byCommune.length > 0) {
      rows1.push({
        ht: 26,
        cells: [
          { c: 0, v: "", s: 11 },
          { c: 1, v: "TỔNG CỘNG TOÀN TRUNG TÂM", s: 11 },
          { c: 2, f: `SUM(C7:C${lastDataR})`, v: sumNnC, s: 11 },
          { c: 3, f: `SUM(D7:D${lastDataR})`, v: sumNnH, s: 11 },
          { c: 4, f: `SUM(E7:E${lastDataR})`, v: sumPnnC, s: 11 },
          { c: 5, f: `SUM(F7:F${lastDataR})`, v: sumPnnH, s: 11 },
          { c: 6, f: `SUM(G7:G${lastDataR})`, v: sumNnC + sumPnnC, s: 11 },
          { c: 7, f: `SUM(H7:H${lastDataR})`, v: sumNnH + sumPnnH, s: 11 },
          { c: 8, v: "", s: 11 },
          { c: 9, v: "", s: 11 },
          { c: 10, v: "", s: 11 }
        ]
      });
    }

    const merges1 = ["A1:D1", "F1:K1", "A2:D2", "F2:K2", "A3:K3", "A4:K4", "A5:K5"];
    const sheet1Xml = buildSheetXml(rows1, [6, 18, 12, 12, 13, 13, 12, 12, 26, 24, 28], merges1, { landscape: true });

    // SHEET 2: KeHoach_ChiTiet_Nghe (10 cột A..J)
    const rows2 = [
      { ht: 24, cells: [{ c: 0, v: `KẾ HOẠCH PHÂN BỔ CHI TIẾT THEO XÃ & NGÀNH NGHỀ — NĂM HỌC ${yrLabel}`, s: 4 }] },
      { ht: 22, cells: [{ c: 0, v: "Mỗi dòng tương ứng 1 ngành nghề dự kiến mở tại xã. Khi tải lên phần mềm, hệ thống tự động nhận diện cả 2 bảng.", s: 19 }] },
      {
        ht: 32,
        cells: [
          { c: 0, v: "STT", s: 15 },
          { c: 1, v: "Địa bàn Xã", s: 15 },
          { c: 2, v: "Nhóm ngành", s: 16 },
          { c: 3, v: "Tên ngành nghề cụ thể", s: 15 },
          { c: 4, v: "Số lớp", s: 17 },
          { c: 5, v: "Số HV", s: 17 },
          { c: 6, v: "Thời gian dự kiến", s: 18 },
          { c: 7, v: "GV / Cán bộ phụ trách", s: 18 },
          { c: 8, v: "Nguồn kinh phí", s: 18 },
          { c: 9, v: "Ghi chú", s: 18 }
        ]
      }
    ];

    let sumVCls = 0, sumVHv = 0;
    byVoc.forEach((vp, idx) => {
      const tc = Number(vp.targetClasses || 0), th = Number(vp.targetStudents || 0);
      sumVCls += tc; sumVHv += th;
      rows2.push({
        ht: 23,
        cells: [
          { c: 0, v: idx + 1, s: 8 },
          { c: 1, v: vp.commune || "", s: 9 },
          { c: 2, v: vp.sector === "nong_nghiep" ? "Nông nghiệp" : "Phi nông nghiệp", s: 8 },
          { c: 3, v: vp.tenNgheVN || "", s: 9 },
          { c: 4, v: tc, s: 8 },
          { c: 5, v: th, s: 8 },
          { c: 6, v: vp.expectedQuarter || "", s: 8 },
          { c: 7, v: vp.assignedTeacher || "", s: 9 },
          { c: 8, v: vp.programSource || "", s: 9 },
          { c: 9, v: vp.note || "", s: 9 }
        ]
      });
    });

    const lastVR = 3 + byVoc.length;
    if (byVoc.length > 0) {
      rows2.push({
        ht: 25,
        cells: [
          { c: 0, v: "", s: 11 }, { c: 1, v: "TỔNG CỘNG CHI TIẾT", s: 11 }, { c: 2, v: "", s: 11 }, { c: 3, v: `${byVoc.length} mục nghề`, s: 11 },
          { c: 4, f: `SUM(E4:E${lastVR})`, v: sumVCls, s: 11 },
          { c: 5, f: `SUM(F4:F${lastVR})`, v: sumVHv, s: 11 },
          { c: 6, v: "", s: 11 }, { c: 7, v: "", s: 11 }, { c: 8, v: "", s: 11 }, { c: 9, v: "", s: 11 }
        ]
      });
    }
    const sheet2Xml = buildSheetXml(rows2, [6, 16, 17, 34, 10, 10, 18, 22, 24, 24], ["A1:J1", "A2:J2"], { landscape: true });

    // SHEET 3: Huong_Dan_Nap
    const rows3 = [
      { ht: 24, cells: [{ c: 0, v: "HƯỚNG DẪN SỬ DỤNG FILE MẪU CHỈ TIÊU TRUNG TÂM ↔ UBND XÃ", s: 4 }] },
      { ht: 26, cells: [{ c: 0, v: "Bước", s: 7 }, { c: 1, v: "Nội dung thực hiện", s: 7 }, { c: 2, v: "Lưu ý đồng bộ vào QL-GDNN Hoài Ân", s: 7 }] },
      { ht: 32, cells: [{ c: 0, v: "Bước 1", s: 8 }, { c: 1, v: "Điền chỉ tiêu tổng theo 9 xã (5 xã Hoài Ân cũ: Hoài Ân, Ân Tường, Kim Sơn, Vạn Đức, Ân Hảo & 4 xã An Lão cũ: An Lão, An Hòa, An Vinh, An Toàn) tại sheet ChiTieu_9Xa hoặc chi tiết từng nghề tại sheet KeHoach_ChiTiet_Nghe.", s: 9 }, { c: 2, v: "Có thể thêm xã mới ở dòng tiếp theo (trước dòng Tổng cộng) nếu trung tâm mở rộng địa bàn.", s: 9 }] },
      { ht: 32, cells: [{ c: 0, v: "Bước 2", s: 8 }, { c: 1, v: "Lưu tệp Excel và tải lên tại mục 🏛️ Ban Tuyển sinh → Tab 2 (Chỉ tiêu 4 Xã) → nút 📂 Tải file Chỉ tiêu lên.", s: 9 }, { c: 2, v: "Hệ thống cũng đọc được file Word (.docx) hoặc PDF (.pdf) bảng giao chỉ tiêu từ UBND xã.", s: 9 }] },
      { ht: 32, cells: [{ c: 0, v: "Bước 3", s: 8 }, { c: 1, v: "Xem bảng đối chiếu xem trước và bấm Áp dụng (Thay thế hoặc Cộng gộp).", s: 9 }, { c: 2, v: "Toàn bộ tiến độ tuyển sinh, cảnh báo vượt/thiếu chỉ tiêu của giáo viên và báo cáo A4 sẽ tự cập nhật tức thì.", s: 9 }] }
    ];
    const sheet3Xml = buildSheetXml(rows3, [12, 54, 48], ["A1:C1"], { landscape: true });

    return await packMultiSheetXlsx([
      { name: "ChiTieu_9Xa", xml: sheet1Xml },
      { name: "KeHoach_ChiTiet_Nghe", xml: sheet2Xml },
      { name: "Huong_Dan_Nap", xml: sheet3Xml }
    ]);
  }



  // =========================================================================
  // FILE 2 CHUẨN IN A4 NGANG: BẢNG THEO DÕI THỜI GIAN HỌC TẬP TOÀN KHÓA (.XLSX)
  // (Gồm: DS_Lop + Các sheet điểm danh từng tháng Thang_XX (X/P/K + COUNTIF) + Bang_TongHop + Kynhan tiền ăn 50k/ngày)
  // Đủ 100% giá trị bộ nhớ đệm XML <v> cho công thức để mở Protected View KHÔNG hiện trống!
  // =========================================================================
  async function buildStyledStudyTimeTrackingXlsx(settings, lop, students) {
    if (typeof window === "undefined" || !window.JSZip) {
      throw new Error("Cần thư viện JSZip để xuất file Excel chuẩn (.xlsx).");
    }
    const yr = (lop.ngayBeGiang || lop.ngayKhaiGiang || "2026").slice(0, 4) || "2026";
    const tuNgay = fmtDateVN(lop.ngayKhaiGiang);
    const denNgay = fmtDateVN(lop.ngayBeGiang);
    const khDays = Number(lop.soNgayKeHoach || 60);
    const donGiaAn = Number((lop.duToanConfig && lop.duToanConfig.hoTroTienAnNgay) || 50000);
    const diLaiDef = Number((lop.duToanConfig && lop.duToanConfig.hoTroDiLaiKhoa) || 0);
    const trinhDoUp = String(lop.trinhDo || (lop.heDaoTao === "thuong_xuyen" ? "Đào tạo thường xuyên" : "Sơ cấp")).toUpperCase();
    const tenNgheUp = String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase();
    const diaDiemUp = String(lop.diaDiem || "").toUpperCase();
    const donViUp = String(settings.tenDonVi || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").toUpperCase();
    const cqUp = String(settings.coQuanChuQuan || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const sortedSt = (window.GDNN_RAW_CONVERTER && window.GDNN_RAW_CONVERTER.sortStudentsVietnameseABC)
      ? window.GDNN_RAW_CONVERTER.sortStudentsVietnameseABC(students)
      : (students || []);

    // Tạo danh sách các ngày học thực tế (khDays ngày từ ngayKhaiGiang, trừ Chủ nhật)
    const studyDates = [];
    if (window.GDNN_SCHEDULE_60 && window.GDNN_SCHEDULE_60.days && window.GDNN_SCHEDULE_60.days.length && khDays === 60) {
      window.GDNN_SCHEDULE_60.days.forEach(d => {
        const p = String(d.ngay || "").split("/");
        if (p.length === 3) studyDates.push({ d: parseInt(p[0], 10), m: parseInt(p[1], 10), y: parseInt(p[2], 10), iso: `${p[2]}-${p[1].padStart(2,"0")}-${p[0].padStart(2,"0")}` });
      });
    }
    if (!studyDates.length) {
      const startDt = new Date((lop.ngayKhaiGiang || "2026-10-05") + "T00:00:00");
      const cur = isNaN(startDt.getTime()) ? new Date(2026, 9, 5) : startDt;
      while (studyDates.length < khDays) {
        if (cur.getDay() !== 0) {
          const y0 = cur.getFullYear(), m0 = cur.getMonth() + 1, d0 = cur.getDate();
          studyDates.push({ d: d0, m: m0, y: y0, iso: `${y0}-${String(m0).padStart(2,"0")}-${String(d0).padStart(2,"0")}` });
        }
        cur.setDate(cur.getDate() + 1);
      }
    }

    // Gom theo từng tháng
    const monthOrder = [];
    const monthMap = new Map();
    studyDates.forEach((sd, idx) => {
      const mk = `${sd.y}-${String(sd.m).padStart(2, "0")}`;
      if (!monthMap.has(mk)) {
        const lastDay = new Date(sd.y, sd.m, 0).getDate();
        const obj = { key: mk, m: sd.m, y: sd.y, lastDay, sheetName: `Thang_${String(sd.m).padStart(2, "0")}`, dayIdxMap: new Map() };
        monthMap.set(mk, obj);
        monthOrder.push(obj);
      }
      monthMap.get(mk).dayIdxMap.set(sd.d, { idx, iso: sd.iso });
    });

    // Hàm đọc ký hiệu điểm danh (X / P / K) của 1 học viên tại ngày thứ idx (0..khDays-1)
    const getMarkForStudentDay = (s, dayIdx, iso) => {
      const log = s && s.attendanceLog;
      if (log && typeof log === "object") {
        if (log[iso]) return log[iso];
        if (log[dayIdx]) return log[dayIdx];
      }
      const present = Number(s.soNgayThucHoc !== undefined ? s.soNgayThucHoc : khDays);
      return dayIdx < present ? "X" : "P";
    };

    const sheets = [];

    // --- SHEET 1: DS_Lop ---
    const dsRows = [
      { r: 1, h: 20, cells: [{ c: 0, v: cqUp, s: 1 }, { c: 6, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: donViUp, s: 3 }, { c: 6, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 3, h: 24, cells: [{ c: 0, v: `DANH SÁCH HỌC VIÊN LỚP ${trinhDoUp} NGHỀ ${tenNgheUp}`, s: 4 }] },
      { r: 4, h: 20, cells: [{ c: 0, v: `MÃ LỚP: ${lop.maLop} — NĂM ${yr}, TẠI ${diaDiemUp}`, s: 2 }] },
      { r: 6, h: 24, cells: [
        { c: 0, v: "TT", s: 7 }, { c: 1, v: "Họ và Tên", s: 7 }, { c: 2, v: "", s: 7 },
        { c: 3, v: "Ngày tháng năm sinh", s: 7 }, { c: 4, v: "", s: 7 },
        { c: 5, v: "Trình độ văn hóa", s: 7 }, { c: 6, v: "Số CCCD", s: 7 },
        { c: 7, v: "Hộ khẩu thường trú", s: 7 }, { c: 8, v: "", s: 7 },
        { c: 9, v: "Đối tượng QĐ 46", s: 7 }, { c: 10, v: "Ghi chú", s: 7 }
      ] },
      { r: 7, h: 20, cells: [
        { c: 0, v: "", s: 7 }, { c: 1, v: "", s: 7 }, { c: 2, v: "", s: 7 },
        { c: 3, v: "Nam", s: 7 }, { c: 4, v: "Nữ", s: 7 },
        { c: 5, v: "", s: 7 }, { c: 6, v: "", s: 7 },
        { c: 7, v: "Thôn, xã", s: 7 }, { c: 8, v: "Tỉnh", s: 7 },
        { c: 9, v: "", s: 7 }, { c: 10, v: "", s: 7 }
      ] }
    ];
    sortedSt.forEach((s, i) => {
      dsRows.push({ r: 8 + i, h: 20, cells: [
        { c: 0, v: i + 1, t: "n", s: 8 }, { c: 1, v: s.hoDem || "", s: 9 }, { c: 2, v: s.ten || "", s: 9 },
        { c: 3, v: s.gioiTinh === "Nam" ? (s.ngaySinh || "") : "", s: 8 }, { c: 4, v: s.gioiTinh === "Nữ" ? (s.ngaySinh || "") : "", s: 8 },
        { c: 5, v: s.hocVan || "", s: 8 }, { c: 6, v: s.cccd || "", s: 8 },
        { c: 7, v: s.diaChi || lop.diaDiem || "", s: 9 }, { c: 8, v: settings.diaDanh || "Gia Lai", s: 8 },
        { c: 9, v: s.doiTuong || "", s: 9 }, { c: 10, v: "", s: 8 }
      ] });
    });
    const dsMerges = ["A1:E1", "G1:K1", "A2:E2", "G2:K2", "A3:K3", "A4:K4", "A6:A7", "B6:C7", "D6:E6", "F6:F7", "G6:G7", "H6:I6", "J6:J7", "K6:K7"];
    sheets.push({ name: "DS_Lop", xml: buildSheetXml(dsRows, [5, 19, 10, 12, 12, 11, 15, 25, 11, 19, 10], dsMerges, { landscape: true }) });

    // --- SHEETS THEO DÕI HỌC TẬP TỪNG THÁNG (Thang_XX) ---
    const perStudentMonthRefs = sortedSt.map(() => ({ xRefs: [], pRefs: [], kRefs: [], xSum: 0, pSum: 0, kSum: 0 }));

    monthOrder.forEach(mo => {
      const colCount = 3 + mo.lastDay + 3; // STT, Ho dem, Ten, 1..lastDay, Tong X, P, K
      const lastCol = colLetter(colCount - 1);
      const midCol = Math.floor(colCount / 2);
      const cX = 3 + mo.lastDay, cP = cX + 1, cK = cX + 2;
      const firstDayCol = colLetter(3), lastDayCol = colLetter(3 + mo.lastDay - 1);

      const mRows = [
        { r: 1, h: 20, cells: [{ c: 0, v: cqUp, s: 1 }, { c: midCol, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
        { r: 2, h: 20, cells: [{ c: 0, v: donViUp, s: 3 }, { c: midCol, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
        { r: 3, h: 24, cells: [{ c: 0, v: `BẢNG THEO DÕI THỜI GIAN HỌC TẬP — THÁNG ${String(mo.m).padStart(2, "0")}/${mo.y}`, s: 4 }] },
        { r: 4, h: 20, cells: [{ c: 0, v: `Nghề: ${lop.tenNgheVN} — Mã lớp: ${lop.maLop} — Địa điểm: ${lop.diaDiem || ""}`, s: 2 }] },
        { r: 6, h: 26, cells: [
          { c: 0, v: "STT", s: 7 }, { c: 1, v: "Họ đệm", s: 7 }, { c: 2, v: "Tên", s: 7 },
          ...Array.from({ length: mo.lastDay }, (_, i) => ({ c: 3 + i, v: i + 1, t: "n", s: 7 })),
          { c: cX, v: "Ngày học (X)", s: 7 }, { c: cP, v: "Nghỉ P", s: 7 }, { c: cK, v: "Nghỉ K", s: 7 }
        ] }
      ];

      let totMX = 0, totMP = 0, totMK = 0;
      sortedSt.forEach((s, si) => {
        const rn = 7 + si;
        let sx = 0, sp = 0, sk = 0;
        const dayCells = Array.from({ length: mo.lastDay }, (_, di) => {
          const dayNum = di + 1;
          const slot = mo.dayIdxMap.get(dayNum);
          if (!slot) return { c: 3 + di, v: "", s: 8 };
          const mk = getMarkForStudentDay(s, slot.idx, slot.iso);
          if (mk === "X") sx++; else if (mk === "K") sk++; else sp++;
          return { c: 3 + di, v: mk, s: 8 };
        });
        totMX += sx; totMP += sp; totMK += sk;
        perStudentMonthRefs[si].xRefs.push(`'${mo.sheetName}'!${colLetter(cX)}${rn}`);
        perStudentMonthRefs[si].pRefs.push(`'${mo.sheetName}'!${colLetter(cP)}${rn}`);
        perStudentMonthRefs[si].kRefs.push(`'${mo.sheetName}'!${colLetter(cK)}${rn}`);
        perStudentMonthRefs[si].xSum += sx;
        perStudentMonthRefs[si].pSum += sp;
        perStudentMonthRefs[si].kSum += sk;

        mRows.push({ r: rn, h: 20, cells: [
          { c: 0, v: si + 1, t: "n", s: 8 },
          { c: 1, v: s.hoDem || "", s: 9 },
          { c: 2, v: s.ten || "", s: 9 },
          ...dayCells,
          { c: cX, f: `COUNTIF(${firstDayCol}${rn}:${lastDayCol}${rn},"X")`, v: sx, s: 11 },
          { c: cP, f: `COUNTIF(${firstDayCol}${rn}:${lastDayCol}${rn},"P")`, v: sp, s: 8 },
          { c: cK, f: `COUNTIF(${firstDayCol}${rn}:${lastDayCol}${rn},"K")`, v: sk, s: 8 }
        ] });
      });

      const lastRow = 6 + sortedSt.length;
      const totR = lastRow + 1;
      mRows.push({ r: totR, h: 22, cells: [
        { c: 0, v: "TỔNG CỘNG THÁNG", s: 11 },
        ...Array.from({ length: cX - 1 }, (_, k) => ({ c: 1 + k, v: "", s: 11 })),
        { c: cX, f: sortedSt.length ? `SUM(${colLetter(cX)}7:${colLetter(cX)}${lastRow})` : "", v: totMX, s: 11 },
        { c: cP, f: sortedSt.length ? `SUM(${colLetter(cP)}7:${colLetter(cP)}${lastRow})` : "", v: totMP, s: 11 },
        { c: cK, f: sortedSt.length ? `SUM(${colLetter(cK)}7:${colLetter(cK)}${lastRow})` : "", v: totMK, s: 11 }
      ] });
      mRows.push({ r: totR + 2, h: 19, cells: [{ c: 0, v: "Ký hiệu: X = Có mặt học đủ; P = Nghỉ có phép; K = Nghỉ không phép.", s: 6 }] });
      mRows.push({ r: totR + 3, h: 19, cells: [{ c: 1, v: "GIÁO VIÊN CHỦ NHIỆM", s: 2 }, { c: midCol, v: `Hoài Ân, ngày ...... tháng ${String(mo.m).padStart(2, "0")} năm ${mo.y}`, s: 5 }] });
      mRows.push({ r: totR + 4, h: 19, cells: [{ c: midCol, v: String(settings.chucVuGiamDoc || "GIÁM ĐỐC").toUpperCase(), s: 2 }] });
      mRows.push({ r: totR + 8, h: 20, cells: [{ c: 1, v: lop.giaoVienCN || settings.giaoVienMacDinh || "", s: 2 }, { c: midCol, v: settings.giamDoc || "Nguyễn Thanh Trực", s: 2 }] });

      const mMerges = [
        `A1:${colLetter(midCol - 1)}1`, `${colLetter(midCol)}1:${lastCol}1`,
        `A2:${colLetter(midCol - 1)}2`, `${colLetter(midCol)}2:${lastCol}2`,
        `A3:${lastCol}3`, `A4:${lastCol}4`,
        `A${totR}:${colLetter(cX - 1)}${totR}`, `A${totR + 2}:${lastCol}${totR + 2}`,
        `B${totR + 3}:J${totR + 3}`, `${colLetter(midCol)}${totR + 3}:${lastCol}${totR + 3}`,
        `${colLetter(midCol)}${totR + 4}:${lastCol}${totR + 4}`,
        `B${totR + 8}:J${totR + 8}`, `${colLetter(midCol)}${totR + 8}:${lastCol}${totR + 8}`
      ];
      const mWidths = [4.5, 17, 9, ...Array(mo.lastDay).fill(3.2), 9.5, 7, 7];
      sheets.push({ name: mo.sheetName, xml: buildSheetXml(mRows, mWidths, mMerges, { landscape: true }) });
    });

    // --- SHEET TỔNG HỢP TOÀN KHÓA (Bang_TongHop — liên kết công thức trực tiếp từ các sheet Thang_XX!) ---
    const thRows = [
      { r: 1, h: 20, cells: [{ c: 0, v: cqUp, s: 1 }, { c: 6, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: donViUp, s: 3 }, { c: 6, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 3, h: 24, cells: [{ c: 0, v: `BẢNG TỔNG HỢP THEO DÕI THỜI GIAN HỌC TẬP TOÀN KHÓA`, s: 4 }] },
      { r: 4, h: 20, cells: [{ c: 0, v: `Nghề: ${lop.tenNgheVN} — Mã lớp: ${lop.maLop} (${tuNgay} → ${denNgay})`, s: 2 }] },
      { r: 6, h: 26, cells: [
        { c: 0, v: "STT", s: 7 }, { c: 1, v: "Họ đệm", s: 7 }, { c: 2, v: "Tên", s: 7 },
        { c: 3, v: "Nam", s: 7 }, { c: 4, v: "Nữ", s: 7 }, { c: 5, v: "Ngày KH", s: 7 },
        { c: 6, v: "Ngày thực học (X)", s: 7 }, { c: 7, v: "Nghỉ phép (P)", s: 7 },
        { c: 8, v: "Không phép (K)", s: 7 }, { c: 9, v: "Tỷ lệ %", s: 7 }, { c: 10, v: "Ghi chú", s: 7 }
      ] }
    ];
    let gSumX = 0, gSumP = 0, gSumK = 0;
    sortedSt.forEach((s, si) => {
      const rn = 7 + si;
      const mr = perStudentMonthRefs[si];
      gSumX += mr.xSum; gSumP += mr.pSum; gSumK += mr.kSum;
      const pct = khDays ? Math.round((mr.xSum / khDays) * 100) : 100;
      thRows.push({ r: rn, h: 20, cells: [
        { c: 0, v: si + 1, t: "n", s: 8 }, { c: 1, v: s.hoDem || "", s: 9 }, { c: 2, v: s.ten || "", s: 9 },
        { c: 3, v: s.gioiTinh === "Nam" ? (s.ngaySinh || "") : "", s: 8 },
        { c: 4, v: s.gioiTinh === "Nữ" ? (s.ngaySinh || "") : "", s: 8 },
        { c: 5, v: khDays, t: "n", s: 8 },
        { c: 6, f: mr.xRefs.join("+"), v: mr.xSum, s: 11 },
        { c: 7, f: mr.pRefs.join("+"), v: mr.pSum, s: 8 },
        { c: 8, f: mr.kRefs.join("+"), v: mr.kSum, s: 8 },
        { c: 9, f: `ROUND(G${rn}/F${rn}*100,0)`, v: pct, s: 8 },
        { c: 10, v: pct >= 80 ? "Đủ ĐK dự thi" : "Chưa đủ 80%", s: 8 }
      ] });
    });
    const thLast = 6 + sortedSt.length, thTot = thLast + 1;
    thRows.push({ r: thTot, h: 22, cells: [
      { c: 0, v: "TỔNG CỘNG TOÀN KHÓA", s: 11 },
      { c: 1, v: "", s: 11 }, { c: 2, v: "", s: 11 }, { c: 3, v: "", s: 11 }, { c: 4, v: "", s: 11 }, { c: 5, v: "", s: 11 },
      { c: 6, f: sortedSt.length ? `SUM(G7:G${thLast})` : "", v: gSumX, s: 11 },
      { c: 7, f: sortedSt.length ? `SUM(H7:H${thLast})` : "", v: gSumP, s: 11 },
      { c: 8, f: sortedSt.length ? `SUM(I7:I${thLast})` : "", v: gSumK, s: 11 },
      { c: 9, v: "", s: 11 }, { c: 10, v: "", s: 11 }
    ] });
    thRows.push({ r: thTot + 2, h: 19, cells: [{ c: 1, v: "GIÁO VIÊN CHỦ NHIỆM", s: 2 }, { c: 6, v: `Hoài Ân, ngày ...... tháng ...... năm ${yr}`, s: 5 }] });
    thRows.push({ r: thTot + 3, h: 19, cells: [{ c: 6, v: String(settings.chucVuGiamDoc || "GIÁM ĐỐC").toUpperCase(), s: 2 }] });
    thRows.push({ r: thTot + 7, h: 20, cells: [{ c: 1, v: lop.giaoVienCN || settings.giaoVienMacDinh || "", s: 2 }, { c: 6, v: settings.giamDoc || "Nguyễn Thanh Trực", s: 2 }] });
    const thMerges = ["A1:E1", "G1:K1", "A2:E2", "G2:K2", "A3:K3", "A4:K4", `A${thTot}:F${thTot}`, `B${thTot+2}:D${thTot+2}`, `G${thTot+2}:K${thTot+2}`, `G${thTot+3}:K${thTot+3}`, `B${thTot+7}:D${thTot+7}`, `G${thTot+7}:K${thTot+7}`];
    sheets.push({ name: "Bang_TongHop", xml: buildSheetXml(thRows, [5, 19, 10, 12, 12, 10, 14, 12, 12, 9, 16], thMerges, { landscape: true }) });

    // --- SHEET KÝ NHẬN TIỀN ĂN (Kynhan — Số ngày tham chiếu trực tiếp =Bang_TongHop!G{rn}!) ---
    const knRows = [
      { r: 1, h: 20, cells: [{ c: 0, v: cqUp, s: 1 }, { c: 6, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: donViUp, s: 3 }, { c: 6, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 3, h: 24, cells: [{ c: 0, v: `DANH SÁCH HỌC VIÊN KÝ NHẬN HỖ TRỢ TIỀN ĂN, ĐI LẠI (NQ 39/2025)`, s: 4 }] },
      { r: 4, h: 20, cells: [{ c: 0, v: `Lớp: ${lop.maLop} — Nghề: ${lop.tenNgheVN} — Tại ${lop.diaDiem || ""}`, s: 2 }] },
      { r: 6, h: 28, cells: [
        { c: 0, v: "TT", s: 7 }, { c: 1, v: "Họ và tên", s: 7 }, { c: 2, v: "Nam", s: 7 }, { c: 3, v: "Nữ", s: 7 },
        { c: 4, v: "Số CCCD", s: 7 }, { c: 5, v: "Hộ khẩu thường trú", s: 7 }, { c: 6, v: "Đối tượng QĐ 46", s: 7 },
        { c: 7, v: "Số ngày học", s: 7 }, { c: 8, v: "Đơn giá/ngày", s: 7 }, { c: 9, v: "Tiền đi lại", s: 7 },
        { c: 10, v: "Tổng tiền hỗ trợ", s: 7 }, { c: 11, v: "Ký nhận", s: 7 }
      ] }
    ];
    let knTotDays = 0, knTotMoney = 0;
    sortedSt.forEach((s, si) => {
      const rn = 7 + si;
      const elig = window.GDNN_WORKFLOW ? window.GDNN_WORKFLOW.isPolicyEligibleForMeal(s.doiTuong) : true;
      const days = elig ? perStudentMonthRefs[si].xSum : 0;
      const dl = (elig && days > 0) ? diLaiDef : 0;
      const amt = days * donGiaAn + dl;
      knTotDays += days; knTotMoney += amt;
      knRows.push({ r: rn, h: 22, cells: [
        { c: 0, v: si + 1, t: "n", s: 8 },
        { c: 1, v: `${s.hoDem || ""} ${s.ten || ""}`.trim(), s: 9 },
        { c: 2, v: s.gioiTinh === "Nam" ? (s.ngaySinh || "") : "", s: 8 },
        { c: 3, v: s.gioiTinh === "Nữ" ? (s.ngaySinh || "") : "", s: 8 },
        { c: 4, v: s.cccd || "", s: 8 },
        { c: 5, v: s.diaChi || lop.diaDiem || "", s: 9 },
        { c: 6, v: s.doiTuong || "", s: 9 },
        elig ? { c: 7, f: `Bang_TongHop!G${rn}`, v: days, s: 8 } : { c: 7, v: 0, t: "n", s: 8 },
        { c: 8, v: donGiaAn, t: "n", s: 10 },
        { c: 9, v: dl, t: "n", s: 10 },
        { c: 10, f: `H${rn}*I${rn}+J${rn}`, v: amt, s: 10 },
        { c: 11, v: "", s: 8 }
      ] });
    });
    const knLast = 6 + sortedSt.length, knTot = knLast + 1;
    knRows.push({ r: knTot, h: 22, cells: [
      { c: 0, v: "TỔNG CỘNG", s: 11 },
      { c: 1, v: "", s: 11 }, { c: 2, v: "", s: 11 }, { c: 3, v: "", s: 11 }, { c: 4, v: "", s: 11 }, { c: 5, v: "", s: 11 }, { c: 6, v: "", s: 11 },
      { c: 7, f: sortedSt.length ? `SUM(H7:H${knLast})` : "", v: knTotDays, s: 11 },
      { c: 8, v: "", s: 11 },
      { c: 9, f: sortedSt.length ? `SUM(J7:J${knLast})` : "", v: sortedSt.length ? knRows.slice(5).reduce((a, r) => a + Number((r.cells[9] && r.cells[9].v) || 0), 0) : 0, s: 12 },
      { c: 10, f: sortedSt.length ? `SUM(K7:K${knLast})` : "", v: knTotMoney, s: 12 },
      { c: 11, v: "", s: 11 }
    ] });
    const moneyWords = window.GDNN_WORKFLOW ? window.GDNN_WORKFLOW.numberToVietnameseWords(knTotMoney) : `${knTotMoney.toLocaleString("vi-VN")} đồng`;
    knRows.push({ r: knTot + 1, h: 20, cells: [{ c: 0, v: `Số tiền bằng chữ: ${moneyWords}`, s: 6 }] });
    knRows.push({ r: knTot + 3, h: 19, cells: [{ c: 0, v: "NGƯỜI LẬP BIỂU", s: 2 }, { c: 4, v: "KẾ TOÁN", s: 2 }, { c: 8, v: `Hoài Ân, ngày ...... tháng ...... năm ${yr}`, s: 5 }] });
    knRows.push({ r: knTot + 4, h: 19, cells: [{ c: 8, v: String(settings.chucVuGiamDoc || "GIÁM ĐỐC").toUpperCase(), s: 2 }] });
    knRows.push({ r: knTot + 8, h: 20, cells: [{ c: 0, v: lop.giaoVienCN || settings.giaoVienMacDinh || "", s: 2 }, { c: 4, v: settings.keToan || "Lê Thị Phước", s: 2 }, { c: 8, v: settings.giamDoc || "Nguyễn Thanh Trực", s: 2 }] });
    const knMerges = ["A1:E1", "G1:L1", "A2:E2", "G2:L2", "A3:L3", "A4:L4", `A${knTot}:G${knTot}`, `A${knTot+1}:L${knTot+1}`, `A${knTot+3}:C${knTot+3}`, `E${knTot+3}:G${knTot+3}`, `I${knTot+3}:L${knTot+3}`, `I${knTot+4}:L${knTot+4}`, `A${knTot+8}:C${knTot+8}`, `E${knTot+8}:G${knTot+8}`, `I${knTot+8}:L${knTot+8}`];
    sheets.push({ name: "Kynhan", xml: buildSheetXml(knRows, [5, 22, 11, 11, 14, 24, 18, 10, 12, 11, 15, 13], knMerges, { landscape: true }) });

    return await packMultiSheetXlsx(sheets);
  }


  // =========================================================================
  // 10. XUẤT EXCEL DANH SÁCH NGƯỜI DÙNG & TÀI KHOẢN (CHUẨN NĐ 30 • TÔ MÀU NHẸ THANH TIÊU ĐỀ)
  // =========================================================================
  async function buildStyledUserAccountsXlsx(settings, yearLabel, userRows = []) {
    const s = settings || {};
    const coQuan = String(s.coQuanChuQuan || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const donVi = String(s.tenDonVi || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").toUpperCase();
    const diaDanh = s.diaDanhKy || "Hoài Ân";
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = String(now.getFullYear());
    const dateLine = `${diaDanh}, ngày ${dd} tháng ${mm} năm ${yyyy}`;
    const list = Array.isArray(userRows) ? userRows : [];
    const activeCnt = list.filter(u => u.active !== false).length;
    const lockedCnt = list.length - activeCnt;

    const defaultWebUrl = "https://qlgdnn.github.io";
    const rows = [
      { r: 1, h: 19, cells: [{ c: 0, v: coQuan, s: 1 }, { c: 4, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: donVi, s: 3 }, { c: 4, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 3, h: 8,  cells: [] },
      { r: 4, h: 24, cells: [{ c: 0, v: "DANH SÁCH NGƯỜI DÙNG VÀ TÀI KHOẢN HỆ THỐNG QL-GDNN", s: 4 }] },
      { r: 5, h: 19, cells: [{ c: 0, v: `Năm học ${yearLabel || "2026 - 2027"} • Địa chỉ truy cập: ${defaultWebUrl} • Xuất ngày ${dd}/${mm}/${yyyy}`, s: 5 }] },
      { r: 6, h: 8,  cells: [] },
      // Thanh tiêu đề bảng tô màu xanh pastel nhẹ (s: 15 = fill #D9E8FB, bold center, thin border)
      { r: 7, h: 30, cells: [
        { c: 0, v: "STT", s: 15 },
        { c: 1, v: "Họ và tên", s: 15 },
        { c: 2, v: "Vai trò / Chức vụ", s: 15 },
        { c: 3, v: "Tài khoản đăng nhập", s: 15 },
        { c: 4, v: "Mật khẩu", s: 15 },
        { c: 5, v: "Web truy cập", s: 15 },
        { c: 6, v: "SĐT / Zalo", s: 15 },
        { c: 7, v: "Trạng thái", s: 15 }
      ] }
    ];

    list.forEach((u, idx) => {
      const linkUrl = String(u.webUrl || defaultWebUrl).trim() || defaultWebUrl;
      const safeUrl = linkUrl.replace(/"/g, "");
      rows.push({
        r: 8 + idx,
        h: 22,
        cells: [
          { c: 0, v: idx + 1, t: "n", s: 8 },
          { c: 1, v: u.fullName || "", s: 9 },
          { c: 2, v: u.roleLabel || "", s: 9 },
          { c: 3, v: u.username || "", s: 8 },
          { c: 4, v: u.passwordDisplay || "", s: 9 },
          { c: 5, f: `HYPERLINK("${safeUrl}","${safeUrl}")`, v: safeUrl, t: "str", s: 20 },
          { c: 6, v: u.zaloPhone || "", s: 8 },
          { c: 7, v: u.statusText || "Đang hoạt động", s: 8 }
        ]
      });
    });

    const sumRow = 8 + list.length;
    rows.push({
      r: sumRow,
      h: 22,
      cells: [
        { c: 0, v: `Tổng cộng: ${list.length} tài khoản (Đang hoạt động: ${activeCnt} • Đang khóa: ${lockedCnt})`, s: 19 },
        { c: 1, v: "", s: 19 }, { c: 2, v: "", s: 19 }, { c: 3, v: "", s: 19 },
        { c: 4, v: "", s: 19 }, { c: 5, v: "", s: 19 }, { c: 6, v: "", s: 19 }, { c: 7, v: "", s: 19 }
      ]
    });

    rows.push({
      r: sumRow + 1,
      h: 20,
      cells: [{ c: 0, v: `* Ghi chú: Bảo mật danh sách này nội bộ. Người dùng bấm trực tiếp vào link ${defaultWebUrl} để đăng nhập và bấm "Đổi MK" ở lần đầu sử dụng.`, s: 6 }]
    });

    rows.push({
      r: sumRow + 3,
      h: 19,
      cells: [
        { c: 0, v: "", s: 1 },
        { c: 5, v: dateLine, s: 5 }
      ]
    });
    rows.push({
      r: sumRow + 4,
      h: 20,
      cells: [
        { c: 0, v: "NGƯỜI LẬP BIỂU (ADMIN)", s: 2 },
        { c: 5, v: String(s.chucVuGiamDoc || "GIÁM ĐỐC").toUpperCase(), s: 2 }
      ]
    });
    rows.push({
      r: sumRow + 8,
      h: 20,
      cells: [
        { c: 0, v: s.supportAdminName || "Huỳnh Khánh Nhi", s: 2 },
        { c: 5, v: s.giamDoc || "Nguyễn Thanh Trực", s: 2 }
      ]
    });

    const merges = [
      "A1:D1", "E1:H1",
      "A2:D2", "E2:H2",
      "A4:H4", "A5:H5",
      `A${sumRow}:H${sumRow}`,
      `A${sumRow + 1}:H${sumRow + 1}`,
      `A${sumRow + 3}:D${sumRow + 3}`, `F${sumRow + 3}:H${sumRow + 3}`,
      `A${sumRow + 4}:D${sumRow + 4}`, `F${sumRow + 4}:H${sumRow + 4}`,
      `A${sumRow + 8}:D${sumRow + 8}`, `F${sumRow + 8}:H${sumRow + 8}`
    ];

    const colWidths = [6, 24, 21, 22, 23, 25, 16, 15];
    const sheetXml = buildSheetXml(rows, colWidths, merges, { landscape: true });
    return await packMultiSheetXlsx([{ name: "DS_TaiKhoan", xml: sheetXml }]);
  }


  // =========================================================================
  // 11. XUẤT EXCEL DANH SÁCH HỒ SƠ VIÊN CHỨC, NHÂN SỰ (CHUẨN NĐ 30 • TÔ MÀU 4 NHÓM NHẸ)
  // =========================================================================
  async function buildStyledStaffDirectoryXlsx(settings, yearLabel, staffList = [], isTemplate = false) {
    const s = settings || {};
    const coQuan = String(s.coQuanChuQuan || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const donVi = String(s.tenDonVi || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").toUpperCase();
    const diaDanh = s.diaDanhKy || "Hoài Ân";
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = String(now.getFullYear());
    const dateLine = `${diaDanh}, ngày ${dd} tháng ${mm} năm ${yyyy}`;

    const deptName = (k) => {
      if (k === "ban_giam_doc") return "Ban Giám đốc";
      if (k === "hanh_chinh") return "Hành chính – VP – GVụ – KT";
      return "Tổ Chuyên môn – Giáo viên";
    };

    const list = Array.isArray(staffList) ? staffList : [];
    const bgdCnt = list.filter(x => x.boPhan === "ban_giam_doc").length;
    const hcCnt = list.filter(x => x.boPhan === "hanh_chinh").length;
    const gvCnt = list.filter(x => x.boPhan !== "ban_giam_doc" && x.boPhan !== "hanh_chinh").length;
    const nuCnt = list.filter(x => String(x.gioiTinh || "").toLowerCase().includes("nữ")).length;

    const colSpecs = [
      // Nhóm 1: Định danh (Xanh dương pastel s:15)
      { title: "STT",                  w: 5,  hs: 15, cs: 8 },
      { title: "Tài khoản",            w: 16, hs: 15, cs: 8 },
      { title: "Họ và tên",            w: 22, hs: 15, cs: 9 },
      { title: "Giới tính",            w: 9,  hs: 15, cs: 8 },
      { title: "Ngày sinh",            w: 13, hs: 15, cs: 8 },
      { title: "Số CCCD",              w: 15, hs: 15, cs: 8 },
      { title: "Ngày cấp CCCD",        w: 13, hs: 15, cs: 8 },
      { title: "Nơi cấp CCCD",         w: 22, hs: 15, cs: 9 },
      // Nhóm 2: Công tác & Liên hệ (Xanh lá pastel s:16)
      { title: "Bộ phận",              w: 24, hs: 16, cs: 9 },
      { title: "Chức vụ",              w: 22, hs: 16, cs: 9 },
      { title: "Cơ sở công tác",       w: 18, hs: 16, cs: 9 },
      { title: "Trạng thái",           w: 15, hs: 16, cs: 8 },
      { title: "SĐT / Zalo",           w: 14, hs: 16, cs: 8 },
      { title: "Email",                w: 22, hs: 16, cs: 9 },
      { title: "Số sổ BHXH",           w: 14, hs: 16, cs: 8 },
      { title: "Dân tộc",              w: 10, hs: 16, cs: 8 },
      { title: "Địa chỉ thường trú",   w: 26, hs: 16, cs: 9 },
      // Nhóm 3: Trình độ (Tím nhạt s:17)
      { title: "Trình độ chuyên môn",  w: 16, hs: 17, cs: 8 },
      { title: "Chuyên ngành",         w: 18, hs: 17, cs: 9 },
      { title: "Nghiệp vụ sư phạm / Chứng chỉ", w: 20, hs: 17, cs: 9 },
      // Nhóm 4: Ngạch lương & Đánh giá (Vàng kem nhẹ s:18)
      { title: "Ngạch / Hạng viên chức", w: 19, hs: 18, cs: 9 },
      { title: "Bậc lương",            w: 10, hs: 18, cs: 8 },
      { title: "Hệ số lương",          w: 11, hs: 18, cs: 8 },
      { title: "Phụ cấp ưu đãi",       w: 12, hs: 18, cs: 8 },
      { title: "Xếp loại năm gần nhất", w: 20, hs: 18, cs: 9 },
      { title: "Nhiệm vụ kiêm nhiệm / Ghi chú", w: 22, hs: 18, cs: 9 }
    ];

    const rows = [
      { r: 1, h: 19, cells: [{ c: 0, v: coQuan, s: 1 }, { c: 12, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: donVi, s: 3 }, { c: 12, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 3, h: 8,  cells: [] },
      { r: 4, h: 24, cells: [{ c: 0, v: isTemplate ? "MẪU NHẬP DANH SÁCH HỒ SƠ VIÊN CHỨC, NHÂN SỰ TRUNG TÂM" : "DANH SÁCH HỒ SƠ VIÊN CHỨC, NHÂN SỰ TRUNG TÂM", s: 4 }] },
      { r: 5, h: 19, cells: [{ c: 0, v: `Năm học ${yearLabel || "2026 - 2027"} • Xuất ngày ${dd}/${mm}/${yyyy} (Mẫu chuẩn thể thức NĐ 30 — Hỗ trợ Import ngược lại phần mềm)`, s: 5 }] },
      { r: 6, h: 8,  cells: [] },
      { r: 7, h: 32, cells: colSpecs.map((cs, ci) => ({ c: ci, v: cs.title, s: cs.hs })) }
    ];

    list.forEach((st, idx) => {
      const lastDg = (st.danhGiaList && st.danhGiaList[0]) || null;
      const xlTxt = lastDg ? `${lastDg.nam}: ${lastDg.xepLoai}` : (st._xepLoaiGanNhat || "");
      const vals = [
        idx + 1,
        st.username || "",
        st.hoTen || "",
        st.gioiTinh || "",
        st.ngaySinh || "",
        st.cccd || "",
        st.ngayCapCCCD || "",
        st.noiCapCCCD || "",
        deptName(st.boPhan),
        st.chucVu || "",
        st.coSoCongTac || "",
        st.trangThai || "Đang làm việc",
        st.dienThoai || "",
        st.email || "",
        st.soBHXH || "",
        st.danToc || "Kinh",
        st.diaChiThuongTru || "",
        st.trinhDoChuyenMon || "",
        st.chuyenNganh || "",
        st.nghiepVuSuPham || "",
        st.ngachHang || "",
        st.bacLuong || "",
        st.heSoLuong || "",
        st.phuCapUuDai || "",
        xlTxt,
        st.nhiemVuKiemNhiem || ""
      ];
      rows.push({
        r: 8 + idx,
        h: 22,
        cells: vals.map((v, ci) => ({ c: ci, v, t: ci === 0 ? "n" : undefined, s: colSpecs[ci].cs }))
      });
    });

    const sumRow = 8 + list.length;
    const sumCells = colSpecs.map((_, ci) => ({
      c: ci,
      v: ci === 0 ? `Tổng cộng: ${list.length} viên chức, nhân sự (Ban Giám đốc: ${bgdCnt} • Hành chính – VP – KT: ${hcCnt} • Giáo viên: ${gvCnt} • Nữ: ${nuCnt})` : "",
      s: 19
    }));
    rows.push({ r: sumRow, h: 22, cells: sumCells });
    rows.push({ r: sumRow + 1, h: 20, cells: [{ c: 0, v: "* Ghi chú: Có thể chỉnh sửa bổ sung trực tiếp trên file này rồi dùng nút Import Excel trong Hồ sơ Viên chức để cập nhật đồng bộ.", s: 6 }] });
    rows.push({ r: sumRow + 3, h: 19, cells: [{ c: 0, v: "", s: 1 }, { c: 15, v: dateLine, s: 5 }] });
    rows.push({ r: sumRow + 4, h: 20, cells: [{ c: 0, v: "NGƯỜI LẬP BIỂU", s: 2 }, { c: 15, v: String(s.chucVuGiamDoc || "GIÁM ĐỐC").toUpperCase(), s: 2 }] });
    rows.push({ r: sumRow + 8, h: 20, cells: [{ c: 0, v: s.toTruongVPGV || s.supportAdminName || "Huỳnh Khánh Nhi", s: 2 }, { c: 15, v: s.giamDoc || "Nguyễn Thanh Trực", s: 2 }] });

    const merges = [
      "A1:J1", "M1:Z1",
      "A2:J2", "M2:Z2",
      "A4:Z4", "A5:Z5",
      `A${sumRow}:Z${sumRow}`,
      `A${sumRow + 1}:Z${sumRow + 1}`,
      `A${sumRow + 3}:H${sumRow + 3}`, `P${sumRow + 3}:Z${sumRow + 3}`,
      `A${sumRow + 4}:H${sumRow + 4}`, `P${sumRow + 4}:Z${sumRow + 4}`,
      `A${sumRow + 8}:H${sumRow + 8}`, `P${sumRow + 8}:Z${sumRow + 8}`
    ];

    const sheetXml = buildSheetXml(rows, colSpecs.map(c => c.w), merges, { landscape: true });
    return await packMultiSheetXlsx([{ name: "DS_HoSo_VienChuc", xml: sheetXml }]);
  }

  // =========================================================================
  // 12. XUẤT MẪU EXCEL DANH SÁCH CƠ QUAN / CHỨC VỤ MỞ RỘNG (CÀI ĐẶT -> ĐƠN VỊ)
  // =========================================================================
  async function buildStyledUnitPositionsXlsx(settings, unitPositions = []) {
    const s = settings || {};
    const coQuan = String(s.coQuanChuQuan || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const donVi = String(s.tenDonVi || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").toUpperCase();
    const diaDanh = s.diaDanhKy || "Hoài Ân";
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = String(now.getFullYear());
    const dateLine = `${diaDanh}, ngày ${dd} tháng ${mm} năm ${yyyy}`;

    const gText = (g) => g === "ban_giam_doc" ? "Ban Giám đốc" : (g === "hanh_chinh" ? "Hành chính" : "Giáo viên");
    const list = Array.isArray(unitPositions) ? unitPositions : [];

    const rows = [
      { r: 1, h: 19, cells: [{ c: 0, v: coQuan, s: 1 }, { c: 3, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: donVi, s: 3 }, { c: 3, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 3, h: 8,  cells: [] },
      { r: 4, h: 24, cells: [{ c: 0, v: "DANH SÁCH CƠ CẤU TỔ CHỨC VÀ CHỨC VỤ CƠ QUAN", s: 4 }] },
      { r: 5, h: 19, cells: [{ c: 0, v: `Mẫu chuẩn nhập liệu Cài đặt đơn vị • Xuất ngày ${dd}/${mm}/${yyyy}`, s: 5 }] },
      { r: 6, h: 8,  cells: [] },
      { r: 7, h: 28, cells: [
        { c: 0, v: "STT", s: 15 },
        { c: 1, v: "Khối / Bộ phận", s: 15 },
        { c: 2, v: "Chức vụ", s: 15 },
        { c: 3, v: "Họ và tên", s: 15 },
        { c: 4, v: "Ghi chú / Nhiệm vụ", s: 15 }
      ] }
    ];

    list.forEach((p, idx) => {
      rows.push({
        r: 8 + idx,
        h: 22,
        cells: [
          { c: 0, v: idx + 1, t: "n", s: 8 },
          { c: 1, v: gText(p.group), s: 9 },
          { c: 2, v: p.chucVu || "", s: 9 },
          { c: 3, v: p.hoTen || "", s: 9 },
          { c: 4, v: p.ghiChu || "", s: 9 }
        ]
      });
    });

    const sumRow = 8 + list.length;
    rows.push({
      r: sumRow,
      h: 22,
      cells: [
        { c: 0, v: `Tổng cộng: ${list.length} vị trí chức vụ`, s: 19 },
        { c: 1, v: "", s: 19 }, { c: 2, v: "", s: 19 }, { c: 3, v: "", s: 19 }, { c: 4, v: "", s: 19 }
      ]
    });
    rows.push({
      r: sumRow + 1,
      h: 20,
      cells: [{ c: 0, v: "* Hướng dẫn: Cột 'Khối / Bộ phận' nhập: Ban Giám đốc, Hành chính, hoặc Giáo viên. Sửa/thêm dòng rồi bấm 'Tải lên DS cơ quan' để cập nhật.", s: 6 }]
    });
    rows.push({ r: sumRow + 3, h: 19, cells: [{ c: 0, v: "", s: 1 }, { c: 3, v: dateLine, s: 5 }] });
    rows.push({ r: sumRow + 4, h: 20, cells: [{ c: 0, v: "NGƯỜI LẬP BIỂU", s: 2 }, { c: 3, v: String(s.chucVuGiamDoc || "GIÁM ĐỐC").toUpperCase(), s: 2 }] });
    rows.push({ r: sumRow + 8, h: 20, cells: [{ c: 0, v: s.supportAdminName || "Huỳnh Khánh Nhi", s: 2 }, { c: 3, v: s.giamDoc || "Nguyễn Thanh Trực", s: 2 }] });

    const merges = [
      "A1:C1", "D1:E1",
      "A2:C2", "D2:E2",
      "A4:E4", "A5:E5",
      `A${sumRow}:E${sumRow}`,
      `A${sumRow + 1}:E${sumRow + 1}`,
      `A${sumRow + 3}:B${sumRow + 3}`, `D${sumRow + 3}:E${sumRow + 3}`,
      `A${sumRow + 4}:B${sumRow + 4}`, `D${sumRow + 4}:E${sumRow + 4}`,
      `A${sumRow + 8}:B${sumRow + 8}`, `D${sumRow + 8}:E${sumRow + 8}`
    ];

    const sheetXml = buildSheetXml(rows, [6, 20, 26, 26, 30], merges, { landscape: false });
    return await packMultiSheetXlsx([{ name: "DS_CoQuan_ChucVu", xml: sheetXml }]);
  }


  // =========================================================================
  // 13. XUẤT EXCEL TỔNG HỢP KHẢO SÁT NHU CẦU 9 XÃ & DOANH NGHIỆP (BƯỚC 1 • NĐ 30)
  // =========================================================================
  async function buildStyledSurveySummaryXlsx(settings, yearLabel, surveys = [], outsideList = []) {
    const s = settings || {};
    const coQuan = String(s.coQuanChuQuan || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const donVi = String(s.tenDonVi || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").toUpperCase();
    const diaDanh = s.diaDanhKy || "Hoài Ân";
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = String(now.getFullYear());
    const dateLine = `${diaDanh}, ngày ${dd} tháng ${mm} năm ${yyyy}`;
    const list = Array.isArray(surveys) ? surveys : [];
    const outSet = new Set(Array.isArray(outsideList) ? outsideList : []);
    const totalHv = list.reduce((a, x) => a + Number(x.soNguoiHoc || 0), 0);

    const rows = [
      { r: 1, h: 19, cells: [{ c: 0, v: coQuan, s: 1 }, { c: 4, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: donVi, s: 3 }, { c: 4, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 3, h: 8,  cells: [] },
      { r: 4, h: 24, cells: [{ c: 0, v: "BẢNG TỔNG HỢP KHẢO SÁT NHU CẦU HỌC NGHỀ VÀ SỬ DỤNG LAO ĐỘNG (9 XÃ)", s: 4 }] },
      { r: 5, h: 19, cells: [{ c: 0, v: `Năm học ${yearLabel || "2026 - 2027"} • Chuẩn Luật 124/2025, TT 79/2026 & NĐ 338/2025 • Xuất ngày ${dd}/${mm}/${yyyy}`, s: 5 }] },
      { r: 6, h: 8,  cells: [] },
      { r: 7, h: 30, cells: [
        { c: 0, v: "STT", s: 15 },
        { c: 1, v: "Địa bàn Xã", s: 15 },
        { c: 2, v: "Ngành, nghề khảo sát (TT 77)", s: 15 },
        { c: 3, v: "Nhu cầu (HV)", s: 15 },
        { c: 4, v: "Đơn vị tuyển dụng / Bao tiêu đầu ra", s: 16 },
        { c: 5, v: "Cam kết việc làm", s: 16 },
        { c: 6, v: "Danh mục hỗ trợ tỉnh", s: 18 },
        { c: 7, v: "Đề xuất kỳ tới", s: 18 }
      ] }
    ];

    list.forEach((sv, idx) => {
      const isOut = outSet.has(sv.tenNgheVN);
      rows.push({
        r: 8 + idx,
        h: 22,
        cells: [
          { c: 0, v: idx + 1, t: "n", s: 8 },
          { c: 1, v: sv.commune || "", s: 9 },
          { c: 2, v: sv.tenNgheVN || "", s: 9 },
          { c: 3, v: Number(sv.soNguoiHoc || 0), t: "n", s: 8 },
          { c: 4, v: sv.donViBaoTieu || "", s: 9 },
          { c: 5, v: sv.camKetDauRa || "", s: 9 },
          { c: 6, v: isOut ? "Ngoài DM tỉnh (Chưa dùng KP)" : "Trong DM hỗ trợ tỉnh", s: 8 },
          { c: 7, v: sv.trangThai === "loai_bo" ? "Loại khỏi KH" : "Đưa vào KH mở lớp", s: 8 }
        ]
      });
    });

    const sumRow = 8 + list.length;
    rows.push({
      r: sumRow,
      h: 22,
      cells: [
        { c: 0, v: `Tổng cộng: ${list.length} phiếu khảo sát`, s: 11 },
        { c: 1, v: "", s: 11 }, { c: 2, v: "", s: 11 },
        { c: 3, v: totalHv, t: "n", s: 11 },
        { c: 4, v: `Cập nhật phản hồi vòng lặp Bước 10 → Bước 1`, s: 19 },
        { c: 5, v: "", s: 19 }, { c: 6, v: "", s: 19 }, { c: 7, v: "", s: 19 }
      ]
    });
    rows.push({ r: sumRow + 2, h: 19, cells: [{ c: 0, v: "", s: 1 }, { c: 5, v: dateLine, s: 5 }] });
    rows.push({ r: sumRow + 3, h: 20, cells: [{ c: 0, v: "BAN TUYỂN SINH / NGƯỜI LẬP", s: 2 }, { c: 5, v: String(s.chucVuGiamDoc || "GIÁM ĐỐC").toUpperCase(), s: 2 }] });
    rows.push({ r: sumRow + 7, h: 20, cells: [{ c: 0, v: s.toTruongVPGV || s.supportAdminName || "", s: 2 }, { c: 5, v: s.giamDoc || "", s: 2 }] });

    const merges = [
      "A1:D1", "E1:H1", "A2:D2", "E2:H2", "A4:H4", "A5:H5",
      `A${sumRow}:C${sumRow}`, `E${sumRow}:H${sumRow}`,
      `A${sumRow + 2}:D${sumRow + 2}`, `F${sumRow + 2}:H${sumRow + 2}`,
      `A${sumRow + 3}:D${sumRow + 3}`, `F${sumRow + 3}:H${sumRow + 3}`,
      `A${sumRow + 7}:D${sumRow + 7}`, `F${sumRow + 7}:H${sumRow + 7}`
    ];
    const sheetXml = buildSheetXml(rows, [6, 17, 28, 12, 26, 22, 22, 18], merges, { landscape: true });
    return await packMultiSheetXlsx([{ name: "KhaoSat_9Xa_B1", xml: sheetXml }]);
  }

  // =========================================================================
  // 14. XUẤT EXCEL SỔ THEO DÕI VIỆC LÀM SAU ĐÀO TẠO 3–6 THÁNG (BƯỚC 10 • NĐ 30)
  // =========================================================================
  async function buildStyledEmploymentTrackingXlsx(settings, yearLabel, lop, empRows = [], stats = {}) {
    const s = settings || {};
    const coQuan = String(s.coQuanChuQuan || "SỞ GIÁO DỤC VÀ ĐÀO TẠO GIA LAI").toUpperCase();
    const donVi = String(s.tenDonVi || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").toUpperCase();
    const diaDanh = s.diaDanhKy || "Hoài Ân";
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = String(now.getFullYear());
    const dateLine = `${diaDanh}, ngày ${dd} tháng ${mm} năm ${yyyy}`;
    const list = Array.isArray(empRows) ? empRows : [];
    const pct = Number(stats.pct || 0);
    const haveJob = Number(stats.haveJob || 0);

    const rows = [
      { r: 1, h: 19, cells: [{ c: 0, v: coQuan, s: 1 }, { c: 4, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: donVi, s: 3 }, { c: 4, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 3, h: 8,  cells: [] },
      { r: 4, h: 24, cells: [{ c: 0, v: `SỔ THEO DÕI VIỆC LÀM SAU ĐÀO TẠO (3–6 THÁNG) — LỚP ${String((lop && lop.maLop) || "").toUpperCase()}`, s: 4 }] },
      { r: 5, h: 19, cells: [{ c: 0, v: `Nghề: ${(lop && lop.tenNgheVN) || ""} • Năm học ${yearLabel || "2026 - 2027"} • Đề án 3123 & KH 272 Gia Lai (KPI ≥ 85%)`, s: 5 }] },
      { r: 6, h: 8,  cells: [] },
      { r: 7, h: 30, cells: [
        { c: 0, v: "STT", s: 15 },
        { c: 1, v: "Họ và tên học viên", s: 15 },
        { c: 2, v: "Số CCCD", s: 15 },
        { c: 3, v: "Diện NĐ 338", s: 15 },
        { c: 4, v: "Tình trạng việc làm", s: 16 },
        { c: 5, v: "Nơi làm việc / Mô hình sản xuất", s: 16 },
        { c: 6, v: "Thu nhập / Ghi chú", s: 18 },
        { c: 7, v: "Ngày cập nhật", s: 18 }
      ] }
    ];

    list.forEach((r, idx) => {
      rows.push({
        r: 8 + idx,
        h: 22,
        cells: [
          { c: 0, v: idx + 1, t: "n", s: 8 },
          { c: 1, v: r.hoTen || "", s: 9 },
          { c: 2, v: r.cccd || "", s: 8 },
          { c: 3, v: r.nhomHoTro || "LĐNT", s: 8 },
          { c: 4, v: r.statusLabel || "", s: 9 },
          { c: 5, v: r.noiLamViec || "", s: 9 },
          { c: 6, v: r.thuNhap || "", s: 9 },
          { c: 7, v: r.ngayCapNhat || `${dd}/${mm}/${yyyy}`, s: 8 }
        ]
      });
    });

    const sumRow = 8 + list.length;
    rows.push({
      r: sumRow,
      h: 22,
      cells: [
        { c: 0, v: `Tổng kết KPI Đề án 3123 Gia Lai: ${haveJob}/${list.length} HV có việc làm / tăng thu nhập (${pct}% — ${pct >= 85 ? "ĐẠT KPI ≥ 85%" : "CHƯA ĐẠT KPI 85%"})`, s: 19 },
        { c: 1, v: "", s: 19 }, { c: 2, v: "", s: 19 }, { c: 3, v: "", s: 19 },
        { c: 4, v: "", s: 19 }, { c: 5, v: "", s: 19 }, { c: 6, v: "", s: 19 }, { c: 7, v: "", s: 19 }
      ]
    });
    rows.push({ r: sumRow + 2, h: 19, cells: [{ c: 0, v: "", s: 1 }, { c: 5, v: dateLine, s: 5 }] });
    rows.push({ r: sumRow + 3, h: 20, cells: [{ c: 0, v: "GIÁO VỤ / NGƯỜI THEO DÕI", s: 2 }, { c: 5, v: String(s.chucVuGiamDoc || "GIÁM ĐỐC").toUpperCase(), s: 2 }] });
    rows.push({ r: sumRow + 7, h: 20, cells: [{ c: 0, v: s.toTruongVPGV || s.supportAdminName || "", s: 2 }, { c: 5, v: s.giamDoc || "", s: 2 }] });

    const merges = [
      "A1:D1", "E1:H1", "A2:D2", "E2:H2", "A4:H4", "A5:H5",
      `A${sumRow}:H${sumRow}`,
      `A${sumRow + 2}:D${sumRow + 2}`, `F${sumRow + 2}:H${sumRow + 2}`,
      `A${sumRow + 3}:D${sumRow + 3}`, `F${sumRow + 3}:H${sumRow + 3}`,
      `A${sumRow + 7}:D${sumRow + 7}`, `F${sumRow + 7}:H${sumRow + 7}`
    ];
    const sheetXml = buildSheetXml(rows, [6, 24, 15, 13, 24, 28, 20, 14], merges, { landscape: true });
    return await packMultiSheetXlsx([{ name: "TheoDoi_ViecLam_B10", xml: sheetXml }]);
  }


  async function buildStyledCenterDossierTemplateXlsx(settings, lop, students = []) {
    const s = settings || {};
    const coQuan = String(s.coQuanChuQuan || "SỞ GIÁO DỤC VÀ ĐÀO TẠO TỈNH GIA LAI").toUpperCase();
    const donVi = String(s.tenDonVi || "TRUNG TÂM GDNN - GDTX HOÀI ÂN").toUpperCase();
    const l = lop || {};
    const dm = l.docMeta || {};
    const gn = (k, fb) => (dm[k] && dm[k].soVB) || fb || "";
    const gd = (k, fb) => (dm[k] && dm[k].ngayKy) || fb || "";
    const datCnt = (students || []).filter(st => window.GDNN_WORKFLOW ? window.GDNN_WORKFLOW.calcStudentCourseResult(st).dat : true).length;

    const rows = [
      { r: 1, h: 20, cells: [{ c: 0, v: coQuan, s: 1 }, { c: 3, v: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", s: 2 }] },
      { r: 2, h: 20, cells: [{ c: 0, v: donVi, s: 3 }, { c: 3, v: "Độc lập - Tự do - Hạnh phúc", s: 3 }] },
      { r: 3, h: 8,  cells: [] },
      { r: 4, h: 26, cells: [{ c: 0, v: `MẪU KHAI BÁO THÔNG SỐ HỒ SƠ MỞ LỚP & KẾT THÚC LỚP — ${String(l.maLop || "LỚP NGHỀ").toUpperCase()}`, s: 4 }] },
      { r: 5, h: 20, cells: [{ c: 0, v: `Nghề: ${l.tenNgheVN || ""} • Chỉ cần nhập/sửa cột [D] (tô màu vàng nhạt), GIỮ NGUYÊN cột [B] Mã trường rồi bấm 'Tải lên Excel' trên web!`, s: 5 }] },
      { r: 6, h: 8,  cells: [] },
      { r: 7, h: 28, cells: [
        { c: 0, v: "TT", s: 15 },
        { c: 1, v: "Mã trường\n(KHÔNG SỬA)", s: 15 },
        { c: 2, v: "Nội dung thông số (Xếp đúng thứ tự biểu mẫu trên Web)", s: 15 },
        { c: 3, v: "GIÁ TRỊ KHAI BÁO\n(Nhập / Sửa tại cột này)", s: 18 },
        { c: 4, v: "Định dạng mẫu & Bộ phận liên quan nhận dữ liệu", s: 15 }
      ] }
    ];

    const spec = [
      { sec: "PHẦN 0. THÔNG TIN CHUNG CỦA LỚP (ĐỒNG BỘ CẢ 7 MẪU MỞ LỚP & 5 MẪU KẾT THÚC)", style: 15 },
      { k: "ngayKhaiGiang",  lbl: "Ngày khai giảng",                   v: l.ngayKhaiGiang || "",            note: "YYYY-MM-DD hoặc DD/MM/YYYY • Giáo viên, Ban TS, Giáo vụ, Kế toán" },
      { k: "ngayBeGiang",    lbl: "Ngày bế giảng",                     v: l.ngayBeGiang || "",              note: "YYYY-MM-DD hoặc DD/MM/YYYY • Giáo viên, Giáo vụ, Kế toán" },
      { k: "diaDiem",        lbl: "Địa điểm đào tạo",                  v: l.diaDiem || "",                  note: "VD: Xã An Lão, tỉnh Gia Lai • Toàn bộ các bộ phận" },
      { k: "giaoVienCN",     lbl: "Giáo viên chủ nhiệm",               v: l.giaoVienCN || "",               note: "Họ và tên đầy đủ • Giáo viên, Tổ CM, Ban GĐ" },

      { sec: "PHẦN 1. TRÌNH TỰ HỒ SƠ MỞ LỚP (7 BIỂU MẪU NĐ 30 — XẾP THỨ TỰ a → e)", style: 16 },
      { k: "so_hdts",        lbl: "a. Số QĐ Thành lập Hội đồng Tuyển sinh (Mẫu 1)",          v: gn("qd_hdts", l.soQDHoiDongTS || "....../QĐ-TTGDNN-GDTX"), note: "VD: 120/QĐ-TTGDNN-GDTX • Ban Tuyển sinh, Ban GĐ" },
      { k: "dt_hdts",        lbl: "a. Ngày ký QĐ Thành lập HĐ Tuyển sinh",                   v: gd("qd_hdts", l.ngayQDHoiDongTS),                          note: "DD/MM/YYYY (VD: 01/10/2026) • Ban Tuyển sinh" },
      { k: "dt_bbxt",        lbl: "b. Ngày họp Biên bản Xét tuyển học viên (Mẫu 1b)",        v: gd("bb_xettuyen", l.ngayBienBanXetTuyen),                  note: "DD/MM/YYYY (VD: 03/10/2026) • Ban Tuyển sinh" },
      { k: "gio_bbxt",       lbl: "b. Giờ họp Biên bản Xét tuyển",                           v: (dm.bb_xettuyen && dm.bb_xettuyen.gioHop) || l.gioBienBanXetTuyen || "09h30", note: "VD: 09h30 • Ban Tuyển sinh" },
      { k: "so_molop",       lbl: "c. Số QĐ Mở lớp, Ban Quản lý & Phân công GV (Mẫu 2)",     v: gn("qd_molop", l.soQDMoLop || "....../QĐ-TTGDNN-GDTX"),     note: "VD: 125/QĐ-TTGDNN-GDTX • Giáo viên, Giáo vụ, Kế toán" },
      { k: "dt_molop",       lbl: "c. Ngày ký QĐ Mở lớp",                                    v: gd("qd_molop", l.ngayQDMoLop),                             note: "DD/MM/YYYY (VD: 04/10/2026) • Giáo viên, Kế toán" },
      { k: "so_khdt",        lbl: "d. Số Kế hoạch Đào tạo nghề 4 phần (Mẫu 3)",              v: gn("kh_daotao", l.soKeHoach || "....../KH-TTGDNN-GDTX"),   note: "VD: 88/KH-TTGDNN-GDTX • Giáo viên, Tổ CM" },
      { k: "dt_khdt",        lbl: "d. Ngày ký Kế hoạch Đào tạo nghề",                        v: gd("kh_daotao", l.ngayKeHoach),                            note: "DD/MM/YYYY (VD: 04/10/2026) • Giáo viên, Tổ CM" },
      { k: "dt_tkb",         lbl: "e. Ngày ký Thời khóa biểu lớp học (Mẫu 4)",               v: gd("tkb_lop", l.ngayTKB),                                  note: "DD/MM/YYYY (VD: 05/10/2026) • Giáo viên, Giáo vụ" },
      { k: "dt_dstt",        lbl: "e. Ngày ký DS Trúng tuyển & Chương trình nghề (Mẫu 0,5)", v: gd("ds_trungtuyen", l.ngayDSTrungTuyen),                  note: "DD/MM/YYYY (VD: 04/10/2026) • Ban Tuyển sinh, Giáo viên" },

      { sec: `PHẦN 2. TRÌNH TỰ HỒ SƠ KẾT THÚC (5 MẪU) & CẤP CHỨNG CHỈ (KHỚP ${datCnt} HV ĐẠT TN — a → e)`, style: 17 },
      { k: "so_qd171",       lbl: "a. Số QĐ 171 — Thành lập Hội đồng Xét tốt nghiệp (Mẫu 1)", v: gn("qd_hdtn", l.soQDHoiDongTN || "171/QĐ-TTGDNN-GDTX"),  note: "VD: 171/QĐ-TTGDNN-GDTX • Giáo vụ, Ban GĐ" },
      { k: "dt_qd171",       lbl: "a. Ngày ký QĐ 171",                                        v: gd("qd_hdtn", l.ngayQDHoiDongTN),                          note: "DD/MM/YYYY (VD: 24/12/2026) • Giáo vụ" },
      { k: "dt_bbtn",        lbl: "b. Ngày họp Biên bản Xét công nhận tốt nghiệp (Mẫu 2)",    v: gd("bb_xettn", l.ngayBienBanXetTN),                        note: "DD/MM/YYYY (VD: 25/12/2026) • Giáo vụ, Giáo viên" },
      { k: "gio_bbtn_start", lbl: "b. Giờ bắt đầu họp Xét tốt nghiệp",                        v: (dm.bb_xettn && dm.bb_xettn.gioHop) || l.gioBienBanXetTN || "09h00", note: "VD: 09h00 • Giáo vụ" },
      { k: "gio_bbtn_end",   lbl: "b. Giờ kết thúc họp Xét tốt nghiệp",                       v: (dm.bb_xettn && dm.bb_xettn.gioKetThuc) || l.gioKetThucBienBanXetTN || "09h45", note: "VD: 09h45 • Giáo vụ" },
      { k: "so_qd172",       lbl: "c. Số QĐ 172 — Công nhận Tốt nghiệp & Cấp CC (Mẫu 3)",     v: gn("qd_cntn", l.soQDCongNhanTN || "172/QĐ-TTGDNN-GDTX"), note: "VD: 172/QĐ-TTGDNN-GDTX • Giáo vụ (In Bằng), Kế toán" },
      { k: "dt_qd172",       lbl: "c. Ngày ký QĐ 172",                                        v: gd("qd_cntn", l.ngayQDCongNhanTN),                         note: "DD/MM/YYYY (VD: 25/12/2026) • Giáo vụ (In Bằng)" },
      { k: "so_bc239",       lbl: "d. Số Báo cáo 239 Kết thúc / KH Bế giảng (Mẫu 4, 5)",      v: gn("bc_ketthuc", l.soBaoCaoKetThuc || "239/BC-TTGDNN-GDTX"), note: "VD: 239/BC-TTGDNN-GDTX • Ban GĐ, Kế toán" },
      { k: "dt_bc239",       lbl: "d. Ngày ký Báo cáo 239 & DS Tiền ăn",                      v: gd("bc_ketthuc", l.ngayBaoCaoKetThuc),                     note: "DD/MM/YYYY (VD: 26/12/2026) • Kế toán, Ban GĐ" },
      { k: "book_pref",      lbl: "e. Tiền tố Số vào sổ cấp Chứng chỉ",                       v: l.certBookPrefix !== undefined ? l.certBookPrefix : `${(l.ngayBeGiang || "2026").slice(0, 4)}/`, note: "VD: 2026/ hoặc 2027/ • Giáo vụ (SOCCC)" },
      { k: "book_start",     lbl: "e. Số vào sổ (Bắt đầu từ số)",                             v: Number(l.certBookStart || 1),                             note: "Nhập số nguyên dương (VD: 1) • Giáo vụ (SOCCC)" },
      { k: "code_pref",      lbl: "e. Tiền tố Số hiệu Chứng chỉ",                             v: l.certCodePrefix !== undefined ? l.certCodePrefix : "SC ", note: "VD: SC  hoặc SC26 • Giáo vụ (In Bằng)" },
      { k: "code_start",     lbl: "e. Số hiệu Chứng chỉ (Bắt đầu từ số)",                     v: Number(l.certCodeStart || 1),                             note: "Nhập số nguyên dương (VD: 1 hoặc 301) • Giáo vụ (In Bằng)" }
    ];

    const merges = ["A1:C1", "D1:E1", "A2:C2", "D2:E2", "A4:E4", "A5:E5"];
    let rIdx = 8;
    let stt = 1;
    spec.forEach(item => {
      if (item.sec) {
        rows.push({
          r: rIdx, h: 24,
          cells: [
            { c: 0, v: item.sec, s: item.style },
            { c: 1, v: "", s: item.style }, { c: 2, v: "", s: item.style },
            { c: 3, v: "", s: item.style }, { c: 4, v: "", s: item.style }
          ]
        });
        merges.push(`A${rIdx}:E${rIdx}`);
        rIdx++;
      } else {
        rows.push({
          r: rIdx, h: 23,
          cells: [
            { c: 0, v: stt++, t: "n", s: 8 },
            { c: 1, v: item.k, s: 19 },
            { c: 2, v: item.lbl, s: 9 },
            { c: 3, v: item.v === undefined || item.v === null ? "" : item.v, t: typeof item.v === "number" ? "n" : "s", s: 18 },
            { c: 4, v: item.note, s: 9 }
          ]
        });
        rIdx++;
      }
    });

    rows.push({
      r: rIdx + 1, h: 22,
      cells: [{ c: 0, v: "Lưu ý: Sau khi điền xong, bấm Lưu trong Excel → quay lại mục Hồ sơ Trung tâm → bấm '📤 Tải lên Excel' và '🚀 Lưu cuối cùng & Kết chuyển các bộ phận liên quan'!", s: 6 }]
    });
    merges.push(`A${rIdx + 1}:E${rIdx + 1}`);

    const sheetXml = buildSheetXml(rows, [6, 18, 44, 28, 42], merges, { landscape: true });
    return await packMultiSheetXlsx([{ name: "ThongSo_MoLop_KetThuc", xml: sheetXml }]);
  }

  return {
    buildStyledCenterDossierTemplateXlsx,
    buildNativeExamDocx,
    buildNativeCertsDocx,
    buildStyledMasterClassFormXlsx,
    buildStyledQuotaTemplateXlsx,
    buildStyledMealAllowanceXlsx,
    buildExamBankTemplateXlsx,
    parseUploadedExamFile,
    buildStyledBudget2026Xlsx,
    buildStyledGrades11SheetsXlsx,
    buildStyledVppXlsx,
    buildStyledAdmittedListXlsx,
    buildStyledStudyTimeTrackingXlsx,
    buildStyledUserAccountsXlsx,
    buildStyledStaffDirectoryXlsx,
    buildStyledUnitPositionsXlsx,
    buildStyledSurveySummaryXlsx,
    buildStyledEmploymentTrackingXlsx
  };
})();
