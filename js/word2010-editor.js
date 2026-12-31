// Trình soạn thảo chuẩn Microsoft Word 2010 (Undo/Redo ổn định 100%, Kẻ bảng & Gộp/Tách ô, Tìm & Thay thế, Đọc đầy đủ file .docx/.doc — v3.8.2)
window.GDNN_W2010 = (function () {
  let activePaperId = "";
  let undoStack = [];
  let redoStack = [];
  let inputDebounceTimer = null;
  let lastSnapshot = "";
  let selectedCells = [];
  let isDraggingCells = false;
  let dragAnchorCell = null;
  let dragTable = null;
  let savedRange = null;

  function getPaper() {
    return activePaperId ? document.getElementById(activePaperId) : null;
  }

  function updateUndoRedoButtons() {
    const uBtn = document.getElementById("w2010-btn-undo");
    const rBtn = document.getElementById("w2010-btn-redo");
    const stEl = document.getElementById("w2010-sel-status");
    if (uBtn) {
      const canU = undoStack.length > 1;
      uBtn.disabled = !canU;
      uBtn.style.opacity = canU ? "1" : "0.45";
      uBtn.title = `Quay lại — Hoàn tác (Ctrl+Z) [Còn ${Math.max(0, undoStack.length - 1)} bước]`;
    }
    if (rBtn) {
      const canR = redoStack.length > 0;
      rBtn.disabled = !canR;
      rBtn.style.opacity = canR ? "1" : "0.45";
      rBtn.title = `Tới — Làm lại (Ctrl+Y) [Còn ${redoStack.length} bước]`;
    }
    if (stEl) {
      stEl.textContent = selectedCells.length > 1
        ? `✓ Đang chọn ${selectedCells.length} ô bảng (bấm 🔗 Gộp ô ngay)`
        : (selectedCells.length === 1 ? "Đang chọn 1 ô (kéo chuột hoặc giữ Ctrl+Click chọn nhiều ô để gộp)" : "Mẹo: Kéo chuột qua nhiều ô hoặc giữ Ctrl+Click để chọn vùng gộp ô như Word 2010");
    }
  }

  function clearCellSelection() {
    selectedCells.forEach(td => td && td.classList && td.classList.remove("w2010-cell-selected"));
    selectedCells = [];
    updateUndoRedoButtons();
  }

  function cleanHtmlForStorage(rawHtml) {
    return String(rawHtml || "").replace(/\s*w2010-cell-selected\b/g, "");
  }

  function pushSnapshot(force = false) {
    const paper = getPaper();
    if (!paper) return;
    const snap = cleanHtmlForStorage(paper.innerHTML);
    if (!force && snap === lastSnapshot) return;
    undoStack.push(snap);
    if (undoStack.length > 60) undoStack.shift();
    redoStack = [];
    lastSnapshot = snap;
    updateUndoRedoButtons();
  }

  function saveSelection() {
    const paper = getPaper();
    const sel = window.getSelection();
    if (!paper || !sel || !sel.rangeCount) return;
    const rng = sel.getRangeAt(0);
    if (paper.contains(rng.commonAncestorContainer)) {
      savedRange = rng.cloneRange();
    }
  }

  function restoreSelection() {
    const paper = getPaper();
    if (!paper) return;
    paper.focus();
    if (savedRange && paper.contains(savedRange.commonAncestorContainer)) {
      try {
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(savedRange);
      } catch {}
    }
  }

  // Ma trận tọa độ thực của bảng (xử lý chính xác cả colspan & rowspan!)
  function buildTableGrid(tbl) {
    const grid = [];
    const rows = Array.from(tbl.rows);
    for (let r = 0; r < rows.length; r++) {
      if (!grid[r]) grid[r] = [];
      let col = 0;
      const cells = Array.from(rows[r].cells);
      for (const cell of cells) {
        while (grid[r][col]) col++;
        const rs = Math.max(1, parseInt(cell.rowSpan || 1, 10));
        const cs = Math.max(1, parseInt(cell.colSpan || 1, 10));
        for (let dr = 0; dr < rs; dr++) {
          if (!grid[r + dr]) grid[r + dr] = [];
          for (let dc = 0; dc < cs; dc++) {
            grid[r + dr][col + dc] = { cell, r0: r, c0: col, rs, cs };
          }
        }
        col += cs;
      }
    }
    return grid;
  }

  function findCellBox(grid, targetCell) {
    for (let r = 0; r < grid.length; r++) {
      const row = grid[r] || [];
      for (let c = 0; c < row.length; c++) {
        if (row[c] && row[c].cell === targetCell) return row[c];
      }
    }
    return null;
  }

  function selectRectBetween(tbl, cellA, cellB) {
    const grid = buildTableGrid(tbl);
    const a = findCellBox(grid, cellA);
    const b = findCellBox(grid, cellB);
    if (!a || !b) return;
    const rMin = Math.min(a.r0, b.r0);
    const rMax = Math.max(a.r0 + a.rs - 1, b.r0 + b.rs - 1);
    const cMin = Math.min(a.c0, b.c0);
    const cMax = Math.max(a.c0 + a.cs - 1, b.c0 + b.cs - 1);
    const uniq = new Set();
    for (let r = rMin; r <= rMax; r++) {
      for (let c = cMin; c <= cMax; c++) {
        if (grid[r] && grid[r][c] && grid[r][c].cell) uniq.add(grid[r][c].cell);
      }
    }
    selectedCells.forEach(td => td.classList.remove("w2010-cell-selected"));
    selectedCells = Array.from(uniq);
    selectedCells.forEach(td => td.classList.add("w2010-cell-selected"));
    updateUndoRedoButtons();
  }

  function getActiveCell() {
    if (selectedCells.length) return selectedCells[0];
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return null;
    let node = sel.anchorNode;
    if (node && node.nodeType === 3) node = node.parentElement;
    return node ? node.closest("td,th") : null;
  }

  function attach(paperId) {
    activePaperId = paperId;
    undoStack = [];
    redoStack = [];
    selectedCells = [];
    savedRange = null;
    const paper = getPaper();
    if (!paper) return;
    lastSnapshot = cleanHtmlForStorage(paper.innerHTML);
    undoStack.push(lastSnapshot);
    updateUndoRedoButtons();

    paper.addEventListener("input", () => {
      clearTimeout(inputDebounceTimer);
      inputDebounceTimer = setTimeout(() => pushSnapshot(false), 320);
    });
    paper.addEventListener("keyup", saveSelection);
    paper.addEventListener("mouseup", () => {
      isDraggingCells = false;
      saveSelection();
    });
    paper.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "y" || (e.shiftKey && e.key.toLowerCase() === "z"))) {
        e.preventDefault();
        redo();
      }
    });

    // Chọn nhiều ô bảng như Word 2010 (Kéo chuột qua các ô hoặc Ctrl+Click)
    paper.addEventListener("mousedown", (e) => {
      const td = e.target && e.target.closest ? e.target.closest("td,th") : null;
      if (!td || !paper.contains(td)) {
        clearCellSelection();
        return;
      }
      const tbl = td.closest("table");
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        if (selectedCells.length && selectedCells[0].closest("table") !== tbl) clearCellSelection();
        const idx = selectedCells.indexOf(td);
        if (idx >= 0) {
          td.classList.remove("w2010-cell-selected");
          selectedCells.splice(idx, 1);
        } else {
          td.classList.add("w2010-cell-selected");
          selectedCells.push(td);
        }
        updateUndoRedoButtons();
      } else {
        isDraggingCells = true;
        dragAnchorCell = td;
        dragTable = tbl;
        clearCellSelection();
        td.classList.add("w2010-cell-selected");
        selectedCells = [td];
        updateUndoRedoButtons();
      }
    });
    paper.addEventListener("mouseover", (e) => {
      if (!isDraggingCells || !dragAnchorCell || !dragTable) return;
      const td = e.target && e.target.closest ? e.target.closest("td,th") : null;
      if (td && td !== dragAnchorCell && td.closest("table") === dragTable) {
        selectRectBetween(dragTable, dragAnchorCell, td);
      }
    });
    document.addEventListener("mouseup", () => { isDraggingCells = false; });
  }

  function undo() {
    const paper = getPaper();
    if (!paper || undoStack.length <= 1) return false;
    clearCellSelection();
    const cur = undoStack.pop();
    redoStack.push(cur);
    const prev = undoStack[undoStack.length - 1];
    paper.innerHTML = prev;
    lastSnapshot = prev;
    updateUndoRedoButtons();
    return true;
  }

  function redo() {
    const paper = getPaper();
    if (!paper || !redoStack.length) return false;
    clearCellSelection();
    const next = redoStack.pop();
    undoStack.push(next);
    paper.innerHTML = next;
    lastSnapshot = next;
    updateUndoRedoButtons();
    return true;
  }

  function exec(cmd, val = null) {
    const paper = getPaper();
    if (!paper) return;
    if (cmd === "undo") return undo();
    if (cmd === "redo") return redo();
    pushSnapshot(false);
    restoreSelection();
    try {
      if (cmd === "fontSizePt") {
        // Đặt cỡ chữ pt chính xác như Word 2010 (10pt, 11pt, 12pt, 13pt, 14pt, 16pt, 18pt, 20pt)
        document.execCommand("fontSize", false, "7");
        paper.querySelectorAll('font[size="7"]').forEach(el => {
          el.removeAttribute("size");
          el.style.fontSize = val;
        });
      } else if (cmd === "lineHeight") {
        const sel = window.getSelection();
        let node = sel && sel.rangeCount ? sel.anchorNode : null;
        if (node && node.nodeType === 3) node = node.parentElement;
        const blk = node ? node.closest("p,div,li,td,th") : null;
        if (blk && paper.contains(blk)) blk.style.lineHeight = val;
      } else if (cmd === "toggleCase") {
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed) {
          const txt = sel.toString();
          const next = txt === txt.toUpperCase() ? txt.toLowerCase() : txt.toUpperCase();
          document.execCommand("insertText", false, next);
        }
      } else if (cmd === "applyStyle") {
        if (val === "normal") {
          document.execCommand("formatBlock", false, "p");
        } else if (val === "h1") {
          document.execCommand("formatBlock", false, "h2");
        } else if (val === "h2") {
          document.execCommand("formatBlock", false, "h3");
        } else if (val === "center_bold") {
          document.execCommand("justifyCenter", false, null);
          document.execCommand("bold", false, null);
        }
      } else {
        document.execCommand(cmd, false, val);
      }
    } catch {}
    saveSelection();
    pushSnapshot(false);
  }

  function insertTable(rowsCnt, colsCnt, borderless = false) {
    const paper = getPaper();
    if (!paper) return { ok: false, msg: "Không tìm thấy trang soạn thảo!" };
    const rN = Math.max(1, Math.min(40, parseInt(rowsCnt, 10) || 3));
    const cN = Math.max(1, Math.min(15, parseInt(colsCnt, 10) || 4));
    pushSnapshot(false);
    restoreSelection();
    const cls = borderless ? ' class="no-border table-normal-ga" style="width:100%;border:none;border-collapse:collapse;mso-border-alt:none;margin:6pt 0;"' : ' style="width:100%;border-collapse:collapse;margin:6pt 0;font-size:12pt;"';
    const tdSt = borderless ? ' style="border:none;padding:3pt 5pt;vertical-align:top;"' : ' style="border:0.75pt solid #000;padding:4pt 5pt;vertical-align:middle;"';
    let html = `<table${cls}><tbody>`;
    for (let r = 0; r < rN; r++) {
      html += "<tr>";
      for (let c = 0; c < cN; c++) html += `<td${tdSt}>${r === 0 ? "<b>Tiêu đề</b>" : "&nbsp;"}</td>`;
      html += "</tr>";
    }
    html += "</tbody></table><p><br/></p>";
    try { document.execCommand("insertHTML", false, html); } catch { paper.insertAdjacentHTML("beforeend", html); }
    pushSnapshot(false);
    return { ok: true, msg: `✓ Đã chèn bảng ${rN} dòng × ${cN} cột (${borderless ? "Table Normal ẩn viền" : "Table Grid có khung"})!` };
  }

  function tableOp(op, param = "") {
    const paper = getPaper();
    if (!paper) return { ok: false, msg: "Chưa mở trình soạn thảo!" };
    const cell = getActiveCell();
    if (!cell || !paper.contains(cell)) {
      return { ok: false, msg: "Hãy nhấp chuột vào bên trong một ô bảng trước!" };
    }
    const tr = cell.closest("tr");
    const tbl = cell.closest("table");
    if (!tbl || !tr) return { ok: false, msg: "Không xác định được bảng!" };
    const grid = buildTableGrid(tbl);
    const totalCols = Math.max(...grid.map(r => (r || []).length), 1);
    const box = findCellBox(grid, cell);

    pushSnapshot(false);

    if (op === "addRowBelow" || op === "addRowAbove") {
      // Tạo dòng mới sạch 100% đúng số cột thực (KHÔNG clone rowspan để tránh lệch bảng!)
      const newTr = document.createElement("tr");
      const isNoBorder = tbl.classList.contains("no-border") || tbl.classList.contains("table-normal-ga");
      for (let c = 0; c < totalCols; c++) {
        const td = document.createElement("td");
        if (isNoBorder) td.style.border = "none";
        td.innerHTML = "&nbsp;";
        newTr.appendChild(td);
      }
      if (op === "addRowAbove") tr.parentNode.insertBefore(newTr, tr);
      else tr.parentNode.insertBefore(newTr, tr.nextSibling);
      clearCellSelection();
      pushSnapshot(false);
      return { ok: true, msg: op === "addRowAbove" ? "✓ Đã chèn 1 dòng phía trên!" : "✓ Đã chèn 1 dòng phía dưới!" };
    }

    if (op === "delRow") {
      if (tbl.rows.length <= 1) return { ok: false, msg: "Không thể xóa dòng cuối cùng (dùng nút Xóa bảng nếu muốn xóa cả bảng)!" };
      tr.remove();
      clearCellSelection();
      pushSnapshot(false);
      return { ok: true, msg: "✓ Đã xóa dòng bảng." };
    }

    if (op === "addColLeft" || op === "addColRight") {
      const targetCol = box ? (op === "addColLeft" ? box.c0 : box.c0 + box.cs) : totalCols;
      const isNoBorder = tbl.classList.contains("no-border") || tbl.classList.contains("table-normal-ga");
      Array.from(tbl.rows).forEach((row, rIdx) => {
        const rowGrid = grid[rIdx] || [];
        const newCell = document.createElement(row.parentElement && row.parentElement.tagName === "THEAD" ? "th" : "td");
        if (isNoBorder) newCell.style.border = "none";
        newCell.innerHTML = "&nbsp;";
        let inserted = false;
        for (let c = targetCol; c < rowGrid.length; c++) {
          if (rowGrid[c] && rowGrid[c].r0 === rIdx && rowGrid[c].c0 === c) {
            row.insertBefore(newCell, rowGrid[c].cell);
            inserted = true;
            break;
          }
        }
        if (!inserted) row.appendChild(newCell);
      });
      clearCellSelection();
      pushSnapshot(false);
      return { ok: true, msg: op === "addColLeft" ? "✓ Đã thêm 1 cột bên trái!" : "✓ Đã thêm 1 cột bên phải!" };
    }

    if (op === "delCol") {
      if (totalCols <= 1) return { ok: false, msg: "Bảng chỉ còn 1 cột!" };
      const colToDel = box ? box.c0 : 0;
      const seen = new Set();
      for (let r = 0; r < grid.length; r++) {
        const slot = grid[r] && grid[r][colToDel];
        if (!slot || seen.has(slot.cell)) continue;
        seen.add(slot.cell);
        if (slot.cs > 1) slot.cell.colSpan = slot.cs - 1;
        else slot.cell.remove();
      }
      clearCellSelection();
      pushSnapshot(false);
      return { ok: true, msg: "✓ Đã xóa cột đang chọn." };
    }

    if (op === "delTable") {
      tbl.remove();
      clearCellSelection();
      pushSnapshot(false);
      return { ok: true, msg: "🗑️ Đã xóa bảng đang chọn." };
    }

    // GỘP Ô (MERGE CELLS — CHUẨN WORD 2010: GỘP VÙNG NHIỀU Ô ĐANG CHỌN HOẶC GỘP NGANG / GỘP DỌC!)
    if (op === "mergeCells" || op === "mergeRight" || op === "mergeDown") {
      let cellsToMerge = selectedCells.filter(td => td.closest("table") === tbl);
      if (op === "mergeRight" && box) {
        const rightSlot = grid[box.r0] && grid[box.r0][box.c0 + box.cs];
        if (!rightSlot || rightSlot.cell === cell) return { ok: false, msg: "Không có ô bên phải để gộp!" };
        cellsToMerge = [cell, rightSlot.cell];
      } else if (op === "mergeDown" && box) {
        const downSlot = grid[box.r0 + box.rs] && grid[box.r0 + box.rs][box.c0];
        if (!downSlot || downSlot.cell === cell) return { ok: false, msg: "Không có ô phía dưới để gộp!" };
        cellsToMerge = [cell, downSlot.cell];
      }
      if (cellsToMerge.length < 2) {
        return { ok: false, msg: "Hãy kéo chuột qua từ 2 ô trở lên (hoặc giữ Ctrl+Click chọn nhiều ô), hoặc dùng nút Gộp → / Gộp ↓!" };
      }
      const boxes = cellsToMerge.map(td => findCellBox(grid, td)).filter(Boolean);
      const rMin = Math.min(...boxes.map(b => b.r0));
      const rMax = Math.max(...boxes.map(b => b.r0 + b.rs - 1));
      const cMin = Math.min(...boxes.map(b => b.c0));
      const cMax = Math.max(...boxes.map(b => b.c0 + b.cs - 1));
      const allInRect = new Set();
      for (let r = rMin; r <= rMax; r++) {
        for (let c = cMin; c <= cMax; c++) {
          if (grid[r] && grid[r][c] && grid[r][c].cell) allInRect.add(grid[r][c].cell);
        }
      }
      const master = (grid[rMin] && grid[rMin][cMin] && grid[rMin][cMin].cell) || cellsToMerge[0];
      const mergedParts = [];
      Array.from(allInRect).forEach(td => {
        const html = td.innerHTML.replace(/&nbsp;/g, " ").trim();
        if (html) mergedParts.push(html);
        if (td !== master) td.remove();
      });
      master.rowSpan = rMax - rMin + 1;
      master.colSpan = cMax - cMin + 1;
      master.innerHTML = mergedParts.join("<br/>") || "&nbsp;";
      clearCellSelection();
      master.classList.add("w2010-cell-selected");
      selectedCells = [master];
      pushSnapshot(false);
      return { ok: true, msg: `🔗 Đã gộp ${allInRect.size} ô thành 1 ô (${master.rowSpan} dòng × ${master.colSpan} cột)!` };
    }

    // TÁCH Ô (SPLIT CELL — CHUẨN WORD 2010!)
    if (op === "splitCell") {
      if (!box) return { ok: false, msg: "Không xác định được ô để tách!" };
      const isNoBorder = tbl.classList.contains("no-border") || tbl.classList.contains("table-normal-ga");
      if (box.cs > 1 || box.rs > 1) {
        const origCs = box.cs, origRs = box.rs;
        cell.colSpan = 1;
        cell.rowSpan = 1;
        for (let dr = 0; dr < origRs; dr++) {
          const targetRow = tbl.rows[box.r0 + dr];
          if (!targetRow) continue;
          const startDc = dr === 0 ? 1 : 0;
          for (let dc = startDc; dc < origCs; dc++) {
            const newTd = document.createElement(cell.tagName.toLowerCase());
            if (isNoBorder) newTd.style.border = "none";
            newTd.innerHTML = "&nbsp;";
            if (dr === 0) targetRow.insertBefore(newTd, cell.nextSibling);
            else targetRow.appendChild(newTd);
          }
        }
        clearCellSelection();
        pushSnapshot(false);
        return { ok: true, msg: `✂️ Đã tách ô gộp (${origRs}×${origCs}) về từng ô riêng lẻ!` };
      } else {
        // Tách 1 ô thường thành 2 ô ngang (tăng colSpan của các dòng khác cùng cột để giữ thẳng hàng!)
        const newTd = document.createElement(cell.tagName.toLowerCase());
        if (isNoBorder) newTd.style.border = "none";
        newTd.innerHTML = "&nbsp;";
        tr.insertBefore(newTd, cell.nextSibling);
        for (let r = 0; r < grid.length; r++) {
          if (r === box.r0) continue;
          const slot = grid[r] && grid[r][box.c0];
          if (slot && slot.r0 === r) slot.cell.colSpan = (slot.cs || 1) + 1;
        }
        clearCellSelection();
        pushSnapshot(false);
        return { ok: true, msg: "✂️ Đã tách ô thành 2 ô ngang!" };
      }
    }

    // KIỂU VIỀN BẢNG & TÔ NỀN Ô (CHUẨN WORD 2010 BORDERS & SHADING!)
    if (op === "borderMode") {
      if (param === "normal") {
        tbl.classList.add("no-border", "table-normal-ga");
        tbl.style.border = "none";
        Array.from(tbl.querySelectorAll("td,th")).forEach(c => { c.style.border = "none"; });
        pushSnapshot(false);
        return { ok: true, msg: "✓ Đã chuyển sang Table Normal (ẩn toàn bộ khung viền)." };
      } else if (param === "outer") {
        tbl.classList.remove("no-border", "table-normal-ga");
        tbl.style.border = "1pt solid #000";
        Array.from(tbl.querySelectorAll("td,th")).forEach(c => { c.style.border = "none"; });
        pushSnapshot(false);
        return { ok: true, msg: "✓ Đã đặt chỉ hiện viền ngoài bảng (Outside Borders)." };
      } else {
        tbl.classList.remove("no-border", "table-normal-ga");
        tbl.style.border = "0.75pt solid #000";
        Array.from(tbl.querySelectorAll("td,th")).forEach(c => { c.style.border = "0.75pt solid #000"; });
        pushSnapshot(false);
        return { ok: true, msg: "✓ Đã bật tất cả đường viền bảng (Table Grid / All Borders)." };
      }
    }

    if (op === "cellShade") {
      const targets = selectedCells.length ? selectedCells : [cell];
      targets.forEach(td => { td.style.backgroundColor = param === "transparent" ? "" : param; });
      pushSnapshot(false);
      return { ok: true, msg: param === "transparent" ? "✓ Đã bỏ màu nền ô." : `✓ Đã tô màu nền cho ${targets.length} ô.` };
    }

    return { ok: false, msg: "Thao tác bảng không hợp lệ." };
  }

  function findAndReplace(findText, replaceText, replaceAll = true) {
    const paper = getPaper();
    const f = String(findText || "");
    if (!paper || !f) return { ok: false, count: 0, msg: "Nhập từ cần tìm trước!" };
    pushSnapshot(false);
    const walker = document.createTreeWalker(paper, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let count = 0;
    const re = new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), replaceAll ? "g" : "");
    for (const nd of nodes) {
      if (nd.nodeValue && nd.nodeValue.includes(f)) {
        const matches = nd.nodeValue.match(re);
        if (matches) {
          count += matches.length;
          nd.nodeValue = nd.nodeValue.replace(re, String(replaceText || ""));
          if (!replaceAll) break;
        }
      }
    }
    if (count > 0) pushSnapshot(false);
    return { ok: count > 0, count, msg: count ? `✓ Đã thay thế ${count} vị trí "${f}" → "${replaceText}"!` : `Không tìm thấy "${f}" trong giáo án.` };
  }

  function getCleanHtml() {
    const paper = getPaper();
    return paper ? cleanHtmlForStorage(paper.innerHTML) : "";
  }

  // ĐỌC TOÀN BỘ NỘI DUNG FILE WORD (.docx & HTML-.doc) GIỮ NGUYÊN 100% ĐOẠN VĂN, ĐỊNH DẠNG B/I/U & BẢNG BIỂU (COLSPAN/ROWSPAN)!
  async function parseWordFileToRichHtml(file) {
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    const escH = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    if (ext === "html" || ext === "htm" || ext === "doc") {
      const txt = await file.text();
      if (/<html[\s>]|<body[\s>]|<table[\s>]/i.test(txt)) {
        const mBody = txt.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
        let bodyHtml = mBody ? mBody[1] : txt;
        bodyHtml = bodyHtml.replace(/<script[\s\S]*?<\/script>/gi, "");
        return bodyHtml.trim();
      }
      return txt.split(/\r?\n/).filter(l => l.trim()).map(l => `<p>${escH(l)}</p>`).join("\n");
    }

    if (ext === "docx" && window.JSZip) {
      const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
      const xmlFile = zip.file("word/document.xml");
      if (!xmlFile) throw new Error("Tệp .docx không có word/document.xml hợp lệ.");
      const xml = await xmlFile.async("string");
      const doc = new DOMParser().parseFromString(xml, "application/xml");
      const body = doc.getElementsByTagNameNS("*", "body")[0];
      if (!body) throw new Error("Không đọc được nội dung word/document.xml.");

      const renderRun = (rEl) => {
        const rPr = Array.from(rEl.children).find(c => c.localName === "rPr");
        let txt = "";
        Array.from(rEl.children).forEach(ch => {
          if (ch.localName === "t") txt += escH(ch.textContent || "");
          else if (ch.localName === "br") txt += "<br/>";
          else if (ch.localName === "tab") txt += "&nbsp;&nbsp;&nbsp;&nbsp;";
        });
        if (!txt) return "";
        if (rPr) {
          const hasTag = (name) => {
            const el = Array.from(rPr.children).find(c => c.localName === name);
            if (!el) return false;
            const v = el.getAttribute("w:val") || el.getAttribute("val");
            return v !== "0" && v !== "false" && v !== "none";
          };
          if (hasTag("u")) txt = `<u>${txt}</u>`;
          if (hasTag("i")) txt = `<i>${txt}</i>`;
          if (hasTag("b")) txt = `<b>${txt}</b>`;
        }
        return txt;
      };

      const renderPara = (pEl, inCell = false) => {
        const pPr = Array.from(pEl.children).find(c => c.localName === "pPr");
        let align = "";
        if (pPr) {
          const jc = Array.from(pPr.children).find(c => c.localName === "jc");
          const v = jc && (jc.getAttribute("w:val") || jc.getAttribute("val"));
          if (v === "center") align = "text-align:center;";
          else if (v === "right") align = "text-align:right;";
          else if (v === "both") align = "text-align:justify;";
        }
        let inner = "";
        Array.from(pEl.children).forEach(ch => {
          if (ch.localName === "r") inner += renderRun(ch);
          else if (ch.localName === "hyperlink") {
            Array.from(ch.children).forEach(hr => { if (hr.localName === "r") inner += renderRun(hr); });
          }
        });
        if (!inner.trim()) return inCell ? "" : "";
        return `<p style="margin:${inCell ? "1pt 0" : "3pt 0"};${align}">${inner}</p>`;
      };

      const renderTable = (tblEl) => {
        const tblPr = Array.from(tblEl.children).find(c => c.localName === "tblPr");
        let isNormal = true;
        if (tblPr) {
          const st = Array.from(tblPr.children).find(c => c.localName === "tblStyle");
          const stVal = st && (st.getAttribute("w:val") || st.getAttribute("val") || "");
          const borders = Array.from(tblPr.children).find(c => c.localName === "tblBorders");
          if (/grid/i.test(stVal)) isNormal = false;
          if (borders) {
            const bHtml = borders.innerHTML || new XMLSerializer().serializeToString(borders);
            if (/val="(?:single|double|thick)"/i.test(bHtml)) isNormal = false;
          }
        }
        const trs = Array.from(tblEl.children).filter(c => c.localName === "tr");
        // Tiền xử lý vMerge (rowspan)
        const matrix = [];
        trs.forEach((trEl, rIdx) => {
          const tcs = Array.from(trEl.children).filter(c => c.localName === "tc");
          const rowCells = [];
          tcs.forEach(tcEl => {
            const tcPr = Array.from(tcEl.children).find(c => c.localName === "tcPr");
            let cs = 1, vMerge = "";
            if (tcPr) {
              const gs = Array.from(tcPr.children).find(c => c.localName === "gridSpan");
              if (gs) cs = Math.max(1, parseInt(gs.getAttribute("w:val") || gs.getAttribute("val") || "1", 10));
              const vm = Array.from(tcPr.children).find(c => c.localName === "vMerge");
              if (vm) vMerge = (vm.getAttribute("w:val") || vm.getAttribute("val") || "continue").toLowerCase();
            }
            const ps = Array.from(tcEl.children).filter(c => c.localName === "p").map(p => renderPara(p, true)).filter(Boolean).join("");
            rowCells.push({ cs, rs: 1, vMerge, html: ps || "&nbsp;", skip: false });
          });
          matrix.push(rowCells);
        });
        // Gộp rowspan cho các ô vMerge continue
        for (let r = 1; r < matrix.length; r++) {
          for (let c = 0; c < matrix[r].length; c++) {
            if (matrix[r][c].vMerge === "continue") {
              for (let up = r - 1; up >= 0; up--) {
                if (matrix[up][c] && !matrix[up][c].skip) {
                  matrix[up][c].rs++;
                  matrix[r][c].skip = true;
                  break;
                }
              }
            }
          }
        }
        const cls = isNormal ? ' class="no-border table-normal-ga" style="width:100%;border:none;border-collapse:collapse;mso-border-alt:none;margin:4pt 0;"' : ' style="width:100%;border-collapse:collapse;margin:5pt 0;font-size:11.5pt;"';
        const tdSt = isNormal ? ' style="border:none;padding:2pt 4pt;vertical-align:top;"' : ' style="border:0.75pt solid #000;padding:4pt 5pt;vertical-align:middle;"';
        const rowsHtml = matrix.map(row => {
          const cellsHtml = row.filter(c => !c.skip).map(c => {
            const sp = (c.cs > 1 ? ` colspan="${c.cs}"` : "") + (c.rs > 1 ? ` rowspan="${c.rs}"` : "");
            return `<td${sp}${tdSt}>${c.html}</td>`;
          }).join("");
          return `<tr>${cellsHtml}</tr>`;
        }).join("");
        return `<table${cls}><tbody>${rowsHtml}</tbody></table>`;
      };

      const parts = [];
      Array.from(body.children).forEach(ch => {
        if (ch.localName === "p") {
          const pHtml = renderPara(ch, false);
          if (pHtml) parts.push(pHtml);
        } else if (ch.localName === "tbl") {
          parts.push(renderTable(ch));
        }
      });
      return parts.join("\n") || "<p>(Tệp Word trống)</p>";
    }

    const txt = await file.text();
    return txt.split(/\r?\n/).filter(l => l.trim()).map(l => `<p>${escH(l)}</p>`).join("\n");
  }


  // Thanh công cụ chuẩn Microsoft Word 2010 ĐẦY ĐỦ 2 HÀNG (dùng chung 100% cho mọi trình soạn thảo trong hệ thống — v3.9.4)
  function renderFullRibbonHtml() {
    return `
      <div class="w2010-ribbon-wrap" onmousedown="if(event.target.tagName==='BUTTON') event.preventDefault();">
        <div class="w2010-ribbon-row">
          <div class="w2010-grp">
            <button id="w2010-btn-undo" type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('undo')" title="Quay lại (Ctrl+Z)">↶ Quay lại</button>
            <button id="w2010-btn-redo" type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('redo')" title="Tới (Ctrl+Y)">↷ Tới</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('removeFormat')" title="Xóa định dạng chữ">🧹</button>
          </div>
          <div class="w2010-grp">
            <select class="w2010-sel" title="Phông chữ" onchange="GDNN_APP.w2010Exec('fontName', this.value)">
              <option value="Times New Roman" selected>Times New Roman</option>
              <option value="Arial">Arial</option>
              <option value="Calibri">Calibri</option>
            </select>
            <select class="w2010-sel" title="Cỡ chữ (pt)" onchange="GDNN_APP.w2010Exec('fontSizePt', this.value)">
              <option value="10pt">10 pt</option>
              <option value="11pt">11 pt</option>
              <option value="12pt" selected>12 pt</option>
              <option value="13pt">13 pt</option>
              <option value="14pt">14 pt</option>
              <option value="16pt">16 pt</option>
              <option value="18pt">18 pt</option>
            </select>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('toggleCase')" title="Đổi CHỮ HOA / chữ thường (Aa)">Aa</button>
          </div>
          <div class="w2010-grp">
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('bold')" title="In đậm (Ctrl+B)"><b>B</b></button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('italic')" title="In nghiêng (Ctrl+I)"><i>I</i></button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('underline')" title="Gạch chân (Ctrl+U)"><u>U</u></button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('strikeThrough')" title="Gạch ngang"><s>S</s></button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('subscript')" title="Chỉ số dưới">x₂</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('superscript')" title="Chỉ số trên">x²</button>
            <input type="color" value="#000000" title="Màu chữ" style="width:26px;height:26px;border:1px solid #c7d6e8;border-radius:4px;padding:1px;cursor:pointer;" onchange="GDNN_APP.w2010Exec('foreColor', this.value)"/>
            <input type="color" value="#fff59d" title="Tô sáng chữ" style="width:26px;height:26px;border:1px solid #c7d6e8;border-radius:4px;padding:1px;cursor:pointer;" onchange="GDNN_APP.w2010Exec('hiliteColor', this.value)"/>
          </div>
          <div class="w2010-grp">
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('justifyLeft')" title="Căn trái">≡L</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('justifyCenter')" title="Căn giữa">≡C</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('justifyRight')" title="Căn phải">≡R</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('justifyFull')" title="Căn đều 2 bên">≡J</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('insertUnorderedList')" title="Danh sách chấm">•</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('insertOrderedList')" title="Danh sách số">1.</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('outdent')" title="Giảm thụt lề">⇤</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010Exec('indent')" title="Tăng thụt lề">⇥</button>
            <select class="w2010-sel" title="Giãn dòng" onchange="GDNN_APP.w2010Exec('lineHeight', this.value)">
              <option value="1.15">Giãn 1.15</option>
              <option value="1.35" selected>Giãn 1.35</option>
              <option value="1.5">Giãn 1.5</option>
            </select>
            <select class="w2010-sel" title="Styles nhanh" onchange="if(this.value){GDNN_APP.w2010Exec('applyStyle', this.value); this.value='';}">
              <option value="">Styles…</option>
              <option value="normal">¶ Normal</option>
              <option value="h1">Heading 1</option>
              <option value="h2">Heading 2</option>
              <option value="center_bold">Tiêu đề giữa</option>
            </select>
          </div>
        </div>
        <div class="w2010-ribbon-row table-row">
          <div class="w2010-grp">
            <button type="button" class="w2010-btn" style="background:#e8f2ff;border-color:#7ba6d6;" onclick="GDNN_APP.w2010InsertTablePrompt(false)" title="Kẻ bảng mới (Dòng × Cột có khung)">⊞ Kẻ bảng mới</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010InsertTablePrompt(true)" title="Chèn bảng ẩn viền (Table Normal)">⬜ Không viền</button>
          </div>
          <div class="w2010-grp">
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010TableOp('addRowAbove')" title="Chèn 1 dòng phía trên">+ Dòng trên</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010TableOp('addRowBelow')" title="Chèn 1 dòng phía dưới">+ Dòng dưới</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010TableOp('delRow')" title="Xóa dòng đang chọn">− Dòng</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010TableOp('addColLeft')" title="Chèn 1 cột bên trái">+ Cột trái</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010TableOp('addColRight')" title="Chèn 1 cột bên phải">+ Cột phải</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010TableOp('delCol')" title="Xóa cột đang chọn">− Cột</button>
          </div>
          <div class="w2010-grp">
            <button type="button" class="w2010-btn" style="background:#fef6e4;border-color:#d4a754;color:#6e460d;" onclick="GDNN_APP.w2010TableOp('mergeCells')" title="Gộp các ô đã kéo chọn / Ctrl+Click (Merge Cells như Word 2010)">🔗 Gộp ô đã chọn</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010TableOp('mergeRight')" title="Gộp nhanh với ô bên phải">Gộp →</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010TableOp('mergeDown')" title="Gộp nhanh với ô bên dưới">Gộp ↓</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010TableOp('splitCell')" title="Tách ô gộp hoặc tách thành 2 ô ngang (Split Cells)">✂️ Tách ô</button>
          </div>
          <div class="w2010-grp">
            <select class="w2010-sel" title="Kiểu khung viền bảng (Borders)" onchange="if(this.value){GDNN_APP.w2010TableOp('borderMode', this.value); this.value='';}">
              <option value="">▦ Kiểu viền…</option>
              <option value="grid">▦ Tất cả viền (Table Grid)</option>
              <option value="normal">⬜ Ẩn hết viền (Table Normal)</option>
              <option value="outer">▢ Chỉ viền ngoài</option>
            </select>
            <select class="w2010-sel" title="Tô màu nền ô (Shading)" onchange="if(this.value){GDNN_APP.w2010TableOp('cellShade', this.value); this.value='';}">
              <option value="">🎨 Nền ô…</option>
              <option value="transparent">Không tô màu</option>
              <option value="#f1f5f9">Xám nhạt</option>
              <option value="#eef6ff">Xanh nhạt</option>
              <option value="#fef9c3">Vàng nhạt</option>
            </select>
            <button type="button" class="w2010-btn" style="color:#b91c1c;" onclick="GDNN_APP.w2010TableOp('delTable')" title="Xóa bảng đang đặt con trỏ">🗑️ Bảng</button>
            <button type="button" class="w2010-btn" onclick="GDNN_APP.w2010OpenFindReplace()" title="Tìm &amp; Thay thế văn bản (Ctrl+H)">🔍 Tìm/Thay</button>
          </div>
        </div>
        <div class="w2010-status-strip">
          <span id="w2010-sel-status">Mẹo: Kéo chuột qua nhiều ô hoặc giữ Ctrl+Click để chọn vùng gộp ô như Microsoft Word 2010</span>
          <span>Ctrl+Z: Quay lại • Ctrl+Y: Tới</span>
        </div>
      </div>`;
  }

  return {
    attach,
    renderFullRibbonHtml,
    undo,
    redo,
    exec,
    insertTable,
    tableOp,
    findAndReplace,
    getCleanHtml,
    clearCellSelection,
    parseWordFileToRichHtml
  };
})();
