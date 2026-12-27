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

/** What people read as the price, and whether it is still a placeholder. */
function priceOf(drink) {
  if (drink.anyAmount) return { text: 'you choose', missing: false };
  if (typeof drink.price === 'number') return { text: `₦${drink.price.toLocaleString('en-NG')}`, missing: false };
  return { text: '[price]', missing: true };
}

function priceTag(drink) {
  const { text, missing } = priceOf(drink);
  return el('span', { className: missing ? 'todo' : 'price' }, text);
}

/* ---------- the shelves ---------- */
for (const drink of window.DRINKS) {
  const input = el('input', { type: 'radio', name: 'drink', value: drink.id });
  // A browser can bring back the last choice on "back", so start clean.
  input.autocomplete = 'off';
  input.addEventListener('change', () => pick(drink));
  $('shelves').append(
    el('label', { className: 'slot' }, input, art(drink.id),
      el('span', { className: 'tag' }, el('span', { className: 'name' }, drink.name), ' ', priceTag(drink))),
  );
}

/* ---------- the counter ---------- */
function pick(drink) {
  $('picked-name').textContent = drink.name;
  $('picked-price').replaceChildren(priceTag(drink));
  $('picked-art').replaceChildren(art(drink.id));
  if (!reducedMotion.matches) {
    $('picked-art').firstChild.animate(
      [{ transform: 'translateY(-28px) rotate(-7deg)' }, { transform: 'none' }],
      { duration: 280, easing: 'cubic-bezier(.3, 1.5, .6, 1)' },
    );
  }
  // Selar fills in its amount box from ?amount=
  const link = new URL(window.SELAR_PAGE);
  if (typeof drink.price === 'number') link.searchParams.set('amount', drink.price);
  $('pay').replaceChildren(
    el('a', { className: 'pay', href: link.href }, 'Pay on Selar'),
  );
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
