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
  if(latest){
    $('#heroCta').href = latest.path;
    const mod = (k,name,detail) => `<li><span class="ic t-${k}">${svg(k)}</span><div><b>${name}</b><span>${esc(detail)}</span></div></li>`;
    $('#featured').innerHTML = `
    <article class="feature">
      <div class="feature-main">
        <div class="feature-top">
          <span class="num">${pad(latest.n)}</span>
          ${statusChip('published')}
          <span class="chip freq">${esc(latest.freqVi)}</span>
        </div>
        <h3>${esc(latest.topic)}</h3>
        <p class="vi">${esc(latest.vi)}</p>
        <div class="gram"><b>Trọng tâm ngữ pháp</b>${esc(latest.grammar)}</div>
        <p class="muted">${latest.questions} câu hỏi · ${esc(latest.review)} · có audio mp3 cho cả 4 part Listening.</p>
        <a class="btn btn-primary" href="${esc(latest.path)}">Vào học bài ${latest.n} ${svg('arrow')}</a>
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
        ${statusChip(x.status)}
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
      ${isPub ? `<div class="card-foot"><span class="go">Vào học ${svg('arrow')}</span></div>` : ''}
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
