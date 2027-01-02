// Mô-đun Lịch Vạn Niên Âm - Dương v1.8 (Chuẩn UTC+7, Offline 100%, 12 tháng mượt mà + 12 Con Giáp + Chữ to rõ)
window.GDNN_LUNAR = (function () {
  const PI = Math.PI;
  const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
  const ZODIAC_ANIMALS = [
    { chi: "Tý",   icon: "🐭", name: "Chuột", color: "#2563eb" },
    { chi: "Sửu",  icon: "🐮", name: "Trâu",  color: "#0f766e" },
    { chi: "Dần",  icon: "🐯", name: "Hổ",    color: "#d97706" },
    { chi: "Mão",  icon: "🐱", name: "Mèo",   color: "#059669" },
    { chi: "Thìn", icon: "🐲", name: "Rồng",  color: "#dc2626" },
    { chi: "Tỵ",   icon: "🐍", name: "Rắn",   color: "#7c3aed" },
    { chi: "Ngọ",  icon: "🐴", name: "Ngựa",  color: "#ea580c" },
    { chi: "Mùi",  icon: "🐐", name: "Dê",    color: "#0284c7" },
    { chi: "Thân", icon: "🐵", name: "Khỉ",   color: "#b45309" },
    { chi: "Dậu",  icon: "🐓", name: "Gà",    color: "#be123c" },
    { chi: "Tuất", icon: "🐶", name: "Chó",   color: "#4f46e5" },
    { chi: "Hợi",  icon: "🐷", name: "Lợn",   color: "#db2777" }
  ];
  const WEEKDAYS_FULL = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  const WEEKDAYS_SHORT = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"];

  const SOLAR_HOLIDAYS = {
    "1-1": "Tết Dương lịch",
    "3-2": "Thành lập Đảng CSVN",
    "14-2": "Lễ Tình nhân",
    "27-2": "Ngày Thầy thuốc VN",
    "8-3": "Quốc tế Phụ nữ",
    "26-3": "Thành lập Đoàn TNCS",
    "30-4": "Giải phóng miền Nam",
    "1-5": "Quốc tế Lao động",
    "19-5": "Ngày sinh Bác Hồ",
    "1-6": "Quốc tế Thiếu nhi",
    "27-7": "Thương binh Liệt sĩ",
    "19-8": "Cách mạng Tháng 8",
    "2-9": "Quốc khánh 2/9",
    "3-9": "Nghỉ lễ Quốc khánh",
    "20-10": "Phụ nữ Việt Nam",
    "20-11": "Nhà giáo Việt Nam",
    "24-11": "Lễ tỉnh Gia Lai (24/11)",
    "22-12": "Thành lập QĐND VN",
    "25-12": "Lễ Giáng sinh"
  };

  const SOLAR_SHORT_TAGS = {
    "1-1": "Tết DL", "3-2": "Đảng", "8-3": "8/3", "26-3": "Đoàn",
    "30-4": "30/4", "1-5": "1/5", "19-5": "Bác Hồ", "1-6": "1/6",
    "27-7": "27/7", "19-8": "19/8", "2-9": "2/9", "3-9": "Nghỉ 2/9",
    "20-10": "20/10", "20-11": "20/11", "24-11": "Gia Lai", "22-12": "22/12", "25-12": "Noel"
  };

  const OFFICIAL_SOLAR_OFF = new Set(["1-1", "30-4", "1-5", "2-9", "3-9", "24-11"]);

  const LUNAR_HOLIDAYS = {
    "1-1": "Mùng 1 Tết Nguyên Đán",
    "2-1": "Mùng 2 Tết Nguyên Đán",
    "3-1": "Mùng 3 Tết Nguyên Đán",
    "4-1": "Mùng 4 Tết Nguyên Đán",
    "5-1": "Mùng 5 Tết Nguyên Đán",
    "15-1": "Rằm tháng Giêng",
    "10-3": "Giỗ Tổ Hùng Vương",
    "15-4": "Lễ Phật Đản",
    "5-5": "Tết Đoan Ngọ",
    "15-7": "Lễ Vu Lan",
    "15-8": "Tết Trung Thu",
    "23-12": "Ông Công Ông Táo",
    "29-12": "29 Tết (Tất niên)",
    "30-12": "30 Tết (Giao thừa)"
  };

  const LUNAR_SHORT_TAGS = {
    "1-1": "M1 Tết", "2-1": "M2 Tết", "3-1": "M3 Tết", "4-1": "M4 Tết", "5-1": "M5 Tết",
    "15-1": "Rằm T1", "10-3": "Giỗ Tổ", "15-4": "Phật Đản", "5-5": "Đoan Ngọ",
    "15-7": "Vu Lan", "15-8": "Trung Thu", "23-12": "Ông Táo", "29-12": "29 Tết", "30-12": "Giao thừa"
  };

  const OFFICIAL_LUNAR_OFF = new Set(["29-12", "30-12", "1-1", "2-1", "3-1", "4-1", "5-1", "10-3"]);

  function getHolidayMeta(dd, mm, lunarDay, lunarMonth, lunarLeap) {
    const sKey = `${dd}-${mm}`;
    const lKey = `${lunarDay}-${lunarMonth}`;
    if (SOLAR_HOLIDAYS[sKey]) {
      return { name: SOLAR_HOLIDAYS[sKey], shortTag: SOLAR_SHORT_TAGS[sKey] || SOLAR_HOLIDAYS[sKey].slice(0, 8), isOff: OFFICIAL_SOLAR_OFF.has(sKey) };
    }
    if (!lunarLeap && LUNAR_HOLIDAYS[lKey]) {
      return { name: LUNAR_HOLIDAYS[lKey], shortTag: LUNAR_SHORT_TAGS[lKey] || LUNAR_HOLIDAYS[lKey].slice(0, 8), isOff: OFFICIAL_LUNAR_OFF.has(lKey) };
    }
    return null;
  }

  function getUpcomingHolidays(limit = 4, refYear = null, refMonth = null) {
    const now = new Date();
    const base = (refYear && refMonth)
      ? new Date(refYear, refMonth - 1, 1)
      : new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const found = [];
    for (let offset = 0; offset <= 150 && found.length < limit; offset++) {
      const dt = new Date(base.getTime() + offset * 86400000);
      const dd = dt.getDate(), mm = dt.getMonth() + 1, yy = dt.getFullYear();
      const l = solarToLunar(dd, mm, yy, 7);
      const hm = getHolidayMeta(dd, mm, l.day, l.month, l.leap);
      if (hm) {
        const diffFromToday = Math.round((new Date(yy, mm - 1, dd) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
        found.push({
          dd, mm, yy, offset: diffFromToday,
          dateStr: `${String(dd).padStart(2, "0")}/${String(mm).padStart(2, "0")}/${yy}`,
          lunarStr: `${String(l.day).padStart(2, "0")}/${String(l.month).padStart(2, "0")} ÂL`,
          name: hm.name, isOff: hm.isOff
        });
      }
    }
    return found;
  }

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
    const deltat = (T < -11)
      ? (0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3)
      : (-0.000278 + 0.000265 * T + 0.000262 * T2);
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

    const yearChiIdx = ((lunarYear + 8) % 12 + 12) % 12;
    const dayChiIdx = ((dayNumber + 1) % 12 + 12) % 12;
    const canMonthIdx = ((lunarYear * 12 + lunarMonth + 3) % 10 + 10) % 10;
    const chiMonthIdx = ((lunarMonth + 1) % 12 + 12) % 12;

    const canChiYear = `${CAN[((lunarYear + 6) % 10 + 10) % 10]} ${CHI[yearChiIdx]}`;
    const canChiDay = `${CAN[((dayNumber + 9) % 10 + 10) % 10]} ${CHI[dayChiIdx]}`;
    const canChiMonth = `${CAN[canMonthIdx]} ${CHI[chiMonthIdx]}`;

    const sKey = `${dd}-${mm}`;
    const lKey = `${lunarDay}-${lunarMonth}`;
    const holiday = SOLAR_HOLIDAYS[sKey] || (!lunarLeap ? LUNAR_HOLIDAYS[lKey] : "") || "";

    return {
      solarDay: dd, solarMonth: mm, solarYear: yy,
      day: lunarDay, month: lunarMonth, year: lunarYear,
      leap: lunarLeap === 1, jd: dayNumber,
      canChiYear, canChiMonth, canChiDay,
      yearChiIdx, monthChiIdx: chiMonthIdx, dayChiIdx,
      yearZodiac: ZODIAC_ANIMALS[yearChiIdx],
      monthZodiac: ZODIAC_ANIMALS[chiMonthIdx],
      dayZodiac: ZODIAC_ANIMALS[dayChiIdx],
      holiday
    };
  }

  function getTodayInfo() {
    const now = new Date();
    const dd = now.getDate(), mm = now.getMonth() + 1, yy = now.getFullYear();
    const wd = WEEKDAYS_FULL[now.getDay()];
    const lunar = solarToLunar(dd, mm, yy, 7);
    return {
      date: now, dd, mm, yy,
      padD: String(dd).padStart(2, "0"),
      padM: String(mm).padStart(2, "0"),
      weekday: wd,
      solarStr: `${String(dd).padStart(2, "0")}/${String(mm).padStart(2, "0")}/${yy}`,
      lunarStr: `${String(lunar.day).padStart(2, "0")}/${String(lunar.month).padStart(2, "0")}${lunar.leap ? " (Nhuận)" : ""} Âm lịch`,
      lunarShort: `${lunar.day}/${lunar.month}${lunar.leap ? "N" : ""} ÂL`,
      lunar
    };
  }

  let modalState = { year: new Date().getFullYear(), month: new Date().getMonth() + 1, selectedDay: new Date().getDate() };
  let widgetState = { year: new Date().getFullYear(), month: new Date().getMonth() + 1, selectedDay: new Date().getDate() };

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function buildMonthCells(yy, mm) {
    const first = new Date(yy, mm - 1, 1);
    const totalDays = new Date(yy, mm, 0).getDate();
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
        d, dow,
        isWeekend: dow === 0 || dow === 6,
        isSunday: dow === 0,
        isToday: isThisMonth && now.getDate() === d,
        lunar: l,
        lunarLabel: l.day === 1 ? `${l.day}/${l.month}${l.leap ? "N" : ""}` : String(l.day)
      });
    }
    return cells;
  }

  function renderCompactAgencyBar() {
    const t = getTodayInfo();
    const l = t.lunar;
    const zY = l.yearZodiac || ZODIAC_ANIMALS[0];
    const zD = l.dayZodiac || ZODIAC_ANIMALS[0];
    const holidayBadge = l.holiday ? `<span class="lvn-holiday-pill">🎉 ${esc(l.holiday)}</span>` : "";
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
              <span class="lvn-lunar-chip">🌙 Âm lịch: <b>${String(l.day).padStart(2, "0")}/${String(l.month).padStart(2, "0")}${l.leap ? " (Nhuận)" : ""}/${l.year}</b> • ${zY.icon} Năm <b>${esc(l.canChiYear)}</b></span>
              <span class="lvn-canchi-chip">${zD.icon} Ngày ${esc(l.canChiDay)} • Tháng ${esc(l.canChiMonth)}</span>
            </div>
          </div>
        </div>
        <div class="lvn-agency-right">
          <button type="button" class="btn btn-outline btn-sm" onclick="GDNN_LUNAR.openMonthModal()" title="Mở Lịch vạn niên 12 tháng + 12 Con Giáp">🗓️ Xem lịch 12 tháng</button>
        </div>
      </div>`;
  }

  function renderMonthGridHtml(yy, mm, selectedDay, mode = "widget") {
    yy = Number(yy) || new Date().getFullYear();
    mm = Math.max(1, Math.min(12, Number(mm) || (new Date().getMonth() + 1)));
    const maxDay = new Date(yy, mm, 0).getDate();
    const safeDay = Math.max(1, Math.min(Number(selectedDay) || 1, maxDay));
    const cells = buildMonthCells(yy, mm);
    const sel = solarToLunar(safeDay, mm, yy, 7);
    const selDate = new Date(yy, mm - 1, safeDay);
    const selWd = WEEKDAYS_FULL[selDate.getDay()];
    const zY = sel.yearZodiac || ZODIAC_ANIMALS[0];
    const zM = sel.monthZodiac || ZODIAC_ANIMALS[0];
    const zD = sel.dayZodiac || ZODIAC_ANIMALS[0];

    const navFn = mode === "modal" ? "GDNN_LUNAR.modalStep" : "GDNN_LUNAR.widgetStep";
    const pickFn = mode === "modal" ? "GDNN_LUNAR.modalPickDay" : "GDNN_LUNAR.widgetPickDay";
    const todayFn = mode === "modal" ? "GDNN_LUNAR.modalToday" : "GDNN_LUNAR.widgetToday";
    const jumpFn = mode === "modal" ? "GDNN_LUNAR.modalJump" : "GDNN_LUNAR.widgetJump";
    const isModal = mode === "modal";

    const yearOptions = [];
    for (let yOpt = 2020; yOpt <= 2035; yOpt++) {
      yearOptions.push(`<option value="${yOpt}" ${yOpt === yy ? "selected" : ""}>Năm ${yOpt}</option>`);
    }

    return `
      <div class="lvn-card lvn-v18-card ${isModal ? "is-modal" : ""}">
        <div class="lvn-v18-hero">
          <div class="lvn-v18-solar">
            <div class="lvn-v18-wd">${esc(selWd)}</div>
            <div class="lvn-v18-big">${String(safeDay).padStart(2, "0")}</div>
            <div class="lvn-v18-my">Tháng ${String(mm).padStart(2, "0")} / ${yy}</div>
          </div>
          <div class="lvn-v18-lunar">
            <div class="lvn-v18-lhead">
              <span>🌙 LỊCH ÂM VIỆT NAM (UTC+7)</span>
              <span class="lvn-v18-zodiac-pill">${zY.icon} Năm ${esc(sel.canChiYear)} (${esc(zY.name)})</span>
            </div>
            <div class="lvn-v18-lmain">
              Ngày <b>${String(sel.day).padStart(2, "0")}</b> tháng <b>${String(sel.month).padStart(2, "0")}${sel.leap ? " (Nhuận)" : ""}</b> năm <b>${sel.year}</b>
            </div>
            <div class="lvn-v18-canchi-row">
              <span>${zY.icon} Năm: <b>${esc(sel.canChiYear)}</b></span>
              <span>${zM.icon} Tháng: <b>${esc(sel.canChiMonth)}</b></span>
              <span>${zD.icon} Ngày: <b>${esc(sel.canChiDay)}</b></span>
            </div>
            ${sel.holiday
              ? `<div class="lvn-v18-holiday-banner">🎉 Sự kiện hôm chọn: <b>${esc(sel.holiday)}</b></div>`
              : `<div class="lvn-v18-subnote">✨ Chọn trực tiếp 1 trong 12 tháng bên dưới hoặc bấm vào bất kỳ ngày nào để xem Âm lịch &amp; Con Giáp</div>`}
          </div>
        </div>

        <!-- THANH ĐIỀU HƯỚNG THÁNG / NĂM + DẢI CHỌN NHANH 12 THÁNG -->
        <div class="lvn-v18-toolbar">
          <div class="lvn-v18-nav-row">
            <div style="display:flex;gap:6px;align-items:center;">
              <button type="button" class="lvn-v18-btn" onclick="${jumpFn}(${yy - 1}, ${mm})" title="Năm trước">« ${yy - 1}</button>
              <button type="button" class="lvn-v18-btn is-primary" onclick="${navFn}(-1)" title="Tháng trước">◀ Tháng trước</button>
            </div>
            <div class="lvn-v18-center-pick">
              <span class="lvn-v18-cur-label">Tháng ${String(mm).padStart(2, "0")}</span>
              <select class="lvn-v18-year-sel" onchange="${jumpFn}(Number(this.value), ${mm})" aria-label="Chọn năm">
                ${yearOptions.join("")}
              </select>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <button type="button" class="lvn-v18-btn" onclick="${todayFn}()">📍 Hôm nay</button>
              <button type="button" class="lvn-v18-btn is-primary" onclick="${navFn}(1)" title="Tháng sau">Tháng sau ▶</button>
              <button type="button" class="lvn-v18-btn" onclick="${jumpFn}(${yy + 1}, ${mm})" title="Năm sau">${yy + 1} »</button>
            </div>
          </div>

          <div class="lvn-v18-months12" role="tablist" aria-label="Chọn nhanh 12 tháng">
            ${Array.from({ length: 12 }, (_, idx) => {
              const mNum = idx + 1;
              return `<button type="button" class="lvn-v18-mbtn ${mNum === mm ? "is-active" : ""}" onclick="${jumpFn}(${yy}, ${mNum})">Thg ${mNum}</button>`;
            }).join("")}
          </div>
        </div>

        <!-- LƯỚI LỊCH THÁNG CHỮ TO RÕ RÀNG -->
        <div class="lvn-grid lvn-v18-weekdays">
          ${WEEKDAYS_SHORT.map((w, idx) => `<div class="lvn-v18-wdcell ${idx === 6 ? "is-sun" : (idx === 5 ? "is-sat" : "")}">${w}</div>`).join("")}
        </div>
        <div class="lvn-grid lvn-v18-days">
          ${cells.map(c => {
            if (!c) return `<div class="lvn-v18-cell is-empty"></div>`;
            const isSel = c.d === safeDay;
            const hm = getHolidayMeta(c.d, mm, c.lunar.day, c.lunar.month, c.lunar.leap);
            const cls = [
              "lvn-v18-cell",
              c.isToday ? "is-today" : "",
              isSel ? "is-selected" : "",
              c.isSunday ? "is-sun" : (c.isWeekend ? "is-sat" : ""),
              hm ? "has-holiday" : "",
              hm && hm.isOff ? "is-off-day" : ""
            ].filter(Boolean).join(" ");
            const dayIcon = (c.lunar.day === 1 || c.lunar.day === 15 || isSel) ? (c.lunar.dayZodiac ? c.lunar.dayZodiac.icon : "") : "";
            return `
              <button type="button" class="${cls}" onclick="${pickFn}(${c.d})" title="${c.d}/${mm}/${yy} — Âm lịch ${c.lunar.day}/${c.lunar.month} (Ngày ${esc(c.lunar.canChiDay)})${hm ? " — " + esc(hm.name) : ""}">
                <span class="lvn-v18-sol">${c.d}</span>
                <span class="lvn-v18-lun ${c.lunar.day === 1 || c.lunar.day === 15 ? "is-special" : ""}">${dayIcon ? `<span class="lvn-v18-mini-ico">${dayIcon}</span>` : ""}${esc(c.lunarLabel)}</span>
                ${hm ? `<span class="lvn-v18-tag ${hm.isOff ? "is-off" : ""}">${esc(hm.shortTag)}</span>` : `<span class="lvn-v18-chi-mini">${esc(CHI[c.lunar.dayChiIdx])}</span>`}
              </button>`;
          }).join("")}
        </div>

        <!-- DẢI 12 CON GIÁP (NỔI BẬT CON GIÁP NĂM & NGÀY ĐANG CHỌN) -->
        <div class="lvn-v18-zodiac-bar">
          <div class="lvn-v18-zhead">
            <span>🐾 <b>12 Con Giáp Việt Nam</b></span>
            <span style="font-size:12px;color:#475569;">Năm đang xem: <b>${zY.icon} ${esc(sel.canChiYear)}</b> • Ngày chọn: <b>${zD.icon} ${esc(sel.canChiDay)}</b></span>
          </div>
          <div class="lvn-v18-zgrid">
            ${ZODIAC_ANIMALS.map((z, idx) => {
              const isY = idx === sel.yearChiIdx;
              const isD = idx === sel.dayChiIdx;
              return `
                <div class="lvn-v18-zitem ${isY ? "is-year" : ""} ${isD ? "is-day" : ""}" title="${esc(z.chi)} (${esc(z.name)})${isY ? " — Con giáp của Năm" : ""}${isD ? " — Con giáp của Ngày" : ""}">
                  <span class="lvn-v18-zico">${z.icon}</span>
                  <span class="lvn-v18-zchi">${esc(z.chi)}</span>
                  <span class="lvn-v18-zname">${esc(z.name)}</span>
                  ${isY ? `<span class="lvn-v18-ztag y">Năm</span>` : (isD ? `<span class="lvn-v18-ztag d">Ngày</span>` : "")}
                </div>`;
            }).join("")}
          </div>
        </div>

        ${(() => {
          const ups = getUpcomingHolidays(4, yy, mm);
          if (!ups.length) return "";
          return `
            <div class="lvn-upcoming-box lvn-v18-upcoming">
              <div class="lvn-up-head">🔔 Ngày nghỉ lễ &amp; sự kiện từ Tháng ${String(mm).padStart(2, "0")}/${yy}</div>
              <div class="lvn-up-list">
                ${ups.map(u => `
                  <div class="lvn-up-row">
                    <span class="lvn-up-name">${u.isOff ? '<span class="lvn-up-off-pill">Nghỉ lễ</span> ' : ""}${esc(u.name)} <small style="color:#64748b;">(${u.lunarStr})</small></span>
                    <span class="lvn-up-time"><b>${u.dateStr}</b> ${u.offset === 0 ? "(Hôm nay)" : (u.offset > 0 ? `(còn ${u.offset} ngày)` : `(đã qua ${Math.abs(u.offset)} ngày)`)}</span>
                  </div>`).join("")}
              </div>
            </div>`;
        })()}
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
    let m = Number(widgetState.month) + Number(delta);
    let y = Number(widgetState.year);
    while (m < 1) { m += 12; y--; }
    while (m > 12) { m -= 12; y++; }
    widgetState.month = m;
    widgetState.year = y;
    widgetState.selectedDay = 1;
    refreshWidgetHost();
  }

  function widgetJump(year, month) {
    widgetState.year = Number(year) || new Date().getFullYear();
    widgetState.month = Math.max(1, Math.min(12, Number(month) || 1));
    widgetState.selectedDay = 1;
    refreshWidgetHost();
  }

  function widgetPickDay(d) {
    widgetState.selectedDay = Number(d) || 1;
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
    modalState.year = Number(year) || now.getFullYear();
    modalState.month = Number(month) || (now.getMonth() + 1);
    modalState.selectedDay = (modalState.year === now.getFullYear() && modalState.month === now.getMonth() + 1) ? now.getDate() : 1;
    if (window.GDNN_APP && window.GDNN_APP.openCustomModal) {
      window.GDNN_APP.openCustomModal(
        "🗓️ Lịch Vạn Niên Âm – Dương 12 Tháng & 12 Con Giáp (Trung tâm GDNN - GDTX Hoài Ân)",
        `<div id="lvn-modal-body-host">${renderMonthGridHtml(modalState.year, modalState.month, modalState.selectedDay, "modal")}</div>`,
        `<button type="button" class="btn btn-primary btn-sm" onclick="GDNN_APP.closeModal()">Đóng lịch</button>`,
        "modal-lg"
      );
    }
  }

  function modalStep(delta) {
    let m = Number(modalState.month) + Number(delta);
    let y = Number(modalState.year);
    while (m < 1) { m += 12; y--; }
    while (m > 12) { m -= 12; y++; }
    modalState.month = m;
    modalState.year = y;
    modalState.selectedDay = 1;
    refreshModalHost();
  }

  function modalJump(year, month) {
    modalState.year = Number(year) || new Date().getFullYear();
    modalState.month = Math.max(1, Math.min(12, Number(month) || 1));
    modalState.selectedDay = 1;
    refreshModalHost();
  }

  function modalPickDay(d) {
    modalState.selectedDay = Number(d) || 1;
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
    ZODIAC_ANIMALS,
    solarToLunar,
    getTodayInfo,
    getUpcomingHolidays,
    renderCompactAgencyBar,
    renderWidgetHtml,
    openMonthModal,
    widgetStep,
    widgetJump,
    widgetPickDay,
    widgetToday,
    modalStep,
    modalJump,
    modalPickDay,
    modalToday
  };
})();
