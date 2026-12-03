/* Restaurante Ciudad Vieja: idioma, menú, categorías fijas y reserva por WhatsApp. */
import { T } from './i18n.js';
import { MENU, WORST } from './menu.js';

const WA = '50379371038';
const PLACE = 'Restaurante Ciudad Vieja Suchitoto';
const params = new URLSearchParams(location.search);
const worst = params.get('demo') === 'peor-caso';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let lang = (params.get('lang') || localStorage.getItem('cv-lang') || 'es') === 'en' ? 'en' : 'es';

const t = key => (T[lang] && T[lang][key]) ?? T.es[key] ?? key;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const waLink = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

/* ---------- idioma ---------- */
function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('meta.title');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.desc'));
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-attr]').forEach(el => {
    el.dataset.i18nAttr.split(';').forEach(pair => {
      const [attr, key] = pair.split(':').map(s => s.trim());
      if (attr && key) el.setAttribute(attr, t(key));
    });
  });
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = waLink(t(a.dataset.wa)); });
  renderMenu();
  refreshSum();
  // los errores visibles del formulario se vuelven a escribir en el idioma nuevo
  document.querySelectorAll('.field__error:not([hidden])').forEach(err => { if (err.dataset.key) err.textContent = t(err.dataset.key); });
}

function setLang(next) {
  if (next === lang) return;
  lang = next;
  try { localStorage.setItem('cv-lang', lang); } catch {}
  const url = new URL(location.href);
  if (lang === 'en') url.searchParams.set('lang', 'en'); else url.searchParams.delete('lang');
  history.replaceState(null, '', url);
  applyLang();
}

/* ---------- menú ---------- */
const price = p => typeof p === 'number'
  ? `$${p.toFixed(2)}`
  : (p ? String(p) : t('menu.noprice'));

const FRAMES = ['arco', 'escalon', 'ojiva', 'postal', 'clave'];
function photoHTML(ph, eager, i = 0) {
  if (!ph) return '';
  const base = `assets/img/${ph.src}`;
  const set = ph.sizes.map(w => `${base}${w === 1280 && ph.sizes.length === 3 ? '' : '-' + w}.webp ${w}w`).join(', ');
  const src = `${base}${ph.sizes.at(-1) === 1280 && ph.sizes.length === 3 ? '' : '-' + ph.sizes.at(-1)}.webp`;
  return `<figure class="menu-cat__photo marco marco--${FRAMES[i % FRAMES.length]}"><div class="marco__win"><img src="${src}" srcset="${set}" sizes="(max-width: 639px) calc(100vw - 48px), (max-width: 1023px) 45vw, 486px" width="${ph.w}" height="${ph.h}" alt="${esc(ph.alt[lang])}" ${eager ? '' : 'loading="lazy"'} decoding="async" data-source="stand-in" data-subject="stand-in"></div></figure>`;
}

function renderMenu() {
  const data = worst ? WORST : MENU;
  const list = document.getElementById('menu-list');
  const tabs = document.getElementById('menu-tabs-list');
  if (!list || !tabs) return;
  const current = tabs.querySelector('[aria-current="true"]')?.dataset.cat;
  tabs.innerHTML = data.map(c => `<li><a class="menu-tab" href="#cat-${c.id}" data-cat="${c.id}">${esc(c.name[lang])}</a></li>`).join('');
  list.innerHTML = data.map((c, ci) => {
    const rows = (c.items || []).map((it, i) => `
      <li class="dish" style="--i:${Math.min(i, 8)}">
        <span class="dish__name">${esc(it.name[lang])}</span>
        <span class="dish__dots" aria-hidden="true"></span>
        <span class="dish__price${typeof it.price === 'number' ? '' : ' dish__price--text'}">${esc(price(it.price))}</span>
        ${it.desc && it.desc[lang] ? `<small class="dish__desc">${esc(it.desc[lang])}</small>` : ''}
      </li>`).join('');
    const body = rows
      ? `<ul class="dishes">${rows}</ul>`
      : `<div class="menu-empty"><p>${esc(t('menu.empty'))}</p><a class="link" href="${waLink(t('wa.menu'))}" target="_blank" rel="noopener">${esc(t('menu.ask'))}</a></div>`;
    return `
    <section class="menu-cat${seenCats.has(c.id) ? ' in' : ''}" id="cat-${c.id}" aria-labelledby="cat-${c.id}-h">
      <div class="menu-cat__text">
        <h3 class="menu-cat__h" id="cat-${c.id}-h">${esc(c.name[lang])}</h3>
        ${c.intro && c.intro[lang] ? `<p class="menu-cat__intro">${esc(c.intro[lang])}</p>` : ''}
        ${body}
      </div>
      ${photoHTML(c.photo, false, ci)}
    </section>`;
  }).join('');
  tabs.insertAdjacentHTML('beforeend', '<li class="menu-tabs__ind" aria-hidden="true"></li>');
  watchCats();
  spy(current);
}

