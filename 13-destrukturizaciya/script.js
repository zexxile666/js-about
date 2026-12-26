'use strict';

// ---------- МАССИВ: spread и rest ----------
const base = ['булочка', 'котлета'];
const extraChips = document.querySelector('#extraChips');
const burgerStats = document.querySelector('#burgerStats');
const burgerOut = document.querySelector('#burgerOut');

function renderBurger() {
  // Собираем массив начинок из активных кнопок-чипсов
  const extras = [...extraChips.querySelectorAll('.chip.active')].map((chip) => chip.dataset.extra);

  // SPREAD: разворачиваем base и extras в новый массив
  const burger = [...base, ...extras, 'булочка'];

  // ДЕСТРУКТУРИЗАЦИЯ + REST: первые два элемента отдельно, остальные в массив
  const [first, second, ...rest] = burger;

  burgerStats.innerHTML =
    '<div class="stat"><small>burger · spread</small><b>' + burger.join(' + ') + '</b></div>' +
    '<div class="stat"><small>first</small><b>' + first + '</b></div>' +
    '<div class="stat"><small>second</small><b>' + second + '</b></div>' +
    '<div class="stat"><small>...rest</small><b>' + rest.join(', ') + '</b></div>';

  burgerOut.textContent =
    "const burger = [...base, ...extras, 'булочка'];\n" +
    '// ' + JSON.stringify(burger) + '\n\n' +
    'const [first, second, ...rest] = burger;\n' +
    '// first  = ' + JSON.stringify(first) + '\n' +
    '// second = ' + JSON.stringify(second) + '\n' +
    '// rest   = ' + JSON.stringify(rest);
}

extraChips.addEventListener('click', (event) => {
  const chip = event.target.closest('.chip');
  if (!chip) return;
  chip.classList.toggle('active'); // начинка добавляется или убирается
  renderBurger();
});

// ---------- ОБЪЕКТ: spread и деструктуризация ----------
const defaults = { theme: 'light', lang: 'ru', notifications: true };

const themeSelect = document.querySelector('#themeSelect');
const langSelect = document.querySelector('#langSelect');
const notifSelect = document.querySelector('#notifSelect');
const settingsOut = document.querySelector('#settingsOut');

function renderSettings() {
  const userSettings = {
    theme: themeSelect.value,
    lang: langSelect.value,
    notifications: notifSelect.value === 'true',
  };

  // SPREAD объектов: свойства userSettings перезаписывают defaults
  const settings = { ...defaults, ...userSettings };

  // ДЕСТРУКТУРИЗАЦИЯ объекта по именам ключей
  const { theme, lang, notifications } = settings;

  settingsOut.textContent =
    'const defaults = ' + JSON.stringify(defaults) + ';\n' +
    'const userSettings = ' + JSON.stringify(userSettings) + ';\n\n' +
    'const settings = { ...defaults, ...userSettings };\n' +
    '// ' + JSON.stringify(settings) + '\n\n' +
    'const { theme, lang, notifications } = settings;\n' +
    '// theme = ' + JSON.stringify(theme) +
    ', lang = ' + JSON.stringify(lang) +
    ', notifications = ' + notifications + '\n\n' +
    'defaults.theme → ' + JSON.stringify(defaults.theme) + '  // исходный объект не изменился';
}

themeSelect.addEventListener('change', renderSettings);
langSelect.addEventListener('change', renderSettings);
notifSelect.addEventListener('change', renderSettings);

// Первый запуск
renderBurger();
renderSettings();
