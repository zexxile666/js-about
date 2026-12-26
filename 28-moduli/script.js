'use strict';

// ======================================================================
// ТРИ «МОДУЛЯ» ВНУТРИ ОДНОГО ФАЙЛА
// В настоящем проекте это были бы math.js, cart.js и main.js.
// Здесь зависимости передаются явно: MathModule → CartModule → main.
// ======================================================================

// ---------- math.js: чистые функции, ничего не знают о DOM ----------
const MathModule = (() => {
  const CURRENCY = '₽';

  function formatPrice(amount) {
    return amount.toLocaleString('ru-RU') + ' ' + CURRENCY;
  }

  function applyDiscount(amount, percent) {
    const safePercent = Math.min(100, Math.max(0, percent));
    return Math.round(amount * (1 - safePercent / 100));
  }

  // Аналог: export { CURRENCY, formatPrice, applyDiscount }
  return { CURRENCY, formatPrice, applyDiscount };
})();

// ---------- cart.js: состояние корзины, зависит от math.js ----------
// Деструктуризация параметра имитирует:
// import { formatPrice, applyDiscount } from './math.js';
const CartModule = (({ formatPrice, applyDiscount }) => {
  const items = []; // приватная переменная модуля: снаружи недоступна

  function addItem(product, quantity = 1) {
    const existing = items.find((item) => item.id === product.id);

    if (existing) {
      existing.quantity += quantity;
    } else {
      items.push({ ...product, quantity });
    }

    return items.length; // количество позиций в корзине
  }

  function clear() {
    items.length = 0;
  }

  function getSummary(discountPercent = 0) {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const total = applyDiscount(subtotal, discountPercent);

    return {
      items: items.map((item) => ({ ...item })), // копии, чтобы снаружи не меняли items напрямую
      subtotalText: formatPrice(subtotal),
      savingsText: formatPrice(subtotal - total),
      totalText: formatPrice(total),
    };
  }

  // Аналог: export { addItem, clear, getSummary }
  return { addItem, clear, getSummary };
})(MathModule);

// ---------- main.js: точка входа, связывает модули с DOM ----------
// Аналог:
// import { formatPrice } from './math.js';
// import { addItem, clear, getSummary } from './cart.js';
const { formatPrice } = MathModule;
const { addItem, clear, getSummary } = CartModule;

const PRODUCTS = [
  { id: 'mug', title: 'Кружка', price: 790 },
  { id: 'tee', title: 'Футболка', price: 1490 },
  { id: 'stickers', title: 'Стикеры', price: 290 },
];

// ---------- ССЫЛКИ НА DOM ----------
const productSelect = document.querySelector('#productSelect');
const qtyInput = document.querySelector('#qtyInput');
const discountSelect = document.querySelector('#discountSelect');
const addBtn = document.querySelector('#addBtn');
const clearCartBtn = document.querySelector('#clearCartBtn');
const cartList = document.querySelector('#cartList');
const subtotalOut = document.querySelector('#subtotalOut');
const savingsOut = document.querySelector('#savingsOut');
const totalOut = document.querySelector('#totalOut');
const discountLabel = document.querySelector('#discountLabel');
const cartMsg = document.querySelector('#cartMsg');

const moduleTabs = document.querySelector('#moduleTabs');
const moduleCode = document.querySelector('#moduleCode');
const moduleFlow = document.querySelector('#moduleFlow');
const moduleNote = document.querySelector('#moduleNote');

// ---------- ОТРИСОВКА КОРЗИНЫ (main.js) ----------
function renderCart() {
  const discount = Number(discountSelect.value);
  const summary = getSummary(discount);

  // Список товаров: товары статические, поэтому шаблонные строки безопасны
  if (summary.items.length === 0) {
    cartList.innerHTML = '<li class="cart-empty">Корзина пуста — выбери товар и нажми «Добавить»</li>';
  } else {
    cartList.innerHTML = summary.items
      .map((item) => {
        const lineTotal = formatPrice(item.price * item.quantity);
        return (
          '<li class="cart-item">' +
            '<div>' +
              '<b>' + item.title + '</b>' +
              '<small>' + item.quantity + ' × ' + formatPrice(item.price) + '</small>' +
            '</div>' +
            '<span>' + lineTotal + '</span>' +
          '</li>'
        );
      })
      .join('');
  }

  subtotalOut.textContent = summary.subtotalText;
  savingsOut.textContent = summary.savingsText;
  totalOut.textContent = summary.totalText;
  discountLabel.textContent = discount + '%';
}

function setCartMessage(text, kind) {
  cartMsg.textContent = text;
  cartMsg.className = 'result ' + (kind || '');
}

// ---------- ДЕЙСТВИЯ ПОЛЬЗОВАТЕЛЯ (main.js вызывает cart.js) ----------
addBtn.addEventListener('click', () => {
  const product = PRODUCTS.find((item) => item.id === productSelect.value);
  const quantity = Number(qtyInput.value);

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    renderCart();
    setCartMessage('Количество должно быть целым числом от 1 до 20 — cart.addItem() не вызывался.', 'bad');
    qtyInput.focus();
    return;
  }

  const positions = addItem(product, quantity);
  renderCart();

  setCartMessage(
    'main.js вызвал addItem() из cart.js: товар «' + product.title + '» × ' + quantity +
    '. addItem() вернул ' + positions + ' — число позиций в корзине. Суммы пересчитал getSummary(), ' +
    'который внутри обращается к formatPrice() и applyDiscount() из math.js.',
    'good'
  );
});

