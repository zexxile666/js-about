'use strict';

const birthInput = document.querySelector('#birthInput');
const ageOut = document.querySelector('#ageOut');
const daysOut = document.querySelector('#daysOut');
const weekdayOut = document.querySelector('#weekdayOut');
const nextOut = document.querySelector('#nextOut');
const ageMsg = document.querySelector('#ageMsg');

const numberInput = document.querySelector('#numberInput');
const mathChips = document.querySelector('#mathChips');
const mathOut = document.querySelector('#mathOut');

const MS_PER_DAY = 1000 * 60 * 60 * 24; // миллисекунд в одном дне

// ---------- ДАТЫ: считаем возраст и дни до дня рождения ----------
function updateAge() {
  if (birthInput.value === '') {
    ageMsg.textContent = 'Ошибка: выбери дату рождения.';
    ageMsg.className = 'result bad';
    return;
  }

  // Добавляем T00:00:00, чтобы дата разбиралась как локальная полночь
  const birth = new Date(birthInput.value + 'T00:00:00');

  if (Number.isNaN(birth.getTime())) {
    ageMsg.textContent = 'Ошибка: не удалось разобрать дату.';
    ageMsg.className = 'result bad';
    return;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0); // обнуляем время — сравниваем только даты

  if (birth > today) {
    ageMsg.textContent = 'Дата рождения не может быть в будущем.';
    ageMsg.className = 'result bad';
    ageOut.textContent = '—';
    daysOut.textContent = '—';
    weekdayOut.textContent = '—';
    nextOut.textContent = '—';
    return;
  }

  // Полных лет: разница в годах минус 1, если день рождения ещё не прошёл
  let years = today.getFullYear() - birth.getFullYear();
  const birthdayPassed =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());
  if (!birthdayPassed) years--;

  // Разница дат в миллисекундах → дни
  const daysLived = Math.floor((today - birth) / MS_PER_DAY);

  // День недели рождения через локализацию
  const weekday = birth.toLocaleDateString('ru-RU', { weekday: 'long' });

  // Следующий день рождения
  let nextBirthday = new Date(today.getFullYear(), birth.getMonth(), birth.getDate());
  if (nextBirthday < today) {
    nextBirthday = new Date(today.getFullYear() + 1, birth.getMonth(), birth.getDate());
  }
  const daysToNext = Math.round((nextBirthday - today) / MS_PER_DAY);

  ageOut.textContent = years;
  daysOut.textContent = daysLived.toLocaleString('ru-RU');
  weekdayOut.textContent = weekday;
  nextOut.textContent = daysToNext === 0 ? 'сегодня! 🎉' : 'через ' + daysToNext + ' дн.';

  ageMsg.textContent =
    'Дата рождения: ' +
    birth.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) +
    '. Разница дат посчитана в миллисекундах и переведена в дни.';
  ageMsg.className = 'result';
}

document.querySelector('#ageBtn').addEventListener('click', updateAge);

// ---------- MATH: кнопки-методы ----------
const mathOps = [
  { label: 'Math.round(x)', fn: (x) => Math.round(x) },
  { label: 'Math.floor(x)', fn: (x) => Math.floor(x) },
  { label: 'Math.ceil(x)', fn: (x) => Math.ceil(x) },
  { label: 'Math.trunc(x)', fn: (x) => Math.trunc(x) },
  { label: 'x.toFixed(2)', fn: (x) => x.toFixed(2) },
  { label: 'Math.abs(x)', fn: (x) => Math.abs(x) },
  { label: 'Math.sqrt(x)', fn: (x) => Math.sqrt(x) },
  { label: 'Math.pow(x, 3)', fn: (x) => Math.pow(x, 3) },
];

// Создаём кнопки из массива описаний
mathOps.forEach((op, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'chip';
  button.dataset.index = String(index);
  button.textContent = op.label;
  mathChips.append(button);
});

function currentX() {
  if (numberInput.value.trim() === '') return 0;
  return Number(numberInput.value);
}

function renderMath(resultLine) {
  const x = currentX();

  mathOut.textContent =
    (resultLine ? resultLine + '\n\n' : '') +
    'x = ' + x + '\n' +
    'Math.abs(x) → ' + Math.abs(x) + '\n' +
    'Math.max(x, 10) → ' + Math.max(x, 10) + '\n' +
    'Math.min(x, 10) → ' + Math.min(x, 10) + '\n' +
    'Math.PI → ' + Math.PI.toFixed(6) + '…\n' +
    'Math.random() → ' + Math.random().toFixed(4) + '…';
}

mathChips.addEventListener('click', (event) => {
  const chip = event.target.closest('.chip');
  if (!chip) return;

  const op = mathOps[Number(chip.dataset.index)];
  const x = currentX();
  renderMath(op.label + ' при x = ' + x + '  →  ' + op.fn(x));
});

numberInput.addEventListener('input', () => renderMath(''));

// Первый расчёт при загрузке страницы
updateAge();
renderMath('');
