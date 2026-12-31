// Mô-đun Lịch Vạn Niên Âm - Dương tự động (Chuẩn múi giờ Việt Nam UTC+7, chạy 100% Offline)
// Dùng chung cho Thông báo Cơ quan & Phòng Hoạt động chuyên môn — QL-GDNN Hoài Ân v1.0.2
window.GDNN_LUNAR = (function () {
  const PI = Math.PI;
  const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
  const WEEKDAYS_FULL = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  const WEEKDAYS_SHORT = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

  const SOLAR_HOLIDAYS = {
    "1-1": "Tết Dương lịch",
    "3-2": "Thành lập Đảng CSVN",
    "8-3": "Quốc tế Phụ nữ",
    "26-3": "Thành lập Đoàn TNCS",
    "30-4": "Giải phóng miền Nam",
    "1-5": "Quốc tế Lao động",
    "19-5": "Ngày sinh Chủ tịch HCM",
    "1-6": "Quốc tế Thiếu nhi",
    "27-7": "Thương binh Liệt sĩ",
    "19-8": "Cách mạng Tháng Tám",
    "2-9": "Quốc khánh 2/9",
    "20-10": "Phụ nữ Việt Nam",
    "20-11": "Nhà giáo Việt Nam",
    "22-12": "Thành lập QĐND VN"
  };

  const LUNAR_HOLIDAYS = {
    "1-1": "Mùng 1 Tết Nguyên Đán",
    "2-1": "Mùng 2 Tết Nguyên Đán",
    "3-1": "Mùng 3 Tết Nguyên Đán",
    "15-1": "Rằm tháng Giêng",
    "10-3": "Giỗ Tổ Hùng Vương",
    "15-4": "Lễ Phật Đản",
    "5-5": "Tết Đoan Ngọ",
    "15-7": "Lễ Vu Lan",
    "15-8": "Tết Trung Thu",
    "23-12": "Ông Công Ông Táo"
  };

  function INT(d) { return Math.floor(d); }

  function jdFromDate(dd, mm, yy) {
    const a = INT((14 - mm) / 12);
    const y = yy + 4800 - a;
    const m = mm + 12 * a - 3;
    let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) {
      jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    }
    return jd;
  }

  function NewMoon(k) {
    const T = k / 1236.85;
    const T2 = T * T;
    const T3 = T2 * T;
    const dr = PI / 180;
    let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 -= 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    let deltat;
    if (T < -11) {
      deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
    } else {
      deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
    }
    return Jd1 + C1 - deltat;
  }

  function SunLongitude(jdn) {
    const T = (jdn - 2451545.0) / 36525;
    const T2 = T * T;
    const dr = PI / 180;
    const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    let L = (L0 + DL) * dr;
    L = L - PI * 2 * INT(L / (PI * 2));
    return L;
  }

  function getSunLongitude(dayNumber, timeZone) {
    return INT((SunLongitude(dayNumber - 0.5 - timeZone / 24) / PI) * 6);
  }

  function getNewMoonDay(k, timeZone) {
    return INT(NewMoon(k) + 0.5 + timeZone / 24);
  }

  function getLunarMonth11(yy, timeZone) {
    const off = jdFromDate(31, 12, yy) - 2415021;
    const k = INT(off / 29.530588853);
    let nm = getNewMoonDay(k, timeZone);
    const sunLong = getSunLongitude(nm, timeZone);
    if (sunLong >= 9) nm = getNewMoonDay(k - 1, timeZone);
    return nm;
  }

  function getLeapMonthOffset(a11, timeZone) {
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last = 0;
    let i = 1;
    let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
    do {
      last = arc;
      i++;
      arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
    } while (arc !== last && i < 14);
    return i - 1;
  }

  function solarToLunar(dd, mm, yy, timeZone = 7) {
    const dayNumber = jdFromDate(dd, mm, yy);
    const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
    let monthStart = getNewMoonDay(k + 1, timeZone);
    if (monthStart > dayNumber) monthStart = getNewMoonDay(k, timeZone);
    let a11 = getLunarMonth11(yy, timeZone);
    let b11 = a11;
    let lunarYear;
    if (a11 >= monthStart) {
      lunarYear = yy;
      a11 = getLunarMonth11(yy - 1, timeZone);
    } else {
      lunarYear = yy + 1;
      b11 = getLunarMonth11(yy + 1, timeZone);
    }
    const lunarDay = dayNumber - monthStart + 1;
    const diff = INT((monthStart - a11) / 29);
    let lunarLeap = 0;
    let lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
      const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
      if (diff >= leapMonthDiff) {
        lunarMonth = diff + 10;
        if (diff === leapMonthDiff) lunarLeap = 1;
      }
    }
    if (lunarMonth > 12) lunarMonth -= 12;
    if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;

    const canChiYear = `${CAN[(lunarYear + 6) % 10]} ${CHI[(lunarYear + 8) % 12]}`;
    const canChiDay = `${CAN[(dayNumber + 9) % 10]} ${CHI[(dayNumber + 1) % 12]}`;
    const canMonthIdx = ((lunarYear * 12 + lunarMonth + 3) % 10 + 10) % 10;
    const chiMonthIdx = (lunarMonth + 1) % 12;
    const canChiMonth = `${CAN[canMonthIdx]} ${CHI[chiMonthIdx]}`;

    const sKey = `${dd}-${mm}`;
    const lKey = `${lunarDay}-${lunarMonth}`;
    const holiday = SOLAR_HOLIDAYS[sKey] || (!lunarLeap ? LUNAR_HOLIDAYS[lKey] : "") || "";

    return {
      solarDay: dd,
      solarMonth: mm,
      solarYear: yy,
      day: lunarDay,
      month: lunarMonth,
      year: lunarYear,
      leap: lunarLeap === 1,
      jd: dayNumber,
      canChiYear,
      canChiMonth,
      canChiDay,
      holiday
    };
  }

  function getTodayInfo() {
    const now = new Date();
    const dd = now.getDate();
    const mm = now.getMonth() + 1;
    const yy = now.getFullYear();
    const wd = WEEKDAYS_FULL[now.getDay()];
    const lunar = solarToLunar(dd, mm, yy, 7);
    return {
      date: now,
      dd, mm, yy,
      padD: String(dd).padStart(2, "0"),
      padM: String(mm).padStart(2, "0"),
      weekday: wd,
      solarStr: `${String(dd).padStart(2, "0")}/${String(mm).padStart(2, "0")}/${yy}`,
      lunarStr: `${String(lunar.day).padStart(2, "0")}/${String(lunar.month).padStart(2, "0")}${lunar.leap ? " (Nhuận)" : ""} Âm lịch`,
      lunarShort: `${lunar.day}/${lunar.month}${lunar.leap ? "N" : ""} ÂL`,
      lunar
    };
  }

  let modalState = {
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    selectedDay: new Date().getDate()
  };

  let widgetState = {
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    selectedDay: new Date().getDate()
  };

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function buildMonthCells(yy, mm) {
    const first = new Date(yy, mm - 1, 1);
    const totalDays = new Date(yy, mm, 0).getDate();
    // Monday = 0 ... Sunday = 6
    const startOffset = (first.getDay() + 6) % 7;
    const cells = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    const now = new Date();
    const isThisMonth = now.getFullYear() === yy && (now.getMonth() + 1) === mm;
    for (let d = 1; d <= totalDays; d++) {
      const dt = new Date(yy, mm - 1, d);
      const dow = dt.getDay();
      const l = solarToLunar(d, mm, yy, 7);
      cells.push({
        d,
        dow,
        isWeekend: dow === 0 || dow === 6,
        isSunday: dow === 0,
        isToday: isThisMonth && now.getDate() === d,
        lunar: l,
        lunarLabel: l.day === 1 ? `${l.day}/${l.month}${l.leap ? "N" : ""}` : String(l.day)
      });
    }
    return cells;
  }

  function renderCompactAgencyBar(opts = {}) {
    const t = getTodayInfo();
    const l = t.lunar;
    const holidayBadge = l.holiday
      ? `<span class="lvn-holiday-pill">🎉 ${esc(l.holiday)}</span>`
      : "";
    return `
      <div class="lvn-agency-bar no-print">
        <div class="lvn-agency-left">
          <div class="lvn-day-badge">
            <div class="lvn-day-num">${t.padD}</div>
            <div class="lvn-day-mon">THG ${t.padM}</div>
          </div>
          <div class="lvn-agency-meta">
            <div class="lvn-agency-title">
              <span>📅 <b>${esc(t.weekday)}</b>, ngày <b>${t.padD}/${t.padM}/${t.yy}</b></span>
              ${holidayBadge}
            </div>
            <div class="lvn-agency-sub">
              <span class="lvn-lunar-chip">🌙 Âm lịch: <b>${String(l.day).padStart(2, "0")}/${String(l.month).padStart(2, "0")}${l.leap ? " (Nhuận)" : ""}/${l.year}</b> (Năm <b>${esc(l.canChiYear)}</b>)</span>
              <span class="lvn-canchi-chip">Ngày ${esc(l.canChiDay)} • Tháng ${esc(l.canChiMonth)}</span>
            </div>
          </div>
        </div>
        <div class="lvn-agency-right">
          <button type="button" class="btn btn-outline btn-sm" onclick="GDNN_LUNAR.openMonthModal()" title="Mở Lịch vạn niên đầy đủ cả tháng">🗓️ Xem lịch tháng</button>
        </div>
      </div>`;
  }

  function renderMonthGridHtml(yy, mm, selectedDay, mode = "widget") {
    const cells = buildMonthCells(yy, mm);
    const sel = solarToLunar(Math.min(selectedDay || 1, new Date(yy, mm, 0).getDate()), mm, yy, 7);
    const selDate = new Date(yy, mm - 1, sel.solarDay);
    const selWd = WEEKDAYS_FULL[selDate.getDay()];
    const navFn = mode === "modal" ? "GDNN_LUNAR.modalStep" : "GDNN_LUNAR.widgetStep";
    const pickFn = mode === "modal" ? "GDNN_LUNAR.modalPickDay" : "GDNN_LUNAR.widgetPickDay";
    const todayFn = mode === "modal" ? "GDNN_LUNAR.modalToday" : "GDNN_LUNAR.widgetToday";

    return `
      <div class="lvn-card ${mode === "modal" ? "is-modal" : ""}">
        <div class="lvn-selected-hero">
          <div class="lvn-sel-solar">
            <div class="lvn-sel-wd">${esc(selWd)}</div>
            <div class="lvn-sel-big">${String(sel.solarDay).padStart(2, "0")}</div>
            <div class="lvn-sel-my">Tháng ${String(mm).padStart(2, "0")} / ${yy}</div>
          </div>
          <div class="lvn-sel-lunar">
            <div class="lvn-sel-ltitle">🌙 LỊCH ÂM VIỆT NAM</div>
            <div class="lvn-sel-lmain">Ngày <b>${String(sel.day).padStart(2, "0")}</b> tháng <b>${String(sel.month).padStart(2, "0")}${sel.leap ? " (Nhuận)" : ""}</b></div>
            <div class="lvn-sel-canchi">Năm <b>${esc(sel.canChiYear)}</b> • Tháng ${esc(sel.canChiMonth)} • Ngày ${esc(sel.canChiDay)}</div>
            ${sel.holiday ? `<div class="lvn-sel-holiday">🎉 ${esc(sel.holiday)}</div>` : `<div class="lvn-sel-note">Múi giờ Việt Nam (UTC+7) • Tự động ngoại tuyến</div>`}
          </div>
        </div>

        <div class="lvn-nav-bar">
          <button type="button" class="lvn-nav-btn" onclick="${navFn}(-1)" title="Tháng trước">◀</button>
          <div class="lvn-nav-title">Tháng ${String(mm).padStart(2, "0")} / ${yy}</div>
          <div style="display:flex;gap:4px;">
            <button type="button" class="lvn-today-btn" onclick="${todayFn}()">Hôm nay</button>
            <button type="button" class="lvn-nav-btn" onclick="${navFn}(1)" title="Tháng sau">▶</button>
          </div>
        </div>

        <div class="lvn-grid lvn-weekdays">
          ${WEEKDAYS_SHORT.map((w, idx) => `<div class="lvn-wd-cell ${idx >= 5 ? "is-wk" : ""}">${w}</div>`).join("")}
        </div>
        <div class="lvn-grid lvn-days">
          ${cells.map(c => {
            if (!c) return `<div class="lvn-cell is-empty"></div>`;
            const isSel = c.d === sel.solarDay;
            const cls = [
              "lvn-cell",
              c.isToday ? "is-today" : "",
              isSel ? "is-selected" : "",
              c.isSunday ? "is-sun" : (c.isWeekend ? "is-sat" : ""),
              c.lunar.holiday ? "has-holiday" : ""
            ].filter(Boolean).join(" ");
            return `
              <button type="button" class="${cls}" onclick="${pickFn}(${c.d})" title="${c.d}/${mm}/${yy} (${c.lunar.day}/${c.lunar.month} ÂL${c.lunar.holiday ? " — " + esc(c.lunar.holiday) : ""})">
                <span class="lvn-c-sol">${c.d}</span>
                <span class="lvn-c-lun ${c.lunar.day === 1 || c.lunar.day === 15 ? "is-special" : ""}">${esc(c.lunarLabel)}</span>
              </button>`;
          }).join("")}
        </div>
      </div>`;
  }

  function renderWidgetHtml() {
    return `<div id="lvn-inline-widget-host">${renderMonthGridHtml(widgetState.year, widgetState.month, widgetState.selectedDay, "widget")}</div>`;
  }

  function refreshWidgetHost() {
    const host = document.getElementById("lvn-inline-widget-host");
    if (host) host.innerHTML = renderMonthGridHtml(widgetState.year, widgetState.month, widgetState.selectedDay, "widget");
  }

  function refreshModalHost() {
    const host = document.getElementById("lvn-modal-body-host");
    if (host) host.innerHTML = renderMonthGridHtml(modalState.year, modalState.month, modalState.selectedDay, "modal");
  }

  function widgetStep(delta) {
    let m = widgetState.month + delta;
    let y = widgetState.year;
    if (m < 1) { m = 12; y--; }
    if (m > 12) { m = 1; y++; }
    widgetState.month = m;
    widgetState.year = y;
    widgetState.selectedDay = 1;
    refreshWidgetHost();
  }

  function widgetPickDay(d) {
    widgetState.selectedDay = d;
    refreshWidgetHost();
  }

  function widgetToday() {
    const now = new Date();
    widgetState.year = now.getFullYear();
    widgetState.month = now.getMonth() + 1;
    widgetState.selectedDay = now.getDate();
    refreshWidgetHost();
  }

  function openMonthModal(year, month) {
    const now = new Date();
    modalState.year = year || now.getFullYear();
    modalState.month = month || (now.getMonth() + 1);
    modalState.selectedDay = (modalState.year === now.getFullYear() && modalState.month === now.getMonth() + 1) ? now.getDate() : 1;
    if (window.GDNN_APP && window.GDNN_APP.openCustomModal) {
      window.GDNN_APP.openCustomModal(
        "🗓️ Lịch Vạn Niên Âm – Dương (Trung tâm GDNN - GDTX Hoài Ân)",
        `<div id="lvn-modal-body-host">${renderMonthGridHtml(modalState.year, modalState.month, modalState.selectedDay, "modal")}</div>`,
        `<button type="button" class="btn btn-primary btn-sm" onclick="GDNN_APP.closeModal()">Đóng lịch</button>`,
        "modal-md"
      );
    }
  }

  function modalStep(delta) {
    let m = modalState.month + delta;
    let y = modalState.year;
    if (m < 1) { m = 12; y--; }
    if (m > 12) { m = 1; y++; }
    modalState.month = m;
    modalState.year = y;
    modalState.selectedDay = 1;
    refreshModalHost();
  }

  function modalPickDay(d) {
    modalState.selectedDay = d;
    refreshModalHost();
  }

  function modalToday() {
    const now = new Date();
    modalState.year = now.getFullYear();
    modalState.month = now.getMonth() + 1;
    modalState.selectedDay = now.getDate();
    refreshModalHost();
  }

  return {
    solarToLunar,
    getTodayInfo,
    renderCompactAgencyBar,
    renderWidgetHtml,
    openMonthModal,
    widgetStep,
    widgetPickDay,
    widgetToday,
    modalStep,
    modalPickDay,
    modalToday
  };
})();
