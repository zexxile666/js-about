'use strict';

// Исходные данные: массив объектов-заказов. Мы его не меняем.
const orders = [
  { id: 101, customer: 'Аня', dish: 'Пицца Маргарита', price: 650, status: 'delivered', urgent: false },
  { id: 102, customer: 'Ира', dish: 'Паста Карбонара', price: 520, status: 'cooking', urgent: true },
  { id: 103, customer: 'Олег', dish: 'Салат Цезарь', price: 430, status: 'new', urgent: false },
  { id: 104, customer: 'Петя', dish: 'Пицца Пепперони', price: 720, status: 'delivered', urgent: true },
  { id: 105, customer: 'Маша', dish: 'Лимонад', price: 180, status: 'new', urgent: false },
  { id: 106, customer: 'Коля', dish: 'Суп Том Ям', price: 590, status: 'cooking', urgent: false },
];

const statusLabels = {
  new: 'Новый',
  cooking: 'Готовится',
  delivered: 'Доставлен',
};

const statusTabs = document.querySelector('#statusTabs');
const sortSelect = document.querySelector('#sortSelect');
const ordersList = document.querySelector('#ordersList');
const orderStats = document.querySelector('#orderStats');
const chainOut = document.querySelector('#chainOut');

let activeStatus = 'all';

function formatPrice(amount) {
  return amount.toLocaleString('ru-RU') + ' ₽';
}

function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(text).replace(/[&<>"']/g, (char) => map[char]);
}

// filter: оставляем заказы с нужным статусом (или все)
function filterOrders(list, status) {
  if (status === 'all') return list;
  return list.filter((order) => order.status === status);
}

// sort: сортируем КОПИЮ, чтобы не менять исходный массив
function sortOrders(list, mode) {
  const copy = [...list]; // копия массива (объекты внутри те же, но порядок — свой)
  if (mode === 'price-asc') {
    copy.sort((a, b) => a.price - b.price);
  } else if (mode === 'price-desc') {
    copy.sort((a, b) => b.price - a.price);
  } else {
    copy.sort((a, b) => a.id - b.id);
  }
  return copy;
}

// reduce: сумма цен
function sumPrices(list) {
  return list.reduce((sum, order) => sum + order.price, 0);
}

// Одна карточка заказа (обычная функция возвращает HTML-строку)
function orderCard(order) {
  return (
    '<li class="order">' +
      '<div class="order-main">' +
        '<div class="order-top">' +
          '<b>' + escapeHtml(order.customer) + '</b>' +
          '<span class="order-id">#' + order.id + '</span>' +
          (order.urgent ? '<span class="pill urgent">срочно</span>' : '') +
        '</div>' +
        '<span class="order-dish">' + escapeHtml(order.dish) + '</span>' +
      '</div>' +
      '<div class="order-side">' +
        '<span class="status status-' + order.status + '">' + statusLabels[order.status] + '</span>' +
        '<b>' + formatPrice(order.price) + '</b>' +
      '</div>' +
    '</li>'
  );
}

function render() {
  // 1. filter — оставить нужные
  const filtered = filterOrders(orders, activeStatus);
  // 2. sort — упорядочить копию
  const visible = sortOrders(filtered, sortSelect.value);

  // 3. map — превратить каждый объект в HTML-строку и склеить
  ordersList.innerHTML = visible.length === 0
    ? '<li class="empty">Заказов с таким статусом нет — filter вернул пустой массив.</li>'
    : visible.map(orderCard).join('');

  // Статистика через reduce, some и every
  const total = sumPrices(visible);
  const average = visible.length > 0 ? Math.round(total / visible.length) : 0;
  const hasUrgent = visible.some((order) => order.urgent);
  const allFrom300 = visible.length > 0 && visible.every((order) => order.price >= 300);

  orderStats.innerHTML =
    '<div class="stat"><small>Показано · filter</small><b>' + visible.length + ' из ' + orders.length + '</b></div>' +
    '<div class="stat"><small>Сумма · reduce</small><b>' + formatPrice(total) + '</b></div>' +
    '<div class="stat"><small>Средний чек</small><b>' + (visible.length ? formatPrice(average) : '—') + '</b></div>' +
    '<div class="stat"><small>some: есть срочные</small><b>' + (hasUrgent ? 'да' : 'нет') + '</b></div>' +
    '<div class="stat"><small>every: все от 300 ₽</small><b>' + (allFrom300 ? 'да' : 'нет') + '</b></div>';

  const filterLine = activeStatus === 'all'
    ? 'orders'
    : 'orders.filter((order) => order.status === "' + activeStatus + '")';

  chainOut.textContent =
    filterLine + '\n' +
    '  .sort(...)                 // ' + sortSelect.selectedOptions[0].textContent + '\n' +
    '  .map(orderCard)            // → HTML-карточки\n' +
    '  .join("")                  // → одна строка для innerHTML\n\n' +
    '// Статистика:\n' +
    'reduce((sum, order) => sum + order.price, 0) → ' + formatPrice(total) + '\n' +
    'some((order) => order.urgent) → ' + hasUrgent + '\n' +
    'every((order) => order.price >= 300) → ' + allFrom300;
}

// Переключение вкладок-фильтров
statusTabs.addEventListener('click', (event) => {
  const tab = event.target.closest('.tab');
  if (!tab) return;

  activeStatus = tab.dataset.status;
  statusTabs.querySelectorAll('.tab').forEach((button) => {
    button.classList.toggle('active', button === tab);
  });
  render();
});

// Смена сортировки
sortSelect.addEventListener('change', render);

render();
