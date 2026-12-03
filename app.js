'use strict';

const select = (selector) => document.querySelector(selector);
const selectAll = (selector) => [...document.querySelectorAll(selector)];

const menu = select('.menu');
const nav = select('#nav-links');
menu.hidden = false;

function closeMenu() {
  if (menu.getAttribute('aria-expanded') !== 'true') return;
  menu.setAttribute('aria-expanded', 'false');
}

menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
});
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
document.addEventListener('click', (event) => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) closeMenu();
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px 24px' });
  selectAll('.reveal').forEach((node) => revealObserver.observe(node));
  document.body.classList.add('reveal-ready');
}

const track = select('.scroll-track div');
const navLinks = selectAll('#nav-links a');
const navSections = navLinks.map((link) => document.getElementById(link.hash.slice(1)));
let scrollQueued = false;

function updateScrollState() {
  scrollQueued = false;
  const total = document.documentElement.scrollHeight - innerHeight;
  const progress = total > 0 ? Math.min(1, Math.max(0, scrollY / total)) : 0;
  track.style.transform = 'scaleX(' + progress + ')';
  let current = -1;
  navSections.forEach((section, index) => {
    if (section.getBoundingClientRect().top < innerHeight * 0.37) current = index;
  });
  navLinks.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function scheduleScrollUpdate() {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(updateScrollState);
}
addEventListener('scroll', scheduleScrollUpdate, { passive: true });
addEventListener('resize', scheduleScrollUpdate);
updateScrollState();

const artwork = select('.hero-visual');
artwork.addEventListener('pointermove', (event) => {
  if (reducedMotion.matches || event.pointerType !== 'mouse') return;
  const bounds = artwork.getBoundingClientRect();
  artwork.style.setProperty('--pan-x', ((event.clientX - bounds.left) / bounds.width - 0.5) * 12 + 'px');
  artwork.style.setProperty('--pan-y', ((event.clientY - bounds.top) / bounds.height - 0.5) * 12 + 'px');
});
artwork.addEventListener('pointerleave', () => {
  artwork.style.removeProperty('--pan-x');
  artwork.style.removeProperty('--pan-y');
});

const filters = select('.filters');
const projectCards = selectAll('.project');
filters.hidden = false;
filters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-filter]');
  if (!button) return;
  const filter = button.dataset.filter;
  let count = 0;
  filters.querySelectorAll('button').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
  for (const card of projectCards) {
    card.hidden = filter !== 'all' && filter !== card.dataset.category;
    if (!card.hidden) count++;
  }
  select('#filter-status').textContent = count + ' projects shown.';
  scheduleScrollUpdate();
});

const variants = {
  'moss-Standard': { name: 'Moss / Standard', price: 4800, stock: 5 },
  'moss-Large': { name: 'Moss / Large', price: 6800, stock: 3 },
  'stone-Standard': { name: 'Stone / Standard', price: 5200, stock: 4 },
  'stone-Large': { name: 'Stone / Large', price: 7200, stock: 2 },
  'amber-Standard': { name: 'Amber / Standard', price: 5400, stock: 3 },
  'amber-Large': { name: 'Amber / Large', price: 7400, stock: 0 }
};
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const money = (cents) => currency.format(cents / 100);
const storageKey = 'abdul-shopify-demo-cart-v1';
const shippingThreshold = 10000;
const productForm = select('#product-form');
const addButton = select('#add-to-cart');
const cartDialog = select('#cart');
const cartItems = select('#cart-items');
const cart = new Map();

try {
  const storedCart = JSON.parse(localStorage.getItem(storageKey) || '{}');
  for (const key of Object.keys(variants)) {
    if (Number.isSafeInteger(storedCart?.[key]) && storedCart[key] > 0 && variants[key].stock > 0) {
      cart.set(key, Math.min(storedCart[key], variants[key].stock));
    }
  }
} catch {
  // The cart still works when browser storage is unavailable.
}

function currentVariantKey() {
  return productForm.elements.tone.value + '-' + productForm.elements.size.value;
}

function renderProduct() {
  const key = currentVariantKey();
  const variant = variants[key];
  const atLimit = (cart.get(key) || 0) >= variant.stock;
  select('.lab-art').dataset.tone = productForm.elements.tone.value;
  select('#price').textContent = money(variant.price);
  const stock = select('#stock');
  stock.dataset.unavailable = String(atLimit);
  stock.textContent = variant.stock === 0 ? 'Sold out' : atLimit ? 'All available units in cart' : 'In stock';
  addButton.disabled = atLimit;
}

