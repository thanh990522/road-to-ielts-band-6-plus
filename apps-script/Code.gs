/**
 * Road to IELTS 6.0+ · máy chủ Google Apps Script
 *
 * Gắn vào một Google Sheet (Tiện ích mở rộng → Apps Script), triển khai dạng Web app.
 * Trang học viên gửi tiến độ lên đây; trang Admin đọc kết quả và đóng/mở bài, homework.
 * Hướng dẫn đầy đủ: apps-script/HUONG-DAN.md
 *
 * Các sheet được tạo khi chạy setup():
 *   Students  — mỗi học viên một dòng
 *   Progress  — kết quả mới nhất của mỗi học viên × bài × mục
 *   Events    — nhật ký mọi thao tác (để đối chiếu khi cần)
 *   Lessons   — đóng/mở bài học và homework của từng bài
 */

/* 1) ĐỔI MẬT KHẨU ADMIN Ở ĐÂY rồi chạy hàm setup() một lần. */
const ADMIN_PASSWORD = 'DOI-MAT-KHAU-NAY';

const SH = { students: 'Students', progress: 'Progress', events: 'Events', lessons: 'Lessons' };
const HEAD = {
  Students: ['student_key', 'name', 'first_seen', 'last_seen', 'devices', 'events'],
  Progress: ['student_key', 'name', 'lesson', 'unit', 'kind', 'label', 'best_n', 'best_m', 'last_n', 'last_m',
             'max_done', 'attempts', 'revealed', 'complete', 'updated_at'],
  Events:   ['event_id', 'received_at', 'at', 'student_key', 'name', 'device', 'type', 'lesson', 'unit', 'kind',
             'section', 'n', 'm', 'done', 'revealed'],
  Lessons:  ['lesson', 'lesson_open', 'homework_status', 'homework_path', 'total_units', 'updated_at']
};
const EVENT_TYPES = ['sign_in', 'view', 'result', 'lesson_meta'];
const KINDS = ['drill', 'test', 'review'];
const HW_STATUS = ['soon', 'open', 'closed'];
const MAX_EVENTS_PER_CALL = 200;
const DEDUPE_WINDOW = 5000;

/* ================= cài đặt ================= */
function setup() {
  if (!ADMIN_PASSWORD || ADMIN_PASSWORD === 'DOI-MAT-KHAU-NAY' || ADMIN_PASSWORD.length < 8) {
    throw new Error('Hãy đổi ADMIN_PASSWORD ở đầu file (ít nhất 8 ký tự) rồi chạy lại setup().');
  }
  Object.keys(HEAD).forEach(name => sheet_(name));
  PropertiesService.getScriptProperties().setProperty('ADMIN_KEY', ADMIN_PASSWORD);
  Logger.log('Xong. Đã tạo các sheet và lưu mật khẩu admin. Tiếp theo: Triển khai → Tùy chọn triển khai mới → Ứng dụng web.');
}

