// Bộ sinh biểu mẫu hành chính & chuyên môn GDNN chuẩn 100% theo mẫu gốc Trung tâm GDNN-GDTX Hoài Ân (v2.1.0)
// Giữ nguyên tuyệt đối cấu trúc, thể thức văn bản NĐ 30/2020/NĐ-CP, lời văn, bảng biểu, dòng chấm & khối ký duyệt từ mẫu đầu vào.
window.GDNN_DOCS = (function () {
  const esc = (s) => String(s === null || s === undefined ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function wrapWordDoc(bodyHtml, landscape = false, margins = null) {
    const mSpec = margins || (landscape
      ? "size: 29.7cm 21.0cm; mso-page-orientation: landscape; margin: 1.2cm 1.2cm 1.2cm 1.8cm;"
      : "size: 21.0cm 29.7cm; mso-page-orientation: portrait; margin: 1.8cm 1.5cm 1.8cm 2.2cm;");
    const wordReadyBody = String(bodyHtml || "")
      .replace(/<div\s+class="page-break"\s*><\/div>/gi, '<br clear="all" style="mso-special-character:line-break;page-break-before:always" />')
      .replace(/<div\s+class="page-break">/gi, '<br clear="all" style="mso-special-character:line-break;page-break-before:always" /><div>');

    // Tách toàn bộ ảnh data:image/...;base64,... thành phần đính kèm MHTML chuẩn Microsoft Word
    // -> Khắc phục TRIỆT ĐỂ lỗi ô vuông [x] đỏ khi mở file .doc trên Microsoft Word (Office 2007-365)!
    const mediaParts = [];
    const seenMap = new Map();
    const bodyWithMediaRefs = wordReadyBody.replace(
      /src="data:image\/(png|jpeg|jpg|gif);base64,([A-Za-z0-9+/=\r\n]+)"/gi,
      (full, extRaw, b64Raw) => {
        const mime = extRaw.toLowerCase() === "jpg" ? "image/jpeg" : `image/${extRaw.toLowerCase()}`;
        const ext = extRaw.toLowerCase() === "jpeg" ? "jpg" : extRaw.toLowerCase();
        const b64Clean = b64Raw.replace(/\s+/g, "");
        if (seenMap.has(b64Clean)) return `src="${seenMap.get(b64Clean)}"`;
        const idx = mediaParts.length + 1;
        const loc = `file:///C:/gdnn_media/img_${idx}.${ext}`;
        seenMap.set(b64Clean, loc);
        mediaParts.push({ loc, mime, b64: b64Clean });
        return `src="${loc}"`;
      }
    );

    const htmlDoc = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8" />
<!--[if gte mso 9]><xml>
 <w:WordDocument>
  <w:View>Print</w:View>
  <w:Zoom>100</w:Zoom>
  <w:DoNotOptimizeForBrowser/>
 </w:WordDocument>
</xml><![endif]-->
<style>
  @page Section1 { ${mSpec} }
  div.Section1 { page: Section1; font-family: "Times New Roman", Times, serif; font-size: 13pt; line-height: 1.32; color: #000000; }
  p { margin: 2.5pt 0; font-family: "Times New Roman", Times, serif; font-size: 13pt; }
  table { width: 100%; border-collapse: collapse; font-family: "Times New Roman", Times, serif; font-size: 11.5pt; color: #000000; }
  th, td { border: 0.75pt solid #000000; padding: 3.5pt 4.5pt; vertical-align: middle; font-family: "Times New Roman", Times, serif; }
  table.no-border, table.no-border td, table.no-border th { border: none !important; padding: 2pt 4pt; vertical-align: top; }
  h1, h2, h3 { text-align: center; margin: 4pt 0; font-family: "Times New Roman", Times, serif; }
  .page-break { page-break-before: always; break-before: page; }
  .indent { text-indent: 1.0cm; text-align: justify; }
</style></head><body><div class="Section1">${bodyWithMediaRefs}</div></body></html>`;

    if (mediaParts.length === 0) return htmlDoc;

    // Đóng gói MHTML (Single File Web Page) để Microsoft Word hiển thị 100% ảnh chữ ký & ảnh bìa!
    const boundary = "----=_NextPart_QLGDNN_2026";
    const chunk76 = (s) => s.replace(/.{1,76}/g, "$&\r\n");
    const utf8ToB64 = (str) => {
      if (typeof Buffer !== "undefined") return Buffer.from(str, "utf8").toString("base64");
      const bytes = new TextEncoder().encode(str);
      let bin = "";
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin);
    };
    const parts = [
      `MIME-Version: 1.0`,
      `Content-Type: multipart/related; boundary="${boundary}"`,
      ``,
      `--${boundary}`,
      `Content-Location: file:///C:/gdnn_media/document.htm`,
      `Content-Transfer-Encoding: base64`,
      `Content-Type: text/html; charset="utf-8"`,
      ``,
      chunk76(utf8ToB64(htmlDoc))
    ];
    for (const mp of mediaParts) {
      parts.push(
        `--${boundary}`,
        `Content-Location: ${mp.loc}`,
        `Content-Transfer-Encoding: base64`,
        `Content-Type: ${mp.mime}`,
        ``,
        chunk76(mp.b64)
      );
    }
    parts.push(`--${boundary}--`, ``);
    return parts.join("\r\n");
  }

  function exportAsWord(htmlBody, fileName, landscape = false) {
    const doc = wrapWordDoc(htmlBody, landscape);
    const isMhtml = doc.startsWith("MIME-Version:");
    const blob = new Blob(isMhtml ? [doc] : ["\ufeff", doc], { type: "application/msword" });
    window.GDNN_CERT.downloadBlob(blob, fileName.endsWith(".doc") ? fileName : fileName + ".doc");
  }

  function printHtmlDocument(htmlBody, landscape = false) {
    // Dùng @page margin: 0 để trình duyệt Chrome/Edge/Cốc Cốc TẮT HOÀN TOÀN tiêu đề phần mềm, ngày giờ & đường dẫn file:///
    // đồng thời tạo lề in chuẩn Nghị định 30 trên MỌI trang bằng khung thead/tfoot tàng hình!
    const styleEl = document.getElementById("dynamic-page-style");
    if (styleEl) {
      styleEl.textContent = landscape
        ? "@page { size: A4 landscape; margin: 0 !important; }"
        : "@page { size: A4 portrait; margin: 0 !important; }";
    }
    const padLR = landscape ? "0 14mm 0 18mm" : "0 15mm 0 25mm";
    const topH = landscape ? "14mm" : "18mm";
    const botH = landscape ? "14mm" : "16mm";
    const host = document.getElementById("print-stage");
    host.innerHTML = `
      <table class="print-margin-frame" style="width:100%;border-collapse:collapse;border:none;">
        <thead><tr><td style="height:${topH};border:none !important;padding:0;"></td></tr></thead>
        <tbody><tr><td style="border:none !important;padding:${padLR};vertical-align:top;">
          <div class="print-doc-sheet">${htmlBody}</div>
        </td></tr></tbody>
        <tfoot><tr><td style="height:${botH};border:none !important;padding:0;"></td></tr></tfoot>
      </table>`;

    const savedTitle = document.title;
    document.title = "\u00A0";
    const restoreTitle = () => {
      document.title = savedTitle;
      window.removeEventListener("afterprint", restoreTitle);
    };
    window.addEventListener("afterprint", restoreTitle);
    window.print();
    setTimeout(restoreTitle, 1200);
  }

  function quocHieuCenter() {
    return `
      <div style="text-align:center;font-weight:bold;font-size:13pt;line-height:1.25;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
      <div style="text-align:center;font-weight:bold;font-size:13.5pt;line-height:1.25;">Độc lập - Tự do - Hạnh phúc</div>
      <div style="width:170px;border-bottom:1pt solid #000;margin:2pt auto 10pt auto;"></div>`;
  }

  const SIG_GAP_4 = `<p style="margin:0;line-height:1.15;">&nbsp;</p><p style="margin:0;line-height:1.15;">&nbsp;</p><p style="margin:0;line-height:1.15;">&nbsp;</p><p style="margin:0;line-height:1.15;">&nbsp;</p>`;

  function compactUnitName(name) {
    return String(name || "TRUNG TÂM GDNN-GDTX HOÀI ÂN").replace(/\s*-\s*/g, "-").replace(/\s+/g, " ").trim();
  }

  function fmtDateVN(val) {
    const raw = String(val || "").trim();
    if (!raw) return "....../....../2026";
    if (window.GDNN_CERT && typeof window.GDNN_CERT.formatDateVN === "function") {
      const f = window.GDNN_CERT.formatDateVN(raw);
      if (f) return f;
    }
    const mIso = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (mIso) return `${mIso[3].padStart(2, "0")}/${mIso[2].padStart(2, "0")}/${mIso[1]}`;
    return raw;
  }

  function parseDatePartsVN(val) {
    const raw = String(val || "").trim();
    if (!raw) return null;
    if (window.GDNN_CERT && typeof window.GDNN_CERT.parseDateFlexible === "function") {
      const p = window.GDNN_CERT.parseDateFlexible(raw);
      if (p && p.d && p.m && p.y) return { d: String(p.d).padStart(2, "0"), m: String(p.m).padStart(2, "0"), y: String(p.y) };
    }
    const mIso = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (mIso) return { d: mIso[3].padStart(2, "0"), m: mIso[2].padStart(2, "0"), y: mIso[1] };
    const mVn = raw.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (mVn) return { d: mVn[1].padStart(2, "0"), m: mVn[2].padStart(2, "0"), y: mVn[3] };
    return null;
  }

  function buildDateLine(settings, dateVal, fallbackMonth = "......", fallbackYear = "2026") {
    const place = esc((settings && settings.diaDanhKy) || "Hoài Ân");
    const p = parseDatePartsVN(dateVal);
    if (p) return `${place}, ngày ${p.d} tháng ${p.m} năm ${p.y}`;
    return `${place}, ngày ...... tháng ${esc(String(fallbackMonth || "......"))} năm ${esc(String(fallbackYear || "2026"))}`;
  }

  function getDocDateVal(lop, key, fallbackVal = "") {
    if (!lop) return fallbackVal || "";
    const dm = (lop.docMeta && lop.docMeta[key]) || {};
    return dm.ngayKy || fallbackVal || "";
  }

  function headerND30(settings, docNo = "", dateLine = "") {
    const dLine = dateLine || `${esc(settings.diaDanhKy || "Hoài Ân")}, ngày ...... tháng ...... năm 2026`;
    const unitClean = compactUnitName(settings.tenDonVi);
    return `<table class="no-border" style="width:100%;table-layout:fixed;margin-bottom:8pt;">
      <colgroup><col style="width:47%;"/><col style="width:53%;"/></colgroup>
      <tr>
        <td style="width:47%;text-align:center;vertical-align:top;padding:2pt;">
          <div style="font-size:11.5pt;font-weight:normal;white-space:nowrap;">${esc(settings.coQuanChuQuan)}</div>
          <div style="font-size:11.5pt;font-weight:bold;white-space:nowrap;"><u>${esc(unitClean)}</u></div>
          ${docNo ? `<div style="font-size:12pt;margin-top:4pt;">Số: ${esc(docNo)}</div>` : ""}
        </td>
        <td style="width:53%;text-align:center;vertical-align:top;padding:2pt;">
          <div style="font-size:11.5pt;font-weight:bold;white-space:nowrap;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
          <div style="font-size:12.5pt;font-weight:bold;white-space:nowrap;"><u>Độc lập - Tự do - Hạnh phúc</u></div>
          <div style="font-style:italic;font-size:12pt;margin-top:4pt;">${dLine}</div>
        </td>
      </tr>
    </table>`;
  }

  function parseDobParts(dob) {
    const p = window.GDNN_CERT.parseDateFlexible(dob);
    if (!p) return { d: "......", m: "......", y: ".........." };
    return { d: window.GDNN_CERT.pad2(p.d), m: window.GDNN_CERT.pad2(p.m), y: String(p.y) };
  }

  // =========================================================================
  // 1. BỘ HỒ SƠ ĐĂNG KÝ HỌC NGHỀ — KHỚP 100% 6 FILE MẪU GỐC (0 -> 1/1.1 -> 2 -> 3 -> 4)
  // =========================================================================
  function build14PolicyTable(hv, isBlank) {
    const groups = [
      { nhom: "Đối tượng 1", items: ["Người tàn tật"] },
      { nhom: "Đối tượng 2", items: [
        "Người thuộc hộ đồng bào dân tộc thiểu số nghèo",
        "Người dân tộc Kinh thuộc hộ nghèo ở các xã, thôn, bản đặc biệt khó khăn"
      ]},
      { nhom: "Đối tượng 3", items: [
        "Người thuộc diện được hưởng chính sách ưu đãi người có công với cách mạng",
        "Người dân tộc thiểu số",
        "Người thuộc hộ nghèo",
        "Người thuộc hộ gia đình bị thu hồi đất nông nghiệp, đất kinh doanh",
        "Lao động nữ bị mất việc làm",
        "Ngư dân"
      ]},
      { nhom: "Đối tượng 4", items: [
        "Người thuộc hộ cận nghèo",
        "Người thuộc hộ mới thoát nghèo trong 36 tháng",
        "Người lao động có thu nhập thấp"
      ]},
      { nhom: "Đối tượng 5", items: [
        "Người học là phụ nữ",
        "Đối tượng lao động nông thôn khác (hoàn thành nghĩa vụ quân sự, mãn hạn tù)"
      ]}
    ];

    const dtNorm = !isBlank && hv.doiTuong ? String(hv.doiTuong).toLowerCase() : "";
    const matchPolicy = (text) => {
      if (!dtNorm) return false;
      const t = text.toLowerCase();
      if (dtNorm.includes("thoát nghèo") && t.includes("thoát nghèo")) return true;
      if (dtNorm.includes("cận nghèo") && t.includes("cận nghèo")) return true;
      if (dtNorm.includes("thu nhập thấp") && t.includes("thu nhập thấp")) return true;
      if (dtNorm.includes("khuyết tật") || dtNorm.includes("tàn tật")) return t.includes("tàn tật");
      if (dtNorm.includes("hộ nghèo") && !dtNorm.includes("cận") && !dtNorm.includes("thoát")) {
        const isDtts = String(hv.danToc || "").toLowerCase() !== "kinh";
        return isDtts ? t.includes("đồng bào dân tộc thiểu số nghèo") : t === "người thuộc hộ nghèo";
      }
      if (dtNorm.includes("dân tộc") && t === "người dân tộc thiểu số") return true;
      if (dtNorm.includes("phụ nữ") && t === "người học là phụ nữ") return true;
      return false;
    };

    let rowsHtml = "";
    groups.forEach(g => {
      g.items.forEach((txt, idx) => {
        const tick = matchPolicy(txt) ? "☑" : "☐";
        rowsHtml += `<tr>
          ${idx === 0 ? `<td rowspan="${g.items.length}" style="width:22%;text-align:center;vertical-align:middle;font-weight:normal;">${esc(g.nhom)}</td>` : ""}
          <td style="width:7%;text-align:center;vertical-align:middle;font-size:13pt;padding:2pt;">${tick}</td>
          <td style="padding:3pt 6pt;vertical-align:middle;">${esc(txt)}</td>
        </tr>`;
      });
    });

    return `<table style="width:100%;border-collapse:collapse;font-size:11.5pt;margin:6pt 0;">
      <thead>
        <tr>
          <th style="width:22%;text-align:center;font-weight:bold;padding:4pt;">Nhóm đối tượng</th>
          <th colspan="2" style="text-align:center;font-weight:bold;padding:4pt;">Đối tượng cụ thể</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>`;
  }

  function renderRegistrationPack(settings, lop, hvOrNull, opts = {}) {
    const isBlank = !hvOrNull;
    const hv = hvOrNull || {};
    const tpl = settings.regFormTemplates || {};
    const formKey = opts.formKey || (opts.isTransfer ? "pack_transfer" : "pack_new");
    const isSingle = ["f0_huongdan", "f1_dondk", "f11_chuyendoi", "f2_syll", "f3_camket", "f4_trocap"].includes(formKey);
    const customMap = settings.customRegForms || {};
    if (isSingle && customMap[formKey]) {
      return customMap[formKey];
    }
    const includeCover = isSingle ? (formKey === "f0_huongdan") : (opts.includeCover !== false);
    const isTransfer = isSingle ? (formKey === "f11_chuyendoi") : (formKey === "pack_transfer" || !!opts.isTransfer);
    const showF1 = !isSingle || formKey === "f1_dondk" || formKey === "f11_chuyendoi";
    const showF2 = !isSingle || formKey === "f2_syll";
    const showF3 = !isSingle || formKey === "f3_camket";
    const showF4 = !isSingle || formKey === "f4_trocap";
    const fill = (val, dots) => (isBlank || !val) ? dots : `<b>${esc(val)}</b>`;
    const dobP = parseDobParts(isBlank ? "" : hv.ngaySinh);
    const pages = [];

    // -----------------------------------------------------------------------
    // TỜ 0: 0. Hướng dẫn lập hồ sơ.doc (đúng từng chữ mẫu gốc)
    // -----------------------------------------------------------------------
    if (includeCover) {
      pages.push(`
        <div style="padding:8pt 4pt;">
          <h2 style="font-size:15pt;font-weight:bold;text-transform:uppercase;margin:8pt 0 18pt 0;line-height:1.35;">
            THIẾT LẬP HỒ SƠ TUYỂN SINH VÀ BẤM HỒ SƠ<br/>THEO THỨ TỰ
          </h2>
          <div style="font-size:13pt;line-height:1.65;">
            <p class="indent">1. Đơn đăng ký học nghề hoặc Đơn xin học nghề lại để chuyển đổi nghề (theo mẫu).</p>
            <p class="indent">2. Sơ yếu lý lịch (theo mẫu).</p>
            <p class="indent">3. Cam kết giải quyết việc làm (theo mẫu).</p>
            <p class="indent">4. Đơn xin xác nhận để hưởng trợ cấp học nghề (theo mẫu).</p>
            <p class="indent">5. Bản phô tô (công chứng) Căn cước công dân (2 mặt).</p>
            <p class="indent">6. Bản phô tô (công chứng) một trong số các giấy tờ minh chứng đối tượng sau đây :</p>
            <p class="indent">- Sổ hộ nghèo hoặc cận nghèo hoặc xác nhận thoát nghèo trong vòng 36 tháng hoặc xác nhận hộ có thu nhập thấp;</p>
            <p class="indent">- Xác nhận thuộc diện chính sách ưu đãi người có công với cách mạng;</p>
            <p class="indent">- Xác nhận người khuyết tật;</p>
            <p class="indent">- Quyết định thu hồi đất nông nghiệp, đất kinh doanh;</p>
            <p class="indent">- Quyết định thôi việc (mất việc làm);</p>
            <p class="indent">- Quyết định xuất ngũ (hoàn thành nghĩa vụ quân sự);</p>
            <p class="indent">- Quyết định ra tù (mãn hạn tù), …</p>
          </div>
        </div>`);
    }

    // -----------------------------------------------------------------------
    // MẪU 1 (hoặc 1.1): 1. Đơn đăng ký học nghề.doc / 1.1. Đơn xin học nghề (chuyển đổi nghề).doc
    // -----------------------------------------------------------------------
    const jobChoices = [
      "Được doanh nghiệp, người sử dụng lao động ký hợp đồng lao động.",
      "Được doanh nghiệp, đơn vị bao tiêu sản phẩm",
      "Tự tạo việc làm",
      "Thành lập tổ hợp tác, HTX, doanh nghiệp",
      "Đi làm việc có thời hạn ở nước ngoài."
    ];
    const jobChoicesHtml = jobChoices.map((j, idx) => {
      const checked = !isBlank && ((idx === 2 && (!hv.viecLamSauKhoa || hv.viecLamSauKhoa.toLowerCase().includes("tự tạo"))) || (idx === 0 && String(hv.viecLamSauKhoa || "").toLowerCase().includes("doanh nghiệp")));
      return `<p style="margin:2pt 0 2pt 16pt;"><span style="font-size:14pt;margin-right:6pt;">${checked ? "☑" : "☐"}</span>${esc(j)}</p>`;
    }).join("");

    const canCuDon1 = tpl.canCuDonDK || "Quyết định 46/QĐ-TTg, ngày 28/9/2015 của Thủ tướng Chính phủ và Thông tư 152/TT-BTC ngày 17/10/2016 của Bộ Tài chính";

    const donBodyParagraph = isTransfer
      ? `<p class="indent">Tôi đã được hỗ trợ học nghề lần thứ ....., nghề: ................................................ Do (CSDN): ................................................................... đào tạo năm: ...................;</p>
         <p class="indent">Tuy nhiên, tôi chưa xin được việc làm. Nay tôi làm đơn này xin chuyển đổi để học nghề: ${fill(lop ? lop.tenNgheVN : "", "...............................................................")} do (CSDN): ${fill(tpl.tenTrungTam || "Trung tâm GDNN-GDTX Hoài Ân", "..........................................")} tổ chức đào tạo tại: ${fill(lop ? lop.diaDiem : "", ".....................................................................................")}</p>`
      : `<p class="indent">Tôi chưa được hỗ trợ học nghề theo chính sách của Quyết định 46/QĐ-TTg, ngày 28/9/2015 và Thông tư 152/TT-BTC ngày 17/10/2016; chưa được hỗ trợ học nghề theo các chính sách khác của Nhà nước. Nay tôi làm đơn đăng ký học nghề:</p>
         <p style="margin:3pt 0;">${fill(lop ? lop.tenNgheVN : "", ".......................................................................................")}; do ${esc(tpl.tenTrungTam || "Trung tâm GDNN-GDTX Hoài Ân")} tổ chức đào tạo tại: ${fill(lop ? lop.diaDiem : "", "...................................., xã/phường..........................., tỉnh Gia Lai.")}</p>`;

    if (showF1) pages.push(`
      <div class="${pages.length ? "page-break" : ""}">
        ${quocHieuCenter()}
        <h2 style="font-size:14pt;font-weight:bold;margin:6pt 0 2pt 0;">${isTransfer ? "ĐƠN XIN HỌC NGHỀ" : "ĐƠN ĐĂNG KÝ HỌC NGHỀ"}</h2>
        ${isTransfer ? `<div style="text-align:center;font-weight:bold;font-style:italic;margin-bottom:8pt;">(học lại để chuyển đổi nghề)</div>` : `<div style="height:6pt;"></div>`}
        <p>Họ và tên: ${fill(hv.hoTen, "..........................................................................")} ${isTransfer ? `: Nam ${!isBlank && hv.gioiTinh === "Nam" ? "☑" : "☐"} ; Nữ ${!isBlank && hv.gioiTinh === "Nữ" ? "☑" : "☐"}` : `${!isBlank && hv.gioiTinh === "Nam" ? "☑" : "☐"}: Nam, &nbsp; ${!isBlank && hv.gioiTinh === "Nữ" ? "☑" : "☐"}: Nữ`}</p>
        <p>Sinh ngày: ${dobP.d} tháng ${dobP.m} năm ${dobP.y} &nbsp;&nbsp; Dân tộc: ${fill(hv.danToc, "......................")} &nbsp;&nbsp; Tôn giáo: ${fill(hv.tonGiao, "......................")}</p>
        <p>Số CCCD: ${fill(hv.cccd, "...................................................")} &nbsp;&nbsp; Ngày cấp: ${fill(hv.ngayCapCCCD, "........................................")}</p>
        <p>Nơi cấp: ${fill(hv.noiCapCCCD, "...................................................................................................................")}</p>
        <p>Nơi đăng ký hộ khẩu thường trú <i>(số nhà, đường/thôn, xã/phường, tỉnh)</i>: ${fill(hv.diaChi, "................................................................................................................................................")}</p>
        <p>Chỗ ở hiện tại: <i>(số nhà, đường/thôn, xã)</i> ${fill(hv.choOHienTai || hv.diaChi, "...........................................................................")}</p>
        <p>Trình độ học vấn: ${fill(hv.hocVan, "............/12.")} &nbsp;&nbsp;&nbsp;&nbsp; Điện thoại liên hệ: ${fill(hv.dienThoai, "...............................................")}</p>
        <p class="indent" style="font-style:italic;margin-top:4pt;">Đối tượng theo ${esc(canCuDon1)} (Đề nghị đánh dấu vào 1 trong 14 ô trống):</p>
        ${build14PolicyTable(hv, isBlank)}
        ${donBodyParagraph}
        <p class="indent" style="margin-top:4pt;">Dự kiến việc làm sau khi học <i>(Đề nghị đánh dấu vào 1 trong 5 ô trống)</i>:</p>
        ${jobChoicesHtml}
        <p class="indent" style="margin-top:6pt;">Tôi xin cam kết những lời khai trên là đúng sự thật và chịu hoàn toàn trách nhiệm trước pháp luật; thực hiện đầy đủ nội quy và nghĩa vụ người học đối với cơ sở đào tạo quy định./.</p>
        <table class="no-border" style="width:100%;margin-top:10pt;">
          <tr>
            <td style="width:54%;vertical-align:top;font-size:12pt;">
              <div style="text-align:center;font-weight:bold;">Xác nhận của UBND xã (phường)/Thủ trưởng</div>
              <div><b>Đơn vị:</b> ..................................................................</div>
              <div>Xác nhận Ông (bà) ${fill(hv.hoTen, "................................................")}</div>
              <div>có hộ khẩu thường trú/tạm trú tại xã/phường................</div>
              <div>và thuộc diện đối tượng ${isTransfer ? `: ${fill(hv.doiTuong, "........................")} là đúng.` : `(1): ${fill(hv.doiTuong, "................................")}`}</div>
              <div style="text-align:center;margin-top:8pt;"><b>TM. UBND xã (phường)/Thủ trưởng Đơn vị</b><br/><i>(Ký tên, đóng dấu)</i></div>
            </td>
            <td style="width:46%;text-align:center;vertical-align:top;font-size:12pt;">
              <div><i>..............., ngày ..... tháng ..... năm 20...</i></div>
              <div style="font-weight:bold;margin-top:2pt;">Người viết đơn</div>
              <div><i>(Ký, ghi rõ họ và tên)</i></div>
              ${SIG_GAP_4}
              <div style="font-weight:bold;">${isBlank ? "..........................................." : esc(hv.hoTen)}</div>
            </td>
          </tr>
        </table>
        ${!isTransfer ? `<div style="margin-top:16pt;border-top:0.5pt solid #000;width:160px;padding-top:3pt;font-size:10pt;white-space:nowrap;">(1) Ghi cụ thể đối tượng của người có đơn đăng ký học nghề.</div>` : ""}
      </div>`);

    // -----------------------------------------------------------------------
    // MẪU 2: 2. Mẫu Sơ yếu lí lịch (dành cho học viên đăng ký học sơ cấp nghề).doc — ĐỦ 2 TRANG
    // -----------------------------------------------------------------------
    if (showF2) pages.push(`
      <div class="${pages.length ? "page-break" : ""}">
        ${quocHieuCenter()}
        <h2 style="font-size:15pt;font-weight:bold;margin:4pt 0 2pt 0;">SƠ YẾU LÝ LỊCH</h2>
        <div style="text-align:center;font-style:italic;text-decoration:underline;margin-bottom:10pt;">(dùng cho học viên học sơ cấp nghề)</div>
        <p style="font-weight:bold;">I. PHẦN BẢN THÂN</p>
        <p>Họ và tên khai sinh (viết chữ in hoa): ${fill(hv.hoTen ? hv.hoTen.toUpperCase() : "", "...............................................................")} Nam/Nữ: ${fill(hv.gioiTinh, "..........")}</p>
        <p>Tên thường gọi: ${fill(hv.tenThuongGoi, "................................................................................................................")}</p>
        <p>Ngày, tháng, năm sinh: ${fill(hv.ngaySinh, ".......................................................................................................")}</p>
        <p>Quê quán (xã, tỉnh): ${fill(hv.queQuan || hv.diaChi, ".........................................................................................................")}</p>
        <p>Nơi đăng ký hộ khẩu thường trú (số nhà, đường, thôn, xã, tỉnh): ${fill(hv.diaChi, "................................................................................................................................................")}</p>
        <p>Nơi đăng ký tạm trú (nếu có): ...................................................................................................</p>
        <p>Số CCCD: ${fill(hv.cccd, "............................................")}, Ngày cấp: ${fill(hv.ngayCapCCCD, "........................................")}</p>
        <p>Nơi cấp: ${fill(hv.noiCapCCCD, "......................................................................................................................")}</p>
        <p>Dân tộc: ${fill(hv.danToc, "..................")} Tôn giáo: ${fill(hv.tonGiao, "..................")} Trình độ học vấn trước khi vào học: ${fill(hv.hocVan, "..................")}</p>
        <p>Thành phần gia đình xuất thân <i>(ghi: công nhân, nông dân, công chức, viên chức, trí thức, quân nhân, tư sản)</i> ${fill(hv.thanhPhanGiaDinh, "...................................................................................................")}</p>
        <p>Tốt nghiệp: THCS, THPT hoặc tương đương..............................................., năm: ..................</p>
        <p>Ngày vào Đảng cộng sản Việt Nam: ..................................... Ngày chính thức: .........................</p>
        <p>Thuộc diện đối tượng (ghi 01 trong 14 đối tượng trong 5 nhóm đối tượng trong đơn học nghề): ${fill(hv.doiTuong, "................................................................................................................")}</p>
        <p>Nghề nghiệp trước khi vào học: ${fill(hv.ngheNghiepTruoc, "....................................................................................")}</p>
        <p>Khen thưởng, kỷ luật: ................................................................................................................</p>
        <p>Khi cần báo tin cho: ${fill(hv.nguoiBaoTin, "............................................................")} Điện thoại: ${fill(hv.dienThoai, ".......................")}</p>
        <p>Địa chỉ liên lạc: ${fill(hv.choOHienTai || hv.diaChi, "............................................................................................................")}</p>
        <p>Dự kiến nơi làm việc sau khi kết thúc khóa học: ${fill(hv.viecLamSauKhoa, "............................................................")}</p>
        <p style="font-style:italic;margin:6pt 0 4pt 0;">Tóm tắt quá trình học tập, công tác, lao động (từ cấp Tiểu học)</p>
        <table style="font-size:11.5pt;">
          <thead>
            <tr>
              <th style="width:20%;text-align:center;">Ngày,<br/>tháng, năm</th>
              <th style="width:32%;text-align:center;">Học tập<br/>hoặc làm việc gì</th>
              <th style="width:26%;text-align:center;">Ở đâu</th>
              <th style="width:22%;text-align:center;">Thành tích học<br/>và làm việc</th>
            </tr>
          </thead>
          <tbody>
            <tr style="height:24pt;"><td></td><td></td><td></td><td></td></tr>
            <tr style="height:24pt;"><td></td><td></td><td></td><td></td></tr>
            <tr style="height:24pt;"><td></td><td></td><td></td><td></td></tr>
            <tr style="height:24pt;"><td></td><td></td><td></td><td></td></tr>
          </tbody>
        </table>
      </div>
      <div class="page-break">
        <p style="font-weight:bold;">II. PHẦN GIA ĐÌNH</p>
        <p>1. Họ và tên bố: ${fill(hv.hoTenBo, ".............................................")} Năm sinh: ${fill(hv.namSinhBo, "............")} Nghề nghiệp: ${fill(hv.ngheNghiepBo, ".......................")}</p>
        <p>Dân tộc: ${fill(hv.hoTenBo ? (hv.danTocBo || hv.danToc) : "", "..........................")} Tôn giáo: ${fill(hv.hoTenBo ? (hv.tonGiaoBo || hv.tonGiao) : "", "..........................")} Quốc tịch: ${fill(hv.hoTenBo ? (hv.quocTichBo || "Việt Nam") : "", "...........................")}</p>
        <p>2. Họ và tên mẹ: ${fill(hv.hoTenMe, ".............................................")} Năm sinh: ${fill(hv.namSinhMe, "............")} Nghề nghiệp: ${fill(hv.ngheNghiepMe, ".......................")}</p>
        <p>Dân tộc: ${fill(hv.hoTenMe ? (hv.danTocMe || hv.danToc) : "", "..........................")} Tôn giáo: ${fill(hv.hoTenMe ? (hv.tonGiaoMe || hv.tonGiao) : "", "..........................")} Quốc tịch: ${fill(hv.hoTenMe ? (hv.quocTichMe || "Việt Nam") : "", "...........................")}</p>
        <p>3. Họ và tên Vợ/Chồng: ${fill(hv.hoTenVoChong, "................................................")} Năm sinh: ${fill(hv.namSinhVoChong, ".......................................")}</p>
        <p>Nghề nghiệp: ${fill(hv.ngheNghiepVoChong, "...............................................")} Nơi làm việc: ${fill(hv.noiLamViecVoChong, "...................................................")}</p>
        <p>Chỗ ở hiện nay: ${fill(hv.choOVoChong, "..........................................................................................................................")}</p>
        <p>4. Họ và tên, nghề nghiệp, nơi ở của anh/chị/em ruột:</p>
        <p>${fill(hv.anhChiEmRuot, "...................................................................................................................................................")}</p>
        <p>...................................................................................................................................................</p>
        <p>...................................................................................................................................................</p>
        <p>...................................................................................................................................................</p>
        <p>...................................................................................................................................................</p>
        <p class="indent" style="margin-top:10pt;">Tôi xin cam đoan những nội dung khai trên đây là đúng sự thật, nếu có điều gì sai tôi xin hoàn toàn chịu trách nhiệm trước pháp luật.</p>
        <table class="no-border" style="width:100%;margin-top:16pt;">
          <tr>
            <td style="width:52%;text-align:center;">
              <b>Xác nhận của chính quyền nơi cư trú hoặc<br/>nơi công tác của học viên</b><br/>
              <i>(Ký, ghi rõ họ tên, chức vụ và đóng dấu)</i>
            </td>
            <td style="width:48%;text-align:center;">
              <i>..............., ngày .... tháng ...... năm ....</i><br/>
              <b>Người khai</b><br/>
              <i>(Ký và ghi rõ họ tên)</i>
              ${SIG_GAP_4}
              <b>${isBlank ? "" : esc(hv.hoTen)}</b>
            </td>
          </tr>
        </table>
      </div>`);

    // -----------------------------------------------------------------------
    // MẪU 3: 3. Camket-GQVL.doc (1 trang — đúng nguyên văn và căn trái chuẩn dòng Điện thoại)
    // -----------------------------------------------------------------------
    if (showF3) pages.push(`
      <div class="${pages.length ? "page-break" : ""}">
        ${quocHieuCenter()}
        <h2 style="font-size:13.5pt;font-weight:bold;margin:6pt 0 4pt 0;line-height:1.35;">
          BẢN CAM KẾT GIẢI QUYẾT VIỆC LÀM SAU KHI HOÀN THÀNH<br/>KHÓA ĐÀO TẠO NGHỀ LAO ĐỘNG NÔNG THÔN
        </h2>
        <div style="text-align:center;margin-bottom:2pt;">Nghề: ${fill(lop ? lop.tenNgheVN : "", "...............................................................")}; Mã lớp: ${fill(lop ? lop.maLop : "", "............................")}</div>
        <div style="width:240px;border-bottom:1pt solid #000;margin:2pt auto 12pt auto;"></div>
        <table class="no-border" style="width:88%;margin:0 auto 10pt auto;">
          <tr>
            <td style="width:22%;text-align:right;font-style:italic;vertical-align:top;">Kính gửi:</td>
            <td style="width:78%;">
              - Giám đốc ${esc(tpl.tenTrungTam || "Trung tâm GDNN-GDTX Hoài Ân")}<br/>
              - UBND xã/phường: ....................................................
            </td>
          </tr>
        </table>
        <p>Tôi tên: ${fill(hv.hoTen, "...........................................")} Ngày sinh: ${fill(hv.ngaySinh, ".......................")} Giới tính: ${fill(hv.gioiTinh, "...................")}</p>
        <p>Nơi sinh: ${fill(hv.queQuan || hv.diaChi, "...................................................................................................................")}</p>
        <p>Địa chỉ thường trú: ${fill(hv.diaChi, "....................................................................................................")}</p>
        <p>Nơi ở hiện nay: ${fill(hv.diaChi, "..........................................................................................................")}</p>
        <p>Số CCCD: ${fill(hv.cccd, "..............................")} Ngày cấp: ${fill(hv.ngayCapCCCD, "....................")} Nơi cấp: ${fill(hv.noiCapCCCD, "................................")}</p>
        <p style="text-align:left;">Điện thoại liên hệ: ${fill(hv.dienThoai, "...........................................................................................")}</p>
        <p>Đã đăng kí tham gia lớp nghề: ${fill(lop ? lop.tenNgheVN : "", ".....................................................................................")}</p>
        <p>Địa điểm mở lớp: ${fill(lop ? lop.diaDiem : "", ".......................................................................................................")}</p>
        <p>Được bộ phận tuyển sinh tư vấn; tôi xin cam kết thực hiện:</p>
        <p class="indent">- Tham gia khóa học đảm bảo thời gian theo kế hoạch đào tạo; chấp hành đầy đủ theo nội qui, qui chế lớp học;</p>
        <p class="indent">- Bản thân giải quyết việc làm đúng ngành nghề đào tạo sau khi kết thúc khóa học với hình thức <i>(mở cơ sở sản xuất, dịch vụ; xin làm việc tại công ty/trang trại; Thành lập tổ hợp tác, HTX, doanh nghiệp; Đi làm việc có thời hạn ở nước ngoài hoặc tự tạo việc làm tại hộ gia đình,..)</i></p>
        <p>${fill(hv.viecLamSauKhoa, "...................................................................................................................................................")}</p>
        <p>...................................................................................................................................................</p>
        <p>...................................................................................................................................................</p>
        <div style="text-align:right;margin-top:10pt;padding-right:16pt;">
          <i>..................., ngày ..... tháng ..... năm ........</i><br/>
          <div style="display:inline-block;text-align:center;min-width:190px;margin-top:2pt;">
            <b>NGƯỜI CAM KẾT</b><br/>
            <i>(Kí và ghi rõ họ tên)</i>
            ${SIG_GAP_4}
            <b>${isBlank ? "" : esc(hv.hoTen)}</b>
          </div>
        </div>
        <div style="margin-top:8pt;text-align:left;width:62%;text-align:center;">
          <b>Xác nhận cơ sở tiếp nhận làm việc</b><br/>
          <b>Hoặc địa phương</b> <i>(nếu tự tạo việc làm tại gia đình)</i>
        </div>
      </div>`);

    // -----------------------------------------------------------------------
    // MẪU 4: 4. Đơn xin xác nhận để hưởng trợ cấp học nghề.doc (1 trang — đúng nguyên văn)
    // -----------------------------------------------------------------------
    const canCuTroCap = tpl.canCuTroCap || "Quyết định số 46/2015/QĐ-TTg ngày 28/9/2015 của Thủ tướng Chính phủ về việc quy định chính sách hỗ trợ đào tạo trình độ sơ cấp, đào tạo dưới 03 tháng và Thông tư 152/2016/TT-BTC ngày 17/10/2016 của Bộ Tài chính quy định quản lý và sử dụng kinh phí hỗ trợ đào tạo trình độ sơ cấp và đào tạo dưới 3 tháng";
    if (showF4) pages.push(`
      <div class="${pages.length ? "page-break" : ""}">
        ${quocHieuCenter()}
        <h2 style="font-size:14pt;font-weight:bold;margin:8pt 0 12pt 0;">ĐƠN XIN XÁC NHẬN ĐỂ HƯỞNG TRỢ CẤP HỌC NGHỀ</h2>
        <p style="text-align:center;margin-bottom:10pt;">Kính gửi: UBND xã (phường)/ Đơn vị quản lý: .............................................................</p>
        <p>Tôi tên: ${fill(hv.hoTen, ".....................................................................................................................")}</p>
        <p>Sinh ngày ${dobP.d} tháng ${dobP.m} năm ${dobP.y} &nbsp;&nbsp;&nbsp; Số CCCD: ${fill(hv.cccd, "..........................................")}</p>
        <p>Ngày cấp: ${fill(hv.ngayCapCCCD, "........................................")}; Nơi cấp: ${fill(hv.noiCapCCCD, "....................................................")}</p>
        <p>Nơi đăng ký hộ khẩu thường trú: ${fill(hv.diaChi, "...........................................................................")}</p>
        <p>Là đối tượng <i>(theo Quyết định 46 và Thông tư 152)</i>: ${fill(hv.doiTuong, "...............................................")}</p>
        <p>Kính đề nghị UBND xã (phường)/ Đơn vị quản lý: ...........................................................</p>
        <p class="indent" style="margin-top:6pt;">Xác nhận để tôi được hưởng chính sách miễn học phí và hưởng trợ cấp học nghề lao động nông thôn theo ${esc(canCuTroCap)}.</p>
        <table class="no-border" style="width:100%;margin-top:18pt;">
          <tr>
            <td style="width:54%;vertical-align:top;font-size:12pt;">
              <div style="text-align:center;font-weight:bold;">Xác nhận của UBND xã (phường)/Thủ trưởng</div>
              <div><b>Đơn vị:</b> ..................................................................</div>
              <div>Ông (bà): ${fill(hv.hoTen, ".....................................................")}</div>
              <div>Thuộc đối tượng: ${fill(hv.doiTuong, "............................................")}</div>
              <div>có hộ khẩu thường trú tại địa phương và hiện chưa có việc làm là đúng.</div>
              <div style="text-align:center;margin-top:8pt;">
                <i>..................., ngày .... tháng .... năm ......</i><br/>
                <b>TM. UBND xã (phường)/Thủ trưởng Đơn vị</b><br/>
                <i>(Ký tên, đóng dấu)</i>
              </div>
            </td>
            <td style="width:46%;text-align:center;vertical-align:top;font-size:12pt;">
              <i>..............., ngày .... tháng .... năm 20....</i><br/>
              <b>Người làm đơn</b><br/>
              <i>(Ký, ghi rõ họ tên)</i>
              ${SIG_GAP_4}
              <b>${isBlank ? "" : esc(hv.hoTen)}</b>
            </td>
          </tr>
        </table>
      </div>`);

    return pages.join("");
  }

  // =========================================================================
  // 2. MẪU GIÁO ÁN — KHỚP 100% MẪU GỐC (0. Bìa giáo án.docx, 1. Mẫu giáo án Tích hợp_tương.docx & Giao_an_so 2.1)
  // =========================================================================
  function renderLessonPlanDoc(settings, ga, lop, ignoreCustomHtml = false) {
    // Chuẩn hóa sạch ký tự rác `|`, lỗi dấu câu `:;`/`.;`/`;;`, `Theo PPCT/2026` & đuôi `.docx/.xlsx` ngay cả với Giáo án đã lưu trước đó (v3.9.10)
    const _cleanField = (v) => {
      let s = String(v === null || v === undefined ? "" : v);
      if (s.normalize) s = s.normalize("NFC");
      return s
        .replace(/&nbsp;/gi, " ")
        .replace(/\s+\|\s*[^.\n;]{1,30}(?:\|\s*\d+\s*)+/g, "")
        .replace(/^\s*\d+\s*\|\s*(?:sáng|chiều|tối)\s*\|\s*/i, "")
        .replace(/\s*\|\s*/g, " — ")
        .replace(/\s+([,.;:?!])/g, "$1")
        .replace(/:\s*;/g, ";")
        .replace(/\.\s*;/g, ";")
        .replace(/;\s*;/g, ";")
        .replace(/Theo\s*PPCT\s*\/\s*20\d{2}/gi, "....../....../2026")
        .replace(/\b[^\s,()]+\.(?:docx|doc|xlsx|xls|pdf|txt)\b/gi, (m) => m.replace(/\.(?:docx|doc|xlsx|xls|pdf|txt)$/i, "").replace(/_/g, " "))
        .replace(/[ \t]{2,}/g, " ")
        .trim();
    };
    const _cleanTitle = (v) => (window.GDNN_LESSON_AI && window.GDNN_LESSON_AI.cleanLessonTitle) ? window.GDNN_LESSON_AI.cleanLessonTitle(v) : _cleanField(v);
    if (ga && typeof ga === "object") {
      ga = Object.assign({}, ga, {
        tenBai: _cleanTitle(ga.tenBai),
        baiHocTruoc: _cleanTitle(ga.baiHocTruoc) || "Không có",
        ngayThucHien: _cleanField(ga.ngayThucHien),
        mucTieuKienThuc: _cleanField(ga.mucTieuKienThuc),
        mucTieuKyNang: _cleanField(ga.mucTieuKyNang),
        mucTieuThaiDo: _cleanField(ga.mucTieuThaiDo),
        thietBi: _cleanField(ga.thietBi),
        hinhThuc: _cleanField(ga.hinhThuc),
        onDinhNotes: _cleanField(ga.onDinhNotes),
        buocLenLop: Array.isArray(ga.buocLenLop) ? ga.buocLenLop.map(b => Object.assign({}, b, {
          chiTietNoiDung: b.chiTietNoiDung ? _cleanField(b.chiTietNoiDung) : b.chiTietNoiDung,
          noiDung: b.noiDung ? _cleanField(b.noiDung) : b.noiDung,
          gv: b.gv ? _cleanField(b.gv) : b.gv,
          hs: b.hs ? _cleanField(b.hs) : b.hs
        })) : ga.buocLenLop
      });
    }
    if (!ignoreCustomHtml && ga && ga.customHtml && String(ga.customHtml).trim()) {
      return ga.customHtml;
    }
    const sigT = settings.signatures?.teacher?.imageData || "";
    const sigD = settings.signatures?.deptHead?.imageData || "";
    const sigApp = settings.signatures?.approver?.imageData || "";
    const isExam = ga.loai === "kiem_tra";
    const gvName = ga.giaoVien || settings.giaoVienMacDinh;
    const ttName = ga.toTruong || settings.toTruongChuyenMon;
    const ngaySoanParts = parseDobParts(ga.ngaySoan || "");

    // Nếu là GIÁO ÁN BÀI KIỂM TRA (đúng mẫu Giao_an_so 2.1_KTĐK_số_1_Modun_01.docx)
    if (isExam) {
      const equipRows = (ga.bangThietBi && ga.bangThietBi.length ? ga.bangThietBi : [
        { stt: "01", ten: "Máy tính để bàn / Laptop phòng máy", dvt: "Bộ", sl: "35", ghiChu: "Hoạt động tốt" },
        { stt: "02", ten: "Phần mềm chuyên ngành / MS Office", dvt: "Bộ", sl: "35", ghiChu: "Đã cài đặt" }
      ]).map((e, i) => `<tr><td style="text-align:center;">${esc(e.stt || String(i+1).padStart(2,"0"))}</td><td>${esc(e.ten)}</td><td style="text-align:center;">${esc(e.dvt)}</td><td style="text-align:center;">${esc(e.sl)}</td><td>${esc(e.ghiChu || "")}</td></tr>`).join("");

      const examSteps = (ga.buocLenLop || []).map((b, i) => `<tr>
        <td style="text-align:center;">${b.tt || i + 1}</td>
        <td><b>${esc(b.noiDung)}</b></td>
        <td><b>GV:</b> ${esc(b.gv)}<br/><b>HS:</b> ${esc(b.hs)}</td>
        <td style="text-align:center;">${b.phut} phút</td>
      </tr>`).join("");

      return `
        <table class="no-border table-normal-ga" style="width:100%;border:none;border-collapse:collapse;mso-border-alt:none;">
          <tr>
            <td style="width:34%;vertical-align:top;border:none;padding:2pt 4pt;"><b>GIÁO ÁN SỐ: ${esc(ga.soGiaoAn || "...")}</b></td>
            <td style="width:66%;vertical-align:top;border:none;padding:2pt 4pt;">
              <b>Thời gian thực hiện:</b> ${esc(String(ga.thoiLuongGio || 1).padStart(2,"0"))} giờ<br/>
              <b>Tên bài học trước:</b> ${esc(ga.baiHocTruoc || "...")}<br/>
              <b>Thực hiện:</b> ${esc(ga.ngayThucHien || "...")}
            </td>
          </tr>
        </table>
        <h2 style="font-size:13.5pt;font-weight:bold;margin:10pt 0 6pt 0;">${esc(String(ga.tenBai || "").toUpperCase())}</h2>
        <p style="font-weight:bold;">I. MỤC TIÊU BÀI HỌC</p>
        <p>Sau khi hoàn thành bài kiểm tra này, học sinh có khả năng:</p>
        <p><b>* Về kiến thức:</b><br/>- ${esc(ga.mucTieuKienThuc)}</p>
        <p><b>* Về kỹ năng:</b><br/>- ${esc(ga.mucTieuKyNang)}</p>
        <p><b>* Về năng lực tự chủ và trách nhiệm:</b><br/>- ${esc(ga.mucTieuThaiDo)}</p>
        <p style="font-weight:bold;margin-top:6pt;">II. ĐỒ DÙNG VÀ TRANG THIẾT BỊ DẠY HỌC</p>
        <p>- ${esc(ga.thietBi)}</p>
        <p>- Trang thiết bị dạy học và dụng cụ thực hành:</p>
        <table style="font-size:11.5pt;margin:4pt 0;">
          <thead><tr><th style="width:8%;">STT</th><th>Tên thiết bị, vật tư</th><th style="width:14%;">Đơn vị tính</th><th style="width:12%;">Số lượng</th><th style="width:20%;">Ghi chú</th></tr></thead>
          <tbody>${equipRows}</tbody>
        </table>
        <p style="font-weight:bold;margin-top:6pt;">III. HÌNH THỨC TỔ CHỨC DẠY HỌC</p>
        <p>- ${esc(ga.hinhThuc)}</p>
        <p style="font-weight:bold;margin-top:6pt;">IV. TIẾN TRÌNH LÊN LỚP</p>
        <p><b>1. Ổn định lớp:</b> (5 phút)</p>
        <p><b>2. Thực hiện kiểm tra:</b></p>
        <table style="font-size:11.5pt;">
          <thead><tr><th style="width:7%;">TT</th><th style="width:24%;">Nội dung</th><th>Hoạt động dạy và học</th><th style="width:13%;">Thời gian</th></tr></thead>
          <tbody>${examSteps}</tbody>
        </table>
        <p style="font-weight:bold;margin-top:8pt;">V. RÚT KINH NGHIỆM TỔ CHỨC THỰC HIỆN</p>
        <p>................................................................................................................................................</p>
        <p>................................................................................................................................................</p>
        <table class="no-border" style="margin-top:12pt;">
          <tr>
            <td style="width:50%;text-align:center;">
              <b>TỔ TRƯỞNG TỔ CHUYÊN MÔN</b><br/>
              ${ga.signedByDeptHead && sigD ? `<div style="text-align:center;margin:4pt 0;"><img src="${sigD}" width="132" height="50" style="display:block;margin:0 auto;height:50px;width:auto;max-width:160px;"/></div>` : `${SIG_GAP_4}`}
              <b>${esc(ttName)}</b>
            </td>
            <td style="width:50%;text-align:center;">
              <i>${esc(settings.diaDanhKy || "Hoài Ân")}, ngày ${ngaySoanParts.d} tháng ${ngaySoanParts.m} năm ${ngaySoanParts.y}</i><br/>
              <b>GIÁO VIÊN</b><br/>
              ${ga.signedByTeacher && sigT ? `<div style="text-align:center;margin:4pt 0;"><img src="${sigT}" width="132" height="50" style="display:block;margin:0 auto;height:50px;width:auto;max-width:160px;"/></div>` : `${SIG_GAP_4}`}
              <b>${esc(gvName)}</b>
            </td>
          </tr>
        </table>
        <div class="page-break"></div>
        <h2 style="font-size:13pt;font-weight:bold;margin-bottom:8pt;">PHỤ LỤC ĐÍNH KÈM: ĐỀ KIỂM TRA VÀ HƯỚNG DẪN CHẤM</h2>
        <table>
          <tr>
            <td style="width:45%;text-align:center;">
              <b>SỞ GDĐT GIA LAI</b><br/><b>${esc(settings.tenDonVi)}</b><br/>------o0o------<br/>
              <div style="text-align:left;margin-top:4pt;">Họ và tên: ........................................<br/>SBD: .................... Lớp: <b>${esc(lop ? lop.maLop : "............")}</b></div>
            </td>
            <td style="width:55%;text-align:center;">
              <b>${esc(String(ga.tenBai || "").toUpperCase())}</b><br/>
              <b>${esc(ga.moDun)}</b><br/>
              NGHỀ: ${esc(lop ? String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase() : "KỸ NĂNG SỬ DỤNG CNTT CƠ BẢN")}<br/>
              Đề kiểm tra: Thực hành<br/>
              <i>Thời gian: ${Math.max(45, Number(ga.thoiLuongGio || 1) * 45)} phút (Không kể thời gian phát đề)</i>
            </td>
          </tr>
        </table>
        <table style="margin-top:6pt;text-align:center;">
          <tr><th>Cán bộ duyệt đề</th><th>Giám thị</th><th>Giám khảo</th><th>Điểm bằng số</th><th>Điểm bằng chữ</th></tr>
          <tr style="height:54pt;"><td>${sigApp ? `<img src="${sigApp}" style="height:46px;margin:auto;"/>` : ""}</td><td></td><td></td><td></td><td></td></tr>
        </table>
        <p style="font-weight:bold;margin-top:8pt;">PHẦN THỰC HÀNH KỸ NĂNG NGHỀ (10 điểm)</p>
        <p><b>Đề:</b> Anh/Chị hãy thực hiện các yêu cầu dưới đây trực tiếp trên máy tính. Kết quả lưu vào thư mục làm việc theo quy định.</p>
        <table style="font-size:11.5pt;">
          <thead><tr><th style="width:7%;">TT</th><th>Nội dung yêu cầu</th><th style="width:14%;">Điểm tối đa</th><th style="width:24%;">GV Nhận xét, ghi điểm</th></tr></thead>
          <tbody>
            <tr><td style="text-align:center;font-weight:bold;">I</td><td><b>Chuẩn bị công cụ, dụng cụ, thiết bị:</b><br/>- Khởi động máy tính đúng quy trình an toàn; tạo thư mục bài làm đúng SBD.</td><td style="text-align:center;font-weight:bold;">1.0</td><td></td></tr>
            <tr><td style="text-align:center;font-weight:bold;">II</td><td><b>Yêu cầu cần đạt về kỹ năng nghề:</b><br/>- ${esc(ga.mucTieuKyNang)}</td><td style="text-align:center;font-weight:bold;">8.0</td><td></td></tr>
            <tr><td style="text-align:center;font-weight:bold;">III</td><td><b>Yêu cầu cần đạt về an toàn lao động, vệ sinh công nghiệp và kỹ năng mềm:</b><br/>- Thao tác nghiêm túc, tắt máy đúng quy trình và vệ sinh khu vực làm việc.</td><td style="text-align:center;font-weight:bold;">1.0</td><td></td></tr>
            <tr style="font-weight:bold;"><td colspan="2" style="text-align:center;">Tổng cộng:</td><td style="text-align:center;">10</td><td></td></tr>
          </tbody>
        </table>
        <p style="font-style:italic;margin-top:6pt;">Ghi chú: Đối với bài kiểm tra định kỳ Thực hành, Giáo viên thu lại đề và chấm điểm, nhận xét trực tiếp trên đề thi của học viên.</p>`;
    }

    // -----------------------------------------------------------------------
    // GIÁO ÁN TÍCH HỢP — ĐÚNG 100% MẪU GỐC (0. Bìa giáo án.docx & 1. Mẫu giáo án Tích hợp_tương.docx)
    // -----------------------------------------------------------------------
    const equipTableRows = (ga.bangThietBi && ga.bangThietBi.length ? ga.bangThietBi : [
      { stt: "01", ten: "Máy tính xách tay / Máy tính thực hành", dvt: "Cái", sl: "32" },
      { stt: "02", ten: "Màn hình chiếu Tivi / Máy chiếu", dvt: "Cái", sl: "01" }
    ]).map((e, i) => `<tr><td style="text-align:center;">${esc(e.stt || String(i+1).padStart(2,"0"))}</td><td>${esc(e.ten)}</td><td style="text-align:center;">${esc(e.dvt)}</td><td style="text-align:center;">${esc(e.sl)}</td></tr>`).join("");

    // Dựng bảng 5 cột với đúng 2 dòng tiêu đề gộp cột 3-4 và 5 bước + tiểu mục 3.1..3.5 như 0. Bìa giáo án.docx
    const bRows = (ga.buocLenLop || []).map(b => {
      const isMain = !String(b.tt || "").includes(".") && String(b.tt || "") !== "";
      const isSub3 = String(b.tt || "").startsWith("3.");
      if (isMain || isSub3) {
        return `
          <tr style="font-weight:bold;">
            <td style="text-align:center;">${esc(b.tt)}</td>
            <td>${esc(b.tieuDe || b.noiDung)}</td>
            <td></td><td></td>
            <td style="text-align:center;">${b.phut ? esc(String(b.phut)) : ""}</td>
          </tr>
          ${(b.gv || b.hs || b.chiTietNoiDung) ? `<tr>
            <td></td>
            <td>${esc(b.chiTietNoiDung || b.noiDung).replace(/\n/g, "<br/>")}</td>
            <td>${esc(b.gv || "").replace(/\n/g, "<br/>")}</td>
            <td>${esc(b.hs || "").replace(/\n/g, "<br/>")}</td>
            <td></td>
          </tr>` : ""}`;
      }
      return `<tr>
        <td style="text-align:center;">${esc(b.tt || "")}</td>
        <td>${esc(b.noiDung || "").replace(/\n/g, "<br/>")}</td>
        <td>${esc(b.gv || "").replace(/\n/g, "<br/>")}</td>
        <td>${esc(b.hs || "").replace(/\n/g, "<br/>")}</td>
        <td style="text-align:center;">${b.phut ? esc(String(b.phut)) : ""}</td>
      </tr>`;
    }).join("");

    // 4 Phụ lục chuẩn mẫu GA_MD01_Bài_1 (Trung tâm GDNN-GDTX Hoài Ân)
    const fmtBullets = (txt) => {
      const lines = String(txt || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      if (!lines.length) return "";
      return lines.map(l => esc(l.startsWith("-") ? l : ("- " + l))).join("<br/>");
    };
    const totalWorkMin = (ga.buocLenLop || []).reduce((a, b) => {
      const tt = String(b.tt || "");
      return (!tt.includes(".") && tt !== "") ? a + Number(b.phut || 0) : a;
    }, 0) || Math.max(45, Number(ga.thoiLuongGio || 1) * 60 - Number(ga.thoiGianOnDinh || 10));
    const totalAllMin = totalWorkMin + Number(ga.thoiGianOnDinh || 10);

    const pl1List = (ga.phuLuc1_ThucHanh && ga.phuLuc1_ThucHanh.length) ? ga.phuLuc1_ThucHanh : [
      { tt: "1", buoc: "Bước 1: Chuẩn bị thiết bị & kiểm tra an toàn", pp: "- Kiểm tra nguồn điện, khởi động máy tính và bố trí chỗ ngồi đạt chuẩn.", tb: "Máy tính, bàn ghế, nguồn điện có aptomat bảo vệ.", luuY: "Đảm bảo an toàn điện phòng máy." },
      { tt: "2", buoc: "Bước 2: Thực hiện thao tác chính", pp: "- Thực hiện tuần tự từng thao tác kỹ thuật theo hướng dẫn mẫu của giáo viên.", tb: "Máy tính, phần mềm thực hành, phiếu hướng dẫn.", luuY: "Tránh bỏ sót bước, lưu bài thường xuyên." },
      { tt: "3", buoc: "Bước 3: Kiểm tra, tắt máy & vệ sinh vị trí", pp: "- Kiểm tra kết quả, lưu tệp đúng quy định, Shut down đúng quy trình.", tb: "Khăn mềm, phiếu đánh giá.", luuY: "Không tắt máy bằng nút nguồn cứng." }
    ];
    const pl1Rows = pl1List.map((r, i) => `<tr>
      <td style="text-align:center;">${esc(r.tt || i + 1)}</td>
      <td><b>${esc(r.buoc)}</b></td>
      <td>${esc(r.pp || "").replace(/\n/g, "<br/>")}</td>
      <td>${esc(r.tb || "Máy tính, thiết bị thực hành theo bài học.")}</td>
      <td>${esc(r.luuY || "").replace(/\n/g, "<br/>")}</td>
    </tr>`).join("");

    const pl2List = (ga.phuLuc2_SaiHong && ga.phuLuc2_SaiHong.length) ? ga.phuLuc2_SaiHong : [
      { tt: "1", loi: "Thao tác sai trình tự quy trình kỹ thuật", nn: "Chưa đọc kỹ bảng quy trình thực hành", kp: "Đối chiếu lại từng bước trên Phiếu hướng dẫn thực hành." },
      { tt: "2", loi: "Chưa lưu sản phẩm hoặc lưu nhầm thư mục", nn: "Quên nhấn Ctrl+S hoặc chọn sai đường dẫn", kp: "Tạo thư mục theo SBD ngay từ đầu và lưu định kỳ." }
    ];
    const pl2Rows = pl2List.map((r, i) => `<tr>
      <td style="text-align:center;">${esc(r.tt || i + 1)}</td>
      <td>${esc(r.loi || r.saiHong || "")}</td>
      <td>${esc(r.nn || r.nguyenNhan || "")}</td>
      <td>${esc(r.kp || r.khacPhuc || "")}</td>
    </tr>`).join("");

    const pl3List = (ga.phuLuc3_TieuChi && ga.phuLuc3_TieuChi.length) ? ga.phuLuc3_TieuChi : [
      { tt: "1", nd: "Chuẩn bị thiết bị, khởi động máy đúng quy trình", diem: "1,0" },
      { tt: "2", nd: "Thực hiện đầy đủ, chính xác các bước kỹ năng nghề", diem: "5,0" },
      { tt: "3", nd: "Xác định được các sai hỏng, nguyên nhân, biện pháp khắc phục", diem: "1,0" }
    ];
    const pl3Crit = pl3List.map((c, i) => `<tr>
      <td style="text-align:center;">${esc(c.tt || i + 1)}</td>
      <td>${esc(c.nd || c.ten || "")}</td>
      <td style="text-align:center;">${esc(c.diem || "1,0")}</td>
      <td></td><td></td>
    </tr>`).join("");

    const pl4List = (ga.phuLuc4_TracNghiem && ga.phuLuc4_TracNghiem.length) ? ga.phuLuc4_TracNghiem : [
      { muc: "Nhận biết", q: `Bước đầu tiên cần thực hiện khi thực hành nội dung "${ga.tenBai}" là gì?`, a: "Kiểm tra an toàn thiết bị và chuẩn bị môi trường làm việc", b: "Bỏ qua bước chuẩn bị", c: "Tắt máy ngay", d: "Tự ý đổi cấu hình máy", ans: "A" },
      { muc: "Thông hiểu", q: "Khi gặp sai hỏng trong quá trình thực hành, học viên cần xử lý như thế nào?", a: "Tự ý tháo gỡ thiết bị", b: "Xác định nguyên nhân và áp dụng biện pháp khắc phục theo hướng dẫn của GV", c: "Bỏ dở bài tập", d: "Tắt ngang nguồn điện", ans: "B" },
      { muc: "Vận dụng", q: "Sau khi hoàn thành sản phẩm thực hành, học viên cần làm gì?", a: "Không cần lưu bài", b: "Kiểm tra, lưu tệp đúng thư mục quy định và nộp bài đánh giá", c: "Xóa toàn bộ dữ liệu", d: "Để máy chạy qua đêm", ans: "B" },
      { muc: "Vận dụng thực tiễn", q: "Quy tắc bắt buộc khi kết thúc buổi học tại phòng thực hành máy tính là gì?", a: "Rút trực tiếp dây nguồn", b: "Đóng ứng dụng, tắt máy đúng quy trình (Shut down) và vệ sinh vị trí", c: "Bỏ mặc màn hình sáng", d: "Mang thiết bị phòng máy về nhà", ans: "B" }
    ];
    const pl4Qs = pl4List.map((c, idx) => {
      const qHead = /^Câu\s*\d/i.test(String(c.q || "")) ? c.q : `Câu ${idx + 1}${c.muc ? ` (${c.muc})` : ""}. ${c.q}`;
      return `<p style="margin:5pt 0 2pt 0;"><b>${esc(qHead)}</b></p>
        <p style="margin:0 0 4pt 14pt;">A. ${esc(c.a)}<br/>B. ${esc(c.b)}<br/>C. ${esc(c.c)}<br/>D. ${esc(c.d)}</p>`;
    }).join("");
    const pl4AnsTable = `
      <p style="font-weight:bold;margin:8pt 0 4pt 0;">ĐÁP ÁN ĐỐI CHIẾU (Dành cho giáo viên chấm điểm):</p>
      <table style="font-size:11pt;text-align:center;">
        <tr><th style="width:20%;">Câu hỏi</th>${pl4List.map((_, i) => `<th>Câu ${i + 1}</th>`).join("")}</tr>
        <tr><td><b>Đáp án đúng</b></td>${pl4List.map(c => `<td><b>${esc(c.ans || "A")} (0,5đ)</b></td>`).join("")}</tr>
      </table>`;

    // QUY TẮC CHUẨN: Chỉ Giáo án số 01 mới có Trang Bìa (bảng 6 dòng thông tin); từ GA 02 trở đi KHÔNG in trang bìa (trừ khi GV chủ động bật)
    const isGA01 = /^0?1$/.test(String(ga.soGiaoAn || "").trim());
    const includeCover = ga.includeCover !== undefined ? !!ga.includeCover : isGA01;
    const coverSection = includeCover ? `
      <table style="width:100%;border:2.25pt double #000000;border-collapse:separate;">
        <tr>
          <td style="border:0.75pt solid #000000;padding:28pt 22pt;height:24.0cm;vertical-align:top;text-align:center;">
            <div style="font-size:14pt;font-weight:bold;">${esc(settings.coQuanChuQuan)}</div>
            <div style="font-size:14.5pt;font-weight:bold;margin-top:4pt;"><u>${esc(compactUnitName(settings.tenDonVi))}</u></div>
            <h1 style="font-size:22pt;font-weight:bold;letter-spacing:0.5pt;margin:42pt 0 36pt 0;">GIÁO ÁN TÍCH HỢP</h1>
            <table class="no-border" style="width:94%;margin:0 auto;font-size:13.5pt;text-align:left;">
              <tr><td style="width:38%;font-weight:bold;padding:6pt 4pt;">Tên bài</td><td style="width:4%;padding:6pt 2pt;">:</td><td style="font-weight:bold;padding:6pt 4pt;">${esc(ga.tenBai)}</td></tr>
              <tr><td style="font-weight:bold;padding:6pt 4pt;">Mô đun (${esc(ga.moDun)})</td><td style="padding:6pt 2pt;">:</td><td style="padding:6pt 4pt;">${esc(ga.tenMoDun || ga.moDun)}</td></tr>
              <tr><td style="font-weight:bold;padding:6pt 4pt;">Nghề</td><td style="padding:6pt 2pt;">:</td><td style="padding:6pt 4pt;">${esc(lop ? lop.tenNgheVN : "Kỹ năng sử dụng CNTT cơ bản")}</td></tr>
              <tr><td style="font-weight:bold;padding:6pt 4pt;">Trình độ đào tạo</td><td style="padding:6pt 2pt;">:</td><td style="padding:6pt 4pt;">${esc(lop ? lop.trinhDo : "Sơ cấp nghề")}</td></tr>
              <tr><td style="font-weight:bold;padding:6pt 4pt;">Họ và tên nhà giáo</td><td style="padding:6pt 2pt;">:</td><td style="padding:6pt 4pt;">${esc(gvName)}</td></tr>
              <tr><td style="font-weight:bold;padding:6pt 4pt;">Tên cơ sở giáo dục nghề nghiệp</td><td style="padding:6pt 2pt;">:</td><td style="padding:6pt 4pt;">${esc(compactUnitName(settings.tenDonVi))}</td></tr>
            </table>
            <div style="text-align:center;font-weight:bold;font-size:13.5pt;margin-top:68pt;">NĂM HỌC 2026 - 2027</div>
          </td>
        </tr>
      </table>
      <div class="page-break"></div>` : "";

    return `${coverSection}
      <table class="no-border table-normal-ga" style="width:100%;border:none;border-collapse:collapse;mso-border-alt:none;margin-bottom:4pt;">
        <tr>
          <td style="width:34%;vertical-align:top;border:none;padding:2pt 4pt;"><b>GIÁO ÁN SỐ: ${esc(ga.soGiaoAn || "01")}</b></td>
          <td style="width:66%;vertical-align:top;border:none;padding:2pt 4pt;">
            <b>Thời gian thực hiện:</b> ${esc(String(ga.thoiLuongGio))} giờ (Lý thuyết: ${esc(String(ga.gioLT || 0).padStart(2, "0"))} giờ; Thực hành: ${esc(String(ga.gioTH || 0).padStart(2, "0"))} giờ)<br/>
            <b>Tên bài học trước:</b> ${esc(ga.baiHocTruoc || "Không có")}<br/>
            <b>Thực hiện</b> ${esc(ga.ngayThucHien || "từ ngày ...... đến ngày ......")}
          </td>
        </tr>
      </table>
      <p style="font-weight:bold;font-size:13pt;margin:6pt 0 4pt 0;">TÊN BÀI: ${esc(String(ga.tenBai || "").toUpperCase())}</p>
      <p style="font-weight:bold;margin:4pt 0 2pt 0;">MỤC TIÊU CỦA BÀI:</p>
      <p>Sau khi học xong bài này, người học có khả năng:</p>
      <p><b>- Về kiến thức:</b><br/>${fmtBullets(ga.mucTieuKienThuc)}</p>
      <p><b>- Về kỹ năng:</b><br/>${fmtBullets(ga.mucTieuKyNang)}</p>
      <p><b>- Về năng lực tự chủ và trách nhiệm:</b><br/>${fmtBullets(ga.mucTieuThaiDo)}</p>
      <p style="font-weight:bold;margin:6pt 0 2pt 0;">ĐỒ DÙNG VÀ TRANG THIẾT BỊ DẠY HỌC:</p>
      <p>${fmtBullets(ga.thietBi)}</p>
      <p style="font-weight:bold;margin:6pt 0 2pt 0;">HÌNH THỨC TỔ CHỨC DẠY HỌC:</p>
      <p>${fmtBullets(ga.hinhThuc || "- Phần dẫn nhập, giới thiệu chủ đề, kết thúc vấn đề và hướng dẫn tự học: Tổ chức dạy học tập trung cả lớp.\n- Phần giải quyết vấn đề: Lý thuyết liên quan, thao tác mẫu tập trung cả lớp; thực hành luyện tập cá nhân theo nhóm.")}</p>

      <p style="font-weight:bold;margin:6pt 0 2pt 0;">I. ỔN ĐỊNH LỚP HỌC (Thời gian: ${esc(String(ga.thoiGianOnDinh || 10))} phút)</p>
      <p>${fmtBullets(ga.onDinhNotes || `- Chào hỏi học viên, tạo không khí học tập nghiêm túc, thân thiện.\n- Kiểm tra sĩ số lớp ${lop ? lop.maLop : ""}, nề nếp, tác phong học tập.\n- Kiểm tra điều kiện an toàn lao động, vệ sinh phòng thực hành.`)}</p>

      <p style="font-weight:bold;margin:6pt 0 4pt 0;">II. THỰC HIỆN BÀI HỌC:</p>
      <table style="font-size:11.5pt;">
        <thead>
          <tr>
            <th rowspan="2" style="width:6%;text-align:center;vertical-align:middle;">TT</th>
            <th rowspan="2" style="width:28%;text-align:center;vertical-align:middle;">NỘI DUNG</th>
            <th colspan="2" style="text-align:center;">HOẠT ĐỘNG DẠY HỌC</th>
            <th rowspan="2" style="width:10%;text-align:center;vertical-align:middle;">THỜI GIAN<br/>(phút)</th>
          </tr>
          <tr>
            <th style="width:28%;text-align:center;">HOẠT ĐỘNG CỦA GIÁO VIÊN</th>
            <th style="width:28%;text-align:center;">HOẠT ĐỘNG CỦA HỌC VIÊN</th>
          </tr>
        </thead>
        <tbody>
          ${bRows}
          <tr style="font-weight:bold;">
            <td></td>
            <td colspan="3" style="text-align:center;">CỘNG THỜI GIAN THỰC HIỆN BÀI HỌC (chưa gồm ${esc(String(ga.thoiGianOnDinh || 10))} phút ổn định lớp)</td>
            <td style="text-align:center;">${totalWorkMin} phút<br/>(Tổng: ${totalAllMin}')</td>
          </tr>
        </tbody>
      </table>

      <p style="font-weight:bold;margin:8pt 0 2pt 0;">III. RÚT KINH NGHIỆM TỔ CHỨC THỰC HIỆN:</p>
      <p>................................................................................................................................................</p>
      <p>................................................................................................................................................</p>

      <table class="no-border" style="margin-top:12pt;">
        <tr>
          <td style="width:50%;text-align:center;vertical-align:top;">
            <b>TỔ TRƯỞNG TỔ CHUYÊN MÔN</b><br/><i>(Ký, ghi rõ họ tên)</i><br/>
            ${ga.signedByDeptHead && sigD ? `<div style="text-align:center;margin:4pt 0;"><img src="${sigD}" width="132" height="50" style="display:block;margin:0 auto;height:50px;width:auto;max-width:160px;"/></div>` : `${SIG_GAP_4}`}
            <b>${esc(ttName)}</b>
          </td>
          <td style="width:50%;text-align:center;vertical-align:top;">
            <i>${esc(settings.diaDanhKy || "Hoài Ân")}, ngày ${ngaySoanParts.d} tháng ${ngaySoanParts.m} năm ${ngaySoanParts.y}</i><br/>
            <b>GIÁO VIÊN</b><br/><i>(Ký, ghi rõ họ tên)</i><br/>
            ${ga.signedByTeacher && sigT ? `<div style="text-align:center;margin:4pt 0;"><img src="${sigT}" width="132" height="50" style="display:block;margin:0 auto;height:50px;width:auto;max-width:160px;"/></div>` : `${SIG_GAP_4}`}
            <b>${esc(gvName)}</b>
          </td>
        </tr>
      </table>
      ${(ga.authHash && settings.signatureStyle === "full_stamp") ? `<div style="margin-top:8pt;text-align:right;"><span style="display:inline-block;border:1pt solid #0b4a8b;background:#eff6ff;padding:3pt 8pt;font-size:9.5pt;font-family:Arial,sans-serif;color:#0b3b75;">✓ Đã ký điện tử — Mã xác thực SHA-256: <b>${esc(ga.authHash)}</b></span></div>` : ""}

      <!-- PHỤ LỤC 1: PHIẾU HƯỚNG DẪN THỰC HÀNH -->
      <div class="page-break"></div>
      <div style="text-align:center;font-weight:bold;font-size:13pt;">PHỤ LỤC 1</div>
      <h2 style="font-size:13pt;font-weight:bold;margin:2pt 0;">PHIẾU HƯỚNG DẪN THỰC HÀNH</h2>
      <div style="text-align:center;font-weight:bold;margin-bottom:8pt;">${esc(String(ga.tenBai || "").toUpperCase())}</div>
      <table style="font-size:11pt;">
        <thead><tr>
          <th style="width:5%;">TT</th><th style="width:20%;">Bước thực hiện</th><th style="width:35%;">Phương pháp / Thao tác thực hiện</th>
          <th style="width:18%;">Thiết bị / Dụng cụ</th><th style="width:22%;">Lưu ý kỹ thuật an toàn</th>
        </tr></thead>
        <tbody>${pl1Rows}</tbody>
      </table>

      <!-- PHỤ LỤC 2: BẢNG SAI HỎNG THƯỜNG GẶP -->
      <div class="page-break"></div>
      <div style="text-align:center;font-weight:bold;font-size:13pt;">PHỤ LỤC 2</div>
      <h2 style="font-size:13pt;font-weight:bold;margin:2pt 0;">BẢNG SAI HỎNG THƯỜNG GẶP, NGUYÊN NHÂN VÀ BIỆN PHÁP KHẮC PHỤC</h2>
      <div style="text-align:center;font-weight:bold;margin-bottom:8pt;">TÊN SẢN PHẨM / CÔNG VIỆC: ${esc(String(ga.tenBai || "").toUpperCase())}</div>
      <table style="font-size:11pt;">
        <thead><tr><th style="width:6%;">TT</th><th style="width:28%;">Những sai hỏng / Lỗi thường gặp</th><th style="width:30%;">Nguyên nhân</th><th style="width:36%;">Biện pháp phòng ngừa và khắc phục</th></tr></thead>
        <tbody>${pl2Rows}</tbody>
      </table>

      <!-- PHỤ LỤC 3: PHIẾU ĐÁNH GIÁ KẾT QUẢ NGƯỜI HỌC -->
      <div class="page-break"></div>
      <div style="text-align:center;font-weight:bold;font-size:13pt;">PHỤ LỤC 3</div>
      <h2 style="font-size:13pt;font-weight:bold;margin:2pt 0 6pt 0;">PHIẾU ĐÁNH GIÁ KẾT QUẢ NGƯỜI HỌC</h2>
      <p>Bài học: ${esc(ga.tenBai)}<br/>
      Họ và tên học viên: ........................................................................ &nbsp;&nbsp; Lớp: ${esc(lop ? lop.maLop : "..................")}<br/>
      Họ và tên giáo viên: ${esc(gvName)} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Ngày đánh giá: ....../....../2026</p>
      <table style="font-size:11pt;margin-top:4pt;">
        <thead><tr><th style="width:6%;">TT</th><th>Tiêu chuẩn đánh giá</th><th style="width:12%;">Điểm chuẩn</th><th style="width:12%;">Điểm chấm</th><th style="width:16%;">Ghi chú</th></tr></thead>
        <tbody>
          <tr style="font-weight:bold;"><td style="text-align:center;">A</td><td>KỸ NĂNG THỰC HÀNH</td><td style="text-align:center;">7,0</td><td></td><td></td></tr>
          ${pl3Crit}
          <tr style="font-weight:bold;"><td style="text-align:center;">B</td><td>KIẾN THỨC (Trả lời Phiếu kiểm tra trắc nghiệm)</td><td style="text-align:center;">2,0</td><td></td><td></td></tr>
          <tr><td style="text-align:center;">1</td><td>Câu 1 (đúng đáp án)</td><td style="text-align:center;">0,5</td><td></td><td></td></tr>
          <tr><td style="text-align:center;">2</td><td>Câu 2 (đúng đáp án)</td><td style="text-align:center;">0,5</td><td></td><td></td></tr>
          <tr><td style="text-align:center;">3</td><td>Câu 3 (đúng đáp án)</td><td style="text-align:center;">0,5</td><td></td><td></td></tr>
          <tr><td style="text-align:center;">4</td><td>Câu 4 (đúng đáp án)</td><td style="text-align:center;">0,5</td><td></td><td></td></tr>
          <tr style="font-weight:bold;"><td style="text-align:center;">C</td><td>THÁI ĐỘ VÀ THỜI GIAN</td><td style="text-align:center;">1,0</td><td></td><td></td></tr>
          <tr><td style="text-align:center;">1</td><td>Nghiêm túc, tích cực, đảm bảo an toàn thiết bị và vệ sinh môi trường</td><td style="text-align:center;">0,5</td><td></td><td></td></tr>
          <tr><td style="text-align:center;">2</td><td>Hoàn thành và nộp bài đúng thời gian quy định</td><td style="text-align:center;">0,5</td><td></td><td></td></tr>
          <tr style="font-weight:bold;"><td colspan="2" style="text-align:center;">TỔNG CỘNG</td><td style="text-align:center;">10,0</td><td></td><td></td></tr>
        </tbody>
      </table>
      <p style="margin-top:6pt;"><b>Phân loại đánh giá kết quả (thang điểm 10):</b><br/>
      - Từ 9,0 đến 10 điểm: Xuất sắc &nbsp; | &nbsp; Từ 8,0 đến dưới 9,0 điểm: Giỏi &nbsp; | &nbsp; Từ 7,0 đến dưới 8,0 điểm: Khá<br/>
      - Từ 6,0 đến dưới 7,0 điểm: Trung bình khá &nbsp; | &nbsp; Từ 5,0 đến dưới 6,0 điểm: Trung bình &nbsp; | &nbsp; Dưới 5,0 điểm: Không đạt</p>
      <table class="no-border" style="margin-top:8pt;">
        <tr>
          <td style="width:52%;vertical-align:top;"><b>Nhận xét chung:</b><br/>........................................................<br/>........................................................</td>
          <td style="width:48%;text-align:center;vertical-align:top;">
            <i>Ngày ..... tháng ..... năm 2026</i><br/><b>GIÁO VIÊN ĐÁNH GIÁ</b><br/><i>(Ký, ghi rõ họ tên)</i><br/>
            ${ga.signedByTeacher && sigT ? `<div style="text-align:center;margin:4pt 0;"><img src="${sigT}" width="132" height="46" style="display:block;margin:0 auto;height:46px;width:auto;max-width:160px;"/></div>` : `${SIG_GAP_4}`}
            <b>${esc(gvName)}</b>
          </td>
        </tr>
      </table>

      <!-- PHỤ LỤC 4: PHIẾU HỌC TẬP, KIỂM TRA TRẮC NGHIỆM -->
      <div class="page-break"></div>
      <div style="text-align:center;font-weight:bold;font-size:13pt;">PHỤ LỤC 4</div>
      <h2 style="font-size:13pt;font-weight:bold;margin:2pt 0 6pt 0;">PHIẾU HỌC TẬP, KIỂM TRA TRẮC NGHIỆM</h2>
      <p style="font-weight:bold;">I. Thông tin chung</p>
      <p>1. Bài: ${esc(ga.tenBai)}<br/>
      2. Học viên thực hiện: ........................................................ &nbsp;&nbsp; Lớp: ${esc(lop ? lop.maLop : "..................")}<br/>
      3. Giáo viên đánh giá: ${esc(gvName)} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Điểm kiến thức: ........../2,0</p>
      <p style="font-weight:bold;margin-top:6pt;">II. Bài tập trắc nghiệm (Khoanh tròn vào chữ cái đứng trước phương án đúng nhất – mỗi câu 0,5 điểm)</p>
      ${pl4Qs}
      ${pl4AnsTable}`;
  }

  // =========================================================================
  // 3. QUYẾT ĐỊNH MỞ LỚP (ĐÚNG 2. QD molop, BQL, GD,CN_Lop_TIAL.12.26.pdf — 3 TRANG)
  // =========================================================================
  function renderQDMoLop(settings, lop, students) {
    const nu = students.filter(s => s.gioiTinh === "Nữ").length;
    const sigDir = settings.signatures?.director?.imageData || "";
    const yr = (lop.ngayKhaiGiang || "2026").slice(0, 4) || "2026";
    const dLine = buildDateLine(settings, getDocDateVal(lop, "qd_molop", lop.ngayQDMoLop), "......", yr);
    const soQD = (lop.docMeta && lop.docMeta.qd_molop && lop.docMeta.qd_molop.soVB) || lop.soQDMoLop || "....../QĐ-TTGDNN-GDTX";
    return `${headerND30(settings, soQD, dLine)}
      <h2 style="font-size:14pt;font-weight:bold;margin-top:6pt;">QUYẾT ĐỊNH</h2>
      <div style="text-align:center;font-weight:bold;margin-bottom:2pt;">
        Về việc mở lớp và thành lập Ban quản lý lớp sơ cấp nghề “${esc(lop.tenNgheVN)}”;<br/>
        Mã lớp: ${esc(lop.maLop)}, Khóa: ${esc(lop.khoaHoc)}
      </div>
      <div style="width:180px;border-bottom:1pt solid #000;margin:2pt auto 10pt auto;"></div>
      <p style="text-align:center;font-weight:bold;margin-bottom:8pt;">GIÁM ĐỐC ${esc(settings.tenDonVi)}</p>
      <p class="indent" style="font-style:italic;">Căn cứ Quyết định số 3411/QĐ-UBND ngày 31/12/2025 của Ủy ban nhân dân tỉnh Gia Lai về việc thành lập Trung tâm Giáo dục nghề nghiệp – Giáo dục thường xuyên Hoài Ân trên cơ sở sáp nhập Trung tâm Giáo dục nghề nghiệp – Giáo dục thường xuyên An Lão và Trung tâm Giáo dục nghề nghiệp – Giáo dục thường xuyên Hoài Ân;</p>
      <p class="indent" style="font-style:italic;">Căn cứ Quyết định số 1076/QĐ-UBND ngày 30/3/2026 của Ủy ban nhân dân tỉnh Gia Lai Quy định chức năng, nhiệm vụ, quyền hạn và cơ cấu tổ chức của Trung tâm Giáo dục nghề nghiệp - Giáo dục thường xuyên Hoài Ân;</p>
      <p class="indent" style="font-style:italic;">Căn cứ Thông tư số 42/2015/TT-BLĐTBXH ngày 20/10/2015 của Bộ Lao động Thương binh &amp; Xã hội quy định về đào tạo trình độ sơ cấp; được sửa đổi bổ sung bởi Thông tư 34/2018/TT-BLĐTBXH ngày 26/12/2018 của Bộ Lao động Thương binh &amp; Xã hội;</p>
      <p class="indent" style="font-style:italic;">Căn cứ Công văn số 553/SGDĐT-QLCL, GDNN-GDTX ngày 30/01/2026 của Sở Giáo dục và Đào tạo tỉnh Gia Lai về việc triển khai thực hiện công tác đào tạo nghề cho các đối tượng thuộc hộ nghèo, hộ cận nghèo, hộ mới thoát nghèo, người lao động có thu nhập thấp theo Kế hoạch thực hiện công tác giảm nghèo năm 2026 trên địa bàn tỉnh;</p>
      <p class="indent" style="font-style:italic;">Căn cứ Biên bản xét tuyển lớp sơ cấp nghề “${esc(lop.tenNgheVN)}”; Mã lớp: ${esc(lop.maLop)} của Hội đồng tuyển sinh;</p>
      <p class="indent" style="font-style:italic;">Theo đề nghị của bộ phận Chuyên môn Trung tâm GDNN-GDTX Hoài Ân,</p>
      <p style="text-align:center;font-weight:bold;margin:8pt 0;">QUYẾT ĐỊNH:</p>
      <p class="indent"><b>Điều 1.</b> Mở lớp và thành lập Ban quản lý lớp, phân công giáo viên giảng dạy, giáo viên chủ nhiệm lớp sơ cấp nghề “${esc(lop.tenNgheVN)}”; mã lớp: ${esc(lop.maLop)}, khóa ${esc(lop.khoaHoc)}, gồm các nội dung sau:</p>
      <p style="margin-left:1.0cm;">
        Tên nghề: <b>${esc(lop.tenNgheVN)}</b><br/>
        Mã lớp/Khóa: <b>${esc(lop.maLop)} – Khóa: ${esc(lop.khoaHoc || "01/2026")}</b><br/>
        Số lượng: <b>${students.length} học viên (nữ: ${nu})</b><br/>
        Thời gian đào tạo: <b>0${lop.soThang || (lop.heDaoTao === "thuong_xuyen" ? 1 : 3)} tháng (từ ngày ${esc(fmtDateVN(lop.ngayKhaiGiang))} đến ${esc(fmtDateVN(lop.ngayBeGiang))})</b><br/>
        Địa điểm đào tạo: <b>${esc(lop.diaDiem)}</b><br/>
        Hình thức đào tạo: <b>Tập trung</b>
      </p>
      <p class="indent">Danh sách thành viên Ban quản lý, giáo viên giảng dạy, chủ nhiệm lớp gồm các ông/bà (có tên trong danh sách kèm theo).</p>
      <p class="indent"><b>Điều 2.</b> Trưởng ban quản lý lớp học có nhiệm vụ phân công Phó ban và các thành viên thực hiện nhiệm vụ quản lý lớp học theo đúng quy định hiện hành. Giáo viên tham gia giảng dạy có trách nhiệm tổ chức giảng dạy theo đúng tiến độ đào tạo, đảm bảo nội dung chương trình của nghề đã được ban hành tại Quyết định số 26/QĐ-TTGDNN-GDTX ngày 17/3/2026 của Trung tâm GDNN – GDTX Hoài Ân. Giáo viên chủ nhiệm lớp có trách nhiệm biên chế lớp, theo dõi quản lý, đánh giá tình hình học tập, rèn luyện của học viên và báo cáo tình hình lớp học cho Trưởng ban và các bộ phận có liên quan khi cần.</p>
      <p class="indent"><b>Điều 3.</b> Các bộ phận liên quan của Trung tâm và các Ông/Bà có tên tại Điều 1 căn cứ thi hành quyết định này kể từ ngày ký./.</p>
      <table class="no-border" style="margin-top:14pt;">
        <tr>
          <td style="width:52%;font-size:11pt;vertical-align:top;"><b><i>Nơi nhận:</i></b><br/>- Như Điều 3;<br/>- UBND xã nơi mở lớp;<br/>- Phòng VH-XH xã;<br/>- Lưu: VT, KT, Giáo vụ, HSĐNT.</td>
          <td style="width:48%;text-align:center;vertical-align:top;"><b>${esc(settings.chucVuGiamDoc)}</b><br/>${sigDir ? `<div style="text-align:center;margin:4pt 0;"><img src="${sigDir}" width="132" height="52" style="display:block;margin:0 auto;height:52px;width:auto;max-width:160px;"/></div>` : `${SIG_GAP_4}`}<b>${esc(settings.giamDoc)}</b></td>
        </tr>
      </table>

      <!-- TRANG KÈM THEO: DANH SÁCH BAN QUẢN LÝ & GIÁO VIÊN -->
      <div class="page-break"></div>
      <h2 style="font-size:13.5pt;font-weight:bold;">DANH SÁCH</h2>
      <div style="text-align:center;font-weight:bold;">Các thành viên Ban tổ chức lớp học, giáo viên giảng dạy và giáo viên chủ nhiệm<br/>lớp sơ cấp nghề “${esc(lop.tenNgheVN)}”; Mã lớp: ${esc(lop.maLop)}, Khóa: ${esc(lop.khoaHoc)}</div>
      <div style="text-align:center;font-style:italic;margin-bottom:10pt;">(theo Quyết định số ${esc(lop.soQDMoLop)} của Trung tâm GDNN-GDTX Hoài Ân)</div>
      <table style="font-size:11.5pt;">
        <thead><tr><th style="width:6%;">TT</th><th style="width:22%;">Họ và tên</th><th style="width:18%;">Chức vụ</th><th style="width:24%;">Đơn vị công tác</th><th style="width:20%;">Nhiệm vụ</th><th style="width:10%;">Ghi chú</th></tr></thead>
        <tbody>
          <tr style="font-weight:bold;"><td style="text-align:center;">I</td><td colspan="5">BAN QUẢN LÝ LỚP</td></tr>
          <tr><td style="text-align:center;">1</td><td>${esc(settings.giamDoc)}</td><td>Giám đốc</td><td>Trung tâm GDNN-GDTX Hoài Ân</td><td>Trưởng ban</td><td></td></tr>
          <tr><td style="text-align:center;">2</td><td>${esc(settings.phoGiamDoc)}</td><td>Phó giám đốc</td><td>Trung tâm GDNN-GDTX Hoài Ân</td><td>Phó Trưởng ban</td><td></td></tr>
          <tr><td style="text-align:center;">3</td><td>${esc(settings.keToan)}</td><td>Kế toán</td><td>Trung tâm GDNN-GDTX Hoài Ân</td><td>Ủy viên</td><td></td></tr>
          <tr><td style="text-align:center;">4</td><td>${esc(settings.toTruongVPGV)}</td><td>Tổ trưởng Tổ VP-GV</td><td>Trung tâm GDNN-GDTX Hoài Ân</td><td>Ủy viên, Thư ký</td><td></td></tr>
          <tr><td style="text-align:center;">5</td><td>${esc(settings.vanThu)}</td><td>Văn thư</td><td>Trung tâm GDNN-GDTX Hoài Ân</td><td>Ủy viên</td><td></td></tr>
          <tr style="font-weight:bold;"><td style="text-align:center;">II</td><td colspan="5">PHÂN CÔNG GIÁO VIÊN GIẢNG DẠY, CHỦ NHIỆM LỚP</td></tr>
          <tr><td style="text-align:center;">1</td><td>${esc(lop.giaoVienCN)}</td><td>Giáo viên</td><td>Trung tâm GDNN-GDTX Hoài Ân</td><td>Giảng dạy và chủ nhiệm lớp</td><td></td></tr>
          ${lop.giaoVienPhu ? `<tr><td style="text-align:center;">2</td><td>${esc(lop.giaoVienPhu)}</td><td>Giáo viên</td><td>Trung tâm GDNN-GDTX Hoài Ân</td><td>Giảng dạy</td><td></td></tr>` : ""}
        </tbody>
      </table>`;
  }

  // =========================================================================
  // 4. QĐ CÔNG NHẬN TỐT NGHIỆP (MẪU 172) + DANH SÁCH KÈM THEO (KHỐI KÝ 3 CỘT)
  // =========================================================================
  function renderQDCongNhanTN(settings, lop, students) {
    const passed = students.filter(s => window.GDNN_WORKFLOW.calcStudentCourseResult(s).dat);
    const nuCount = passed.filter(s => s.gioiTinh === "Nữ").length;
    const sigDir = settings.signatures?.director?.imageData || "";
    const rows = passed.map((s, idx) => {
      const r = window.GDNN_WORKFLOW.calcStudentCourseResult(s);
      return `<tr>
        <td style="text-align:center;">${idx + 1}</td>
        <td>${esc(s.hoDem)}</td><td>${esc(s.ten)}</td>
        <td style="text-align:center;">${s.gioiTinh === "Nam" ? esc(s.ngaySinh) : ""}</td>
        <td style="text-align:center;">${s.gioiTinh === "Nữ" ? esc(s.ngaySinh) : ""}</td>
        <td style="text-align:center;">${esc(s.cccd)}</td>
        <td>${esc(s.diaChi)}</td>
        <td style="text-align:center;font-weight:bold;">${r.dtbDisplay.replace(".", ",")}</td>
        <td style="text-align:center;">${esc(r.xepLoaiRL)}</td>
        <td style="text-align:center;font-weight:bold;">${esc(r.xepLoai)}</td>
        <td style="text-align:center;">${esc(s.soHieuCC)}</td>
        <td style="text-align:center;">${esc(s.soVaoSo)}</td>
        <td></td>
      </tr>`;
    }).join("");

    const yr172 = (lop.ngayBeGiang || "2026").slice(0, 4) || "2026";
    const dLine172 = buildDateLine(settings, getDocDateVal(lop, "qd_cntn", lop.ngayQDCongNhanTN), "......", yr172);
    const so172 = (lop.docMeta && lop.docMeta.qd_cntn && lop.docMeta.qd_cntn.soVB) || lop.soQDCongNhanTN || "172/QĐ-TTGDNN-GDTX";
    return `
      <!-- TRANG 1: QUYẾT ĐỊNH CÔNG NHẬN TỐT NGHIỆP (MẪU 172) -->
      ${headerND30(settings, so172, dLine172)}
      <h2 style="font-size:14pt;font-weight:bold;margin-top:6pt;">QUYẾT ĐỊNH</h2>
      <div style="text-align:center;font-weight:bold;margin-bottom:2pt;">
        Về việc công nhận tốt nghiệp và cấp chứng chỉ sơ cấp<br/>
        nghề “${esc(lop.tenNgheVN)}”, mã lớp: ${esc(lop.maLop)} – Khóa: ${esc(lop.khoaHoc)}
      </div>
      <div style="width:180px;border-bottom:1pt solid #000;margin:2pt auto 10pt auto;"></div>
      <p style="text-align:center;font-weight:bold;margin-bottom:8pt;">GIÁM ĐỐC TRUNG TÂM<br/>GIÁO DỤC NGHỀ NGHIỆP – GIÁO DỤC THƯỜNG XUYÊN HOÀI ÂN</p>
      <p class="indent" style="font-style:italic;">Căn cứ Quyết định số 1076/QĐ-UBND ngày 30/3/2026 của Ủy ban nhân dân tỉnh Gia Lai Quy định chức năng, nhiệm vụ, quyền hạn và cơ cấu tổ chức của Trung tâm Giáo dục nghề nghiệp - Giáo dục thường xuyên Hoài Ân;</p>
      <p class="indent" style="font-style:italic;">Căn cứ Thông tư số 42/2015/TT-BLĐTBXH ngày 20/10/2015 của Bộ Lao động Thương binh &amp; Xã hội quy định về đào tạo trình độ sơ cấp; được sửa đổi bổ sung bởi Thông tư 34/2018/TT-BLĐTBXH ngày 26/12/2018 của Bộ Lao động Thương binh &amp; Xã hội;</p>
      <p class="indent" style="font-style:italic;">Căn cứ Biên bản của Hội đồng xét công nhận tốt nghiệp nghề “${esc(lop.tenNgheVN)}”, mã lớp: ${esc(lop.maLop)} – Khóa: ${esc(lop.khoaHoc)};</p>
      <p class="indent" style="font-style:italic;">Xét đề nghị của Hội đồng xét công nhận tốt nghiệp.</p>
      <p style="text-align:center;font-weight:bold;margin:8pt 0;">QUYẾT ĐỊNH:</p>
      <p class="indent"><b>Điều 1.</b> Công nhận tốt nghiệp và cấp chứng chỉ sơ cấp nghề “${esc(lop.tenNgheVN)}”, mã lớp: ${esc(lop.maLop)} – Khóa: ${esc(lop.khoaHoc)} cho <b>${passed.length} học viên</b> tại ${esc(lop.diaDiem)} (có danh sách kèm theo).</p>
      <p class="indent"><b>Điều 2.</b> Giao bộ phận Văn phòng – Giáo vụ phối hợp với bộ phận Chuyên môn hoàn chỉnh các loại hồ sơ, tham mưu Giám đốc ký chứng chỉ và tiến hành cấp phát cho người học theo quy định.</p>
      <p class="indent"><b>Điều 3.</b> Các bộ phận có liên quan của Trung tâm GDNN-GDTX Hoài Ân và các Ông, Bà có tên tại Điều 1 chịu trách nhiệm thi hành Quyết định này./.</p>
      <table class="no-border" style="margin-top:16pt;">
        <tr>
          <td style="width:50%;font-size:11pt;vertical-align:top;"><b><i>Nơi nhận:</i></b><br/>- Như Điều 3;<br/>- Lưu: VT, HSNNT.</td>
          <td style="width:50%;text-align:center;vertical-align:top;"><b>${esc(settings.chucVuGiamDoc)}</b><br/>${sigDir ? `<div style="text-align:center;margin:4pt 0;"><img src="${sigDir}" width="132" height="52" style="display:block;margin:0 auto;height:52px;width:auto;max-width:160px;"/></div>` : `${SIG_GAP_4}`}<b>${esc(settings.giamDoc)}</b></td>
        </tr>
      </table>

      <!-- TRANG 2: DANH SÁCH CÔNG NHẬN TỐT NGHIỆP & CẤP CHỨNG CHỈ -->
      <div class="page-break"></div>
      ${headerND30(settings)}
      <h2 style="font-size:13pt;font-weight:bold;">DANH SÁCH NGƯỜI HỌC ĐƯỢC CÔNG NHẬN TỐT NGHIỆP VÀ CẤP CHỨNG CHỈ SƠ CẤP</h2>
      <div style="text-align:center;font-style:italic;margin-bottom:8pt;">
        (Ban hành kèm theo Quyết định số: ${esc(lop.soQDCongNhanTN)} ngày ${esc(lop.ngayQDCongNhanTN || "...")} của Trung tâm GDNN-GDTX Hoài Ân về việc Công nhận tốt nghiệp và cấp chứng chỉ trình độ sơ cấp nghề ${esc(lop.tenNgheVN)}, mã lớp: ${esc(lop.maLop)} - Khóa: ${esc(lop.khoaHoc)})
      </div>
      <table style="font-size:10pt;">
        <thead>
          <tr>
            <th rowspan="2">STT</th><th rowspan="2" colspan="2">HỌ VÀ TÊN</th><th colspan="2">NGÀY SINH</th><th rowspan="2">Số CCCD</th>
            <th rowspan="2">Hộ khẩu thường trú</th><th rowspan="2">Điểm tổng kết khóa học</th><th rowspan="2">Xếp loại rèn luyện</th>
            <th rowspan="2">Xếp loại tốt nghiệp</th><th rowspan="2">Số hiệu chứng chỉ</th><th rowspan="2">Số vào sổ cấp chứng chỉ</th><th rowspan="2">Ghi chú</th>
          </tr>
          <tr><th>Nam</th><th>Nữ</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <p style="margin-top:6pt;font-style:italic;">*Danh sách này có: ${passed.length} học viên (Nữ: ${nuCount})</p>
      <table class="no-border" style="margin-top:12pt;text-align:center;">
        <tr>
          <td style="width:33%;"><b>NGƯỜI LẬP</b>${SIG_GAP_4}<b>${esc(settings.toTruongVPGV)}</b></td>
          <td style="width:33%;"><b>QUẢN LÝ ĐÀO TẠO</b>${SIG_GAP_4}<b>${esc(settings.phoGiamDoc)}</b></td>
          <td style="width:34%;"><i>${esc(settings.diaDanhKy || "Hoài Ân")}, ngày ..... tháng ..... năm 2026</i><br/><b>${esc(settings.chucVuGiamDoc)}</b>${SIG_GAP_4}<b>${esc(settings.giamDoc)}</b></td>
        </tr>
      </table>`;
  }

  // =========================================================================
  // 5. DANH SÁCH KÝ NHẬN TIỀN ĂN (KHỚP 100% SHEET "Ký nhan" FILE EXCEL MẪU)
  // =========================================================================
  function renderBangTienAn(settings, lop, students) {
    const donGia = Number((lop.duToanConfig && lop.duToanConfig.hoTroTienAnNgay) || 50000);
    const diLai = Number((lop.duToanConfig && lop.duToanConfig.hoTroDiLaiKhoa) || 0);
    const yr = (lop.ngayBeGiang || "2026").slice(0, 4) || "2026";
    const endMonth = (lop.ngayBeGiang || "2026-12-01").slice(5, 7) || "12";
    const tuNgay = window.GDNN_CERT ? window.GDNN_CERT.formatDateVN(lop.ngayKhaiGiang) : lop.ngayKhaiGiang;
    const denNgay = window.GDNN_CERT ? window.GDNN_CERT.formatDateVN(lop.ngayBeGiang) : lop.ngayBeGiang;
    let totalDays = 0, totalDiLai = 0, totalMoney = 0;

    const rows = students.map((s, idx) => {
      const eligible = window.GDNN_WORKFLOW.isPolicyEligibleForMeal(s.doiTuong);
      const days = eligible ? Number(s.soNgayThucHoc || 0) : 0;
      const dl = eligible && days > 0 ? diLai : 0;
      const amt = days * donGia + dl;
      totalDays += days; totalDiLai += dl; totalMoney += amt;
      return `<tr>
        <td style="text-align:center;">${idx + 1}</td>
        <td>${esc(s.hoDem)}</td><td>${esc(s.ten)}</td>
        <td style="text-align:center;">${s.gioiTinh === "Nam" ? esc(s.ngaySinh) : ""}</td>
        <td style="text-align:center;">${s.gioiTinh === "Nữ" ? esc(s.ngaySinh) : ""}</td>
        <td style="text-align:center;">${esc(s.cccd)}</td>
        <td>${esc(s.diaChi || lop.diaDiem)}</td>
        <td style="text-align:center;">${days}</td>
        <td style="text-align:right;">${donGia.toLocaleString("vi-VN")}</td>
        <td style="text-align:right;">${dl.toLocaleString("vi-VN")}</td>
        <td style="text-align:right;font-weight:bold;">${amt.toLocaleString("vi-VN")}</td>
        <td></td>
      </tr>`;
    }).join("");

    const dLineTa = buildDateLine(settings, getDocDateVal(lop, "tien_an", lop.ngayKyTienAn), endMonth, yr);
    return `${headerND30(settings, "", dLineTa)}
      <h2 style="font-size:13pt;font-weight:bold;margin:4pt 0 2pt 0;">DANH SÁCH HỌC VIÊN LAO ĐỘNG NÔNG THÔN HỌC NGHỀ ĐƯỢC HỖ TRỢ TIỀN ĂN, ĐI LẠI</h2>
      <div style="text-align:center;font-weight:bold;font-size:11.5pt;">Nghề: ${esc(lop.tenNgheVN)}; Mã lớp: ${esc(lop.maLop)} - Năm ${yr}; Trình độ đào tạo: ${esc(lop.trinhDo)}</div>
      <div style="text-align:center;font-style:italic;font-size:11.5pt;margin-bottom:8pt;">Thời gian đào tạo: Từ ngày ${esc(tuNgay)} đến ngày ${esc(denNgay)}, Tại ${esc(lop.diaDiem)}</div>
      <table style="font-size:10pt;">
        <thead>
          <tr>
            <th rowspan="2" style="width:4%;">Số<br/>TT</th>
            <th rowspan="2" colspan="2" style="width:17%;">Họ và tên</th>
            <th colspan="2" style="width:15%;">Năm sinh</th>
            <th rowspan="2" style="width:11%;">Số<br/>CCCD</th>
            <th rowspan="2" style="width:16%;">Hộ khẩu<br/>thường trú</th>
            <th colspan="2" style="width:13%;">Hỗ trợ tiền ăn</th>
            <th rowspan="2" style="width:7%;">Hỗ trợ tiền đi lại<br/>(đồng/khóa)</th>
            <th rowspan="2" style="width:9%;">Tổng số tiền<br/>được hỗ trợ (đồng)</th>
            <th rowspan="2" style="width:8%;">Ký nhận<br/>(Ký, ghi rõ họ tên)</th>
          </tr>
          <tr><th>Nam</th><th>Nữ</th><th>Số ngày được hỗ trợ (ngày)</th><th>Số tiền được hỗ trợ (đồng/ngày)</th></tr>
        </thead>
        <tbody>
          ${rows}
          <tr style="font-weight:bold;">
            <td colspan="7" style="text-align:center;">Tổng cộng</td>
            <td style="text-align:center;">${totalDays}</td><td></td>
            <td style="text-align:right;">${totalDiLai.toLocaleString("vi-VN")}</td>
            <td style="text-align:right;">${totalMoney.toLocaleString("vi-VN")}</td><td></td>
          </tr>
        </tbody>
      </table>
      <p style="margin-top:6pt;font-style:italic;"><b>Số tiền bằng chữ:</b> ${esc(window.GDNN_WORKFLOW.numberToVietnameseWords(totalMoney))}</p>
      <table class="no-border" style="margin-top:12pt;text-align:center;">
        <tr>
          <td style="width:50%;"><b>NGƯỜI LẬP</b>${SIG_GAP_4}<b>${esc(settings.keToan || "Lê Thị Phước")}</b></td>
          <td style="width:50%;"><i>${dLineTa}</i><br/><b>${esc(settings.chucVuGiamDoc || "GIÁM ĐỐC")}</b>${SIG_GAP_4}<b>${esc(settings.giamDoc || "Nguyễn Thanh Trực")}</b></td>
        </tr>
      </table>`;
  }

  // =========================================================================
  // 6. DỰ TOÁN 2026 (KHỚP 100% DU TOAN TIAL.12.26_Chính thức.xls)
  // =========================================================================
  function renderDuToan2026Doc(settings, fin) {
    const { lop, phanARows, tongPhanA, phanB, phanC, dmQuanLy3966, detail3966 } = fin;
    const ct = phanB.chiTiet;
    return `${headerND30(settings)}
      <h2 style="font-size:13.5pt;font-weight:bold;">DỰ TOÁN KINH PHÍ ĐÀO TẠO NGHỀ ${esc(String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase())}<br/>LỚP ${esc(lop.maLop)}</h2>
      <p style="font-weight:bold;margin-top:6pt;">I. Thông tin chung</p>
      <p style="margin-left:14pt;">
        - Tên cơ sở đào tạo: ${esc(settings.tenDonVi)}<br/>
        - Tên nghề: ${esc(lop.tenNgheVN)}<br/>
        - Trình độ đào tạo: ${esc(lop.trinhDo || (lop.heDaoTao === "thuong_xuyen" ? "Đào tạo thường xuyên (< 3 tháng)" : "Sơ cấp bậc 1"))}<br/>
        - Địa điểm: ${esc(lop.diaDiem)}<br/>
        - Thời gian đào tạo: ${lop.soThang || (lop.heDaoTao === "thuong_xuyen" ? 1 : 3)} tháng (Có Kế hoạch chi tiết kèm theo)<br/>
        - Số lượng học viên: <b>${fin.siSo} học viên.</b>
      </p>
      <p style="font-weight:bold;margin:6pt 0 4pt 0;">II. Dự toán</p>
      <table style="font-size:10.5pt;">
        <thead><tr>
          <th style="width:6%;">TT</th><th>Nội dung</th><th style="width:10%;">Đơn vị tính</th><th style="width:8%;">Số lượng</th>
          <th style="width:18%;">Đơn giá theo Thông tư 152/2016/TT-BTC, TT 55 &amp; QĐ 3966/QĐ-UBND (đồng)</th>
          <th style="width:14%;">Đơn giá áp theo thực tế (đồng)</th><th style="width:15%;">Thành tiền (đồng)</th>
        </tr></thead>
        <tbody>
          <tr style="font-weight:bold;"><td colspan="6">A. Kinh phí hỗ trợ đào tạo</td><td style="text-align:right;">${tongPhanA.toLocaleString("vi-VN")}</td></tr>
          ${phanARows.map((r, i) => `<tr><td style="text-align:center;">${i + 1}</td><td>${esc(r.label)}</td><td style="text-align:center;">Học viên</td><td style="text-align:center;">${r.count}</td><td style="text-align:right;">${r.tran.toLocaleString("vi-VN")}</td><td style="text-align:right;">${r.donGiaThucTe.toLocaleString("vi-VN")}</td><td style="text-align:right;">${r.thanhTien.toLocaleString("vi-VN")}</td></tr>`).join("")}
          <tr style="font-weight:bold;"><td colspan="6">B. Kinh phí chi phí đào tạo</td><td style="text-align:right;">${phanB.tong.toLocaleString("vi-VN")}</td></tr>
          <tr style="font-weight:bold;"><td style="text-align:center;">I</td><td colspan="5">Chi phí chung</td><td style="text-align:right;">${phanB.I.toLocaleString("vi-VN")}</td></tr>
          <tr><td style="text-align:center;">1</td><td>Tuyển sinh</td><td style="text-align:center;">Học viên</td><td style="text-align:center;">${fin.siSo}</td><td style="text-align:right;">200.000</td><td style="text-align:right;">${fin.cfg.tuyenSinhHV.toLocaleString("vi-VN")}</td><td style="text-align:right;">${ct.b1_tuyenSinh.toLocaleString("vi-VN")}</td></tr>
          <tr><td style="text-align:center;">2</td><td>Khai giảng, bế giảng</td><td style="text-align:center;">Lần</td><td style="text-align:center;">2</td><td style="text-align:right;">1.500.000</td><td style="text-align:right;">${fin.cfg.khaiBeGiangLan.toLocaleString("vi-VN")}</td><td style="text-align:right;">${ct.b1_khaiBe.toLocaleString("vi-VN")}</td></tr>
          <tr><td style="text-align:center;">3</td><td>Hội đồng xét công nhận tốt nghiệp</td><td style="text-align:center;">Người</td><td style="text-align:center;">5</td><td style="text-align:right;">200.000</td><td style="text-align:right;">${fin.cfg.hoiDongTNNguoi.toLocaleString("vi-VN")}</td><td style="text-align:right;">${ct.b1_hdXetTN.toLocaleString("vi-VN")}</td></tr>
          <tr><td style="text-align:center;">4</td><td>Phôi in và cấp chứng chỉ</td><td style="text-align:center;">Cái</td><td style="text-align:center;">${fin.siSo}</td><td style="text-align:right;">50.000</td><td style="text-align:right;">${fin.cfg.phoiBangCai.toLocaleString("vi-VN")}</td><td style="text-align:right;">${ct.b1_phoiBang.toLocaleString("vi-VN")}</td></tr>
          <tr><td style="text-align:center;">5</td><td>Hồ sơ tuyển sinh, đào tạo, giáo trình, tài liệu học, văn phòng phẩm</td><td style="text-align:center;">Bộ</td><td style="text-align:center;">${fin.siSo}</td><td style="text-align:right;">60.000</td><td style="text-align:right;">${fin.cfg.hoSoVPPBo.toLocaleString("vi-VN")}</td><td style="text-align:right;">${ct.b1_hoSoVPP.toLocaleString("vi-VN")}</td></tr>
          <tr style="font-weight:bold;"><td style="text-align:center;">II</td><td colspan="5">Chi phí lao động</td><td style="text-align:right;">${phanB.II.toLocaleString("vi-VN")}</td></tr>
          <tr><td style="text-align:center;">1</td><td>Giảng dạy lý thuyết</td><td style="text-align:center;">Giờ</td><td style="text-align:center;">${ct.soGioLT}</td><td style="text-align:right;">129.300</td><td style="text-align:right;">${fin.cfg.donGiaGioDayThucTe.toLocaleString("vi-VN")}</td><td style="text-align:right;">${ct.b2_lt.toLocaleString("vi-VN")}</td></tr>
          <tr><td style="text-align:center;">2</td><td>Giảng dạy thực hành</td><td style="text-align:center;">Giờ</td><td style="text-align:center;">${ct.soGioTHKT}</td><td style="text-align:right;">129.300</td><td style="text-align:right;">${fin.cfg.donGiaGioDayThucTe.toLocaleString("vi-VN")}</td><td style="text-align:right;">${ct.b2_th.toLocaleString("vi-VN")}</td></tr>
          <tr><td style="text-align:center;">3</td><td>Cán bộ quản lý</td><td style="text-align:center;">Lớp</td><td style="text-align:center;">1</td><td style="text-align:right;">${dmQuanLy3966.toLocaleString("vi-VN")}</td><td style="text-align:right;">${ct.b2_ql.toLocaleString("vi-VN")}</td><td style="text-align:right;">${ct.b2_ql.toLocaleString("vi-VN")}</td></tr>
          <tr><td style="text-align:center;font-weight:bold;">III</td><td>Chi phí thiết bị / Bảo trì, bảo dưỡng</td><td style="text-align:center;">Lớp</td><td style="text-align:center;">1</td><td style="text-align:right;">${(detail3966 ? detail3966.III : 0).toLocaleString("vi-VN")}</td><td style="text-align:right;">${phanB.III.toLocaleString("vi-VN")}</td><td style="text-align:right;">${phanB.III.toLocaleString("vi-VN")}</td></tr>
          <tr><td style="text-align:center;font-weight:bold;">IV</td><td>Chi phí nguyên vật liệu</td><td style="text-align:center;">Lớp</td><td style="text-align:center;">1</td><td style="text-align:right;">${(detail3966 ? detail3966.IV : 0).toLocaleString("vi-VN")}</td><td style="text-align:right;">${phanB.IV.toLocaleString("vi-VN")}</td><td style="text-align:right;">${phanB.IV.toLocaleString("vi-VN")}</td></tr>
          <tr><td style="text-align:center;font-weight:bold;">V</td><td>Chi phí điện năng</td><td style="text-align:center;">Lớp</td><td style="text-align:center;">1</td><td style="text-align:right;">${(detail3966 ? detail3966.V : 0).toLocaleString("vi-VN")}</td><td style="text-align:right;">${phanB.V.toLocaleString("vi-VN")}</td><td style="text-align:right;">${phanB.V.toLocaleString("vi-VN")}</td></tr>
          <tr style="font-weight:bold;"><td style="text-align:center;">VI</td><td colspan="5">Định mức chi phí cơ sở vật chất (${ct.isLuuDong ? "Dạy học lưu động" : "Dạy tại Trung tâm"})</td><td style="text-align:right;">${phanB.VI.toLocaleString("vi-VN")}</td></tr>
          <tr><td style="text-align:center;">1</td><td>Thuê phòng học</td><td style="text-align:center;">Tháng</td><td style="text-align:center;">${ct.isLuuDong ? ct.soThang : 0}</td><td style="text-align:right;">2.000.000</td><td style="text-align:right;">${fin.cfg.thuePhongThang.toLocaleString("vi-VN")}</td><td style="text-align:right;">${phanB.VI.toLocaleString("vi-VN")}</td></tr>
          <tr style="font-weight:bold;"><td style="text-align:center;">C</td><td colspan="5">Kinh phí hỗ trợ theo NQ số 39/2025/NQ-HĐND ngày 09/12/2025 của HĐND tỉnh Gia Lai (${fin.soHVHuongAn} HV × ${fin.soNgayKH} ngày × ${fin.cfg.hoTroTienAnNgay.toLocaleString("vi-VN")}đ)</td><td style="text-align:right;">${phanC.tongDuToan.toLocaleString("vi-VN")}</td></tr>
          <tr style="font-weight:bold;font-size:11.5pt;"><td colspan="6">TỔNG DỰ TOÁN (B + C)</td><td style="text-align:right;">${fin.tongDuToanBC.toLocaleString("vi-VN")}</td></tr>
        </tbody>
      </table>
      <p style="margin-top:6pt;"><b>Bằng chữ:</b> <i>${esc(fin.bangChuDuToan)}</i></p>
      <table class="no-border" style="margin-top:14pt;text-align:center;">
        <tr>
          <td style="width:50%;"><b>Kế toán</b>${SIG_GAP_4}<b>${esc(settings.keToan)}</b></td>
          <td style="width:50%;"><i>${esc(settings.diaDanhKy || "Hoài Ân")}, ngày ..... tháng ..... năm 2026</i><br/><b>${esc(settings.chucVuGiamDoc)}</b>${SIG_GAP_4}<b>${esc(settings.giamDoc)}</b></td>
        </tr>
      </table>`;
  }

  // =========================================================================
  // 7. ĐỀ KIỂM TRA CÂN BẰNG 25% (KHỚP 100% Kiem_tra_modun_1.docx)
  // =========================================================================
  function generateBalancedExamDoc(settings, lop, opts = {}) {
    // Tương thích ngược nếu gọi theo kiểu cũ (settings, lop, moduleName, rawQuestions)
    if (typeof opts === "string") {
      opts = { moduleTitle: opts, rawQuestions: arguments[3] || [], mode: "tich_hop" };
    }
    const mode = opts.mode || "tich_hop"; // tich_hop | thuc_hanh | ly_thuyet
    const examForm = opts.examForm || opts.thSubtype || "ktmd"; // ktdk1 | ktdk2 | ktmd
    const moduleCode = opts.moduleCode || "MĐ 01";
    const bankItem = (window.GDNN_EXAM_BANK && window.GDNN_EXAM_BANK[moduleCode]) || {};
    const moduleTitle = opts.moduleTitle || bankItem.title || "MÔ ĐUN 01: AN TOÀN LAO ĐỘNG VÀ AN NINH MẠNG";
    const customQs = Array.isArray(opts.rawQuestions) && opts.rawQuestions.length ? opts.rawQuestions : (bankItem.mcqs || []);

    const rubricKey = (examForm === "ktdk1") ? "ktdk1" : (examForm === "ktdk2" ? "ktdk2" : "ktmd_th");
    const customRubric = Array.isArray(opts.rubricRows) && opts.rubricRows.length
      ? opts.rubricRows
      : (bankItem[rubricKey] || bankItem.ktmd_th || bankItem.ktdk1 || []);

    const defaultTitleByForm = examForm === "ktdk1"
      ? "ĐỀ KIỂM TRA ĐỊNH KỲ SỐ 1"
      : (examForm === "ktdk2" ? "ĐỀ KIỂM TRA ĐỊNH KỲ SỐ 2" : "ĐỀ KIỂM TRA KẾT THÚC MÔ ĐUN");
    const examTitle = (opts.customTitle && opts.customTitle.trim()) ? opts.customTitle.trim().toUpperCase() : defaultTitleByForm;
    const examTypeLabel = mode === "thuc_hanh" ? "Thực hành" : (mode === "ly_thuyet" ? "Lý thuyết" : "Tích hợp");
    const defaultDur = mode === "tich_hop" ? 120 : (examForm === "ktmd" ? 60 : 45);
    const durationMin = Number(opts.durationMin) > 0 ? Number(opts.durationMin) : defaultDur;
    const rubricTotal = mode === "thuc_hanh" ? "10.0" : "7.0";

    // QUY TẮC TRỘN ĐỀ NGHIÊM NGẶT THEO MA TRẬN — KHÔNG TRÙNG LẶP — KHÔNG SAI KHÓA ĐÁP ÁN — CÂN BẰNG 25%
    let qs = [];
    const counts = { A: 0, B: 0, C: 0, D: 0 };
    const matrixStats = { nb: 0, th: 0, vd: 0 };
    const examCode = opts.examCode || "0001";
    const qaWarnings = [];

    if (mode === "tich_hop" || mode === "ly_thuyet") {
      // 1. Khử trùng lặp tuyệt đối theo nội dung câu hỏi chuẩn hóa
      const seenQ = new Set();
      const uniquePool = [];
      customQs.forEach((item, origIdx) => {
        if (!item || !item.q) return;
        const normQ = String(item.q).toLowerCase().replace(/\s+/g, " ").trim();
        if (!normQ || seenQ.has(normQ)) return;
        seenQ.add(normQ);
        const optsArr = Array.isArray(item.opts) ? item.opts.map(x => String(x || "").trim()) : ["", "", "", ""];
        while (optsArr.length < 4) optsArr.push("...");
        // Phân tầng ma trận 3 mức độ: Nhận biết (đầu), Thông hiểu (giữa), Vận dụng (cuối) nếu câu chưa gắn sẵn level
        const level = item.level || (origIdx < Math.ceil(customQs.length * 0.4) ? "NB" : (origIdx < Math.ceil(customQs.length * 0.8) ? "TH" : "VD"));
        uniquePool.push({ q: String(item.q).trim(), opts: optsArr.slice(0, 4), ans: Math.max(0, Math.min(3, Number(item.ans || 0))), level });
      });

      const requestedCount = opts.questionCount || Math.min(uniquePool.length, 12);
      if (requestedCount > uniquePool.length) {
        qaWarnings.push(`Kho hiện có ${uniquePool.length} câu duy nhất (yêu cầu ${requestedCount} câu) — đã lấy toàn bộ ${uniquePool.length} câu không trùng lặp.`);
      }
      const qCount = Math.min(requestedCount, uniquePool.length);

      // 2. Chọn câu theo Ma trận (40% Nhận biết — 40% Thông hiểu — 20% Vận dụng)
      const shuffleArr = (arr) => {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      };
      const nbPool = shuffleArr(uniquePool.filter(x => x.level === "NB"));
      const thPool = shuffleArr(uniquePool.filter(x => x.level === "TH"));
      const vdPool = shuffleArr(uniquePool.filter(x => x.level === "VD"));

      const targetNB = Math.round(qCount * 0.4);
      const targetTH = Math.round(qCount * 0.4);
      const targetVD = Math.max(0, qCount - targetNB - targetTH);

      const picked = [
        ...nbPool.slice(0, targetNB),
        ...thPool.slice(0, targetTH),
        ...vdPool.slice(0, targetVD)
      ];
      // Bù nếu một tầng thiếu câu (tuyệt đối không trùng lặp)
      if (picked.length < qCount) {
        const pickedSet = new Set(picked.map(x => x.q));
        const rest = shuffleArr(uniquePool.filter(x => !pickedSet.has(x.q)));
        picked.push(...rest.slice(0, qCount - picked.length));
      }

      // Xáo trộn thứ tự câu cuối cùng theo mã đề (vẫn giữ phủ đều ma trận)
      const orderedPicked = shuffleArr(picked);
      orderedPicked.forEach(x => {
        if (x.level === "NB") matrixStats.nb++;
        else if (x.level === "TH") matrixStats.th++;
        else matrixStats.vd++;
      });

      // 3. Phân bổ vị trí đáp án cân bằng 25% tuyệt đối, đồng thời khóa đáp án "Tất cả đều đúng" ở D
      const isLockDText = (txt) => /(tất cả đều đúng|cả a,\s*b,\s*c|cả 3 phương án|tất cả các phương án trên|cả ba đáp án)/i.test(String(txt || ""));
      const targetCounts = [0, 0, 0, 0];
      for (let i = 0; i < orderedPicked.length; i++) targetCounts[i % 4]++;

      // Gán trước các câu mà đáp án ĐÚNG có dạng "Tất cả đều đúng" vào D (slot 3)
      const assignedSlots = new Array(orderedPicked.length).fill(-1);
      orderedPicked.forEach((item, idx) => {
        if (isLockDText(item.opts[item.ans]) && targetCounts[3] > 0) {
          assignedSlots[idx] = 3;
          targetCounts[3]--;
        }
      });

      // Tạo mảng slot còn lại đúng cân bằng 25% và xáo trộn
      const remainingSlots = [];
      for (let s = 0; s < 4; s++) {
        for (let c = 0; c < targetCounts[s]; c++) remainingSlots.push(s);
      }
      const shuffledSlots = shuffleArr(remainingSlots);
      let sPtr = 0;
      for (let i = 0; i < orderedPicked.length; i++) {
        if (assignedSlots[i] === -1) assignedSlots[i] = shuffledSlots[sPtr++];
      }

      const letters = ["A", "B", "C", "D"];
      qs = orderedPicked.map((item, idx) => {
        const correctText = item.opts[item.ans];
        const distractors = item.opts.filter((_, i) => i !== item.ans);
        // Nếu có phương án nhiễu là "Tất cả đều đúng", giữ nó ở vị trí cuối (D) nếu D không phải là đáp án đúng
        const lockedDistIdx = distractors.findIndex(isLockDText);
        let tPos = assignedSlots[idx];
        const finalOpts = new Array(4).fill(null);
        finalOpts[tPos] = correctText;

        let remainingDist = distractors.slice();
        if (lockedDistIdx >= 0 && tPos !== 3) {
          finalOpts[3] = distractors[lockedDistIdx];
          remainingDist.splice(lockedDistIdx, 1);
        }
        remainingDist = shuffleArr(remainingDist);
        let di = 0;
        for (let p = 0; p < 4; p++) {
          if (finalOpts[p] === null) finalOpts[p] = remainingDist[di++] || "";
        }

        // Hậu kiểm tự động (Self-Verification): xác nhận 100% khóa đáp án khớp văn bản đáp án đúng gốc!
        const verifiedPos = finalOpts.indexOf(correctText);
        if (verifiedPos !== tPos) {
          tPos = verifiedPos >= 0 ? verifiedPos : tPos;
        }
        const letter = letters[tPos];
        counts[letter]++;
        return { q: item.q, opts: finalOpts, ansIdx: tPos, ansLetter: letter, level: item.level, _expectedText: correctText };
      });
    }

    const qaIntegrityOk = qs.every(x => x.opts[x.ansIdx] === x._expectedText) && (new Set(qs.map(x => x.q)).size === qs.length);
    const sigApp = settings.signatures?.approver?.imageData || "";
    const headerHtml = `
      <table style="width:100%;table-layout:fixed;border-collapse:collapse;font-size:11.5pt;">
        <colgroup><col style="width:45%;"/><col style="width:55%;"/></colgroup>
        <tr>
          <td style="width:45%;text-align:center;vertical-align:top;padding:5pt 6pt;">
            <b>SỞ GDĐT GIA LAI</b><br/><b style="white-space:nowrap;">${esc(compactUnitName(settings.tenDonVi))}</b><br/>------o0o------<br/>
            <div style="text-align:left;margin-top:6pt;line-height:1.45;">
              Họ và tên: ..................................................<br/>
              SBD: ....................... &nbsp; Lớp: <b>${esc(lop ? lop.maLop : "..................")}</b>
            </div>
          </td>
          <td style="width:55%;text-align:center;vertical-align:top;padding:5pt 6pt;">
            <b>${esc(examTitle)}</b><br/>
            <b>${esc(moduleTitle)}</b><br/>
            <b>NGHỀ: ${esc(lop ? String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase() : "KỸ NĂNG SỬ DỤNG CNTT CƠ BẢN")}</b><br/>
            Đề kiểm tra: ${esc(examTypeLabel)}${mode !== "thuc_hanh" ? ` &nbsp;|&nbsp; <b>Mã đề: ${esc(examCode)}</b>` : ""}<br/>
            <i>Thời gian: ${durationMin} phút (Không kể thời gian phát đề)</i>
          </td>
        </tr>
      </table>
      <div style="text-align:center;font-size:10.5pt;letter-spacing:0.5pt;margin:3pt 0;overflow:hidden;white-space:nowrap;">................................................................................................................................................</div>
      <table style="width:100%;table-layout:fixed;border-collapse:collapse;text-align:center;font-size:11.5pt;">
        <colgroup><col style="width:20%;"/><col style="width:20%;"/><col style="width:20%;"/><col style="width:20%;"/><col style="width:20%;"/></colgroup>
        <tr><th>Cán bộ duyệt đề</th><th>Giám thị</th><th>Giám khảo</th><th>Điểm bằng số</th><th>Điểm bằng chữ</th></tr>
        <tr style="height:54pt;"><td>${sigApp ? `<img src="${sigApp}" style="height:46px;max-width:100%;margin:auto;display:block;"/>` : ""}</td><td></td><td></td><td></td><td></td></tr>
      </table>`;

    let mcqSectionHtml = "";
    let answerPageHtml = "";
    if ((mode === "tich_hop" || mode === "ly_thuyet") && qs.length > 0) {
      const totalPts = mode === "ly_thuyet" ? 10.0 : 3.0;
      const perQ = (totalPts / qs.length).toFixed(2);
      const secTitle = mode === "ly_thuyet"
        ? `PHẦN TRẮC NGHIỆM LÝ THUYẾT (${totalPts.toFixed(1)} điểm - Mỗi câu ${perQ} điểm)`
        : `I. PHẦN TRẮC NGHIỆM (${totalPts.toFixed(1)} điểm - Mỗi câu ${perQ} điểm)`;
      const qHtml = qs.map((x, i) => `
        <p style="margin:5pt 0 1.5pt 0;"><b>Câu ${i + 1}:</b> ${esc(x.q)}</p>
        <div style="margin:0 0 3pt 14pt;line-height:1.35;">
          <b>A.</b> ${esc(x.opts[0])}<br/><b>B.</b> ${esc(x.opts[1])}<br/><b>C.</b> ${esc(x.opts[2])}<br/><b>D.</b> ${esc(x.opts[3])}
        </div>`).join("");
      mcqSectionHtml = `<p style="font-weight:bold;margin:8pt 0 2pt 0;">${secTitle}</p>
        <p style="font-style:italic;margin:0 0 5pt 0;">Hãy khoanh tròn vào câu trả lời có kết quả đúng nhất</p>${qHtml}`;

      let ansTables = "";
      for (let st = 0; st < qs.length; st += 12) {
        const ch = qs.slice(st, st + 12);
        ansTables += `<table style="margin-bottom:6pt;font-size:11pt;"><thead><tr>${ch.map((_, i) => `<th style="text-align:center;">C.${st + i + 1}</th>`).join("")}</tr></thead>
          <tbody><tr>${ch.map(x => `<td style="text-align:center;font-weight:bold;">${x.ansLetter}</td>`).join("")}</tr></tbody></table>`;
      }
      answerPageHtml = `<div class="page-break"></div>
        <h2 style="font-size:13pt;font-weight:bold;">ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM<br/>(${esc(examTitle)} — ${esc(moduleTitle)})</h2>
        <p><b>I. PHẦN TRẮC NGHIỆM (${totalPts.toFixed(1)} điểm - Mỗi câu ${perQ} điểm)</b> — <i>Phân bố cân bằng 25%: ${counts.A}A – ${counts.B}B – ${counts.C}C – ${counts.D}D</i></p>
        ${ansTables}
        ${mode === "tich_hop" ? `<p style="margin-top:8pt;"><b>II. PHẦN THỰC HÀNH KỸ NĂNG NGHỀ (${rubricTotal} điểm)</b><br/>Giáo viên chấm điểm trực tiếp dựa trên bảng Yêu cầu công việc (Rubric) trong đề thi Thực hành của học viên.</p>` : ""}`;
    }

    let thSectionHtml = "";
    if (mode === "tich_hop" || mode === "thuc_hanh") {
      const thHeading = mode === "thuc_hanh"
        ? `PHẦN THỰC HÀNH KỸ NĂNG NGHỀ (${rubricTotal} điểm)`
        : `II. PHẦN THỰC HÀNH KỸ NĂNG NGHỀ (${rubricTotal} điểm)`;
      const rRows = (customRubric || []).map(r => {
        const isMain = ["I", "II", "III", "IV"].includes(String(r.tt || "").trim());
        return `<tr style="${isMain ? "font-weight:bold;" : ""}">
          <td style="text-align:center;">${esc(r.tt)}</td>
          <td>${esc(r.nd).replace(/\n/g, "<br/>")}</td>
          <td style="text-align:center;">${esc(r.diem)}</td>
          <td></td>
        </tr>`;
      }).join("");
      thSectionHtml = `
        <p style="font-weight:bold;margin:10pt 0 3pt 0;">${thHeading}</p>
        <p style="margin:0 0 5pt 0;"><b>Đề:</b> <i>Anh/Chị hãy thực hiện các yêu cầu dưới đây trực tiếp trên máy tính. Kết quả lưu vào thư mục làm việc theo quy định.</i></p>
        <table style="width:100%;table-layout:fixed;font-size:11pt;">
          <colgroup><col style="width:7%;"/><col style="width:55%;"/><col style="width:14%;"/><col style="width:24%;"/></colgroup>
          <thead><tr><th>TT</th><th>Nội dung yêu cầu</th><th>Điểm tối đa</th><th>GV Nhận xét, ghi điểm</th></tr></thead>
          <tbody>
            ${rRows}
            <tr style="font-weight:bold;"><td colspan="2" style="text-align:center;">Tổng cộng:</td><td style="text-align:center;">${rubricTotal}</td><td></td></tr>
          </tbody>
        </table>
        ${mode === "thuc_hanh" ? `<p style="font-style:italic;margin-top:6pt;">Ghi chú: Đối với bài kiểm tra Thực hành, Giáo viên thu lại đề và chấm điểm, nhận xét trực tiếp trên đề thi của học viên.</p>` : ""}`;
    }

    const html = headerHtml + mcqSectionHtml + thSectionHtml + answerPageHtml;
    const examObj = {
      settings, lop, examTitle, moduleTitle, moduleCode, examTypeLabel, durationMin,
      mode, examForm, qs, counts, rubricRows: customRubric, rubricTotal, sigApproverDataUrl: sigApp
    };
    examObj.examCode = examCode; examObj.matrixStats = matrixStats; examObj.qaIntegrityOk = qaIntegrityOk;
    return { html, counts, matrixStats, examCode, qaIntegrityOk, qaWarnings, answers: qs.map(x => x.ansLetter), examObj };
  }


  // =========================================================================
  // 8. BỔ SUNG ĐẦY ĐỦ HỒ SƠ MỞ LỚP & KẾT THÚC LỚP (ĐÚNG FILE PDF/DOC GỐC)
  // =========================================================================
  function renderBienBanXetTuyen(settings, lop, students) {
    const nu = students.filter(s => s.gioiTinh === "Nữ").length;
    const enough6 = students.filter(s => window.GDNN_WORKFLOW.countChecklistDone(s) === 6).length;
    const yr = (lop.ngayKhaiGiang || "2026").slice(0, 4) || "2026";
    const bbMeta = (lop.docMeta && lop.docMeta.bb_xettuyen) || {};
    const bbDateVal = bbMeta.ngayKy || lop.ngayBienBanXetTuyen || "";
    const bbParts = parseDatePartsVN(bbDateVal);
    const bbDateText = bbParts ? `ngày ${bbParts.d} tháng ${bbParts.m} năm ${bbParts.y}` : `ngày ..... tháng ..... năm ${yr}`;
    const bbGio = esc(bbMeta.gioHop || lop.gioBienBanXetTuyen || "09h30");
    const dLine = buildDateLine(settings, bbDateVal, "......", yr);
    return `${headerND30(settings, "", dLine)}
      <h2 style="font-size:14pt;font-weight:bold;margin-top:6pt;">BIÊN BẢN XÉT TUYỂN</h2>
      <div style="text-align:center;font-weight:bold;">Lớp sơ cấp nghề: ${esc(lop.tenNgheVN)}</div>
      <div style="text-align:center;font-weight:bold;">Mã lớp/Khóa: ${esc(lop.maLop)} – Khóa: ${esc(lop.khoaHoc)}</div>
      <div style="text-align:center;font-style:italic;margin-bottom:8pt;">Địa điểm đào tạo: ${esc(lop.diaDiem)}</div>
      <p style="font-weight:bold;">I. THỜI GIAN, ĐỊA ĐIỂM, THÀNH PHẦN</p>
      <p>1. Thời gian: Lúc ${bbGio}, ${bbDateText}</p>
      <p>2. Địa điểm: ${esc(settings.tenDonVi)}</p>
      <p>3. Thành phần Hội đồng tuyển sinh:</p>
      <p style="margin-left:14pt;">- Ông: ${esc(settings.giamDoc)} — Giám đốc — Chủ tịch HĐ (Chủ trì)<br/>
      - Ông: ${esc(settings.phoGiamDoc)} — Phó Giám đốc — Phó Chủ tịch HĐ<br/>
      - Bà: ${esc(settings.toTruongVPGV)} — Tổ trưởng Tổ VP-GV — Thư ký<br/>
      - Ông/Bà: ${esc(lop.giaoVienCN)} — Giáo viên — Ủy viên</p>
      <p style="font-weight:bold;margin-top:6pt;">II. NỘI DUNG</p>
      <p><b>1. Chỉ tiêu, địa điểm đào tạo:</b> Số lượng học viên: <b>${students.length} người</b> (Nữ: ${nu}); Địa điểm: ${esc(lop.diaDiem)}.</p>
      <p><b>2. Công tác rà soát số lượng, đối tượng, hồ sơ học viên:</b></p>
      <p class="indent">- Tổng số hồ sơ đăng ký: <b>${students.length} bộ</b>; Hồ sơ đầy đủ 6/6 giấy tờ theo quy định (Đơn ĐK, SYLL, Cam kết GQVL, Đơn trợ cấp, CCCD, Minh chứng đối tượng): <b>${enough6}/${students.length} bộ</b>.</p>
      <p class="indent">- Hội đồng thống nhất xét trúng tuyển <b>${students.length} học viên</b> vào học lớp <b>${esc(lop.maLop)}</b> (có danh sách kèm theo).</p>
      <table class="no-border" style="margin-top:16pt;text-align:center;">
        <tr>
          <td style="width:50%;"><b>THƯ KÝ</b>${SIG_GAP_4}<b>${esc(settings.toTruongVPGV)}</b></td>
          <td style="width:50%;"><b>CHỦ TỊCH HỘI ĐỒNG</b>${SIG_GAP_4}<b>${esc(settings.giamDoc)}</b></td>
        </tr>
      </table>`;
  }

  function renderQDHoiDongXetTN(settings, lop) {
    const yr = (lop.ngayBeGiang || "2026").slice(0, 4) || "2026";
    const dLine = buildDateLine(settings, getDocDateVal(lop, "qd_hdtn", lop.ngayQDHoiDongTN), "......", yr);
    const soQD = (lop.docMeta && lop.docMeta.qd_hdtn && lop.docMeta.qd_hdtn.soVB) || lop.soQDHoiDongTN || "171/QĐ-GDNN-GDTX";
    return `${headerND30(settings, soQD, dLine)}
      <h2 style="font-size:14pt;font-weight:bold;margin-top:6pt;">QUYẾT ĐỊNH</h2>
      <div style="text-align:center;font-weight:bold;">Về việc thành lập Hội đồng xét công nhận tốt nghiệp<br/>nghề “${esc(lop.tenNgheVN)}”, mã lớp: ${esc(lop.maLop)} – Khóa: ${esc(lop.khoaHoc)}</div>
      <div style="width:180px;border-bottom:1pt solid #000;margin:4pt auto 10pt auto;"></div>
      <p style="text-align:center;font-weight:bold;">GIÁM ĐỐC TRUNG TÂM<br/>GIÁO DỤC NGHỀ NGHIỆP – GIÁO DỤC THƯỜNG XUYÊN HOÀI ÂN</p>
      <p class="indent" style="font-style:italic;">Căn cứ Quyết định số 1076/QĐ-UBND ngày 30/3/2026 của UBND tỉnh Gia Lai; Thông tư 42/2015/TT-BLĐTBXH &amp; Thông tư 34/2018/TT-BLĐTBXH; Xét đề nghị của bộ phận Chuyên môn.</p>
      <p style="text-align:center;font-weight:bold;margin:8pt 0;">QUYẾT ĐỊNH:</p>
      <p class="indent"><b>Điều 1.</b> Thành lập Hội đồng xét công nhận tốt nghiệp nghề “${esc(lop.tenNgheVN)}”, mã lớp: ${esc(lop.maLop)} – Khóa: ${esc(lop.khoaHoc)} tại ${esc(lop.diaDiem)}, gồm các Ông, Bà:</p>
      <p style="margin-left:1.0cm;">
        1. Ông: ${esc(settings.giamDoc)}, Giám đốc Trung tâm — Chủ tịch<br/>
        2. Ông: ${esc(settings.phoGiamDoc)}, Phó Giám đốc — Phó Chủ tịch<br/>
        3. Ông/Bà: ${esc(lop.giaoVienCN)}, Giáo viên chủ nhiệm lớp — Thành viên<br/>
        4. Bà: ${esc(settings.keToan)}, Kế toán — Thành viên<br/>
        5. Bà: ${esc(settings.toTruongVPGV)}, Tổ trưởng Tổ VP-GV — Thư ký
      </p>
      <p class="indent"><b>Điều 2.</b> Hội đồng có nhiệm vụ xem xét kết quả học tập, mức độ chuyên cần của từng người học so với quy định hiện hành để đề nghị Giám đốc ra Quyết định công nhận tốt nghiệp và cấp chứng chỉ sơ cấp.</p>
      <p class="indent"><b>Điều 3.</b> Các bộ phận liên quan và các Ông, Bà có tên tại Điều 1 chịu trách nhiệm thi hành Quyết định này./.</p>
      <table class="no-border" style="margin-top:14pt;">
        <tr><td style="width:50%;font-size:11pt;"><b><i>Nơi nhận:</i></b><br/>- Như Điều 3;<br/>- Lưu: VT, HSNNT.</td>
        <td style="width:50%;text-align:center;"><b>${esc(settings.chucVuGiamDoc)}</b>${SIG_GAP_4}<b>${esc(settings.giamDoc)}</b></td></tr>
      </table>`;
  }

  function renderBienBanXetTN(settings, lop, students) {
    const total = students.length;
    const rowsWithRes = students.map(s => ({ s, r: window.GDNN_WORKFLOW.calcStudentCourseResult(s) }));
    const dat = rowsWithRes.filter(x => x.r.dat).length;
    const pct = (n) => total ? ((n / total) * 100).toFixed(1).replace(".", ",") + "%" : "0%";
    const xs = rowsWithRes.filter(x => x.r.xepLoai === "Xuất sắc").length;
    const gioi = rowsWithRes.filter(x => x.r.xepLoai === "Giỏi").length;
    const kha = rowsWithRes.filter(x => x.r.xepLoai === "Khá").length;
    const tbk = rowsWithRes.filter(x => x.r.xepLoai === "TB Khá" || x.r.xepLoai === "Trung bình khá").length;
    const tb = rowsWithRes.filter(x => x.r.xepLoai === "Trung bình").length;
    const rlXS = rowsWithRes.filter(x => x.r.xepLoaiRL === "Xuất sắc").length;
    const rlTot = rowsWithRes.filter(x => x.r.xepLoaiRL === "Tốt").length;
    const rlKha = rowsWithRes.filter(x => x.r.xepLoaiRL === "Khá").length;
    const rlTB = rowsWithRes.filter(x => x.r.xepLoaiRL === "Trung bình").length;
    const topStudents = rowsWithRes.filter(x => x.r.xepLoai === "Xuất sắc" || x.r.xepLoai === "Giỏi").map(x => x.s.hoTen);
    const p2 = (n) => n > 0 ? String(n).padStart(2, "0") : "0";
    const unitClean = compactUnitName(settings.tenDonVi);

    const yr = (lop.ngayBeGiang || "2026").slice(0, 4) || "2026";
    const bbMeta = (lop.docMeta && lop.docMeta.bb_xettn) || {};
    const bbDateVal = bbMeta.ngayKy || lop.ngayBienBanXetTN || "";
    const bbParts = parseDatePartsVN(bbDateVal);
    const bbDateText = bbParts ? `ngày ${bbParts.d} tháng ${bbParts.m} năm ${bbParts.y}` : `ngày ..... tháng ..... năm ${yr}`;
    const bbGioStart = esc(bbMeta.gioHop || lop.gioBienBanXetTN || "09h00");
    const bbGioEnd = esc(bbMeta.gioKetThuc || lop.gioKetThucBienBanXetTN || "09h45");
    const dLine = buildDateLine(settings, bbDateVal, "......", yr);
    return `${headerND30(settings, "", dLine)}
      <h2 style="font-size:14pt;font-weight:bold;margin:8pt 0 2pt 0;">BIÊN BẢN</h2>
      <div style="text-align:center;font-weight:bold;font-size:13pt;">Xét công nhận tốt nghiệp</div>
      <div style="text-align:center;font-weight:bold;font-size:12.5pt;margin-bottom:10pt;">Nghề “${esc(lop.tenNgheVN)}”, mã lớp: ${esc(lop.maLop)} – Năm ${yr}</div>

      <p class="indent">Hôm nay, vào lúc ${bbGioStart}, ${bbDateText} tại ${esc(unitClean)}. Hội đồng tiến hành xét tốt nghiệp lớp ${esc(lop.trinhDo.toLowerCase())} nghề “${esc(lop.tenNgheVN)}”, mã lớp: ${esc(lop.maLop)} – Khóa: ${esc(lop.khoaHoc)} cho <b>${total} học viên</b> là lao động nông thôn học tại ${esc(lop.diaDiem)} như sau:</p>

      <p style="font-weight:bold;margin-top:6pt;">I. Thành phần tham dự:</p>
      <p style="margin:2pt 0 2pt 14pt;">1. Ông: ${esc(settings.giamDoc)} &nbsp;–&nbsp; Giám đốc Trung tâm &nbsp;–&nbsp; Chủ tịch Hội đồng</p>
      <p style="margin:2pt 0 2pt 14pt;">2. Ông: ${esc(settings.phoGiamDoc)} &nbsp;–&nbsp; Phó Giám đốc Trung tâm &nbsp;–&nbsp; Phó Chủ tịch Hội đồng</p>
      <p style="margin:2pt 0 2pt 14pt;">3. Ông/Bà: ${esc(lop.giaoVienCN)} &nbsp;–&nbsp; Giáo viên chủ nhiệm lớp &nbsp;–&nbsp; Ủy viên</p>
      <p style="margin:2pt 0 2pt 14pt;">4. Bà: ${esc(settings.keToan)} &nbsp;–&nbsp; Kế toán &nbsp;–&nbsp; Ủy viên</p>
      <p style="margin:2pt 0 2pt 14pt;">5. Bà: ${esc(settings.toTruongVPGV)} &nbsp;–&nbsp; Tổ trưởng Tổ VP-GV &nbsp;–&nbsp; Ủy viên</p>
      <p style="margin:4pt 0 2pt 14pt;">* <b>Chủ trì:</b> Ông: ${esc(settings.giamDoc)} – Chủ tịch Hội đồng</p>
      <p style="margin:2pt 0 4pt 14pt;">* <b>Thư ký:</b> Bà: ${esc(settings.toTruongVPGV)} – Ủy viên</p>

      <p style="font-weight:bold;margin-top:6pt;">II. Nội dung:</p>
      <p class="indent">1. Ông: ${esc(settings.giamDoc)} – Giám đốc Trung tâm, Chủ tịch Hội đồng thông qua Quyết định thành lập Hội đồng xét công nhận tốt nghiệp nghề “${esc(lop.tenNgheVN)}”, mã lớp: ${esc(lop.maLop)} – Khóa: ${esc(lop.khoaHoc)} cho ${total} học viên tại ${esc(lop.diaDiem)} và phân công nhiệm vụ các thành viên.</p>
      <p class="indent">2. Ông: ${esc(settings.phoGiamDoc)} – Phó Giám đốc, Phó Chủ tịch Hội đồng thông qua danh sách người học đủ điều kiện xét tốt nghiệp, người học chưa đủ điều kiện tốt nghiệp; thông qua thời gian tham gia khóa học và kết quả học tập của học viên, kết quả:</p>
      <p style="margin:2pt 0 2pt 20pt;">- Tổng số học viên tham gia học tập đảm bảo thời lượng theo quy định là: <b>${dat}/${total} học viên</b>; Tỉ lệ: <b>${pct(dat)}</b>;</p>
      <p style="margin:2pt 0 2pt 20pt;">- Số học viên có kết quả điểm tổng kết khóa học từ 5,0 trở lên: <b>${dat}/${total} học viên</b>; Tỉ lệ: <b>${pct(dat)}</b>;</p>
      <p style="margin:2pt 0 2pt 20pt;">- Không có học viên nào trong thời gian bị kỷ luật ở mức đình chỉ học tập có thời hạn hoặc bị truy cứu trách nhiệm hình sự tại thời điểm xét công nhận tốt nghiệp.</p>
      <p style="margin:2pt 0 2pt 20pt;">- Kết quả xếp loại học lực:</p>
      <p style="margin:1pt 0 1pt 34pt;">+ Học lực Xuất sắc: <b>${p2(xs)}</b> học viên, tỉ lệ: ${pct(xs)};</p>
      <p style="margin:1pt 0 1pt 34pt;">+ Học lực Giỏi: <b>${p2(gioi)}</b> học viên, tỉ lệ: ${pct(gioi)};</p>
      <p style="margin:1pt 0 1pt 34pt;">+ Học lực Khá: <b>${p2(kha)}</b> học viên, tỉ lệ: ${pct(kha)};</p>
      <p style="margin:1pt 0 1pt 34pt;">+ Học lực TB Khá: <b>${p2(tbk)}</b> học viên, tỉ lệ: ${pct(tbk)};</p>
      <p style="margin:1pt 0 4pt 34pt;">+ Học lực Trung bình: <b>${p2(tb)}</b> học viên, tỉ lệ: ${pct(tb)}.</p>

      <p class="indent">3. Ông/Bà: ${esc(lop.giaoVienCN)} – Giáo viên chủ nhiệm lớp thông qua kết quả rèn luyện học viên:</p>
      <p style="margin:1pt 0 1pt 20pt;">- Xếp loại Xuất sắc: <b>${p2(rlXS)}</b> học viên; tỉ lệ: ${pct(rlXS)};</p>
      <p style="margin:1pt 0 1pt 20pt;">- Xếp loại Tốt: <b>${p2(rlTot)}</b> học viên; tỉ lệ: ${pct(rlTot)};</p>
      <p style="margin:1pt 0 1pt 20pt;">- Xếp loại Khá: <b>${p2(rlKha)}</b> học viên; tỉ lệ: ${pct(rlKha)};</p>
      <p style="margin:1pt 0 4pt 20pt;">- Xếp loại Trung bình: <b>${p2(rlTB)}</b> học viên; tỉ lệ: ${pct(rlTB)}.</p>
      ${topStudents.length ? `<p class="indent">Đồng thời đề xuất nêu gương cá nhân có thành tích cao trong học tập và rèn luyện, gồm:</p>${topStudents.map(nm => `<p style="margin:1pt 0 1pt 34pt;">- ${esc(nm)};</p>`).join("")}` : ""}
      <p class="indent">Sau khi nghe kết quả xếp loại học lực và rèn luyện của học viên; Hội đồng xét tốt nghiệp tiếp tục trao đổi, lấy ý kiến. Tất cả đều thống nhất và không có ý kiến gì thêm.</p>

      <p class="indent">4. Ông: ${esc(settings.giamDoc)} – Chủ trì cuộc họp kết luận:</p>
      <p class="indent">Căn cứ vào kết quả rèn luyện, kết quả học tập toàn khóa và quy định về điều kiện để được công nhận tốt nghiệp, Hội đồng thống nhất công nhận tốt nghiệp nghề “${esc(lop.tenNgheVN)}”, mã lớp: ${esc(lop.maLop)} – Khóa: ${esc(lop.khoaHoc)} cho <b>${dat} học viên</b> tại ${esc(lop.diaDiem)} (có danh sách kèm theo).</p>
      <p class="indent">Biên bản được thông qua, các thành viên trong Hội đồng xét tốt nghiệp cùng nghe và đều thống nhất với nội dung trên. Cuộc họp kết thúc vào lúc ${bbGioEnd} cùng ngày./.</p>

      <table class="no-border" style="width:100%;margin-top:14pt;text-align:center;">
        <tr>
          <td style="width:50%;vertical-align:top;text-align:center;">
            <b>THƯ KÝ</b><br/>&nbsp;
            ${SIG_GAP_4}
            <b>${esc(settings.toTruongVPGV)}</b>
          </td>
          <td style="width:50%;vertical-align:top;text-align:center;">
            <b>CHỦ TRÌ<br/>GIÁM ĐỐC</b>
            ${SIG_GAP_4}
            <b>${esc(settings.giamDoc)}</b>
          </td>
        </tr>
      </table>`;
  }

  function renderBaoCaoKetThuc(settings, lop, students) {
    const nu = students.filter(s => s.gioiTinh === "Nữ").length;
    const dat = students.filter(s => window.GDNN_WORKFLOW.calcStudentCourseResult(s).dat).length;
    const vlRows = students.map((s, i) => {
      const r = window.GDNN_WORKFLOW.calcStudentCourseResult(s);
      return `<tr><td style="text-align:center;">${i+1}</td><td>${esc(s.hoTen)}</td><td style="text-align:center;">${esc(s.ngaySinh)}</td><td style="text-align:center;">${esc(s.cccd)}</td><td>${esc(s.diaChi)}</td><td style="text-align:center;">${r.dtbDisplay}</td><td style="text-align:center;">${esc(r.xepLoai)}</td><td>${esc(s.viecLamSauKhoa || "Tự tạo việc làm")}</td></tr>`;
    }).join("");
    const yrBc = (lop.ngayBeGiang || "2026").slice(0, 4) || "2026";
    const dLineBc = buildDateLine(settings, getDocDateVal(lop, "bc_ketthuc", lop.ngayBaoCaoKetThuc), "......", yrBc);
    const soBc = (lop.docMeta && lop.docMeta.bc_ketthuc && lop.docMeta.bc_ketthuc.soVB) || lop.soBaoCaoKetThuc || "239/BC-TTGDNN-GDTX";
    return `${headerND30(settings, soBc, dLineBc)}
      <h2 style="font-size:14pt;font-weight:bold;">BÁO CÁO KẾT THÚC KHÓA HỌC</h2>
      <div style="text-align:center;font-weight:bold;margin-bottom:8pt;">Nghề “${esc(lop.tenNgheVN)}”, mã lớp: ${esc(lop.maLop)} – Khóa: ${esc(lop.khoaHoc)}</div>
      <p style="font-weight:bold;">I. Đặc điểm, tình hình lớp học:</p>
      <p>1. Tên nghề, trình độ: <b>${esc(lop.tenNgheVN)}</b> — ${esc(lop.trinhDo)}.</p>
      <p>2. Thời gian, địa điểm: Từ ngày ${esc(fmtDateVN(lop.ngayKhaiGiang))} đến ngày ${esc(fmtDateVN(lop.ngayBeGiang))} tại ${esc(lop.diaDiem)}.</p>
      <p>3. Sĩ số: <b>${students.length} học viên</b> (Nữ: ${nu}). Tốt nghiệp &amp; cấp chứng chỉ: <b>${dat}/${students.length} học viên</b>.</p>
      <p style="font-weight:bold;margin-top:6pt;">II. Kết quả khóa học &amp; Giải quyết việc làm sau đào tạo:</p>
      <p class="indent">- Lớp học thực hiện đúng tiến độ 60 ngày học (${Number(lop.soGioLT||75)+Number(lop.soGioTH||480)+Number(lop.soGioKT||10)} giờ giảng dạy), đảm bảo an toàn tuyệt đối cho người và thiết bị. 100% học viên tốt nghiệp có việc làm / tự tạo việc làm sau khóa học.</p>
      <table class="no-border" style="margin-top:12pt;">
        <tr><td style="width:50%;font-size:11pt;"><b><i>Nơi nhận:</i></b><br/>- Sở GD&amp;ĐT Gia Lai;<br/>- UBND xã, Phòng VH-XH;<br/>- Lưu: VT, ĐT.</td>
        <td style="width:50%;text-align:center;"><b>${esc(settings.chucVuGiamDoc)}</b>${SIG_GAP_4}<b>${esc(settings.giamDoc)}</b></td></tr>
      </table>
      <div class="page-break"></div>
      ${headerND30(settings, "", dLineBc)}
      <h2 style="font-size:13pt;font-weight:bold;">DANH SÁCH NGƯỜI HỌC CÓ VIỆC LÀM SAU KHI HOÀN THÀNH KHÓA HỌC</h2>
      <div style="text-align:center;font-style:italic;margin-bottom:8pt;">(Kèm theo Báo cáo số ${esc(lop.soBaoCaoKetThuc || "239/BC-TTGDNN-GDTX")} — Lớp ${esc(lop.maLop)})</div>
      <table style="font-size:10.5pt;">
        <thead><tr><th>STT</th><th>Họ và tên</th><th>Ngày sinh</th><th>Số CCCD</th><th>Hộ khẩu thường trú</th><th>Đ.TKKH</th><th>XL TN</th><th>Việc làm sau khóa học</th></tr></thead>
        <tbody>${vlRows}</tbody>
      </table>`;
  }


  // =========================================================================
  // 9. BIỂU MẪU XEM TRƯỚC & IN A4 CHUẨN CHO BẢNG ĐIỂM MĐ 1..5, TỔNG KẾT, DS LỚP & VPP (v2.8.0)
  // =========================================================================
  function renderModuleGradeSheetHtml(settings, lop, students, modIdx) {
    const mNum = modIdx + 1;
    const yr = (lop.ngayBeGiang || "2026").slice(0, 4) || "2026";
    const endMonth = (lop.ngayBeGiang || "2026-12-01").slice(5, 7) || "12";
    const tuNgay = window.GDNN_CERT ? window.GDNN_CERT.formatDateVN(lop.ngayKhaiGiang) : lop.ngayKhaiGiang;
    const denNgay = window.GDNN_CERT ? window.GDNN_CERT.formatDateVN(lop.ngayBeGiang) : lop.ngayBeGiang;
    const nuCnt = students.filter(s => s.gioiTinh === "Nữ").length;

    const rows = students.map((s, i) => {
      const md = s.diemModules && s.diemModules[modIdx];
      const hasScore = md && (md.tk !== undefined || md.ktkt !== undefined);
      const tx1 = hasScore ? Number(md.tx1 ?? md.tk ?? 0).toFixed(1) : "";
      const tx2 = hasScore ? Number(md.tx2 ?? md.tk ?? 0).toFixed(1) : "";
      const dk1 = hasScore ? Number(md.dk1 ?? md.tk ?? 0).toFixed(1) : "";
      const dk2 = hasScore ? Number(md.dk2 ?? md.tk ?? 0).toFixed(1) : "";
      const ktkt = hasScore ? Number(md.ktkt ?? md.tk ?? 0).toFixed(1) : "";
      const tk = hasScore ? window.GDNN_WORKFLOW.calcModuleScore(md).toFixed(1) : "";
      return `<tr>
        <td style="text-align:center;">${i + 1}</td>
        <td>${esc(s.hoDem)}</td><td>${esc(s.ten)}</td>
        <td style="text-align:center;">${s.gioiTinh === "Nam" ? esc(s.ngaySinh) : ""}</td>
        <td style="text-align:center;">${s.gioiTinh === "Nữ" ? esc(s.ngaySinh) : ""}</td>
        <td style="text-align:center;">${esc(s.cccd)}</td>
        <td>${esc(s.diaChi || lop.diaDiem)}</td>
        <td style="text-align:center;">${esc(s.sbd || `${lop.maLop}_${String(i + 1).padStart(2, "0")}`)}</td>
        <td style="text-align:center;">${tx1}</td><td style="text-align:center;">${tx2}</td>
        <td style="text-align:center;">${dk1}</td><td style="text-align:center;">${dk2}</td>
        <td style="text-align:center;">${ktkt}</td>
        <td style="text-align:center;font-weight:bold;">${tk}</td>
        <td></td>
      </tr>`;
    }).join("");

    return `${headerND30(settings)}
      <h2 style="font-size:13.5pt;font-weight:bold;margin:4pt 0 2pt 0;">BẢNG TỔNG HỢP ĐIỂM MÔ ĐUN ${mNum}</h2>
      <div style="text-align:center;font-weight:bold;">Lớp nghề: ${esc(lop.tenNgheVN)}; Mã lớp: ${esc(lop.maLop)} - Năm ${yr}</div>
      <div style="text-align:center;font-style:italic;">* Thời gian đào tạo: Từ ${esc(tuNgay)} đến ${esc(denNgay)}</div>
      <div style="text-align:center;font-style:italic;margin-bottom:8pt;">* Địa điểm mở lớp: ${esc(lop.diaDiem)}</div>
      <table style="font-size:9.5pt;">
        <thead>
          <tr>
            <th rowspan="3">STT</th><th rowspan="3" colspan="2">Họ và tên</th><th colspan="2" rowspan="2">Năm sinh</th>
            <th rowspan="3">Số<br/>CCCD/CMND</th><th rowspan="3">Hộ khẩu thường trú</th><th rowspan="3">Số báo<br/>danh</th>
            <th colspan="4">Điểm KTTX và KTĐK</th>
            <th rowspan="3">Điểm KTKT<br/>Mô đun ${mNum}</th><th rowspan="3">Điểm<br/>tổng kết<br/>Mô đun ${mNum}</th><th rowspan="3">Ghi<br/>chú</th>
          </tr>
          <tr><th colspan="2">KTTX</th><th colspan="2">KTĐK</th></tr>
          <tr><th>Nam</th><th>Nữ</th><th>TX1</th><th>TX2</th><th>ĐK1</th><th>ĐK2</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <p style="margin-top:6pt;font-style:italic;">*Danh sách này có: ${students.length} học viên (Nữ: ${String(nuCnt).padStart(2, "0")})</p>
      <table class="no-border" style="margin-top:10pt;text-align:center;">
        <tr>
          <td style="width:50%;"><b>GIÁO VIÊN CHỦ NHIỆM</b>${SIG_GAP_4}<b>${esc(lop.giaoVienCN || settings.giaoVienMacDinh)}</b></td>
          <td style="width:50%;"><i>${esc(settings.diaDanhKy || "Hoài Ân")}, ngày ...... tháng ${endMonth} năm ${yr}</i><br/><b>KT. GIÁM ĐỐC<br/>PHÓ GIÁM ĐỐC</b>${SIG_GAP_4}<b>${esc(settings.phoGiamDoc || "Nguyễn Văn Tương")}</b></td>
        </tr>
      </table>`;
  }

  function renderCourseSummaryGradeHtml(settings, lop, students) {
    const yr = (lop.ngayBeGiang || "2026").slice(0, 4) || "2026";
    const endMonth = (lop.ngayBeGiang || "2026-12-01").slice(5, 7) || "12";
    const tuNgay = window.GDNN_CERT ? window.GDNN_CERT.formatDateVN(lop.ngayKhaiGiang) : lop.ngayKhaiGiang;
    const denNgay = window.GDNN_CERT ? window.GDNN_CERT.formatDateVN(lop.ngayBeGiang) : lop.ngayBeGiang;
    const nuCnt = students.filter(s => s.gioiTinh === "Nữ").length;

    const rows = students.map((s, i) => {
      const res = window.GDNN_WORKFLOW.calcStudentCourseResult(s);
      const ms = res.moduleScores || [];
      return `<tr>
        <td style="text-align:center;">${i + 1}</td>
        <td>${esc(s.hoDem)}</td><td>${esc(s.ten)}</td>
        <td style="text-align:center;">${s.gioiTinh === "Nam" ? esc(s.ngaySinh) : ""}</td>
        <td style="text-align:center;">${s.gioiTinh === "Nữ" ? esc(s.ngaySinh) : ""}</td>
        <td style="text-align:center;">${esc(s.cccd)}</td>
        <td>${esc(s.diaChi || lop.diaDiem)}</td>
        <td style="text-align:center;">${esc(s.sbd || `${lop.maLop}_${String(i + 1).padStart(2, "0")}`)}</td>
        ${[0, 1, 2, 3, 4].map(k => `<td style="text-align:center;">${ms[k] !== undefined ? Number(ms[k]).toFixed(1) : ""}</td>`).join("")}
        <td style="text-align:center;font-weight:bold;">${res.dtbDisplay}</td>
        <td style="text-align:center;">${esc(res.xepLoaiRL)}</td>
        <td style="text-align:center;font-weight:bold;">${esc(res.xepLoai)}</td>
      </tr>`;
    }).join("");

    return `${headerND30(settings)}
      <h2 style="font-size:13.5pt;font-weight:bold;margin:4pt 0 2pt 0;">BẢNG TỔNG HỢP ĐIỂM TOÀN KHÓA</h2>
      <div style="text-align:center;font-weight:bold;">Lớp nghề: ${esc(lop.tenNgheVN)}; Mã lớp: ${esc(lop.maLop)} - Năm ${yr}</div>
      <div style="text-align:center;font-style:italic;">* Thời gian đào tạo: Từ ${esc(tuNgay)} đến ${esc(denNgay)}</div>
      <div style="text-align:center;font-style:italic;margin-bottom:8pt;">* Địa điểm mở lớp: ${esc(lop.diaDiem)}</div>
      <table style="font-size:9.5pt;">
        <thead>
          <tr>
            <th rowspan="2">STT</th><th rowspan="2" colspan="2">Họ và tên</th><th colspan="2">Năm sinh</th>
            <th rowspan="2">Số<br/>CCCD/CMND</th><th rowspan="2">Hộ khẩu thường trú</th><th rowspan="2">Số báo<br/>danh</th>
            <th colspan="5">Điểm tổng kết các Mô đun</th>
            <th rowspan="2">Điểm<br/>TKKH</th><th rowspan="2">Xếp loại<br/>rèn luyện</th><th rowspan="2">Xếp loại<br/>tốt nghiệp</th>
          </tr>
          <tr><th>Nam</th><th>Nữ</th><th>MĐ1</th><th>MĐ2</th><th>MĐ3</th><th>MĐ4</th><th>MĐ5</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <p style="margin-top:6pt;font-style:italic;">*Danh sách này có: ${students.length} học viên (Nữ: ${String(nuCnt).padStart(2, "0")})</p>
      <table class="no-border" style="margin-top:10pt;text-align:center;">
        <tr>
          <td style="width:50%;"><b>GIÁO VIÊN CHỦ NHIỆM</b>${SIG_GAP_4}<b>${esc(lop.giaoVienCN || settings.giaoVienMacDinh)}</b></td>
          <td style="width:50%;"><i>${esc(settings.diaDanhKy || "Hoài Ân")}, ngày ...... tháng ${endMonth} năm ${yr}</i><br/><b>KT. GIÁM ĐỐC<br/>PHÓ GIÁM ĐỐC</b>${SIG_GAP_4}<b>${esc(settings.phoGiamDoc || "Nguyễn Văn Tương")}</b></td>
        </tr>
      </table>`;
  }

  function renderClassListStandardHtml(settings, lop, students) {
    const yr = (lop.ngayKhaiGiang || "2026").slice(0, 4) || "2026";
    const nuCnt = students.filter(s => s.gioiTinh === "Nữ").length;
    const rows = students.map((s, i) => `<tr>
      <td style="text-align:center;">${i + 1}</td>
      <td>${esc(s.hoDem)}</td><td>${esc(s.ten)}</td>
      <td style="text-align:center;">${s.gioiTinh === "Nam" ? esc(s.ngaySinh) : ""}</td>
      <td style="text-align:center;">${s.gioiTinh === "Nữ" ? esc(s.ngaySinh) : ""}</td>
      <td style="text-align:center;">${esc(s.hocVan || "9/12")}</td>
      <td style="text-align:center;">${esc(s.cccd)}</td>
      <td>${esc(s.diaChi || lop.diaDiem)}</td>
      <td style="text-align:center;">${esc(settings.diaDanh || "Gia Lai")}</td>
      <td>${esc(s.doiTuong)}</td>
      <td></td>
    </tr>`).join("");

    return `${headerND30(settings)}
      <h2 style="font-size:13pt;font-weight:bold;margin:4pt 0 2pt 0;">DANH SÁCH HỌC VIÊN LỚP ${esc(String(lop.trinhDo || (lop.heDaoTao === "thuong_xuyen" ? "Đào tạo thường xuyên" : "Sơ cấp")).toUpperCase())} NGHỀ ${esc(String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase())}</h2>
      <div style="text-align:center;font-weight:bold;margin-bottom:8pt;">MÃ LỚP: ${esc(lop.maLop)}, KHÓA: ${esc(lop.khoaHoc || "01/2026")} — NĂM ${yr}, TẠI ${esc(String(lop.diaDiem || "").toUpperCase())}</div>
      <table style="font-size:10pt;">
        <thead>
          <tr>
            <th rowspan="2">TT</th><th rowspan="2" colspan="2">Họ và Tên</th><th colspan="2">Ngày tháng năm sinh</th>
            <th rowspan="2">Trình độ<br/>văn hóa</th><th rowspan="2">Số CCCD/CMND</th><th colspan="2">Hộ khẩu thường trú</th>
            <th rowspan="2">Đối tượng theo<br/>QĐ số 46/2015/QĐ-TTg</th><th rowspan="2">Ghi chú</th>
          </tr>
          <tr><th>Nam</th><th>Nữ</th><th>Thôn, xã</th><th>Tỉnh</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <p style="margin-top:6pt;font-style:italic;">- Danh sách gồm có: ${students.length} học viên (Nam: ${String(students.length - nuCnt).padStart(2, "0")}; Nữ: ${String(nuCnt).padStart(2, "0")}).</p>
      <table class="no-border" style="margin-top:12pt;text-align:center;">
        <tr>
          <td style="width:50%;"><b>NGƯỜI LẬP</b>${SIG_GAP_4}<b>${esc(lop.giaoVienCN || settings.giaoVienMacDinh)}</b></td>
          <td style="width:50%;"><i>${esc(settings.diaDanhKy || "Hoài Ân")}, ngày ...... tháng ...... năm ${yr}</i><br/><b>${esc(settings.chucVuGiamDoc || "GIÁM ĐỐC")}</b>${SIG_GAP_4}<b>${esc(settings.giamDoc || "Nguyễn Thanh Trực")}</b></td>
        </tr>
      </table>`;
  }

  function renderVppSignListHtml(settings, lop, students, vppDefaults = {}) {
    const def = Object.assign({ taiLieu: 1, vo: 1, butBi: 1, hoSo: 1 }, vppDefaults || {});
    const yr = (lop.ngayKhaiGiang || "2026").slice(0, 4) || "2026";
    let t1 = 0, t2 = 0, t3 = 0, t4 = 0;
    const rows = students.map((s, i) => {
      const v = Object.assign({}, def, s.vpp || {});
      const c1 = Number(v.taiLieu ?? 1), c2 = Number(v.vo ?? 1), c3 = Number(v.butBi ?? 1), c4 = Number(v.hoSo ?? 1);
      t1 += c1; t2 += c2; t3 += c3; t4 += c4;
      return `<tr>
        <td style="text-align:center;">${i + 1}</td>
        <td>${esc(s.hoDem)}</td><td>${esc(s.ten)}</td>
        <td style="text-align:center;">${s.gioiTinh === "Nam" ? esc(s.ngaySinh) : ""}</td>
        <td style="text-align:center;">${s.gioiTinh === "Nữ" ? esc(s.ngaySinh) : ""}</td>
        <td style="text-align:center;">${c1}</td><td style="text-align:center;">${c2}</td>
        <td style="text-align:center;">${c3}</td><td style="text-align:center;">${c4}</td>
        <td></td>
      </tr>`;
    }).join("");

    return `${headerND30(settings)}
      <h2 style="font-size:13pt;font-weight:bold;margin:4pt 0 2pt 0;">DANH SÁCH HỌC VIÊN LỚP ${esc(String(lop.trinhDo || (lop.heDaoTao === "thuong_xuyen" ? "Đào tạo thường xuyên" : "Sơ cấp")).toUpperCase())} NGHỀ ${esc(String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase())}</h2>
      <div style="text-align:center;font-weight:bold;">MÃ LỚP: ${esc(lop.maLop)}, KHÓA: ${esc(lop.khoaHoc || "01/2026")}</div>
      <div style="text-align:center;font-weight:bold;font-size:13pt;margin:2pt 0 8pt 0;">KÝ NHẬN VĂN PHÒNG PHẨM, TÀI LIỆU HỌC TẬP</div>
      <table style="font-size:10.5pt;">
        <thead>
          <tr>
            <th rowspan="2" style="width:5%;">TT</th>
            <th rowspan="2" colspan="2" style="width:22%;">Họ và Tên</th>
            <th colspan="2" style="width:18%;">Ngày tháng năm sinh</th>
            <th colspan="4" style="width:38%;">Tên loại văn phòng phẩm, tài liệu</th>
            <th rowspan="2" style="width:17%;">Ký nhận</th>
          </tr>
          <tr><th>Nam</th><th>Nữ</th><th>Tài liệu<br/>(tập)</th><th>Vở<br/>(quyển)</th><th>Bút bi<br/>(cây)</th><th>Hồ sơ học nghề<br/>(bộ)</th></tr>
        </thead>
        <tbody>
          ${rows}
          <tr style="font-weight:bold;">
            <td colspan="5" style="text-align:center;">Tổng cộng</td>
            <td style="text-align:center;">${t1}</td><td style="text-align:center;">${t2}</td>
            <td style="text-align:center;">${t3}</td><td style="text-align:center;">${t4}</td>
            <td></td>
          </tr>
        </tbody>
      </table>
      <table class="no-border" style="margin-top:14pt;text-align:center;">
        <tr>
          <td style="width:50%;"><b>NGƯỜI LẬP</b>${SIG_GAP_4}<b>${esc(settings.toTruongVPGV || "Nguyễn Diệp An")}</b></td>
          <td style="width:50%;"><i>${esc(settings.diaDanhKy || "Hoài Ân")}, ngày ...... tháng ...... năm ${yr}</i><br/><b>${esc(settings.chucVuGiamDoc || "GIÁM ĐỐC")}</b>${SIG_GAP_4}<b>${esc(settings.giamDoc || "Nguyễn Thanh Trực")}</b></td>
        </tr>
      </table>`;
  }


  // =========================================================================
  // 10. BỔ SUNG ĐẦY ĐỦ 03 BIỂU MẪU HỒ SƠ MỞ LỚP (PHỤ LỤC 17, QĐ HĐTS, DS TRÚNG TUYỂN — v3.5.0)
  // =========================================================================
  function renderChuongTrinhNghePL17(settings, lop) {
    const unitClean = compactUnitName(settings.tenDonVi);
    const mods = (window.GDNN_CATALOG && window.GDNN_CATALOG.cnttModules2026) || [];
    const total1Ca = mods.reduce((s, m) => s + Number(m.tong1Ca || 0), 0) || 300;
    const totalLT = mods.reduce((s, m) => s + Number(m.lt || 0), 0) || 75;
    const totalTH = mods.reduce((s, m) => s + Number(m.th1Ca || 0), 0) || 215;
    const totalKT = Math.max(0, total1Ca - totalLT - totalTH);
    const yr = (lop.ngayKhaiGiang || "2026").slice(0, 4) || "2026";

    const modRows = mods.map((m, i) => `<tr>
      <td style="text-align:center;">${i + 1}</td>
      <td style="text-align:center;font-weight:bold;">${esc(m.ma)}</td>
      <td><b>${esc(m.ten)}</b></td>
      <td style="text-align:center;font-weight:bold;">${m.tong1Ca}</td>
      <td style="text-align:center;">${m.lt}</td>
      <td style="text-align:center;">${m.th1Ca}</td>
      <td style="text-align:center;">${Math.max(0, m.tong1Ca - m.lt - m.th1Ca)}</td>
    </tr>`).join("");

    const dLinePl = buildDateLine(settings, getDocDateVal(lop, "pl17_ctdt", lop.ngayChuongTrinh), "......", yr);
    return `${headerND30(settings, "", dLinePl)}
      <div style="text-align:right;font-style:italic;font-size:11.5pt;margin-bottom:4pt;">Phụ lục 17</div>
      <h2 style="font-size:14pt;font-weight:bold;margin:4pt 0;">CHƯƠNG TRÌNH ĐÀO TẠO TRÌNH ĐỘ SƠ CẤP</h2>
      <div style="text-align:center;font-weight:bold;font-size:13pt;margin-bottom:8pt;">NGHỀ: ${esc(String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase())}</div>
      <div style="text-align:center;font-style:italic;margin-bottom:10pt;">(Ban hành kèm theo Quyết định của Giám đốc ${esc(unitClean)} — Áp dụng cho lớp ${esc(lop.maLop)}, Khóa ${esc(lop.khoaHoc || "01/2026")})</div>

      <p><b>1. Tên nghề:</b> ${esc(lop.tenNgheVN)}</p>
      <p><b>2. Trình độ đào tạo:</b> ${esc(lop.trinhDo)} (${esc(lop.soThang || 3)} tháng • ${total1Ca} giờ chuẩn / ${lop.soGioLT + lop.soGioTH + lop.soGioKT} giờ dạy 2 ca)</p>
      <p><b>3. Đối tượng tuyển sinh:</b> Lao động nông thôn, người học đủ 15 tuổi trở lên, có trình độ học vấn và sức khỏe phù hợp với nghề cần học.</p>
      <p><b>4. Mục tiêu đào tạo:</b></p>
      <p class="indent">- <i>Về kiến thức:</i> Trình bày được các kiến thức cơ bản về an toàn lao động, an ninh mạng, cấu trúc máy tính, soạn thảo văn bản hành chính, xử lý bảng tính, thiết kế bài trình chiếu và khai thác Internet phục vụ công việc, sản xuất kinh doanh.</p>
      <p class="indent">- <i>Về kỹ năng:</i> Thực hiện thành thạo thao tác sử dụng máy tính, quản lý tệp tin, soạn thảo văn bản chuẩn Nghị định 30, lập bảng tính Excel ứng dụng, xây dựng bài thuyết trình PowerPoint và sử dụng Email, Google Sites, dịch vụ công trực tuyến an toàn.</p>
      <p class="indent">- <i>Về năng lực tự chủ và trách nhiệm:</i> Rèn luyện tác phong công nghiệp, ý thức tuân thủ pháp luật an ninh mạng, bảo mật thông tin và chủ động ứng dụng CNTT vào công việc thực tiễn.</p>

      <p><b>5. Danh mục các Mô-đun đào tạo, thời gian và phân bổ thời gian:</b></p>
      <table style="font-size:10.5pt;margin-bottom:8pt;">
        <thead>
          <tr>
            <th rowspan="2" style="width:6%;">TT</th><th rowspan="2" style="width:11%;">Mã MĐ</th>
            <th rowspan="2">Tên Mô-đun đào tạo</th>
            <th colspan="4">Thời gian đào tạo (giờ)</th>
          </tr>
          <tr><th style="width:10%;">Tổng số</th><th style="width:10%;">Lý thuyết</th><th style="width:10%;">Thực hành</th><th style="width:10%;">Kiểm tra</th></tr>
        </thead>
        <tbody>
          ${modRows}
          <tr style="font-weight:bold;">
            <td colspan="3" style="text-align:center;">Tổng cộng</td>
            <td style="text-align:center;">${total1Ca}</td>
            <td style="text-align:center;">${totalLT}</td>
            <td style="text-align:center;">${totalTH}</td>
            <td style="text-align:center;">${totalKT}</td>
          </tr>
        </tbody>
      </table>

      <p><b>6. Hướng dẫn sử dụng chương trình &amp; Đánh giá kết quả học tập:</b></p>
      <p class="indent">Thực hiện theo Thông tư số 42/2015/TT-BLĐTBXH ngày 20/10/2015 và Thông tư số 34/2018/TT-BLĐTBXH ngày 26/12/2018 của Bộ LĐ-TB&amp;XH. Điểm tổng kết mỗi mô-đun = 40% điểm kiểm tra thường xuyên/định kỳ + 60% điểm kiểm tra kết thúc mô-đun; học viên đạt từ 5,0 điểm trở lên và đảm bảo thời lượng học tập được xét công nhận tốt nghiệp và cấp Chứng chỉ sơ cấp nghề.</p>

      <table class="no-border" style="width:100%;margin-top:14pt;text-align:center;">
        <tr>
          <td style="width:50%;"><b>PHÒNG / TỔ CHUYÊN MÔN</b>${SIG_GAP_4}<b>${esc(settings.toTruongChuyenMon)}</b></td>
          <td style="width:50%;"><i>${dLinePl}</i><br/><b>${esc(settings.chucVuGiamDoc || "GIÁM ĐỐC")}</b>${SIG_GAP_4}<b>${esc(settings.giamDoc)}</b></td>
        </tr>
      </table>`;
  }

  function renderQDHoiDongTuyenSinh(settings, lop) {
    const unitClean = compactUnitName(settings.tenDonVi);
    const yr = (lop.ngayKhaiGiang || "2026").slice(0, 4) || "2026";
    const startM = (lop.ngayKhaiGiang || "2026-08-01").slice(5, 7) || "08";
    const soQD = (lop.docMeta && lop.docMeta.qd_hdts && lop.docMeta.qd_hdts.soVB) || lop.soQDHoiDongTS || `...../QĐ-TTGDNN-GDTX`;
    const dLineHd = buildDateLine(settings, getDocDateVal(lop, "qd_hdts", lop.ngayQDHoiDongTS), startM, yr);

    return `${headerND30(settings, soQD, dLineHd)}
      <h2 style="font-size:14pt;font-weight:bold;margin:8pt 0 2pt 0;">QUYẾT ĐỊNH</h2>
      <div style="text-align:center;font-weight:bold;font-size:12.5pt;margin-bottom:8pt;">
        Về việc thành lập Hội đồng tuyển sinh lớp ${esc(lop.trinhDo.toLowerCase())} nghề “${esc(lop.tenNgheVN)}”,<br/>
        mã lớp: ${esc(lop.maLop)} – Khóa: ${esc(lop.khoaHoc || "01/2026")}
      </div>
      <div style="text-align:center;font-weight:bold;font-size:12.5pt;margin-bottom:8pt;">
        GIÁM ĐỐC TRUNG TÂM<br/>GIÁO DỤC NGHỀ NGHIỆP – GIÁO DỤC THƯỜNG XUYÊN HOÀI ÂN
      </div>

      <p class="indent" style="font-style:italic;">Căn cứ Quyết định số 1076/QĐ-UBND ngày 30/3/2026 của Ủy ban nhân dân tỉnh Gia Lai quy định chức năng, nhiệm vụ, quyền hạn và cơ cấu tổ chức của Trung tâm GDNN-GDTX Hoài Ân;</p>
      <p class="indent" style="font-style:italic;">Căn cứ Thông tư số 42/2015/TT-BLĐTBXH ngày 20/10/2015 của Bộ Lao động - Thương binh và Xã hội quy định về đào tạo trình độ sơ cấp; được sửa đổi, bổ sung tại Thông tư số 34/2018/TT-BLĐTBXH ngày 26/12/2018;</p>
      <p class="indent" style="font-style:italic;">Xét đề nghị của Bộ phận Chuyên môn – Tuyển sinh ${esc(unitClean)}.</p>

      <h3 style="font-size:13pt;font-weight:bold;margin:8pt 0 6pt 0;">QUYẾT ĐỊNH:</h3>
      <p class="indent"><b>Điều 1.</b> Thành lập Hội đồng tuyển sinh lớp ${esc(lop.trinhDo.toLowerCase())} nghề “${esc(lop.tenNgheVN)}”, mã lớp: <b>${esc(lop.maLop)}</b> – Khóa: ${esc(lop.khoaHoc || "01/2026")} tại ${esc(lop.diaDiem)}, gồm các Ông, Bà có tên sau:</p>
      <p style="margin:2pt 0 2pt 18pt;">1. Ông: <b>${esc(settings.giamDoc)}</b> – Giám đốc Trung tâm – Chủ tịch Hội đồng;</p>
      <p style="margin:2pt 0 2pt 18pt;">2. Ông: <b>${esc(settings.phoGiamDoc)}</b> – Phó Giám đốc Trung tâm – Phó Chủ tịch Hội đồng;</p>
      <p style="margin:2pt 0 2pt 18pt;">3. Ông/Bà: <b>${esc(settings.toTruongChuyenMon)}</b> – Tổ trưởng Tổ chuyên môn – Ủy viên;</p>
      <p style="margin:2pt 0 2pt 18pt;">4. Bà: <b>${esc(settings.toTruongVPGV)}</b> – Tổ trưởng Tổ VP-GV – Ủy viên kiêm Thư ký;</p>
      <p style="margin:2pt 0 4pt 18pt;">5. Ông/Bà: <b>${esc(lop.giaoVienCN || settings.giaoVienMacDinh)}</b> – Giáo viên phụ trách lớp – Ủy viên.</p>

      <p class="indent"><b>Điều 2.</b> Hội đồng tuyển sinh có nhiệm vụ rà soát, kiểm tra hồ sơ đăng ký học nghề (đủ 6/6 thành phần theo QĐ 46/2015/QĐ-TTg), đối chiếu đối tượng ưu tiên hỗ trợ và lập danh sách người học đủ điều kiện trúng tuyển trình Giám đốc ra Quyết định mở lớp.</p>
      <p class="indent">Hội đồng tự giải thể sau khi hoàn thành nhiệm vụ.</p>
      <p class="indent"><b>Điều 3.</b> Các bộ phận có liên quan của ${esc(unitClean)} và các Ông, Bà có tên tại Điều 1 chịu trách nhiệm thi hành Quyết định này./.</p>

      <table class="no-border" style="width:100%;margin-top:14pt;">
        <tr>
          <td style="width:48%;font-size:10.5pt;vertical-align:top;">
            <b><i>Nơi nhận:</i></b><br/>
            - Như Điều 3;<br/>
            - UBND xã/phường phối hợp;<br/>
            - Lưu: VT, HSNNT.
          </td>
          <td style="width:52%;text-align:center;vertical-align:top;">
            <b>${esc(settings.chucVuGiamDoc || "GIÁM ĐỐC")}</b>
            ${SIG_GAP_4}
            <b>${esc(settings.giamDoc)}</b>
          </td>
        </tr>
      </table>`;
  }

  function renderDanhSachTrungTuyenHtml(settings, lop, students) {
    const yr = (lop.ngayKhaiGiang || "2026").slice(0, 4) || "2026";
    const startMonth = parseInt((lop.ngayKhaiGiang || "2026-09-01").slice(5, 7), 10) || 9;
    const nuCnt = students.filter(s => s.gioiTinh === "Nữ").length;
    const namCnt = students.length - nuCnt;
    const dtMap = new Map();
    students.forEach(s => { const k = String(s.doiTuong || "Khác").trim() || "Khác"; dtMap.set(k, (dtMap.get(k) || 0) + 1); });
    const dtSummary = Array.from(dtMap.entries()).map(([k, v]) => `${esc(k)}: <b>${String(v).padStart(2, "0")}</b> người`).join("; ");

    const rows = students.map((s, i) => `<tr>
      <td style="text-align:center;">${i + 1}</td>
      <td>${esc(s.hoDem)}</td><td>${esc(s.ten)}</td>
      <td style="text-align:center;">${s.gioiTinh === "Nam" ? esc(s.ngaySinh) : ""}</td>
      <td style="text-align:center;">${s.gioiTinh === "Nữ" ? esc(s.ngaySinh) : ""}</td>
      <td style="text-align:center;">${esc(s.hocVan || "9/12")}</td>
      <td style="text-align:center;">${esc(s.cccd)}</td>
      <td>${esc(s.diaChi || lop.diaDiem)}</td>
      <td style="text-align:center;">${esc(settings.diaDanh || "Gia Lai")}</td>
      <td>${esc(s.doiTuong)}</td>
      <td></td>
    </tr>`).join("");

    const dLineDstt = buildDateLine(settings, getDocDateVal(lop, "ds_trungtuyen", lop.ngayDSTrungTuyen), String(startMonth).padStart(2, "0"), yr);
    return `${headerND30(settings, "", dLineDstt)}
      <h2 style="font-size:13.5pt;font-weight:bold;margin:4pt 0 2pt 0;">DANH SÁCH HỌC VIÊN TRÚNG TUYỂN<br/>LỚP ${esc(String(lop.trinhDo || (lop.heDaoTao === "thuong_xuyen" ? "Đào tạo thường xuyên" : "Sơ cấp")).toUpperCase())} NGHỀ “${esc(String(lop.tenNgheVN || "SƠ CẤP NGHỀ").toUpperCase())}”</h2>
      <div style="text-align:center;font-weight:bold;margin-bottom:8pt;">MÃ LỚP: ${esc(lop.maLop)}, KHÓA ${esc(lop.khoaHoc || "1/2026")}, TẠI ${esc(String(lop.diaDiem || "").toUpperCase())}</div>
      <table style="font-size:10pt;">
        <thead>
          <tr>
            <th rowspan="2">TT</th><th rowspan="2" colspan="2">Họ và Tên</th><th colspan="2">Ngày tháng năm sinh</th>
            <th rowspan="2">Trình độ<br/>văn hóa</th><th rowspan="2">Số CCCD/CMND</th><th colspan="2">Hộ khẩu thường trú</th>
            <th rowspan="2">Đối tượng theo<br/>QĐ số 46/2015/QĐ-TTg</th><th rowspan="2">Ghi chú</th>
          </tr>
          <tr><th>Nam</th><th>Nữ</th><th>Thôn, xã</th><th>Tỉnh</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <p style="margin:6pt 0 2pt 0;font-style:italic;">- Danh sách gồm có: <b>${students.length} học viên</b> (Trong đó: Nam: ${String(namCnt).padStart(2, "0")}; Nữ: ${String(nuCnt).padStart(2, "0")}).</p>
      <p style="margin:2pt 0 8pt 0;font-style:italic;">- Đối tượng: ${dtSummary}.</p>
      <table class="no-border" style="margin-top:10pt;text-align:center;">
        <tr>
          <td style="width:50%;"><b>NGƯỜI LẬP</b>${SIG_GAP_4}<b>${esc(settings.toTruongVPGV || "Nguyễn Diệp An")}</b></td>
          <td style="width:50%;"><i>${dLineDstt}</i><br/><b>${esc(settings.chucVuGiamDoc || "GIÁM ĐỐC")}</b>${SIG_GAP_4}<b>${esc(settings.giamDoc || "Nguyễn Thanh Trực")}</b></td>
        </tr>
      </table>`;
  }


  const renderFullRegistrationPack = renderRegistrationPack;

  return {
    wrapWordDoc, exportAsWord, printHtmlDocument, headerND30, fmtDateVN, parseDatePartsVN, buildDateLine,
    renderModuleGradeSheetHtml, renderCourseSummaryGradeHtml, renderClassListStandardHtml, renderVppSignListHtml, renderChuongTrinhNghePL17, renderQDHoiDongTuyenSinh, renderDanhSachTrungTuyenHtml,
    renderBienBanXetTuyen, renderQDHoiDongXetTN, renderBienBanXetTN, renderBaoCaoKetThuc,
    renderRegistrationPack, renderFullRegistrationPack, renderQDMoLop, renderQDCongNhanTN,
    renderBangTienAn, renderDuToan2026Doc, renderLessonPlanDoc, generateBalancedExamDoc
  };
})();
