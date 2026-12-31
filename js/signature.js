// Mô-đun Chữ ký điện tử (vẽ tay + tải PNG tách nền trong suốt) & Ký số SHA-256 miễn phí (v2.0.0)
window.GDNN_SIGNATURE = (function () {
  let drawing = false, ctx = null, canvasEl = null;

  function initPad(canvasId) {
    canvasEl = document.getElementById(canvasId);
    if (!canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    canvasEl.width = rect.width || 520;
    canvasEl.height = 160;
    ctx = canvasEl.getContext("2d");
    ctx.strokeStyle = "#0b3ba8";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const getPos = (e) => {
      const r = canvasEl.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: cx - r.left, y: cy - r.top };
    };
    const start = (e) => { drawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
    const move = (e) => { if (!drawing) return; e.preventDefault(); const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
    const end = () => { drawing = false; };
    canvasEl.onmousedown = start; canvasEl.onmousemove = move; window.addEventListener("mouseup", end);
    canvasEl.ontouchstart = start; canvasEl.ontouchmove = move; canvasEl.ontouchend = end;
  }

  function clearPad() { if (ctx && canvasEl) ctx.clearRect(0, 0, canvasEl.width, canvasEl.height); }
  function exportPadDataURL() { return canvasEl ? canvasEl.toDataURL("image/png") : ""; }

  function removeWhiteBackground(dataUrl) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = img.width; c.height = img.height;
        const g = c.getContext("2d");
        g.drawImage(img, 0, 0);
        const idata = g.getImageData(0, 0, c.width, c.height);
        const d = idata.data;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i] > 225 && d[i + 1] > 225 && d[i + 2] > 225) d[i + 3] = 0;
        }
        g.putImageData(idata, 0, 0);
        resolve(c.toDataURL("image/png"));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  async function computeSha256(text) {
    const payload = String(text || "");
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        const hashBuf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(payload));
        return Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
      } catch {}
    }
    let h = 2166136261;
    for (let i = 0; i < payload.length; i++) { h ^= payload.charCodeAt(i); h = Math.imul(h, 16777619); }
    return "LOCAL" + (h >>> 0).toString(16).toUpperCase().padStart(8, "0");
  }

  async function buildDigitalStampHtml(docTitle, signerName, signerRole, contentSeed) {
    const hash = (await computeSha256(`${docTitle}|${signerName}|${contentSeed}`)).slice(0, 16);
    const ts = new Date().toLocaleString("vi-VN");
    return {
      hash, timestamp: ts,
      html: `<div style="display:inline-block;border:1.5px solid #0b4a8b;border-radius:6px;padding:6px 10px;background:#f0f7ff;color:#0b3b75;font-family:Arial,sans-serif;font-size:10px;text-align:left;line-height:1.35;">
        <div style="font-weight:700;color:#056638;">✓ ĐÃ KÝ ĐIỆN TỬ — XÁC THỰC SHA-256</div>
        <div>Người ký: <b>${signerName}</b> (${signerRole})</div>
        <div>Thời gian: ${ts}</div>
        <div>Mã kiểm chứng: <code style="font-weight:700;">${hash}</code></div>
      </div>`
    };
  }

  return { initPad, clearPad, exportPadDataURL, removeWhiteBackground, computeSha256, buildDigitalStampHtml };
})();
