'use strict';

// Фабрика счётчиков: count живёт в замыкании и снаружи недоступна
function createCounter(start = 0) {
  let count = start; // приватная переменная

  return {
    increment() { count += 1; return count; },
    decrement() { count -= 1; return count; },
    reset() { count = start; return count; },
    value() { return count; },
  };
}

// Два независимых вызова → два независимых замыкания
const counterA = createCounter(0);
const counterB = createCounter(100);

const valueA = document.querySelector('#valueA');
const valueB = document.querySelector('#valueB');
const counterMsg = document.querySelector('#counterMsg');

// Показываем значения через методы, а не через counter.count (его не существует)
function render() {
  valueA.textContent = counterA.value();
  valueB.textContent = counterB.value();
}

// Один обработчик на все кнопки обоих счётчиков
document.querySelector('.counters').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const isA = button.dataset.counter === 'a';
  const counter = isA ? counterA : counterB;
  const action = button.dataset.action;
  const name = isA ? 'counterA' : 'counterB';

  let result;
  if (action === 'inc') result = counter.increment();
  else if (action === 'dec') result = counter.decrement();
  else result = counter.reset();

  render();

  const methodName = action === 'inc' ? 'increment' : action === 'dec' ? 'decrement' : 'reset';
  counterMsg.textContent =
    name + '.' + methodName + '() → ' + result + '. ' +
    'У другого счётчика по-прежнему ' + (isA ? counterB.value() : counterA.value()) +
    ': замыкания независимы.';
});

render();
