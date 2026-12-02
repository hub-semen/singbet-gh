// Partner links (also hardcoded in index.html for no-JS). Every element with data-cta="<key>" gets this href.
const CTA_LINKS = {
  vodds: 'https://vodds.com/bookmakers/?utm_source=singbet-top',
};

document.querySelectorAll('[data-cta]').forEach((el) => {
  const url = CTA_LINKS[el.dataset.cta];
  if (!url || url === '#') return;
  el.href = url;
  el.target = '_blank';
  el.rel = 'nofollow sponsored noopener';
});

// Hero scoreboard: cycles through fictitious settlement scenarios with a split-flap effect.
// Scenario 1 is also in the HTML, so the board reads correctly without JS.
const board = document.getElementById('board');
if (board) {
  const SCENARIOS = [
    { home: 'Lions FC', away: 'Tigers FC', hs: '1', as: '1', line: '−0.25', res: 'Moitié perdue', k: 'halfloss', back: '50 €' },
    { home: 'Dragons', away: 'Phoenix United', hs: '2', as: '1', line: '−0.75', res: 'Moitié gagnée', k: 'halfwin', back: '145 €' },
    { home: 'Harbour City', away: 'River Rangers', hs: '2', as: '0', line: '−1.5', res: 'Gagné', k: 'win', back: '190 €' },
    { home: 'Eastern Stars', away: 'Comets', hs: '1', as: '0', line: '−1', res: 'Remboursé', k: 'push', back: '100 €' },
  ];
  const el = (k) => board.querySelector(`[data-b="${k}"]`);
  const dots = [...board.querySelectorAll('.board-dots i')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0;
  let paused = false;

  const setFlap = (node, value) => {
    if (node.textContent === value) return;
    if (reduced) { node.textContent = value; return; }
    node.classList.remove('flip');
    void node.offsetWidth; // restart the animation
    node.classList.add('flip');
    setTimeout(() => { node.textContent = value; }, 180);
  };

  const show = (n) => {
    const s = SCENARIOS[n];
    el('home').textContent = s.home;
    el('away').textContent = s.away;
    ['hs', 'as', 'line', 'back'].forEach((k) => setFlap(el(k), s[k]));
    const res = el('res');
    res.textContent = s.res;
    res.dataset.k = s.k;
    el('step').textContent = `Scénario ${n + 1}/${SCENARIOS.length}`;
    dots.forEach((d, j) => d.classList.toggle('on', j === n));
  };

  board.addEventListener('mouseenter', () => { paused = true; });
  board.addEventListener('mouseleave', () => { paused = false; });
  if (!reduced) {
    setInterval(() => {
      if (paused || document.hidden) return;
      i = (i + 1) % SCENARIOS.length;
      show(i);
    }, 3600);
  }
}

// Asian handicap simulator: 100 € on the favourite at 1.90.
// Quarter lines (−0.25, −0.75) split the stake into two half-bets on the neighbouring lines.
const hdp = document.getElementById('hdp-tool');
if (hdp) {
  const STAKE = 100;
  const ODDS = 1.9;
  const fmtLine = (h) => (h === 0 ? '0' : (h > 0 ? '+' : '−') + Math.abs(h));
  const fmtMoney = (n) => `${Math.round(n * 100) / 100} €`.replace('.', ',');
  const settle = (diff, h) => {
    const adj = diff + h;
    if (adj > 0) return 'win';
    if (adj === 0) return 'push';
    return 'loss';
  };
  const PART = { win: 'gain', push: 'remboursement', loss: 'perte' };
  const LABEL = { win: 'Gagné', halfwin: 'Moitié gagnée', push: 'Remboursé', halfloss: 'Moitié perdue', loss: 'Perdu' };
  const state = { line: -0.25, diff: 0 };
  const out = (k) => hdp.querySelector(`[data-out="${k}"]`);

  const render = () => {
    const { line, diff } = state;
    const isQuarter = Math.abs(line * 4) % 2 === 1;
    const halves = isQuarter ? [line + 0.25, line - 0.25] : [line];
    const part = STAKE / halves.length;
    const results = halves.map((h) => settle(diff, h));
    const back = results.reduce((sum, r) => sum + (r === 'win' ? part * ODDS : r === 'push' ? part : 0), 0);

    let kind;
    if (back === STAKE * ODDS) kind = 'win';
    else if (back > STAKE) kind = 'halfwin';
    else if (back === STAKE) kind = 'push';
    else if (back > 0) kind = 'halfloss';
    else kind = 'loss';

    const badge = out('badge');
    badge.textContent = LABEL[kind];
    badge.dataset.k = kind;
    out('money').textContent = fmtMoney(back);
    out('explain').textContent = isQuarter
      ? `La mise est divisée entre ${fmtLine(halves[0])} et ${fmtLine(halves[1])} : ${PART[results[0]]} sur ${fmtLine(halves[0])}, ${PART[results[1]]} sur ${fmtLine(halves[1])}.`
      : `Écart final ${diff > 0 ? '+' : diff < 0 ? '−' : ''}${Math.abs(diff)} avec la ligne ${fmtLine(line)} : ${PART[results[0]]} de la mise.`;
  };

  hdp.querySelectorAll('.seg').forEach((seg) => {
    seg.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === btn));
      state[seg.dataset.group] = Number(btn.dataset.v);
      render();
    });
  });
  render();
}

// Copy promo code
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const text = document.getElementById(btn.dataset.copy)?.textContent.trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = 'Copié ✓';
    } catch {
      btn.textContent = text;
    }
    setTimeout(() => { btn.textContent = 'Copier'; }, 1800);
  });
});

// Screenshot lightbox: links keep working as plain image links when <dialog> is unsupported
const lightbox = document.getElementById('lightbox');
if (lightbox && typeof lightbox.showModal === 'function') {
  const lbImg = lightbox.querySelector('img');
  const lbTitle = lightbox.querySelector('.lightbox-title');
  document.querySelectorAll('[data-lightbox]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const thumb = link.querySelector('img');
      lbImg.src = link.href;
      lbImg.alt = thumb?.alt || '';
      lbTitle.textContent = lbImg.alt;
      lightbox.showModal();
    });
  });
  // Close on the button or a click on the backdrop (the dialog itself, outside the card)
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.closest('.lightbox-close')) lightbox.close();
  });
}

const canObserve = 'IntersectionObserver' in window;

// Fade-in blocks on scroll
if (canObserve) {
  document.documentElement.classList.add('js');
  let firstBatch = true;
  const revealer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      // Blocks already on screen at load appear without animation
      if (firstBatch) entry.target.style.transition = 'none';
      entry.target.classList.add('in');
      revealer.unobserve(entry.target);
    });
    firstBatch = false;
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach((el) => revealer.observe(el));
}

// Highlight current section in the sticky subnav and keep the active pill visible
const navRow = document.querySelector('.subnav-row');
const navLinks = [...document.querySelectorAll('.subnav a')];
if (navLinks.length && canObserve) {
  const byId = new Map(navLinks.map((a) => [a.hash.slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const link = byId.get(entry.target.id);
      if (!link) return;
      navLinks.forEach((a) => a.classList.remove('active'));
      link.classList.add('active');
      navRow.scrollTo({ left: link.offsetLeft - navRow.clientWidth / 2 + link.clientWidth / 2, behavior: 'smooth' });
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  byId.forEach((_, id) => {
    const section = document.getElementById(id);
    if (section) spy.observe(section);
  });
}

document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
