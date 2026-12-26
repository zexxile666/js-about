'use strict';

const ageInput = document.querySelector('#ageInput');
const studentInput = document.querySelector('#studentInput');
const ticketOut = document.querySelector('#ticketOut');
const daySelect = document.querySelector('#daySelect');
const scheduleOut = document.querySelector('#scheduleOut');

// Считаем цену билета по возрасту и статусу студента
function getTicket(age, isStudent) {
  // Сначала отсекаем некорректный ввод
  if (age < 0 || age > 120) {
    return { error: 'Возраст должен быть от 0 до 120 лет.' };
  }

  if (age < 6) {
    return { price: 0, label: 'Маленьким детям — бесплатно' };
  }

  if (age < 18) {
    return { price: 300, label: 'Школьный билет' };
  }

  // Сюда попадают только взрослые (18+)
  const basePrice = 500;
  const price = isStudent ? Math.round(basePrice * 0.8) : basePrice;
  const label = isStudent ? 'Взрослый билет со скидкой студенту' : 'Взрослый билет';

  return { price: price, label: label };
}

document.querySelector('#ticketBtn').addEventListener('click', () => {
  // Пустое поле — это не 0, поэтому проверяем отдельно
  if (ageInput.value.trim() === '') {
    ticketOut.textContent = 'Ошибка: введи возраст числом.';
    ticketOut.className = 'result bad';
    return;
  }

  const age = Number(ageInput.value);
  const result = getTicket(age, studentInput.checked);

  if (result.error) {
    ticketOut.textContent = result.error;
    ticketOut.className = 'result bad';
    return;
  }

  ticketOut.innerHTML = '<strong>' + result.price + ' ₽</strong> — ' + result.label;
  ticketOut.className = 'result good';
});

// Расписание через switch: одна переменная — много вариантов
function getSchedule(day) {
  switch (day) {
    case 'mon':
    case 'tue':
    case 'wed':
    case 'thu':
    case 'fri':
      return 'Будни: 10:00–19:00';
    case 'sat':
      return 'Суббота: 10:00–17:00';
    case 'sun':
      return 'Воскресенье: выходной';
    default:
      return 'Неизвестный день';
  }
}

function showSchedule() {
  // selectedOptions[0] — выбранный <option>, из него берём красивый текст
  const dayName = daySelect.selectedOptions[0].textContent;
  scheduleOut.textContent = dayName + ' — ' + getSchedule(daySelect.value);
}

// Пересчитываем при каждом изменении выбора
daySelect.addEventListener('change', showSchedule);

// Показываем результат для дня, выбранного по умолчанию
showSchedule();
