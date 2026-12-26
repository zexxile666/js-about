'use strict';

// Один и тот же метод greet у разных объектов
const user = {
  name: 'Аня',
  greet() {
    return 'Привет, я ' + this.name;
  },
};

const admin = { name: 'Админ', greet: user.greet };
const guest = { name: 'Гость' };

// Команда: метод list использует стрелку (this = team), а brokenList — обычную функцию
const team = {
  name: 'Команда JS',
  members: ['Аня', 'Ира'],

  list() {
    return this.members.map((member) => this.name + ' → ' + member).join('; ');
  },

  brokenList() {
    return this.members
      .map(function (member) {
        return this.name + ' → ' + member; // здесь this === undefined
      })
      .join('; ');
  },
};

// Способы вызова: код для показа и функция, которая реально выполняется
const cases = {
  method: {
    code: 'user.greet()',
    run: () => user.greet(),
  },
  otherObject: {
    code: 'const admin = { name: "Админ", greet: user.greet };\nadmin.greet()',
    run: () => admin.greet(),
  },
  lost: {
    code: 'const f = user.greet; // вынули метод из объекта\nf()',
    run: () => {
      const f = user.greet;
      return f();
    },
  },
  call: {
    code: 'user.greet.call(guest)',
    run: () => user.greet.call(guest),
  },
  bind: {
    code: 'const bound = user.greet.bind(admin);\nbound()',
    run: () => {
      const bound = user.greet.bind(admin);
      return bound();
    },
  },
  arrowOk: {
    code: 'team.list()\n// внутри map — стрелка, this берётся из метода',
    run: () => team.list(),
  },
  arrowBad: {
    code: 'team.brokenList()\n// внутри map — обычная function, свой this потерян',
    run: () => team.brokenList(),
  },
};

// Подписи на кнопках
const buttonLabels = {
  method: 'user.greet()',
  otherObject: 'admin.greet()',
  lost: 'const f = user.greet; f()',
  call: 'greet.call(guest)',
  bind: 'greet.bind(admin)()',
  arrowOk: 'team.list() · стрелка',
  arrowBad: 'team.brokenList() · function',
};

const thisButtons = document.querySelector('#thisButtons');
const thisCode = document.querySelector('#thisCode');
const thisOut = document.querySelector('#thisOut');

// Создаём кнопки по списку способов
Object.keys(cases).forEach((key) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'chip this-chip';
  button.dataset.case = key;
  button.textContent = buttonLabels[key];
  thisButtons.append(button);
});

// Показываем код и результат (или ошибку) выбранного случая
function showCase(key) {
  const item = cases[key];
  if (!item) return;

  thisCode.textContent = item.code;

  try {
    const result = item.run();
    thisOut.textContent = result;
    thisOut.className = 'output ok';
  } catch (error) {
    // В строгом режиме this равен undefined, поэтому чтение this.name бросает TypeError
    thisOut.textContent = error.name + ': ' + error.message;
    thisOut.className = 'output err';
  }

  thisButtons.querySelectorAll('.this-chip').forEach((button) => {
    button.classList.toggle('active', button.dataset.case === key);
  });
}

thisButtons.addEventListener('click', (event) => {
  const button = event.target.closest('.this-chip');
  if (!button) return;
  showCase(button.dataset.case);
});

// Показываем первый случай при загрузке
showCase('method');