function renderCart(focusKey, focusAction) {
  const fragment = document.createDocumentFragment();
  let subtotal = 0;
  let quantityTotal = 0;
  let matchingControl;
  let fallbackControl;
  const activeLine = Number(document.activeElement?.closest('li')?.dataset.line) || 0;
  let lineIndex = 0;
  for (const [key, quantity] of cart) {
    const variant = variants[key];
    subtotal += variant.price * quantity;
    quantityTotal += quantity;
    const line = document.createElement('li');
    line.dataset.line = String(lineIndex++);
    const name = document.createElement('strong');
    name.textContent = 'Form 01 · ' + variant.name;
    const summary = document.createElement('p');
    summary.textContent = money(variant.price * quantity) + ' · Quantity ' + quantity;
    const controls = document.createElement('div');
    controls.className = 'qty';
    for (const [action, label, symbol] of [['decrease', 'Decrease quantity', '−'], ['increase', 'Increase quantity', '+'], ['remove', 'Remove', 'Remove']]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'button secondary small';
      button.textContent = symbol;
      button.dataset.key = key;
      button.dataset.action = action;
      button.setAttribute('aria-label', label + ' for ' + variant.name);
      button.disabled = action === 'increase' && quantity >= variant.stock;
      controls.append(button);
      if (key === focusKey && action === focusAction && !button.disabled) matchingControl = button;
      if (key === focusKey && action === 'decrease') fallbackControl = button;
    }
    line.append(name, summary, controls);
    fragment.append(line);
  }
  if (cart.size === 0) {
    const empty = document.createElement('li');
    empty.textContent = 'Your demo cart is empty.';
    fragment.append(empty);
  }
  cartItems.replaceChildren(fragment);
  select('#cart-count').textContent = quantityTotal;
  select('#cart-subtotal').textContent = money(subtotal);
  select('#shipping-progress').value = Math.min(100, subtotal / shippingThreshold * 100);
  select('#shipping-status').textContent = subtotal >= shippingThreshold
    ? 'You unlocked free shipping.'
    : 'Add ' + money(shippingThreshold - subtotal) + ' to unlock free shipping.';
  if (focusKey) {
    const nearbyControl = cartItems.querySelectorAll('[data-action="decrease"]')[Math.min(activeLine, cart.size - 1)];
    (matchingControl || fallbackControl || nearbyControl || select('.cart .close')).focus();
  }
}

function changeQuantity(key, quantity, focusAction) {
  const capped = Math.min(quantity, variants[key].stock);
  if (capped > 0) cart.set(key, capped);
  else cart.delete(key);
  try {
    localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(cart)));
  } catch {
    // Storage is optional.
  }
  renderProduct();
  renderCart(focusAction ? key : undefined, focusAction);
}

let cartOpener;
function openCart(opener) {
  cartOpener = opener;
  cartDialog.showModal();
}

productForm.addEventListener('change', renderProduct);
productForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const key = currentVariantKey();
  const quantity = cart.get(key) || 0;
  if (quantity >= variants[key].stock) return;
  changeQuantity(key, quantity + 1);
  openCart(addButton);
});
const cartButton = select('#open-cart');
cartButton.disabled = false;
cartButton.addEventListener('click', (event) => openCart(event.currentTarget));
select('.cart .close').addEventListener('click', () => cartDialog.close());
cartDialog.addEventListener('click', (event) => {
  if (event.target !== cartDialog) return;
  const bounds = cartDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX >= bounds.right) cartDialog.close();
});
cartDialog.addEventListener('close', () => {
  (cartOpener?.disabled ? select('#open-cart') : cartOpener)?.focus();
});
cartItems.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { key, action } = button.dataset;
  const current = cart.get(key);
  const quantity = action === 'remove' ? 0 : current + (action === 'increase' ? 1 : -1);
  changeQuantity(key, quantity, action);
});
renderProduct();
renderCart();

const contactForm = select('#contact-form');
const contactEmail = contactForm.dataset.email || '';
const draftArea = select('#draft-area');
const messageDraft = select('#message-draft');
const contactStatus = select('#contact-status');
select('#contact-submit').disabled = false;

if (contactEmail) {
  select('#contact-submit').firstChild.textContent = 'Open email draft ';
  select('#form-note').textContent = 'Your email app opens with the message. You can review and send it there.';
}
contactForm.addEventListener('input', (event) => {
  if (event.target === messageDraft) return;
  draftArea.hidden = true;
  contactStatus.textContent = '';
});

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = new FormData(contactForm);
  const name = fields.get('name').trim();
  const email = fields.get('email').trim();
  const topic = fields.get('topic');
  const message = fields.get('message').trim();
  if (!name || message.length < 10) {
    contactStatus.textContent = 'Enter your name and a message of at least 10 characters.';
    contactForm.elements[name ? 'message' : 'name'].focus();
    return;
  }
  const subject = 'Shopify inquiry · ' + topic;
  const body = ['Hi Abdul,', message, name, email].join('\r\n\r\n');
  messageDraft.value = subject + '\n\n' + body;
  draftArea.hidden = false;
  if (contactEmail) {
    contactStatus.textContent = 'Email draft prepared. You can also copy it below.';
    location.href = 'mailto:' + contactEmail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  } else {
    contactStatus.textContent = 'Your draft is ready to copy.';
  }
});

select('#copy-draft').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(messageDraft.value);
    contactStatus.textContent = 'Message copied.';
  } catch {
    messageDraft.focus();
    messageDraft.select();
    contactStatus.textContent = 'Message selected. Use your device’s copy command.';
  }
});