discountSelect.addEventListener('change', () => {
  const discount = Number(discountSelect.value);
  renderCart();

  setCartMessage(
    'main.js вызвал getSummary(' + discount + ') из cart.js → внутри сработал applyDiscount() из math.js. ' +
    'Скидка применена к подытогу, итог пересчитан без перезагрузки.',
    'good'
  );
});

clearCartBtn.addEventListener('click', () => {
  const hadItems = getSummary(0).items.length > 0;

  if (!hadItems) {
    setCartMessage('Корзина уже пуста — cart.clear() вызывать нечего.', '');
    return;
  }

  clear();
  renderCart();
  setCartMessage(
    'main.js вызвал clear() из cart.js: приватный массив items очищен. getSummary() теперь возвращает нули и пустой список.',
    'good'
  );
});

// ======================================================================
// ВКЛАДКИ С НАСТОЯЩИМ КОДОМ МОДУЛЕЙ (как в отдельных файлах)
// ======================================================================
const MODULE_FILES = {
  math: [
    '// math.js — чистые функции, ничего не знают о DOM',
    "export const CURRENCY = '₽';",
    '',
    'export function formatPrice(amount) {',
    "  return amount.toLocaleString('ru-RU') + ' ' + CURRENCY;",
    '}',
    '',
    'export function applyDiscount(amount, percent) {',
    '  const safePercent = Math.min(100, Math.max(0, percent));',
    '  return Math.round(amount * (1 - safePercent / 100));',
    '}',
  ].join('\n'),

  cart: [
    '// cart.js — состояние корзины и правила расчёта',
    "import { formatPrice, applyDiscount } from './math.js';",
    '',
    'const items = []; // приватное состояние модуля',
    '',
    'export function addItem(product, quantity = 1) {',
    '  const existing = items.find((item) => item.id === product.id);',
    '  if (existing) existing.quantity += quantity;',
    '  else items.push({ ...product, quantity });',
    '  return items.length;',
    '}',
    '',
    'export function clear() {',
    '  items.length = 0;',
    '}',
    '',
    'export function getSummary(discountPercent = 0) {',
    '  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);',
    '  const total = applyDiscount(subtotal, discountPercent);',
    '  return {',
    '    items: items.map((item) => ({ ...item })),',
    '    subtotalText: formatPrice(subtotal),',
    '    savingsText: formatPrice(subtotal - total),',
    '    totalText: formatPrice(total),',
    '  };',
    '}',
  ].join('\n'),

  main: [
    '// main.js — точка входа; подключён как <script type="module">',
    "import { formatPrice } from './math.js';",
    "import { addItem, clear, getSummary } from './cart.js';",
    '',
    'const PRODUCTS = [',
    "  { id: 'mug', title: 'Кружка', price: 790 },",
    "  { id: 'tee', title: 'Футболка', price: 1490 },",
    "  { id: 'stickers', title: 'Стикеры', price: 290 },",
    '];',
    '',
    "const discountSelect = document.querySelector('#discountSelect');",
    "const productSelect = document.querySelector('#productSelect');",
    "const qtyInput = document.querySelector('#qtyInput');",
    "const addBtn = document.querySelector('#addBtn');",
    '',
    'function renderCart() {',
    '  const summary = getSummary(Number(discountSelect.value));',
    "  // ... выводим summary.items, summary.subtotalText, summary.totalText в DOM",
    '}',
    '',
    "addBtn.addEventListener('click', () => {",
    '  const product = PRODUCTS.find((p) => p.id === productSelect.value);',
    '  const positions = addItem(product, Number(qtyInput.value));',
    '  renderCart();',
    "  console.log('Позиций в корзине:', positions);",
    '});',
  ].join('\n'),
};

const MODULE_NOTES = {
  math: 'math.js ничего не знает о корзине и DOM: только чистые функции. Их легко тестировать и использовать повторно.',
  cart: 'cart.js импортирует математику и хранит приватный массив items. Снаружи доступны только addItem, clear и getSummary — изменять items напрямую нельзя.',
  main: 'main.js — точка входа: импортирует оба модуля, читает поля, вызывает функции корзины и обновляет DOM. Именно его подключает <script type="module" src="./main.js">.',
};

function showModule(name) {
  if (!MODULE_FILES[name]) return;

  moduleCode.textContent = MODULE_FILES[name];
  moduleNote.textContent = MODULE_NOTES[name];

  moduleTabs.querySelectorAll('.tab').forEach((tab) => {
    const active = tab.dataset.module === name;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  moduleFlow.querySelectorAll('.flow-node').forEach((node) => {
    node.classList.toggle('active', node.dataset.module === name);
  });
}

moduleTabs.addEventListener('click', (event) => {
  const tab = event.target.closest('.tab');
  if (tab) showModule(tab.dataset.module);
});

moduleFlow.addEventListener('click', (event) => {
  const node = event.target.closest('.flow-node');
  if (node) showModule(node.dataset.module);
});

// ======================================================================
// СТАРТ
// ======================================================================
renderCart();
showModule('math');