/* ================= điểm vào web app ================= */
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'config';
  try {
    if (action === 'config') return json_({ ok: true, lessons: lessonsPublic_() });
    if (action === 'ping') return json_({ ok: true, time: new Date().toISOString() });
    return json_({ ok: false, error: 'unknown_action' });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function doPost(e) {
  let body;
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (_) { return json_({ ok: false, error: 'bad_json' }); }
  try {
    switch (body.action) {
      case 'events':          return json_(handleEvents_(body));
      case 'admin.login':     return json_(requireAdmin_(body) || { ok: true });
      case 'admin.summary':   return json_(requireAdmin_(body) || adminSummary_());
      case 'admin.setLesson': return json_(requireAdmin_(body) || adminSetLesson_(body));
      default:                return json_({ ok: false, error: 'unknown_action' });
    }
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

/* ================= học viên gửi thao tác ================= */
function handleEvents_(body) {
  const list = Array.isArray(body.events) ? body.events.slice(0, MAX_EVENTS_PER_CALL) : [];
  if (!list.length) return { ok: true, accepted: 0, ids: [] };
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const ev = sheet_(SH.events);
    const last = ev.getLastRow();
    const from = Math.max(2, last - DEDUPE_WINDOW + 1);
    const seen = new Set(last >= 2 ? ev.getRange(from, 1, last - from + 1, 1).getValues().map(r => String(r[0])) : []);
    const now = new Date();
    const fresh = [], ids = [];
    list.forEach(raw => {
      const x = cleanEvent_(raw, now);
      if (!x) return;
      ids.push(x.id);                  /* đã nhận (kể cả trùng) → trang học viên đánh dấu là đã gửi */
      if (seen.has(x.id)) return;
      seen.add(x.id);
      fresh.push(x);
    });
    if (fresh.length) {
      const rows = fresh.map(x => [x.id, now, x.at, x.key, x.name, x.device, x.type, x.lesson, x.unit, x.kind,
                                   x.section, x.n, x.m, x.done, x.revealed]);
      ev.getRange(ev.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
      upsertStudents_(fresh);
      upsertProgress_(fresh);
      upsertLessonMeta_(fresh);
    }
    return { ok: true, accepted: fresh.length, ids: ids };
  } finally {
    lock.releaseLock();
  }
}

function cleanEvent_(r, now) {
  if (!r || typeof r !== 'object') return null;
  const id = str_(r.id, 80), name = str_(r.name, 60), type = str_(r.type, 20);
  if (!id || name.length < 2 || EVENT_TYPES.indexOf(type) < 0) return null;
  let at = new Date(r.at);
  if (isNaN(at.getTime()) || at.getTime() > now.getTime() + 864e5) at = now;
  const kind = KINDS.indexOf(r.kind) >= 0 ? r.kind : '';
  return {
    id: id, at: at, name: name, key: studentKey_(name), device: str_(r.student, 40), type: type,
    lesson: str_(r.lesson, 80), unit: str_(r.unit, 40), kind: kind, section: str_(r.section, 120),
    label: str_(r.label, 120), total: num_(r.total),
    n: num_(r.n), m: num_(r.m), done: num_(r.done), revealed: r.revealed === true
  };
}

function upsertStudents_(events) {
  const sh = sheet_(SH.students);
  const t = table_(sh);
  const idx = {};
  t.rows.forEach((r, i) => { idx[r[0]] = i; });
  events.forEach(x => {
    let i = idx[x.key];
    if (i == null) {
      t.rows.push([x.key, x.name, x.at, x.at, x.device, 0]);
      i = idx[x.key] = t.rows.length - 1;
    }
    const r = t.rows[i];
    r[1] = x.name;
    if (!(r[2] instanceof Date) || x.at < r[2]) r[2] = x.at;
    if (!(r[3] instanceof Date) || x.at > r[3]) r[3] = x.at;
    const devs = String(r[4] || '').split(',').filter(Boolean);
    if (x.device && devs.indexOf(x.device) < 0) devs.push(x.device);
    r[4] = devs.slice(-10).join(',');
    r[5] = (Number(r[5]) || 0) + 1;
  });
  write_(sh, t);
}

function upsertProgress_(events) {
  const results = events.filter(x => x.type === 'result' && x.lesson && x.unit && x.m > 0);
  if (!results.length) return;
  const sh = sheet_(SH.progress);
  const t = table_(sh);
  const idx = {};
  t.rows.forEach((r, i) => { idx[r[0] + '|' + r[2] + '|' + r[3]] = i; });
  results.sort((a, b) => a.at - b.at).forEach(x => {
    const k = x.key + '|' + x.lesson + '|' + x.unit;
    let i = idx[k];
    if (i == null) {
      t.rows.push([x.key, x.name, x.lesson, x.unit, x.kind, x.label, '', '', '', '', 0, 0, false, false, x.at]);
      i = idx[k] = t.rows.length - 1;
    }
    const r = t.rows[i];
    r[1] = x.name; r[4] = x.kind || r[4]; r[5] = x.label || r[5];
    r[8] = x.n; r[9] = x.m; r[14] = x.at;
    if (!x.revealed) {
      r[11] = (Number(r[11]) || 0) + 1;
      const bn = Number(r[6]), bm = Number(r[7]);
      if (r[7] === '' || !bm || x.n / x.m > bn / bm) { r[6] = x.n; r[7] = x.m; }
      if (x.done != null && x.done !== '') r[10] = Math.max(Number(r[10]) || 0, x.done);
    } else {
      r[12] = true;
    }
    const attempts = Number(r[11]) || 0;
    r[13] = attempts > 0 && (r[4] !== 'review' || (Number(r[10]) || 0) >= x.m);
  });
  write_(sh, t);
}

function upsertLessonMeta_(events) {
  const metas = events.filter(x => x.lesson && (x.type === 'lesson_meta' || x.type === 'result'));
  if (!metas.length) return;
  const sh = sheet_(SH.lessons);
  const t = table_(sh);
  const idx = {};
  t.rows.forEach((r, i) => { idx[r[0]] = i; });
  let changed = false;
  metas.forEach(x => {
    let i = idx[x.lesson];
    if (i == null) {
      t.rows.push([x.lesson, true, 'soon', '', 0, new Date()]);
      i = idx[x.lesson] = t.rows.length - 1; changed = true;
    }
    if (x.type === 'lesson_meta' && x.total > 0 && x.total !== Number(t.rows[i][4])) {
      t.rows[i][4] = x.total; changed = true;
    }
  });
  if (changed) write_(sh, t);
}

/* ================= cấu hình công khai ================= */
function lessonsPublic_() {
  const t = table_(sheet_(SH.lessons));
  return t.rows.filter(r => r[0]).map(r => ({
    lesson: String(r[0]),
    open: bool_(r[1], true),
    homework: { status: HW_STATUS.indexOf(String(r[2])) >= 0 ? String(r[2]) : 'soon', path: String(r[3] || '') || null },
    total: Number(r[4]) || 0
  }));
}

/* ================= admin ================= */
function requireAdmin_(body) {
  const key = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');
  if (!key) return { ok: false, error: 'not_setup' };
  if (typeof body.key !== 'string' || body.key !== key) {
    Utilities.sleep(800);
    return { ok: false, error: 'wrong_password' };
  }
  return null;
}

function adminSummary_() {
  const st = table_(sheet_(SH.students));
  const pr = table_(sheet_(SH.progress));
  const ev = sheet_(SH.events);
  const last = ev.getLastRow();
  const n = Math.min(40, Math.max(0, last - 1));
  const recent = n ? ev.getRange(last - n + 1, 1, n, HEAD.Events.length).getValues().reverse() : [];
  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    lessons: lessonsPublic_(),
    students: st.rows.filter(r => r[0]).map(r => ({
      key: String(r[0]), name: String(r[1]), firstSeen: iso_(r[2]), lastSeen: iso_(r[3]),
      devices: String(r[4] || '').split(',').filter(Boolean).length, events: Number(r[5]) || 0
    })),
    progress: pr.rows.filter(r => r[0]).map(r => ({
      key: String(r[0]), lesson: String(r[2]), unit: String(r[3]), kind: String(r[4]), label: String(r[5]),
      bestN: numOrNull_(r[6]), bestM: numOrNull_(r[7]), lastN: numOrNull_(r[8]), lastM: numOrNull_(r[9]),
      maxDone: Number(r[10]) || 0, attempts: Number(r[11]) || 0, revealed: bool_(r[12], false),
      complete: bool_(r[13], false), updatedAt: iso_(r[14])
    })),
    recent: recent.map(r => ({
      at: iso_(r[2]), name: String(r[4]), type: String(r[6]), lesson: String(r[7]), unit: String(r[8]),
      section: String(r[10]), n: numOrNull_(r[11]), m: numOrNull_(r[12]), revealed: bool_(r[14], false)
    }))
  };
}

function adminSetLesson_(body) {
  const lesson = str_(body.lesson, 80);
  if (!lesson) return { ok: false, error: 'missing_lesson' };
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const sh = sheet_(SH.lessons);
    const t = table_(sh);
    let r = t.rows.find(x => x[0] === lesson);
    if (!r) { r = [lesson, true, 'soon', '', 0, new Date()]; t.rows.push(r); }
    if (typeof body.open === 'boolean') r[1] = body.open;
    if (HW_STATUS.indexOf(body.homeworkStatus) >= 0) r[2] = body.homeworkStatus;
    if (typeof body.homeworkPath === 'string') r[3] = str_(body.homeworkPath, 300);
    r[5] = new Date();
    write_(sh, t);
    return { ok: true, lessons: lessonsPublic_() };
  } finally {
    lock.releaseLock();
  }
}

/* ================= tiện ích ================= */
function book_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function sheet_(name) {
  const ss = book_();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, HEAD[name].length).setValues([HEAD[name]]);
    sh.setFrozenRows(1);
  }
  return sh;
}
function table_(sh) {
  const w = HEAD[sh.getName()].length, last = sh.getLastRow();
  return { width: w, count: Math.max(0, last - 1), rows: last >= 2 ? sh.getRange(2, 1, last - 1, w).getValues() : [] };
}
function write_(sh, t) {
  if (!t.rows.length) return;
  sh.getRange(2, 1, t.rows.length, t.width).setValues(t.rows);
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function str_(v, max) { return v == null ? '' : String(v).replace(/\s+/g, ' ').trim().slice(0, max); }
function num_(v) { const n = Number(v); return v === '' || v == null || !isFinite(n) ? '' : n; }
function numOrNull_(v) { return v === '' || v == null || !isFinite(Number(v)) ? null : Number(v); }
function bool_(v, dflt) { if (v === true || v === false) return v; const s = String(v).trim().toUpperCase(); return s === 'TRUE' ? true : s === 'FALSE' ? false : dflt; }
function iso_(v) { return v instanceof Date ? v.toISOString() : (v ? String(v) : null); }
function studentKey_(name) { return String(name).normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase(); }
