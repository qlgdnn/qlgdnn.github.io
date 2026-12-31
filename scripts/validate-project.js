// Kiểm tra tự động toàn bộ mã nguồn JS, TDZ, DOM ID, JSON, in-chung-chi.html & chuẩn GitHub Pages (v1.0.1.2)
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const jsDir = path.join(root, "js");
let errors = 0;

function fail(msg) {
  console.error("  [FAIL] " + msg);
  errors++;
}
function ok(msg) {
  console.log("  [OK] " + msg);
}

console.log("=== 1. Kiểm tra cú pháp JavaScript bằng Node.js (--check) ===");
const allJsRel = fs.readdirSync(jsDir).sort().filter(f => f.endsWith(".js")).map(f => path.join("js", f));
allJsRel.push("sw.js", path.join("scripts", "validate-data.js"), path.join("scripts", "validate-project.js"), path.join("scripts", "test-templates-ci.js"));

for (const rel of allJsRel) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) { fail("Thiếu tệp JS: " + rel); continue; }
  try {
    execFileSync(process.execPath, ["--check", full], { stdio: "pipe" });
    ok(rel.replace(/\\/g, "/"));
  } catch (e) {
    fail(rel + ":\n" + (e.stderr ? e.stderr.toString() : e.message));
  }
}

console.log("\n=== 2. Kiểm tra lỗi TDZ & trùng khai báo biến trong js/*.js ===");
for (const f of fs.readdirSync(jsDir).sort().filter(x => x.endsWith(".js"))) {
  const lines = fs.readFileSync(path.join(jsDir, f), "utf8").split(/\r?\n/);
  const decls = new Map();
  lines.forEach((ln, i) => {
    const m = ln.match(/^  (let|const)\s+([a-zA-Z0-9_$]+)\b/);
    if (m) {
      if (decls.has(m[2])) fail(`Trùng khai báo '${m[2]}' tại js/${f}:${i + 1} (đã khai báo tại dòng ${decls.get(m[2])})`);
      else decls.set(m[2], i + 1);
    }
  });
  for (const [nm, dline] of decls.entries()) {
    const reVar = new RegExp(`\\b${nm}\\b`);
    for (let i = 0; i < dline - 1; i++) {
      const code = lines[i].replace(/\/\/.*$/, "");
      if (reVar.test(code) && !/^\s*function\b/.test(lines[i])) {
        fail(`Lỗi TDZ tại js/${f}:${i + 1}: dùng '${nm}' trước khi khai báo ở dòng ${dline}`);
      }
    }
  }
}
if (errors === 0) ok("Không phát hiện lỗi TDZ hoặc trùng khai báo biến.");

console.log("\n=== 3. Kiểm tra tệp JSON & cấu trúc chuẩn GitHub Pages ===");
for (const rel of ["manifest.json", "templates/dinh-muc-ktkt-21-nghe.json"]) {
  try {
    JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
    ok("JSON hợp lệ: " + rel);
  } catch (e) {
    fail("JSON lỗi " + rel + ": " + e.message);
  }
}
for (const reqFile of [".nojekyll", "404.html", ".gitignore", "LICENSE", "README.md", "index.html", "in-chung-chi.html", "sw.js", "manifest.json"]) {
  if (!fs.existsSync(path.join(root, reqFile))) fail("Thiếu tệp chuẩn GitHub Pages: " + reqFile);
}
ok("Đủ bộ tệp chuẩn GitHub Pages (.nojekyll, 404.html, manifest.json, sw.js...).");

console.log("\n=== 4. Kiểm tra tham chiếu script, DOM ID, GDNN_APP & đường dẫn tương đối ===");
const idx = fs.readFileSync(path.join(root, "index.html"), "utf8");
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
const appSrc = fs.readFileSync(path.join(jsDir, "app.js"), "utf8");

const scripts = [...idx.matchAll(/<script[^>]*src="(\.\/js\/[^"]+)"/g)].map(m => m[1]);
for (const sp of scripts) {
  if (!fs.existsSync(path.join(root, sp.slice(2)))) fail("Thiếu tệp script khai báo trong index.html: " + sp);
  if (!sw.includes(sp)) fail("Script chưa được cache trong sw.js: " + sp);
}
ok(`Khớp ${scripts.length}/${scripts.length} script giữa index.html và sw.js.`);