/* ---------- categorías fijas: marcan la categoría que se está viendo ---------- */
let observer;
function mark(id, scrollChip = true) {
  const tabs = document.getElementById('menu-tabs-list');
  if (!tabs) return;
  tabs.querySelectorAll('.menu-tab').forEach(a => {
    const on = a.dataset.cat === id;
    if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    if (on) {
      const ind = tabs.querySelector('.menu-tabs__ind');
      if (ind) {
        ind.style.width = `${a.offsetWidth}px`;
        ind.style.height = `${a.offsetHeight}px`;
        ind.style.transform = `translate(${a.parentElement.offsetLeft}px, ${a.parentElement.offsetTop}px)`;
        if (!ind.dataset.ready) requestAnimationFrame(() => { ind.dataset.ready = ''; });
      }
    }
    if (on && scrollChip) {
      const row = tabs.parentElement;
      const left = a.offsetLeft - (row.clientWidth - a.offsetWidth) / 2;
      row.scrollTo({ left, behavior: reduced.matches ? 'auto' : 'smooth' });
    }
  });
}
function spy(initial) {
  observer?.disconnect();
  const cats = [...document.querySelectorAll('.menu-cat')];
  if (!cats.length) return;
  mark(initial && cats.some(c => c.id === `cat-${initial}`) ? initial : cats[0].id.slice(4), false);
  const seen = new Map();
  observer = new IntersectionObserver(entries => {
    entries.forEach(e => seen.set(e.target.id, e.isIntersecting));
    const first = cats.find(c => seen.get(c.id));
    if (first) mark(first.id.slice(4));
  }, { rootMargin: '-30% 0px -60% 0px' });
  cats.forEach(c => observer.observe(c));
}

/* La barra de categorías muestra una línea solo cuando ya está pegada arriba */
function stuckLine() {
  const bar = document.querySelector('.menu-tabs');
  if (!bar) return;
  const sentinel = document.createElement('div');
  sentinel.className = 'menu-tabs__sentinel';
  sentinel.setAttribute('aria-hidden', 'true');
  bar.before(sentinel);
  new IntersectionObserver(([e]) => bar.toggleAttribute('data-stuck', !e.isIntersecting && e.boundingClientRect.top < 200),
    { rootMargin: `-${parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav')) || 56}px 0px 0px 0px` }).observe(sentinel);
}

