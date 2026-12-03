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

function photoHTML(ph, eager) {
  if (!ph) return '';
  const base = `assets/img/${ph.src}`;
  const set = ph.sizes.map(w => `${base}${w === 1280 && ph.sizes.length === 3 ? '' : '-' + w}.webp ${w}w`).join(', ');
  const src = `${base}${ph.sizes.at(-1) === 1280 && ph.sizes.length === 3 ? '' : '-' + ph.sizes.at(-1)}.webp`;
  return `<figure class="menu-cat__photo pl-photo"><img src="${src}" srcset="${set}" sizes="(max-width: 639px) calc(100vw - 48px), (max-width: 1023px) 45vw, 486px" width="${ph.w}" height="${ph.h}" alt="${esc(ph.alt[lang])}" ${eager ? '' : 'loading="lazy"'} decoding="async" data-source="stand-in" data-subject="stand-in"></figure>`;
}

function renderMenu() {
  const data = worst ? WORST : MENU;
  const list = document.getElementById('menu-list');
  const tabs = document.getElementById('menu-tabs-list');
  if (!list || !tabs) return;
  const current = tabs.querySelector('[aria-current="true"]')?.dataset.cat;
  tabs.innerHTML = data.map(c => `<li><a class="menu-tab" href="#cat-${c.id}" data-cat="${c.id}">${esc(c.name[lang])}</a></li>`).join('');
  list.innerHTML = data.map(c => {
    const rows = (c.items || []).map(it => `
      <li>
        <span class="rows__name">${esc(it.name[lang])}${it.desc && it.desc[lang] ? `<small>${esc(it.desc[lang])}</small>` : ''}</span>
        <span class="rows__value${typeof it.price === 'number' ? '' : ' rows__value--text'}">${esc(price(it.price))}</span>
      </li>`).join('');
    const body = rows
      ? `<ul class="rows">${rows}</ul>`
      : `<div class="menu-empty"><p>${esc(t('menu.empty'))}</p><a class="link" href="${waLink(t('wa.menu'))}" target="_blank" rel="noopener">${esc(t('menu.ask'))}</a></div>`;
    return `
    <section class="menu-cat" id="cat-${c.id}" aria-labelledby="cat-${c.id}-h">
      <div class="menu-cat__text">
        <h3 class="menu-cat__h" id="cat-${c.id}-h">${esc(c.name[lang])}</h3>
        ${c.intro && c.intro[lang] ? `<p class="menu-cat__intro">${esc(c.intro[lang])}</p>` : ''}
        ${body}
      </div>
      ${photoHTML(c.photo)}
    </section>`;
  }).join('');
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
  const guards = [document.querySelector('.hero .btn-row'), document.querySelector('.booking__submit')].filter(Boolean);
  if (!btn || !guards.length || !('IntersectionObserver' in window)) return;
  const on = new Set();
  const io = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? on.add(e.target) : on.delete(e.target));
    btn.toggleAttribute('data-away', on.size > 0);
    if (on.size && document.activeElement === btn) btn.blur();
  });
  guards.forEach(g => io.observe(g));
}

/* ---------- arranque ---------- */
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
document.querySelectorAll('[data-maps]').forEach(a => { a.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PLACE)}`; });
document.querySelectorAll('[data-waze]').forEach(a => { a.href = `https://waze.com/ul?q=${encodeURIComponent(PLACE)}&navigate=yes`; });
applyLang();
stuckLine();
fab();
booking();
document.documentElement.dataset.ready = '';
window.__cv = { buildMessage, setLang, get lang() { return lang; } };
