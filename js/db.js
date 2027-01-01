// Lớp lưu trữ song song Offline-First (IndexedDB + LocalStorage) & Online Cloud Sync (v3.6.0)
window.GDNN_DB = (function () {
  const IS_LOCAL_FILE = (typeof location !== "undefined" && location.protocol === "file:");
  const DB_NAME = IS_LOCAL_FILE ? "QL_GDNN_HoaiAn_Local_v12" : "QL_GDNN_HoaiAn_DB_v21";
  const DB_VERSION = 2;
  const STORE_NAME = "app_state";
  const LS_KEY = IS_LOCAL_FILE ? "ql_gdnn_hoaian_local_v12" : "ql_gdnn_hoaian_state_v21";
  const CERT_COORDS_LS_KEY = "ql_gdnn_cert_coords_v1";
  const LOGIN_BANNER_LS_KEY = "ql_gdnn_login_banner_v1";
  let idb = null;

  function openIDB() {
    return new Promise((resolve) => {
      if (!window.indexedDB) return resolve(null);
      let settled = false;
      const done = (v) => { if (!settled) { settled = true; resolve(v); } };
      const timer = setTimeout(() => done(null), 1200);
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: "key" });
        };
        req.onsuccess = (e) => { clearTimeout(timer); idb = e.target.result; done(idb); };
        req.onerror = () => { clearTimeout(timer); done(null); };
        req.onblocked = () => { clearTimeout(timer); done(null); };
      } catch {
        clearTimeout(timer);
        done(null);
      }
    });
  }

  function cloneSafe(obj) { return JSON.parse(JSON.stringify(obj)); }


  function normalizeClassRecord(lop) {
    if (!lop || typeof lop !== "object") return lop;
    const isTX = lop.heDaoTao === "thuong_xuyen" || String(lop.trinhDo || "").toLowerCase().includes("thường xuyên");
    if (!lop.maLop) lop.maLop = "LOP.01.26";
    if (!lop.tenNgheVN) lop.tenNgheVN = "Kỹ năng sử dụng CNTT cơ bản";
    if (!lop.tenLop) lop.tenLop = `${lop.tenNgheVN} — ${lop.maLop}`;
    if (!lop.trinhDo) lop.trinhDo = isTX ? "Đào tạo thường xuyên (< 3 tháng)" : "Sơ cấp bậc 1";
    if (!lop.heDaoTao) lop.heDaoTao = isTX ? "thuong_xuyen" : "so_cap";
    if (!lop.khoaHoc) lop.khoaHoc = "01/2026";
    if (!lop.diaDiem) lop.diaDiem = "Hoài Ân, tỉnh Gia Lai";
    if (!lop.soThang) lop.soThang = isTX ? 1 : 3;
    if (!lop.soNgayKeHoach) lop.soNgayKeHoach = isTX ? 15 : 60;
    if (lop.soGioLT === undefined) lop.soGioLT = isTX ? 30 : 75;
    if (lop.soGioTH === undefined) lop.soGioTH = isTX ? 84 : 480;
    if (lop.soGioKT === undefined) lop.soGioKT = isTX ? 6 : 10;
    if (lop.soGioChuNhiem === undefined) lop.soGioChuNhiem = isTX ? 15 : 65;
    if (lop.gioGV1 === undefined) lop.gioGV1 = isTX ? 120 : 565;
    if (lop.gioGV2 === undefined) lop.gioGV2 = 0;
    if (!lop.soQDMoLop) lop.soQDMoLop = ".../QĐ-TTGDNN-GDTX";
    if (!lop.soQDHoiDongTN) lop.soQDHoiDongTN = "171/QĐ-TTGDNN-GDTX";
    if (!lop.soQDCongNhanTN) lop.soQDCongNhanTN = "172/QĐ-TTGDNN-GDTX";
    if (!lop.soBaoCaoKetThuc) lop.soBaoCaoKetThuc = "239/BC-TTGDNN-GDTX";
    return lop;
  }

  function clearDraftClassesKeepTemplates(st) {
    if (!st || typeof st !== "object") return st;
    (st.years || []).forEach(y => {
      y.lopList = [];
      y.hocVienList = [];
      y.giaoAnList = [];
      y.certHistory = [];
      y.admissionSubmissions = [];
      y.centerRecords = [];
      y.accountingRecords = [];
      y.profExamBank = [];
      y.ppctList = [];
      y.socccVault = [];
      y.accountingBudgets = {};
      // GIỮ NGUYÊN 100% y.agencyNotices (Thông báo cơ quan chung) và y.personalVaults (Thư viện & lời nhắc cá nhân)!
      y.bookLibrary = [];
      y.notifications = [];
      y.signingAuditLog = [];
      y.bookSignatures = {};
      y.bookEdits = {};
      y.examBankUploads = [];
      y.classVouchers = {};
      y.profActivityLog = [];
      y.profDeadlines = { defaultExamTarget: 3, defaultLessonTarget: 5, byClass: {} };
      // GIỮ NGUYÊN 100% y.giaoTrinhKho (6 Giáo trình gốc + giáo trình GV tải) và y.admissionQuotas (Chỉ tiêu 4 Xã)
    });
    st.bookLibrary = [];
    st.bookEdits = {};
    st.bookSignatures = {};
    st.openingDocEdits = {};
    st.signingAuditLog = [];
    st.notifications = [];
    st._ppctNotifSentKeys = {};
    // GIỮ NGUYÊN 100% st.settings (Đơn vị, Chữ ký, Máy in/Tọa độ, Form tùy chỉnh, Banner, 10 Slide, API Key), st.auth, st.staffList, st.examBankUploads
    return st;
  }



  function loadLoginBannerPersistent() {
    try {
      const raw = localStorage.getItem(LOGIN_BANNER_LS_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      return (p && typeof p === "object")
        ? { dataUrl: String(p.dataUrl || ""), pureImage: !!p.pureImage, fitMode: String(p.fitMode || "cover"), updatedAt: String(p.updatedAt || "") }
        : null;
    } catch {
      return null;
    }
  }

  async function saveLoginBannerPersistent(dataUrl, pureImage = false, fitMode = "cover") {
    const rec = {
      dataUrl: String(dataUrl || ""),
      pureImage: !!pureImage,
      fitMode: String(fitMode || "cover"),
      updatedAt: new Date().toISOString()
    };
    // Với ảnh GIF động dung lượng lớn (> 1.4MB chuỗi base64), xóa bản cũ trong localStorage để tránh tràn quota & không bị bản cũ ghi đè
    try {
      if (rec.dataUrl && rec.dataUrl.length <= 1400000) {
        localStorage.setItem(LOGIN_BANNER_LS_KEY, JSON.stringify(rec));
      } else {
        localStorage.removeItem(LOGIN_BANNER_LS_KEY);
      }
    } catch {
      try { localStorage.removeItem(LOGIN_BANNER_LS_KEY); } catch {}
    }
    await openIDB();
    if (idb) {
      await new Promise((resolve) => {
        try {
          const tx = idb.transaction(STORE_NAME, "readwrite");
          if (rec.dataUrl) tx.objectStore(STORE_NAME).put({ key: "login_banner", data: rec });
          else tx.objectStore(STORE_NAME).delete("login_banner");
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch { resolve(false); }
      });
    }
    return true;
  }


  async function saveLoginSlidesPersistent(slidesArr) {
    await openIDB();
    const payload = Array.isArray(slidesArr) ? slidesArr : [];
    if (idb) {
      await new Promise((resolve) => {
        try {
          const tx = idb.transaction(STORE_NAME, "readwrite");
          if (payload.length) tx.objectStore(STORE_NAME).put({ key: "login_slides", data: payload });
          else tx.objectStore(STORE_NAME).delete("login_slides");
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch { resolve(false); }
      });
    }
    return true;
  }

  async function loadLoginSlidesAsync() {
    await openIDB();
    if (idb) {
      const res = await new Promise((resolve) => {
        try {
          const tx = idb.transaction(STORE_NAME, "readonly");
          const req = tx.objectStore(STORE_NAME).get("login_slides");
          req.onsuccess = () => resolve(req.result ? req.result.data : null);
          req.onerror = () => resolve(null);
        } catch { resolve(null); }
      });
      if (Array.isArray(res) && res.length) return res;
    }
    return null;
  }

  async function loadLoginBannerAsync() {
    // Ưu tiên IndexedDB trước (chứa ảnh động GIF dung lượng lớn nguyên bản & luôn mới nhất)
    await openIDB();
    if (idb) {
      const idbRec = await new Promise((resolve) => {
        try {
          const tx = idb.transaction(STORE_NAME, "readonly");
          const req = tx.objectStore(STORE_NAME).get("login_banner");
          req.onsuccess = () => resolve(req.result ? req.result.data : null);
          req.onerror = () => resolve(null);
        } catch { resolve(null); }
      });
      if (idbRec && idbRec.dataUrl) {
        return {
          dataUrl: String(idbRec.dataUrl || ""),
          pureImage: !!idbRec.pureImage,
          fitMode: String(idbRec.fitMode || "cover"),
          updatedAt: String(idbRec.updatedAt || "")
        };
      }
    }
    const ls = loadLoginBannerPersistent();
    if (ls && ls.dataUrl) return ls;
    return { dataUrl: "", pureImage: false, fitMode: "cover", updatedAt: "" };
  }

  function loadCertCoordsPersistent() {
    try {
      const raw = localStorage.getItem(CERT_COORDS_LS_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === "object") ? parsed : null;
    } catch {
      return null;
    }
  }

  function saveCertCoordsPersistent(settings) {
    if (!settings || typeof settings !== "object") return false;
    try {
      const cfg = settings.certConfig || {};
      const payload = {
        savedAt: new Date().toISOString(),
        selectedPrinterId: settings.selectedPrinterId || "epson_l310",
        printers: Array.isArray(settings.printers) ? settings.printers.map(p => ({
          id: p.id, name: p.name,
          offsetX: Number(p.offsetX || 0),
          offsetY: Number(p.offsetY || 0),
          marginTop: p.marginTop !== undefined ? Number(p.marginTop) : 86,
          marginLeft: p.marginLeft !== undefined ? Number(p.marginLeft) : 13,
          marginRight: p.marginRight !== undefined ? Number(p.marginRight) : 12,
          marginBottom: p.marginBottom !== undefined ? Number(p.marginBottom) : 10
        })) : [],
        certConfigLite: {
          topStart: Number(cfg.topStart || 86),
          marginLeft: cfg.marginLeft !== undefined ? Number(cfg.marginLeft) : 13,
          marginRight: cfg.marginRight !== undefined ? Number(cfg.marginRight) : 12,
          marginBottom: cfg.marginBottom !== undefined ? Number(cfg.marginBottom) : 10,
          fontSize: Number(cfg.fontSize || 14),
          wordSignGap: Number(cfg.wordSignGap || 52),
          signGap: Number(cfg.signGap || 84),
          colGap: Number(cfg.colGap || 0),
          footerGap: Number(cfg.footerGap || 105),
          showPhotoBox: cfg.showPhotoBox !== false,
          dataOnlyMode: !!cfg.dataOnlyMode,
          bgHideOnPrint: cfg.bgHideOnPrint !== false,
          bgOpacity: cfg.bgOpacity !== undefined ? Number(cfg.bgOpacity) : 0.5,
          colorVoc: cfg.colorVoc || "#000000",
          colorData: cfg.colorData || "#000000",
          colorLabel: cfg.colorLabel || "#000000",
          colorBorder: cfg.colorBorder || "#000000",
          formAccentBg: cfg.formAccentBg || "#ffffff",
          activeFormId: cfg.activeFormId || "default",
          customFormName: cfg.customFormName || ""
        }
      };
      localStorage.setItem(CERT_COORDS_LS_KEY, JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }


  async function loadState() {
    await openIDB();
    let loaded = null;
    if (idb) {
      loaded = await new Promise((resolve) => {
        try {
          const tx = idb.transaction(STORE_NAME, "readonly");
          const req = tx.objectStore(STORE_NAME).get("main");
          req.onsuccess = () => resolve(req.result ? req.result.data : null);
          req.onerror = () => resolve(null);
        } catch { resolve(null); }
      });
    }
    if (!loaded) {
      try { const raw = localStorage.getItem(LS_KEY); if (raw) loaded = JSON.parse(raw); } catch {}
    }
    if (!loaded || !Array.isArray(loaded.years) || loaded.years.length === 0) {
      return cloneSafe(window.SAMPLE_DATA);
    }
    const baseSet = cloneSafe(window.SAMPLE_DATA.settings);
    const curSet = loaded.settings || {};
    loaded.settings = Object.assign({}, baseSet, curSet);
    loaded.settings.signatures = Object.assign({}, baseSet.signatures, curSet.signatures || {});
    loaded.settings.certConfig = Object.assign({}, baseSet.certConfig, curSet.certConfig || {});
    loaded.settings.regFormTemplates = Object.assign({}, baseSet.regFormTemplates, curSet.regFormTemplates || {});
    if (!Array.isArray(loaded.settings.printers) || loaded.settings.printers.length === 0) {
      loaded.settings.printers = baseSet.printers;
    }
    if (!Array.isArray(loaded.signingAuditLog)) loaded.signingAuditLog = cloneSafe(window.SAMPLE_DATA.signingAuditLog || []);
    if (!Array.isArray(loaded.examBankUploads)) loaded.examBankUploads = [];
    if (!loaded.bookEdits || typeof loaded.bookEdits !== "object") loaded.bookEdits = {};
    if (!loaded.bookSignatures || typeof loaded.bookSignatures !== "object") loaded.bookSignatures = {};
    if (!loaded.openingDocEdits || typeof loaded.openingDocEdits !== "object") loaded.openingDocEdits = {};
    if (!loaded.settings.customOpeningForms) loaded.settings.customOpeningForms = {};
    if (!loaded.settings.customClosingForms) loaded.settings.customClosingForms = {};
    if (!loaded.settings.customProfForms) loaded.settings.customProfForms = {};
    if (!loaded.settings.customVoucherForms) loaded.settings.customVoucherForms = {};
    if (!loaded.settings.customFormHubForms) loaded.settings.customFormHubForms = {};
    if (!Array.isArray(loaded.notifications)) loaded.notifications = [];
    if (!loaded.settings.diaChiDonVi) loaded.settings.diaChiDonVi = "Xã Hoài Ân, tỉnh Gia Lai";
    if (!loaded.settings.dienThoaiDonVi) loaded.settings.dienThoaiDonVi = "0567477477";
    if (!loaded.settings.emailDonVi) loaded.settings.emailDonVi = "ttgdnngdtxhoaian@gialai.edu.vn";
    if (!loaded.settings.maSoThue) loaded.settings.maSoThue = "Đang cập nhật";
    if (!loaded.settings.maQHNS) loaded.settings.maQHNS = "1113225";
    if (!loaded.settings.templateHub) loaded.settings.templateHub = { records: {}, extraTemplates: [] };
    if (!loaded.settings.customRegForms) loaded.settings.customRegForms = {};
    if (!loaded.settings.signatureStyle) loaded.settings.signatureStyle = "image_only";
    if (window.GDNN_AUTH) window.GDNN_AUTH.ensureAuthState(loaded);
    if (window.GDNN_LIBRARY) window.GDNN_LIBRARY.ensureLibraryState(loaded);
    if (window.GDNN_STAFF) window.GDNN_STAFF.ensureStaffState(loaded);
    (loaded.years || []).forEach(y => { (y.lopList || []).forEach(normalizeClassRecord); });
    if (!loaded.settings.supportAdminName) loaded.settings.supportAdminName = "Huỳnh Khánh Nhi";
    if (!loaded.settings.supportPhone) loaded.settings.supportPhone = "0567477477";
    // Tự động nâng cấp Kho Giáo trình từ bản tóm lược cũ sang bộ 6 Giáo trình PDF nguyên bản 100% (v3.6.0)
    if (!loaded._gtFullMigratedV36 && window.SAMPLE_DATA && window.SAMPLE_DATA.years && window.SAMPLE_DATA.years[0]) {
      const freshGT = cloneSafe(window.SAMPLE_DATA.years[0].giaoTrinhKho || []);
      const legacyIds = new Set(["GT-CNTT-12", "GT-CNTT-3", "GT-CNTT-4", "GT-CNTT-5", "GT-CNTT-RG"]);
      (loaded.years || []).forEach(y => {
        const customUploads = (y.giaoTrinhKho || []).filter(g => g && !legacyIds.has(g.id) && !freshGT.some(f => f.id === g.id));
        y.giaoTrinhKho = [...customUploads, ...cloneSafe(freshGT)];
      });
      loaded._gtFullMigratedV36 = true;
    }
    // Khởi tạo sạch 1 lần cho bản chính thức v3.7.0: xóa lớp nháp, học viên nháp & giáo án thử nghiệm,
    // giữ nguyên 100% Form chuẩn, 6 Giáo trình gốc, Tài khoản/2FA, Chữ ký, Tọa độ máy in, Banner & Chỉ tiêu 4 Xã!
    if (!loaded._cleanProdResetV37) {
      clearDraftClassesKeepTemplates(loaded);
      loaded._cleanProdResetV37 = true;
    }
    // Khôi phục tọa độ canh phôi & cấu hình màu/form đã lưu xuyên suốt trên thiết bị nếu bị thiếu
    const persistedCoords = loadCertCoordsPersistent();
    if (persistedCoords) {
      if (Array.isArray(persistedCoords.printers) && persistedCoords.printers.length) {
        const curMap = new Map((loaded.settings.printers || []).map(p => [p.id, p]));
        persistedCoords.printers.forEach(pp => {
          const ex = curMap.get(pp.id);
          if (!ex) {
            loaded.settings.printers.push(cloneSafe(pp));
          } else {
            // Nếu dữ liệu chính chưa có tọa độ tùy chỉnh (đều 0) mà kho tọa độ thiết bị có lưu -> khôi phục lại!
            const mainIsDefault = (Number(ex.offsetX || 0) === 0 && Number(ex.offsetY || 0) === 0 && (ex.marginTop === undefined || Number(ex.marginTop) === 86));
            const savedHasCustom = (Number(pp.offsetX || 0) !== 0 || Number(pp.offsetY || 0) !== 0 || Number(pp.marginTop || 86) !== 86 || Number(pp.marginLeft || 13) !== 13 || Number(pp.marginRight || 12) !== 12);
            if (mainIsDefault && savedHasCustom) {
              ex.offsetX = pp.offsetX; ex.offsetY = pp.offsetY;
              ex.marginTop = pp.marginTop; ex.marginLeft = pp.marginLeft;
              ex.marginRight = pp.marginRight; ex.marginBottom = pp.marginBottom;
            }
          }
        });
      }
      if (persistedCoords.selectedPrinterId && !curSet.selectedPrinterId) {
        loaded.settings.selectedPrinterId = persistedCoords.selectedPrinterId;
      }
      if (persistedCoords.certConfigLite) {
        const c = loaded.settings.certConfig;
        const p = persistedCoords.certConfigLite;
        if (!c.colorVoc && p.colorVoc) c.colorVoc = p.colorVoc;
        if (!c.colorData && p.colorData) c.colorData = p.colorData;
        if (!c.colorLabel && p.colorLabel) c.colorLabel = p.colorLabel;
        if (!c.colorBorder && p.colorBorder) c.colorBorder = p.colorBorder;
        if (!c.formAccentBg && p.formAccentBg) c.formAccentBg = p.formAccentBg;
      }
    }
    const bannerRec = await loadLoginBannerAsync();
    if (bannerRec && bannerRec.dataUrl) {
      loaded.settings.loginBannerDataUrl = bannerRec.dataUrl;
      loaded.settings.loginBannerPureImage = !!bannerRec.pureImage;
      loaded.settings.loginBannerFit = bannerRec.fitMode || loaded.settings.loginBannerFit || "cover";
      if (bannerRec.updatedAt && !loaded.settings._bannerUpdatedAt) loaded.settings._bannerUpdatedAt = bannerRec.updatedAt;
    } else if (loaded.settings.loginBannerDataUrl) {
      saveLoginBannerPersistent(loaded.settings.loginBannerDataUrl, !!loaded.settings.loginBannerPureImage, loaded.settings.loginBannerFit || "cover");
    }
    const slidesRec = await loadLoginSlidesAsync();
    if (Array.isArray(slidesRec) && slidesRec.length) {
      loaded.settings.loginSlides = slidesRec;
    }
    return loaded;
  }

  async function saveState(state) {
    state._updatedAt = new Date().toISOString();
    if (state && state.settings) saveCertCoordsPersistent(state.settings);
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch (e) {
      try {
        const lite = cloneSafe(state);
        if (lite.settings) { lite.settings.loginBannerDataUrl = ""; lite.settings.loginSlides = null; }
        localStorage.setItem(LS_KEY, JSON.stringify(lite));
      } catch (e2) { console.warn("LocalStorage quota:", e2); }
    }
    if (idb) {
      await new Promise((resolve) => {
        try {
          const tx = idb.transaction(STORE_NAME, "readwrite");
          tx.objectStore(STORE_NAME).put({ key: "main", data: state });
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch { resolve(false); }
      });
    }
    return true;
  }

  async function resetToSample() {
    const fresh = cloneSafe(window.SAMPLE_DATA);
    await saveState(fresh);
    return fresh;
  }

  async function syncToCloud(state, opts = {}) {
    if (!navigator.onLine) return { ok: false, message: "Đang Offline. Dữ liệu đã lưu cục bộ an toàn (IndexedDB)." };
    // Ưu tiên đồng bộ 2 chiều theo từng bảng trên Supabase nếu đã cấu hình (v3.9.16)
    if (window.GDNN_CLOUD && window.GDNN_CLOUD.getSupabaseConfig(state).configured) {
      return await window.GDNN_CLOUD.syncTwoWay(state, opts);
    }
    const endpoint = (state.settings.cloudEndpoint || "").trim();
    if (!endpoint) {
      state.settings.lastSyncAt = new Date().toLocaleString("vi-VN");
      await saveState(state);
      return { ok: true, localOnly: true, message: "Đã lưu đồng bộ cục bộ (IndexedDB + LocalStorage) lúc " + state.settings.lastSyncAt };
    }
    try {
      const headers = { "Content-Type": "application/json" };
      if (state.settings.cloudApiKey) {
        const ck = String(state.settings.cloudApiKey).trim();
        headers["apikey"] = ck;
        if (!ck.startsWith("sb_publishable_")) {
          headers["Authorization"] = "Bearer " + ck;
        }
      }
      const res = await fetch(endpoint, { method: "POST", headers, body: JSON.stringify({ app: "QL-GDNN-HoaiAn", version: "2.7.0", syncedAt: new Date().toISOString(), payload: state }) });
      if (!res.ok) throw new Error("HTTP " + res.status);
      state.settings.lastSyncAt = new Date().toLocaleString("vi-VN");
      await saveState(state);
      return { ok: true, message: "Đồng bộ Cloud thành công lúc " + state.settings.lastSyncAt };
    } catch (err) {
      return { ok: false, message: "Lỗi kết nối Cloud (" + err.message + "). Bản cục bộ vẫn an toàn." };
    }
  }

  function exportBackupJSON(state) {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json;charset=utf-8" });
    const fname = `Backup-QL-GDNN-HoaiAn-v2-${new Date().toISOString().slice(0, 10)}.json`;
    if (window.GDNN_SAVER && typeof window.GDNN_SAVER.saveBlob === "function") {
      return window.GDNN_SAVER.saveBlob(blob, fname, ["5. Cài đặt, Nhật ký & Sao lưu", "Sao lưu & Nhật ký ký số"]);
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = fname;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }


  // Kho lưu tệp nhị phân lớn (Giáo trình PDF/DOCX gốc, File dự toán...) bền vững trên IndexedDB (hỗ trợ hàng trăm MB)
  const BLOB_DB_NAME = "QL_GDNN_HoaiAn_Blobs_v35";
  const BLOB_STORE = "files";
  let blobDb = null;

  function openBlobDB() {
    return new Promise((resolve) => {
      if (blobDb) return resolve(blobDb);
      if (!window.indexedDB) return resolve(null);
      let settled = false;
      const done = (v) => { if (!settled) { settled = true; resolve(v); } };
      const t = setTimeout(() => done(null), 1500);
      try {
        const req = indexedDB.open(BLOB_DB_NAME, 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(BLOB_STORE)) db.createObjectStore(BLOB_STORE, { keyPath: "key" });
        };
        req.onsuccess = (e) => { clearTimeout(t); blobDb = e.target.result; done(blobDb); };
        req.onerror = () => { clearTimeout(t); done(null); };
        req.onblocked = () => { clearTimeout(t); done(null); };
      } catch { clearTimeout(t); done(null); }
    });
  }

  async function saveBlobFile(key, blob, meta = {}) {
    const db = await openBlobDB();
    if (!db) return false;
    return await new Promise((resolve) => {
      try {
        const tx = db.transaction(BLOB_STORE, "readwrite");
        tx.objectStore(BLOB_STORE).put({ key, blob, fileName: meta.fileName || "", mime: meta.mime || (blob && blob.type) || "", savedAt: new Date().toISOString() });
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch { resolve(false); }
    });
  }

  async function loadBlobFile(key) {
    const db = await openBlobDB();
    if (!db) return null;
    return await new Promise((resolve) => {
      try {
        const tx = db.transaction(BLOB_STORE, "readonly");
        const req = tx.objectStore(BLOB_STORE).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch { resolve(null); }
    });
  }

  async function deleteBlobFile(key) {
    const db = await openBlobDB();
    if (!db) return false;
    return await new Promise((resolve) => {
      try {
        const tx = db.transaction(BLOB_STORE, "readwrite");
        tx.objectStore(BLOB_STORE).delete(key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch { resolve(false); }
    });
  }

  async function listBlobKeys() {
    const db = await openBlobDB();
    if (!db) return [];
    return await new Promise((resolve) => {
      try {
        const tx = db.transaction(BLOB_STORE, "readonly");
        const req = tx.objectStore(BLOB_STORE).getAllKeys();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch { resolve([]); }
    });
  }

  return { loadState, saveState, resetToSample, syncToCloud, saveCertCoordsPersistent, loadCertCoordsPersistent, saveLoginBannerPersistent, loadLoginBannerPersistent, loadLoginBannerAsync, saveLoginSlidesPersistent, loadLoginSlidesAsync, clearDraftClassesKeepTemplates, normalizeClassRecord, exportBackupJSON, saveBlobFile, loadBlobFile, deleteBlobFile, listBlobKeys };
})();
