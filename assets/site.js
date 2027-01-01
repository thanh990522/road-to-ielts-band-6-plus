/* Road to IELTS 6.0+ · vẽ thư viện từ data/lessons.js */
(function(){
  const L = (window.LESSONS || []).slice().sort((a,b)=>a.n-b.n);
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fold = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
  const pad = n => String(n).padStart(2,'0');

  const ICON = {
    l:'<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    r:'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    w:'<path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    s:'<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
    v:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    check:'<path d="M20 6 9 17l-5-5"/>',
    clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    map:'<path d="M9 18l-6 3V6l6-3 6 3 6-3v15l-6 3-6-3zM9 3v15M15 6v15"/>',
    arrow:'<path d="M5 12h14M12 5l7 7-7 7"/>',
    down:'<path d="m6 9 6 6 6-6"/>'
  };
  const svg = (k,cls='i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
  const STATUS = {
    published:{t:'Đã có', ic:'check'},
    coming:{t:'Sắp cập nhật', ic:'clock'},
    planned:{t:'Trong lộ trình', ic:'map'}
  };
  ICON.hw = '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>';
  ICON.copy = '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>';
  const HW_TXT = { open:'Đang mở', closed:'Đã đóng', soon:'Sắp có' };
  const hwButton = (x, cls) => {
    const st = (window.RTI ? RTI.lessonState(x).homework.status : (x.homework && x.homework.status)) || 'soon';
    return `<a class="${cls} hw-${st}" href="homework/?lesson=${encodeURIComponent(x.slug)}">${svg('hw')}Homework<small>${HW_TXT[st] || HW_TXT.soon}</small></a>`;
  };
  ICON.lock = '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>';
  const lockChip = `<span class="chip st-locked"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON.lock}</svg>Tạm khoá</span>`;
  const statusChip = st => `<span class="chip st-${st}">${svg(STATUS[st].ic)}${STATUS[st].t}</span>`;
  const strip = s => s.replace(/^(P\d|Part \d)\s+/,'');

  /* ---------- hero numbers ---------- */
  const pub = L.filter(x=>x.status==='published');
  $('#pubCount').textContent = pub.length;
  $('#totalCount').textContent = L.length;
  const bar = $('#progress');
  bar.setAttribute('aria-valuemax', L.length);
  bar.setAttribute('aria-valuenow', pub.length);
  requestAnimationFrame(()=>{ bar.firstElementChild.style.width = (L.length ? pub.length/L.length*100 : 0) + '%'; });

  /* ---------- featured: newest published lesson ---------- */
  const latest = pub.slice().sort((a,b)=>String(b.publishedAt||'').localeCompare(String(a.publishedAt||'')) || b.n-a.n)[0];
  const isOpen = x => !window.RTI || RTI.lessonState(x).open;
  function renderFeatured(){
  if(latest){
    $('#heroCta').href = latest.path;
    const mod = (k,name,detail) => `<li><span class="ic t-${k}">${svg(k)}</span><div><b>${name}</b><span>${esc(detail)}</span></div></li>`;
    $('#featured').innerHTML = `
    <article class="feature">
      <div class="feature-main">
        <div class="feature-top">
          <span class="num">${pad(latest.n)}</span>
          ${isOpen(latest) ? statusChip('published') : lockChip}
          <span class="chip freq">${esc(latest.freqVi)}</span>
        </div>
        <h3>${esc(latest.topic)}</h3>
        <p class="vi">${esc(latest.vi)}</p>
        <div class="gram"><b>Trọng tâm ngữ pháp</b>${esc(latest.grammar)}</div>
        <p class="muted">${latest.questions} câu hỏi · ${esc(latest.review)} · ${latest.audio==='mp3' ? 'có audio mp3 cho cả 4 part Listening.' : 'Listening chưa có file mp3: trình duyệt đọc transcript bằng giọng máy.'}</p>
        <div class="prog" data-prog="${esc(latest.slug)}"></div>
        <div class="feature-cta">
          <a class="btn btn-primary" href="${esc(latest.path)}">Vào học bài ${latest.n} ${svg('arrow')}</a>
          ${hwButton(latest, 'btn btn-hw')}
        </div>
      </div>
      <div class="feature-side">
        <h4>Trong bài này</h4>
        <ul class="mods">
          ${mod('l','Listening · 4 parts', latest.listening.map(strip).join(' · '))}
          ${mod('r','Reading · 3 passages', latest.reading.map(strip).join(' · '))}
          ${mod('w','Writing · 2 tasks', latest.writing.join(' · '))}
          ${mod('s','Speaking · 3 parts', latest.speaking.map(strip).join(' · '))}
          ${mod('v','Review', latest.review)}
        </ul>
      </div>
    </article>`;
  } else {
    $('#latest').hidden = true;
  }
  }
  renderFeatured();

  /* ---------- library ---------- */
  let filter = 'all', query = '';
  const hay = L.map(x => fold([x.topic,x.vi,x.grammar,x.freq,x.freqVi,...x.listening,...x.reading,...x.speaking,...x.writing].join(' | ')));

  function hl(text){
    const t = esc(text);
    if(!query) return t;
    /* tìm vị trí trên chuỗi đã bỏ dấu rồi tô đúng đoạn tương ứng của chuỗi gốc */
    const f = fold(text), q = fold(query), out = [];
    let i = 0, from = 0;
    while(q && (i = f.indexOf(q, from)) > -1){ out.push([i, i+q.length]); from = i + q.length; }
    if(!out.length) return t;
    let res = '', last = 0;
    for(const [a,b] of out){ res += esc(text.slice(last,a)) + '<mark class="q">' + esc(text.slice(a,b)) + '</mark>'; last = b; }
    return res + esc(text.slice(last));
  }

  function card(x){
    const isPub = x.status === 'published';
    const title = isPub ? `<a href="${esc(x.path)}">${hl(x.topic)}</a>` : hl(x.topic);
    const list = (k,name,arr) => `<div><h4 class="t-${k}" style="background:none">${name}</h4><ul>${arr.map(a=>`<li>${hl(a)}</li>`).join('')}</ul></div>`;
    return `<article class="card ${isPub?'is-pub':''}">
      <div class="card-top">
        <span class="num" aria-label="Buổi ${x.n}">${pad(x.n)}</span>
        ${isPub && !isOpen(x) ? lockChip : statusChip(x.status)}
        <span class="chip freq">${esc(x.freqVi)}</span>
      </div>
      <h3>${title}</h3>
      <p class="vi">${hl(x.vi)}</p>
      <p class="g"><b>Ngữ pháp</b>${hl(x.grammar)}</p>
      <div class="minis" aria-label="Các kỹ năng">
        <span class="t-l">Listening</span><span class="t-r">Reading</span><span class="t-w">Writing</span><span class="t-s">Speaking</span><span class="t-v">Review</span>
      </div>
      <details class="more">
        <summary>${isPub ? 'Nội dung bài' : 'Nội dung dự kiến'} ${svg('down')}</summary>
        <div class="parts">
          ${list('l','Listening',x.listening)}
          ${list('r','Reading',x.reading)}
          ${list('w','Writing',x.writing)}
          ${list('s','Speaking',x.speaking)}
        </div>
      </details>
      ${isPub ? `<div class="prog" data-prog="${esc(x.slug)}"></div>
      <div class="card-foot"><span class="go">Vào học ${svg('arrow')}</span>${hwButton(x, 'hw-sm')}</div>` : ''}
    </article>`;
  }

  function render(){
    const q = fold(query.trim());
    const rows = L.filter((x,i) => (filter==='all' || x.status===filter) && (!q || hay[i].includes(q)));
    $('#grid').innerHTML = rows.map(card).join('');
    $('#empty').hidden = rows.length > 0;
    const counts = {published:0,coming:0,planned:0}; L.forEach(x=>counts[x.status]++);
    $('#count').textContent = `Hiển thị ${rows.length}/${L.length} chủ đề · ${counts.published} đã có · ${counts.coming} sắp cập nhật · ${counts.planned} trong lộ trình`;
    /* khi đang tìm, mở sẵn phần nội dung để thấy chỗ khớp */
    if(q) document.querySelectorAll('#grid details.more').forEach(d=>{ if(d.querySelector('mark.q')) d.open = true; });
    paintProgress();
  }

  /* ---------- học viên & tiến độ ---------- */
  const R = window.RTI;
  const fmt = iso => iso ? new Date(iso).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}) : '—';
  function scoreList(L, kind, skill){
    if(!L || !L.labels) return '<span class="muted">—</span>';
    const items = L.labels.filter(l => l[2]===kind && (!skill || l[3]===skill));
    if(!items.length) return '<span class="muted">—</span>';
    return items.map(([id,label]) => {
      const u = L.units[id]; const short = label.replace(/^(Listening|Reading) /,'').replace(/ · Test$/,'').replace(/^Review · /,'');
      if(!u) return `<span class="sc sc-none" title="${esc(label)}">${esc(short)}: —</span>`;
      if(kind==='review'){ const l = u.last||{}; return `<span class="sc ${u.complete?'sc-ok':'sc-part'}" title="${esc(label)}">${esc(short)}: ${l.n??0}/${l.m??'?'}${u.complete?'':` (${l.done??0} câu)`}${u.revealed?' · xem đáp án':''}</span>`; }
      if(!u.best) return `<span class="sc sc-part" title="${esc(label)}">${esc(short)}: xem đáp án</span>`;
      return `<span class="sc sc-ok" title="${esc(label)} · ${u.attempts} lần">${esc(short)}: ${u.best.n}/${u.best.m}</span>`;
    }).join('');
  }
  function paintProgress(){
    const s = R && R.student();
    $('#whoName').textContent = s ? s.name : 'Nhập tên';
    $('#meName').textContent = s ? s.name : 'bạn';
    document.querySelectorAll('[data-prog]').forEach(el => {
      const sm = R ? R.summary(el.dataset.prog) : null;
      if(!s || !sm || !sm.started){ el.innerHTML = '<span class="prog-t">Chưa bắt đầu</span><span class="prog-bar"><i style="width:0"></i></span>'; return; }
      el.innerHTML = `<span class="prog-t"><b>${sm.pct}%</b> · đã làm ${sm.done}/${sm.total} mục</span><span class="prog-bar"><i style="width:${sm.pct}%"></i></span>`;
    });
    const body = $('#meBody');
    if(!s){ body.innerHTML = '<p class="empty">Nhập tên để bắt đầu lưu tiến độ.</p>'; return; }
    const rows = pub.map(x => ({ x, sm: R.summary(x.slug) }));
    const started = rows.filter(r => r.sm.started);
    const allUnits = rows.reduce((a,r)=>a+r.sm.total,0), allDone = rows.reduce((a,r)=>a+r.sm.done,0);
    body.innerHTML = `
      <div class="me-stats">
        <div><b>${started.length}/${pub.length}</b><span>bài đã bắt đầu</span></div>
        <div><b>${allDone}${allUnits?'/'+allUnits:''}</b><span>mục đã làm</span></div>
        <div><b>${rows.filter(r=>r.sm.total && r.sm.done>=r.sm.total).length}</b><span>bài đã hoàn thành</span></div>
      </div>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th scope="col">Bài</th><th scope="col">Tiến độ</th><th scope="col">Listening · Test</th><th scope="col">Reading · Test</th><th scope="col">Review</th><th scope="col">Học gần nhất</th></tr></thead>
        <tbody>${rows.map(({x,sm}) => `<tr>
          <th scope="row"><a href="${esc(x.path)}">${pad(x.n)} · ${esc(x.topic)}</a></th>
          <td>${sm.started ? `<div class="mini-prog"><span class="prog-bar"><i style="width:${sm.pct}%"></i></span><b>${sm.pct}%</b></div><small class="muted">${sm.done}/${sm.total} mục</small>` : '<span class="muted">Chưa bắt đầu</span>'}</td>
          <td><div class="scs">${scoreList(sm.L,'test','Listening')}</div></td>
          <td><div class="scs">${scoreList(sm.L,'test','Reading')}</div></td>
          <td><div class="scs">${scoreList(sm.L,'review')}</div></td>
          <td class="nowrap">${sm.started ? fmt(sm.lastSeen) : '—'}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
  }
  function reportText(){
    const s = R.student(); if(!s) return '';
    const lines = [`Báo cáo tiến độ IELTS · ${s.name}`, `Ngày: ${new Date().toLocaleString('vi-VN')}`, ''];
    pub.forEach(x => {
      const sm = R.summary(x.slug), L = sm.L;
      lines.push(`Bài ${x.n} · ${x.topic}: ${sm.started ? `${sm.pct}% (${sm.done}/${sm.total} mục)` : 'chưa bắt đầu'}`);
      if(L && L.labels) L.labels.forEach(([id,label,kind]) => {
        const u = L.units[id]; if(!u) return;
        let t = kind==='review' ? `${u.last.n}/${u.last.m} đúng, đã làm ${u.last.done}/${u.last.m}` : (u.best ? `${u.best.n}/${u.best.m} (${u.attempts} lần)` : 'chỉ xem đáp án');
        if(u.revealed && kind==='review') t += ', có xem đáp án';
        lines.push(`  - ${label}: ${t}`);
      });
    });
    return lines.join('\n');
  }
  $('#copyReport').addEventListener('click', async e => {
    const b = e.currentTarget, txt = reportText(), old = b.innerHTML;
    try{ await navigator.clipboard.writeText(txt); b.innerHTML = svg('check') + 'Đã sao chép'; }
    catch(_){ prompt('Sao chép báo cáo dưới đây:', txt); }
    setTimeout(()=>{ b.innerHTML = old; }, 1800);
  });
  const switchUser = () => R.requireName({ force:true });
  $('#whoBtn').addEventListener('click', switchUser);
  $('#switchBtn').addEventListener('click', switchUser);
  if(R){
    R.onChange(paintProgress); R.requireName();
    /* đọc đóng/mở bài và homework từ Google Sheet (nếu đã cấu hình) rồi vẽ lại */
    R.loadConfig().then(cfg => { if(cfg){ renderFeatured(); render(); } });
    paintSync(); R.onChange(paintSync);
  }
  function paintSync(){
    const el = $('#syncState'); if(!el || !R) return;
    if(!R.endpoint){ el.textContent = 'Lưu trên trình duyệt của máy này.'; return; }
    const i = R.syncInfo();
    const t = i.at ? new Date(i.at).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'}) : '';
    el.textContent = i.state === 'error' ? `Chưa gửi được lên máy chủ (${i.pending} mục đang chờ), sẽ thử lại.`
      : i.state === 'sending' ? 'Đang đồng bộ với giáo viên…'
      : i.pending ? `${i.pending} mục đang chờ gửi.` : `Đã đồng bộ với giáo viên${t ? ' lúc ' + t : ''}.`;
    el.dataset.state = i.state;
  }

  document.querySelectorAll('#filters button').forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.f;
    document.querySelectorAll('#filters button').forEach(o => o.setAttribute('aria-pressed', String(o===b)));
    render();
  }));
  let tm; $('#q').addEventListener('input', e => { clearTimeout(tm); tm = setTimeout(()=>{ query = e.target.value; render(); }, 120); });
  render();

  /* ---------- theme ---------- */
  $('#themeBtn').addEventListener('click', () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try{ localStorage.setItem('rti-theme', root.dataset.theme); }catch(_){}
  });
})();
