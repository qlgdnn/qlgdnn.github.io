// Trình tạo mã QR chuẩn ISO/IEC 18004 (Byte Mode, ECC-M, Versions 1–10) chạy 100% Offline không cần Internet (v3.1.0)
window.GDNN_QR = (function () {
  const SPECS = {
    1:  [26,  10, 1, 16, 0, 0,  []],
    2:  [44,  16, 1, 28, 0, 0,  [6, 18]],
    3:  [70,  26, 1, 44, 0, 0,  [6, 22]],
    4:  [100, 18, 2, 32, 0, 0,  [6, 26]],
    5:  [134, 24, 2, 43, 0, 0,  [6, 30]],
    6:  [172, 16, 4, 27, 0, 0,  [6, 34]],
    7:  [196, 18, 4, 31, 0, 0,  [6, 22, 38]],
    8:  [242, 22, 2, 38, 2, 39, [6, 24, 42]],
    9:  [292, 22, 3, 36, 2, 37, [6, 26, 46]],
    10: [346, 26, 4, 43, 1, 44, [6, 28, 50]]
  };

  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];

  function gfMul(a, b) {
    if (!a || !b) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGenPoly(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const nxt = new Array(poly.length + 1).fill(0);
      const f = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        nxt[j] ^= poly[j];
        nxt[j + 1] ^= gfMul(poly[j], f);
      }
      poly = nxt;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGenPoly(ecLen);
    const rem = new Array(ecLen).fill(0);
    for (let k = 0; k < data.length; k++) {
      const factor = data[k] ^ rem[0];
      rem.shift();
      rem.push(0);
      for (let j = 0; j < ecLen; j++) rem[j] ^= gfMul(gen[j + 1], factor);
    }
    return rem;
  }

  function utf8Bytes(str) {
    const s = unescape(encodeURIComponent(String(str || "")));
    const arr = [];
    for (let i = 0; i < s.length; i++) arr.push(s.charCodeAt(i));
    return arr;
  }

  function buildMatrix(text) {
    const raw = utf8Bytes(text);
    let ver = 0;
    for (let v = 1; v <= 10; v++) {
      const sp = SPECS[v];
      const capCw = sp[2] * sp[3] + sp[4] * sp[5];
      const lenBits = v <= 9 ? 8 : 16;
      if (4 + lenBits + raw.length * 8 <= capCw * 8) { ver = v; break; }
    }
    if (!ver) throw new Error("Chuỗi quá dài để tạo QR (tối đa ~210 byte).");
    const [, ecPb, nb1, dc1, nb2, dc2, align] = SPECS[ver];
    const capCw = nb1 * dc1 + nb2 * dc2;
    const lenBits = ver <= 9 ? 8 : 16;

    const bits = [];
    const pushBits = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    pushBits(4, 4);
    pushBits(raw.length, lenBits);
    raw.forEach(b => pushBits(b, 8));
    pushBits(0, Math.min(4, capCw * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCw = [];
    for (let i = 0; i < bits.length; i += 8) {
      let vb = 0;
      for (let j = 0; j < 8; j++) vb = (vb << 1) | bits[i + j];
      dataCw.push(vb);
    }
    const pads = [0xEC, 0x11];
    let pi = 0;
    while (dataCw.length < capCw) dataCw.push(pads[pi++ % 2]);

    const blocksD = [], blocksE = [];
    let off = 0;
    for (let i = 0; i < nb1; i++) { const d = dataCw.slice(off, off + dc1); off += dc1; blocksD.push(d); blocksE.push(rsEncode(d, ecPb)); }
    for (let i = 0; i < nb2; i++) { const d = dataCw.slice(off, off + dc2); off += dc2; blocksD.push(d); blocksE.push(rsEncode(d, ecPb)); }

    const codewords = [];
    const maxD = Math.max(...blocksD.map(b => b.length));
    for (let i = 0; i < maxD; i++) blocksD.forEach(b => { if (i < b.length) codewords.push(b[i]); });
    for (let i = 0; i < ecPb; i++) blocksE.forEach(e => codewords.push(e[i]));

    const size = ver * 4 + 17;
    const mat = Array.from({ length: size }, () => new Array(size).fill(0));
    const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));
    const setFunc = (r, c, dark) => {
      if (r >= 0 && r < size && c >= 0 && c < size) { mat[r][c] = dark ? 1 : 0; isFunc[r][c] = true; }
    };

    [[0, 0], [0, size - 7], [size - 7, 0]].forEach(([fr, fc]) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const inF = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const dark = inF && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setFunc(fr + dr, fc + dc, dark);
        }
      }
    });

    align.forEach(ar => align.forEach(ac => {
      if (isFunc[ar][ac]) return;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          setFunc(ar + dr, ac + dc, Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0));
        }
      }
    }));

    for (let i = 8; i < size - 8; i++) { setFunc(6, i, i % 2 === 0); setFunc(i, 6, i % 2 === 0); }
    setFunc(size - 8, 8, true);
    for (let i = 0; i < 9; i++) { if (!isFunc[8][i]) setFunc(8, i, false); if (!isFunc[i][8]) setFunc(i, 8, false); }
    for (let i = 0; i < 8; i++) { setFunc(8, size - 1 - i, false); setFunc(size - 1 - i, 8, false); }

    if (ver >= 7) {
      let vr = ver;
      for (let i = 0; i < 12; i++) vr = (vr << 1) ^ ((vr >> 11) * 0x1F25);
      const vb = (ver << 12) | vr;
      for (let i = 0; i < 18; i++) {
        const bit = ((vb >> i) & 1) === 1;
        const a = size - 11 + (i % 3), b = Math.floor(i / 3);
        setFunc(a, b, bit); setFunc(b, a, bit);
      }
    }

    const allBits = [];
    codewords.forEach(cw => { for (let i = 7; i >= 0; i--) allBits.push((cw >> i) & 1); });
    let bi = 0, up = true;
    for (let c = size - 1; c >= 1; c -= 2) {
      if (c === 6) c--;
      for (let step = 0; step < size; step++) {
        const r = up ? (size - 1 - step) : step;
        for (let dc = 0; dc <= 1; dc++) {
          const cc = c - dc;
          if (!isFunc[r][cc]) {
            let bit = bi < allBits.length ? allBits[bi++] : 0;
            if ((r + cc) % 2 === 0) bit ^= 1; // Mask 0
            mat[r][cc] = bit;
          }
        }
      }
      up = !up;
    }

    let fr = 0;
    const fmtBits = ((0 << 10) | fr) ^ 0x5412;
    for (let i = 0; i < 6; i++) setFunc(8, i, ((fmtBits >> (14 - i)) & 1) === 1);
    setFunc(8, 7, ((fmtBits >> 8) & 1) === 1);
    setFunc(8, 8, ((fmtBits >> 7) & 1) === 1);
    setFunc(7, 8, ((fmtBits >> 6) & 1) === 1);
    for (let i = 0; i < 6; i++) setFunc(5 - i, 8, ((fmtBits >> (5 - i)) & 1) === 1);
    for (let i = 0; i < 8; i++) setFunc(8, size - 1 - i, ((fmtBits >> i) & 1) === 1);
    for (let i = 0; i < 7; i++) setFunc(size - 7 + i, 8, ((fmtBits >> (14 - i)) & 1) === 1);

    return mat;
  }

  function toSvg(text, pxSize = 180) {
    const mat = buildMatrix(text);
    const n = mat.length;
    const q = 3;
    const total = n + q * 2;
    let rects = "";
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (mat[r][c]) rects += `<rect x="${c + q}" y="${r + q}" width="1" height="1"/>`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${pxSize}" height="${pxSize}" shape-rendering="crispEdges" style="background:#fff;border:1px solid #cbd5e1;border-radius:8px;display:block;">
      <rect width="${total}" height="${total}" fill="#ffffff"/>
      <g fill="#000000">${rects}</g>
    </svg>`;
  }

  function toPngDataUrl(text, pxSize = 320) {
    if (typeof document === "undefined") return "";
    const mat = buildMatrix(text);
    const n = mat.length, q = 4, total = n + q * 2;
    const scale = Math.max(4, Math.floor(pxSize / total));
    const canvas = document.createElement("canvas");
    canvas.width = total * scale;
    canvas.height = total * scale;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000000";
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (mat[r][c]) ctx.fillRect((c + q) * scale, (r + q) * scale, scale, scale);
      }
    }
    return canvas.toDataURL("image/png");
  }

  return { buildMatrix, toSvg, toPngDataUrl };
})();
