/* Road to IELTS 6.0+ · gắn vào mỗi trang bài học.
   - hỏi tên học viên khi mở bài (nếu chưa có)
   - ghi nhận phần đã xem và kết quả: bài điền từ (Check), bài test (Submit), Review
   - thêm nút tên học viên, nút Homework và bảng "Tiến độ" vào trang bài
   Không sửa logic chấm điểm của bài: script chỉ đọc điểm bài đã hiển thị.
   Cách gắn (cuối thẻ <body> của bài):
     <script src="../../data/lessons.js"></script>
     <script src="../../data/config.js"></script>
     <script src="../../assets/rti-core.js"></script>
     <script src="../../assets/rti-lesson.js" data-root="../../"></script> */
(function(){
  const me = document.currentScript;
  const ROOT = (me && me.dataset.root) || '../../';
  const SLUG = (me && me.dataset.lesson) || (location.pathname.match(/lessons\/([^/]+)/) || [])[1] || 'unknown';
  const INFO = (window.LESSONS || []).find(x => x.slug === SLUG) || null;
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const later = f => setTimeout(f, 0);

  /* ---------- nhận diện các mục chấm điểm có trong bài ---------- */
  const SK = { lp:['Listening','Part'], rp:['Reading','Passage'], wt:['Writing','Task'], sp:['Speaking','Part'] };
  const part = id => { const m = /^([a-z]+)(\d+)$/.exec(id||''); return m && SK[m[1]] ? { skill: SK[m[1]][0], num:+m[2], label: `${SK[m[1]][0]} ${SK[m[1]][1]} ${m[2]}` } : { skill:'Khác', num:99, label:id }; };
  const UNITS = [];
  $$('[data-ex][data-kind="bank"]').forEach(b => { const p = part(b.dataset.ex); UNITS.push({ id:'drill:'+b.dataset.ex, kind:'drill', skill:p.skill, num:p.num, label:p.label+' · Từ vựng (điền từ)' }); });
  $$('[id^="pan-"]').filter(p => $('[data-submit]', p)).forEach(p => { const id = p.id.slice(4), q = part(id); UNITS.push({ id:'test:'+id, kind:'test', skill:q.skill, num:q.num, label:q.label+' · Test' }); });
  const reviewTabs = $$('#st-review button').map(b => b.textContent.trim());
  $$('#pane-review .side').forEach((s,i) => UNITS.push({ id:'review:'+i, kind:'review', skill:'Review', num:i, label:'Review · ' + (reviewTabs[i] || 'Set '+(i+1)) }));
  const ORDER = ['Listening','Reading','Writing','Speaking','Review','Khác'];
  UNITS.sort((a,b) => ORDER.indexOf(a.skill) - ORDER.indexOf(b.skill) || a.num - b.num || (a.kind==='test') - (b.kind==='test'));
  const LABEL = Object.fromEntries(UNITS.map(u => [u.id, u]));
  const parse = el => { const m = el && /(\d+)\s*\/\s*(\d+)/.exec(el.textContent); return m ? { n:+m[1], m:+m[2] } : null; };

  function syncTotal(){ RTI.setTotal(SLUG, UNITS.length, UNITS.map(u => [u.id, u.label, u.kind, u.skill])); }

  /* ---------- ghi nhận thao tác (pha capture: chạy trước code của bài) ---------- */
  document.addEventListener('click', e => {
    if(!RTI.student()) return;
    const t = e.target;
    let el;
    if((el = t.closest('#tabbar .tab'))) return RTI.view(SLUG, 'tab:' + el.dataset.t);
    if((el = t.closest('.subtabs button'))) return RTI.view(SLUG, el.closest('.subtabs').id.replace(/^st-/,'') + ':' + el.textContent.trim());
    if((el = t.closest('.steps button'))) return RTI.view(SLUG, 'step:' + el.closest('.steps').dataset.steps + ':' + el.textContent.trim().replace(/^\d+/,'').trim());
    if((el = t.closest('[data-blur] .cover'))){ const k = el.closest('[data-kp]'); return RTI.view(SLUG, 'model:' + (k ? k.dataset.kp.split(':')[0] : 'x')); }

    if((el = t.closest('[data-reveal]'))){
      const box = el.closest('[data-ex]'); if(box) box.dataset.rtiRev = '1';
      const side = el.closest('#pane-review .side');
      if(side && side.dataset.rtiRev !== '1'){ /* ghi điểm trước khi lộ đáp án */
        const i = $$('#pane-review .side').indexOf(side), u = LABEL['review:'+i], sc = $('[data-sc]', side), p = parse(sc), d = /(\d+)\s*done/.exec(sc.textContent);
        side.dataset.rtiRev = '1';
        if(u && p) RTI.record(SLUG, u.id, 'review', u.label, { n:p.n, m:p.m, done: d ? +d[1] : 0, revealed:true });
      }
      return;
    }
    if((el = t.closest('[data-reset]'))){ const b = el.closest('[data-ex]') || el.closest('#pane-review .side'); if(b) delete b.dataset.rtiRev; return; }
    if((el = t.closest('[data-check]'))){
      const box = el.closest('[data-ex]'); if(!box) return;
      return later(() => { const u = LABEL['drill:'+box.dataset.ex], p = parse($('[data-sc]', box)); if(u && p) RTI.record(SLUG, u.id, 'drill', u.label, { ...p, revealed: box.dataset.rtiRev === '1' }); });
    }
    if((el = t.closest('[data-submit]'))){
      const pan = el.closest('[id^="pan-"]'); if(!pan || el.disabled) return;
      return later(() => { const u = LABEL['test:'+pan.id.slice(4)], p = parse($('[data-score]', pan)); if(u && p) RTI.record(SLUG, u.id, 'test', u.label, p); });
    }
    if((el = t.closest('#pane-review .opt'))){
      const side = el.closest('.side'); if(!side || el.disabled || side.dataset.rtiRev === '1') return;
      return later(() => {
        const i = $$('#pane-review .side').indexOf(side), u = LABEL['review:'+i], sc = $('[data-sc]', side), p = parse(sc), d = /(\d+)\s*done/.exec(sc.textContent);
        if(u && p) RTI.record(SLUG, u.id, 'review', u.label, { ...p, done: d ? +d[1] : 0 });
      });
    }
  }, true);

  /* ---------- giao diện: nút tên, Homework, bảng tiến độ ---------- */
  const CSS = `
  .hero .tools{flex-wrap:wrap}
  .hero .tools>*,.rti-chip{white-space:nowrap}
  .rti-tools{display:inline-flex;gap:8px;align-items:center;flex-wrap:wrap}
  .rti-chip{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25);color:#fff;border-radius:999px;padding:5px 13px;font-weight:600;font-size:14px;cursor:pointer;text-decoration:none;font-family:inherit;line-height:1.4}
  .rti-chip:hover{background:rgba(255,255,255,.24)}
  .rti-chip svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
  .rti-chip.hw{background:var(--coral,#ff7a59);border-color:transparent;color:#2a120a}
  .rti-chip.hw:hover{filter:brightness(1.06)}
  .rti-chip.hw small{font-weight:700;font-size:11px;background:rgba(255,255,255,.55);border-radius:999px;padding:1px 7px;margin-left:2px}
  .rti-fab{position:fixed;right:18px;bottom:18px;z-index:60;display:flex;align-items:center;gap:10px;background:var(--surface,#fff);color:var(--fg,#17292b);border:1px solid var(--line,#d6e5e3);border-radius:999px;padding:6px 16px 6px 6px;box-shadow:0 12px 30px -10px rgba(0,0,0,.35);cursor:pointer;font:inherit;font-weight:700;font-size:14px}
  .rti-fab:hover{border-color:var(--accent,#0d7277)}
  .rti-ring{--p:0;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--accent,#0d7277) calc(var(--p)*1%),var(--line,#d6e5e3) 0)}
  .rti-ring i{width:30px;height:30px;border-radius:50%;background:var(--surface,#fff);display:grid;place-items:center;font-style:normal;font-size:11px;font-family:var(--f-head,sans-serif)}
  .rti-panel{border:0;padding:0;border-radius:18px;width:min(520px,calc(100% - 24px));max-height:min(80vh,720px);background:var(--surface,#fff);color:var(--fg,#17292b);box-shadow:0 30px 80px -20px rgba(0,0,0,.45)}
  .rti-panel::backdrop{background:rgba(6,30,32,.45)}
  .rti-panel .hd{position:sticky;top:0;background:var(--surface,#fff);padding:18px 20px 12px;border-bottom:1px solid var(--line,#d6e5e3);display:flex;gap:12px;align-items:center}
  .rti-panel .hd h2{font-size:18px;margin:0}
  .rti-panel .hd p{color:var(--muted,#557074);font-size:14px;margin:2px 0 0}
  .rti-panel .x{margin-left:auto;width:40px;height:40px;border-radius:10px;border:1px solid var(--line,#d6e5e3);background:none;color:inherit;font-size:20px;cursor:pointer;flex:none}
  .rti-panel .bd{padding:12px 20px 20px}
  .rti-panel h3{font-size:13px;letter-spacing:.05em;text-transform:uppercase;color:var(--muted,#557074);margin:14px 0 6px}
  .rti-panel ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
  .rti-panel li{display:flex;gap:10px;align-items:center;border:1px solid var(--line,#d6e5e3);border-radius:10px;padding:8px 12px;font-size:14.5px}
  .rti-panel li .st{width:22px;height:22px;border-radius:50%;flex:none;display:grid;place-items:center;border:2px solid var(--line,#d6e5e3);font-size:12px;font-weight:800}
  .rti-panel li.ok .st{background:var(--ok,#1d7a4a);border-color:var(--ok,#1d7a4a);color:#fff}
  .rti-panel li.part .st{border-color:var(--warn,#8a5a00);color:var(--warn,#8a5a00)}
  .rti-panel li .nm{flex:1;min-width:0}
  .rti-panel li .sc{font-weight:700;white-space:nowrap;font-size:13.5px}
  .rti-panel li .sc small{display:block;font-weight:500;color:var(--muted,#557074);font-size:12px;text-align:right}
  .rti-panel .bar{height:8px;border-radius:999px;background:var(--line,#d6e5e3);overflow:hidden;margin-top:10px}
  .rti-panel .bar i{display:block;height:100%;background:var(--accent,#0d7277);border-radius:inherit}
  .rti-panel .ft{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
  .rti-panel .ft a,.rti-panel .ft button{min-height:42px;display:inline-flex;align-items:center;padding:0 14px;border-radius:10px;border:1px solid var(--line,#d6e5e3);background:none;color:var(--accent,#0d7277);font:inherit;font-weight:700;font-size:14px;text-decoration:none;cursor:pointer}
  .rti-lock{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:20px;background:rgba(6,30,32,.72);backdrop-filter:blur(8px)}
  .rti-lock-card{background:var(--surface,#fff);color:var(--fg,#17292b);border-radius:20px;padding:30px;max-width:420px;text-align:center;display:flex;flex-direction:column;gap:12px;align-items:center;box-shadow:0 30px 80px -20px rgba(0,0,0,.5)}
  .rti-lock-ic{width:56px;height:56px;border-radius:16px;display:grid;place-items:center;background:var(--accent-soft,#e0f2f0);color:var(--accent,#0d7277)}
  .rti-lock-ic svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .rti-lock-card h2{margin:0;font-size:21px}
  .rti-lock-card p{margin:0;color:var(--muted,#557074)}
  .rti-lock-card a{display:inline-flex;align-items:center;min-height:46px;padding:0 20px;border-radius:12px;background:var(--accent,#0d7277);color:#fff;font-weight:700;text-decoration:none}
  @media (max-width:560px){.rti-fab{right:12px;bottom:12px}}
  @media print{.rti-fab{display:none}}`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  const ICON_USER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
  const ICON_HW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>';
  const HW_TXT = { open:'Mở', closed:'Đã đóng', soon:'Sắp có' };
  const hwStatus = () => INFO ? RTI.lessonState(INFO).homework.status : 'soon';

  const tools = $('.hero .tools') || $('header') || document.body;
  const box = document.createElement('span'); box.className = 'rti-tools';
  box.innerHTML = `<a class="rti-chip hw" href="${ROOT}homework/?lesson=${encodeURIComponent(SLUG)}">${ICON_HW}Homework<small data-rti-hw>${HW_TXT[hwStatus()] || HW_TXT.soon}</small></a>
    <button class="rti-chip" type="button" data-rti-who title="Đổi học viên">${ICON_USER}<span></span></button>`;
  const home = $('a.home', tools);
  if(home) home.after(box); else tools.prepend(box);
  $('[data-rti-who]', box).onclick = () => RTI.requireName({ force:true }).then(() => { syncTotal(); paint(); });

  const fab = document.createElement('button');
  fab.type = 'button'; fab.className = 'rti-fab';
  fab.setAttribute('aria-haspopup','dialog');
  document.body.appendChild(fab);
  fab.onclick = openPanel;

  function paint(){
    const s = RTI.student();
    $('[data-rti-who] span', box).textContent = s ? s.name : 'Nhập tên';
    $('[data-rti-hw]', box).textContent = HW_TXT[hwStatus()] || HW_TXT.soon;
    paintLock();
    const sm = RTI.summary(SLUG);
    const total = UNITS.length || sm.total;
    const done = Math.min(sm.done, total);
    const pct = total ? Math.round(done/total*100) : 0;
    fab.innerHTML = `<span class="rti-ring" style="--p:${pct}"><i>${pct}%</i></span>Tiến độ ${done}/${total}`;
    fab.setAttribute('aria-label', `Xem tiến độ bài học: đã xong ${done} trên ${total} mục`);
  }

  function openPanel(){
    const s = RTI.student(); const L = RTI.peek(SLUG) || { units:{}, viewed:{} };
    const total = UNITS.length; const done = UNITS.filter(u => L.units[u.id] && L.units[u.id].complete).length;
    const groups = ORDER.map(g => [g, UNITS.filter(u => u.skill === g)]).filter(g => g[1].length);
    const fmtDate = iso => iso ? new Date(iso).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}) : '';
    const row = u => {
      const r = L.units[u.id];
      const cls = r && r.complete ? 'ok' : (r ? 'part' : '');
      let sc = '<span class="sc" style="color:var(--muted)">Chưa làm</span>';
      if(r){
        if(u.kind === 'review'){
          const last = r.last || {};
          sc = `<span class="sc">${last.n ?? 0}/${last.m ?? '?'} đúng<small>${r.complete ? 'Đã làm hết' : `Đã làm ${last.done ?? 0}/${last.m ?? '?'}`}${r.revealed ? ' · đã xem đáp án' : ''}</small></span>`;
        } else if(r.best){
          sc = `<span class="sc">${r.best.n}/${r.best.m}<small>${r.attempts} lần · ${fmtDate(r.last.at)}</small></span>`;
        } else sc = '<span class="sc">Đã xem đáp án<small>chưa tự làm</small></span>';
      }
      return `<li class="${cls}"><span class="st" aria-hidden="true">${cls==='ok'?'✓':''}</span><span class="nm">${esc(u.label.replace(/^(Listening|Reading|Writing|Speaking) /,''))}</span>${sc}</li>`;
    };
    const d = document.createElement('dialog'); d.className = 'rti-panel'; d.setAttribute('aria-labelledby','rti-p-h');
    d.innerHTML = `<div class="hd"><span class="rti-ring" style="--p:${total?Math.round(done/total*100):0}"><i>${total?Math.round(done/total*100):0}%</i></span>
        <div><h2 id="rti-p-h">Tiến độ · ${esc(s ? s.name : '')}</h2><p>${done}/${total} mục đã làm${INFO ? ' · Bài ' + INFO.n : ''}</p></div>
        <button class="x" type="button" aria-label="Đóng">×</button></div>
      <div class="bd">
        <div class="bar"><i style="width:${total?done/total*100:0}%"></i></div>
        ${groups.map(([g,us]) => `<h3>${g}</h3><ul>${us.map(row).join('')}</ul>`).join('')}
        <p style="color:var(--muted);font-size:13px;margin-top:14px">Một mục được tính là đã làm khi bạn bấm <b>Check</b> (bài điền từ), <b>Submit</b> (bài test) hoặc trả lời hết bộ Review. Chỉ bấm “Show answers” thì không tính.</p>
        <div class="ft"><a href="${ROOT}#progress-me">Xem tiến độ tất cả các bài</a><a href="${ROOT}homework/?lesson=${encodeURIComponent(SLUG)}">Homework</a><button type="button" data-sw>Đổi học viên</button></div>
      </div>`;
    document.body.appendChild(d);
    const close = () => { d.close(); d.remove(); };
    $('.x', d).onclick = close;
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', e => { if(e.target === d) close(); });
    $('[data-sw]', d).onclick = () => { close(); RTI.requireName({ force:true }).then(() => { syncTotal(); paint(); }); };
    d.showModal();
  }

  /* ---------- bài bị admin tạm khoá ---------- */
  let lockEl = null;
  function paintLock(){
    const locked = INFO && !RTI.lessonState(INFO).open;
    if(locked && !lockEl){
      lockEl = document.createElement('div');
      lockEl.className = 'rti-lock';
      lockEl.setAttribute('role','alertdialog'); lockEl.setAttribute('aria-labelledby','rti-lock-h');
      lockEl.innerHTML = `<div class="rti-lock-card"><span class="rti-lock-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span>
        <h2 id="rti-lock-h">Bài học đang tạm khoá</h2><p>Giáo viên chưa mở bài này. Bạn quay lại sau hoặc liên hệ giáo viên nhé.</p>
        <a href="${ROOT}">← Về thư viện</a></div>`;
      document.body.appendChild(lockEl);
      document.documentElement.style.overflow = 'hidden';
    } else if(!locked && lockEl){
      lockEl.remove(); lockEl = null; document.documentElement.style.overflow = '';
    }
  }

  RTI.onChange(paint);
  paint();
  RTI.loadConfig();
  RTI.requireName().then(() => { syncTotal(); RTI.view(SLUG, 'open'); paint(); });
})();
