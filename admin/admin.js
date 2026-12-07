/* Road to IELTS 6.0+ · trang Admin: đọc kết quả từ Google Sheet (Apps Script) và đóng/mở bài, homework. */
(function(){
  const EP = String((window.RTI_CONFIG && window.RTI_CONFIG.endpoint) || '').trim();
  const LESSONS = (window.LESSONS || []).slice().sort((a,b)=>a.n-b.n);
  const KEY_STORE = 'rti-admin-key';
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pad = n => String(n).padStart(2,'0');
  const fmt = iso => iso ? new Date(iso).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}) : '—';
  const ago = iso => {
    if(!iso) return '—';
    const m = Math.round((Date.now() - new Date(iso).getTime())/60000);
    if(m < 1) return 'vừa xong'; if(m < 60) return m + ' phút trước';
    const h = Math.round(m/60); if(h < 24) return h + ' giờ trước';
    const d = Math.round(h/24); return d < 31 ? d + ' ngày trước' : fmt(iso);
  };
  const fold = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();

  let key = sessionStorage.getItem(KEY_STORE) || '';
  let data = null;
  let sort = { col:'name', dir:1 };

  async function call(action, extra){
    const res = await fetch(EP, { method:'POST', headers:{ 'Content-Type':'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action, key }, extra || {})) });
    return res.json();
  }

  /* ---------- màn hình ---------- */
  function show(id){
    ['noEndpoint','loginBox','dash'].forEach(x => $('#'+x).hidden = x !== id);
    $('#logoutBtn').hidden = id !== 'dash';
  }
  if(!EP){ show('noEndpoint'); return; }

  $('#loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    const pw = $('#pw').value;
    if(!pw){ $('#loginErr').textContent = 'Vui lòng nhập mật khẩu.'; return; }
    key = pw; $('#loginBtn').disabled = true; $('#loginErr').textContent = 'Đang kiểm tra…';
    const ok = await load();
    $('#loginBtn').disabled = false;
    if(ok){ sessionStorage.setItem(KEY_STORE, key); $('#loginErr').textContent = ''; }
  });
  $('#logoutBtn').onclick = () => { sessionStorage.removeItem(KEY_STORE); key = ''; data = null; $('#pw').value = ''; show('loginBox'); };
  $('#refreshBtn').onclick = () => load();

  async function load(){
    const btn = $('#refreshBtn'); btn.disabled = true;
    try{
      const j = await call('admin.summary');
      if(!j.ok){
        const msg = j.error === 'wrong_password' ? 'Sai mật khẩu.' : j.error === 'not_setup' ? 'Apps Script chưa chạy setup().' : 'Lỗi máy chủ: ' + j.error;
        sessionStorage.removeItem(KEY_STORE); show('loginBox'); $('#loginErr').textContent = msg; return false;
      }
      data = j; build(); show('dash'); return true;
    }catch(err){
      show(key ? 'loginBox' : 'loginBox');
      $('#loginErr').textContent = 'Không kết nối được máy chủ. Kiểm tra URL trong data/config.js và quyền truy cập của Web app.';
      return false;
    }finally{ btn.disabled = false; }
  }

  /* ---------- tổng hợp dữ liệu ---------- */
  let model = null;
  function build(){
    const serverLessons = Object.fromEntries((data.lessons||[]).map(l => [l.lesson, l]));
    /* bài hiển thị: bài đã xuất bản + bài máy chủ có dữ liệu */
    const slugs = new Set(LESSONS.filter(x => x.status === 'published').map(x => x.slug));
    (data.progress||[]).forEach(p => slugs.add(p.lesson));
    const lessonList = [...slugs].map(slug => {
      const info = LESSONS.find(x => x.slug === slug);
      const units = new Set((data.progress||[]).filter(p => p.lesson === slug).map(p => p.unit));
      const total = Math.max((serverLessons[slug] && serverLessons[slug].total) || 0, units.size);
      return { slug, info, n: info ? info.n : 99, title: info ? `${pad(info.n)} · ${info.topic}` : slug, total, server: serverLessons[slug] || null };
    }).sort((a,b) => a.n - b.n);

    const students = (data.students||[]).map(s => {
      const prog = (data.progress||[]).filter(p => p.key === s.key);
      const per = {};
      lessonList.forEach(l => {
        const ps = prog.filter(p => p.lesson === l.slug);
        const done = ps.filter(p => p.complete).length;
        per[l.slug] = { done, total: l.total, pct: l.total ? Math.round(done / l.total * 100) : 0, started: ps.length > 0, units: ps };
      });
      const tests = prog.filter(p => p.kind === 'test' && p.bestM);
      const tN = tests.reduce((a,p)=>a+p.bestN,0), tM = tests.reduce((a,p)=>a+p.bestM,0);
      const doneAll = prog.filter(p => p.complete).length;
      const totalAll = lessonList.reduce((a,l)=>a+l.total,0);
      return Object.assign({}, s, { per, testPct: tM ? Math.round(tN/tM*100) : null, testN:tN, testM:tM, testCount: tests.length, done: doneAll, pct: totalAll ? Math.round(doneAll/totalAll*100) : 0 });
    });
    model = { lessons: lessonList, students };
    $('#genAt').textContent = `Cập nhật lúc ${fmt(data.generatedAt)} · ${students.length} học viên`;
    kpis(); overview(); lessonsTable(); activity();
  }

  function kpis(){
    const S = model.students, week = Date.now() - 7*864e5;
    const active = S.filter(s => s.lastSeen && new Date(s.lastSeen).getTime() >= week).length;
    const avg = S.length ? Math.round(S.reduce((a,s)=>a+s.pct,0)/S.length) : 0;
    const tests = S.reduce((a,s)=>a+s.testCount,0);
    const tN = S.reduce((a,s)=>a+s.testN,0), tM = S.reduce((a,s)=>a+s.testM,0);
    $('#kpis').innerHTML = [
      [S.length, 'học viên'],
      [active, 'hoạt động trong 7 ngày'],
      [avg + '%', 'hoàn thành trung bình'],
      [tests, 'bài test đã nộp'],
      [tM ? Math.round(tN/tM*100) + '%' : '—', 'điểm test trung bình']
    ].map(([b,t]) => `<div class="kpi"><b>${b}</b><span>${t}</span></div>`).join('');
  }

  /* ---------- tổng quan học viên ---------- */
  const level = p => p >= 100 ? 3 : p >= 50 ? 2 : p > 0 ? 1 : 0;
  function overview(){
    const q = fold($('#q').value.trim());
    let rows = model.students.filter(s => !q || fold(s.name).includes(q));
    const val = s => sort.col === 'name' ? fold(s.name) : sort.col === 'last' ? (s.lastSeen || '') : sort.col === 'test' ? (s.testPct ?? -1) : sort.col === 'pct' ? s.pct : (s.per[sort.col] ? s.per[sort.col].pct : 0);
    rows.sort((a,b) => (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * sort.dir);
    const th = (col, label) => `<th scope="col" class="sortable" data-sort="${esc(col)}" aria-sort="${sort.col===col ? (sort.dir>0?'ascending':'descending') : 'none'}">${label}</th>`;
    const head = `<thead><tr>${th('name','Học viên')}${model.lessons.map(l => th(l.slug, 'Bài ' + (l.info ? pad(l.info.n) : esc(l.slug)))).join('')}${th('pct','Tổng')}${th('test','Test TB')}${th('last','Hoạt động cuối')}</tr></thead>`;
    const cell = c => !c || !c.started ? `<td><div class="cell-pct lv0"><b>—</b><small>chưa học</small></div></td>`
      : `<td><div class="cell-pct lv${level(c.pct)}"><b>${c.pct}%</b><span class="prog-bar"><i style="width:${c.pct}%"></i></span><small>${c.done}/${c.total} mục</small></div></td>`;
    const body = rows.length ? rows.map(s => `<tr>
        <th scope="row"><button class="name-btn" type="button" data-key="${esc(s.key)}">${esc(s.name)}</button></th>
        ${model.lessons.map(l => cell(s.per[l.slug])).join('')}
        <td><b>${s.pct}%</b></td>
        <td>${s.testPct == null ? '<span class="muted">—</span>' : `<b>${s.testPct}%</b><br><small class="muted">${s.testN}/${s.testM} câu</small>`}</td>
        <td class="nowrap" title="${esc(fmt(s.lastSeen))}">${esc(ago(s.lastSeen))}</td>
      </tr>`).join('')
      : `<tr><td colspan="${model.lessons.length + 4}"><p class="empty">${model.students.length ? 'Không có học viên khớp.' : 'Chưa có học viên nào gửi dữ liệu.'}</p></td></tr>`;
    $('#ovTable').innerHTML = head + '<tbody>' + body + '</tbody>';
  }
  $('#q').addEventListener('input', () => model && overview());
  $('#ovTable').addEventListener('click', e => {
    const h = e.target.closest('th[data-sort]');
    if(h){ const c = h.dataset.sort; sort = { col:c, dir: sort.col === c ? -sort.dir : (c === 'name' ? 1 : -1) }; return overview(); }
    const b = e.target.closest('.name-btn'); if(b) detail(b.dataset.key);
  });

  /* ---------- chi tiết một học viên ---------- */
  function detail(k){
    const s = model.students.find(x => x.key === k); if(!s) return;
    $('#detailH').textContent = s.name;
    const kindTxt = { drill:'Từ vựng', test:'Test', review:'Review' };
    $('#detailBody').innerHTML = `<p class="muted">Lần đầu: ${esc(fmt(s.firstSeen))} · Hoạt động cuối: ${esc(fmt(s.lastSeen))} · ${s.devices} thiết bị · ${s.events} thao tác</p>` +
      model.lessons.map(l => {
        const c = s.per[l.slug];
        if(!c || !c.started) return `<h3>${esc(l.title)}</h3><p class="muted">Chưa học.</p>`;
        const order = { drill:0, test:1, review:2 }, skill = { lp:0, rp:1, wt:2, sp:3, review:4 };
        const rank = u => { const id = u.unit.split(':')[1] || '', m = /^([a-z]+)(\d+)$/.exec(id);
          return u.kind === 'review' ? 400 + (+id || 0) : m ? (skill[m[1]] ?? 5) * 100 + +m[2] : 590; };
        const units = c.units.slice().sort((a,b) => rank(a) - rank(b) || order[a.kind] - order[b.kind]);
        return `<h3>${esc(l.title)} · ${c.pct}% (${c.done}/${c.total} mục)</h3>
          <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mục</th><th>Loại</th><th>Cao nhất</th><th>Lần gần nhất</th><th>Số lần</th><th>Trạng thái</th><th>Thời gian</th></tr></thead><tbody>
          ${units.map(u => `<tr><td>${esc(u.label || u.unit)}</td><td>${kindTxt[u.kind] || esc(u.kind)}</td>
            <td>${u.bestM ? `<b>${u.bestN}/${u.bestM}</b>` : '—'}</td>
            <td>${u.lastM ? `${u.lastN}/${u.lastM}` : '—'}${u.kind==='review' ? `<br><small class="muted">đã làm ${u.maxDone}/${u.lastM || '?'}</small>` : ''}</td>
            <td>${u.attempts}</td>
            <td>${u.complete ? '<span class="pill on">Đã làm</span>' : '<span class="pill off">Chưa xong</span>'}${u.revealed ? '<br><small class="muted">có xem đáp án</small>' : ''}</td>
            <td class="nowrap">${esc(fmt(u.updatedAt))}</td></tr>`).join('')}
          </tbody></table></div>`;
      }).join('');
    $('#detail').showModal();
  }
  $('#detail').addEventListener('click', e => { if(e.target.id === 'detail' || e.target.closest('[data-close]')) $('#detail').close(); });

  /* ---------- đóng / mở bài & homework ---------- */
  function lessonsTable(){
    const rows = model.lessons.map(l => {
      const sv = l.server || { open:true, homework:{ status:'soon', path:null } };
      return `<tr data-slug="${esc(l.slug)}">
        <th scope="row">${esc(l.title)}</th>
        <td><label class="switch"><input type="checkbox" data-f="open" ${sv.open !== false ? 'checked' : ''}><span class="track"></span><span data-open-txt>${sv.open !== false ? 'Đang mở' : 'Đang khoá'}</span></label></td>
        <td><select data-f="hw" aria-label="Trạng thái homework">
          <option value="soon" ${sv.homework.status==='soon'?'selected':''}>Sắp có</option>
          <option value="open" ${sv.homework.status==='open'?'selected':''}>Đang mở</option>
          <option value="closed" ${sv.homework.status==='closed'?'selected':''}>Đã đóng</option></select></td>
        <td><input type="text" data-f="path" value="${esc(sv.homework.path || '')}" placeholder="lessons/…/homework/ hoặc https://…" aria-label="Link homework"></td>
        <td><button class="btn-sm" type="button" data-save>Lưu</button> <span class="save-state" aria-live="polite"></span></td>
      </tr>`;
    }).join('');
    $('#lsTable').innerHTML = `<thead><tr><th>Bài</th><th>Bài học</th><th>Homework</th><th>Link homework</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="5"><p class="empty">Chưa có bài nào.</p></td></tr>'}</tbody>`;
  }
  /* 'input' chạy ngay khi gõ / chọn, nên không làm bảng đổi bố cục đúng lúc bấm nút Lưu */
  $('#lsTable').addEventListener('input', e => {
    const cb = e.target.closest('[data-f="open"]');
    if(cb) cb.closest('tr').querySelector('[data-open-txt]').textContent = cb.checked ? 'Đang mở' : 'Đang khoá';
    const st = e.target.closest('tr') && e.target.closest('tr').querySelector('.save-state');
    if(st){ st.textContent = 'Chưa lưu'; st.className = 'save-state'; }
  });
  $('#lsTable').addEventListener('click', async e => {
    const b = e.target.closest('[data-save]'); if(!b) return;
    const tr = b.closest('tr'), st = $('.save-state', tr);
    const status = $('[data-f="hw"]', tr).value, path = $('[data-f="path"]', tr).value.trim();
    if(status === 'open' && !path){ st.textContent = 'Cần link homework khi mở'; st.className = 'save-state err'; return; }
    b.disabled = true; st.textContent = 'Đang lưu…'; st.className = 'save-state';
    try{
      const j = await call('admin.setLesson', { lesson: tr.dataset.slug, open: $('[data-f="open"]', tr).checked, homeworkStatus: status, homeworkPath: path });
      if(!j.ok) throw new Error(j.error);
      data.lessons = j.lessons;
      const l = model.lessons.find(x => x.slug === tr.dataset.slug);
      if(l) l.server = j.lessons.find(x => x.lesson === l.slug) || l.server;
      st.textContent = 'Đã lưu ✓'; st.className = 'save-state ok';
    }catch(err){ st.textContent = 'Lỗi: ' + err.message; st.className = 'save-state err'; }
    finally{ b.disabled = false; }
  });

  /* ---------- hoạt động gần đây ---------- */
  function activity(){
    const title = slug => { const l = LESSONS.find(x => x.slug === slug); return l ? 'bài ' + l.n : slug; };
    const txt = ev => {
      if(ev.type === 'sign_in') return `<b>${esc(ev.name)}</b> vào học`;
      if(ev.type === 'view') return `<b>${esc(ev.name)}</b> mở ${esc(title(ev.lesson))}${ev.section && ev.section !== 'open' ? ' · ' + esc(ev.section) : ''}`;
      if(ev.type === 'result') return `<b>${esc(ev.name)}</b> ${ev.revealed ? 'xem đáp án' : 'làm'} ${esc(ev.unit)} (${esc(title(ev.lesson))})${ev.m ? `: <b>${ev.n}/${ev.m}</b>` : ''}`;
      if(ev.type === 'lesson_meta') return `<b>${esc(ev.name)}</b> mở ${esc(title(ev.lesson))} lần đầu`;
      return esc(ev.type);
    };
    const list = data.recent || [];
    $('#activity').innerHTML = list.length ? list.map(ev => `<li><time datetime="${esc(ev.at)}" title="${esc(fmt(ev.at))}">${esc(ago(ev.at))}</time><span>${txt(ev)}</span></li>`).join('')
      : '<li><p class="empty">Chưa có hoạt động.</p></li>';
  }

  /* ---------- tab ---------- */
  $$('.adm-tabs button').forEach(b => b.addEventListener('click', () => {
    $$('.adm-tabs button').forEach(x => { const on = x === b; x.setAttribute('aria-selected', on); x.setAttribute('aria-pressed', on); });
    $$('.adm-pane').forEach(p => p.hidden = p.dataset.pane !== b.dataset.tab);
  }));

  /* ---------- CSV ---------- */
  $('#csvBtn').onclick = () => {
    if(!model) return;
    const q = v => '"' + String(v ?? '').replace(/"/g,'""') + '"';
    const head = ['Học viên', ...model.lessons.map(l => l.title + ' (%)'), 'Tổng (%)', 'Mục đã làm', 'Test TB (%)', 'Điểm test', 'Hoạt động cuối'];
    const rows = model.students.map(s => [s.name, ...model.lessons.map(l => s.per[l.slug] && s.per[l.slug].started ? s.per[l.slug].pct : ''), s.pct, s.done, s.testPct ?? '', s.testM ? `${s.testN}/${s.testM}` : '', fmt(s.lastSeen)]);
    const csv = '﻿' + [head, ...rows].map(r => r.map(q).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type:'text/csv;charset=utf-8' }));
    a.download = `ielts-tien-do-${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
  };

  /* ---------- khởi động ---------- */
  if(key){ show('dash'); load(); } else show('loginBox');
})();
