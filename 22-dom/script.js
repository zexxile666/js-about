'use strict';

// Ссылки на элементы ищем один раз и сохраняем в переменные
const domTitle = document.querySelector('#domTitle');
const domTheme = document.querySelector('#domTheme');
const domSize = document.querySelector('#domSize');
const sizeLabel = document.querySelector('#sizeLabel');
const domBadgeToggle = document.querySelector('#domBadgeToggle');
const cardPreview = document.querySelector('#cardPreview');
const clonesList = document.querySelector('#clonesList');
const domOut = document.querySelector('#domOut');

// Поиск внутри уже найденного элемента
const titleEl = cardPreview.querySelector('.card-title');
const badgeEl = cardPreview.querySelector('.card-badge');

// Показываем в выводе реальное состояние DOM и что именно произошло
function renderInfo(action) {
  domOut.textContent =
    '// Текущее состояние DOM\n' +
    'title.textContent → ' + JSON.stringify(titleEl.textContent) + '\n' +
    'card.className → ' + JSON.stringify(cardPreview.className) + '\n' +
    'card.style.getPropertyValue("--card-size") → ' +
      JSON.stringify(cardPreview.style.getPropertyValue('--card-size')) + '\n' +
    'badge.getAttribute("data-visible") → ' +
      JSON.stringify(badgeEl.getAttribute('data-visible')) + '\n' +
    'clonesList.children.length → ' + clonesList.children.length + '\n\n' +
    '// Последнее действие\n' +
    action;
}

// Читаем поля и обновляем карточку через DOM-методы
function updatePreview(action) {
  // 1. textContent — обычный текст, теги не интерпретируются
  const title = domTitle.value.trim() || 'Без названия';
  titleEl.textContent = title;

  // 2. classList — заменяем класс темы
  const themes = ['theme-light', 'theme-dark', 'theme-accent'];
  cardPreview.classList.remove(...themes);
  cardPreview.classList.add(domTheme.value);

  // 3. style.setProperty — меняем CSS-переменную
  const size = domSize.value;
  cardPreview.style.setProperty('--card-size', size + 'px');
  sizeLabel.textContent = size + 'px';

  // 4. setAttribute — управляем видимостью бейджа через data-атрибут
  const visible = domBadgeToggle.checked;
  badgeEl.setAttribute('data-visible', String(visible));
  badgeEl.textContent = 'data-theme="' + domTheme.value.replace('theme-', '') + '" · ' + size + 'px';

  renderInfo(action);
}

// Событие input у текстового поля
domTitle.addEventListener('input', () => {
  updatePreview('textContent обновляется на каждое нажатие клавиши в поле заголовка.');
});

// Событие change у выпадающего списка
domTheme.addEventListener('change', () => {
  updatePreview('classList.remove(...) / classList.add("' + domTheme.value + '") — тема карточки сменилась.');
});

// Событие input у ползунка
domSize.addEventListener('input', () => {
  updatePreview('card.style.setProperty("--card-size", "' + domSize.value + 'px") — размер текста изменился.');
});

// Событие change у чекбокса
domBadgeToggle.addEventListener('change', () => {
  updatePreview('badge.setAttribute("data-visible", "' + domBadgeToggle.checked + '") — CSS скрывает или показывает бейдж.');
});

// Клонируем карточку и добавляем копию в список
document.querySelector('#cloneBtn').addEventListener('click', () => {
  const clone = cardPreview.cloneNode(true); // глубокая копия: с бейджем, заголовком и текстом
  clone.removeAttribute('id');                // id должен остаться уникальным
  clonesList.append(clone);

  renderInfo(
    'cloneNode(true) создал независимую копию карточки, append() добавил её в #clonesList. ' +
    'Копия сохранила текущие классы и стили, но дальнейшие изменения предпросмотра её не затронут.'
  );
});

// Удаляем последнюю копию
document.querySelector('#removeBtn').addEventListener('click', () => {
  const lastClone = clonesList.lastElementChild; // последний дочерний элемент

  if (!lastClone) {
    renderInfo('Копий пока нет: clonesList.lastElementChild вернул null, удалять нечего.');
    return;
  }

  lastClone.remove(); // удаляем узел из DOM
  renderInfo('lastElementChild.remove() удалил последнюю копию. Осталось копий: ' + clonesList.children.length + '.');
});

// Начальная синхронизация: приводим карточку к значениям полей
updatePreview('Страница загрузилась: updatePreview() прочитал поля и записал значения в DOM.');
