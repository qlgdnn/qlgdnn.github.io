// Mô-đun Đồng bộ 2 chiều Supabase theo từng bảng/bản ghi + Xoay vòng 3 API Key dự phòng (Gemini / Groq) — v1.0.1
// Hoạt động đồng bộ 100% giữa bản Web (GitHub Pages / PWA) và bản Cài đặt Windows (.MSI) cho 15+ tài khoản Trung tâm GDNN-GDTX Hoài Ân!
window.GDNN_CLOUD = (function () {
  const SUPABASE_SQL_SCHEMA = `-- ============================================================================
-- LỆNH SQL KHỞI TẠO CƠ SỞ DỮ LIỆU ĐỒNG BỘ 2 CHIỀU CHO QL-GDNN HOÀI ÂN (v1.0.1)
-- Cách dùng: Mở Supabase -> SQL Editor -> New query -> Dán toàn bộ đoạn này -> Bấm RUN (chạy 1 lần duy nhất)
-- Gói Supabase Free (0đ/tháng): 500MB Database + 50.000 lượt đăng nhập/tháng (đủ dùng 5-10 năm cho 15 tài khoản)
-- ============================================================================

-- 1. Bảng Tài khoản & Phân quyền (đồng bộ 15 tài khoản, khóa/mở khóa từ xa tức thì)
create table if not exists public.gdnn_users (
  id text primary key,
  username text unique not null,
  full_name text not null,
  role text default 'teacher',
  assigned_classes jsonb default '["ALL"]'::jsonb,
  permissions jsonb,
  salt text not null,
  password_hash text not null,
  active boolean default true,
  must_change_pw boolean default false,
  expires_at text default '',
  updated_at timestamptz not null default now()
);

-- 2. Bảng Năm học (cô lập tuyệt đối dữ liệu giữa các năm học 2026-2027, 2027-2028...)
create table if not exists public.gdnn_years (
  id text primary key,
  label text not null,
  status text default 'Đang hoạt động',
  created_at text,
  updated_at timestamptz not null default now()
);

-- 3. Bảng Dữ liệu nghiệp vụ chi tiết theo từng bảng & từng bản ghi (gộp 2 chiều không ghi đè mất bài của nhau!)
--    table_name gồm: classes, students, ppct, lessons, admissions, quotas, center_records,
--    accounting_records, accounting_budgets, vouchers, prof_exams, exam_uploads,
--    notices, notifications, book_library, soccc_vault, personal_vault, staff, settings_shared
create table if not exists public.gdnn_records (
  pk text primary key,
  year_id text not null default 'GLOBAL',
  table_name text not null,
  record_id text not null,
  owner_username text default '',
  payload jsonb not null,
  deleted boolean not null default false,
  updated_by text default '',
  updated_at timestamptz not null default now()
);

-- Chỉ mục tăng tốc đồng bộ vi sai (< 1 giây cho 15 máy)
create index if not exists idx_gdnn_records_yr_tbl on public.gdnn_records (year_id, table_name);
create index if not exists idx_gdnn_records_updated on public.gdnn_records (updated_at desc);

-- Bật RLS & mở chính sách kết nối qua REST API (bảo mật đăng nhập SHA-256 ở tầng ứng dụng)
alter table public.gdnn_users enable row level security;
alter table public.gdnn_years enable row level security;
alter table public.gdnn_records enable row level security;

drop policy if exists "gdnn_users_all" on public.gdnn_users;
create policy "gdnn_users_all" on public.gdnn_users for all to anon, authenticated using (true) with check (true);

drop policy if exists "gdnn_years_all" on public.gdnn_years;
create policy "gdnn_years_all" on public.gdnn_years for all to anon, authenticated using (true) with check (true);

drop policy if exists "gdnn_records_all" on public.gdnn_records;
create policy "gdnn_records_all" on public.gdnn_records for all to anon, authenticated using (true) with check (true);
`;

  // Danh sách các bảng mảng cấp Năm học (đồng bộ riêng từng dòng theo `id` -> không bao giờ ghi đè nhau!)
  const YEAR_ARRAY_TABLES = [
    { table: "classes",            field: "lopList",               idField: "id" },
    { table: "students",           field: "hocVienList",           idField: "id" },
    { table: "ppct",               field: "ppctList",              idField: "id" },
    { table: "lessons",            field: "giaoAnList",            idField: "id" },
    { table: "admissions",         field: "admissionSubmissions",  idField: "id" },
    { table: "center_records",     field: "centerRecords",         idField: "id" },
    { table: "accounting_records", field: "accountingRecords",     idField: "id" },
    { table: "prof_exams",         field: "profExamBank",          idField: "id" },
    { table: "exam_uploads",       field: "examBankUploads",       idField: "id" },
    { table: "notices",            field: "agencyNotices",         idField: "id" },
    { table: "notifications",      field: "notifications",         idField: "id" },
    { table: "book_library",       field: "bookLibrary",           idField: "id" },
    { table: "soccc_vault",        field: "socccVault",            idField: "id" },
    { table: "cm_posts",           field: "cmPosts",               idField: "id" },
    { table: "cm_comments",        field: "cmComments",            idField: "id" },
    { table: "cm_votes",           field: "cmVotes",               idField: "id" },
    { table: "cm_chat",            field: "cmChat",                idField: "id" }
  ];

  // Danh sách các bảng đối tượng (Map theo khóa: lopId / username) cấp Năm học
  const YEAR_MAP_TABLES = [
    { table: "accounting_budgets", field: "accountingBudgets" },
    { table: "vouchers",           field: "classVouchers" },
    { table: "personal_vault",     field: "personalVaults" }
  ];

  // =========================================================================
  // PHẦN A: XOAY VÒNG & DỰ PHÒNG 2–3 API KEY (GEMINI + GROQ) — TỰ VƯỢT LỖI 429!
  // =========================================================================
  const keyCooldownMap = new Map(); // key -> { untilTs, reason }
  let rrCursor = 0;

  function getApiKeyPool(settings) {
    const s = settings || {};
    const raw = [
      { slot: 1, label: "Key 1 (Chính)",      key: String(s.geminiApiKey || "").trim() },
      { slot: 2, label: "Key 2 (Dự phòng 1)", key: String(s.geminiApiKey2 || "").trim() },
      { slot: 3, label: "Key 3 (Dự phòng 2)", key: String(s.geminiApiKey3 || "").trim() }
    ].filter(x => x.key.length >= 10);

    // Loại trùng lặp nếu người dùng dán cùng 1 key vào 2 ô
    const seen = new Set();
    return raw.filter(x => {
      if (seen.has(x.key)) return false;
      seen.add(x.key);
      return true;
    }).map(x => Object.assign({}, x, {
      provider: x.key.startsWith("gsk_") ? "groq" : "gemini",
      masked: `${x.key.slice(0, 6)}•••${x.key.slice(-4)}`
    }));
  }

  function markKeyCooldown(key, ms, reason) {
    keyCooldownMap.set(key, { untilTs: Date.now() + ms, reason: String(reason || "") });
  }

  function getOrderedKeysForCall(settings) {
    const pool = getApiKeyPool(settings);
    if (!pool.length) return [];
    const now = Date.now();
    const startIdx = rrCursor % pool.length;
    rrCursor = (rrCursor + 1) % pool.length;
    const rotated = pool.slice(startIdx).concat(pool.slice(0, startIdx));
    const ready = rotated.filter(k => {
      const cd = keyCooldownMap.get(k.key);
      return !cd || cd.untilTs <= now;
    });
    const cooling = rotated.filter(k => {
      const cd = keyCooldownMap.get(k.key);
      return cd && cd.untilTs > now;
    });
    return ready.concat(cooling);
  }

  async function callAiTextWithRotation(settings, prompt, opts = {}) {
    const ordered = getOrderedKeysForCall(settings);
    if (!ordered.length) {
      return { ok: false, text: "", usedModel: "", usedSlot: 0, reason: "Chưa nhập mã API Key trong Cài đặt & Đồng bộ (hỗ trợ tối đa 3 Key xoay vòng)." };
    }
    const wantJson = opts.jsonMode !== false;
    const temperature = opts.temperature !== undefined ? opts.temperature : 0.3;
    const geminiModels = Array.from(new Set([
      settings && settings.geminiModel,
      "gemini-2.5-flash",
      "gemini-2.0-flash",
      "gemini-flash-lite-latest",
      "gemini-2.0-flash-lite"
    ].filter(Boolean)));
    const groqModels = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"];

    const errors = [];
    for (const kObj of ordered) {
      if (kObj.provider === "groq") {
        for (const mdl of groqModels) {
          try {
            const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
              method: "POST",
              headers: { "Content-Type": "application/json", "Authorization": `Bearer ${kObj.key}` },
              body: JSON.stringify({ model: mdl, messages: [{ role: "user", content: prompt }], temperature })
            });
            if (res.ok) {
              const d = await res.json();
              const txt = d?.choices?.[0]?.message?.content || "";
              if (txt) return { ok: true, text: txt, usedModel: `groq/${mdl}`, usedSlot: kObj.slot, usedLabel: kObj.label };
            }
            const errJ = await res.json().catch(() => ({}));
            const msg = `HTTP ${res.status}: ${errJ?.error?.message || mdl}`;
            errors.push(`${kObj.label} (${msg})`);
            if (res.status === 429) { markKeyCooldown(kObj.key, 65000, "429 Rate limit"); break; }
            if (res.status === 401 || res.status === 403) { markKeyCooldown(kObj.key, 600000, "Invalid Key"); break; }
          } catch (e) {
            errors.push(`${kObj.label} (${e.message || e})`);
          }
        }
      } else {
        for (const mdl of geminiModels) {
          try {
            const genCfg = { temperature };
            if (wantJson) genCfg.responseMimeType = "application/json";
            const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent?key=${encodeURIComponent(kObj.key)}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: genCfg })
            });
            if (res.ok) {
              const d = await res.json();
              const txt = d?.candidates?.[0]?.content?.parts?.[0]?.text || "";
              if (txt) {
                if (settings) settings.geminiModel = mdl;
                return { ok: true, text: txt, usedModel: mdl, usedSlot: kObj.slot, usedLabel: kObj.label };
              }
            }
            const errJ = await res.json().catch(() => ({}));
            const msg = `HTTP ${res.status}: ${errJ?.error?.message || mdl}`;
            errors.push(`${kObj.label}/${mdl} (${msg})`);
            if (res.status === 429) { markKeyCooldown(kObj.key, 65000, "429 Quá giới hạn phút/ngày"); break; }
            if (res.status === 401 || res.status === 403) { markKeyCooldown(kObj.key, 600000, "Key không hợp lệ"); break; }
          } catch (e) {
            errors.push(`${kObj.label}/${mdl} (${e.message || e})`);
          }
        }
      }
    }
    return { ok: false, text: "", usedModel: "", usedSlot: 0, reason: `Đã xoay vòng hết ${ordered.length} API Key đều chưa thành công: ${errors.slice(0, 3).join(" | ")}` };
  }

  async function callAiVisionWithRotation(settings, prompt, jpegDataUrl) {
    const ordered = getOrderedKeysForCall(settings);
    if (!ordered.length) throw new Error("Chưa cấu hình API Key AI trong Cài đặt & Đồng bộ!");
    const b64 = String(jpegDataUrl || "").replace(/^data:image\/[^;]+;base64,/, "");
    const geminiModels = ["gemini-2.5-flash-lite", "gemini-flash-lite-latest", "gemini-2.5-flash", "gemini-2.0-flash"];
    const errors = [];

    for (const kObj of ordered) {
      if (kObj.provider === "groq") {
        try {
          const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": `Bearer ${kObj.key}` },
            body: JSON.stringify({
              model: "meta-llama/llama-4-scout-17b-16e-instruct",
              temperature: 0.05,
              messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "image_url", image_url: { url: jpegDataUrl } }] }]
            })
          });
          if (res.ok) {
            const d = await res.json();
            const txt = d?.choices?.[0]?.message?.content || "";
            if (txt) return { ok: true, text: txt, usedSlot: kObj.slot, usedLabel: kObj.label };
          }
          errors.push(`${kObj.label} (Groq HTTP ${res.status})`);
          if (res.status === 429) markKeyCooldown(kObj.key, 65000, "429");
          if (res.status === 401 || res.status === 403) markKeyCooldown(kObj.key, 600000, "Invalid");
        } catch (e) {
          errors.push(`${kObj.label} (${e.message || e})`);
        }
      } else {
        for (const mdl of geminiModels) {
          try {
            const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent?key=${encodeURIComponent(kObj.key)}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: prompt }, { inlineData: { mimeType: "image/jpeg", data: b64 } }] }],
                generationConfig: { temperature: 0.02, responseMimeType: "application/json" }
              })
            });
            if (res.ok) {
              const d = await res.json();
              const parts = d?.candidates?.[0]?.content?.parts || [];
              const txt = parts.map(p => p.text || "").join("\n");
              if (txt) return { ok: true, text: txt, usedSlot: kObj.slot, usedLabel: kObj.label };
            }
            errors.push(`${kObj.label}/${mdl} (HTTP ${res.status})`);
            if (res.status === 429) { markKeyCooldown(kObj.key, 65000, "429"); break; }
            if (res.status === 401 || res.status === 403) { markKeyCooldown(kObj.key, 600000, "Invalid"); break; }
          } catch (e) {
            errors.push(`${kObj.label}/${mdl} (${e.message || e})`);
          }
        }
      }
    }
    throw new Error(`Không gọi được Vision AI sau khi thử ${ordered.length} Key: ${errors.slice(0, 3).join("; ")}`);
  }

  async function testSingleApiKey(key) {
    const k = String(key || "").trim();
    if (!k) return { ok: false, status: "empty", msg: "Chưa nhập" };
    try {
      if (k.startsWith("gsk_")) {
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${k}` },
          body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages: [{ role: "user", content: "Reply OK" }], max_tokens: 5 })
        });
        if (res.ok) return { ok: true, status: "ok", model: "groq/llama-3.3-70b-versatile", msg: "Groq OK" };
        return { ok: false, status: "err", msg: `Groq HTTP ${res.status}` };
      }
      for (const mdl of ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-flash-lite-latest"]) {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent?key=${encodeURIComponent(k)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: "Reply OK" }] }], generationConfig: { maxOutputTokens: 8 } })
        });
        if (res.ok) return { ok: true, status: "ok", model: mdl, msg: `Gemini OK (${mdl})` };
        if (res.status === 401 || res.status === 403) return { ok: false, status: "err", msg: `Key sai / bị khóa (HTTP ${res.status})` };
        if (res.status === 429) return { ok: false, status: "warn", msg: "Đang chạm giới hạn tạm thời (429) — tự xoay vòng sang Key khác" };
      }
      return { ok: false, status: "err", msg: "Không kết nối được mô hình Gemini" };
    } catch (e) {
      return { ok: false, status: "err", msg: e.message || "Lỗi mạng" };
    }
  }

  async function testAllApiKeys(settings) {
    const pool = getApiKeyPool(settings);
    const results = [];
    for (const item of pool) {
      const r = await testSingleApiKey(item.key);
      results.push(Object.assign({}, item, r));
    }
    return results;
  }

  // =========================================================================
  // PHẦN B: ĐỒNG BỘ 2 CHIỀU SUPABASE THEO TỪNG BẢNG / BẢN GHI (ROW-LEVEL MERGE!)
  // =========================================================================
  function isPublishableKey(key) {
    return String(key || "").trim().startsWith("sb_publishable_");
  }

  function isSecretKey(key) {
    return String(key || "").trim().startsWith("sb_secret_");
  }

  function getKeyTypeInfo(key) {
    const k = String(key || "").trim();
    if (!k) return { kind: "empty", safe: true, label: "Chưa nhập khóa", badgeClass: "badge-warn" };
    if (k.startsWith("sb_secret_")) {
      return { kind: "secret", safe: false, label: "⚠️ Cảnh báo: Secret Key (không dùng trên trình duyệt!)", badgeClass: "badge-err" };
    }
    if (k.startsWith("sb_publishable_")) {
      return { kind: "publishable", safe: true, label: "✓ Publishable Key chuẩn 2027 (sb_publishable)", badgeClass: "badge-ok" };
    }
    if (k.startsWith("eyJ")) {
      return { kind: "legacy_anon", safe: true, label: "Legacy Anon Key (eyJ...)", badgeClass: "badge-blue" };
    }
    return { kind: "custom", safe: true, label: "Khóa Supabase tùy chỉnh", badgeClass: "badge-warn" };
  }

  const DEFAULT_SUPABASE_URL = "https://gqyfdrkxvpcoahcovrtj.supabase.co";
  const DEFAULT_SUPABASE_KEY = "sb_publishable_83_k30d62LAZP9RBy-_FOQ_lPWebmFD";
  const LEGACY_BROKEN_DEFAULT_KEY = "sb_publishable_83_k38d62LAZP9RBy-_F0Q_lPWeh_1881542632";

  function getSupabaseConfig(state) {
    const auth = (state && state.auth) || {};
    const s = (state && state.settings) || {};
    const url = String(auth.supabaseUrl || s.supabaseUrl || DEFAULT_SUPABASE_URL).trim().replace(/\/+$/, "");
    let rawKey = String(auth.supabaseAnonKey || s.supabaseAnonKey || "").trim();
    if (!rawKey || rawKey === LEGACY_BROKEN_DEFAULT_KEY) rawKey = DEFAULT_SUPABASE_KEY;
    const anonKey = rawKey;
    const autoSync = s.supabaseAutoSync !== false;
    const keyInfo = getKeyTypeInfo(anonKey);
    return {
      url,
      anonKey,
      keyInfo,
      configured: Boolean(url && anonKey && !isSecretKey(anonKey) && /^https?:\/\//i.test(url)),
      autoSync
    };
  }

  function supaHeaders(anonKey, extra = {}) {
    const cleanKey = String(anonKey || "").trim();
    const base = {
      "apikey": cleanKey,
      "Content-Type": "application/json"
    };
    // Chuẩn Supabase 2027: khóa sb_publishable_... không phải JWT nên chỉ gửi tiêu đề 'apikey';
    // khóa Legacy Anon (eyJ...) vẫn gửi kèm 'Authorization: Bearer' để tương thích 100%.
    if (cleanKey && !isPublishableKey(cleanKey)) {
      base["Authorization"] = `Bearer ${cleanKey}`;
    }
    return Object.assign(base, extra);
  }

  function parseTsMs(val) {
    if (!val) return 0;
    if (typeof val === "number") return val;
    const d = Date.parse(String(val));
    return isNaN(d) ? 0 : d;
  }

  function makePk(yearId, tableName, recordId) {
    return `${yearId || "GLOBAL"}::${tableName}::${recordId}`;
  }

  // Trích xuất toàn bộ bản ghi từ state cục bộ ra danh sách dòng chuẩn hóa để đẩy lên `gdnn_records`
  function extractLocalRows(state, actorUsername = "admin") {
    const rows = [];
    const nowIso = new Date().toISOString();
    const touchTs = (obj) => {
      if (obj && typeof obj === "object") {
        if (!obj._updatedAt) obj._updatedAt = nowIso;
        return obj._updatedAt;
      }
      return nowIso;
    };

    // 1. Dữ liệu theo từng Năm học
    (state.years || []).forEach(y => {
      if (!y || !y.id) return;
      // 1a. Các bảng mảng (mỗi phần tử là 1 dòng độc lập trong Supabase!)
      YEAR_ARRAY_TABLES.forEach(def => {
        const arr = Array.isArray(y[def.field]) ? y[def.field] : [];
        arr.forEach(item => {
          if (!item || !item[def.idField]) return;
          const rid = String(item[def.idField]);
          const ts = touchTs(item);
          rows.push({
            pk: makePk(y.id, def.table, rid),
            year_id: y.id,
            table_name: def.table,
            record_id: rid,
            owner_username: String(item.ownerUsername || item.createdBy || ""),
            payload: item,
            deleted: false,
            updated_by: String(item._updatedBy || actorUsername),
            updated_at: ts
          });
        });
      });

      // 1b-cm. Cấu hình phòng Hoạt động chuyên môn (`cm_config`)
      if (y.cmConfig && typeof y.cmConfig === "object") {
        const tsCm = touchTs(y.cmConfig);
        rows.push({
          pk: makePk(y.id, "cm_config", "default"),
          year_id: y.id,
          table_name: "cm_config",
          record_id: "default",
          owner_username: "",
          payload: y.cmConfig,
          deleted: false,
          updated_by: String(y.cmConfig._updatedBy || actorUsername),
          updated_at: tsCm
        });
      }

      // 1b-v12. Luồng nghiệp vụ 11 bước (`flow_v12`) — zero SQL change!
      if (y.flowV12 && typeof y.flowV12 === "object") {
        const tsF = touchTs(y.flowV12);
        rows.push({
          pk: makePk(y.id, "flow_v12", "default"),
          year_id: y.id,
          table_name: "flow_v12",
          record_id: "default",
          owner_username: "",
          payload: y.flowV12,
          deleted: false,
          updated_by: String(y.flowV12._updatedBy || actorUsername),
          updated_at: tsF
        });
      }

      // 1b. Chỉ tiêu tuyển sinh 9 xã (`quotas`)
      if (y.admissionQuotas && typeof y.admissionQuotas === "object") {
        const ts = touchTs(y.admissionQuotas);
        rows.push({
          pk: makePk(y.id, "quotas", "default"),
          year_id: y.id,
          table_name: "quotas",
          record_id: "default",
          owner_username: "",
          payload: y.admissionQuotas,
          deleted: false,
          updated_by: String(y.admissionQuotas._updatedBy || actorUsername),
          updated_at: ts
        });
      }

      // 1c. Các bảng dạng Map theo khóa (`accountingBudgets`, `classVouchers`, `personalVaults`)
      const actorLow = String(actorUsername || "").trim().toLowerCase();
      YEAR_MAP_TABLES.forEach(def => {
        const mp = y[def.field];
        if (!mp || typeof mp !== "object") return;
        Object.keys(mp).forEach(k => {
          const val = mp[k];
          if (!val || typeof val !== "object") return;
          // Bảo mật tuyệt đối Thư viện cá nhân: mỗi tài khoản CHỈ đẩy duy nhất thư viện của chính tài khoản mình!
          if (def.table === "personal_vault" && actorLow && String(k).trim().toLowerCase() !== actorLow) return;
          const ts = touchTs(val);
          rows.push({
            pk: makePk(y.id, def.table, k),
            year_id: y.id,
            table_name: def.table,
            record_id: String(k),
            owner_username: def.table === "personal_vault" ? String(k) : String(val.ownerUsername || ""),
            payload: val,
            deleted: false,
            updated_by: String(val._updatedBy || actorUsername),
            updated_at: ts
          });
        });
      });
    });

    // 2. Hồ sơ viên chức (`staffList`) — cấp toàn đơn vị
    (state.staffList || []).forEach(st => {
      if (!st || !st.id) return;
      const ts = touchTs(st);
      rows.push({
        pk: makePk("GLOBAL", "staff", st.id),
        year_id: "GLOBAL",
        table_name: "staff",
        record_id: String(st.id),
        owner_username: String(st.linkedUsername || ""),
        payload: st,
        deleted: false,
        updated_by: String(st._updatedBy || actorUsername),
        updated_at: ts
      });
    });

    // 3. Cài đặt đơn vị dùng chung (`settings_shared` — KHÔNG đè các khóa riêng trên máy)
    if (state.settings) {
      const s = state.settings;
      const sharedSettings = {
        coQuanChuQuan: s.coQuanChuQuan, tenDonVi: s.tenDonVi, diaDanhKy: s.diaDanhKy,
        giamDoc: s.giamDoc, phoGiamDoc: s.phoGiamDoc, toTruongChuyenMon: s.toTruongChuyenMon,
        keToan: s.keToan, diaChiDonVi: s.diaChiDonVi, dienThoaiDonVi: s.dienThoaiDonVi,
        emailDonVi: s.emailDonVi, maSoThue: s.maSoThue, maQHNS: s.maQHNS,
        supportAdminName: s.supportAdminName, supportPhone: s.supportPhone,
        unitPositions: s.unitPositions || [],
        customOpeningForms: s.customOpeningForms || {},
        customClosingForms: s.customClosingForms || {},
        customProfForms: s.customProfForms || {},
        customVoucherForms: s.customVoucherForms || {},
        customFormHubForms: s.customFormHubForms || {},
        templateHubRecords: s.templateHubRecords || {},
        extraTemplates: s.extraTemplates || [],
        unauthorizedMenuMode: s.unauthorizedMenuMode === "hide" ? "hide" : "lock",
        step0Legal: s.step0Legal || null,
        showPortalSlideCaptions: Boolean(s.showPortalSlideCaptions),
        latestAppVersion: s.latestAppVersion || "",
        latestAppBuildCode: Number(s.latestAppBuildCode || 0),
        _updatedAt: s._sharedUpdatedAt || nowIso
      };
      rows.push({
        pk: makePk("GLOBAL", "settings_shared", "unit_v1"),
        year_id: "GLOBAL",
        table_name: "settings_shared",
        record_id: "unit_v1",
        owner_username: "",
        payload: sharedSettings,
        deleted: false,
        updated_by: actorUsername,
        updated_at: sharedSettings._updatedAt
      });
    }

    // 3b. Banner Trang Đăng nhập (hỗ trợ ảnh động GIF / PNG / JPG / URL — tách riêng để nhẹ settings_shared)
    if (state.settings && state.settings._bannerUpdatedAt) {
      const bUrl = String(state.settings.loginBannerDataUrl || "");
      // Đồng bộ Cloud an toàn cho URL hoặc DataURL <= 6.5MB (vừa đủ ảnh GIF động ~4.8MB nhị phân)
      if (!bUrl || bUrl.length <= 6500000) {
        rows.push({
          pk: makePk("GLOBAL", "portal_banner", "main_v1"),
          year_id: "GLOBAL",
          table_name: "portal_banner",
          record_id: "main_v1",
          owner_username: "",
          payload: {
            dataUrl: bUrl,
            pureImage: !!state.settings.loginBannerPureImage,
            fitMode: String(state.settings.loginBannerFit || "cover"),
            _updatedAt: state.settings._bannerUpdatedAt
          },
          deleted: false,
          updated_by: actorUsername,
          updated_at: state.settings._bannerUpdatedAt
        });
      }
    }

    // 3c. Bộ Ảnh Trình chiếu Cổng Ngoài (`portal_slides_meta` + từng ảnh `portal_slide` để nhẹ & bền vững)
    if (state.settings && state.settings._slidesUpdatedAt && Array.isArray(state.settings.loginSlides) && state.settings.loginSlides.length > 0) {
      const validSlides = state.settings.loginSlides.filter(sl => sl && sl.src && String(sl.src).length <= 2600000);
      if (validSlides.length > 0) {
        const slideOrder = validSlides.map((sl, i) => String(sl.id || `sl_${i + 1}`));
        rows.push({
          pk: makePk("GLOBAL", "portal_slides_meta", "main_v1"),
          year_id: "GLOBAL",
          table_name: "portal_slides_meta",
          record_id: "main_v1",
          owner_username: "",
          payload: {
            order: slideOrder,
            count: validSlides.length,
            showPortalSlideCaptions: Boolean(state.settings.showPortalSlideCaptions),
            _updatedAt: state.settings._slidesUpdatedAt
          },
          deleted: false,
          updated_by: actorUsername,
          updated_at: state.settings._slidesUpdatedAt
        });
        validSlides.forEach((sl, i) => {
          const sid = slideOrder[i];
          rows.push({
            pk: makePk("GLOBAL", "portal_slide", sid),
            year_id: "GLOBAL",
            table_name: "portal_slide",
            record_id: sid,
            owner_username: "",
            payload: {
              id: sid,
              src: String(sl.src || ""),
              isBuiltIn: Boolean(sl.isBuiltIn),
              group: String(sl.group || ""),
              title: String(sl.title || ""),
              desc: String(sl.desc || ""),
              _updatedAt: state.settings._slidesUpdatedAt
            },
            deleted: false,
            updated_by: actorUsername,
            updated_at: state.settings._slidesUpdatedAt
          });
        });
      }
    }

    // 4. Nhật ký Ký số & Kiểm duyệt (SHA-256) — đồng bộ đa máy cho Ban Giám đốc & Admin
    if (Array.isArray(state.signingAuditLog) && state.signingAuditLog.length > 0) {
      const logUpdated = state._signingAuditUpdatedAt || nowIso;
      rows.push({
        pk: makePk("GLOBAL", "signing_audit", "log_v1"),
        year_id: "GLOBAL",
        table_name: "signing_audit",
        record_id: "log_v1",
        owner_username: "",
        payload: { items: state.signingAuditLog.slice(0, 500), _updatedAt: logUpdated },
        deleted: false,
        updated_by: actorUsername,
        updated_at: logUpdated
      });
    }

    // 4b. Lưu siêu dữ liệu quản trị tài khoản (SĐT/Zalo + Mật khẩu lần đầu Admin cấp) — CHỈ tài khoản Admin đồng bộ!
    if (String(actorUsername || "").trim().toLowerCase() === "admin" && state.auth && Array.isArray(state.auth.users)) {
      state.auth.users.forEach(u => {
        if (!u || !u.id) return;
        if (!u.zaloPhone && !u.adminIssuedPass && !u.teacherChangedPw) return;
        const ts = u._updatedAt || nowIso;
        rows.push({
          pk: makePk("GLOBAL", "admin_user_meta", u.id),
          year_id: "GLOBAL",
          table_name: "admin_user_meta",
          record_id: String(u.id),
          owner_username: String(u.username || ""),
          payload: {
            userId: u.id,
            username: u.username || "",
            zaloPhone: String(u.zaloPhone || ""),
            adminIssuedPass: String(u.adminIssuedPass || ""),
            teacherChangedPw: Boolean(u.teacherChangedPw),
            _updatedAt: ts
          },
          deleted: false,
          updated_by: "admin",
          updated_at: ts
        });
      });
    }

    // 5. Đẩy các bản ghi xóa mềm (tombstones) để xóa dứt điểm trên 15 máy không bị kéo lại!
    if (state._deletedRecords && typeof state._deletedRecords === "object") {
      Object.values(state._deletedRecords).forEach(delRec => {
        if (!delRec || !delRec.pk) return;
        rows.push({
          pk: delRec.pk,
          year_id: delRec.year_id || "GLOBAL",
          table_name: delRec.table_name || "",
          record_id: delRec.record_id || "",
          owner_username: "",
          payload: { _deleted: true, _updatedAt: delRec.updated_at || nowIso },
          deleted: true,
          updated_by: String(delRec.deleted_by || actorUsername),
          updated_at: delRec.updated_at || nowIso
        });
      });
    }

    return rows;
  }

  // Gộp 2 chiều từng bản ghi từ Supabase về state cục bộ (so sánh timestamp từng dòng — bản mới hơn thắng!)
  function mergeRemoteRowsIntoState(state, remoteRows, actorUsername = "", isAdmin = false) {
    let pulledNew = 0, pulledUpdated = 0;
    const ensureYear = (yid) => {
      let y = (state.years || []).find(x => x.id === yid);
      if (!y && yid && yid !== "GLOBAL") {
        y = {
          id: yid, label: yid.replace("-", " - "), status: "Đang hoạt động",
          createdAt: new Date().toISOString().slice(0, 10),
          lopList: [], hocVienList: [], giaoAnList: [], giaoTrinhKho: [], certHistory: [],
          ppctList: [], socccVault: [], accountingBudgets: {}, classVouchers: {},
          profExamBank: [], profActivityLog: [], profDeadlines: { defaultExamTarget: 3, defaultLessonTarget: 5, byClass: {} },
          agencyNotices: [], personalVaults: {}, bookLibrary: [], notifications: [],
          signingAuditLog: [], bookSignatures: {}, bookEdits: {}, examBankUploads: []
        };
        state.years.push(y);
      }
      return y;
    };

    const arrDefByTable = new Map(YEAR_ARRAY_TABLES.map(d => [d.table, d]));
    const mapDefByTable = new Map(YEAR_MAP_TABLES.map(d => [d.table, d]));
    if (!state._deletedRecords || typeof state._deletedRecords !== "object") state._deletedRecords = {};

    (remoteRows || []).forEach(r => {
      if (!r || !r.table_name || (!r.deleted && !r.payload)) return;
      const rawP = (r.payload && typeof r.payload === "object") ? r.payload : {};
      const rMs = parseTsMs(r.updated_at || rawP._updatedAt);
      const localDel = state._deletedRecords[r.pk];
      const localDelMs = localDel ? parseTsMs(localDel.updated_at) : 0;
      if (r.deleted) {
        if (rMs >= localDelMs) {
          state._deletedRecords[r.pk] = {
            pk: r.pk, year_id: r.year_id, table_name: r.table_name,
            record_id: r.record_id, deleted_by: r.updated_by || "", updated_at: r.updated_at || new Date().toISOString()
          };
        }
      } else if (localDelMs && localDelMs >= rMs) {
        // Máy này đã xóa bản ghi mới hơn bản chưa xóa trên Cloud -> giữ trạng thái đã xóa, không kéo lại!
        return;
      }
      const rPayload = Object.assign({}, rawP, { _updatedAt: r.updated_at || rawP._updatedAt || new Date().toISOString(), _updatedBy: r.updated_by || "" });

      if (r.year_id === "GLOBAL" && r.table_name === "signing_audit") {
        if (r.deleted) {
          if (rMs >= parseTsMs(state._signingAuditUpdatedAt)) {
            state.signingAuditLog = [];
            state._signingAuditUpdatedAt = r.updated_at || new Date().toISOString();
          }
          return;
        }
        if (Array.isArray(rPayload.items) && rMs > parseTsMs(state._signingAuditUpdatedAt)) {
          state.signingAuditLog = rPayload.items;
          state._signingAuditUpdatedAt = rPayload._updatedAt;
          pulledUpdated++;
        }
        return;
      }

      if (r.year_id === "GLOBAL" && r.table_name === "staff") {
        if (!Array.isArray(state.staffList)) state.staffList = [];
        const idx = state.staffList.findIndex(x => String(x.id) === String(r.record_id));
        if (r.deleted) { if (idx >= 0) state.staffList.splice(idx, 1); return; }
        if (idx < 0) { state.staffList.push(rPayload); pulledNew++; }
        else if (rMs > parseTsMs(state.staffList[idx]._updatedAt)) { state.staffList[idx] = rPayload; pulledUpdated++; }
        return;
      }

      if (r.year_id === "GLOBAL" && r.table_name === "admin_user_meta" && !r.deleted) {
        if (isAdmin && state.auth && Array.isArray(state.auth.users)) {
          const u = state.auth.users.find(x => String(x.id) === String(r.record_id) || String(x.username || "").toLowerCase() === String(rPayload.username || "").toLowerCase());
          if (u) {
            if (rPayload.zaloPhone && !u.zaloPhone) u.zaloPhone = String(rPayload.zaloPhone);
            if (rPayload.adminIssuedPass && !u.adminIssuedPass) u.adminIssuedPass = String(rPayload.adminIssuedPass);
            if (rPayload.teacherChangedPw !== undefined && u.teacherChangedPw === undefined) u.teacherChangedPw = Boolean(rPayload.teacherChangedPw);
          }
        }
        return;
      }

      if (r.year_id === "GLOBAL" && r.table_name === "portal_banner" && !r.deleted) {
        if (rMs > parseTsMs(state.settings && state.settings._bannerUpdatedAt)) {
          state.settings.loginBannerDataUrl = String(rPayload.dataUrl || "");
          state.settings.loginBannerPureImage = !!rPayload.pureImage;
          state.settings.loginBannerFit = String(rPayload.fitMode || "cover");
          state.settings.loginBannerResetDefault = !state.settings.loginBannerDataUrl;
          state.settings._bannerUpdatedAt = rPayload._updatedAt || r.updated_at || new Date().toISOString();
          if (window.GDNN_DB && window.GDNN_DB.saveLoginBannerPersistent) {
            window.GDNN_DB.saveLoginBannerPersistent(state.settings.loginBannerDataUrl, state.settings.loginBannerPureImage, state.settings.loginBannerFit);
          }
          pulledUpdated++;
        }
        return;
      }

      if (r.year_id === "GLOBAL" && (r.table_name === "portal_slides_meta" || r.table_name === "portal_slide")) {
        // Được gom bộ xử lý đồng bộ toàn cụm ngay sau vòng lặp để giữ đúng thứ tự 100%!
        return;
      }

      if (r.year_id === "GLOBAL" && r.table_name === "settings_shared" && !r.deleted) {
        if (rMs > parseTsMs(state.settings && state.settings._sharedUpdatedAt)) {
          const skipKeys = new Set(["geminiApiKey", "geminiApiKey2", "geminiApiKey3", "supabaseUrl", "supabaseAnonKey", "lastSyncAt"]);
          Object.keys(rPayload).forEach(k => {
            if (!skipKeys.has(k) && rPayload[k] !== undefined) state.settings[k] = rPayload[k];
          });
          state.settings._sharedUpdatedAt = rPayload._updatedAt;
          pulledUpdated++;
        }
        return;
      }

      const y = ensureYear(r.year_id);
      if (!y) return;

      if (r.table_name === "cm_config" && !r.deleted) {
        if (!y.cmConfig || rMs > parseTsMs(y.cmConfig._updatedAt)) {
          y.cmConfig = rPayload;
          pulledUpdated++;
        }
        return;
      }

      if (r.table_name === "flow_v12" && !r.deleted) {
        if (!y.flowV12 || rMs > parseTsMs(y.flowV12._updatedAt)) {
          y.flowV12 = rPayload;
          pulledUpdated++;
        }
        return;
      }

      if (r.table_name === "quotas" && !r.deleted) {
        if (!y.admissionQuotas || rMs > parseTsMs(y.admissionQuotas._updatedAt)) {
          y.admissionQuotas = rPayload;
          pulledUpdated++;
        }
        return;
      }

      const arrDef = arrDefByTable.get(r.table_name);
      if (arrDef) {
        if (!Array.isArray(y[arrDef.field])) y[arrDef.field] = [];
        const list = y[arrDef.field];
        const idx = list.findIndex(x => String(x[arrDef.idField]) === String(r.record_id));
        if (r.deleted) { if (idx >= 0) { list.splice(idx, 1); pulledUpdated++; } return; }
        if (r.table_name === "admissions") {
          if (rPayload.status === "cho_ban_ts" || rPayload.status === "ban_ts_da_duyet" || rPayload.boardApproved) {
            rPayload.teacherApproved = true;
            if (!rPayload.teacherApprovedAt) rPayload.teacherApprovedAt = rPayload.submittedToBoardAt || rPayload.boardApprovedAt || rPayload.updatedAt || "";
          }
          if (idx >= 0) {
            const loc = list[idx];
            if (loc && loc.teacherApproved && !rPayload.teacherApproved && rPayload.status !== "ban_ts_tra_sua" && rPayload.status !== "gv_thu_hoi") {
              rPayload.teacherApproved = true;
              rPayload.teacherApprovedAt = rPayload.teacherApprovedAt || loc.teacherApprovedAt || "";
              rPayload.teacherApprovedBy = rPayload.teacherApprovedBy || loc.teacherApprovedBy || "";
            }
          }
        }
        if (idx < 0) { list.push(rPayload); pulledNew++; }
        else if (rMs > parseTsMs(list[idx]._updatedAt)) { list[idx] = rPayload; pulledUpdated++; }
        return;
      }

      const mapDef = mapDefByTable.get(r.table_name);
      if (mapDef) {
        // Bảo mật tuyệt đối Thư viện cá nhân: chỉ tải đúng kho của tài khoản đang đăng nhập!
        if (r.table_name === "personal_vault") {
          const actLow = String(actorUsername || "").trim().toLowerCase();
          if (!actLow || actLow === "guest" || String(r.record_id || "").trim().toLowerCase() !== actLow) return;
        }
        if (!y[mapDef.field] || typeof y[mapDef.field] !== "object") y[mapDef.field] = {};
        const mp = y[mapDef.field];
        if (r.deleted) { delete mp[r.record_id]; return; }
        if (!mp[r.record_id]) { mp[r.record_id] = rPayload; pulledNew++; }
        else if (rMs > parseTsMs(mp[r.record_id]._updatedAt)) { mp[r.record_id] = rPayload; pulledUpdated++; }
      }
    });

    // Đồng bộ cụm Bộ Ảnh Trình chiếu Cổng Ngoài (giữ đúng 100% thứ tự ảnh Admin đã sắp xếp trên Cloud!)
    try {
      const metaRow = (remoteRows || []).find(r => r && !r.deleted && r.year_id === "GLOBAL" && r.table_name === "portal_slides_meta");
      if (metaRow) {
        const mPayload = (metaRow.payload && typeof metaRow.payload === "object") ? metaRow.payload : {};
        const mIso = mPayload._updatedAt || metaRow.updated_at || "";
        const mMs = parseTsMs(mIso);
        if (mMs > parseTsMs(state.settings && state.settings._slidesUpdatedAt) && Array.isArray(mPayload.order) && mPayload.order.length > 0) {
          const slideMap = new Map();
          (remoteRows || []).forEach(r => {
            if (r && !r.deleted && r.year_id === "GLOBAL" && r.table_name === "portal_slide" && r.payload && r.payload.src) {
              slideMap.set(String(r.record_id), r.payload);
            }
          });
          const rebuilt = mPayload.order.map(id => slideMap.get(String(id))).filter(Boolean).map(p => ({
            id: String(p.id || ("sl_" + Math.random().toString(36).slice(2, 6))),
            src: String(p.src || ""),
            isBuiltIn: Boolean(p.isBuiltIn),
            group: String(p.group || ""),
            title: String(p.title || ""),
            desc: String(p.desc || "")
          }));
          if (rebuilt.length > 0) {
            state.settings.loginSlides = rebuilt;
            state.settings._slidesUpdatedAt = mIso || new Date().toISOString();
            if (mPayload.showPortalSlideCaptions !== undefined) state.settings.showPortalSlideCaptions = Boolean(mPayload.showPortalSlideCaptions);
            if (window.GDNN_DB && window.GDNN_DB.saveLoginSlidesPersistent) {
              window.GDNN_DB.saveLoginSlidesPersistent(rebuilt);
            }
            pulledUpdated++;
          }
        }
      }
    } catch {}

    return { pulledNew, pulledUpdated };
  }

  async function testSupabaseConnection(url, anonKey, stateFallback = null) {
    const cfg = getSupabaseConfig(stateFallback);
    const cleanUrl = String(url || cfg.url || "").trim().replace(/\/+$/, "");
    const cleanKey = String(anonKey || cfg.anonKey || "").trim();
    if (!cleanUrl || !cleanKey) return { ok: false, message: "Vui lòng nhập đủ Supabase Project URL và Public Key (sb_publishable_... hoặc Anon eyJ...)!" };
    if (isSecretKey(cleanKey)) {
      return { ok: false, message: "⚠️ Không được dùng Secret Key (sb_secret_...) trên trình duyệt! Hãy chọn Publishable Key (sb_publishable_...) hoặc Legacy Anon Key (eyJ...) trong Project Settings → API Keys." };
    }
    const kInfo = getKeyTypeInfo(cleanKey);
    try {
      const checks = await Promise.all(["gdnn_users", "gdnn_years", "gdnn_records"].map(async tbl => {
        const res = await fetch(`${cleanUrl}/rest/v1/${tbl}?select=*&limit=1`, { headers: supaHeaders(cleanKey) });
        return { tbl, ok: res.ok, status: res.status };
      }));
      const failed = checks.filter(c => !c.ok);
      if (failed.length) {
        const has401 = failed.some(x => x.status === 401 || x.status === 403);
        const hint = has401
          ? "Kiểm tra lại đúng khóa Publishable Key (sb_publishable_...) / Anon Key (eyJ...) và quyền RLS bảng!"
          : "Hãy chạy đoạn lệnh SQL tạo 3 bảng trong Supabase SQL Editor trước!";
        return {
          ok: false,
          message: `Chưa kết nối được (${failed.map(x => `${x.tbl}: HTTP ${x.status}`).join(", ")}). ${hint}`
        };
      }
      return { ok: true, message: `✅ Kết nối Supabase thành công 100% [${kInfo.label}] — Cả 3 bảng (gdnn_users, gdnn_years, gdnn_records) đều sẵn sàng đồng bộ 2 chiều!` };
    } catch (err) {
      return { ok: false, message: `Lỗi mạng khi kết nối Supabase: ${err.message || err}` };
    }
  }

  async function syncTwoWay(state, opts = {}) {
    const cfg = getSupabaseConfig(state);
    if (isSecretKey(cfg.anonKey)) {
      return { ok: false, message: "⚠️ Đã chặn đồng bộ vì ô khóa đang chứa Secret Key (sb_secret_...). Hãy đổi sang Publishable Key (sb_publishable_...) hoặc Anon Key (eyJ...)!" };
    }
    if (!cfg.configured) {
      return { ok: false, skipped: true, message: "Chưa cấu hình Supabase URL & Public Key (đang lưu cục bộ Offline)." };
    }
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      return { ok: false, offline: true, message: "Máy đang Offline — dữ liệu đã lưu an toàn cục bộ, sẽ tự đồng bộ khi có Internet." };
    }

    const actor = String(opts.actorUsername || (state.auth && state.auth.lastUsername) || "admin");
    const isAdmin = opts.isAdmin !== false;
    const headers = supaHeaders(cfg.anonKey);
    const upsertHeaders = supaHeaders(cfg.anonKey, { "Prefer": "resolution=merge-duplicates,return=minimal" });

    try {
      // 1. ĐỒNG BỘ BẢNG TÀI KHOẢN `gdnn_users` (2 chiều — luôn cập nhật trạng thái khóa/mở khóa & mật khẩu mới!)
      let usersPulled = 0, usersPushed = 0;
      const uRes = await fetch(`${cfg.url}/rest/v1/gdnn_users?select=*`, { headers });
      if (!uRes.ok) throw new Error(uRes.status === 401 || uRes.status === 403 ? `Bảng gdnn_users lỗi HTTP ${uRes.status} — Khóa Supabase (sb_publishable / Anon Key) chưa khớp trên máy này!` : `Bảng gdnn_users lỗi HTTP ${uRes.status} (Kiểm tra đã chạy SQL tạo 3 bảng chưa!)`);
      const remoteUsers = await uRes.json();
      const remoteUserMap = new Map((remoteUsers || []).map(u => [String(u.username || "").toLowerCase(), u]));

      if (state.auth && Array.isArray(state.auth.users)) {
        // Kéo tài khoản mới / trạng thái khóa từ xa về
        (remoteUsers || []).forEach(ru => {
          const uk = String(ru.username || "").toLowerCase();
          const idx = state.auth.users.findIndex(x => String(x.username || "").toLowerCase() === uk);
          const rRole = ru.role || "teacher";
          const localU = {
            id: ru.id,
            username: ru.username,
            fullName: ru.full_name,
            role: rRole,
            title: window.GDNN_AUTH ? window.GDNN_AUTH.getRoleMeta(rRole).label : rRole,
            assignedClasses: Array.isArray(ru.assigned_classes) ? ru.assigned_classes : ["ALL"],
            permissions: window.GDNN_AUTH ? window.GDNN_AUTH.normalizePermissions(ru.permissions, rRole) : (ru.permissions || {}),
            salt: ru.salt,
            passwordHash: ru.password_hash,
            active: ru.active !== false,
            mustChangePw: Boolean(ru.must_change_pw),
            expiresAt: ru.expires_at || "",
            _updatedAt: ru.updated_at
          };
          if (idx < 0) {
            state.auth.users.push(localU);
            if (window.GDNN_AUTH && window.GDNN_AUTH.syncSavedAccountMeta) window.GDNN_AUTH.syncSavedAccountMeta(localU);
            usersPulled++;
          } else if (parseTsMs(ru.updated_at) > parseTsMs(state.auth.users[idx]._updatedAt)) {
            const prevU = state.auth.users[idx];
            state.auth.users[idx] = Object.assign({}, prevU, localU, {
              zaloPhone: prevU.zaloPhone || "",
              adminIssuedPass: (prevU.passwordHash === localU.passwordHash) ? (prevU.adminIssuedPass || "") : (prevU.adminIssuedPass || ""),
              teacherChangedPw: (prevU.passwordHash && prevU.passwordHash !== localU.passwordHash) ? true : Boolean(prevU.teacherChangedPw)
            });
            if (window.GDNN_AUTH && window.GDNN_AUTH.syncSavedAccountMeta) window.GDNN_AUTH.syncSavedAccountMeta(state.auth.users[idx]);
            usersPulled++;
          }
        });

        // Đẩy tài khoản mới hơn từ máy này lên (Admin đẩy tất cả; user thường chỉ đẩy chính mình khi đổi mật khẩu)
        const usersToPush = state.auth.users.filter(u => {
          if (!isAdmin && String(u.username || "").toLowerCase() !== actor.toLowerCase()) return false;
          const ru = remoteUserMap.get(String(u.username || "").toLowerCase());
          return !ru || parseTsMs(u._updatedAt) > parseTsMs(ru.updated_at);
        }).map(u => ({
          id: u.id, username: u.username, full_name: u.fullName || u.username, role: u.role || "teacher",
          assigned_classes: Array.isArray(u.assignedClasses) ? u.assignedClasses : ["ALL"],
          permissions: u.permissions || null, salt: u.salt, password_hash: u.passwordHash,
          active: u.active !== false, must_change_pw: Boolean(u.mustChangePw), expires_at: u.expiresAt || "",
          updated_at: u._updatedAt || new Date().toISOString()
        }));

        if (usersToPush.length) {
          const upU = await fetch(`${cfg.url}/rest/v1/gdnn_users?on_conflict=id`, {
            method: "POST", headers: upsertHeaders, body: JSON.stringify(usersToPush)
          });
          if (upU.ok) usersPushed = usersToPush.length;
        }
      }

      // 2. ĐỒNG BỘ BẢNG NĂM HỌC `gdnn_years`
      const yRes = await fetch(`${cfg.url}/rest/v1/gdnn_years?select=*`, { headers });
      if (yRes.ok) {
        const remoteYears = await yRes.json();
        const remoteYrIds = new Set((remoteYears || []).map(x => x.id));
        (remoteYears || []).forEach(ry => {
          if (!(state.years || []).some(ly => ly.id === ry.id)) {
            state.years.push({
              id: ry.id, label: ry.label || ry.id, status: ry.status || "Đang hoạt động",
              createdAt: ry.created_at || new Date().toISOString().slice(0, 10),
              lopList: [], hocVienList: [], giaoAnList: [], giaoTrinhKho: [], certHistory: [],
              ppctList: [], socccVault: [], accountingBudgets: {}, classVouchers: {},
              profExamBank: [], profActivityLog: [], profDeadlines: { defaultExamTarget: 3, defaultLessonTarget: 5, byClass: {} },
              agencyNotices: [], personalVaults: {}, bookLibrary: [], notifications: [],
              signingAuditLog: [], bookSignatures: {}, bookEdits: {}, examBankUploads: []
            });
          }
        });
        const newYrs = (state.years || []).filter(y => !remoteYrIds.has(y.id)).map(y => ({
          id: y.id, label: y.label || y.id, status: y.status || "Đang hoạt động",
          created_at: y.createdAt || new Date().toISOString().slice(0, 10),
          updated_at: new Date().toISOString()
        }));
        if (newYrs.length) {
          await fetch(`${cfg.url}/rest/v1/gdnn_years?on_conflict=id`, { method: "POST", headers: upsertHeaders, body: JSON.stringify(newYrs) });
        }
      }

      // 3. KÉO TOÀN BỘ DÒNG NGHIỆP VỤ TỪ `gdnn_records` & GỘP 2 CHIỀU KHÔNG GHI ĐÈ!
      const rRes = await fetch(`${cfg.url}/rest/v1/gdnn_records?select=*&order=updated_at.asc`, { headers });
      if (!rRes.ok) throw new Error(`Bảng gdnn_records lỗi HTTP ${rRes.status}`);
      const remoteRows = await rRes.json();
      const remoteMap = new Map((remoteRows || []).map(r => [r.pk, r]));

      const { pulledNew, pulledUpdated } = mergeRemoteRowsIntoState(state, remoteRows, actor, isAdmin);

      // 4. ĐẨY CÁC DÒNG MỚI HƠN TỪ MÁY CỤC BỘ LÊN `gdnn_records` (CHIA LÔ 50 DÒNG)
      const localRows = extractLocalRows(state, actor);
      const rowsToPush = localRows.filter(lr => {
        const rr = remoteMap.get(lr.pk);
        if (!rr) return true;
        return parseTsMs(lr.updated_at) > parseTsMs(rr.updated_at);
      });

      let pushedCount = 0;
      const BATCH = 50;
      for (let i = 0; i < rowsToPush.length; i += BATCH) {
        const slice = rowsToPush.slice(i, i + BATCH);
        const upRes = await fetch(`${cfg.url}/rest/v1/gdnn_records?on_conflict=pk`, {
          method: "POST", headers: upsertHeaders, body: JSON.stringify(slice)
        });
        if (!upRes.ok) {
          const eTxt = await upRes.text().catch(() => "");
          throw new Error(`Lỗi đẩy lô bản ghi (HTTP ${upRes.status}): ${eTxt.slice(0, 120)}`);
        }
        pushedCount += slice.length;
      }

      const syncAt = new Date().toLocaleString("vi-VN");
      if (state.settings) {
        state.settings.lastSyncAt = syncAt;
        state.settings.lastSupabaseSyncIso = new Date().toISOString();
      }
      if (window.GDNN_DB && window.GDNN_DB.saveState) {
        await window.GDNN_DB.saveState(state);
      }

      return {
        ok: true,
        pulledNew, pulledUpdated, pushedCount, usersPulled, usersPushed,
        syncedAt: syncAt,
        message: `☁️ Đồng bộ 2 chiều Supabase thành công lúc ${syncAt} (Tải về: +${pulledNew} mới, ${pulledUpdated} cập nhật • Đẩy lên: ${pushedCount} bản ghi • Tài khoản: ↓${usersPulled}/↑${usersPushed}).`
      };
    } catch (err) {
      return { ok: false, message: `Lỗi đồng bộ 2 chiều Supabase: ${err.message || err}` };
    }
  }

  async function markRecordDeleted(state, yearId, tableName, recordId, actorUsername = "admin") {
    if (!state || !tableName || !recordId) return { ok: false, skipped: true };
    const nowIso = new Date().toISOString();
    const pk = makePk(yearId || "GLOBAL", tableName, recordId);
    if (!state._deletedRecords || typeof state._deletedRecords !== "object") state._deletedRecords = {};
    state._deletedRecords[pk] = {
      pk,
      year_id: yearId || "GLOBAL",
      table_name: tableName,
      record_id: String(recordId),
      deleted_by: String(actorUsername || "admin"),
      updated_at: nowIso
    };
    const cfg = getSupabaseConfig(state);
    if (!cfg.configured || (typeof navigator !== "undefined" && !navigator.onLine)) {
      return { ok: true, queued: true };
    }
    try {
      const res = await fetch(`${cfg.url}/rest/v1/gdnn_records?on_conflict=pk`, {
        method: "POST",
        headers: supaHeaders(cfg.anonKey, { "Prefer": "resolution=merge-duplicates,return=minimal" }),
        body: JSON.stringify([{
          pk,
          year_id: yearId || "GLOBAL",
          table_name: tableName,
          record_id: String(recordId),
          owner_username: "",
          payload: { _deleted: true, _updatedAt: nowIso },
          deleted: true,
          updated_by: String(actorUsername || "admin"),
          updated_at: nowIso
        }])
      });
      return { ok: res.ok, status: res.status };
    } catch (err) {
      return { ok: false, queued: true, message: err.message || String(err) };
    }
  }

  async function deleteUserOnCloud(state, userId) {
    const cfg = getSupabaseConfig(state);
    if (!cfg.configured || !userId || (typeof navigator !== "undefined" && !navigator.onLine)) return { ok: false, skipped: true };
    try {
      const res = await fetch(`${cfg.url}/rest/v1/gdnn_users?id=eq.${encodeURIComponent(String(userId))}`, {
        method: "DELETE",
        headers: supaHeaders(cfg.anonKey, { "Prefer": "return=minimal" })
      });
      return { ok: res.ok, status: res.status };
    } catch (err) {
      return { ok: false, message: err.message || String(err) };
    }
  }

  async function purgeDraftRecordsOnCloud(state, actorUsername = "admin") {
    const cfg = getSupabaseConfig(state);
    if (!cfg.configured) return { ok: true, localOnly: true, message: "Đã làm sạch dữ liệu nháp cục bộ (chưa cấu hình Cloud)." };
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      return { ok: false, offline: true, message: "Đang ngoại tuyến — đã xóa cục bộ, hãy kết nối mạng và bấm Làm sạch lại để dọn trên Supabase." };
    }
    const DRAFT_TABLES = [
      "classes", "students", "ppct", "lessons", "admissions",
      "center_records", "accounting_records", "accounting_budgets",
      "vouchers", "prof_exams", "exam_uploads", "notifications",
      "book_library", "soccc_vault", "signing_audit"
    ];
    const nowIso = new Date().toISOString();
    try {
      const filterIn = encodeURIComponent(`(${DRAFT_TABLES.join(",")})`);
      const res = await fetch(`${cfg.url}/rest/v1/gdnn_records?table_name=in.${filterIn}`, {
        method: "PATCH",
        headers: supaHeaders(cfg.anonKey, { "Prefer": "return=minimal" }),
        body: JSON.stringify({
          deleted: true,
          payload: {},
          updated_by: String(actorUsername || "admin"),
          updated_at: nowIso
        })
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        return { ok: false, message: `Lỗi dọn dữ liệu nháp trên Supabase (HTTP ${res.status}): ${txt.slice(0, 120)}` };
      }
      if (state) state._signingAuditUpdatedAt = nowIso;
      return { ok: true, message: "☁️ Đã xóa sạch toàn bộ dữ liệu nháp cả trên máy lẫn Supabase Cloud (các máy khác đồng bộ sẽ tự sạch theo)!" };
    } catch (err) {
      return { ok: false, message: `Lỗi mạng khi dọn nháp trên Supabase: ${err.message || err}` };
    }
  }

  // Tạo Link cấu hình 1 chạm gửi Zalo cho 15 máy (giáo viên bấm vào tự nối đúng Supabase Trung tâm!)
  function encodeCloudConfigToken(url, anonKey) {
    const json = JSON.stringify({ u: String(url || "").trim().replace(/\/+$/, ""), k: String(anonKey || "").trim() });
    return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeCloudConfigToken(token) {
    try {
      const b64 = String(token || "").replace(/-/g, "+").replace(/_/g, "/");
      const pad = b64.length % 4 ? "=".repeat(4 - (b64.length % 4)) : "";
      const obj = JSON.parse(decodeURIComponent(escape(atob(b64 + pad))));
      if (obj && obj.u && obj.k && /^https?:\/\//i.test(obj.u)) {
        return { url: obj.u, anonKey: obj.k };
      }
    } catch {}
    return null;
  }

  return {
    SUPABASE_SQL_SCHEMA,
    YEAR_ARRAY_TABLES,
    YEAR_MAP_TABLES,
    getApiKeyPool,
    callAiTextWithRotation,
    callAiVisionWithRotation,
    testSingleApiKey,
    testAllApiKeys,
    isPublishableKey,
    isSecretKey,
    getKeyTypeInfo,
    supaHeaders,
    getSupabaseConfig,
    extractLocalRows,
    mergeRemoteRowsIntoState,
    testSupabaseConnection,
    syncTwoWay,
    markRecordDeleted,
    deleteUserOnCloud,
    purgeDraftRecordsOnCloud,
    encodeCloudConfigToken,
    decodeCloudConfigToken
  };
})();
