'use strict';

// Меню кафе: объект, где ключ — код блюда, значение — название и цена
const menu = {
  coffee: { title: 'Кофе', price: 150 },
  croissant: { title: 'Круассан', price: 120 },
  sandwich: { title: 'Сэндвич', price: 220 },
  cake: { title: 'Чизкейк', price: 180 },
};

const dishSelect = document.querySelector('#dishSelect');
const qtyInput = document.querySelector('#qtyInput');
const tipSelect = document.querySelector('#tipSelect');
const receiptOut = document.querySelector('#receiptOut');

// Маленькая функция: красиво форматирует сумму в рублях
function formatPrice(amount) {
  return amount.toLocaleString('ru-RU') + ' ₽';
}

// Считает размер чаевых и округляет до рубля
function calcTip(sum, tipPercent) {
  return Math.round((sum * tipPercent) / 100);
}

// Главная функция: принимает параметры и ВОЗВРАЩАЕТ массив строк чека.
// Значения по умолчанию (quantity = 1, tipPercent = 0) сработают,
// если аргумент не передать.
function makeReceipt(dishKey, quantity = 1, tipPercent = 0) {
  const dish = menu[dishKey];

  // Если блюда с таким ключом нет — возвращаем чек с ошибкой
  if (!dish) {
    return ['Ошибка: такого блюда нет в меню.'];
  }

  // Ограничиваем количество: от 1 до 20, только целое
  const qty = Math.max(1, Math.min(20, Math.floor(quantity)));

  const subtotal = dish.price * qty;       // стоимость блюд
  const tip = calcTip(subtotal, tipPercent); // используем функцию-помощника
  const total = subtotal + tip;

  // return сразу завершает функцию и отдаёт этот массив
  return [
    '  ЧЕК · КАФЕ JS-ABOUT',
    '  ────────────────────────',
    '  ' + dish.title + ' × ' + qty + ' = ' + formatPrice(subtotal),
    '  Чаевые ' + tipPercent + '% = ' + formatPrice(tip),
    '  ────────────────────────',
    '  ИТОГО: ' + formatPrice(total),
    '',
    '  Спасибо за заказ!',
  ];
}

// Обработчик кнопки — это тоже функция (стрелочная)
document.querySelector('#orderBtn').addEventListener('click', () => {
  const qty = Number(qtyInput.value) || 1;
  const tipPercent = Number(tipSelect.value);

  // Вызываем функцию и получаем массив строк
  const lines = makeReceipt(dishSelect.value, qty, tipPercent);

  // Соединяем строки символом переноса и выводим в <pre>
  receiptOut.textContent = lines.join('\n');
});

// Показываем чек при загрузке, чтобы демо не было пустым
document.querySelector('#orderBtn').click();
