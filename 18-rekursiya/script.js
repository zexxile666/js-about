'use strict';

// ---------- ФАКТОРИАЛ С ТРАССИРОВКОЙ ----------
const factInput = document.querySelector('#factInput');
const factBtn = document.querySelector('#factBtn');
const factResult = document.querySelector('#factResult');
const factOut = document.querySelector('#factOut');

function factorial(n, trace) {
  // Записываем факт вызова
  trace.push('→ factorial(' + n + ')');

  // Базовый случай: дальше не спускаемся
  if (n <= 1) {
    trace.push('← база: factorial(' + n + ') = 1');
    return 1;
  }

  // Рекурсивный шаг: сначала считаем меньшую задачу
  const smaller = factorial(n - 1, trace);
  const result = n * smaller;

  trace.push('← возврат: ' + n + ' × ' + smaller + ' = ' + result);
  return result;
}

factBtn.addEventListener('click', () => {
  if (factInput.value.trim() === '') {
    factResult.textContent = 'Ошибка: введи число от 0 до 10.';
    factResult.className = 'result bad';
    factOut.textContent = '';
    return;
  }

  const n = Number(factInput.value);

  if (!Number.isInteger(n) || n < 0 || n > 10) {
    factResult.textContent = 'Ошибка: нужно целое число от 0 до 10 (чтобы стек вызовов не разросся).';
    factResult.className = 'result bad';
    factOut.textContent = '';
    return;
  }

  const trace = [];
  const result = factorial(n, trace);

  factOut.textContent = trace.join('\n');
  factResult.innerHTML = 'factorial(' + n + ') = <strong>' + result + '</strong>';
  factResult.className = 'result good';
});

// ---------- ФИБОНАЧЧИ: ОБЫЧНАЯ РЕКУРСИЯ И МЕМОИЗАЦИЯ ----------
let naiveCalls = 0;

function fib(n) {
  naiveCalls += 1; // считаем каждый вызов, чтобы увидеть лишнюю работу
  if (n <= 1) return n;
  return fib(n - 1) + fib(n - 2);
}

// Фабрика с кэшем в замыкании
function makeCachedFib() {
  const cache = new Map();
  let calls = 0;

  function fibMemo(n) {
    calls += 1;
    if (n <= 1) return n;
    if (cache.has(n)) return cache.get(n);

    const value = fibMemo(n - 1) + fibMemo(n - 2);
    cache.set(n, value);
    return value;
  }

  return { fibMemo: fibMemo, getCalls: () => calls };
}

const fibInput = document.querySelector('#fibInput');
const naiveResult = document.querySelector('#naiveResult');
const naiveMeta = document.querySelector('#naiveMeta');
const memoResult = document.querySelector('#memoResult');
const memoMeta = document.querySelector('#memoMeta');
const fibMsg = document.querySelector('#fibMsg');

document.querySelector('#fibBtn').addEventListener('click', () => {
  if (fibInput.value.trim() === '') {
    fibMsg.textContent = 'Ошибка: введи число от 1 до 30.';
    fibMsg.className = 'result bad';
    return;
  }

  const n = Number(fibInput.value);

  if (!Number.isInteger(n) || n < 1 || n > 30) {
    fibMsg.textContent = 'Ошибка: нужно целое число от 1 до 30.';
    fibMsg.className = 'result bad';
    return;
  }

  // Вариант 1: обычная рекурсия
  naiveCalls = 0;
  const startNaive = performance.now();
  const naiveValue = fib(n);
  const naiveTime = performance.now() - startNaive;

  // Вариант 2: рекурсия с кэшем (каждый раз новый кэш)
  const cached = makeCachedFib();
  const startMemo = performance.now();
  const memoValue = cached.fibMemo(n);
  const memoTime = performance.now() - startMemo;

  naiveResult.textContent = naiveValue.toLocaleString('ru-RU');
  naiveMeta.textContent = 'вызовов: ' + naiveCalls.toLocaleString('ru-RU') + ' · ' + naiveTime.toFixed(1) + ' мс';

  memoResult.textContent = memoValue.toLocaleString('ru-RU');
  memoMeta.textContent = 'вызовов: ' + cached.getCalls().toLocaleString('ru-RU') + ' · ' + memoTime.toFixed(2) + ' мс';

  fibMsg.textContent = 'Оба варианта вернули ' + naiveValue.toLocaleString('ru-RU') + '. Кэш сократил число вызовов с ' +
    naiveCalls.toLocaleString('ru-RU') + ' до ' + cached.getCalls().toLocaleString('ru-RU') + '.';
  fibMsg.className = 'result good';
});

// Первый запуск, чтобы демо было наглядным сразу
factBtn.click();
document.querySelector('#fibBtn').click();
