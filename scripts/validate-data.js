// Script kiểm tra file sao lưu JSON của QL-GDNN Hoài Ân v2.0.0
const fs = require("fs");
const file = process.argv[2];
if (!file) { console.log("Cách dùng: node scripts/validate-data.js <file-backup.json>"); process.exit(0); }
const data = JSON.parse(fs.readFileSync(file, "utf8"));
if (!Array.isArray(data.years)) { console.error("LỖI: Thiếu mảng years!"); process.exit(1); }
data.years.forEach(y => {
  console.log(`Năm ${y.label}: ${(y.lopList||[]).length} lớp, ${(y.hocVienList||[]).length} HV, ${(y.giaoAnList||[]).length} giáo án, ${(y.certHistory||[]).length} đợt in bằng.`);
});
console.log("Cấu trúc dữ liệu hợp lệ!");
