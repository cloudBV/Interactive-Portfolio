document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* Toast + Email Copy */
  const toast = $('#toast');
  let toastT;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove('show'), 2000);
  };

  $$('[data-mail]').forEach(btn => {
    btn.addEventListener('click', () => {
      const mail = btn.dataset.mail;
      const done = () => showToast(`Copied ${mail}`);
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(mail).then(done).catch(done);
      } else {
        done();
      }
    });
  });

  /* Background constellation */
  const bg = $('#bg-net');
  const bctx = bg.getContext('2d');
  let pts = [], mx = innerWidth / 2, my = innerHeight / 2;
  function resizeBg() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    bg.width = innerWidth * dpr;
    bg.height = innerHeight * dpr;
    bg.style.width = innerWidth + 'px';
    bg.style.height = innerHeight + 'px';
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(55, Math.floor(innerWidth / 26));
    pts = Array.from({ length: count }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: 1.2 + Math.random() * 1.4
    }));
  }
  resizeBg();
  addEventListener('resize', resizeBg);
  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  let lastT = performance.now();
  function bgLoop(now) {
    const dt = Math.min((now - lastT) / 16.67, 3);
    lastT = now;
    bctx.clearRect(0, 0, innerWidth, innerHeight);
    pts.forEach((p, i) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
      if (p.y < 0 || p.y > innerHeight) p.vy *= -1;
      const dx = mx - p.x, dy = my - p.y, d = Math.hypot(dx, dy);
      if (d < 120 && d > 1) { p.x -= (dx / d) * 1.2; p.y -= (dy / d) * 1.2; }
      bctx.beginPath();
      bctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      bctx.fillStyle = '#38bdf8';
      bctx.globalAlpha = 0.55;
      bctx.fill();
      for (let j = i + 1; j < pts.length; j++) {
        const q = pts[j], dd = Math.hypot(p.x - q.x, p.y - q.y);
        if (dd < 110) {
          bctx.beginPath();
          bctx.moveTo(p.x, p.y);
          bctx.lineTo(q.x, q.y);
          bctx.strokeStyle = '#38bdf8';
          bctx.globalAlpha = (1 - dd / 110) * 0.16;
          bctx.stroke();
        }
      }
    });
    bctx.globalAlpha = 1;
    requestAnimationFrame(bgLoop);
  }
  requestAnimationFrame(bgLoop);

  /* 1. WEIGHTED WHEEL SPINNER */
  const students = [
    { name: 'Alya', score: 5 },
    { name: 'Budi', score: 2 },
    { name: 'Citra', score: 0 },
    { name: 'Dimas', score: 4 },
    { name: 'Eka', score: 1 }
  ];
  const wheelCanvas = $('#wheel-canvas');
  const wctx = wheelCanvas.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = 240;
  wheelCanvas.width = W * dpr;
  wheelCanvas.height = W * dpr;
  wctx.scale(dpr, dpr);

  const wColors = ['#38bdf8', '#2dd4bf', '#f59e0b', '#a78bfa', '#fb7185'];
  let wAngle = 0, wSpinning = false;

  function renderStudents() {
    $('#student-rows').innerHTML = students.map(s =>
      `<div class="srow"><span>${s.name}</span><b>score ${s.score}</b></div>`
    ).join('');
  }
  function drawWheel(rot = wAngle) {
    const weights = students.map(s => 1 / (s.score + 1));
    const total = weights.reduce((a, b) => a + b, 0);
    const cx = W / 2, cy = W / 2, r = W / 2 - 8;
    wctx.clearRect(0, 0, W, W);
    let a0 = rot;
    students.forEach((s, i) => {
      const slice = (weights[i] / total) * Math.PI * 2;
      wctx.beginPath();
      wctx.moveTo(cx, cy);
      wctx.arc(cx, cy, r, a0, a0 + slice);
      wctx.closePath();
      wctx.fillStyle = wColors[i % wColors.length];
      wctx.fill();
      wctx.strokeStyle = '#0f1826';
      wctx.lineWidth = 2;
      wctx.stroke();

      const mid = a0 + slice / 2;
      wctx.save();
      wctx.translate(cx + Math.cos(mid) * r * 0.62, cy + Math.sin(mid) * r * 0.62);
      wctx.fillStyle = '#04121f';
      wctx.font = '700 11px Inter, sans-serif';
      wctx.textAlign = 'center';
      wctx.fillText(s.name, 0, 4);
      wctx.restore();
      a0 += slice;
    });
    // Pointer
    wctx.beginPath();
    wctx.moveTo(cx, 2);
    wctx.lineTo(cx - 8, 18);
    wctx.lineTo(cx + 8, 18);
    wctx.closePath();
    wctx.fillStyle = '#ffffff';
    wctx.fill();
  }
  renderStudents();
  drawWheel();

  wheelCanvas.addEventListener('click', () => {
    if (wSpinning) return;
    wSpinning = true;
    $('#wheel-out').textContent = 'Spinning...';
    const start = wAngle;
    const delta = Math.PI * 6 + Math.random() * Math.PI * 2;
    const t0 = performance.now();
    function step(now) {
      const p = Math.min((now - t0) / 900, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      wAngle = start + delta * ease;
      drawWheel(wAngle);
      if (p < 1) requestAnimationFrame(step);
      else {
        wSpinning = false;
        const weights = students.map(s => 1 / (s.score + 1));
        const total = weights.reduce((a, b) => a + b, 0);
        const norm = ((-Math.PI / 2 - (wAngle % (Math.PI * 2))) + Math.PI * 4) % (Math.PI * 2);
        let acc = 0, winner = students[0];
        for (let i = 0; i < students.length; i++) {
          const slice = (weights[i] / total) * Math.PI * 2;
          if (norm >= acc && norm < acc + slice) { winner = students[i]; break; }
          acc += slice;
        }
        winner.score++;
        renderStudents();
        $('#wheel-out').textContent = `Picked ${winner.name} (+1)`;
      }
    }
    requestAnimationFrame(step);
  });

  /* 2. CHESS SEEK-BY-REPLAY */
  const startBoard = [
    'r','n','b','q','k','b','n','r',
    'p','p','p','p','p','p','p','p',
    '','','','','','','','',
    '','','','','','','','',
    '','','','','','','','',
    '','','','','','','','',
    'P','P','P','P','P','P','P','P',
    'R','N','B','Q','K','B','N','R'
  ];
  const glyphs = { r:'♜', n:'♞', b:'♝', q:'♛', k:'♚', p:'♟', R:'♖', N:'♘', B:'♗', Q:'♕', K:'♔', P:'♙' };
  const chessMoves = [
    { n:'e4', from:52, to:36 },
    { n:'e5', from:12, to:28 },
    { n:'Nf3', from:62, to:45 },
    { n:'Nc6', from:1, to:18 },
    { n:'Bc4', from:61, to:34 },
    { n:'Bc5', from:5, to:26 },
    { n:'c3', from:50, to:42 },
    { n:'Nf6', from:6, to:21 }
  ];
  let cIdx = 4; // start mid-opening so it looks alive on load
  function renderChess() {
    const b = [...startBoard];
    for (let i = 0; i < cIdx; i++) {
      const m = chessMoves[i];
      b[m.to] = b[m.from];
      b[m.from] = '';
    }
    $('#chess-board').innerHTML = b.map((p, i) => {
      const r = Math.floor(i / 8), c = i % 8;
      const light = (r + c) % 2 === 0;
      const from = cIdx > 0 && chessMoves[cIdx - 1].from === i;
      const to = cIdx > 0 && chessMoves[cIdx - 1].to === i;
      return `<div class="sq ${light ? 'light' : 'dark'} ${from ? 'from' : ''} ${to ? 'to' : ''}">${p ? glyphs[p] : ''}</div>`;
    }).join('');
    $('#chess-moves').innerHTML = chessMoves.map((m, i) =>
      `<button type="button" class="mchip ${i < cIdx ? 'active' : ''}" data-i="${i + 1}">${m.n}</button>`
    ).join('');
    $$('#chess-moves .mchip').forEach(btn => btn.addEventListener('click', () => {
      cIdx = +btn.dataset.i;
      renderChess();
    }));
    $('#chess-caption').textContent = `Seek index ${cIdx}/${chessMoves.length}: resets board array and replays moves to index.`;
  }
  renderChess();

  /* 3. LICHESS ELO DRAW RATE BARS */
  const eloData = [
    { l: '~1400', r: 16.4, d: 'Lower bracket' },
    { l: '~2000', r: 24.8, d: 'Intermediate' },
    { l: '~2400', r: 39.9, d: 'Advanced' },
    { l: '2600+', r: 46.0, d: 'Top bracket' }
  ];
  function renderElo() {
    const wrap = $('#elo-bars');
    wrap.innerHTML = eloData.map((e, i) => `
      <div class="brow ${i === 0 ? 'active' : ''}" data-i="${i}">
        <span class="mono">${e.l}</span>
        <div class="btrack"><div class="bfill" style="width:${e.r * 1.8}%"></div></div>
        <strong>${e.r}%</strong>
      </div>
    `).join('');
    $$('.brow', wrap).forEach(row => row.addEventListener('click', () => {
      $$('.brow', wrap).forEach(r => r.classList.remove('active'));
      row.classList.add('active');
      const e = eloData[+row.dataset.i];
      $('#elo-note').textContent = `${e.d} (${e.l} Elo): ${e.r}% draw rate across 36,518 cleaned Lichess games.`;
    }));
  }
  renderElo();

  /* 4. ONE TO SIX HIGHER/LOWER */
  let hlCur = 7, pHp = 3, eHp = 3, hlOver = false;
  const curEl = $('#hl-cur'), nextEl = $('#hl-next'), statEl = $('#hl-stat');
  function resetHL() {
    hlCur = 2 + Math.floor(Math.random() * 8);
    pHp = 3; eHp = 3; hlOver = false;
    curEl.textContent = hlCur;
    nextEl.textContent = '?';
    nextEl.classList.add('hidden');
    statEl.textContent = `You ${pHp} HP · Enemy ${eHp} HP`;
  }
  function guessHL(high) {
    if (hlOver) return resetHL();
    const next = 2 + Math.floor(Math.random() * 8);
    nextEl.textContent = next;
    nextEl.classList.remove('hidden');
    if (next === hlCur) { statEl.textContent = `Tie (${next}) — try again`; return; }
    const ok = high ? next > hlCur : next < hlCur;
    if (ok) eHp--; else pHp--;
    hlCur = next;
    setTimeout(() => {
      curEl.textContent = hlCur;
      nextEl.textContent = '?';
      nextEl.classList.add('hidden');
      if (pHp <= 0) { hlOver = true; statEl.textContent = 'Defeated — click Higher/Lower to reset'; }
      else if (eHp <= 0) { hlOver = true; statEl.textContent = 'Victory! Click Higher/Lower to reset'; }
      else statEl.textContent = `${ok ? 'Hit!' : 'Miss!'} · You ${pHp} HP · Enemy ${eHp} HP`;
    }, 450);
  }
  $('#hl-high').addEventListener('click', () => guessHL(true));
  $('#hl-low').addEventListener('click', () => guessHL(false));
  resetHL();

  /* 5. TIKTOK KARAOKE SUBTITLE DEMO */
  const words = $$('.subtitle-demo .w');
  let wIdx = 0;
  setInterval(() => {
    words.forEach(w => w.classList.remove('active'));
    words[wIdx % words.length].classList.add('active');
    wIdx++;
  }, 650);

  /* 6. GODOT / PYTHON ARCADE MINI PREVIEW (BFS Chase + Match-3/Block) */
  const arc = $('#arcade-canvas');
  const actx = arc.getContext('2d');
  let arcMode = 0; // 0 = BFS Ghost Chase, 1 = Block/Match Cascade
  const modes = ['BFS Ghost Chase (Pac-Man AI)', 'Match-3 / Block Cascade'];
  $('#arcade-switch').addEventListener('click', () => {
    arcMode = (arcMode + 1) % 2;
    $('#arcade-mode').textContent = modes[arcMode];
  });

  function resizeArc() {
    const rect = arc.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    arc.width = Math.max(300, rect.width) * dpr;
    arc.height = 200 * dpr;
    actx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeArc();
  addEventListener('resize', resizeArc);

  const gridN = 14, cell = 14;
  let pac = { x: 1, y: 1, tx: 1, ty: 1 };
  let ghost = { x: 11, y: 11 };
  let blocks = Array.from({ length: 12 }, () => ({
    x: Math.floor(Math.random() * 12),
    y: Math.floor(Math.random() * 5),
    c: ['#38bdf8', '#2dd4bf', '#f59e0b', '#a78bfa'][Math.floor(Math.random() * 4)]
  }));

  arc.addEventListener('click', () => {
    pac.tx = 1 + Math.floor(Math.random() * (gridN - 2));
    pac.ty = 1 + Math.floor(Math.random() * (gridN - 2));
  });

  let arcLast = performance.now();
  function arcLoop(now) {
    const dt = Math.min((now - arcLast) / 16.67, 3);
    arcLast = now;
    const w = arc.width / (devicePixelRatio || 1);
    const h = arc.height / (devicePixelRatio || 1);
    actx.clearRect(0, 0, w, h);

    // Grid
    actx.strokeStyle = 'rgba(143,163,186,0.12)';
    actx.lineWidth = 1;
    for (let x = 0; x < w; x += cell) {
      actx.beginPath(); actx.moveTo(x, 0); actx.lineTo(x, h); actx.stroke();
    }
    for (let y = 0; y < h; y += cell) {
      actx.beginPath(); actx.moveTo(0, y); actx.lineTo(w, y); actx.stroke();
    }

    if (arcMode === 0) {
      // Move Pac-Man toward click target
      pac.x += Math.sign(pac.tx - pac.x) * Math.min(Math.abs(pac.tx - pac.x), 0.08 * dt);
      pac.y += Math.sign(pac.ty - pac.y) * Math.min(Math.abs(pac.ty - pac.y), 0.08 * dt);
      // Simple BFS-like step ghost toward pac
      const gx = Math.sign(pac.x - ghost.x), gy = Math.sign(pac.y - ghost.y);
      ghost.x += gx * 0.045 * dt;
      ghost.y += gy * 0.045 * dt;

      const ox = 16, oy = 16;
      // Pac-Man
      actx.fillStyle = '#facc15';
      actx.beginPath();
      actx.arc(ox + pac.x * cell, oy + pac.y * cell, 6, 0.2 * Math.PI, 1.8 * Math.PI);
      actx.lineTo(ox + pac.x * cell, oy + pac.y * cell);
      actx.fill();
      // Ghost
      actx.fillStyle = '#fb7185';
      actx.beginPath();
      actx.arc(ox + ghost.x * cell, oy + ghost.y * cell, 6, Math.PI, 0);
      actx.lineTo(ox + ghost.x * cell + 6, oy + ghost.y * cell + 5);
      actx.lineTo(ox + ghost.x * cell - 6, oy + ghost.y * cell + 5);
      actx.closePath();
      actx.fill();
    } else {
      // Block cascade toy
      blocks.forEach((b, i) => {
        b.y += 0.02 * dt;
        if (b.y > 10) b.y = 0.5;
        actx.fillStyle = b.c;
        actx.fillRect(18 + b.x * 20, 14 + b.y * 16, 16, 16);
      });
    }
    requestAnimationFrame(arcLoop);
  }
  requestAnimationFrame(arcLoop);
});
