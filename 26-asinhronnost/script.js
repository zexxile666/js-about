'use strict';

// ======================================================================
// ЧАСТЬ 1. ОДИН ЗАПРОС: СОСТОЯНИЯ ПРОМИСА, await И then/catch/finally
// ======================================================================
const taskDelay = document.querySelector('#taskDelay');
const taskOutcome = document.querySelector('#taskOutcome');
const promiseState = document.querySelector('#promiseState');
const promiseHint = document.querySelector('#promiseHint');
const promiseLog = document.querySelector('#promiseLog');
const runAwait = document.querySelector('#runAwait');
const runThen = document.querySelector('#runThen');

let requestBusy = false;
let requestNumber = 0;

// Вспомогательный лог: kind = pending | ok | bad | info
function addPromiseLog(text, kind, badge) {
  const item = document.createElement('div');
  item.className = 'log-item ' + kind;

  const tag = document.createElement('span');
  tag.className = 'pm-badge';
  tag.textContent = badge;

  const message = document.createElement('span');
  message.textContent = text;

  item.append(tag, message);
  promiseLog.append(item);
  promiseLog.scrollTop = promiseLog.scrollHeight;
}

// state = idle | pending | fulfilled | rejected
function setPromiseState(state, text) {
  promiseState.className = 'promise-state ' + state;
  promiseState.textContent = 'Promise: ' + text;
}

// «Сеть»: возвращает промис, который завершится через delay мс
function makeRequest(delay, outcome, id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (outcome === 'resolve') {
        resolve({ orderId: id, courier: 'Аня', eta: '12 минут' });
      } else {
        reject(new Error('Курьер не смог принять заказ'));
      }
    }, delay);
  });
}

// Общая подготовка перед новым запросом
function beginRequest() {
  if (requestBusy) return null;

  requestBusy = true;
  requestNumber += 1;
  runAwait.disabled = true;
  runThen.disabled = true;
  promiseLog.innerHTML = '';
  setPromiseState('pending', 'pending — операция выполняется');

  const delay = Number(taskDelay.value);
  const outcome = taskOutcome.value;
  promiseHint.textContent = 'Ждём ' + delay + ' мс: страница не заблокирована, можно нажимать кнопки справа.';

  return { delay, outcome, id: 1000 + requestNumber };
}

function endRequest() {
  requestBusy = false;
  runAwait.disabled = false;
  runThen.disabled = false;
}

// ---------- Вариант 1: async / await + try / catch / finally ----------
runAwait.addEventListener('click', async () => {
  const request = beginRequest();
  if (!request) return;

  addPromiseLog('Promise создан: состояние pending. await приостанавливает функцию до результата…', 'pending', 'await');

  try {
    const result = await makeRequest(request.delay, request.outcome, request.id);

    setPromiseState('fulfilled', 'fulfilled — успех');
    addPromiseLog('await вернул значение: ' + JSON.stringify(result), 'ok', 'fulfilled');
    promiseHint.textContent = 'Запрос завершился успешно через ' + request.delay + ' мс.';
  } catch (error) {
    setPromiseState('rejected', 'rejected — ошибка');
    addPromiseLog('await бросил ошибку → блок catch: ' + error.name + ': ' + error.message, 'bad', 'rejected');
    promiseHint.textContent = 'Промис отклонён: ошибка поймана в try/catch, страница продолжает работать.';
  } finally {
    addPromiseLog('finally выполняется при любом исходе. Кнопки снова активны.', 'info', 'finally');
    endRequest();
  }
});

// ---------- Вариант 2: цепочка .then() / .catch() / .finally() ----------
runThen.addEventListener('click', () => {
  const request = beginRequest();
  if (!request) return;

  addPromiseLog('Promise создан: состояние pending. Вызываем .then().catch().finally().', 'pending', 'then');

  makeRequest(request.delay, request.outcome, request.id)
    .then((result) => {
      setPromiseState('fulfilled', 'fulfilled — успех');
      addPromiseLog('.then() получил значение: ' + JSON.stringify(result), 'ok', 'fulfilled');
      promiseHint.textContent = 'Запрос завершился успешно через ' + request.delay + ' мс.';
      return result; // пробрасываем результат дальше по цепочке
    })
    .catch((error) => {
      setPromiseState('rejected', 'rejected — ошибка');
      addPromiseLog('.catch() поймал причину: ' + error.name + ': ' + error.message, 'bad', 'rejected');
      promiseHint.textContent = 'Промис отклонён: .catch() обработал ошибку, следующие .then() не выполнятся.';
    })
    .finally(() => {
      addPromiseLog('.finally() выполняется в любом случае. Кнопки снова активны.', 'info', 'finally');
      endRequest();
    });
});

