'use strict';

// Объект-профиль. const запрещает заменить сам объект,
// но свойства внутри него менять и удалять можно.
const user = {
  name: 'Аня',
  age: 25,
  city: 'Москва',
  role: 'frontend',
};

const propsList = document.querySelector('#propsList');
const objOut = document.querySelector('#objOut');
const objMsg = document.querySelector('#objMsg');
const keyInput = document.querySelector('#keyInput');
const valueInput = document.querySelector('#valueInput');

function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(text).replace(/[&<>"']/g, (char) => map[char]);
}

function formatValue(value) {
  if (Array.isArray(value)) return value.join(', ');
  if (value !== null && typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function render() {
  // Object.entries превращает объект в массив пар [ключ, значение]
  propsList.innerHTML = Object.entries(user)
    .map(([key, value]) => (
      '<li>' +
        '<span class="prop-pair">' +
          '<span class="prop-key">' + escapeHtml(key) + '</span>' +
          '<span class="prop-eq">:</span>' +
          '<span class="prop-val">' + escapeHtml(formatValue(value)) + '</span>' +
        '</span>' +
        '<button class="btn btn-ghost btn-sm" type="button" data-key="' + escapeHtml(key) + '">delete</button>' +
      '</li>'
    ))
    .join('');

  objOut.textContent =
    'user.name → ' + user.name + '\n' +
    'user["city"] → ' + user['city'] + '\n' +
    '"age" in user → ' + ('age' in user) + '\n' +
    '"salary" in user → ' + ('salary' in user) + '\n\n' +
    'Object.keys(user) → ' + JSON.stringify(Object.keys(user)) + '\n' +
    'Object.values(user) → ' + JSON.stringify(Object.values(user)) + '\n\n' +
    'JSON.stringify(user, null, 2):\n' +
    JSON.stringify(user, null, 2);
}

// Добавить или изменить свойство
document.querySelector('#setBtn').addEventListener('click', () => {
  const key = keyInput.value.trim();
  const value = valueInput.value.trim();

  if (key === '') {
    objMsg.textContent = 'Ошибка: ключ не может быть пустым.';
    objMsg.className = 'result bad';
    keyInput.focus();
    return;
  }

  const existed = key in user;
  user[key] = value; // скобочная запись: имя свойства берётся из переменной key

  render();
  objMsg.textContent = existed
    ? 'Свойство обновлено: user["' + key + '"] = "' + value + '".'
    : 'Добавлено новое свойство: user["' + key + '"] = "' + value + '".';
  objMsg.className = 'result good';

  keyInput.value = '';
  valueInput.value = '';
});

// Удалить свойство по клику на кнопку delete
propsList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-key]');
  if (!button) return;

  const key = button.dataset.key;
  delete user[key];

  render();
  objMsg.textContent = 'delete user["' + key + '"] — свойства больше нет. Проверка "in": ' + (key in user) + '.';
  objMsg.className = 'result';
});

// Enter в поле значения = нажать кнопку
valueInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') document.querySelector('#setBtn').click();
});

render();
