/* Akansh Shrivastava — portfolio interactions (no dependencies) */
(() => {
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = matchMedia('(hover: none)').matches;
let vh = innerHeight, vw = innerWidth;

/* ---------- split headings into words ---------- */
$$('.split').forEach(el => {
  let i = 0;
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          const o = document.createElement('span'); o.className = 'w-i';
          const inn = document.createElement('span'); inn.textContent = p; inn.style.setProperty('--i', i++);
          o.appendChild(inn); frag.appendChild(o);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
});

/* ---------- reveal on scroll ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); e.target.dispatchEvent(new CustomEvent('reveal')); }
}), { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
const observeReveal = el => io.observe(el);
$$('[data-reveal], .split:not(.h1), .sk').forEach(observeReveal);

/* ---------- page load ---------- */
const onLoaded = () => {
  document.body.classList.add('loaded');
  setTimeout(() => $('.hero .h1')?.classList.add('in'), 120);
  fitName();
};
(document.fonts?.ready || Promise.resolve()).then(() => requestAnimationFrame(onLoaded));
addEventListener("load", () => { fitName(); layoutHero(); });

/* ---------- smooth anchor scrolling ---------- */
let scrollAnim = null;
function scrollToY(y) {
  y = clamp(y, 0, document.documentElement.scrollHeight - vh);
  if (RM) { window.scrollTo(0, y); return; }
  cancelAnimationFrame(scrollAnim);
  const start = scrollY, dist = y - start, dur = clamp(Math.abs(dist) * 0.35, 600, 1500), t0 = performance.now();
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const step = now => {
    const t = clamp((now - t0) / dur);
    window.scrollTo(0, start + dist * ease(t));
    if (t < 1) scrollAnim = requestAnimationFrame(step);
  };
  scrollAnim = requestAnimationFrame(step);
}
['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, () => cancelAnimationFrame(scrollAnim), { passive: true }));
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href').slice(1);
  const t = id ? document.getElementById(id) : null;
  if (!t && id !== 'top') return;
  e.preventDefault();
  closeMenu();
  const y = id === 'top' ? 0 : t.getBoundingClientRect().top + scrollY - (id === 'about' ? 0 : 0);
  scrollToY(y);
  history.replaceState(null, '', '#' + id);
  if (t) setTimeout(() => t.focus?.({ preventScroll: true }), 900);
});

/* ---------- header: active link indicator ---------- */
const navLinks = $$('.nav a');
const navInd = $('.nav-ind');
const navTargets = navLinks.map(a => document.getElementById(a.getAttribute('href').slice(1)));
let activeIdx = -1;
function setActive(i) {
  if (i === activeIdx) return;
  activeIdx = i;
  navLinks.forEach((a, j) => { a.classList.toggle('on', j === i); a.toggleAttribute('aria-current', j === i); });
  if (i < 0) { navInd.style.opacity = 0; return; }
  const a = navLinks[i];
  navInd.style.opacity = 1;
  navInd.style.width = a.offsetWidth + 'px';
  navInd.style.transform = `translateX(${a.offsetLeft}px)`;
}
function updateNav() {
  let idx = -1;
  navTargets.forEach((t, i) => { if (t && t.getBoundingClientRect().top <= vh * 0.4) idx = i; });
  setActive(idx);
}

/* ---------- mobile menu ---------- */
const burger = $('.burger'), mnav = $('#mnav');
function closeMenu() {
  if (burger.getAttribute('aria-expanded') !== 'true') return;
  burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu');
  mnav.classList.remove('open'); document.body.style.overflow = '';
  setTimeout(() => { if (!mnav.classList.contains('open')) mnav.hidden = true; }, 700);
}
burger.addEventListener('click', () => {
  if (burger.getAttribute('aria-expanded') === 'true') return closeMenu();
  mnav.hidden = false; requestAnimationFrame(() => mnav.classList.add('open'));
  burger.setAttribute('aria-expanded', 'true'); burger.setAttribute('aria-label', 'Close menu');
  document.body.style.overflow = 'hidden';
  $$('.mnav a').forEach((a, i) => a.style.transitionDelay = (0.15 + i * 0.05) + 's');
});
addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

/* ---------- copy email ---------- */
const toastEl = $('.toast-copy');
let toastT;
function toast(msg) {
  toastEl.textContent = msg; toastEl.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 1800);
}
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  const v = b.dataset.copy;
  try { await navigator.clipboard.writeText(v); }
  catch { const t = document.createElement('textarea'); t.value = v; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
  const l = $('[data-label]', b); l.textContent = 'Copied!'; b.classList.add('ok');
  toast('Email copied — talk soon!');
  setTimeout(() => { l.textContent = 'Copy'; b.classList.remove('ok'); }, 1800);
}));

/* ---------- hero ---------- */
const hero = $('.hero'), copyA = $('.hero-copy-a'), copyB = $('.hero-copy-b');
const portrait = $('#portrait'), tokens = $('.hero-tokens');
const cue = $('.scroll-cue');
function updateHero() {
  const r = hero.getBoundingClientRect();
  const span = hero.offsetHeight - vh;
  const p = clamp(-r.top / span);
  const a = smooth(0, .42, p), b = smooth(.38, .78, p), c = smooth(.12, .62, p), u = smooth(0, .22, p);
  copyA.style.opacity = 1 - a;
  copyA.style.transform = `translateY(${-70 * a}px)`;
  copyA.style.pointerEvents = a > .5 ? 'none' : '';
  copyB.style.opacity = b;
  copyB.style.transform = `translateY(${36 * (1 - b)}px)`;
  tokens.style.setProperty('--sy', (-160 * a) + 'px');
  tokens.style.opacity = 1 - a;
  portrait.style.setProperty('--co', 1 - c);
  portrait.style.setProperty('--po', canvasOK ? c : 1);
  portrait.style.setProperty('--pg', 1 - c);
  portrait.style.setProperty('--uo', 1 - u);
  portrait.style.setProperty('--ps', 1 + .14 * c);
  portrait.style.setProperty('--py', (-vh * .03 * c).toFixed(1));
  $('.hi').style.pointerEvents = u > .6 ? 'none' : '';
  heroVisible = r.bottom > 0;
}
// mouse parallax on tokens
if (!isTouch) hero.addEventListener('pointermove', e => {
  tokens.style.setProperty('--mx', ((e.clientX / vw - .5) * -50) + 'px');
  tokens.style.setProperty('--my', ((e.clientY / vh - .5) * -40) + 'px');
});
// say hi
const hiTexts = ["Hi, I'm Akansh", 'Namaste!', "Let's talk finance", '…or cricket'];
let hiI = 0;
$('.hi').addEventListener('click', e => {
  const b = e.currentTarget; hiI = (hiI + 1) % hiTexts.length;
  $('.hi-txt', b).textContent = hiTexts[hiI];
  b.classList.remove('wave'); void b.offsetWidth; b.classList.add('wave');
});

