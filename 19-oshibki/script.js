'use strict';

// ============ ЧАСТЬ 1: JSON.parse в try / catch / finally ============
const jsonInput = document.querySelector('#jsonInput');
const jsonOut = document.querySelector('#jsonOut');
const parseBtn = document.querySelector('#parseBtn');

const presets = {
  valid: '{\n  "name": "Аня",\n  "age": 25,\n  "skills": ["HTML", "CSS", "JavaScript"]\n}',
  broken: '{ name: "Аня", age: 25 }', // ключи без кавычек — невалидный JSON
  trailing: '{\n  "name": "Аня",\n  "age": 25,\n}', // висячая запятая — тоже ошибка
};

function parseJson() {
  let log = '';

  try {
    // Пытаемся разобрать текст: при ошибке управление прыгнет в catch
    const data = JSON.parse(jsonInput.value);

    // Сюда попадаем только если ошибки не было
    log += 'try: успех, получен ' + (Array.isArray(data) ? 'массив' : 'объект') + '\n\n';
    log += 'Результат:\n' + JSON.stringify(data, null, 2) + '\n\n';
    jsonOut.className = 'output ok';
  } catch (error) {
    // Сюда попадаем при любой ошибке внутри try
    log += 'catch: поймали ' + error.name + '\n';
    log += 'message: ' + error.message + '\n\n';
    log += 'Код после неудачного JSON.parse не выполнился — программа продолжает работать.';
    jsonOut.className = 'output err';
  } finally {
    // finally выполняется всегда: и после try, и после catch
    log += '\n\nfinally: этот блок выполняется всегда — и при успехе, и при ошибке.';
    jsonOut.textContent = log;
  }
}

parseBtn.addEventListener('click', parseJson);

// Пресеты просто подставляют текст в поле и сразу запускают разбор
document.querySelectorAll('button[data-preset]').forEach((button) => {
  button.addEventListener('click', () => {
    jsonInput.value = presets[button.dataset.preset];
    parseJson();
  });
});

// ============ ЧАСТЬ 2: собственные ошибки и проверка возраста ============
class ValidationError extends Error {
  constructor(message, field) {
    super(message); // вызывает конструктор Error: задаёт message и stack
    this.name = 'ValidationError';
    this.field = field;
  }
}

function checkAge(age) {
  if (!Number.isFinite(age)) {
    throw new ValidationError('Возраст должен быть числом', 'age');
  }

  if (age < 0 || age > 120) {
    throw new RangeError('Возраст должен быть от 0 до 120 лет');
  }

  if (age < 18) {
    throw new ValidationError('Доступ только с 18 лет', 'age');
  }

  return 'Доступ разрешён: возраст ' + age;
}

const ageInput = document.querySelector('#ageInput');
const ageOut = document.querySelector('#ageOut');

function runAgeCheck() {
  let log = '';
  let ok = false;

  try {
    const raw = ageInput.value.trim();
    const age = raw === '' ? NaN : Number(raw); // пустое поле — это не 0, а «не число»
    const result = checkAge(age);

    log = 'try: ' + result + '\n\nНи одна ошибка не была брошена.';
    ok = true;
  } catch (error) {
    if (error instanceof ValidationError) {
      log = 'catch: поймали ValidationError\n' +
        'name = ' + error.name + '\n' +
        'message = ' + error.message + '\n' +
        'field = ' + error.field + '\n' +
        'instanceof Error → ' + (error instanceof Error) + '\n\n' +
        'Так можно показать ошибку под конкретным полем формы.';
    } else if (error instanceof RangeError) {
      log = 'catch: поймали RangeError\n' +
        'name = ' + error.name + '\n' +
        'message = ' + error.message;
    } else {
      log = 'catch: неожиданная ошибка → ' + error;
    }
  }

  ageOut.textContent = log;
  ageOut.className = 'output ' + (ok ? 'ok' : 'err');
}

document.querySelector('#ageBtn').addEventListener('click', runAgeCheck);

// Показываем примеры сразу при загрузке
parseJson();
runAgeCheck();
