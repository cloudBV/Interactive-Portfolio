document.addEventListener('DOMContentLoaded', () => {
  /* ---------- 1. THEME TOGGLE ---------- */
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('theme') || 'dark';
  root.setAttribute('data-theme', savedTheme);
  themeBtn.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

  themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    themeBtn.textContent = next === 'dark' ? '☀️' : '🌙';
  });

  /* ---------- 2. TYPING EFFECT ---------- */
  const phrases = [
    'interactive web experiences.',
    'clean front-end interfaces.',
    'browser-based tools.',
    'things that work on GitHub Pages.'
  ];
  const typingEl = document.getElementById('typing-text');
  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function typeLoop() {
    const current = phrases[phraseIndex];
    if (!deleting) {
      typingEl.textContent = current.slice(0, ++charIndex);
      if (charIndex === current.length) {
        deleting = true;
        return setTimeout(typeLoop, 1400);
      }
    } else {
      typingEl.textContent = current.slice(0, --charIndex);
      if (charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
      }
    }
    setTimeout(typeLoop, deleting ? 40 : 75);
  }
  typeLoop();

  /* ---------- 3. PROJECT FILTER + SEARCH ---------- */
  const cards = [...document.querySelectorAll('.project-card')];
  const filterBtns = document.querySelectorAll('.filter-btn');
  const searchInput = document.getElementById('project-search');
  const noResults = document.getElementById('no-results');
  let activeFilter = 'all';

  function applyFilters() {
    const query = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach(card => {
      const categoryMatch =
        activeFilter === 'all' || card.dataset.category.includes(activeFilter);
      const textMatch =
        card.dataset.title.toLowerCase().includes(query) ||
        card.textContent.toLowerCase().includes(query);

      const show = categoryMatch && textMatch;
      card.classList.toggle('hidden', !show);
      if (show) visibleCount++;
    });

    noResults.classList.toggle('hidden', visibleCount > 0);
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      applyFilters();
    });
  });
  searchInput.addEventListener('input', applyFilters);

  /* ---------- 4. SKILL BAR ANIMATION ---------- */
  const fills = document.querySelectorAll('.fill');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.width = entry.target.dataset.width;
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  fills.forEach(fill => observer.observe(fill));

  /* ---------- 5. RANDOM QUOTE GENERATOR ---------- */
  const quotes = [
    '"First, solve the problem. Then, write the code." — John Johnson',
    '"Simplicity is the soul of efficiency." — Austin Freeman',
    '"Make it work, make it right, make it fast." — Kent Beck',
    '"Code is like humor. When you have to explain it, it’s bad." — Cory House',
    '"Programs must be written for people to read." — Harold Abelson'
  ];
  const quoteDisplay = document.getElementById('quote-display');
  const quoteBtn = document.getElementById('quote-btn');
  let lastQuoteIndex = -1;

  quoteBtn.addEventListener('click', () => {
    let idx;
    do {
      idx = Math.floor(Math.random() * quotes.length);
    } while (idx === lastQuoteIndex && quotes.length > 1);
    lastQuoteIndex = idx;
    quoteDisplay.textContent = quotes[idx];
  });

  /* ---------- 6. CONTACT FORM VALIDATION ---------- */
  const form = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const toast = document.getElementById('toast');

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name || !emailOk || !message) {
      formStatus.textContent = !name
        ? 'Please enter your name.'
        : !emailOk
          ? 'Please enter a valid email address.'
          : 'Please enter a message.';
      formStatus.className = 'form-status error';
      return;
    }

    formStatus.textContent = `Thanks, ${name}! Your message was validated in the browser.`;
    formStatus.className = 'form-status success';
    showToast('Message ready! (Connect a form service to send it.)');
    form.reset();
  });

  /* ---------- 7. FOOTER YEAR ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();
});