function layoutHero() {
  const top = copyA.offsetTop + copyA.offsetHeight + (vw < 640 ? 18 : 10);
  let h = Math.max(300, (vh - top) * 1.1), w = h * 413 / 531;
  const maxW = Math.min(vw * (vw < 640 ? .86 : .5), 500);
  if (w > maxW) { w = maxW; }
  portrait.style.setProperty("--pt", top + "px");
  portrait.style.setProperty("--pw", w + "px");
  window.__resample && window.__resample();
}
layoutHero();
(document.fonts?.ready || Promise.resolve()).then(layoutHero);
addEventListener("resize", layoutHero);

/* number portrait (canvas) */
let canvasOK = true, heroVisible = true;
(() => {
  const cv = $('.portrait-canvas'), ctx = cv.getContext('2d');
  const img = new Image(); img.src = $('.portrait-photo').getAttribute('src');
  const ramp = ' .:-=+*1745%$#80';
  let cols, rows, cell, lum, chars, W, H, dpr, mouse = { x: -999, y: -999, on: false }, lens, lctx;
  const sample = () => {
    const rect = portrait.getBoundingClientRect();
    W = rect.width; H = rect.height; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    cell = W < 360 ? 5.2 : 6.4;
    cols = Math.floor(W / cell); rows = Math.floor(H / (cell * 1.25));
    const o = document.createElement('canvas'); o.width = cols; o.height = rows;
    const oc = o.getContext('2d', { willReadFrequently: true });
    oc.drawImage(img, 0, 0, cols, rows);
    let d;
    try { d = oc.getImageData(0, 0, cols, rows).data; }
    catch { canvasOK = false; cv.remove(); updateHero(); return false; }
    lum = new Float32Array(cols * rows); chars = new Array(cols * rows);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = (y * cols + x), k = i * 4;
      let L = (0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]) / 255;
      // background of the photo is light grey — push it to empty
      let dark = clamp((1 - L - 0.08) / 0.85);
      // soft vignette so the portrait dissolves at the edges
      const nx = (x / cols - .5) / .5, ny = (y / rows - .44) / .62;
      const v = clamp(1.25 - Math.sqrt(nx * nx * .9 + ny * ny));
      dark *= smooth(0, .5, v);
      lum[i] = dark;
      chars[i] = ramp[Math.min(ramp.length - 1, Math.floor(dark * ramp.length))];
    }
    lens = document.createElement('canvas'); lens.width = cv.width; lens.height = cv.height; lctx = lens.getContext('2d');
    return true;
  };
  const digits = '0123456789';
  let last = 0;
  const draw = now => {
    requestAnimationFrame(draw);
    if (!heroVisible || !lum) return;
    const fps = mouse.on ? 16 : 110;
    if (now - last < fps) return; last = now;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.font = `500 ${cell * 1.28}px "JetBrains Mono", monospace`;
    ctx.textBaseline = 'top';
    const R = 78;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = y * cols + x, dk = lum[i];
      if (dk < 0.06) continue;
      let ch = chars[i], px = x * cell, py = y * cell * 1.25;
      if (!RM && Math.random() < 0.004) ch = digits[(Math.random() * 10) | 0];
      if (mouse.on) {
        const dx = px - mouse.x, dy = py - mouse.y, dd = Math.hypot(dx, dy);
        if (dd < R) {
          const f = 1 - dd / R;
          if (dd < R * .55) continue; // inside lens, real photo shows
          px += dx / (dd || 1) * f * 10; py += dy / (dd || 1) * f * 10;
          if (Math.random() < .5) ch = digits[(Math.random() * 10) | 0];
        }
      }
      ctx.fillStyle = `rgba(20,20,20,${0.28 + dk * 0.72})`;
      ctx.fillText(ch, px, py);
    }
    if (mouse.on && isFinite(mouse.x) && isFinite(mouse.y)) {
      // lens: the real photograph under the cursor
      lctx.setTransform(1, 0, 0, 1, 0, 0);
      lctx.globalCompositeOperation = 'source-over';
      lctx.clearRect(0, 0, lens.width, lens.height);
      lctx.drawImage(img, 0, 0, lens.width, lens.height);
      lctx.globalCompositeOperation = 'destination-in';
      const g = lctx.createRadialGradient(mouse.x * dpr, mouse.y * dpr, 0, mouse.x * dpr, mouse.y * dpr, R * .62 * dpr);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.75, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = g; lctx.fillRect(0, 0, lens.width, lens.height);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(lens, 0, 0);
      ctx.beginPath(); ctx.arc(mouse.x * dpr, mouse.y * dpr, R * .6 * dpr, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(31,61,255,.9)'; ctx.lineWidth = 2 * dpr; ctx.stroke();
    }
  };
  img.decode().then(() => { if (sample()) requestAnimationFrame(draw); }).catch(() => { canvasOK = false; cv.remove(); updateHero(); });
  portrait.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (W / r.width); mouse.y = (e.clientY - r.top) * (H / r.height); mouse.on = true;
  });
  portrait.addEventListener('pointerleave', () => { mouse.on = false; });
  let rt; window.__resample = () => { clearTimeout(rt); rt = setTimeout(() => img.complete && canvasOK && lum && sample(), 150); };
})();

/* ---------- about statement: words light up with scroll ---------- */
const stmt = $('[data-statement]');
const stmtParts = $$('.w, .tag', stmt);
function updateStatement() {
  const r = stmt.getBoundingClientRect();
  const p = clamp((vh * .88 - r.top) / (vh * .55 + r.height * .3));
  const n = Math.round(p * stmtParts.length);
  stmtParts.forEach((el, i) => el.classList.toggle('lit', i < n));
}

