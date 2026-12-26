'use strict';

const runLoop = document.querySelector('#runLoop');
const loopLog = document.querySelector('#loopLog');
const loopSummary = document.querySelector('#loopSummary');

// Подписи для меток в логе
const kindLabels = {
  sync: 'стек',
  micro: 'микрозадача',
  macro: 'макрозадача',
};

let isRunning = false;

// Добавляем строку в лог с цветной меткой
function addLog(text, kind) {
  const item = document.createElement('div');
  item.className = 'log-item ' + kind;

  const badge = document.createElement('span');
  badge.className = 'log-badge';
  badge.textContent = kindLabels[kind];

  const message = document.createElement('span');
  message.className = 'log-text';
  message.textContent = text;

  item.append(badge, message);
  loopLog.append(item);
}

runLoop.addEventListener('click', () => {
  if (isRunning) return;
  isRunning = true;

  // Очищаем лог от предыдущего запуска
  loopLog.innerHTML = '';
  loopSummary.textContent = 'Код выполняется…';
  loopSummary.className = 'result';
  runLoop.disabled = true;
  runLoop.textContent = 'Код выполняется…';

  // 1. СИНХРОННЫЙ КОД: выполняется сразу, строка за строкой
  console.log('1 — синхронно');
  addLog('1 — синхронно', 'sync');

  // 2. setTimeout: браузер запускает таймер (Web API).
  //    По истечении 0 мс колбэк попадёт в очередь МАКРОЗАДАЧ.
  setTimeout(() => {
    console.log('2 — setTimeout (макрозадача)');
    addLog('2 — setTimeout (макрозадача)', 'macro');
  }, 0);

  // 3. Promise.then: колбэк сразу ставится в очередь МИКРОЗАДАЧ.
  Promise.resolve().then(() => {
    console.log('3 — Promise.then (микрозадача)');
    addLog('3 — Promise.then (микрозадача)', 'micro');
  });

  // 4. queueMicrotask: ещё одна микрозадача, встаёт после предыдущей.
  queueMicrotask(() => {
    console.log('4 — queueMicrotask (микрозадача)');
    addLog('4 — queueMicrotask (микрозадача)', 'micro');
  });

  // 5. Снова синхронный код — он выполняется до того, как стек опустеет.
  console.log('5 — синхронно');
  addLog('5 — синхронно', 'sync');

  // Служебный таймер: встанет в очередь макрозадач ПОСЛЕ таймера с «2»,
  // поэтому сработает последним и подведёт итог.
  setTimeout(() => {
    isRunning = false;
    runLoop.disabled = false;
    runLoop.textContent = '▶ Запустить ещё раз';
    loopSummary.textContent =
      'Порядок: 1 → 5 (стек) → 3 → 4 (микрозадачи) → 2 (макрозадача). ' +
      'Event loop сначала опустошает весь стек, затем все микрозадачи, и только потом берёт следующую макрозадачу.';
    loopSummary.className = 'result good';
  }, 0);
});
