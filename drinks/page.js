const $ = (id) => document.getElementById(id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

/** A tag with text or children inside. */
function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function art(id) {
  const box = el('span', { className: 'art' });
  box.innerHTML = `<svg viewBox="0 0 80 150" aria-hidden="true"><use href="#art-${id}"/></svg>`;
  return box;
}

/* The code is what Selar expects in its link. The field is the price in drinks.js. */
const CURRENCIES = {
  NGN: { sign: '₦', field: 'price' },
  USD: { sign: '$', field: 'dollars' },
};
let currency = 'NGN';
let picked = null;

/** The price in the chosen currency, or null if there is none. */
function amountOf(drink) {
  const amount = drink[CURRENCIES[currency].field];
  return typeof amount === 'number' ? amount : null;
}

function priceTag(drink) {
  if (drink.anyAmount) return el('span', { className: 'price' }, 'you choose');
  const amount = amountOf(drink);
  if (amount === null) return el('span', { className: 'todo' }, '[price]');
  return el('span', { className: 'price' }, CURRENCIES[currency].sign + amount.toLocaleString('en-NG'));
}

/* ---------- the shelves ---------- */
const shelfPrices = new Map();
for (const drink of window.DRINKS) {
  const price = el('span', {}, priceTag(drink));
  shelfPrices.set(drink, price);
  const input = el('input', { type: 'radio', name: 'drink', value: drink.id });
  // A browser can bring back the last choice on "back", so start clean.
  input.autocomplete = 'off';
  input.addEventListener('change', () => pick(drink));
  $('shelves').append(
    el('label', { className: 'slot' }, input, art(drink.id),
      el('span', { className: 'tag' }, el('span', { className: 'name' }, drink.name), ' ', price)),
  );
}

/* ---------- the counter ---------- */
function pick(drink) {
  picked = drink;
  $('picked-name').textContent = drink.name;
  $('picked-art').replaceChildren(art(drink.id));
  if (!reducedMotion.matches) {
    $('picked-art').firstChild.animate(
      [{ transform: 'translateY(-28px) rotate(-7deg)' }, { transform: 'none' }],
      { duration: 280, easing: 'cubic-bezier(.3, 1.5, .6, 1)' },
    );
  }
  showPrice();
}

/** Puts the picked drink's price and pay link on the counter. */
function showPrice() {
  $('picked-price').replaceChildren(priceTag(picked));
  // Selar fills in its form from ?amount= and ?currency=
  const link = new URL(window.SELAR_PAGE);
  const amount = amountOf(picked);
  if (amount !== null) link.searchParams.set('amount', amount);
  link.searchParams.set('currency', currency);
  $('pay').replaceChildren(
    el('a', { className: 'pay', href: link.href }, 'Pay on Selar'),
  );
}

/* ---------- naira or dollars ---------- */
for (const input of document.querySelectorAll('[name=currency]')) {
  input.addEventListener('change', () => {
    currency = input.value;
    for (const [drink, price] of shelfPrices) price.replaceChildren(priceTag(drink));
    if (picked) showPrice();
  });
}

/* ---------- the light switch ---------- */
const lights = document.querySelector('.lights');
const device = matchMedia('(prefers-color-scheme: dark)');

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  lights.setAttribute('aria-checked', String(theme === 'light'));
}

function savedTheme() {
  try { return localStorage.getItem('theme'); } catch { return null; }
}

setTheme(document.documentElement.dataset.theme);
lights.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  try { localStorage.setItem('theme', next); } catch {}
});
// Follow the device until the visitor touches the switch.
device.addEventListener('change', () => {
  if (!savedTheme()) setTheme(device.matches ? 'dark' : 'light');
});
