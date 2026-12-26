'use strict';

const fromInput = document.querySelector('#fromInput');
const toInput = document.querySelector('#toInput');
const loopSelect = document.querySelector('#loopSelect');
const runBtn = document.querySelector('#runBtn');
const loopLog = document.querySelector('#loopLog');
const sumOut = document.querySelector('#sumOut');
const stepsOut = document.querySelector('#stepsOut');
const loopMsg = document.querySelector('#loopMsg');

let timerId = null; // id таймера, чтобы не запускать второй цикл одновременно

// Три разных цикла, которые собирают одинаковый список чисел.
// Так видно, что результат один, а запись — разная.
function collectNumbers(from, to, kind) {
  const numbers = [];

  if (kind === 'for') {
    // Классический for: начало; условие; шаг
    for (let i = from; i <= to; i++) {
      numbers.push(i);
    }
  } else if (kind === 'while') {
    // while: переменную и её изменение объявляем снаружи
    let i = from;
    while (i <= to) {
      numbers.push(i);
      i++;
    }
  } else {
    // for...of перебирает значения массива
    const range = [];
    for (let i = from; i <= to; i++) {
      range.push(i);
    }
    for (const n of range) {
      numbers.push(n);
    }
  }

  return numbers;
}

runBtn.addEventListener('click', () => {
  // Пока идёт анимация, повторный запуск не нужен
  if (timerId !== null) return;

  if (fromInput.value.trim() === '' || toInput.value.trim() === '') {
    loopMsg.textContent = 'Ошибка: заполни оба поля числами.';
    return;
  }

  let from = Math.trunc(Number(fromInput.value));
  let to = Math.trunc(Number(toInput.value));
  const kind = loopSelect.value;

  if (!Number.isFinite(from) || !Number.isFinite(to)) {
    loopMsg.textContent = 'Ошибка: нужны целые числа.';
    return;
  }

  // Если from > to, условие цикла сразу ложно
  if (from > to) {
    loopLog.innerHTML = '';
    sumOut.textContent = '—';
    stepsOut.textContent = '0';
    loopMsg.textContent = 'Цикл не выполнил ни одного шага: условие i <= to оказалось ложным сразу.';
    return;
  }

  // Защита от слишком длинного цикла: максимум 24 шага
  let note = '';
  if (to - from + 1 > 24) {
    to = from + 23;
    note = ' Чтобы пример не тянулся слишком долго, цикл ограничен 24 шагами.';
  }

  const numbers = collectNumbers(from, to, kind);
  const names = { for: 'for', while: 'while', forof: 'for...of' };

  // Сбрасываем экран перед новым запуском
  loopLog.innerHTML = '';
  sumOut.textContent = '0';
  stepsOut.textContent = '0';
  loopMsg.textContent = 'Цикл выполняется…';
  runBtn.disabled = true;
  runBtn.textContent = 'Цикл идёт…';

  let index = 0;
  let sum = 0;

  // Каждые 280 мс показываем очередной шаг цикла
  timerId = setInterval(() => {
    if (index >= numbers.length) {
      clearInterval(timerId);
      timerId = null;
      runBtn.disabled = false;
      runBtn.textContent = 'Запустить цикл';
      loopMsg.textContent =
        'Цикл ' + names[kind] + ' завершён: шагов — ' + numbers.length + ', сумма — ' + sum + '.' + note;
      return;
    }

    const n = numbers[index];
    sum += n;
    index++;

    const pill = document.createElement('span');
    pill.className = 'pill';
    pill.textContent = 'i = ' + n;
    loopLog.append(pill);

    sumOut.textContent = String(sum);
    stepsOut.textContent = String(index);
  }, 280);
});