// ======================================================================
// ЧАСТЬ 2. ТРИ НЕЗАВИСИМЫЕ ЗАДАЧИ: ПОСЛЕДОВАТЕЛЬНО ИЛИ Promise.all()
// ======================================================================
const TASKS = [
  { name: 'Профиль', ms: 700 },
  { name: 'Заказы', ms: 500 },
  { name: 'Бонусы', ms: 400 },
];

const taskRows = [...document.querySelectorAll('.task-row')].map((row) => ({
  row,
  bar: row.querySelector('.task-bar i'),
  status: row.querySelector('.task-status'),
}));

const seqBtn = document.querySelector('#seqBtn');
const parBtn = document.querySelector('#parBtn');
const parallelSummary = document.querySelector('#parallelSummary');

let tasksBusy = false;

// Пауза на ms миллисекунд в виде промиса
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function resetTasks(message) {
  taskRows.forEach((item) => {
    item.bar.style.width = '0%';
    item.bar.classList.remove('running', 'done');
    item.status.textContent = 'ожидает';
  });
  parallelSummary.textContent = message;
  parallelSummary.className = 'result';
}

function setTasksBusy(busy) {
  tasksBusy = busy;
  seqBtn.disabled = busy;
  parBtn.disabled = busy;
}

// Имитация одной загрузки: прогресс-бар и пауза
async function runTask(index) {
  const task = TASKS[index];
  const item = taskRows[index];

  item.status.textContent = 'загружается…';
  item.bar.classList.add('running');
  item.bar.style.width = '30%';

  const startedAt = performance.now();
  await sleep(task.ms);
  const took = Math.round(performance.now() - startedAt);

  item.bar.classList.remove('running');
  item.bar.classList.add('done');
  item.bar.style.width = '100%';
  item.status.textContent = 'готово за ' + took + ' мс';

  return task.name + ' (' + took + ' мс)';
}

// ---------- Последовательно: каждый await ждёт предыдущий ----------
seqBtn.addEventListener('click', async () => {
  if (tasksBusy) return;
  setTasksBusy(true);
  resetTasks('Выполняется последовательная загрузка…');

  const startedAt = performance.now();
  const finished = [];

  try {
    for (let i = 0; i < TASKS.length; i++) {
      finished.push(await runTask(i)); // следующий запрос стартует только после этого
    }

    const total = Math.round(performance.now() - startedAt);
    parallelSummary.textContent =
      'await по очереди: ' + total + ' мс. Запросы шли строго друг за другом: 700 + 500 + 400 ≈ 1600 мс.';
    parallelSummary.className = 'result bad';
  } finally {
    setTasksBusy(false);
  }
});

// ---------- Параллельно: все промисы стартуют сразу, ждём Promise.all ----------
parBtn.addEventListener('click', async () => {
  if (tasksBusy) return;
  setTasksBusy(true);
  resetTasks('Выполняется Promise.all(): все загрузки стартовали одновременно…');

  const startedAt = performance.now();

  try {
    // map запускает все runTask одновременно; Promise.all ждёт завершения всех
    const finished = await Promise.all(TASKS.map((task, index) => runTask(index)));

    const total = Math.round(performance.now() - startedAt);
    parallelSummary.textContent =
      'Promise.all(): ' + total + ' мс. Все запросы шли параллельно, поэтому время равно самой долгой загрузке ≈ 700 мс, а не сумме. Результаты: ' +
      finished.join(', ') + '.';
    parallelSummary.className = 'result good';
  } finally {
    setTasksBusy(false);
  }
});

// ---------- Стартовая подсказка в логе ----------
addPromiseLog('Нажми «Запустить через async/await» или «Запустить через .then()».', 'info', 'старт');
