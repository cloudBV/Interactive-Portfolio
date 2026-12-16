document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];
  const store = {
    get(k, fb) { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch { return fb; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  /* ---------- DATA: PROJECTS / EXPERIENCE / SKILLS ---------- */
  const PROJECTS = [
    {
      id: 'atlas-dashboard',
      title: 'Atlas Analytics Dashboard',
      category: 'webapp',
      categoryLabel: 'Web App',
      year: '2025',
      summary: 'Modular reporting interface with filterable charts, saved views, and keyboard-first navigation.',
      skills: ['JavaScript', 'UI Architecture', 'Data Viz'],
      caseStudy: {
        problem: 'Teams needed a fast, low-friction way to inspect large datasets without heavy client bundles.',
        solution: 'Built a component-driven dashboard with client-side state, virtualized lists, and shareable filter URLs.',
        impact: ['60% faster initial load', 'Keyboard-accessible navigation', 'Reusable chart card system'],
        demoType: 'theme'
      }
    },
    {
      id: 'canvas-studio',
      title: 'Glow Canvas Studio',
      category: 'interactive',
      categoryLabel: 'Interactive',
      year: '2025',
      summary: 'Browser drawing tool featuring symmetric neon brushes, live HSL controls, and one-click PNG export.',
      skills: ['Canvas API', 'UI Architecture', 'Interaction'],
      caseStudy: {
        problem: 'Wanted a zero-dependency canvas editor that feels immediate and exports clean assets.',
        solution: 'Layered pointer events with shadow-blur strokes, mirror-symmetry math, and client-side PNG encoding.',
        impact: ['Smooth 60fps drawing', 'Symmetry mode', 'Instant local export'],
        demoType: 'paint'
      }
    },
    {
      id: 'synth-pads',
      title: 'Browser Synth & Visualizer',
      category: 'interactive',
      categoryLabel: 'Interactive',
      year: '2024',
      summary: '8-pad Web Audio synthesizer with arpeggio sequencer and real-time bar visualizer.',
      skills: ['Web Audio', 'Canvas API', 'Interaction'],
      caseStudy: {
        problem: 'Demonstrate audio synthesis in the browser with zero external libraries.',
        solution: 'Used Web Audio oscillators/gain envelopes and an animated canvas visualizer synced to playback.',
        impact: ['Polyphonic pads', 'Loopable arpeggio', 'Lightweight audio engine'],
        demoType: 'synth'
      }
    },
    {
      id: 'design-lab',
      title: 'Design System & Component Lab',
      category: 'tooling',
      categoryLabel: 'Tooling & UI',
      year: '2024',
      summary: 'Accessible component library with tokenized theming, focus states, and responsive layout primitives.',
      skills: ['UI Architecture', 'Accessibility', 'JavaScript'],
      caseStudy: {
        problem: 'Inconsistent UI patterns slowed down new feature delivery.',
        solution: 'Created reusable buttons, cards, modals, and form patterns driven by CSS variables.',
        impact: ['40% less CSS duplication', 'Consistent focus accessibility', 'Live theme token studio'],
        demoType: 'theme'
      }
    },
    {
      id: 'physics-sandbox',
      title: 'Physics Sandbox',
      category: 'interactive',
      categoryLabel: 'Interactive',
      year: '2025',
      summary: '2D gravity and collision toy with mouse repulsion and adjustable simulation parameters.',
      skills: ['Canvas API', 'JavaScript', 'Interaction'],
      caseStudy: {
        problem: 'Explore real-time physics loops without a heavy engine.',
        solution: 'Implemented lightweight particle velocity, wall collisions, and cursor repulsion forces.',
        impact: ['Zero library overhead', 'Live gravity slider', 'Click-to-spawn interactivity'],
        demoType: 'physics'
      }
    },
    {
      id: 'focus-rush',
      title: 'Focus Rush Micro-Game',
      category: 'interactive',
      categoryLabel: 'Interactive',
      year: '2024',
      summary: 'Timed reaction mini-game with local high-score persistence and instant replay loop.',
      skills: ['JavaScript', 'Interaction', 'UI Architecture'],
      caseStudy: {
        problem: 'Build a tight, replayable game loop that runs in under a few kilobytes of JS.',
        solution: 'Used request-state timing, DOM target spawning, and localStorage best-score tracking.',
        impact: ['Instant start/replay', 'Persistent high score', 'Responsive hit targets'],
        demoType: 'game'
      }
    }
  ];

  const EXPERIENCE = [
    {
      year: '2025–Now',
      role: 'Front-End Engineer · Product & Interactive UI',
      points: [
        'Designing and shipping customer-facing interfaces with vanilla JS and modern CSS.',
        'Building reusable UI systems, interaction prototypes, and browser-native media tools.',
        'Focusing on performance budgets, accessibility, and static-first deployment.'
      ]
    },
    {
      year: '2024',
      role: 'Web Developer · Client Projects',
      points: [
        'Delivered responsive dashboards, landing pages, and interactive prototypes.',
        'Collaborated on UX flows, component states, and cross-browser QA.'
      ]
    },
    {
      year: '2023',
      role: 'Junior Developer · Foundations',
      points: [
        'Built semantic HTML/CSS layouts and learned DOM, Canvas, and Git workflows.',
        'Started publishing interactive experiments and portfolio tools on GitHub Pages.'
      ]
    }
  ];

  const SKILLS = [
    { name: 'JavaScript', level: 88, desc: 'DOM, state, Canvas 2D, Web Audio, localStorage.' },
    { name: 'UI Architecture', level: 85, desc: 'Responsive layouts, design tokens, component patterns.' },
    { name: 'Canvas API', level: 80, desc: 'Custom rendering, animation loops, visualizers.' },
    { name: 'Interaction', level: 86, desc: 'Micro-interactions, keyboard UX, motion polish.' },
    { name: 'Web Audio', level: 74, desc: 'Oscillators, envelopes, browser sound toys.' },
    { name: 'Accessibility', level: 82, desc: 'Semantic HTML, focus management, reduced-motion.' }
  ];

  /* ---------- STATE & HELPERS ---------- */
  let interactions = store.get('pf_interactions', 0);
  const bumpInteraction = (n = 1) => {
    interactions += n;
    store.set('pf_interactions', interactions);
    $('#stat-interactions').textContent = interactions;
  };
  $('#stat-interactions').textContent = interactions;
  $('#stat-projects').textContent = PROJECTS.length;
  $('#year').textContent = new Date().getFullYear();

  const toast = $('#toast');
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  /* ---------- THEME + SOUND + CLOCK ---------- */
  const root = document.documentElement;
  const themeBtn = $('#theme-toggle');
  let currentTheme = store.get('pf_theme', 'dark');
  root.setAttribute('data-theme', currentTheme);
  themeBtn.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
  themeBtn.addEventListener('click', () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', currentTheme);
    store.set('pf_theme', currentTheme);
    themeBtn.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
    bumpInteraction();
  });

  let soundOn = store.get('pf_sound', false);
  let audioCtx = null;
  const soundBtn = $('#sound-toggle');
  soundBtn.textContent = soundOn ? '🔊' : '🔇';
  function beep(freq = 520, dur = 0.06, vol = 0.04) {
    if (!soundOn) return;
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + dur);
  }
  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    store.set('pf_sound', soundOn);
    soundBtn.textContent = soundOn ? '🔊' : '🔇';
    if (soundOn) beep(620);
  });

  setInterval(() => {
    $('#clock').textContent = new Date().toLocaleTimeString([], { hour12: false });
  }, 1000);

  /* ---------- COPY EMAIL ---------- */
  $$('#copy-email, #copy-email-2').forEach(btn => {
    btn.addEventListener('click', async () => {
      const email = btn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email}`);
      } catch {
        showToast(email);
      }
      beep(700);
      bumpInteraction();
    });
  });

  /* ---------- TYPING EFFECT ---------- */
  const phrases = [
    'clean product interfaces.',
    'interactive web tools.',
    'browser-native experiences.',
    'fast static portfolios.'
  ];
  const typingEl = $('#typing-text');
  let pIdx = 0, cIdx = 0, del = false;
  (function type() {
    const cur = phrases[pIdx];
    typingEl.textContent = del ? cur.slice(0, --cIdx) : cur.slice(0, ++cIdx);
    if (!del && cIdx === cur.length) { del = true; return setTimeout(type, 1300); }
    if (del && cIdx === 0) { del = false; pIdx = (pIdx + 1) % phrases.length; }
    setTimeout(type, del ? 32 : 68);
  })();

  /* ---------- 3D TILT ---------- */
  $$('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${px * 5}deg) rotateX(${-py * 5}deg)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });

  /* ---------- BACKGROUND CONSTELLATION ---------- */
  const bgCanvas = $('#bg-canvas');
  const bgCtx = bgCanvas.getContext('2d');
  let particles = [], mx = innerWidth / 2, my = innerHeight / 2;

  function resizeBg() {
    bgCanvas.width = innerWidth;
    bgCanvas.height = innerHeight;
    const count = Math.min(60, Math.floor(innerWidth / 24));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * bgCanvas.width,
      y: Math.random() * bgCanvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 1 + Math.random() * 1.6
    }));
  }
  resizeBg();
  window.addEventListener('resize', resizeBg);
  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    root.style.setProperty('--mx', `${mx}px`);
    root.style.setProperty('--my', `${my}px`);
  });

  function getAccent() {
    return getComputedStyle(root).getPropertyValue('--accent').trim() || '#60a5fa';
  }
  (function bgLoop() {
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    const accent = getAccent();
    particles.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > bgCanvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > bgCanvas.height) p.vy *= -1;
      bgCtx.beginPath();
      bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      bgCtx.fillStyle = accent;
      bgCtx.globalAlpha = 0.4;
      bgCtx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 110) {
          bgCtx.beginPath();
          bgCtx.moveTo(p.x, p.y);
          bgCtx.lineTo(q.x, q.y);
          bgCtx.strokeStyle = accent;
          bgCtx.globalAlpha = (1 - d / 110) * 0.14;
          bgCtx.stroke();
        }
      }
    });
    bgCtx.globalAlpha = 1;
    requestAnimationFrame(bgLoop);
  })();

  /* ---------- RENDER WORK ---------- */
  const grid = $('#project-grid');
  const searchInput = $('#project-search');
  const noResults = $('#no-results');
  const skillBanner = $('#active-skill-banner');
  const activeSkillName = $('#active-skill-name');
  let activeFilter = 'all';
  let activeSkill = '';

  function renderProjects() {
    const q = searchInput.value.trim().toLowerCase();
    const list = PROJECTS.filter(p => {
      const catOk = activeFilter === 'all' || p.category === activeFilter;
      const skillOk = !activeSkill || p.skills.some(s => s.toLowerCase() === activeSkill.toLowerCase());
      const textOk = !q || p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q) || p.skills.join(' ').toLowerCase().includes(q);
      return catOk && skillOk && textOk;
    });

    noResults.classList.toggle('hidden', list.length > 0);
    grid.innerHTML = list.map(p => `
      <article class="project-card">
        <div class="project-top">
          <span class="tag">${p.categoryLabel}</span>
          <span>${p.year}</span>
        </div>
        <h3>${p.title}</h3>
        <p>${p.summary}</p>
        <div class="project-meta">
          ${p.skills.map(s => `<button class="skill-pill" data-skill="${s}">${s}</button>`).join('')}
        </div>
        <div class="project-actions">
          <button class="btn primary case-btn" data-id="${p.id}">Case Study</button>
          ${p.caseStudy.demoType ? `<button class="btn subtle demo-btn" data-demo="${p.caseStudy.demoType}">Live Preview</button>` : ''}
        </div>
      </article>
    `).join('');

    $$('.skill-pill', grid).forEach(b => b.addEventListener('click', () => {
      activeSkill = b.dataset.skill;
      activeSkillName.textContent = activeSkill;
      skillBanner.classList.remove('hidden');
      renderProjects();
      bumpInteraction();
      $('#work').scrollIntoView({ behavior: 'smooth' });
    }));

    $$('.case-btn', grid).forEach(b => b.addEventListener('click', () => {
      const proj = PROJECTS.find(p => p.id === b.dataset.id);
      openCaseStudy(proj);
    }));

    $$('.demo-btn', grid).forEach(b => b.addEventListener('click', () => {
      $('#playground').scrollIntoView({ behavior: 'smooth' });
      switchLabTab(b.dataset.demo);
      bumpInteraction();
    }));
  }

  $$('#project-filters .filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('#project-filters .filter-btn').forEach(x => x.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      renderProjects();
      bumpInteraction();
    });
  });
  searchInput.addEventListener('input', renderProjects);
  $('#clear-skill-filter').addEventListener('click', () => {
    activeSkill = '';
    skillBanner.classList.add('hidden');
    renderProjects();
  });
  $('#view-toggle').addEventListener('click', e => {
    grid.classList.toggle('list-view');
    e.target.textContent = grid.classList.contains('list-view') ? 'Grid View' : 'List View';
    bumpInteraction();
  });
  renderProjects();

  /* ---------- CASE STUDY MODAL ---------- */
  const caseModal = $('#case-modal');
  function openCaseStudy(p) {
    $('#case-category').textContent = `${p.categoryLabel} · ${p.year}`;
    $('#case-title').textContent = p.title;
    $('#case-body').innerHTML = `
      <p>${p.summary}</p>
      <h4>Problem</h4>
      <p>${p.caseStudy.problem}</p>
      <h4>Approach</h4>
      <p>${p.caseStudy.solution}</p>
      <h4>Highlights</h4>
      <ul>${p.caseStudy.impact.map(i => `<li>${i}</li>`).join('')}</ul>
      <h4>Stack</h4>
      <div class="project-meta">${p.skills.map(s => `<span class="chip">${s}</span>`).join('')}</div>
      ${p.caseStudy.demoType ? `<div style="margin-top:1rem"><button class="btn primary" id="case-demo-jump">Open Related Playground Demo</button></div>` : ''}
    `;
    caseModal.classList.remove('hidden');
    bumpInteraction();
    const jump = $('#case-demo-jump');
    if (jump) jump.addEventListener('click', () => {
      caseModal.classList.add('hidden');
      $('#playground').scrollIntoView({ behavior: 'smooth' });
      switchLabTab(p.caseStudy.demoType);
    });
  }
  $('#case-close').addEventListener('click', () => caseModal.classList.add('hidden'));
  caseModal.addEventListener('click', e => { if (e.target === caseModal) caseModal.classList.add('hidden'); });

  /* ---------- EXPERIENCE TABS ---------- */
  const expTabs = $('#exp-tabs');
  const expDisplay = $('#exp-display');
  function renderExp(idx) {
    const e = EXPERIENCE[idx];
    expDisplay.innerHTML = `
      <h4>${e.year}</h4>
      <div class="exp-role">${e.role}</div>
      <ul>${e.points.map(pt => `<li>${pt}</li>`).join('')}</ul>
    `;
    $$('.exp-tab', expTabs).forEach((b, i) => b.classList.toggle('active', i === idx));
  }
  EXPERIENCE.forEach((e, i) => {
    const b = document.createElement('button');
    b.className = 'exp-tab' + (i === 0 ? ' active' : '');
    b.textContent = e.year;
    b.addEventListener('click', () => { renderExp(i); bumpInteraction(); });
    expTabs.appendChild(b);
  });
  renderExp(0);

  /* ---------- SKILLS + RADAR ---------- */
  const skillsGrid = $('#skills-bars');
  skillsGrid.innerHTML = SKILLS.map((s, i) => `
    <div class="skill-card" data-skill="${s.name}">
      <div class="skill-top"><span>${s.name}</span><span>${s.level}%</span></div>
      <div class="bar"><div class="fill" data-width="${s.level}%"></div></div>
      <div class="skill-desc">${s.desc}</div>
    </div>
  `).join('');

  const fillObserver = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.style.width = en.target.dataset.width;
        fillObserver.unobserve(en.target);
      }
    });
  }, { threshold: 0.3 });
  $$('.fill', skillsGrid).forEach(f => fillObserver.observe(f));

  $$('.skill-card', skillsGrid).forEach(c => c.addEventListener('click', () => {
    activeSkill = c.dataset.skill;
    activeSkillName.textContent = activeSkill;
    skillBanner.classList.remove('hidden');
    renderProjects();
    $('#work').scrollIntoView({ behavior: 'smooth' });
    bumpInteraction();
  }));

  const radarCanvas = $('#radar-canvas');
  const radarCtx = radarCanvas.getContext('2d');
  const radarList = $('#radar-list');
  function drawRadar() {
    const w = radarCanvas.width, h = radarCanvas.height;
    const cx = w / 2, cy = h / 2, radius = 120;
    radarCtx.clearRect(0, 0, w, h);
    const accent = getAccent();
    const n = SKILLS.length;

    for (let ring = 1; ring <= 4; ring++) {
      radarCtx.beginPath();
      SKILLS.forEach((_, i) => {
        const a = (Math.PI * 2 * i) / n - Math.PI / 2;
        const r = (radius * ring) / 4;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        i === 0 ? radarCtx.moveTo(x, y) : radarCtx.lineTo(x, y);
      });
      radarCtx.closePath();
      radarCtx.strokeStyle = 'rgba(148,163,184,0.25)';
      radarCtx.stroke();
    }

    radarCtx.beginPath();
    SKILLS.forEach((s, i) => {
      const a = (Math.PI * 2 * i) / n - Math.PI / 2;
      const r = (radius * s.level) / 100;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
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

    SKILLS.forEach((s, i) => {
      const a = (Math.PI * 2 * i) / n - Math.PI / 2;
      const x = cx + Math.cos(a) * (radius + 24);
      const y = cy + Math.sin(a) * (radius + 24);
      radarCtx.fillStyle = '#94a3b8';
      radarCtx.font = '12px system-ui';
      radarCtx.textAlign = 'center';
      radarCtx.fillText(s.name, x, y);
    });

    radarList.innerHTML = SKILLS.map(s => `<li data-skill="${s.name}"><span>${s.name}</span><strong>${s.level}%</strong></li>`).join('');
    $$('li', radarList).forEach(li => li.addEventListener('click', () => {
      activeSkill = li.dataset.skill;
      activeSkillName.textContent = activeSkill;
      skillBanner.classList.remove('hidden');
      renderProjects();
      $('#work').scrollIntoView({ behavior: 'smooth' });
    }));
  }
  drawRadar();

  $('#skill-view-bars').addEventListener('click', () => {
    $('#skills-bars').classList.remove('hidden');
    $('#skills-radar-wrap').classList.add('hidden');
    $('#skill-view-bars').classList.add('active');
    $('#skill-view-radar').classList.remove('active');
  });
  $('#skill-view-radar').addEventListener('click', () => {
    $('#skills-bars').classList.add('hidden');
    $('#skills-radar-wrap').classList.remove('hidden');
    $('#skill-view-radar').classList.add('active');
    $('#skill-view-bars').classList.remove('active');
    drawRadar();
  });

  /* ---------- PLAYGROUND TABS + RESIZEOBSERVER ---------- */
  function switchLabTab(name) {
    $$('.lab-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    $$('.lab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${name}`));
  }
  $$('.lab-tab').forEach(t => t.addEventListener('click', () => {
    switchLabTab(t.dataset.tab);
    bumpInteraction();
  }));

  // Ensure canvases size when visible
  const resizeCanvas = c => {
    if (!c) return;
    const rect = c.getBoundingClientRect();
    if (rect.width > 10 && rect.height > 10) {
      c.width = rect.width;
      c.height = rect.height;
    }
  };
  const ro = new ResizeObserver(entries => {
    entries.forEach(en => resizeCanvas(en.target));
  });
  $$('.lab-canvas, #radar-canvas').forEach(c => ro.observe(c));
  window.addEventListener('resize', () => $$('.lab-canvas').forEach(resizeCanvas));

  /* Canvas Studio */
  const paintCanvas = $('#paint-canvas');
  const paintCtx = paintCanvas.getContext('2d');
  let painting = false, lastPt = null;
  paintCanvas.addEventListener('pointerdown', e => {
    painting = true;
    const r = paintCanvas.getBoundingClientRect();
    lastPt = [e.clientX - r.left, e.clientY - r.top];
  });
  window.addEventListener('pointerup', () => { painting = false; lastPt = null; });
  paintCanvas.addEventListener('pointermove', e => {
    if (!painting) return;
    const r = paintCanvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const size = +$('#brush-size').value;
    const hue = +$('#brush-hue').value;
    const sym = $('#symmetry-mode').checked;
    const stroke = (x1, y1, x2, y2) => {
      paintCtx.strokeStyle = `hsl(${hue} 92% 62%)`;
      paintCtx.lineWidth = size;
      paintCtx.lineCap = 'round';
      paintCtx.shadowBlur = 14;
      paintCtx.shadowColor = paintCtx.strokeStyle;
      paintCtx.beginPath();
      paintCtx.moveTo(x1, y1);
      paintCtx.lineTo(x2, y2);
      paintCtx.stroke();
    };
    stroke(lastPt[0], lastPt[1], x, y);
    if (sym) stroke(paintCanvas.width - lastPt[0], lastPt[1], paintCanvas.width - x, y);
    lastPt = [x, y];
  });
  $('#canvas-clear').addEventListener('click', () => paintCtx.clearRect(0, 0, paintCanvas.width, paintCanvas.height));
  $('#canvas-export').addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = 'glow-canvas.png';
    a.href = paintCanvas.toDataURL('image/png');
    a.click();
  });

  /* Web Audio Synth */
  function playTone(freq, dur = 0.25) {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'triangle';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.1, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + dur);
  }
  $('#audio-init').addEventListener('click', () => {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    audioCtx.resume();
    $('#audio-status').textContent = 'Audio Engine Active';
    bumpInteraction();
  });
  let loopId = null;
  $('#audio-loop').addEventListener('click', () => {
    if (loopId) { clearInterval(loopId); loopId = null; showToast('Arpeggio stopped'); return; }
    const notes = [261.63, 329.63, 392, 523.25];
    let i = 0;
    loopId = setInterval(() => playTone(notes[i++ % notes.length], 0.2), 250);
    showToast('Arpeggio running');
  });
  $$('#pad-grid .pad').forEach(pad => {
    pad.addEventListener('click', () => {
      playTone(+pad.dataset.note);
      pad.classList.add('active');
      setTimeout(() => pad.classList.remove('active'), 150);
      bumpInteraction();
    });
  });

  const vizCanvas = $('#viz-canvas');
  const vizCtx = vizCanvas.getContext('2d');
  (function drawViz() {
    if (vizCanvas.width && vizCanvas.height) {
      vizCtx.clearRect(0, 0, vizCanvas.width, vizCanvas.height);
      const bars = 40, t = Date.now() * 0.004;
      for (let i = 0; i < bars; i++) {
        const h = audioCtx ? 16 + Math.abs(Math.sin(t + i * 0.4)) * (vizCanvas.height - 24) : 8 + Math.abs(Math.sin(t + i)) * 14;
        vizCtx.fillStyle = getAccent();
        const w = vizCanvas.width / bars - 3;
        vizCtx.fillRect(i * (w + 3), vizCanvas.height - h, w, h);
      }
    }
    requestAnimationFrame(drawViz);
  })();

  /* Physics Pit */
  const physicsCanvas = $('#physics-canvas');
  const physicsCtx = physicsCanvas.getContext('2d');
  let balls = [];
  $('#physics-spawn').addEventListener('click', () => {
    for (let i = 0; i < 10; i++) {
      balls.push({
        x: Math.random() * physicsCanvas.width,
        y: 24,
        vx: (Math.random() - 0.5) * 6,
        vy: Math.random() * 2,
        r: 8 + Math.random() * 10,
        hue: Math.random() * 360
      });
    }
    bumpInteraction();
  });
  $('#physics-clear').addEventListener('click', () => { balls = []; });
  (function physicsLoop() {
    if (physicsCanvas.width && physicsCanvas.height) {
      physicsCtx.clearRect(0, 0, physicsCanvas.width, physicsCanvas.height);
      const g = +$('#gravity-slider').value * 0.03;
      const repel = $('#physics-repel').checked;
      const rect = physicsCanvas.getBoundingClientRect();
      const px = mx - rect.left, py = my - rect.top;
      balls.forEach(b => {
        b.vy += g;
        if (repel) {
          const dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy);
          if (d < 110 && d > 1) { b.vx += (dx / d) * 0.5; b.vy += (dy / d) * 0.5; }
        }
        b.x += b.vx; b.y += b.vy;
        if (b.x - b.r < 0 || b.x + b.r > physicsCanvas.width) b.vx *= -0.9;
        if (b.y + b.r > physicsCanvas.height) { b.y = physicsCanvas.height - b.r; b.vy *= -0.78; }
        physicsCtx.beginPath();
        physicsCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        physicsCtx.fillStyle = `hsl(${b.hue} 88% 60%)`;
        physicsCtx.fill();
      });
    }
    requestAnimationFrame(physicsLoop);
  })();

  /* Target Rush */
  const gameArea = $('#game-area');
  let gameTimer = null;
  $('#game-best').textContent = store.get('pf_best', 0);
  $('#game-start').addEventListener('click', () => {
    let score = 0, left = 20;
    $('#game-score').textContent = 0;
    $('#game-time').textContent = left;
    clearInterval(gameTimer);
    const spawn = () => {
      gameArea.innerHTML = '';
      const dot = document.createElement('button');
      dot.className = 'target-dot';
      dot.style.left = `${15 + Math.random() * Math.max(10, gameArea.clientWidth - 70)}px`;
      dot.style.top = `${15 + Math.random() * Math.max(10, gameArea.clientHeight - 70)}px`;
      dot.addEventListener('click', () => {
        score++;
        $('#game-score').textContent = score;
        spawn();
      });
      gameArea.appendChild(dot);
    };
    spawn();
    gameTimer = setInterval(() => {
      left--;
      $('#game-time').textContent = left;
      if (left <= 0) {
        clearInterval(gameTimer);
        gameArea.innerHTML = `<span class="muted">Time! Final score: ${score}</span>`;
        const best = Math.max(store.get('pf_best', 0), score);
        store.set('pf_best', best);
        $('#game-best').textContent = best;
      }
    }, 1000);
    bumpInteraction();
  });

  /* Theme Studio */
  $('#var-hue').addEventListener('input', e => root.style.setProperty('--accent-h', e.target.value));
  $('#var-sat').addEventListener('input', e => root.style.setProperty('--accent-s', `${e.target.value}%`));
  $('#var-radius').addEventListener('input', e => root.style.setProperty('--radius', `${e.target.value}px`));
  $('#var-glow').addEventListener('input', e => root.style.setProperty('--glow', `${e.target.value}px`));
  $('#theme-reset').addEventListener('click', () => {
    ['--accent-h','--accent-s','--radius','--glow'].forEach(v => root.style.removeProperty(v));
    showToast('Theme reset');
  });

  /* ---------- CONTACT FORM + LOCAL WALL ---------- */
  const wallList = $('#wall-list');
  function renderWall() {
    const msgs = store.get('pf_wall', []);
    wallList.innerHTML = msgs.length
      ? msgs.map(m => `<li><strong>${m.name}</strong>: ${m.msg}</li>`).join('')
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
      status.textContent = 'Please enter a valid name, email, and message.';
      return;
    }
    const msgs = store.get('pf_wall', []);
    msgs.unshift({ name, email, msg });
    store.set('pf_wall', msgs.slice(0, 10));
    renderWall();
    status.textContent = `Thanks ${name}! Saved locally.`;
    e.target.reset();
    beep(680);
    bumpInteraction();
  });

  /* ---------- COMMAND PALETTE ---------- */
  const cmdModal = $('#cmd-modal');
  const cmdInput = $('#cmd-input');
  const cmdResults = $('#cmd-results');
  const commands = [
    { name: 'work', desc: 'Scroll to Selected Work', run: () => $('#work').scrollIntoView({ behavior: 'smooth' }) },
    { name: 'about', desc: 'Scroll to About & Experience', run: () => $('#about').scrollIntoView({ behavior: 'smooth' }) },
    { name: 'skills', desc: 'Scroll to Toolkit', run: () => $('#skills').scrollIntoView({ behavior: 'smooth' }) },
    { name: 'playground', desc: 'Scroll to Interactive Playground', run: () => $('#playground').scrollIntoView({ behavior: 'smooth' }) },
    { name: 'contact', desc: 'Scroll to Contact', run: () => $('#contact').scrollIntoView({ behavior: 'smooth' }) },
    { name: 'theme light', desc: 'Switch to light theme', run: () => { currentTheme = 'light'; root.setAttribute('data-theme', 'light'); store.set('pf_theme', 'light'); themeBtn.textContent = '🌙'; } },
    { name: 'theme dark', desc: 'Switch to dark theme', run: () => { currentTheme = 'dark'; root.setAttribute('data-theme', 'dark'); store.set('pf_theme', 'dark'); themeBtn.textContent = '☀️'; } }
  ];
  function renderCmd(q = '') {
    const list = commands.filter(c => c.name.includes(q.toLowerCase()) || c.desc.toLowerCase().includes(q.toLowerCase()));
    cmdResults.innerHTML = list.map(c => `<li data-cmd="${c.name}"><strong>${c.name}</strong> — ${c.desc}</li>`).join('');
    $$('li', cmdResults).forEach(li => li.addEventListener('click', () => {
      commands.find(c => c.name === li.dataset.cmd)?.run();
      cmdModal.classList.add('hidden');
    }));
  }
  $('#cmd-open').addEventListener('click', () => {
    cmdModal.classList.remove('hidden');
    cmdInput.value = '';
    renderCmd();
    cmdInput.focus();
  });
  $('#cmd-close').addEventListener('click', () => cmdModal.classList.add('hidden'));
  cmdInput.addEventListener('input', e => renderCmd(e.target.value));
  cmdInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const match = commands.find(c => c.name === cmdInput.value.trim().toLowerCase());
      if (match) { match.run(); cmdModal.classList.add('hidden'); }
    }
  });
  window.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      cmdModal.classList.contains('hidden') ? $('#cmd-open').click() : cmdModal.classList.add('hidden');
    }
    if (e.key === 'Escape') {
      cmdModal.classList.add('hidden');
      caseModal.classList.add('hidden');
    }
  });

  /* ---------- ACTIVE NAV ON SCROLL ---------- */
  const sections = ['hero', 'work', 'about', 'skills', 'playground', 'contact'];
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        $$('.nav-link').forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === `#${en.target.id}`);
        });
      }
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach(id => { const el = document.getElementById(id); if (el) navObserver.observe(el); });

  $('#back-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
});