/* ---------- reserva por WhatsApp ---------- */
const pad = n => String(n).padStart(2, '0');
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const s = new Date(y, m - 1, d).toLocaleDateString(lang === 'en' ? 'en-US' : 'es-SV', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function fmtShort(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const s = new Date(y, m - 1, d).toLocaleDateString(lang === 'en' ? 'en-US' : 'es-SV', { weekday: 'short', day: 'numeric', month: 'short' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
let refreshSum = () => {};
function fmtTime(hm) {
  const [h, m] = hm.split(':').map(Number);
  const d = new Date(2000, 0, 1, h, m);
  return d.toLocaleTimeString(lang === 'en' ? 'en-US' : 'es-SV', { hour: 'numeric', minute: '2-digit' });
}

export function buildMessage({ name, date, time, people, occasion }) {
  const lines = [
    t('wa.hello'),
    '',
    `*${t('wa.name')}:* ${name.trim().replace(/\s+/g, ' ')}`,
    `*${t('wa.date')}:* ${fmtDate(date)}`,
    `*${t('wa.time')}:* ${fmtTime(time)}`,
    `*${t('wa.people')}:* ${people}`,
  ];
  if (occasion) lines.push(`*${t('wa.occasion')}:* ${occasion}`);
  lines.push('', t('wa.thanks'));
  return lines.join('\n');
}

function booking() {
  const form = document.getElementById('booking');
  if (!form) return;
  const date = form.elements.date, people = form.elements.people;
  date.min = todayISO();
  const status = form.querySelector('[data-status]');
  const fields = ['name', 'date', 'time', 'people'].map(n => form.elements[n]);

  const errOf = el => document.getElementById(el.getAttribute('aria-describedby').split(' ')[0]);
  const reason = el => {
    const v = el.value.trim();
    if (el.name === 'name') return v.length < 2 ? 'book.err.name' : '';
    if (el.name === 'date') return !v ? 'book.err.date' : v < todayISO() ? 'book.err.past' : '';
    if (el.name === 'time') return !v ? 'book.err.time' : '';
    if (el.name === 'people') { const n = Number(v); return Number.isInteger(n) && n >= 1 && n <= 60 ? '' : 'book.err.people'; }
    return '';
  };
  const check = el => {
    const key = reason(el), err = errOf(el);
    if (!key) { el.removeAttribute('aria-invalid'); err.hidden = true; err.dataset.key = ''; return true; }
    el.setAttribute('aria-invalid', 'true'); err.dataset.key = key; err.textContent = t(key); err.hidden = false;
    return false;
  };
  fields.forEach(el => el.addEventListener(el.type === 'text' ? 'input' : 'change', () => { if (el.getAttribute('aria-invalid') === 'true') check(el); }));

  // personas: botones − y +
  const step = d => {
    const n = Math.min(60, Math.max(1, (parseInt(people.value, 10) || 0) + d));
    people.value = n;
    form.querySelector('[data-step="-1"]').disabled = n <= 1;
    form.querySelector('[data-step="1"]').disabled = n >= 60;
    if (people.getAttribute('aria-invalid') === 'true') check(people);
  };
  form.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => step(Number(b.dataset.step))));
  people.addEventListener('change', () => step(0));
  step(0);

  // ocasión: un segundo toque en la opción marcada la quita (es opcional)
  form.querySelectorAll('input[name="occasion"]').forEach(r => {
    r.closest('label').addEventListener('pointerdown', () => { r.dataset.was = String(r.checked); });
    r.addEventListener('click', () => { if (r.dataset.was === 'true') { r.checked = false; } r.dataset.was = 'false'; });
  });

  // el talón del boleto repite lo que se va llenando
  const setSum = (k, v) => {
    const el = document.querySelector(`[data-sum="${k}"]`);
    if (!el || el.textContent === v) return;
    el.textContent = v;
    if (!reduced.matches) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
  };
  const updSum = () => {
    const occ = form.querySelector('input[name="occasion"]:checked');
    setSum('name', form.elements.name.value.trim() || '—');
    setSum('date', date.value ? fmtShort(date.value) : '—');
    setSum('time', form.elements.time.value ? fmtTime(form.elements.time.value) : '—');
    setSum('people', people.value || '—');
    setSum('occasion', occ ? t(occ.dataset.key) : '—');
  };
  form.addEventListener('input', updSum);
  form.addEventListener('change', updSum);
  form.addEventListener('click', () => requestAnimationFrame(updSum));
  refreshSum = updSum;
  updSum();

  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = fields.filter(el => !check(el));
    if (bad.length) {
      status.textContent = bad.length === 1 ? t('book.fix1') : t('book.fixN').replace('{n}', bad.length);
      bad[0].focus();
      return;
    }
    const occ = form.querySelector('input[name="occasion"]:checked');
    const msg = buildMessage({
      name: form.elements.name.value, date: date.value, time: form.elements.time.value,
      people: people.value, occasion: occ ? (lang === 'en' ? `${t(occ.dataset.key)} / ${T.es[occ.dataset.key]}` : t(occ.dataset.key)) : '',
    });
    const url = waLink(msg);
    form.dataset.lastMessage = msg;
    status.innerHTML = `${esc(t('book.opened'))} <a class="link link--plain" href="${url}" target="_blank" rel="noopener">${esc(t('book.retry'))}</a>`;
    if (!params.has('nowa')) {
      const w = window.open(url, '_blank', 'noopener');
      if (!w && !matchMedia('(pointer: fine)').matches) location.href = url;
    }
  });
}

/* ---------- botón flotante: se aparta mientras se ven los botones de la portada o del formulario ---------- */
function fab() {
  const btn = document.querySelector('.fab');
  const guards = [document.querySelector('.cv-hero .btn-row'), document.querySelector('.booking__submit')].filter(Boolean);
  if (!btn || !guards.length || !('IntersectionObserver' in window)) return;
  const on = new Set();
  const io = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? on.add(e.target) : on.delete(e.target));
    btn.toggleAttribute('data-away', on.size > 0);
    if (on.size && document.activeElement === btn) btn.blur();
  });
  guards.forEach(g => io.observe(g));
}


/* ---------- movimiento: revelar al entrar, parallax y brasas. Nada de esto corre con movimiento reducido ---------- */
const seenCats = new Set();
let catIO;
function watchCats() {
  if (reduced.matches || !('IntersectionObserver' in window)) { document.querySelectorAll('.menu-cat').forEach(c => c.classList.add('in')); return; }
  catIO?.disconnect();
  catIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); seenCats.add(e.target.id.slice(4)); catIO.unobserve(e.target);
  }), { rootMargin: '0px 0px -15% 0px' });
  document.querySelectorAll('.menu-cat:not(.in)').forEach(c => catIO.observe(c));
}

