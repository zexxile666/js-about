'use strict';

// Образцы значений. Ключ — то, что написано в data-sample у кнопки.
const samples = {
  number: {
    value: 42,
    hint: 'number — обычное число. В JavaScript все числа хранятся как числа с плавающей точкой.',
  },
  string: {
    value: '42',
    hint: 'string — строка. Выглядит как число, но это текст: сложение со строкой склеивает, а не складывает.',
  },
  boolean: {
    value: true,
    hint: 'boolean — только true или false. Результат любого сравнения имеет этот тип.',
  },
  null: {
    value: null,
    hint: 'typeof null возвращает "object" — это историческая ошибка языка. Настоящий тип здесь null, проверяется через value === null.',
  },
  undefined: {
    value: undefined,
    hint: 'undefined значит «значение не задано». Появляется у переменных без инициализации и у отсутствующих свойств объекта.',
  },
  bigint: {
    value: 42n,
    hint: 'bigint — целое число произвольной точности. Нужен, когда обычного number не хватает (больше 2^53 − 1).',
  },
  symbol: {
    value: Symbol('id'),
    hint: 'symbol — уникальный идентификатор. Number(Symbol()) бросает TypeError: символ нельзя превратить в число.',
  },
  array: {
    value: [1, 2, 3],
    hint: 'Массив — это объект. typeof показывает "object", а Array.isArray() честно отвечает true.',
  },
  object: {
    value: { name: 'Аня' },
    hint: 'Обычный объект: набор пар «ключ — значение». typeof всегда возвращает "object".',
  },
  function: {
    value: () => {},
    hint: 'Функция — особый вид объекта. typeof для неё возвращает "function", чтобы её было легко отличить.',
  },
};

const chips = document.querySelector('#typeChips');
const stats = document.querySelector('#typeStats');
const hint = document.querySelector('#typeHint');

// Как показать значение так, чтобы было понятно, какого оно типа
function formatValue(value) {
  if (typeof value === 'string') return '"' + value + '"';
  if (typeof value === 'bigint') return value + 'n';
  if (typeof value === 'symbol') return value.toString();
  if (typeof value === 'function') return '() => {}';
  if (Array.isArray(value)) return '[' + value.map(formatValue).join(', ') + ']';
  if (value !== null && typeof value === 'object') return JSON.stringify(value);
  return String(value); // number, boolean, null, undefined
}

// «Настоящее» имя типа с обходом ловушки typeof null
function exactType(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

// Показать данные выбранного образца
function showSample(key) {
  const item = samples[key];
  const value = item.value;

  // Boolean(value) показывает, считается ли значение истинным
  const asBoolean = Boolean(value);

  // Number(value) может бросить ошибку для Symbol — поэтому try/catch
  let asNumber;
  try {
    const converted = Number(value);
    asNumber = Number.isNaN(converted) ? 'NaN (не число)' : String(converted);
  } catch (error) {
    asNumber = error.name + ': символ нельзя превратить в число';
  }

  stats.innerHTML =
    '<div class="stat"><small>Значение</small><b>' + formatValue(value) + '</b></div>' +
    '<div class="stat"><small>typeof value</small><b>' + typeof value + '</b></div>' +
    '<div class="stat"><small>Настоящий тип</small><b>' + exactType(value) + '</b></div>' +
    '<div class="stat"><small>Boolean(value)</small><b>' + asBoolean + '</b></div>' +
    '<div class="stat"><small>Number(value)</small><b>' + asNumber + '</b></div>';

  hint.textContent = item.hint;
}

// Один обработчик на все кнопки-чипсы (делегирование событий)
chips.addEventListener('click', (event) => {
  const chip = event.target.closest('.chip');
  if (!chip) return;

  chips.querySelectorAll('.chip').forEach((button) => {
    button.classList.toggle('active', button === chip);
  });

  showSample(chip.dataset.sample);
});

// При загрузке показываем первый образец
showSample('number');
