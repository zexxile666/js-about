'use strict';

// Массив объектов: у каждой операции есть подпись, код для показа
// и САМА ФУНКЦИЯ, записанная стрелкой.
const operations = [
  { id: 'double', label: '× 2', code: 'x => x * 2', fn: (x) => x * 2 },
  { id: 'plusTen', label: '+ 10', code: 'x => x + 10', fn: (x) => x + 10 },
  { id: 'square', label: 'x²', code: 'x => x ** 2', fn: (x) => x ** 2 },
  { id: 'half', label: '÷ 2', code: 'x => x / 2', fn: (x) => x / 2 },
  { id: 'abs', label: '|x|', code: 'x => Math.abs(x)', fn: (x) => Math.abs(x) },
  { id: 'round', label: 'round', code: 'x => Math.round(x)', fn: (x) => Math.round(x) },
];

const startInput = document.querySelector('#startNum');
const opChips = document.querySelector('#opChips');
const pipeline = document.querySelector('#pipeline');
const arrowOut = document.querySelector('#arrowOut');

let current = 5;  // текущее число
let steps = [];   // история применённых операций

// Красиво показываем число: целые без дробной части, дробные — до сотых
function formatNumber(value) {
  if (Number.isInteger(value)) return String(value);
  return String(Math.round(value * 100) / 100);
}

// Создаём кнопки-операции из массива operations.
// Для каждой кнопки в data-id кладём id операции.
operations.forEach((op) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'chip op-chip';
  button.dataset.id = op.id;
  button.title = op.code;
  button.innerHTML = '<b>' + op.label + '</b><span>' + op.code + '</span>';
  opChips.append(button);
});

// Рисуем цепочку: старт → операция → результат → ...
function render() {
  if (steps.length === 0) {
    pipeline.innerHTML =
      '<span class="pipe-start">' + formatNumber(current) + '</span>' +
      '<span class="muted small">— нажми любую операцию</span>';
    arrowOut.textContent = 'Стрелочные функции ждут вызова. Нажми на любую кнопку-операцию.';
    return;
  }

  let html = '<span class="pipe-start">' + formatNumber(steps[0].before) + '</span>';
  steps.forEach((step) => {
    html += '<span class="pipe-arrow">→</span>';
    html += '<span class="pipe-op">' + step.label + '</span>';
    html += '<span class="pipe-arrow">→</span>';
    html += '<span class="pipe-val">' + formatNumber(step.after) + '</span>';
  });
  pipeline.innerHTML = html;

  const last = steps[steps.length - 1];
  arrowOut.textContent =
    last.code + '   при x = ' + formatNumber(last.before) +
    '  →  ' + formatNumber(last.after) +
    '\nВсего операций: ' + steps.length + '. Текущее значение: ' + formatNumber(current);
}

// Применяем операцию по её id
function applyOperation(id) {
  // .find — метод массива, принимает стрелку-предикат
  const op = operations.find((item) => item.id === id);
  if (!op) return;

  const before = current;
  current = op.fn(current); // вызываем стрелочную функцию как обычную

  steps.push({
    label: op.label,
    code: op.code,
    before: before,
    after: current,
  });

  render();
}

// Один обработчик на все кнопки (делегирование)
opChips.addEventListener('click', (event) => {
  const chip = event.target.closest('.op-chip');
  if (!chip) return;
  applyOperation(chip.dataset.id);
});

// Смена стартового числа начинает цепочку заново
startInput.addEventListener('input', () => {
  current = Number(startInput.value) || 0;
  steps = [];
  render();
});

// Сброс к числу 5
document.querySelector('#resetNum').addEventListener('click', () => {
  startInput.value = '5';
  current = 5;
  steps = [];
  render();
});

// Первый показ
render();
