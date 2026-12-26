'use strict';

// Состояние списка — обычный массив строк
let items = ['Хлеб', 'Молоко', 'Яблоки'];

const itemInput = document.querySelector('#itemInput');
const itemsList = document.querySelector('#itemsList');
const arrayOut = document.querySelector('#arrayOut');

// Экранируем HTML-символы, чтобы пользовательский текст не ломал вёрстку
function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return text.replace(/[&<>"']/g, (char) => map[char]);
}

// Перерисовываем список и панель с состоянием массива
function render(action) {
  if (items.length === 0) {
    itemsList.innerHTML = '<li class="empty-item">Список пуст — добавь товар или нажми «Очистить».</li>';
  } else {
    itemsList.innerHTML = items
      .map((item, index) => {
        return (
          '<li>' +
            '<span class="item-label">' +
              '<span class="item-index">' + index + '</span>' +
              '<span>' + escapeHtml(item) + '</span>' +
            '</span>' +
            '<button class="btn btn-ghost btn-sm" type="button" data-index="' + index + '">splice</button>' +
          '</li>'
        );
      })
      .join('');
  }

  arrayOut.textContent =
    'items → ' + JSON.stringify(items) + '\n' +
    'items.length → ' + items.length + '\n' +
    (action ? 'Действие: ' + action : '');
}

// Добавление: atStart = true → unshift, иначе push
function addItem(atStart) {
  const value = itemInput.value.trim();

  if (value === '') {
    render('Сначала введи название товара.');
    itemInput.focus();
    return;
  }

  // includes проверяет, есть ли уже такой элемент
  if (items.includes(value)) {
    render('«' + value + '» уже есть в списке — includes() вернул true, второй раз не добавляем.');
    return;
  }

  if (atStart) {
    const newLength = items.unshift(value);
    render('unshift("' + value + '") добавил в начало. Новая длина: ' + newLength + '.');
  } else {
    const newLength = items.push(value);
    render('push("' + value + '") добавил в конец. Новая длина: ' + newLength + '.');
  }

  itemInput.value = '';
  itemInput.focus();
}

document.querySelector('#addBtn').addEventListener('click', () => addItem(false));
document.querySelector('#unshiftBtn').addEventListener('click', () => addItem(true));

// Enter в поле = добавить в конец
itemInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') addItem(false);
});

// Удалить последний
document.querySelector('#popBtn').addEventListener('click', () => {
  if (items.length === 0) {
    render('pop() ничего не удалил: массив пуст, метод вернул undefined.');
    return;
  }
  const removed = items.pop();
  render('pop() вернул "' + removed + '" и удалил его из конца массива.');
});

// Удалить первый
document.querySelector('#shiftBtn').addEventListener('click', () => {
  if (items.length === 0) {
    render('shift() ничего не удалил: массив пуст.');
    return;
  }
  const removed = items.shift();
  render('shift() вернул "' + removed + '" и удалил его из начала массива.');
});

// Сортировка по алфавиту (русский язык — через localeCompare)
document.querySelector('#sortBtn').addEventListener('click', () => {
  items.sort((a, b) => a.localeCompare(b, 'ru'));
  render('sort((a, b) => a.localeCompare(b, "ru")) отсортировал массив на месте.');
});

// Очистить массив
document.querySelector('#clearBtn').addEventListener('click', () => {
  items = [];
  render('items = [] создал новый пустой массив.');
});

// Удаление конкретного элемента через splice (делегирование событий)
itemsList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-index]');
  if (!button) return;

  const index = Number(button.dataset.index);
  const removed = items.splice(index, 1); // удаляем 1 элемент с позиции index
  render('splice(' + index + ', 1) удалил "' + removed[0] + '".');
});

// Первый показ
render('Массив создан с тремя товарами.');