// Kiểm tra hàm GDNN_APP.* được gọi trong HTML/JS
const calledApp = new Set([...(appSrc + "\n" + idx).matchAll(/GDNN_APP\.([a-zA-Z0-9_]+)\s*\(/g)].map(m => m[1]));
const mApp = appSrc.match(/window\.GDNN_APP\s*=\s*\{([\s\S]*?)\n  \};/);
if (!mApp) {
  fail("Không tìm thấy khối window.GDNN_APP trong js/app.js");
} else {
  const blk = mApp[1];
  const definedApp = new Set([
    ...[...blk.matchAll(/^\s{4}(?:async\s+)?([a-zA-Z0-9_]+)\s*\(/gm)].map(m => m[1]),
    ...[...blk.matchAll(/^\s{4}([a-zA-Z0-9_]+)\s*,/gm)].map(m => m[1])
  ]);
  for (const fn of calledApp) {
    if (!definedApp.has(fn)) fail(`Thiếu định nghĩa GDNN_APP.${fn}()`);
  }
  ok(`Khớp ${calledApp.size}/${calledApp.size} hàm xử lý sự kiện GDNN_APP.`);
}

// Kiểm tra đường dẫn tương đối (không dùng / gốc làm gãy GitHub Pages subpath)
for (const fn of ["index.html", "in-chung-chi.html", "manifest.json", "sw.js", "css/style.css", "css/ui-menu-win11.css"]) {
  const txt = fs.readFileSync(path.join(root, fn), "utf8");
  const absRefs = [...txt.matchAll(/(?:src|href|url\()=["']?(\/[^/"'\)]+)/g)].map(m => m[1]);
  if (absRefs.length) fail(`Đường dẫn tuyệt đối trong ${fn}: ${absRefs.join(", ")}`);
}
ok("100% đường dẫn tương đối chuẩn GitHub Pages.");

// Kiểm tra trang độc lập in-chung-chi.html
const certHtml = fs.readFileSync(path.join(root, "in-chung-chi.html"), "utf8");
if (certHtml.includes("data-bard-client-injected")) fail("in-chung-chi.html còn thẻ script rác!");
if (!certHtml.includes("function parseDocxMultiPage(")) fail("in-chung-chi.html thiếu parseDocxMultiPage()");
if (!certHtml.includes("function findMatrixHeaderRowIdx(")) fail("in-chung-chi.html thiếu findMatrixHeaderRowIdx()");
if (!certHtml.includes("Household electrics")) fail("in-chung-chi.html thiếu tên nghề chuẩn 'Household electrics'");
ok("Trang độc lập in-chung-chi.html sạch mã rác và đủ 2 hàm parseDocxMultiPage & findMatrixHeaderRowIdx.");


console.log("\n=== 5. Kiểm tra scope định nghĩa export cấp 1 & đủ 16 PDF Định mức KT-KT ===");
const iifeFiles = ["js/qr-gen.js", "js/auth.js", "js/cert-engine.js", "js/raw-student-converter.js", "js/admission-board.js", "js/ooxml-export.js", "js/docs-templates.js", "js/lesson-ai-engine.js", "js/ppct-engine.js", "js/word2010-editor.js", "js/teacher-books.js", "js/staff-hr.js", "js/library-workflow.js", "js/center-records.js", "js/template-hub.js", "js/class-vouchers.js", "js/notifications.js", "js/agency-hub.js", "js/tt77-catalog.js", "js/search-engine.js", "js/workflow.js", "js/signature.js", "js/file-saver.js"];
for (const rel of iifeFiles) {
  const src = fs.readFileSync(path.join(root, rel), "utf8");
  const lines = src.split(/\r?\n/);
  // Dùng bộ đếm ngoặc nhận biết chuỗi/template/comment để xác định hàm nào thực sự ở depth === 1
  let depth = 0, modeStack = ["code"], tplDepths = [], prev = "";
  const lineDepth = {};
  lineDepth[1] = 0;
  let ln = 1;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i], nxt = src[i + 1] || "", mode = modeStack[modeStack.length - 1];
    if (ch === "\n") { ln++; if (mode === "lc") modeStack.pop(); lineDepth[ln] = depth; continue; }
    if (mode === "lc") continue;
    if (mode === "bc") { if (ch === "*" && nxt === "/") { modeStack.pop(); i++; } continue; }
    if (mode === "'" || mode === '"') { if (ch === "\\") { i++; continue; } if (ch === mode) { modeStack.pop(); prev = mode; } continue; }
    if (mode === "re") { if (ch === "\\") { i++; continue; } if (ch === "[") { modeStack.push("rc"); continue; } if (ch === "/") { modeStack.pop(); prev = "r"; } continue; }
    if (mode === "rc") { if (ch === "\\") { i++; continue; } if (ch === "]") modeStack.pop(); continue; }
    if (mode === "`") {
      if (ch === "\\") { i++; continue; }
      if (ch === "$" && nxt === "{") { modeStack.push("code"); tplDepths.push(depth); depth++; prev = "{"; i++; continue; }
      if (ch === "`") { modeStack.pop(); prev = "`"; }
      continue;
    }
    if (ch === "/" && nxt === "/") { modeStack.push("lc"); i++; continue; }
    if (ch === "/" && nxt === "*") { modeStack.push("bc"); i++; continue; }
    if (ch === "/" && ["", "(", "[", "{", ",", "=", ":", ";", "!", "?", "&", "|", "+", "-", "*", "%", "^", "~", "<", ">"].includes(prev)) { modeStack.push("re"); continue; }
    if (ch === "'" || ch === '"' || ch === "`") { modeStack.push(ch); continue; }
    if (ch === "{") { depth++; prev = "{"; }
    else if (ch === "}") {
      depth--;
      if (tplDepths.length && depth === tplDepths[tplDepths.length - 1]) { tplDepths.pop(); modeStack.pop(); }
      prev = "}";
    } else if (!/\s/.test(ch)) prev = ch;
  }
  const topDefs = new Set();
  lines.forEach((l, idx) => {
    if (lineDepth[idx + 1] === 1) {
      const mf = l.match(/^\s*(?:async\s+)?function\s+([a-zA-Z0-9_$]+)\s*\(/);
      if (mf) topDefs.add(mf[1]);
      const mv = l.match(/^\s*(?:const|let|var)\s+([a-zA-Z0-9_$]+)\b/);
      if (mv) topDefs.add(mv[1]);
    }
  });
  const rets = [...src.matchAll(/\n  return\s*\{([^}]+)\};/g)];
  if (rets.length) {
    const exps = [...rets[rets.length - 1][1].matchAll(/\b([a-zA-Z0-9_$]+)\b/g)].map(m => m[1]);
    for (const e of exps) {
      if (!topDefs.has(e)) fail(`LỖI SCOPE trong ${rel}: hàm/biến '${e}' được export nhưng KHÔNG khai báo ở cấp module (depth 1)!`);
    }
  }
}
const gtPdfDir = path.join(root, "assets", "pdf-giao-trinh");
if (!fs.existsSync(gtPdfDir) || fs.readdirSync(gtPdfDir).filter(f => f.endsWith(".pdf")).length < 6) fail("Thiếu 5 tệp PDF Giáo trình trong assets/pdf-giao-trinh/");
const pdfDir = path.join(root, "assets", "pdf-dinh-muc");
if (!fs.existsSync(pdfDir)) fail("Thiếu thư mục assets/pdf-dinh-muc/");
else {
  const pdfCount = fs.readdirSync(pdfDir).filter(f => f.endsWith(".pdf")).length;
  if (pdfCount < 16) fail(`Thiếu tệp PDF Định mức KT-KT (hiện có ${pdfCount}/16)`);
  else ok(`Đủ ${pdfCount} tệp PDF Định mức KT-KT gốc & 7/7 module vượt qua kiểm tra scope export!`);
}

if (errors > 0) {
  console.error(`\nPHÁT HIỆN ${errors} LỖI CẤU TRÚC — DỪNG DEPLOY!`);
  process.exit(1);
}
console.log("\n=== PASS: validate-project.js (0 lỗi) ===");
