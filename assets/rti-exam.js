/* Road to IELTS 6.0+ · giao diện làm bài Reading như thi IELTS trên máy tính.
   Mỗi trang homework chỉ khai báo window.EXAM (bài đọc, câu hỏi, đáp án) rồi nạp file này.
   Có: đồng hồ đếm ngược (tự nộp khi hết giờ), tô sáng, đánh dấu câu, thanh số câu, chấm điểm + giải thích,
   lưu điểm qua RTI.record (gửi về trang Admin). */
(function(){
  const X = window.EXAM;
  const $ = (s, r) => (r||document).querySelector(s), $$ = (s, r) => [...(r||document).querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const LIMIT = X.limit || 20 * 60;

  /* ---------- gom câu hỏi ---------- */
  const Q = {};   /* n -> { type:'text'|'choice', a:[...], para, ev, why, block } */
  X.blocks.forEach((b, bi) => {
    if(b.kind === 'gaps') Object.entries(b.ans).forEach(([n, v]) => { Q[n] = Object.assign({ type:'text', block:bi }, v); });
    else b.items.forEach(it => { const o = it.opts && it.opts.find(x => x[0] === it.a); Q[it.q] = { type:'choice', a:[it.a], show: o ? `${o[0]} – ${o[1]}` : it.a, para:it.para, ev:it.ev, why:it.why, block:bi }; });
  });
  const QN = Object.keys(Q).map(Number).sort((a,b) => a-b), M = QN.length, FIRST = QN[0], LAST = QN[QN.length-1];

  /* ---------- dựng trang ---------- */
  const gapHtml = n => `<span class="gap" data-q="${n}"><span class="qn">${n}</span><input type="text" aria-label="Question ${n}" autocomplete="off" spellcheck="false"></span>`;
  function blockHtml(b){
    let inner = '';
    if(b.kind === 'gaps'){
      const body = b.html.replace(/\{\{(\d+)\}\}/g, (_, n) => gapHtml(n));
      inner = `<div class="${b.box === 'summary' ? 'summary' : 'notes'}">${body}</div><div class="fbs"></div>`;
    } else {
      inner = (b.extra || '') + b.items.map(it => `<div class="tfq" data-q="${it.q}" id="q${it.q}"><p><span class="qn">${it.q}</span>${esc(it.s)}</p>
        ${it.opts
          ? `<div class="tf mcq" role="radiogroup" aria-label="Question ${it.q}">${it.opts.map(([k, t]) => `<label><input type="radio" name="q${it.q}" value="${esc(k)}"><b>${esc(k)}</b><span>${esc(t)}</span></label>`).join('')}</div>`
          : `<div class="tf${b.letters ? ' letters' : ''}" role="radiogroup" aria-label="Question ${it.q}">${b.opts.map(v => `<label><input type="radio" name="q${it.q}" value="${esc(v)}"><span>${esc(v)}</span></label>`).join('')}</div>`}</div>`).join('');
    }
    return `<div class="qblock"><h3>${esc(b.head)}</h3><p class="ins">${b.ins}</p>${inner}</div>`;
  }
  document.documentElement.classList.add('exam-html');
  document.body.className = 'exam';
  document.body.innerHTML = `
<header class="ex-top">
  <span class="logo">IELTS Reading <small>${esc(X.title)}</small></span>
  <span class="cand"><span class="timer" id="timer" role="timer" aria-live="off">⏱ <span id="tLeft">${fmt(LIMIT)}</span></span>Thí sinh: <b id="whoName">—</b><button type="button" id="whoBtn">Đổi</button><a href="${esc(X.back || './')}">Thoát</a></span>
</header>
<div class="ex-part">
  <div class="ex-tools">
    <button type="button" id="hlBtn" aria-pressed="false" title="Bôi đen chữ trong bài đọc rồi bấm để tô sáng">Tô sáng</button>
    <button type="button" id="hlClear">Xoá tô sáng</button>
    <button type="button" id="fsDown" aria-label="Chữ nhỏ hơn">A−</button>
    <button type="button" id="fsUp" aria-label="Chữ lớn hơn">A+</button>
  </div>
  <b>${esc(X.part)}</b>
  <span>${esc(X.partNote)}</span>
</div>
<main class="ex-body" id="exBody">
  <section class="pane left" id="paneL" aria-label="Reading passage"><article class="passage" id="passage">${X.passage}</article></section>
  <div class="divider" id="divider" role="separator" aria-orientation="vertical" aria-label="Kéo để đổi độ rộng hai khung" tabindex="0"></div>
  <section class="pane right" id="paneR" aria-label="Questions"><div id="result"></div><form id="qform" autocomplete="off" onsubmit="return false">${X.blocks.map(blockHtml).join('')}</form></section>
</main>
<nav class="ex-nav" aria-label="Điều hướng câu hỏi">
  <span class="lab">${esc(X.part)}</span>
  <div class="nums" id="nums">${QN.map(n => `<button type="button" data-n="${n}" aria-label="Câu ${n}">${n}</button>`).join('')}</div>
  <span class="sp"></span>
  <button type="button" class="btn2" id="flagBtn" aria-pressed="false" title="Đánh dấu câu đang làm để xem lại">Đánh dấu xem lại</button>
  <button type="button" class="btn2" id="prevBtn" aria-label="Câu trước">◀</button>
  <button type="button" class="btn2" id="nextBtn" aria-label="Câu sau">▶</button>
  <button type="button" class="btn2 submit" id="submitBtn">Nộp bài</button>
</nav>
<dialog class="cf" id="confirm">
  <h3>Nộp bài?</h3>
  <p id="cfText"></p>
  <div class="row"><button type="button" id="cfNo">Làm tiếp</button><button type="button" class="pri" id="cfYes">Nộp bài</button></div>
</dialog>`;
  document.title = `Homework Reading · ${X.part} · Road to IELTS 6.0+`;

  function fmt(sec){ sec = Math.max(0, Math.round(sec)); return String(Math.floor(sec/60)).padStart(2,'0') + ':' + String(sec%60).padStart(2,'0'); }
  const norm = s => String(s||'').normalize('NFC').toLowerCase().replace(/[‘’'"“”.,;:!?()]/g,'').replace(/\s+/g,' ').trim();
  const elOf = n => Q[n].type === 'text' ? $(`.gap[data-q="${n}"]`) : $('#q' + n);
  const valOf = n => Q[n].type === 'text' ? ($('input', elOf(n)).value || '') : (($(`input[name="q${n}"]:checked`)||{}).value || '');

  /* ---------- lưu nháp ---------- */
  let state = { ans:{}, flags:[], done:null, elapsed:0 };
  try{ const s = JSON.parse(localStorage.getItem(X.save)); if(s && s.ans) state = Object.assign(state, s); }catch(_){}
  const persist = () => { try{ localStorage.setItem(X.save, JSON.stringify(state)); }catch(_){} };
  QN.forEach(n => {
    const v = state.ans[n]; if(!v) return;
    if(Q[n].type === 'text') $('input', elOf(n)).value = v;
    else { const r = $$(`input[name="q${n}"]`).find(i => i.value === v); if(r) r.checked = true; }
  });

  /* ---------- điều hướng ---------- */
  let cur = FIRST;
  function setCur(n){ cur = n; $$('.gap.cur,.tfq.cur').forEach(e => e.classList.remove('cur')); elOf(n).classList.add('cur'); }
  function paintNums(){
    $$('#nums button').forEach(b => {
      const n = +b.dataset.n;
      b.classList.toggle('ans', !!valOf(n).trim() && !state.done);
      b.classList.toggle('cur', n === cur);
      b.classList.toggle('flag', state.flags.includes(n) && !state.done);
      if(state.done){ b.classList.toggle('ok', state.done.ok.includes(n)); b.classList.toggle('no', !state.done.ok.includes(n)); }
    });
    $('#flagBtn').setAttribute('aria-pressed', state.flags.includes(cur));
  }
  function scrollPane(el){ /* chỉ cuộn khung câu hỏi, không cuộn cả trang */
    const pane = $('#paneR');
    if(innerWidth <= 820){ el.scrollIntoView({ block:'center', behavior:'smooth' }); return; }
    const pr = pane.getBoundingClientRect(), er = el.getBoundingClientRect();
    if(er.top < pr.top + 10 || er.bottom > pr.bottom - 10)
      pane.scrollTo({ top: pane.scrollTop + (er.top - pr.top) - pane.clientHeight / 2 + er.height / 2, behavior:'smooth' });
  }
  function go(n){
    n = Math.min(LAST, Math.max(FIRST, n)); setCur(n);
    const el = elOf(n); scrollPane(el);
    const i = Q[n].type === 'text' ? $('input', el) : ($('input:checked', el) || $('input', el));
    if(i && !state.done) i.focus({ preventScroll:true });
    paintNums();
  }
  $('#nums').addEventListener('click', e => { const b = e.target.closest('button'); if(b) go(+b.dataset.n); });
  $('#prevBtn').onclick = () => go(cur - 1);
  $('#nextBtn').onclick = () => go(cur + 1);
  $('#flagBtn').onclick = () => { const i = state.flags.indexOf(cur); if(i < 0) state.flags.push(cur); else state.flags.splice(i, 1); persist(); paintNums(); };
  $('#qform').addEventListener('input', e => {
    const box = e.target.closest('[data-q]'); if(!box) return;
    const n = +box.dataset.q; state.ans[n] = valOf(n); persist();
    if(n !== cur) setCur(n);
    paintNums();
  });
  $('#qform').addEventListener('focusin', e => { const box = e.target.closest('[data-q]'); if(box){ setCur(+box.dataset.q); paintNums(); } });

  /* ---------- đồng hồ: chỉ chạy khi trang mở, tải lại vẫn giữ thời gian đã dùng ---------- */
  let tick = null, lastT = 0, timeUp = false;
  function paintTimer(){
    const left = LIMIT - (state.elapsed||0), t = $('#timer');
    if(state.done){ t.className = 'timer stop'; $('#tLeft').textContent = 'Đã dùng ' + fmt(Math.min(LIMIT, state.done.used ?? state.elapsed ?? 0)); return; }
    $('#tLeft').textContent = fmt(left);
    t.className = 'timer' + (left <= 60 ? ' end' : left <= 300 ? ' warn' : '');
    t.title = left <= 300 ? 'Sắp hết giờ' : 'Thời gian còn lại';
  }
  function startTimer(){
    if(state.done || tick) return;
    lastT = Date.now();
    tick = setInterval(() => {
      const nowT = Date.now(), d = Math.min(5, (nowT - lastT) / 1000); lastT = nowT;   /* máy ngủ/tab treo không bị trừ giờ */
      state.elapsed = (state.elapsed||0) + d; persist(); paintTimer();
      if(state.elapsed >= LIMIT){ stopTimer(); state.elapsed = LIMIT; timeUp = true; if(dlg.open) dlg.close(); grade(); }
    }, 1000);
  }
  function stopTimer(){ clearInterval(tick); tick = null; }

  /* ---------- nộp & chấm ---------- */
  const dlg = $('#confirm');
  $('#submitBtn').onclick = () => {
    if(state.done) return;
    if(!RTI.student()){ RTI.requireName({ force:true }); return; }
    const empty = QN.filter(n => !valOf(n).trim());
    $('#cfText').textContent = empty.length ? `Bạn còn ${empty.length} câu chưa trả lời (${empty.join(', ')}). Sau khi nộp sẽ không sửa được đáp án.` : `Bạn đã trả lời đủ ${M} câu. Sau khi nộp sẽ không sửa được đáp án.`;
    if(dlg.showModal) dlg.showModal(); else if(confirm($('#cfText').textContent)) grade();
  };
  $('#cfNo').onclick = () => dlg.close();
  $('#cfYes').onclick = () => { dlg.close(); grade(); };

  function grade(){
    const ok = QN.filter(n => { const v = valOf(n); return Q[n].type === 'text' ? Q[n].a.includes(norm(v)) : v === Q[n].a[0]; });
    stopTimer();
    QN.forEach(n => { state.ans[n] = valOf(n); });
    state.done = { ok, n: ok.length, at: new Date().toISOString(), used: Math.round(Math.min(LIMIT, state.elapsed||0)), timeUp };
    persist();
    RTI.record(X.slug, X.unit, 'test', X.label, { n: ok.length, m: M });
    showResult();
  }
  function band(n){ /* quy đổi tham khảo theo tỉ lệ tương đương 40 câu Academic */
    const r = Math.round(n / M * 40);
    return r >= 39 ? '9.0' : r >= 37 ? '8.5' : r >= 35 ? '8.0' : r >= 33 ? '7.5' : r >= 30 ? '7.0' : r >= 27 ? '6.5' : r >= 23 ? '6.0' : r >= 19 ? '5.5' : r >= 15 ? '5.0' : r >= 13 ? '4.5' : r >= 10 ? '4.0' : '< 4.0';
  }
  function showResult(){
    const d = state.done; if(!d) return;
    $('#qform').classList.add('locked');
    $$('#qform input').forEach(i => { i.readOnly = true; if(i.type === 'radio') i.disabled = true; });
    $('#submitBtn').disabled = true; $('#submitBtn').textContent = 'Đã nộp';
    $$('.fb').forEach(e => e.remove());
    QN.forEach(n => {
      const q = Q[n], good = d.ok.includes(n), el = elOf(n), li = q.type === 'text' ? el.closest('li') : null;
      const pre = q.type === 'text' && !li ? `<b class="qn2">${n}.</b>` : '';
      const fb = `<span class="fb ${good?'ok':'no'}">${pre}${good ? '✓ Đúng' : '✗ Sai'}${state.ans[n] ? '' : ' (bỏ trống)'} · Đáp án: <b class="k">${esc(q.show || q.a[0])}</b> · Đoạn ${esc(q.para)}<br><q>${esc(q.ev)}</q><br>${esc(q.why)}</span>`;
      if(q.type === 'text'){
        $('input', el).classList.add(good ? 'ok' : 'no');
        if(li) li.insertAdjacentHTML('beforeend', fb);
        else $('.fbs', el.closest('.qblock')).insertAdjacentHTML('beforeend', fb);
      } else el.insertAdjacentHTML('beforeend', fb);
    });
    $('#result').innerHTML = `<div class="res" role="status">
      <div class="big">${d.n} / ${M} câu đúng</div>
      <p>${d.timeUp ? `<b>Hết giờ</b> – bài được nộp tự động sau ${Math.round(LIMIT/60)} phút.` : `Thời gian làm bài: <b>${fmt(d.used ?? 0)}</b> / ${fmt(LIMIT)}.`}</p>
      <p>Quy đổi tham khảo: khoảng band <b>${band(d.n)}</b> (ước lượng theo tỉ lệ, 1 passage không đủ để tính band chính thức).</p>
      <p>Điểm đã được lưu vào tiến độ của <b>${esc((RTI.student()||{}).name || '')}</b> và gửi cho giáo viên. Xem giải thích ngay dưới từng câu.</p>
      <div class="row"><button type="button" id="retry">Làm lại</button><a href="${esc(X.back || './')}">Về trang homework</a></div></div>`;
    $('#retry').onclick = () => {
      if(!confirm('Xoá bài làm hiện tại để làm lại? Điểm đã nộp vẫn được lưu; lần nộp mới sẽ được ghi thêm.')) return;
      state = { ans:{}, flags:[], done:null, elapsed:0 }; persist(); location.reload();
    };
    $('#paneR').scrollTop = 0;
    paintNums(); paintTimer();
  }

  /* ---------- tô sáng ---------- */
  const passage = $('#passage');
  function highlight(){
    const sel = getSelection(); if(!sel.rangeCount || sel.isCollapsed) return false;
    const rg = sel.getRangeAt(0);
    if(!passage.contains(rg.commonAncestorContainer)) return false;
    const walker = document.createTreeWalker(passage, NodeFilter.SHOW_TEXT, { acceptNode: n => rg.intersectsNode(n) && n.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    const nodes = []; while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      let s = 0, e = node.length;
      if(node === rg.startContainer) s = rg.startOffset;
      if(node === rg.endContainer) e = rg.endOffset;
      if(e <= s) return;
      const mid = node.splitText(s); mid.splitText(e - s);
      const m = document.createElement('mark'); m.className = 'hl'; mid.parentNode.replaceChild(m, mid); m.appendChild(mid);
    });
    sel.removeAllRanges(); return true;
  }
  let hlMode = false;
  $('#hlBtn').onclick = () => { if(highlight()) return; hlMode = !hlMode; $('#hlBtn').setAttribute('aria-pressed', hlMode); };
  passage.addEventListener('mouseup', () => { if(hlMode) highlight(); });
  passage.addEventListener('click', e => { const m = e.target.closest('mark.hl'); if(m && !getSelection().toString()){ m.replaceWith(...m.childNodes); passage.normalize(); } });
  $('#hlClear').onclick = () => { $$('mark.hl', passage).forEach(m => m.replaceWith(...m.childNodes)); passage.normalize(); };

  /* ---------- cỡ chữ ---------- */
  let fs = 16; try{ fs = +localStorage.getItem('rti-exam-fs') || 16; }catch(_){}
  const setFs = v => { fs = Math.min(22, Math.max(13, v)); document.body.style.fontSize = fs + 'px'; try{ localStorage.setItem('rti-exam-fs', fs); }catch(_){} };
  setFs(fs);
  $('#fsUp').onclick = () => setFs(fs + 1);
  $('#fsDown').onclick = () => setFs(fs - 1);

  /* ---------- kéo thanh chia hai khung ---------- */
  const div = $('#divider'), L = $('#paneL'), body = $('#exBody');
  const setW = pct => { L.style.flex = '0 0 ' + Math.min(75, Math.max(25, pct)) + '%'; };
  div.addEventListener('pointerdown', e => {
    div.setPointerCapture(e.pointerId);
    const mv = ev => { const r = body.getBoundingClientRect(); setW((ev.clientX - r.left) / r.width * 100); };
    const up = () => { div.removeEventListener('pointermove', mv); div.removeEventListener('pointerup', up); };
    div.addEventListener('pointermove', mv); div.addEventListener('pointerup', up);
  });
  div.addEventListener('keydown', e => {
    const w = L.getBoundingClientRect().width / body.getBoundingClientRect().width * 100;
    if(e.key === 'ArrowLeft') setW(w - 3); if(e.key === 'ArrowRight') setW(w + 3);
  });

  /* ---------- học viên ---------- */
  const paint = () => { const s = RTI.student(); $('#whoName').textContent = s ? s.name : 'Chưa nhập tên'; };
  $('#whoBtn').onclick = () => RTI.requireName({ force:true });
  RTI.onChange(paint); paint(); RTI.requireName();
  RTI.view(X.slug, 'homework-' + X.unit);

  if(state.done) showResult(); else { paintNums(); startTimer(); }
  paintTimer();
  setCur(FIRST); paintNums();
})();
