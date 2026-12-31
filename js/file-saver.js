// Bộ quản lý tải về & tự động phân loại thư mục QL-GDNN (Downloads/QL-GDNN/[Phân hệ]/[Thẻ]) — v3.6.0
window.GDNN_SAVER = (function () {
  const HANDLE_DB = "QL_GDNN_FolderHandle_DB";
  const HANDLE_STORE = "handles";
  let dirHandle = null;
  let currentPathParts = ["0. Tổng quan & Liên kết"];
  let currentModuleKey = "dashboard";
  let currentSubTabKey = "";
  const sessionFiles = [];

  const FOLDER_MAP = {
    tracuu: { root: "0. Tra cứu toàn hệ thống", tabs: {} },
    dashboard: { root: "0. Tổng quan & Liên kết", tabs: {} },
    vienchuc: {
      root: "0.5. Hồ sơ Viên chức & Nhân sự",
      tabs: {
        all: "Danh sách & Phiếu Hồ sơ Viên chức"
      }
    },
    bantuyensinh: {
      root: "1.5. Ban Tuyển sinh & Chỉ tiêu 9 Xã",
      tabs: {
        folder: "1. Thư mục Lớp Ban Tuyển sinh",
        quotas: "2. Chỉ tiêu 9 Xã (Hoài Ân & An Lão)",
        tracking: "3. Bảng Theo dõi & Báo cáo Tuyển sinh"
      }
    },
    tuyensinh: {
      root: "1. Tuyển sinh, Lớp nghề & Bộ Hồ sơ Đăng ký",
      tabs: {
        hocvien: "1. Nhập dữ liệu & Danh sách HV",
        dauvao: "2. Dữ liệu Đầu vào & QL Lớp GV",
        dangky: "3. Bộ Hồ sơ Đăng ký (0-4)",
        lop: "4. Lớp nghề & Hồ sơ Mở lớp"
      }
    },
    hoso: {
      root: "2. Hồ sơ Giáo viên",
      tabs: {
        sosach: "1. Sổ sách GV (6 file + 3 Sổ)",
        giaoan: "2. Giáo án & Ký số",
        diem: "3. Hồ sơ Kết thúc lớp",
        bangdiem: "4. Bảng Điểm 5 MĐ & Tổng kết",
        chamcong: "5. Chấm công & Tiền ăn",
        vpp: "6. Ký nhận VPP",
        dekt: "7. Ngân hàng Đề KT",
        giaotrinh: "8. Kho Giáo trình",
        hoigiang: "9. Phiếu Hội giảng"
      }
    },
    hosotrungtam: {
      root: "3.5. Hồ sơ Trung tâm (Ban Giám đốc)",
      tabs: {
        all: "1. Kho Lưu trữ Trung tâm",
        chuyenmon: "2. Hồ sơ chuyên môn",
        chungtu: "3. Duyệt Hồ sơ Chứng từ"
      }
    },
    thuvien: {
      root: "3. Thư viện & Hồ sơ Chuyên môn",
      tabs: {
        all: "Hồ sơ Trình ký & Kiểm duyệt"
      }
    },
    inbang: {
      root: "3. Giáo vụ, VPP & In Bằng",
      tabs: {
        vpp: "1. Ký nhận VPP (Giáo vụ - VP)",
        print: "2. In chứng chỉ",
        table12: "2. Bảng 12 cột (DS_inbang)",
        soccc: "3. Sổ cấp CC (SOCCC)",
        history: "4. Lịch sử & Thư viện",
        settings: "5. Form, Nghề & Máy in"
      }
    },
    chiphi: {
      root: "4. Hồ sơ Kế toán & Dự toán",
      tabs: {
        ketoan: "1. Hồ sơ Kế toán & Giải ngân 9 Xã",
        dutoan: "2. Dự toán 3 phần & Quyết toán",
        dm21: "3. Định mức 21 nghề (QĐ 3966)"
      }
    },
    caidat: {
      root: "5. Cài đặt, Giao diện & Đồng bộ",
      tabs: {
        donvi: "1. Đơn vị & Ban Lãnh đạo",
        chuky: "2. Kho Chữ ký điện tử",
        giaodien: "3. Giao diện Cổng Đăng nhập",
        hethong: "4. Kết nối AI, Sao lưu & Nhật ký"
      }
    }
  };

  function sanitizeName(name) {
    return String(name || "file")
      .replace(/[\\/:*?"<>|\x00-\x1F]/g, "_")
      .replace(/\s+/g, " ")
      .replace(/\.+$/g, "")
      .trim() || "file";
  }

  function setContext(moduleKey, subTabKey) {
    currentModuleKey = moduleKey || "dashboard";
    currentSubTabKey = subTabKey || "";
    const mod = FOLDER_MAP[moduleKey] || FOLDER_MAP.dashboard;
    const parts = [mod.root];
    if (subTabKey && mod.tabs && mod.tabs[subTabKey]) {
      parts.push(mod.tabs[subTabKey]);
    }
    currentPathParts = parts;
  }

  function getActiveFolderPath(folderHint) {
    const subParts = Array.isArray(folderHint) && folderHint.length ? folderHint : currentPathParts;
    return ["QL-GDNN", ...subParts.map(sanitizeName)];
  }

  function getActiveFolderLabel(folderHint) {
    return getActiveFolderPath(folderHint).join(" / ");
  }

  function isFSApiSupported() {
    return typeof window !== "undefined" && typeof window.showDirectoryPicker === "function";
  }

  function openHandleDB() {
    return new Promise((resolve) => {
      if (!window.indexedDB) return resolve(null);
      try {
        const req = indexedDB.open(HANDLE_DB, 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(HANDLE_STORE)) db.createObjectStore(HANDLE_STORE);
        };
        req.onsuccess = (e) => resolve(e.target.result);
        req.onerror = () => resolve(null);
      } catch { resolve(null); }
    });
  }

  async function saveHandleToIDB(handle) {
    const db = await openHandleDB();
    if (!db) return;
    await new Promise((resolve) => {
      try {
        const tx = db.transaction(HANDLE_STORE, "readwrite");
        tx.objectStore(HANDLE_STORE).put(handle, "root_dir");
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch { resolve(false); }
    });
  }

  async function restoreSavedHandle() {
    if (!isFSApiSupported()) return null;
    const db = await openHandleDB();
    if (!db) return null;
    const handle = await new Promise((resolve) => {
      try {
        const tx = db.transaction(HANDLE_STORE, "readonly");
        const req = tx.objectStore(HANDLE_STORE).get("root_dir");
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch { resolve(null); }
    });
    if (handle) {
      try {
        const perm = await handle.queryPermission({ mode: "readwrite" });
        if (perm === "granted") {
          dirHandle = handle;
          return dirHandle;
        }
      } catch {}
    }
    return null;
  }

  async function pickRootDirectory() {
    if (!isFSApiSupported()) {
      return {
        ok: false,
        message: "Trình duyệt chưa hỗ trợ chọn thư mục trực tiếp. Bạn vẫn tải file bình thường và bấm 'Xuất trọn cây thư mục QL-GDNN (.zip)'."
      };
    }
    try {
      const picked = await window.showDirectoryPicker({
        id: "ql_gdnn_downloads_root",
        mode: "readwrite",
        startIn: "downloads"
      });
      dirHandle = picked;
      await saveHandleToIDB(picked);
      const rootDir = await dirHandle.getDirectoryHandle("QL-GDNN", { create: true });
      for (const mk of ["tuyensinh", "hoso", "thuvien", "inbang", "chiphi"]) {
        const mInfo = FOLDER_MAP[mk];
        const mDir = await rootDir.getDirectoryHandle(sanitizeName(mInfo.root), { create: true });
        for (const tName of Object.values(mInfo.tabs)) {
          await mDir.getDirectoryHandle(sanitizeName(tName), { create: true });
        }
      }
      return {
        ok: true,
        dirName: picked.name,
        message: `✅ Đã kết nối "${picked.name}/QL-GDNN" và tạo sẵn 4 thư mục phân hệ + thư mục con theo từng thẻ!`
      };
    } catch (err) {
      if (err && err.name === "AbortError") return { ok: false, cancelled: true, message: "Đã hủy chọn thư mục." };
      return { ok: false, message: "Không chọn được thư mục (" + (err && err.message ? err.message : err) + ")." };
    }
  }

  async function disconnectDirectory() {
    dirHandle = null;
    const db = await openHandleDB();
    if (db) {
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(HANDLE_STORE, "readwrite");
          tx.objectStore(HANDLE_STORE).delete("root_dir");
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch { resolve(false); }
      });
    }
  }

  function browserFallbackDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  async function saveBlob(blob, filename, folderHint = null) {
    if (typeof window !== "undefined" && window.GDNN_APP && typeof window.GDNN_APP.canCurrentUserDownload === "function" && !window.GDNN_APP.canCurrentUserDownload()) {
      return { ok: false, blocked: true, message: "Tài khoản không có quyền tải tệp!" };
    }
    const cleanFile = sanitizeName(filename);
    const pathParts = getActiveFolderPath(folderHint);
    const fullRelPath = pathParts.join("/") + "/" + cleanFile;

    const existingIdx = sessionFiles.findIndex(f => f.relPath === fullRelPath);
    const entry = {
      relPath: fullRelPath,
      folderLabel: pathParts.join(" / "),
      fileName: cleanFile,
      blob,
      savedAt: new Date().toLocaleTimeString("vi-VN"),
      savedToDisk: false,
      moduleKey: currentModuleKey,
      subTabKey: currentSubTabKey
    };
    if (existingIdx >= 0) sessionFiles[existingIdx] = entry;
    else sessionFiles.unshift(entry);
    if (sessionFiles.length > 60) sessionFiles.pop();

    if (dirHandle) {
      try {
        let perm = await dirHandle.queryPermission({ mode: "readwrite" });
        if (perm !== "granted") perm = await dirHandle.requestPermission({ mode: "readwrite" });
        if (perm === "granted") {
          let cur = dirHandle;
          for (const seg of pathParts) {
            cur = await cur.getDirectoryHandle(seg, { create: true });
          }
          const fh = await cur.getFileHandle(cleanFile, { create: true });
          const writable = await fh.createWritable();
          await writable.write(blob);
          await writable.close();
          entry.savedToDisk = true;
          if (window.GDNN_APP && typeof window.GDNN_APP.notifySavedPath === "function") {
            window.GDNN_APP.notifySavedPath(`${dirHandle.name} / ${pathParts.join(" / ")} / ${cleanFile}`);
          }
          return { ok: true, mode: "fs-direct", path: `${dirHandle.name}/${fullRelPath}` };
        }
      } catch (err) {
        console.warn("FS Access fallback:", err);
      }
    }

    browserFallbackDownload(blob, cleanFile);
    if (window.GDNN_APP && typeof window.GDNN_APP.notifyFolderHint === "function") {
      window.GDNN_APP.notifyFolderHint(pathParts.join(" / "), cleanFile);
    }
    return { ok: true, mode: "browser-download", path: fullRelPath };
  }

  async function exportSessionTreeZip() {
    if (!window.JSZip) throw new Error("Cần thư viện JSZip để đóng gói cây thư mục QL-GDNN.");
    if (sessionFiles.length === 0) throw new Error("Chưa có tệp nào được tải về trong phiên làm việc này.");
    const zip = new window.JSZip();
    for (const item of sessionFiles) {
      zip.file(item.relPath, item.blob);
    }
    const zipBlob = await zip.generateAsync({ type: "blob" });
    browserFallbackDownload(zipBlob, `QL-GDNN_${new Date().toISOString().slice(0, 10)}.zip`);
    return sessionFiles.length;
  }


  function getFilesForCurrentContext() {
    const activeLabel = getActiveFolderLabel();
    return sessionFiles.filter(f => f.folderLabel === activeLabel);
  }

  function redownloadByPath(relPath) {
    const item = sessionFiles.find(f => f.relPath === relPath);
    if (!item || !item.blob) return false;
    browserFallbackDownload(item.blob, item.fileName);
    return true;
  }

  function getSessionFileByPath(relPath) {
    return sessionFiles.find(f => f.relPath === relPath) || null;
  }


  // Đọc danh sách tệp thực tế ngay trong thư mục con của tệp vừa tải (nếu đã gắn thư mục Downloads/QL-GDNN)
  async function inspectTargetFolder(relPath) {
    const parts = String(relPath || "").split("/").filter(Boolean);
    const fileName = parts.length > 1 ? parts.pop() : "";
    const folderParts = parts.length ? parts : getActiveFolderPath();
    const folderDisplay = folderParts.join(" / ");
    const winPathHint = (dirHandle ? `${dirHandle.name}\\` : "%USERPROFILE%\\Downloads\\") + folderParts.join("\\");

    // Nếu chạy trong bản cài đặt Desktop (.msi Electron/Tauri) -> mở thẳng Windows Explorer!
    if (typeof window !== "undefined" && window.electronAPI && typeof window.electronAPI.openFolder === "function") {
      try {
        await window.electronAPI.openFolder(winPathHint, fileName);
        return { ok: true, openedNative: true, folderDisplay, winPathHint, files: [] };
      } catch {}
    }

    const diskFiles = [];
    if (dirHandle) {
      try {
        let perm = await dirHandle.queryPermission({ mode: "readwrite" });
        if (perm !== "granted") perm = await dirHandle.requestPermission({ mode: "readwrite" });
        if (perm === "granted") {
          let cur = dirHandle;
          for (const seg of folderParts) {
            cur = await cur.getDirectoryHandle(seg, { create: false });
          }
          for await (const [name, handle] of cur.entries()) {
            if (handle.kind === "file") {
              const f = await handle.getFile();
              diskFiles.push({
                name,
                size: f.size,
                lastModified: new Date(f.lastModified).toLocaleString("vi-VN"),
                isTarget: name === fileName,
                fileObj: f
              });
            }
          }
          diskFiles.sort((a, b) => (b.isTarget ? 1 : 0) - (a.isTarget ? 1 : 0));
          return { ok: true, connected: true, folderDisplay, winPathHint, files: diskFiles, targetFile: fileName };
        }
      } catch (err) {
        console.warn("inspectTargetFolder disk read:", err);
      }
    }

    const memFiles = sessionFiles.filter(x => x.folderLabel === folderParts.join(" / ")).map(x => ({
      name: x.fileName,
      size: x.blob ? (x.blob.size || 0) : 0,
      lastModified: x.savedAt,
      isTarget: x.fileName === fileName,
      relPath: x.relPath
    }));
    return { ok: true, connected: !!dirHandle, folderDisplay, winPathHint, files: memFiles, targetFile: fileName };
  }

  function getStatus() {
    return {
      connected: !!dirHandle,
      dirName: dirHandle ? dirHandle.name : "",
      supported: isFSApiSupported(),
      activePath: getActiveFolderLabel(),
      sessionCount: sessionFiles.length,
      sessionFiles: sessionFiles.slice(0, 40),
      currentTabFiles: getFilesForCurrentContext()
    };
  }

  return {
    FOLDER_MAP,
    setContext,
    getActiveFolderPath,
    getActiveFolderLabel,
    restoreSavedHandle,
    pickRootDirectory,
    disconnectDirectory,
    saveBlob,
    exportSessionTreeZip,
    getStatus,
    getFilesForCurrentContext,
    redownloadByPath,
    getSessionFileByPath,
    inspectTargetFolder
  };
})();