function reveal() {
  const els = document.querySelectorAll('[data-reveal]');
  if (reduced.matches || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('rv');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  els.forEach(el => io.observe(el));
}

/* parallax: cada capa se mueve una fracción de lo que se desplaza su marco; solo mientras está en pantalla */
function parallax() {
  if (reduced.matches) return;
  const layers = [
    ...[...document.querySelectorAll('[data-speed]')].map(el => ({ el, box: el.parentElement, k: +el.dataset.speed })),
    ...[...document.querySelectorAll('[data-inner]')].map(el => ({ el, box: el.parentElement, k: +el.dataset.inner, inner: true })),
    ...[...document.querySelectorAll('[data-speed-bg]')].map(el => ({ el, box: el.closest('section'), k: +el.dataset.speedBg, inner: true })),
  ];
  const hero = document.querySelector('[data-hero-media]');
  const on = new Set();
  const io = new IntersectionObserver(es => es.forEach(e => {
    layers.filter(x => x.box === e.target).forEach(x => e.isIntersecting ? on.add(x) : on.delete(x));
    if (!raf) raf = requestAnimationFrame(tick);
  }), { rootMargin: '15% 0px' });
  new Set(layers.map(l => l.box)).forEach(b => io.observe(b));
  let raf = 0;
  const tick = () => {
    raf = 0;
    const vh = innerHeight, y = scrollY;
    if (hero) hero.style.transform = `translate3d(0, ${(Math.min(y, vh * 1.2) * 0.32).toFixed(1)}px, 0)`;
    on.forEach(({ el, box, k, inner }) => {
      const r = box.getBoundingClientRect();
      let d = (r.top + r.height / 2 - vh / 2) * k;
      // una capa interior nunca sale de su marco: le sobra un 12% arriba y abajo
      if (inner) { const room = el.offsetHeight * 0.1; d = Math.max(-room, Math.min(room, d)); }
      el.style.transform = `translate3d(0, ${d.toFixed(1)}px, 0)`;
    });
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  addEventListener('resize', () => { if (!raf) raf = requestAnimationFrame(tick); });
  tick();
}

/* brasas: unas chispas que suben del fogón de la portada; se pausan fuera de pantalla */
function embers() {
  const c = document.querySelector('.cv-embers');
  if (!c || reduced.matches || !c.getContext) return;
  const ctx = c.getContext('2d');
  const dpr = Math.min(2, devicePixelRatio || 1);
  let w = 0, h = 0, run = false, raf = 0;
  const parts = [];
  const size = () => { w = c.clientWidth; h = c.clientHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const spawn = (p, first) => Object.assign(p, {
    x: w * (0.04 + Math.random() * (w < 640 ? 0.6 : 0.42)), y: first ? h * (0.3 + Math.random() * 0.7) : h * (0.7 + Math.random() * 0.35),
    vy: 0.35 + Math.random() * 0.8, vx: (Math.random() - 0.35) * 0.35, r: 0.7 + Math.random() * 1.5,
    life: 0, max: 160 + Math.random() * 220, ph: Math.random() * 6.28, g: 120 + Math.random() * 90,
  });
  size();
  const n = w < 640 ? 22 : 40;
  for (let i = 0; i < n; i++) parts.push(spawn({}, true));
  const frame = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      p.life++; p.y -= p.vy; p.x += p.vx + Math.sin(p.life * 0.035 + p.ph) * 0.3;
      const a = Math.sin(Math.PI * Math.min(1, p.life / p.max));
      ctx.fillStyle = `rgba(255, ${p.g | 0}, 40, ${(a * 0.18).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.283); ctx.fill();
      ctx.fillStyle = `rgba(255, ${(p.g + 50) | 0}, 90, ${(a * 0.9).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      if (p.life > p.max || p.y < -10) spawn(p, false);
    }
    raf = run ? requestAnimationFrame(frame) : 0;
  };
  const go = v => { if (v && !run) { run = true; raf = requestAnimationFrame(frame); } else if (!v) run = false; };
  new IntersectionObserver(([e]) => go(e.isIntersecting && !document.hidden)).observe(c);
  document.addEventListener('visibilitychange', () => go(!document.hidden && c.getBoundingClientRect().bottom > 0));
  addEventListener('resize', size);
}

/* ---------- arranque ---------- */
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
document.querySelectorAll('[data-maps]').forEach(a => { a.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PLACE)}`; });
document.querySelector(`.cv-horario__dia[data-day="${new Date().getDay()}"]`)?.classList.add('is-today');
document.querySelectorAll('[data-waze]').forEach(a => { a.href = `https://waze.com/ul?q=${encodeURIComponent(PLACE)}&navigate=yes`; });
applyLang();
stuckLine();
fab();
booking();
reveal();
parallax();
embers();
requestAnimationFrame(() => document.documentElement.classList.add('is-loaded'));
document.documentElement.dataset.ready = '';
window.__cv = { buildMessage, setLang, get lang() { return lang; } };