/* ---------- tilt ---------- */
if (!isTouch && !RM) $$('[data-tilt]').forEach(el => {
  el.addEventListener('pointermove', e => {
    if (!el.classList.contains('in')) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    el.style.transition = 'transform .15s ease-out, box-shadow .4s';
    el.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-3px)`;
  });
  el.addEventListener('pointerleave', () => {
    el.style.transition = 'transform .7s cubic-bezier(.22,1,.36,1), box-shadow .4s';
    el.style.transform = '';
  });
});

function countTo(el, to, dur = 900, fmt = v => Math.round(v).toLocaleString("en-IN")) {
  if (RM) { el.textContent = fmt(to); return; }
  const from = el._v ?? 0, t0 = performance.now();
  const f = now => { const t = clamp((now - t0) / dur), e = 1 - Math.pow(1 - t, 3); el.textContent = fmt(lerp(from, to, e)); if (t < 1) requestAnimationFrame(f); else el._v = to; };
  requestAnimationFrame(f);
}

/* ---------- journey ---------- */
const tl = $('#tl'), tlLine = $('.tl-line i'), tlItems = $$('.tl-item');
function updateTimeline() {
  const r = tl.getBoundingClientRect();
  const p = clamp((vh * .6 - r.top) / r.height);
  tlLine.style.setProperty('--tp', p.toFixed(4));
  tlItems.forEach(it => { const n = $('.tl-node', it).getBoundingClientRect(); it.classList.toggle('past', n.top < vh * .6); });
}
$$('.tl-card').forEach((card, i) => {
  const b = $('.tl-top', card);
  b.addEventListener('click', () => {
    const o = !card.classList.contains('open');
    card.classList.toggle('open', o); b.setAttribute('aria-expanded', o);
  });
  if (i === 0 || i === 6) { card.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
});

/* ---------- skills mini demos ---------- */
const whileVisible = (el, fn, every) => {
  let t = null;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !t) { fn(); t = setInterval(fn, every); }
    else if (!e.isIntersecting && t) { clearInterval(t); t = null; }
  }, { threshold: .3 }).observe(el);
};
$$('.chip').forEach(c => c.addEventListener('click', () => { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }));

/* ---------- work ---------- */
$$('.st[data-cycle]').forEach((st, k) => {
  const vals = st.dataset.cycle.split(','); let i = 0;
  whileVisible(st, () => {
    setTimeout(() => {
      i = (i + 1) % vals.length; st.textContent = vals[i];
      st.classList.add('flip'); setTimeout(() => st.classList.remove('flip'), 500);
    }, k * 380);
  }, 2400);
});
(() => {
  const b = $('.st-gov [data-tick]'); let first = true;
  whileVisible(b, () => { countTo(b, first ? 482650 : 470000 + Math.random() * 30000, 1000); first = false; }, 3000);
})();
(() => {
  const g = $('.cal-grid'); for (let i = 0; i < 24; i++) g.appendChild(document.createElement('i'));
  const cells = $$('i', g); let n = 0;
  whileVisible(g, () => { n = (n + 1) % 26; cells.forEach((c, i) => c.classList.toggle('on', i < n)); }, 220);
})();
const PROJ = [
  { cat: 'Event · Investor outreach', title: 'Global Investor Summit 2025', when: 'Management Intern · Confederation of Indian Industry (CII) · Feb – Mar 2025',
    desc: 'A two-month internship with the team behind the Global Investor Summit 2025.',
    list: ['Assisted in the planning, coordination and execution of the summit.', 'Facilitated communication between stakeholders, participants and key personnel during preparation.', 'Supported investor outreach programmes, handled queries and maintained stakeholder databases.', 'Managed and analysed industry and investment-related data to generate insights for decision-making.'] },
  { cat: 'Finance · Public sector', title: 'Government Financial Projects', when: 'Finance Associate · Bridge the Globe Services LLP · Apr 2025 – May 2026',
    desc: 'Working with government departments across multiple projects on financial operations, records and reporting.',
    list: ['Advised government departments on financial operations and strategy, helping streamline processes and improve reporting accuracy.', 'Maintained accurate financial records and reporting processes in line with organisational standards.', 'Prepared detailed financial reports and presentations for strategic and operational decisions.', 'Provided hands-on support across core financial operations, processes and reporting cycles.'] },
  { cat: 'Research · Field work', title: 'Budhni Wooden Toys — GI Tagging', when: 'Research & Documentation Intern · Extra Childhood · May – Jun 2022',
    desc: 'Research and documentation towards a Geographical Indication (GI) tag for the traditional wooden toys of Budhni.',
    list: ['Researched GI tagging for Budhni wooden toys.', 'Visited Budhni and conducted interview sessions with artists and workers.', 'Collected information from artists.', 'Prepared a draft application for GI tagging.'] },
  { cat: 'Analysis · Internship', title: 'Portfolio Risk Analysis', when: 'Business Analyst · The Leading Solutions · May – Jul 2023',
    desc: 'A portfolio risk analysis project completed during my business analyst internship, alongside reporting and sales support.',
    list: ['Completed the Portfolio Risk Analysis project.', 'Generated financial reports and presentations using Excel and financial software.', 'Worked with the marketing team on advertising and sales of Bank of Baroda policies.', 'Supported daily sales reports and salary slips.'] },
  { cat: 'Academic · IMT Ghaziabad', title: 'Case Competitions & Management Projects', when: 'PGDM (DCP) · IMT Ghaziabad · 2026 – 2028',
    desc: "This space is saved for case competitions and management projects from IMT Ghaziabad. It'll fill up as the programme goes on.", list: [] },
];
const modal = $('#modal');
function openProject(i) {
  const d = PROJ[i];
  $('[data-m="cat"]', modal).textContent = d.cat;
  $('[data-m="title"]', modal).textContent = d.title;
  $('[data-m="when"]', modal).textContent = d.when;
  $('[data-m="desc"]', modal).textContent = d.desc;
  const ul = $('[data-m="list"]', modal); ul.innerHTML = '';
  d.list.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
  $('.modal .label').hidden = !d.list.length;
  modal.showModal();
}
$$('.wk').forEach(card => {
  card.addEventListener('click', () => openProject(+card.dataset.proj));
});
$('.modal-x').addEventListener('click', () => modal.close());
modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

/* ---------- playground (drag, scroll-to-tidy, springs) ---------- */
const SVG = {
  compass: `<svg viewBox="0 0 150 150"><circle cx="75" cy="14" r="9" fill="none" stroke="#141414" stroke-width="5"/><circle cx="75" cy="80" r="64" fill="#aadf37" stroke="#141414" stroke-width="4"/><circle cx="75" cy="80" r="50" fill="#fff" stroke="#141414" stroke-width="3"/><path d="M75 34v8M75 118v8M29 80h8M113 80h8" stroke="#141414" stroke-width="4" stroke-linecap="round"/><path d="M45 50l5 5M100 105l5 5M105 50l-5 5M50 105l-5 5" stroke="#9b9b9b" stroke-width="2.5" stroke-linecap="round"/><path d="M75 80L92 46 82 84z" fill="#ef2583"/><path d="M75 80L58 114 68 76z" fill="#1f3dff"/><path d="M75 80L92 46 82 84zM75 80L58 114 68 76z" fill="none" stroke="#141414" stroke-width="2" stroke-linejoin="round"/><circle cx="75" cy="80" r="6" fill="#141414"/><text x="75" y="52" font-family="Inter,sans-serif" font-weight="800" font-size="11" text-anchor="middle" fill="#141414">N</text></svg>`,
  badminton: `<svg viewBox="0 0 160 170"><g transform="rotate(-28 70 80)"><ellipse cx="62" cy="52" rx="34" ry="44" fill="#fff" stroke="#141414" stroke-width="6"/><path d="M38 24v56M50 12v80M62 8v88M74 12v80M86 24v56M30 38h64M28 52h68M30 66h64M38 80h48" stroke="#9b9b9b" stroke-width="1.6"/><rect x="58" y="94" width="8" height="26" fill="#141414"/><rect x="55" y="118" width="14" height="44" rx="5" fill="#ef2583"/><path d="M55 128h14M55 138h14M55 148h14" stroke="#b0145f" stroke-width="2"/></g><g transform="rotate(24 128 120)"><path d="M114 96l28 0-6 34h-16z" fill="#fff" stroke="#cfcfca" stroke-width="2"/><path d="M120 96l3 34M128 96v34M136 96l-3 34" stroke="#e4e4e0" stroke-width="1.5"/><path d="M118 130h20v6a10 10 0 0 1-20 0z" fill="#aadf37" stroke="#141414" stroke-width="2"/></g></svg>`,

  ball: `<svg viewBox="0 0 120 120"><defs><radialGradient id="gb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff5a5f"/><stop offset=".55" stop-color="#c8202f"/><stop offset="1" stop-color="#7d0f19"/></radialGradient></defs><circle cx="60" cy="60" r="44" fill="url(#gb)"/><path d="M34 26c18 18 18 50 0 68M86 26c-18 18-18 50 0 68" stroke="#fff" stroke-width="2.4" stroke-dasharray="3 3.4" fill="none" opacity=".95"/><ellipse cx="44" cy="40" rx="12" ry="7" fill="#fff" opacity=".22" transform="rotate(-30 44 40)"/></svg>`,
  bat: `<svg viewBox="0 0 120 220"><defs><linearGradient id="gw" x1="0" x2="1"><stop offset="0" stop-color="#f6dfae"/><stop offset=".5" stop-color="#e8c98a"/><stop offset="1" stop-color="#c9a466"/></linearGradient></defs><rect x="52" y="6" width="16" height="70" rx="7" fill="#1d1d1d"/><path d="M52 14h16M52 24h16M52 34h16M52 44h16M52 54h16M52 64h16" stroke="#3a3a3a" stroke-width="3"/><path d="M42 78c0-6 4-8 18-8s18 2 18 8v120c0 10-6 16-18 16s-18-6-18-16z" fill="url(#gw)"/><path d="M60 84v120" stroke="#b58e52" stroke-width="2" opacity=".5"/><rect x="46" y="110" width="28" height="14" rx="3" fill="#1f3dff"/></svg>`,
  camera: `<svg viewBox="0 0 160 120"><rect x="44" y="14" width="40" height="18" rx="5" fill="#2a2a2a"/><rect x="10" y="26" width="140" height="84" rx="16" fill="#1b1b1b"/><rect x="10" y="40" width="140" height="56" fill="#2b2b2b"/><circle cx="82" cy="68" r="32" fill="#0d0d0d" stroke="#4a4a4a" stroke-width="5"/><circle cx="82" cy="68" r="20" fill="#1f2a6b"/><circle cx="82" cy="68" r="11" fill="#0a0f2e"/><circle cx="75" cy="60" r="5" fill="#fff" opacity=".55"/><circle cx="130" cy="38" r="5" fill="#ef2583"/><rect x="22" y="34" width="20" height="9" rx="3" fill="#444"/></svg>`,
  gamepad: `<svg viewBox="0 0 160 110"><path d="M38 18h84c18 0 28 12 32 30l5 30c3 18-14 28-26 16l-14-14H41L27 94C15 106-2 96 1 78l5-30c4-18 14-30 32-30z" fill="#141414"/><path d="M38 18h84c18 0 28 12 32 30l5 30c3 18-14 28-26 16l-14-14H41L27 94C15 106-2 96 1 78l5-30c4-18 14-30 32-30z" fill="none" stroke="#141414" stroke-width="3"/><path d="M36 36v26M23 49h26" stroke="#fff" stroke-width="8" stroke-linecap="round"/><circle cx="118" cy="38" r="7" fill="#aadf37"/><circle cx="132" cy="52" r="7" fill="#ef2583"/><circle cx="104" cy="52" r="7" fill="#1f3dff"/><circle cx="118" cy="66" r="7" fill="#ffb020"/><rect x="66" y="30" width="12" height="6" rx="3" fill="#6b6b66"/><rect x="84" y="30" width="12" height="6" rx="3" fill="#6b6b66"/><circle cx="60" cy="70" r="10" fill="#2a2a2a" stroke="#555" stroke-width="2"/><circle cx="100" cy="70" r="10" fill="#2a2a2a" stroke="#555" stroke-width="2"/></svg>`,
  ticket: `<svg viewBox="0 0 180 100"><path d="M10 14a8 8 0 0 1 8-8h144a8 8 0 0 1 8 8v24a12 12 0 0 0 0 24v24a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V62a12 12 0 0 0 0-24z" fill="#fff" stroke="#141414" stroke-width="2.5"/><path d="M126 10v80" stroke="#141414" stroke-width="2" stroke-dasharray="4 5"/><rect x="12" y="8" width="112" height="22" fill="#1f3dff"/><text x="22" y="24" font-family="JetBrains Mono,monospace" font-size="11" fill="#fff" font-weight="600">BOARDING PASS</text><text x="22" y="62" font-family="Bricolage Grotesque,Arial" font-size="20" font-weight="800" fill="#141414">DEL</text><text x="88" y="62" font-family="Bricolage Grotesque,Arial" font-size="20" font-weight="800" fill="#8c8c87">???</text><path d="M68 55h12m-4-4l4 4-4 4" stroke="#141414" stroke-width="2" fill="none"/><text x="22" y="80" font-family="JetBrains Mono,monospace" font-size="9" fill="#8c8c87">NEXT CITY · TBD</text><rect x="136" y="28" width="22" height="44" fill="none"/><path d="M138 30v40M142 30v40M147 30v40M150 30v40M155 30v40" stroke="#141414" stroke-width="2"/></svg>`,
  coffee: `<svg viewBox="0 0 150 120"><ellipse cx="70" cy="104" rx="62" ry="12" fill="#e9e9e4"/><ellipse cx="70" cy="100" rx="50" ry="8" fill="#f6f6f3"/><path d="M28 36h84l-8 54c-1 8-8 12-16 12H52c-8 0-15-4-16-12z" fill="#fff" stroke="#e1e1dc" stroke-width="2"/><path d="M110 46c18-2 24 8 20 18s-14 14-24 12" fill="none" stroke="#fff" stroke-width="9"/><path d="M110 46c18-2 24 8 20 18s-14 14-24 12" fill="none" stroke="#e1e1dc" stroke-width="2"/><ellipse cx="70" cy="36" rx="42" ry="9" fill="#7a4a2a"/><path d="M58 34c6-6 18-6 24 0-6 2-6 4-12 6-6-2-6-4-12-6z" fill="#f3dcc0"/></svg>`,
  cap: `<svg viewBox="0 0 170 130"><path d="M46 60v34c0 10 18 18 39 18s39-8 39-18V60" fill="#1b1b1b"/><path d="M85 22L8 52l77 30 77-30z" fill="#262626"/><path d="M85 22L8 52l77 30 77-30z" fill="none" stroke="#3a3a3a" stroke-width="2"/><circle cx="85" cy="52" r="5" fill="#c8202f"/><path d="M85 52c20 4 40 10 50 16v34" stroke="#c8202f" stroke-width="4" fill="none"/><path d="M128 100h14l-2 20h-10z" fill="#c8202f"/></svg>`,
  sketch: `<svg viewBox="0 0 160 130"><rect x="14" y="12" width="110" height="106" rx="8" fill="#141414"/><rect x="20" y="12" width="104" height="106" rx="6" fill="#fffdf6"/><path d="M14 22h10M14 38h10M14 54h10M14 70h10M14 86h10M14 102h10" stroke="#8c8c87" stroke-width="3" stroke-linecap="round"/><path d="M40 84c10-30 24-44 36-20s22 18 34-6" stroke="#1f3dff" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="98" cy="38" r="10" fill="#aadf37"/><rect x="38" y="96" width="40" height="5" rx="2" fill="#d9d9d4"/><g transform="rotate(38 128 70)"><rect x="118" y="10" width="14" height="96" rx="3" fill="#ffc93c"/><path d="M118 106h14l-7 18z" fill="#f3dcc0"/><path d="M123 118h4l-2 6z" fill="#141414"/><rect x="118" y="4" width="14" height="10" rx="3" fill="#ef2583"/></g></svg>`,
  badge: `<svg viewBox="0 0 120 170"><path d="M40 0l20 46L80 0" stroke="#1f3dff" stroke-width="10" fill="none"/><rect x="50" y="40" width="20" height="16" rx="4" fill="#9b9b9b"/><rect x="14" y="52" width="92" height="112" rx="12" fill="#fff" stroke="#141414" stroke-width="3"/><rect x="14" y="52" width="92" height="30" rx="12" fill="#ef2583"/><rect x="14" y="70" width="92" height="12" fill="#ef2583"/><text x="60" y="72" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="11" font-weight="600" fill="#fff">VOLUNTEER</text><circle cx="60" cy="108" r="16" fill="#e6e9ff"/><rect x="34" y="132" width="52" height="7" rx="3" fill="#141414"/><rect x="42" y="145" width="36" height="6" rx="3" fill="#cfcfca"/></svg>`,
  shades: `<svg viewBox="0 0 170 80"><path d="M8 22h154" stroke="#141414" stroke-width="6" stroke-linecap="round"/><path d="M14 22h58c0 26-8 40-30 40S14 48 14 22zM98 22h58c0 26-8 40-28 40s-30-14-30-40z" fill="#202020"/><path d="M20 28h40c-2 12-6 20-18 20s-20-8-22-20z" fill="#3d3d55" opacity=".7"/><path d="M104 28h40c-2 12-6 20-18 20s-20-8-22-20z" fill="#3d3d55" opacity=".7"/><path d="M72 26c6-6 20-6 26 0" stroke="#141414" stroke-width="5" fill="none"/></svg>`,
};
const ITEMS = [
  { k: 'ball', n: 'cricket ball', w: 96, sc: [.13, .36, -10], t: 'Cricket', d: 'My favourite sport to play. Some things are better played than planned.', img: 'assets/img/cricket-stadium.jpg' },
  { k: 'badminton', n: 'badminton', w: 104, sc: [.36, .36, -6], t: 'Badminton', d: 'A racket, a shuttle and a quick game whenever there is a court free.', img: 'assets/img/badminton.jpg' },
  { k: 'camera', n: 'camera', w: 140, sc: [.6, .3, 7], t: 'Photography', d: 'Finding stories in ordinary moments — places, architecture, cafés and everyday scenes.', img: 'assets/img/photo-aarti.jpg' },
  { k: 'gamepad', n: 'controller', w: 128, sc: [.85, .36, -7], t: 'Gaming', d: 'Team Reckless won the BGMI tournament at Synergy, NMIMS Navi Mumbai. Squad games are teamwork too.', img: 'assets/img/bgmi-winners.jpg' },
  { k: 'cap', n: 'grad cap', w: 130, sc: [.14, .72, -12], t: 'College life', d: 'B.Com (Hons.) at NMIMS Navi Mumbai, now PGDM at IMT Ghaziabad.', img: 'assets/img/graduation-2024.jpg' },
  { k: 'coffee', n: 'coffee', w: 118, sc: [.38, .7, 0], t: 'Cafés', d: 'Exploring cafés and discovering new places — good conversations usually start here.', img: 'assets/img/cafe-galaxy-treats.jpg' },
  { k: 'ticket', n: 'boarding pass', w: 150, sc: [.62, .72, 9], t: 'Next stop', d: 'The next destination is still to be decided — the last one was Dharamshala.', img: 'assets/img/pins/dharamshala.jpg' },
  { k: 'compass', n: 'compass', w: 104, sc: [.87, .72, 10], t: 'Travel', d: 'Travelling and exploring new places — like the trek up to Triund, 2,875 m above Dharamshala.', img: 'assets/img/triund.jpg' },
];
(() => {
  const play = $('#play'), field = $('[data-field]'), peek = $('#peek'), peekBg = $('.peek-bg');
  const autoBox = $('[data-auto]'), segBtns = $$('.seg button');
  let W = 0, H = 0, mode = 'scatter', mix = 0, z = 10, running = false;
  const objs = ITEMS.map((it, i) => {
    const el = document.createElement('div');
    el.className = 'obj'; el.tabIndex = 0; el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `${it.t}${it.img ? ' (has a photo)' : ''}. Press Enter to open, arrow keys to move.`);
    el.style.setProperty("--w", it.w + "px"); el.dataset.w = it.w;
    el.innerHTML = SVG[it.k] + `<span class="obj-l"><b>${String(i + 1).padStart(2, '0')}</b>${it.n}</span>` + (it.hint ? '<span class="click-me">Click me</span>' : '');
    field.appendChild(el);
    return { ...it, el, x: 0, y: 0, r: 0, s: 1, vx: 0, vy: 0, vr: 0, vs: 0, free: null, drag: false, i };
  });
  const gridPos = o => {
    const cols = W > 900 ? 4 : W > 560 ? 3 : 2, rowsN = Math.ceil(objs.length / cols);
    const top = W < 560 ? 124 : 96, bottom = 30, ch = (H - top - bottom) / rowsN, cw = W / cols;
    const c = o.i % cols, r = Math.floor(o.i / cols);
    return [cw * (c + .5), top + ch * (r + .5) - 10, 0];
  };
  const scatterPos = o => {
    if (W < 560) { // phone: a looser 2-col jumble
      const c = o.i % 2, r = Math.floor(o.i / 2);
      return [W * (c ? .7 : .3) + Math.sin(o.i * 7) * 24, 110 + r * ((H - 150) / 5) + Math.cos(o.i * 5) * 16, o.sc[2] * 1.4];
    }
    return [o.sc[0] * W, 60 + o.sc[1] * (H - 80), o.sc[2]];
  };
  const target = o => {
    if (o.free) return o.free;
    const a = scatterPos(o), b = gridPos(o);
    return [lerp(a[0], b[0], mix), lerp(a[1], b[1], mix), lerp(a[2], b[2], mix)];
  };
  const render = o => {
    const w = o.el.offsetWidth, h = o.el.offsetHeight;
    o.el.style.transform = `translate3d(${(o.x - w / 2).toFixed(1)}px,${(o.y - h / 2).toFixed(1)}px,0) rotate(${o.r.toFixed(2)}deg) scale(${o.s.toFixed(3)})`;
    o.el.style.setProperty('--lo', o.free ? 0 : smooth(.6, .95, mix));
  };
  const measure = () => { W = field.clientWidth; H = field.clientHeight; const k = W < 560 ? .6 : W < 900 ? .8 : 1; objs.forEach(o => o.el.style.setProperty("--w", (o.w * k) + "px")); };
  const tick = (() => {
    let lt = 0;
    const loop = now => {
      const dt = Math.min(.032, (now - (lt || now)) / 1000 || .016); lt = now;
      let moving = false;
      objs.forEach(o => {
        if (o.drag) { render(o); moving = true; return; }
        const [tx, ty, tr] = target(o);
        const k = 120, d = 16;
        o.vx += (k * (tx - o.x) - d * o.vx) * dt; o.vy += (k * (ty - o.y) - d * o.vy) * dt;
        o.vr += (k * (tr - o.r) - d * o.vr) * dt; o.vs += (220 * (1 - o.s) - 18 * o.vs) * dt;
        o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt; o.s += o.vs * dt;
        if (Math.abs(tx - o.x) + Math.abs(ty - o.y) + Math.abs(o.vx) + Math.abs(o.vy) + Math.abs(o.vr) + Math.abs(1 - o.s) > .2) moving = true;
        render(o);
      });
      if (moving) requestAnimationFrame(loop); else { running = false; lt = 0; }
    };
    return () => { if (!running) { running = true; requestAnimationFrame(loop); } };
  })();
  const snapAll = () => objs.forEach(o => { const [x, y, r] = target(o); o.x = x; o.y = y; o.r = r; render(o); });
  measure(); snapAll();
  addEventListener('resize', () => { measure(); objs.forEach(o => { if (o.free) { o.free[0] = clamp(o.free[0], 30, W - 30); o.free[1] = clamp(o.free[1], 70, H - 30); } }); tick(); });

  const setSeg = m => segBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.layout === m));
  segBtns.forEach(b => b.addEventListener('click', () => {
    autoBox.checked = false; mode = b.dataset.layout; mix = mode === 'grid' ? 1 : 0;
    objs.forEach(o => { o.free = null; o.vs = -2; }); setSeg(mode); tick();
  }));
  $('[data-reset]').addEventListener('click', () => {
    objs.forEach(o => { o.free = null; o.vs = -3; }); autoBox.checked = true; closePeek(); updatePlay(true); tick();
  });
  autoBox.addEventListener('change', () => { if (autoBox.checked) { objs.forEach(o => o.free = null); updatePlay(true); } });

  // scroll-to-tidy
  window.updatePlay = (force) => {
    if (!autoBox.checked) return;
    const r = play.getBoundingClientRect();
    const m = smooth(vh * .5, -vh * .05, r.top); // top of board travels up the viewport
    const nm = 1 - m < 0 ? 0 : m;
    const v = smooth(0, 1, nm);
    if (force || Math.abs(v - mix) > .002) { mix = v; setSeg(mix > .5 ? 'grid' : 'scatter'); tick(); }
  };

  // drag
  let active = null;
  field.addEventListener('pointerdown', e => {
    const el = e.target.closest('.obj'); if (!el) return;
    const o = objs.find(q => q.el === el);
    e.preventDefault(); el.setPointerCapture(e.pointerId);
    const fr = field.getBoundingClientRect();
    active = { o, ox: e.clientX - fr.left - o.x, oy: e.clientY - fr.top - o.y, sx: e.clientX, sy: e.clientY, moved: false, lx: e.clientX, ly: e.clientY, lt: performance.now(), vx: 0, vy: 0 };
    o.drag = true; el.classList.add('drag'); el.style.zIndex = ++z;
    o.s = 1.08; tick();
  });
  field.addEventListener('pointermove', e => {
    if (!active) return;
    const { o } = active, fr = field.getBoundingClientRect();
    if (Math.hypot(e.clientX - active.sx, e.clientY - active.sy) > 5) active.moved = true;
    const now = performance.now(), dt = Math.max(1, now - active.lt);
    active.vx = lerp(active.vx, (e.clientX - active.lx) / dt * 1000, .4);
    active.vy = lerp(active.vy, (e.clientY - active.ly) / dt * 1000, .4);
    active.lx = e.clientX; active.ly = e.clientY; active.lt = now;
    o.x = clamp(e.clientX - fr.left - active.ox, 20, W - 20);
    o.y = clamp(e.clientY - fr.top - active.oy, 60, H - 20);
    o.r = clamp(active.vx / 60, -25, 25);
  });
  const end = () => {
    if (!active) return;
    const { o, moved, vx, vy } = active; active = null;
    o.drag = false; o.el.classList.remove('drag');
    if (!moved) { o.s = 1; o.vs = -4; openPeek(o); tick(); return; }
    o.free = [clamp(o.x + vx * .12, 40, W - 40), clamp(o.y + vy * .12, 80, H - 40), o.r * .3 + (Math.random() - .5) * 16];
    o.vx = vx * .3; o.vy = vy * .3; o.s = 1.08;
    $('.click-me', o.el)?.remove();
    tick();
  };
  field.addEventListener('pointerup', end); field.addEventListener('pointercancel', end);
  field.addEventListener('keydown', e => {
    const el = e.target.closest('.obj'); if (!el) return;
    const o = objs.find(q => q.el === el);
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPeek(o); return; }
    const d = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
    if (!d) return; e.preventDefault();
    const [x, y, r] = o.free || target(o);
    o.free = [clamp(x + d[0], 40, W - 40), clamp(y + d[1], 80, H - 40), r]; tick();
  });

  // peek
  let peekFor = null;
  function openPeek(o) {
    peekFor = o;
    $('.click-me', o.el)?.remove();
    const im = $('.peek-img', peek);
    im.innerHTML = o.img ? `<img src="${o.img}" alt="">` : ''; im.classList.toggle('has', !!o.img);
    $('.peek-n', peek).textContent = String(o.i + 1).padStart(2, '0') + ' · ' + o.n.toUpperCase();
    $('h3', peek).textContent = o.t; $('.peek-t', peek).textContent = o.d;
    peekBg.hidden = false; peek.hidden = false;
    // centre the card in the playground, above every object, shrinking the photo if space is short
    const PW = play.clientWidth, PH = play.clientHeight;
    peek.style.setProperty('--peek-img-max', 'none');
    let ph = peek.offsetHeight;
    if (ph > PH - 24) { const img = $('img', im); if (img) peek.style.setProperty('--peek-img-max', Math.max(120, img.offsetHeight - (ph - (PH - 24))) + 'px'); ph = peek.offsetHeight; }
    const pw = peek.offsetWidth;
    peek.style.left = Math.round((PW - pw) / 2) + 'px'; peek.style.top = Math.round(Math.max(12, (PH - ph) / 2)) + 'px';
    peek.style.animation = 'none'; void peek.offsetWidth; peek.style.animation = '';
    o.vs = -5; o.vr += 120; tick();
  }
  function hidePeek() { peek.hidden = true; peekBg.hidden = true; peekFor = null; }
  function closePeek() { if (!peek.hidden) { const o = peekFor; hidePeek(); o?.el.focus({ preventScroll: true }); } }
  $('.peek-x', peek).addEventListener('click', closePeek);
  play.addEventListener('pointerdown', e => { if (!peek.hidden && !peek.contains(e.target)) { e.stopPropagation(); closePeek(); } }, true);
  // hooks for the guided hand demo below
  play._demo = { open: i => openPeek(objs[i]), close: () => { if (!peek.hidden) hidePeek(); }, count: objs.length };
  addEventListener('keydown', e => { if (e.key === 'Escape') closePeek(); });
})();

/* ---------- cricket: bowl a delivery ---------- */
(() => {
  const area = $('[data-bowl-area]'), ball = $('.ball', area), sh = $('.ball-shadow', area), near = $('.s-near', area);
  const bEl = $('[data-balls]'), wEl = $('[data-wkts]');
  let balls = 0, wk = 0, busy = false;
  const bowl = () => {
    if (busy) return; busy = true;
    const startX = 50 + (Math.random() - .5) * 8, pitchX = 50 + (Math.random() - .5) * 26;
    const hit = Math.random() < .38;
    const endX = hit ? 50 + (Math.random() - .5) * 3 : (Math.random() < .5 ? 50 - (10 + Math.random() * 14) : 50 + (10 + Math.random() * 14));
    const bounceY = 46 + Math.random() * 18, endY = hit ? 84 : 104;
    const dur = RM ? 1 : 950;
    const kf = (z) => [
      { left: startX + '%', top: '6%', transform: `translate(-50%,0) translateZ(${z ? 70 : 0}px) rotateX(-52deg)`, offset: 0 },
      { left: pitchX + '%', top: bounceY + '%', transform: `translate(-50%,0) translateZ(0px) rotateX(-52deg)`, offset: .58 },
      { left: endX + '%', top: endY + '%', transform: `translate(-50%,0) translateZ(${z ? 26 : 0}px) rotateX(-52deg)`, offset: 1 },
    ];
    ball.classList.add('go');
    const shKf = kf(false).map(k => ({ left: k.left, top: k.top, offset: k.offset, transform: 'translate(-50%,0)', opacity: k.offset === .58 ? .35 : .15 }));
    ball.animate(kf(true), { duration: dur, easing: 'linear', fill: 'forwards' });
    sh.animate(shKf, { duration: dur, easing: 'linear', fill: 'forwards' });
    setTimeout(() => {
      balls++; bEl.textContent = balls;
      if (hit) { wk++; wEl.textContent = wk; near.classList.add('hit'); toast('Bowled him! 🏏'); }
      setTimeout(() => {
        near.classList.remove('hit'); ball.classList.remove('go');
        ball.getAnimations().forEach(a => a.cancel()); sh.getAnimations().forEach(a => a.cancel());
        busy = false;
      }, hit ? 1300 : 500);
    }, dur);
  };
  area.closest('.pitch').style.transformStyle = 'preserve-3d';
  $('.pitch-strip', area).style.transformStyle = 'preserve-3d';
  area.addEventListener('click', bowl);
  area.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bowl(); } });
  $('[data-bowl]').addEventListener('click', bowl);
})();

/* ---------- pinterest board: endless columns ---------- */
const pinClone = (col, c) => { const d = c.cloneNode(true); d.setAttribute("aria-hidden", "true"); d.tabIndex = -1; col.appendChild(d); };
$$(".pcol").forEach(col => {
  // short columns: repeat their cards until one set is taller than the board, then double it for a seamless loop
  const base = [...col.children], boardH = col.parentElement.clientHeight;
  for (let g = 0; col.scrollHeight < boardH + 60 && g < 4; g++) base.forEach(c => pinClone(col, c));
  [...col.children].forEach(c => pinClone(col, c));
});

/* ---------- pinterest count ---------- */
(() => {
  const c = $('[data-count]');
  new IntersectionObserver(([e], ob) => { if (e.isIntersecting) { ob.disconnect(); c._v = 0; countTo(c, 100, 1600, v => Math.round(v)); } }, { threshold: .5 }).observe(c);
})();

/* ---------- big footer name fits width ---------- */
function fitName() {
  const el = $('[data-fit]'); if (!el) return;
  el.style.fontSize = '100px';
  const w = el.parentElement.clientWidth;
  el.style.fontSize = (100 * w / el.offsetWidth * .99) + "px";
}

/* ---------- main scroll/resize loop ---------- */
let ticking = false;
const frame = () => {
  ticking = false;
  updateHero(); updateStatement(); updateTimeline(); updateNav();
  window.updatePlay && window.updatePlay();
};
const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', req, { passive: true });
addEventListener('resize', () => { vh = innerHeight; vw = innerWidth; fitName(); activeIdx = -2; req(); });
frame();

})();


/* ---------- playground: guided hand that shows people they can click the objects ---------- */
(() => {
  const play = document.getElementById('play');
  if (!play || !play._demo) return;
  const hand = document.createElement('div');
  hand.className = 'demo-hand';
  hand.setAttribute('aria-hidden', 'true');
  hand.innerHTML = '<svg viewBox="0 0 48 56"><path d="M17 30V8.5a4.5 4.5 0 0 1 9 0V24l.6-2.2a4.3 4.3 0 0 1 8.3 2.2l-.4 1.6.7-1.3a4.2 4.2 0 0 1 7.6 3.5l-.4 1v0a4 4 0 0 1 4 4.6l-1.6 10.8A13 13 0 0 1 31.9 55H25a13 13 0 0 1-10.6-5.5L4.3 35.2a4.4 4.4 0 0 1 6.9-5.4z" fill="#fff" stroke="#141414" stroke-width="2.6" stroke-linejoin="round"/><path d="M26 24v9M34.4 26.5V34M42.1 31v5" stroke="#141414" stroke-width="2.2" stroke-linecap="round"/></svg><span class="demo-tip">Click to peek</span>';
  play.appendChild(hand);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let stopped = false, running = false, visible = false, k = 0;
  const center = el => {
    const p = play.getBoundingClientRect(), r = el.getBoundingClientRect();
    return [r.left - p.left + r.width * 0.55, r.top - p.top + r.height * 0.55];
  };
  const moveTo = el => { const [x, y] = center(el); hand.classList.toggle('flip', x > play.clientWidth * 0.6); hand.style.transform = `translate(${x}px, ${y}px)`; };
  async function run() {
    if (running || stopped) return;
    running = true; hand.classList.add('on');
    const objs = () => play.querySelectorAll('.obj');
    while (visible && !stopped) {
      const list = objs(), i = k++ % list.length;
      moveTo(list[i]); hand.classList.remove('tip');
      await wait(1000); if (stopped || !visible) break;
      hand.classList.add('tap'); await wait(260); hand.classList.remove('tap');
      if (stopped) break;
      play._demo.open(i);
      await wait(2300); if (stopped) break;
      play._demo.close();
      hand.classList.add('tip');
      await wait(1600);
    }
    running = false;
    if (stopped) hand.classList.remove('on');
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !reduce) setTimeout(run, 600);
    if (visible && reduce) { hand.classList.add('on', 'tip'); moveTo(play.querySelector('.obj')); }
  }, { threshold: 0.3 }).observe(play);
  // the moment a real visitor touches the playground, the demo steps aside
  // only a visitor clicking an object themselves retires the demo; toolbar clicks and scrolling don't
  play.addEventListener('pointerdown', e => {
    if (!e.isTrusted || stopped || !e.target.closest('.obj')) return;
    stopped = true; hand.classList.remove('on', 'tip');
  }, true);
})();
