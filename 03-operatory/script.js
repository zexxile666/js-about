'use strict';

const numA = document.querySelector('#numA');
const numB = document.querySelector('#numB');
const operator = document.querySelector('#operator');
const arithOut = document.querySelector('#arithOut');

const leftInput = document.querySelector('#leftVal');
const rightInput = document.querySelector('#rightVal');
const compareOut = document.querySelector('#compareOut');

// Читаем число из поля. Пустое поле — это не 0, а ошибка ввода.
function readNumber(input) {
  if (input.value.trim() === '') return NaN;
  return Number(input.value);
}

// Считаем выражение. Это обычные операторы JS, а не eval.
function applyOperator(a, b, op) {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '*') return a * b;
  if (op === '/') return a / b;
  if (op === '%') return a % b;
  if (op === '**') return a ** b;
  return NaN;
}

document.querySelector('#calcBtn').addEventListener('click', () => {
  const a = readNumber(numA);
  const b = readNumber(numB);
  const op = operator.value;

  if (Number.isNaN(a) || Number.isNaN(b)) {
    arithOut.textContent = 'Ошибка: оба поля должны содержать числа.';
    return;
  }

  const result = applyOperator(a, b, op);

  let text = a + ' ' + op + ' ' + b + ' = ' + result;
  text += '\ntypeof result → ' + typeof result;

  // В JS деление на ноль не ошибка, а специальное значение Infinity
  if ((op === '/' || op === '%') && b === 0) {
    text += '\n\nЗаметь: деление на ноль в JavaScript не бросает ошибку, а даёт Infinity (или NaN для 0 / 0).';
  }

  arithOut.textContent = text;
});

// Превращаем текст из поля в значение, как будто это литерал в JS:
// 5 → число, "5" → строка, true → boolean, null → null.
function parseValue(text) {
  const trimmed = text.trim();
  if (trimmed === '') return '';
  try {
    return JSON.parse(trimmed);
  } catch (error) {
    return trimmed; // не похоже на JSON — считаем обычной строкой
  }
}

// Красиво печатаем значение для строки сравнения
function formatValue(value) {
  if (typeof value === 'string') return JSON.stringify(value);
  return String(value);
}

document.querySelector('#compareBtn').addEventListener('click', () => {
  const left = parseValue(leftInput.value);
  const right = parseValue(rightInput.value);

  // Специально используем и ==, и ===, чтобы увидеть разницу
  const loose = left == right;
  const strict = left === right;

  const a = formatValue(left);
  const b = formatValue(right);

  let text = '';
  text += a + ' ==  ' + b + '  →  ' + loose + '\n';
  text += a + ' === ' + b + '  →  ' + strict + '\n\n';
  text += 'Типы слева и справа: ' + typeof left + ' и ' + typeof right;

  if (loose !== strict) {
    text += '\n== привёл типы и сравнил значения, а === увидел разные типы и сразу вернул false.';
  } else {
    text += '\nВ этом случае оба оператора дали одинаковый ответ.';
  }

  compareOut.textContent = text;
});
