document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];
  const store = {
    get(k, fallback) {
      try { return JSON.parse(localStorage.getItem(k)) ?? fallback; }
      catch { return fallback; }
    },
    set(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
    }
  };

  /* ---------- GLOBAL STATE ---------- */
  const state = {
    xp: store.get('nexus_xp', 0),
    sound: store.get('nexus_sound', false),
    achievements: new Set(store.get('nexus_ach', [])),
    themeIndex: store.get('nexus_theme', 0),
    matrixMode: false
  };
  const themes = ['dark', 'light', 'neon', 'sunset'];
  const totalAch = 8;

  /* ---------- TOAST & XP ---------- */
  const toast = $('#toast');
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }
  function addXP(n = 1) {
    state.xp += n;
    store.set('nexus_xp', state.xp);
    $('#xp-pill').textContent = `XP: ${state.xp}`;
    $('#stat-clicks').textContent = state.xp;
  }
  function unlock(id, label) {
    if (state.achievements.has(id)) return;
    state.achievements.add(id);
    store.set('nexus_ach', [...state.achievements]);
    $('#stat-ach').textContent = `${state.achievements.size}/${totalAch}`;
    showToast(`🏆 Achievement unlocked: ${label}`);
    addXP(5);
  }
  $('#xp-pill').textContent = `XP: ${state.xp}`;
  $('#stat-clicks').textContent = state.xp;
  $('#stat-ach').textContent = `${state.achievements.size}/${totalAch}`;

  /* ---------- CLOCK ---------- */
  setInterval(() => {
    $('#clock').textContent = new Date().toLocaleTimeString([], { hour12: false });
  }, 1000);

  /* ---------- CUSTOM CURSOR & SPOTLIGHT ---------- */
  const dot = $('#cursor-dot'), ring = $('#cursor-ring');
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;
  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
    document.documentElement.style.setProperty('--mx', `${mx}px`);
    document.documentElement.style.setProperty('--my', `${my}px`);
  });
  function cursorLoop() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(cursorLoop);
  }
  cursorLoop();

  $$('button, a, .project-card, .pad, input[type="range"]').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('active'));
    el.addEventListener('mouseleave', () => ring.classList.remove('active'));
  });

  /* ---------- MAGNETIC & RIPPLE ---------- */
  $$('[data-magnetic]').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
  $$('.ripple').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.remove('rip');
      void btn.offsetWidth;
      btn.classList.add('rip');
    });
  });

  /* ---------- WEB AUDIO ENGINE ---------- */
  let audioCtx = null;
  function beep(freq = 440, dur = 0.08, type = 'sine', vol = 0.06) {
    if (!state.sound) return;
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  }
  $('#sound-toggle').addEventListener('click', e => {
    state.sound = !state.sound;
    store.set('nexus_sound', state.sound);
    e.currentTarget.textContent = state.sound ? '🔊' : '🔇';
    if (state.sound) { beep(660, 0.08); unlock('sound', 'Sound On'); }
    showToast(`UI Sound: ${state.sound ? 'ON' : 'OFF'}`);
  });
  $('#sound-toggle').textContent = state.sound ? '🔊' : '🔇';

  document.addEventListener('click', () => addXP(1));

  /* ---------- BACKGROUND PARTICLE FIELD ---------- */
  const bgCanvas = $('#bg-canvas');
  const bgCtx = bgCanvas.getContext('2d');
  let particles = [], burstParticles = [];
  function resizeBg() {
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
    const count = Math.min(90, Math.floor(window.innerWidth / 18));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * bgCanvas.width,
      y: Math.random() * bgCanvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      r: 1 + Math.random() * 2
    }));
  }
  resizeBg();
  window.addEventListener('resize', resizeBg);

  window.addEventListener('click', e => {
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      burstParticles.push({
        x: e.clientX, y: e.clientY,
        vx: Math.cos(a) * (1 + Math.random() * 3),
        vy: Math.sin(a) * (1 + Math.random() * 3),
        life: 1
      });
    }
  });

  function getAccentColor() {
    const s = getComputedStyle(document.documentElement);
    return s.getPropertyValue('--accent').trim() || '#60a5fa';
  }

  function bgLoop() {
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    const accent = getAccentColor();

    if (state.matrixMode) {
      bgCtx.fillStyle = 'rgba(0, 255, 120, 0.16)';
      bgCtx.font = '14px monospace';
      for (let x = 0; x < bgCanvas.width; x += 18) {
        const y = (Date.now() * 0.08 + x * 7) % bgCanvas.height;
        bgCtx.fillText(String.fromCharCode(65 + ((x + y) % 26)), x, y);
      }
    }

    particles.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > bgCanvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > bgCanvas.height) p.vy *= -1;

      const dx = mx - p.x, dy = my - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 130) {
        p.x -= (dx / dist) * 0.8;
        p.y -= (dy / dist) * 0.8;
      }

      bgCtx.beginPath();
      bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      bgCtx.fillStyle = accent;
      bgCtx.globalAlpha = 0.45;
      bgCtx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 105) {
          bgCtx.beginPath();
          bgCtx.moveTo(p.x, p.y);
          bgCtx.lineTo(q.x, q.y);
          bgCtx.strokeStyle = accent;
          bgCtx.globalAlpha = (1 - d / 105) * 0.18;
          bgCtx.stroke();
        }
      }
    });

    burstParticles.forEach((bp, idx) => {
      bp.x += bp.vx; bp.y += bp.vy; bp.vy += 0.03; bp.life -= 0.02;
      bgCtx.globalAlpha = Math.max(bp.life, 0);
      bgCtx.beginPath();
      bgCtx.arc(bp.x, bp.y, 2.5, 0, Math.PI * 2);
      bgCtx.fillStyle = accent;
      bgCtx.fill();
      if (bp.life <= 0) burstParticles.splice(idx, 1);
    });

    bgCtx.globalAlpha = 1;
    requestAnimationFrame(bgLoop);
  }
  bgLoop();

  $('#hero-confetti').addEventListener('click', () => {
    for (let i = 0; i < 45; i++) {
      const a = Math.random() * Math.PI * 2;
      burstParticles.push({
        x: mx, y: my,
        vx: Math.cos(a) * (2 + Math.random() * 5),
        vy: Math.sin(a) * (2 + Math.random() * 5),
        life: 1
      });
    }
    unlock('burst', 'Particle Burst');
  });

  /* ---------- THEME CYCLER ---------- */
  function setTheme(idx) {
    state.themeIndex = (idx + themes.length) % themes.length;
    const t = themes[state.themeIndex];
    document.documentElement.setAttribute('data-theme', t);
    store.set('nexus_theme', state.themeIndex);
    if (t === 'neon') unlock('theme', 'Theme Explorer');
  }
  setTheme(state.themeIndex);
  $('#theme-cycle').addEventListener('click', () => setTheme(state.themeIndex + 1));

  /* ---------- TYPING EFFECT ---------- */
  const phrases = [
    'interactive canvas toys.',
    'browser-synthesized audio.',
    'draggable project boards.',
    'real physics in JavaScript.',
    'command-driven experiences.'
  ];
  const typingEl = $('#typing-text');
  let pIdx = 0, cIdx = 0, deleting = false;
  (function typeLoop() {
    const cur = phrases[pIdx];
    typingEl.textContent = deleting ? cur.slice(0, --cIdx) : cur.slice(0, ++cIdx);
    if (!deleting && cIdx === cur.length) {
      deleting = true;
      return setTimeout(typeLoop, 1300);
    }
    if (deleting && cIdx === 0) {
      deleting = false;
      pIdx = (pIdx + 1) % phrases.length;
    }
    setTimeout(typeLoop, deleting ? 35 : 70);
  })();

  /* ---------- 3D TILT ---------- */
  $$('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });

  /* ---------- PROJECT SEARCH / FILTER / DRAG ---------- */
  const grid = $('#project-grid');
  const cards = $$('.project-card', grid);
  const filterBtns = $$('.filter-btn');
  const searchInput = $('#project-search');
  let activeFilter = 'all';

  function applyFilter() {
    const q = searchInput.value.toLowerCase().trim();
    cards.forEach(c => {
      const matchCat = activeFilter === 'all' || c.dataset.category === activeFilter;
      const matchText = c.dataset.title.toLowerCase().includes(q) || c.textContent.toLowerCase().includes(q);
      c.style.display = matchCat && matchText ? '' : 'none';
    });
  }
  filterBtns.forEach(b => b.addEventListener('click', () => {
    filterBtns.forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    activeFilter = b.dataset.filter;
    applyFilter();
  }));
  searchInput.addEventListener('input', applyFilter);

  // Drag & drop reorder
  let dragged = null;
  cards.forEach(card => {
    const saved = store.get(`nexus_pos_${card.dataset.id}`, null);
    if (typeof saved === 'number') card.style.order = saved;

    card.addEventListener('dragstart', () => {
      dragged = card;
      card.classList.add('dragging');
      unlock('drag', 'Card Dragger');
    });
    card.addEventListener('dragend', () => card.classList.remove('dragging'));
    card.addEventListener('dragover', e => {
      e.preventDefault();
      if (!dragged || dragged === card) return;
      const rect = card.getBoundingClientRect();
      const after = e.clientX > rect.left + rect.width / 2;
      grid.insertBefore(dragged, after ? card.nextSibling : card);
    });
  });
  grid.addEventListener('drop', () => {
    cards.forEach((c, i) => {
      c.style.order = i;
      store.set(`nexus_pos_${c.dataset.id}`, i);
    });
  });
  $('#shuffle-projects').addEventListener('click', () => {
    cards.sort(() => Math.random() - 0.5).forEach((c, i) => {
      c.style.order = i;
      store.set(`nexus_pos_${c.dataset.id}`, i);
    });
  });
  $('#reset-projects').addEventListener('click', () => {
    cards.forEach(c => {
      c.style.order = '';
      localStorage.removeItem(`nexus_pos_${c.dataset.id}`);
    });
    showToast('Project layout reset');
  });

  /* ---------- MODAL SYSTEM ---------- */
  const demoModal = $('#demo-modal');
  const demoTitle = $('#demo-title');
  const demoContent = $('#demo-content');
  function closeDemo() {
    demoModal.classList.add('hidden');
    demoContent.innerHTML = '';
  }
  $('#demo-close').addEventListener('click', closeDemo);
  demoModal.addEventListener('click', e => { if (e.target === demoModal) closeDemo(); });

  $$('.launch-demo').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.demo;
      demoModal.classList.remove('hidden');
      if (type === 'paint') openPaintDemo();
      if (type === 'synth') openSynthDemo();
      if (type === 'physics') openPhysicsDemo();
      if (type === 'reaction') openReactionDemo();
      unlock('demo', 'Demo Launcher');
    });
  });

  /* Helper: shared mini paint */
  function createPaintApp(container, height = 260) {
    container.innerHTML = `
      <div class="lab-toolbar">
        <label>Hue <input type="range" class="p-hue" min="0" max="360" value="190"></label>
        <label>Size <input type="range" class="p-size" min="2" max="30" value="8"></label>
        <button class="btn subtle p-clear">Clear</button>
      </div>
      <canvas class="lab-canvas" style="height:${height}px"></canvas>
    `;
    const canvas = $('canvas', container);
    const ctx = canvas.getContext('2d');
    canvas.width = container.clientWidth || 560;
    canvas.height = height;
    let drawing = false, last = null;
    canvas.addEventListener('pointerdown', e => { drawing = true; last = [e.offsetX, e.offsetY]; unlock('paint', 'Canvas Painter'); });
    window.addEventListener('pointerup', () => { drawing = false; last = null; });
    canvas.addEventListener('pointermove', e => {
      if (!drawing) return;
      const hue = $('.p-hue', container).value;
      const size = +$('.p-size', container).value;
      ctx.strokeStyle = `hsl(${hue} 95% 62%)`;
      ctx.lineWidth = size;
      ctx.lineCap = 'round';
      ctx.shadowBlur = 14;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.beginPath();
      ctx.moveTo(last[0], last[1]);
      ctx.lineTo(e.offsetX, e.offsetY);
      ctx.stroke();
      last = [e.offsetX, e.offsetY];
    });
    $('.p-clear', container).addEventListener('click', () => ctx.clearRect(0, 0, canvas.width, canvas.height));
  }

  function openPaintDemo() {
    demoTitle.textContent = 'Glow Paint Studio (Live Demo)';
    createPaintApp(demoContent);
  }

  function openSynthDemo() {
    demoTitle.textContent = 'Web Audio Synth (Live Demo)';
    demoContent.innerHTML = `
      <p class="muted" style="margin-bottom:0.8rem">Click pads to trigger Web Audio oscillators.</p>
      <div class="pad-grid"></div>
    `;
    const gridEl = $('.pad-grid', demoContent);
    const notes = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25];
    const labels = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
    notes.forEach((freq, i) => {
      const b = document.createElement('button');
      b.className = 'pad';
      b.textContent = labels[i];
      b.addEventListener('click', () => {
        playTone(freq);
        b.classList.add('active');
        setTimeout(() => b.classList.remove('active'), 160);
        unlock('audio', 'Synth Player');
      });
      gridEl.appendChild(b);
    });
  }
  function playTone(freq, dur = 0.28) {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  }

  /* Shared physics engine */
  function createPhysics(container, height = 260) {
    container.innerHTML = `
      <div class="lab-toolbar">
        <button class="btn primary ph-spawn">Spawn 8</button>
        <button class="btn subtle ph-clear">Clear</button>
      </div>
      <canvas class="lab-canvas" style="height:${height}px"></canvas>
    `;
    const canvas = $('canvas', container);
    const ctx = canvas.getContext('2d');
    canvas.width = container.clientWidth || 560;
    canvas.height = height;
    let balls = [], raf;
    function spawn(n = 8) {
      for (let i = 0; i < n; i++) {
        balls.push({
          x: Math.random() * canvas.width,
          y: Math.random() * (canvas.height * 0.5),
          vx: (Math.random() - 0.5) * 6,
          vy: Math.random() * 2,
          r: 8 + Math.random() * 12,
          hue: Math.random() * 360
        });
      }
      unlock('physics', 'Physics Tinkerer');
    }
    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      balls.forEach(b => {
        b.vy += 0.25;
        b.x += b.vx; b.y += b.vy;
        if (b.x - b.r < 0 || b.x + b.r > canvas.width) b.vx *= -0.9;
        if (b.y + b.r > canvas.height) { b.y = canvas.height - b.r; b.vy *= -0.78; }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${b.hue} 85% 60%)`;
        ctx.fill();
      });
      raf = requestAnimationFrame(loop);
    }
    loop();
    canvas.addEventListener('click', e => {
      balls.push({
        x: e.offsetX, y: e.offsetY,
        vx: (Math.random() - 0.5) * 4, vy: -3,
        r: 10, hue: Math.random() * 360
      });
    });
    $('.ph-spawn', container).addEventListener('click', () => spawn(8));
    $('.ph-clear', container).addEventListener('click', () => { balls = []; });
    return () => cancelAnimationFrame(raf);
  }

  function openPhysicsDemo() {
    demoTitle.textContent = 'Gravity Ball Pit (Live Demo)';
    createPhysics(demoContent);
  }

  /* Shared mini reaction game */
  function createReactionGame(container, duration = 12) {
    container.innerHTML = `
      <div class="lab-toolbar">
        <button class="btn primary rg-start">Start</button>
        <span>Score: <strong class="rg-score">0</strong></span>
        <span>Time: <strong class="rg-time">${duration}</strong>s</span>
      </div>
      <div class="game-area" style="height:220px"><span class="muted">Press Start</span></div>
    `;
    const area = $('.game-area', container);
    const scoreEl = $('.rg-score', container);
    const timeEl = $('.rg-time', container);
    let score = 0, timeLeft = duration, timer = null;
    $('.rg-start', container).addEventListener('click', () => {
      score = 0; timeLeft = duration;
      scoreEl.textContent = 0; timeEl.textContent = timeLeft;
      area.innerHTML = '';
      clearInterval(timer);
      spawnTarget();
      timer = setInterval(() => {
        timeLeft--;
        timeEl.textContent = timeLeft;
        if (timeLeft <= 0) {
          clearInterval(timer);
          area.innerHTML = `<span class="muted">Done! Score: ${score}</span>`;
          const best = Math.max(store.get('nexus_best', 0), score);
          store.set('nexus_best', best);
          $('#stat-best').textContent = best;
          $('#game-best').textContent = best;
          unlock('game', 'Target Rusher');
        }
      }, 1000);
    });
    function spawnTarget() {
      area.innerHTML = '';
      const dot = document.createElement('button');
      dot.className = 'target-dot';
      dot.style.left = `${15 + Math.random() * (area.clientWidth - 72)}px`;
      dot.style.top = `${15 + Math.random() * (area.clientHeight - 72)}px`;
      dot.addEventListener('click', () => {
        score++;
        scoreEl.textContent = score;
        spawnTarget();
      });
      area.appendChild(dot);
    }
    return () => clearInterval(timer);
  }

  function openReactionDemo() {
    demoTitle.textContent = 'Target Rush (Live Demo)';
    createReactionGame(demoContent, 12);
  }

  /* ---------- LAB TABS ---------- */
  const labTabs = $$('.lab-tab');
  labTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      labTabs.forEach(t => t.classList.remove('active'));
      $$('.lab-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      $(`#tab-${tab.dataset.tab}`).classList.add('active');
      unlock('lab', 'Lab Explorer');
    });
  });

  /* LAB 1: CANVAS STUDIO */
  const paintCanvas = $('#paint-canvas');
  const paintCtx = paintCanvas.getContext('2d');
  let painting = false, lastPt = null;
  function resizePaint() {
    paintCanvas.width = paintCanvas.clientWidth;
    paintCanvas.height = paintCanvas.clientHeight;
  }
  setTimeout(resizePaint, 50);
  window.addEventListener('resize', resizePaint);

  paintCanvas.addEventListener('pointerdown', e => {
    painting = true;
    const r = paintCanvas.getBoundingClientRect();
    lastPt = [e.clientX - r.left, e.clientY - r.top];
    unlock('paint', 'Canvas Painter');
  });
  window.addEventListener('pointerup', () => { painting = false; lastPt = null; });
  paintCanvas.addEventListener('pointermove', e => {
    if (!painting) return;
    const r = paintCanvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const size = +$('#brush-size').value;
    const hue = +$('#brush-hue').value;
    const sym = $('#symmetry-mode').checked;

    function drawLine(x1, y1, x2, y2) {
      paintCtx.strokeStyle = `hsl(${hue} 95% 62%)`;
      paintCtx.lineWidth = size;
      paintCtx.lineCap = 'round';
      paintCtx.shadowBlur = 16;
      paintCtx.shadowColor = paintCtx.strokeStyle;
      paintCtx.beginPath();
      paintCtx.moveTo(x1, y1);
      paintCtx.lineTo(x2, y2);
      paintCtx.stroke();
    }
    drawLine(lastPt[0], lastPt[1], x, y);
    if (sym) {
      drawLine(paintCanvas.width - lastPt[0], lastPt[1], paintCanvas.width - x, y);
    }
    lastPt = [x, y];
  });
  $('#canvas-clear').addEventListener('click', () => paintCtx.clearRect(0, 0, paintCanvas.width, paintCanvas.height));
  $('#canvas-export').addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = 'nexus-canvas.png';
    a.href = paintCanvas.toDataURL('image/png');
    a.click();
  });

  /* LAB 2: AUDIO SYNTH + VISUALIZER */
  $('#audio-init').addEventListener('click', () => {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    audioCtx.resume();
    $('#audio-status').textContent = 'Audio Engine Active';
    unlock('audio', 'Synth Player');
  });
  let loopId = null;
  $('#audio-loop').addEventListener('click', () => {
    if (loopId) { clearInterval(loopId); loopId = null; showToast('Arpeggio stopped'); return; }
    const notes = [261.63, 329.63, 392, 523.25];
    let i = 0;
    loopId = setInterval(() => {
      playTone(notes[i % notes.length], 0.22);
      i++;
    }, 260);
    showToast('Arpeggio loop running');
  });
  $$('#pad-grid .pad').forEach(pad => {
    pad.addEventListener('click', () => {
      playTone(+pad.dataset.note);
      pad.classList.add('active');
      setTimeout(() => pad.classList.remove('active'), 160);
      unlock('audio', 'Synth Player');
    });
  });

  const vizCanvas = $('#viz-canvas');
  const vizCtx = vizCanvas.getContext('2d');
  function drawViz() {
    vizCanvas.width = vizCanvas.clientWidth;
    vizCanvas.height = vizCanvas.clientHeight;
    vizCtx.clearRect(0, 0, vizCanvas.width, vizCanvas.height);
    const bars = 42;
    const t = Date.now() * 0.004;
    for (let i = 0; i < bars; i++) {
      const h = audioCtx ? 20 + Math.abs(Math.sin(t + i * 0.4)) * 80 : 8 + Math.abs(Math.sin(t + i)) * 16;
      vizCtx.fillStyle = getAccentColor();
      const w = vizCanvas.width / bars - 3;
      vizCtx.fillRect(i * (w + 3), vizCanvas.height - h, w, h);
    }
    requestAnimationFrame(drawViz);
  }
  drawViz();

  /* LAB 3: PHYSICS PIT */
  const physicsCanvas = $('#physics-canvas');
  const physicsCtx = physicsCanvas.getContext('2d');
  let balls = [];
  function resizePhysics() {
    physicsCanvas.width = physicsCanvas.clientWidth;
    physicsCanvas.height = physicsCanvas.clientHeight;
  }
  setTimeout(resizePhysics, 50);
  window.addEventListener('resize', resizePhysics);
  $('#physics-spawn').addEventListener('click', () => {
    for (let i = 0; i < 10; i++) {
      balls.push({
        x: Math.random() * physicsCanvas.width,
        y: 20,
        vx: (Math.random() - 0.5) * 6,
        vy: Math.random() * 2,
        r: 9 + Math.random() * 10,
        hue: Math.random() * 360
      });
    }
    unlock('physics', 'Physics Tinkerer');
  });
  $('#physics-clear').addEventListener('click', () => { balls = []; });
  function physicsLoop() {
    physicsCtx.clearRect(0, 0, physicsCanvas.width, physicsCanvas.height);
    const gravity = +$('#gravity-slider').value * 0.03;
    const repel = $('#physics-repel').checked;
    const rect = physicsCanvas.getBoundingClientRect();
    const px = mx - rect.left, py = my - rect.top;

    balls.forEach(b => {
      b.vy += gravity;
      if (repel) {
        const dx = b.x - px, dy = b.y - py;
        const d = Math.hypot(dx, dy);
        if (d < 110 && d > 1) {
          b.vx += (dx / d) * 0.55;
          b.vy += (dy / d) * 0.55;
        }
      }
      b.x += b.vx; b.y += b.vy;
      if (b.x - b.r < 0 || b.x + b.r > physicsCanvas.width) b.vx *= -0.9;
      if (b.y + b.r > physicsCanvas.height) { b.y = physicsCanvas.height - b.r; b.vy *= -0.78; }
      physicsCtx.beginPath();
      physicsCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      physicsCtx.fillStyle = `hsl(${b.hue} 90% 62%)`;
      physicsCtx.fill();
    });
    requestAnimationFrame(physicsLoop);
  }
  physicsLoop();

  /* LAB 4: THEME STUDIO */
  $('#var-hue').addEventListener('input', e => {
    document.documentElement.style.setProperty('--accent-h', e.target.value);
    unlock('theme', 'Theme Explorer');
  });
  $('#var-sat').addEventListener('input', e => {
    document.documentElement.style.setProperty('--accent-s', `${e.target.value}%`);
  });
  $('#var-radius').addEventListener('input', e => {
    document.documentElement.style.setProperty('--radius', `${e.target.value}px`);
  });
  $('#var-glow').addEventListener('input', e => {
    document.documentElement.style.setProperty('--glow', `${e.target.value}px`);
  });
  $('#theme-reset').addEventListener('click', () => {
    document.documentElement.style.removeProperty('--accent-h');
    document.documentElement.style.removeProperty('--accent-s');
    document.documentElement.style.removeProperty('--radius');
    document.documentElement.style.removeProperty('--glow');
    showToast('Theme variables reset');
  });

  /* LAB 5: TARGET RUSH */
  const gameArea = $('#game-area');
  let gameTimer = null, gameScore = 0;
  $('#game-best').textContent = store.get('nexus_best', 0);
  $('#stat-best').textContent = store.get('nexus_best', 0);
  $('#game-start').addEventListener('click', () => {
    gameScore = 0;
    let timeLeft = 20;
    $('#game-score').textContent = 0;
    $('#game-time').textContent = timeLeft;
    gameArea.innerHTML = '';
    clearInterval(gameTimer);
    function spawn() {
      gameArea.innerHTML = '';
      const dot = document.createElement('button');
      dot.className = 'target-dot';
      dot.style.left = `${15 + Math.random() * (gameArea.clientWidth - 72)}px`;
      dot.style.top = `${15 + Math.random() * (gameArea.clientHeight - 72)}px`;
      dot.addEventListener('click', () => {
        gameScore++;
        $('#game-score').textContent = gameScore;
        spawn();
      });
      gameArea.appendChild(dot);
    }
    spawn();
    gameTimer = setInterval(() => {
      timeLeft--;
      $('#game-time').textContent = timeLeft;
      if (timeLeft <= 0) {
        clearInterval(gameTimer);
        gameArea.innerHTML = `<span class="muted">Time! Final Score: ${gameScore}</span>`;
        const best = Math.max(store.get('nexus_best', 0), gameScore);
        store.set('nexus_best', best);
        $('#game-best').textContent = best;
        $('#stat-best').textContent = best;
        unlock('game', 'Target Rusher');
      }
    }, 1000);
  });

  /* ---------- SKILL RADAR CHART ---------- */
  const radarCanvas = $('#radar-canvas');
  const radarCtx = radarCanvas.getContext('2d');
  const radarLabels = ['Frontend', 'JavaScript', 'Canvas', 'Audio', 'UI/UX', 'Problem'];
  const radarValues = [90, 85, 78, 74, 88, 92];
  function drawRadar() {
    const w = radarCanvas.width, h = radarCanvas.height;
    const cx = w / 2, cy = h / 2, radius = 125;
    radarCtx.clearRect(0, 0, w, h);
    const accent = getAccentColor();

    for (let ring = 1; ring <= 4; ring++) {
      radarCtx.beginPath();
      radarLabels.forEach((_, i) => {
        const angle = (Math.PI * 2 * i) / radarLabels.length - Math.PI / 2;
        const r = (radius * ring) / 4;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        i === 0 ? radarCtx.moveTo(x, y) : radarCtx.lineTo(x, y);
      });
      radarCtx.closePath();
      radarCtx.strokeStyle = 'rgba(148,163,184,0.25)';
      radarCtx.stroke();
    }

    radarCtx.beginPath();
    radarValues.forEach((val, i) => {
      const angle = (Math.PI * 2 * i) / radarLabels.length - Math.PI / 2;
      const r = (radius * val) / 100;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      i === 0 ? radarCtx.moveTo(x, y) : radarCtx.lineTo(x, y);
    });
    radarCtx.closePath();
    radarCtx.fillStyle = accent;
    radarCtx.globalAlpha = 0.25;
    radarCtx.fill();
    radarCtx.globalAlpha = 1;
    radarCtx.strokeStyle = accent;
    radarCtx.lineWidth = 2;
    radarCtx.stroke();

    radarLabels.forEach((label, i) => {
      const angle = (Math.PI * 2 * i) / radarLabels.length - Math.PI / 2;
      const x = cx + Math.cos(angle) * (radius + 22);
      const y = cy + Math.sin(angle) * (radius + 22);
      radarCtx.fillStyle = '#94a3b8';
      radarCtx.font = '12px system-ui';
      radarCtx.textAlign = 'center';
      radarCtx.fillText(label, x, y);
    });
  }
  $$('#radar-controls input').forEach(input => {
    input.addEventListener('input', () => {
      const idx = +input.dataset.skill;
      radarValues[idx] = +input.value;
      input.nextElementSibling.textContent = input.value;
      drawRadar();
    });
  });
  drawRadar();

  /* ---------- JOURNEY SCRUBBER ---------- */
  const milestones = [
    { year: '2023', title: 'Foundation', desc: 'Learned semantic HTML, CSS layout systems, and browser fundamentals.' },
    { year: '2024', title: 'JavaScript & DOM', desc: 'Built interactive components, local-storage tools, and canvas experiments.' },
    { year: '2025', title: 'Web APIs', desc: 'Explored Web Audio, Physics simulations, and custom rendering pipelines.' },
    { year: '2026', title: 'Interactive Systems', desc: 'Combining UI polish with command palettes, games, and live playgrounds.' }
  ];
  $('#journey-range').addEventListener('input', e => {
    const m = milestones[+e.target.value];
    $('#journey-year').textContent = m.year;
    $('#journey-title').textContent = m.title;
    $('#journey-desc').textContent = m.desc;
    const card = $('#journey-card');
    card.style.transform = 'scale(0.97)';
    setTimeout(() => { card.style.transform = ''; }, 120);
  });

  /* ---------- SIGNAL FORM + LOCAL WALL ---------- */
  const wallList = $('#wall-list');
  function renderWall() {
    const msgs = store.get('nexus_wall', []);
    wallList.innerHTML = msgs.length
      ? msgs.map(m => `<li><strong>${m.name}</strong> (${m.email}): ${m.msg}</li>`).join('')
      : '<li class="muted">No messages yet.</li>';
  }
  renderWall();
  $('#signal-form').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#sig-name').value.trim();
    const email = $('#sig-email').value.trim();
    const msg = $('#sig-msg').value.trim();
    const status = $('#sig-status');
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !msg) {
      status.textContent = 'Please fill all fields with a valid email.';
      return;
    }
    const msgs = store.get('nexus_wall', []);
    msgs.unshift({ name, email, msg });
    store.set('nexus_wall', msgs.slice(0, 12));
    renderWall();
    status.textContent = `Signal transmitted from ${name}!`;
    e.target.reset();
    for (let i = 0; i < 25; i++) {
      const a = Math.random() * Math.PI * 2;
      burstParticles.push({ x: mx, y: my, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, life: 1 });
    }
    unlock('signal', 'Signal Sender');
  });

  /* ---------- COMMAND PALETTE ---------- */
  const cmdModal = $('#cmd-modal');
  const cmdInput = $('#cmd-input');
  const cmdResults = $('#cmd-results');
  const commands = [
    { name: 'help', desc: 'List available commands', run: () => showToast('Commands: help, theme, confetti, matrix, goto lab, reset') },
    { name: 'theme light', desc: 'Switch to light theme', run: () => setTheme(1) },
    { name: 'theme dark', desc: 'Switch to dark theme', run: () => setTheme(0) },
    { name: 'theme neon', desc: 'Switch to neon theme', run: () => setTheme(2) },
    { name: 'theme sunset', desc: 'Switch to sunset theme', run: () => setTheme(3) },
    { name: 'confetti', desc: 'Burst particles at cursor', run: () => $('#hero-confetti').click() },
    { name: 'matrix', desc: 'Toggle Matrix rain overlay', run: () => { state.matrixMode = !state.matrixMode; showToast(`Matrix: ${state.matrixMode ? 'ON' : 'OFF'}`); unlock('matrix', 'Matrix Hacker'); } },
    { name: 'goto lab', desc: 'Scroll to interactive lab', run: () => $('#lab').scrollIntoView({ behavior: 'smooth' }) },
    { name: 'goto projects', desc: 'Scroll to projects', run: () => $('#projects').scrollIntoView({ behavior: 'smooth' }) },
    { name: 'reset', desc: 'Clear local storage & reload', run: () => { localStorage.clear(); location.reload(); } }
  ];
  function renderCommands(q = '') {
    const filtered = commands.filter(c => c.name.includes(q.toLowerCase()) || c.desc.toLowerCase().includes(q.toLowerCase()));
    cmdResults.innerHTML = filtered.map(c => `<li data-cmd="${c.name}"><strong>${c.name}</strong> — ${c.desc}</li>`).join('');
    $$('li', cmdResults).forEach(li => {
      li.addEventListener('click', () => {
        const cmd = commands.find(c => c.name === li.dataset.cmd);
        if (cmd) cmd.run();
        closeCmd();
      });
    });
  }
  function openCmd() {
    cmdModal.classList.remove('hidden');
    cmdInput.value = '';
    renderCommands();
    cmdInput.focus();
    unlock('cmd', 'Command Runner');
  }
  function closeCmd() { cmdModal.classList.add('hidden'); }
  $('#cmd-open').addEventListener('click', openCmd);
  $('#cmd-hint').addEventListener('click', openCmd);
  $('#cmd-close').addEventListener('click', closeCmd);
  cmdInput.addEventListener('input', e => renderCommands(e.target.value));
  cmdInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const q = cmdInput.value.trim().toLowerCase();
      const match = commands.find(c => c.name === q);
      if (match) { match.run(); closeCmd(); }
      else showToast('Unknown command. Type "help".');
    }
  });
  window.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      cmdModal.classList.contains('hidden') ? openCmd() : closeCmd();
    }
    if (e.key === 'Escape') { closeCmd(); closeDemo(); }
  });

  /* ---------- SECRET KONAMI CODE ---------- */
  const konami = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let kIdx = 0;
  window.addEventListener('keydown', e => {
    if (e.key === konami[kIdx]) {
      kIdx++;
      if (kIdx === konami.length) {
        kIdx = 0;
        state.matrixMode = true;
        document.documentElement.style.setProperty('--accent-h', '130');
        showToast('🕹️ Konami Code activated: Matrix Mode!');
        unlock('matrix', 'Matrix Hacker');
      }
    } else {
      kIdx = 0;
    }
  });
});
