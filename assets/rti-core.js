/* Road to IELTS 6.0+ · lõi dùng chung: học viên, tiến độ, hộp nhập tên.
   Lưu trong localStorage của trình duyệt (khoá "rti-v1"), nên chỉ thấy trên máy đang dùng.
   Mỗi thao tác cũng được ghi vào hàng đợi "outbox" để sau này gửi lên máy chủ của admin
   (xem README · "Kết nối tài khoản admin"). */
(function(){
  const KEY = 'rti-v1';
  const OUTBOX_MAX = 500;
  const blank = () => ({ v:1, current:null, students:{}, progress:{}, outbox:[] });

  function load(){
    try{ const d = JSON.parse(localStorage.getItem(KEY)); if(d && d.v===1) return Object.assign(blank(), d); }catch(_){}
    return blank();
  }
  let db = load();
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(db)); }catch(_){} }
  /* trang khác (tab khác) ghi dữ liệu → cập nhật bản đang mở */
  addEventListener('storage', e => { if(e.key===KEY){ db = load(); emit(); } });

  const listeners = new Set();
  function emit(){ listeners.forEach(f => { try{ f(); }catch(_){} }); }

  const uid = () => 's_' + Date.now().toString(36) + Math.random().toString(36).slice(2,7);
  const now = () => new Date().toISOString();
  const clean = s => String(s||'').replace(/\s+/g,' ').trim().slice(0,60);

  function log(type, data){
    const s = RTI.student(); if(!s) return;
    db.outbox.push(Object.assign({ type, at: now(), student: s.id, name: s.name }, data));
    if(db.outbox.length > OUTBOX_MAX) db.outbox.splice(0, db.outbox.length - OUTBOX_MAX);
  }

  const RTI = window.RTI = {
    /* ---------- học viên ---------- */
    student(){ return db.current ? db.students[db.current] || null : null; },
    students(){ return Object.values(db.students).sort((a,b)=>a.name.localeCompare(b.name,'vi')); },
    signIn(name){
      name = clean(name); if(name.length < 2) return null;
      let s = Object.values(db.students).find(x => x.name.toLocaleLowerCase('vi') === name.toLocaleLowerCase('vi'));
      if(!s){ s = { id: uid(), name, createdAt: now() }; db.students[s.id] = s; }
      db.current = s.id; s.lastSeen = now();
      log('sign_in', {});
      save(); emit(); return s;
    },
    signOut(){ db.current = null; save(); emit(); },

    /* ---------- tiến độ của học viên đang dùng ---------- */
    lesson(slug){
      const s = RTI.student(); if(!s) return null;
      const p = db.progress[s.id] || (db.progress[s.id] = {});
      return p[slug] || (p[slug] = { total:0, units:{}, viewed:{}, firstSeen: now(), lastSeen: now() });
    },
    peek(slug, studentId){
      const id = studentId || db.current; const p = id && db.progress[id];
      return p && p[slug] || null;
    },
    setTotal(slug, total, labels){
      const L = RTI.lesson(slug); if(!L) return;
      L.total = total; if(labels) L.labels = labels; save();
    },
    view(slug, section){
      const L = RTI.lesson(slug); if(!L) return;
      const first = !L.viewed[section];
      L.viewed[section] = now(); L.lastSeen = now();
      if(first) log('view', { lesson: slug, section });
      save(); emit();
    },
    /* r = { n, m, revealed, done } ; kind = drill | test | review */
    record(slug, unit, kind, label, r){
      const L = RTI.lesson(slug); if(!L) return;
      const u = L.units[unit] || (L.units[unit] = { kind, label, attempts:0 });
      u.kind = kind; u.label = label;
      const a = { n:r.n, m:r.m, at: now() };
      if(r.done != null) a.done = r.done;
      if(r.revealed) a.revealed = true;
      u.last = a;
      const wasComplete = !!u.complete;
      if(!r.revealed){
        u.attempts++;
        if(!u.best || a.n/a.m > u.best.n/u.best.m) u.best = { n:a.n, m:a.m, at:a.at };
        if(r.done != null) u.maxDone = Math.max(u.maxDone||0, r.done);
      } else u.revealed = true;
      u.complete = RTI.isComplete(u);
      L.lastSeen = now();
      /* Review ghi điểm sau mỗi câu: chỉ đưa vào hàng đợi khi xong cả bộ hoặc bấm xem đáp án */
      if(kind !== 'review' || r.revealed || (u.complete && !wasComplete))
        log('result', { lesson: slug, unit, kind, n:a.n, m:a.m, done:a.done, revealed: !!r.revealed });
      save(); emit();
    },
    isComplete(u){
      if(!u || !u.attempts) return false;
      if(u.kind === 'review') return (u.maxDone||0) >= (u.last ? u.last.m : Infinity);
      return true; /* drill đã bấm Check / test đã Submit (chỉ bấm Show answers thì không tính) */
    },
    summary(slug, studentId){
      const L = RTI.peek(slug, studentId);
      if(!L) return { total:0, done:0, pct:0, started:false };
      const units = Object.values(L.units);
      const done = units.filter(u => u.complete).length;
      const total = Math.max(L.total || 0, units.length);
      return { total, done, pct: total ? Math.round(done/total*100) : 0, started: units.length>0 || Object.keys(L.viewed).length>0, lastSeen: L.lastSeen, L };
    },
    onChange(f){ listeners.add(f); return () => listeners.delete(f); },
    outbox(){ return db.outbox.slice(); },
    raw(){ return JSON.parse(JSON.stringify(db)); },

    /* ---------- hộp nhập tên ---------- */
    requireName(opts){
      opts = opts || {};
      if(RTI.student() && !opts.force) return Promise.resolve(RTI.student());
      return new Promise(resolve => showNameDialog(opts, resolve));
    }
  };

  /* ---------- giao diện hộp nhập tên (tự mang CSS, dùng được ở mọi trang) ---------- */
  const CSS = `
  .rti-dlg{border:0;padding:0;border-radius:20px;width:min(440px,calc(100% - 28px));background:var(--surface,#fff);color:var(--fg,#17292b);box-shadow:0 30px 80px -20px rgba(0,0,0,.45);font-family:var(--f-body,"Source Sans 3",system-ui,sans-serif)}
  .rti-dlg::backdrop{background:rgba(6,30,32,.55);backdrop-filter:blur(3px)}
  .rti-dlg form{padding:26px;display:flex;flex-direction:column;gap:14px;margin:0}
  .rti-dlg .rti-top{display:flex;gap:12px;align-items:center}
  .rti-dlg .rti-top span{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:var(--accent-soft,#e0f2f0);color:var(--accent,#0d7277);flex:none}
  .rti-dlg h2{margin:0;font-family:var(--f-head,"Lexend",sans-serif);font-size:21px;line-height:1.25}
  .rti-dlg p{margin:0;color:var(--muted,#557074);font-size:15px;line-height:1.5}
  .rti-dlg label{font-weight:700;font-size:14px}
  .rti-dlg input{width:100%;min-height:48px;border:1.5px solid var(--line,#d6e5e3);border-radius:12px;padding:0 14px;font:inherit;font-size:16px;background:var(--bg,#f3f8f7);color:inherit;margin-top:6px}
  .rti-dlg input:focus{outline:none;border-color:var(--accent,#0d7277);box-shadow:0 0 0 4px var(--accent-soft,#e0f2f0)}
  .rti-dlg .rti-err{color:var(--bad,#c2412f);font-size:14px;font-weight:600;min-height:1em}
  .rti-dlg .rti-known{display:flex;flex-wrap:wrap;gap:6px}
  .rti-dlg .rti-known button{border:1px solid var(--line,#d6e5e3);background:var(--surface,#fff);color:inherit;border-radius:999px;min-height:36px;padding:0 13px;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
  .rti-dlg .rti-known button:hover{border-color:var(--accent,#0d7277);color:var(--accent,#0d7277)}
  .rti-dlg .rti-row{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}
  .rti-dlg .rti-btn{min-height:46px;padding:0 20px;border-radius:12px;border:0;font-family:var(--f-head,"Lexend",sans-serif);font-weight:600;font-size:15px;cursor:pointer;background:var(--accent,#0d7277);color:#fff}
  .rti-dlg .rti-btn.ghost{background:transparent;color:var(--muted,#557074);border:1px solid var(--line,#d6e5e3)}
  .rti-dlg .rti-note{font-size:13px}
  :root[data-theme="dark"] .rti-dlg .rti-btn:not(.ghost){color:#062a2c}
  @media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .rti-dlg .rti-btn:not(.ghost){color:#062a2c}}`;
  function injectCss(){
    if(document.getElementById('rti-core-css')) return;
    const st = document.createElement('style'); st.id = 'rti-core-css'; st.textContent = CSS; document.head.appendChild(st);
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function showNameDialog(opts, resolve){
    injectCss();
    const others = RTI.students().filter(s => !RTI.student() || s.id !== RTI.student().id);
    const d = document.createElement('dialog');
    d.className = 'rti-dlg';
    d.setAttribute('aria-labelledby','rti-dlg-h');
    d.innerHTML = `<form method="dialog" novalidate>
      <div class="rti-top"><span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></span>
        <h2 id="rti-dlg-h">${opts.force ? 'Đổi học viên' : 'Chào bạn! Bạn tên là gì?'}</h2></div>
      <p>Nhập họ tên để lưu lại phần đã học và kết quả bài làm của bạn.</p>
      <div><label for="rti-name">Họ và tên</label>
        <input id="rti-name" name="name" autocomplete="name" maxlength="60" placeholder="Ví dụ: Nguyễn Minh Anh"></div>
      ${others.length ? `<div><p class="rti-note">Đã từng học trên máy này:</p><div class="rti-known">${others.map(s=>`<button type="button" data-name="${esc(s.name)}">${esc(s.name)}</button>`).join('')}</div></div>` : ''}
      <p class="rti-err" aria-live="polite"></p>
      <div class="rti-row">
        ${opts.force && RTI.student() ? '<button type="button" class="rti-btn ghost" data-cancel>Huỷ</button>' : ''}
        <button type="submit" class="rti-btn">Bắt đầu học</button>
      </div>
      <p class="rti-note">Tiến độ được lưu trên trình duyệt của máy này.</p>
    </form>`;
    document.body.appendChild(d);
    const input = d.querySelector('input'), err = d.querySelector('.rti-err');
    const done = s => { d.close(); d.remove(); resolve(s); };
    d.addEventListener('cancel', e => { if(!(opts.force && RTI.student())) e.preventDefault(); else done(RTI.student()); });
    d.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      const s = RTI.signIn(input.value);
      if(!s){ err.textContent = 'Vui lòng nhập tên (ít nhất 2 ký tự).'; input.focus(); return; }
      done(s);
    });
    d.querySelectorAll('[data-name]').forEach(b => b.onclick = () => done(RTI.signIn(b.dataset.name)));
    const c = d.querySelector('[data-cancel]'); if(c) c.onclick = () => done(RTI.student());
    d.showModal(); input.focus();
  }
})();
