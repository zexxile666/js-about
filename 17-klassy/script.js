'use strict';

// Родительский класс
class Vehicle {
  constructor(brand, speed) {
    this.brand = brand;
    this.speed = speed;
  }

  // Геттер: читается как свойство
  get maxSpeed() {
    return this.speed;
  }

  info() {
    return this.brand + ': скорость ' + this.speed + ' км/ч';
  }

  // Статический метод: вызывается у класса, а не у экземпляра
  static fastest(list) {
    return list.reduce((best, item) => (item.speed > best.speed ? item : best));
  }
}

// Car наследует Vehicle
class Car extends Vehicle {
  constructor(brand, speed, doors = 4) {
    super(brand, speed); // вызывает constructor родителя
    this.doors = doors;
  }

  // Переопределяем метод и дополняем результат родителя через super
  info() {
    return super.info() + ', дверей: ' + this.doors;
  }
}

// ElectricCar наследует Car, а значит и Vehicle
class ElectricCar extends Car {
  constructor(brand, speed, doors, range) {
    super(brand, speed, doors);
    this.range = range;
  }

  info() {
    return super.info() + ', запас хода: ' + this.range + ' км';
  }
}

// Стартовый гараж: по одному объекту каждого класса
const garage = [
  new Vehicle('Самокат', 25),
  new Car('BMW', 240, 4),
  new ElectricCar('Tesla', 250, 4, 560),
];

const typeSelect = document.querySelector('#typeSelect');
const brandInput = document.querySelector('#brandInput');
const speedInput = document.querySelector('#speedInput');
const doorsInput = document.querySelector('#doorsInput');
const rangeInput = document.querySelector('#rangeInput');
const garageList = document.querySelector('#garageList');
const garageSummary = document.querySelector('#garageSummary');

function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(text).replace(/[&<>"']/g, (char) => map[char]);
}

// Строим цепочку прототипов экземпляра: ElectricCar → Car → Vehicle → Object
function prototypeChain(object) {
  const names = [];
  let proto = Object.getPrototypeOf(object);
  while (proto) {
    names.push(proto.constructor ? proto.constructor.name : 'Object');
    proto = Object.getPrototypeOf(proto);
  }
  return names.join(' → ');
}

function badge(label, value) {
  return '<span class="badge ' + (value ? 'yes' : 'no') + '">' + label + ': ' + value + '</span>';
}

function render() {
  garageList.innerHTML = garage
    .map((item) => {
      const className = item.constructor.name;
      return (
        '<li class="vehicle-card">' +
          '<div class="vehicle-top">' +
            '<span class="pill vehicle-kind">' + className + '</span>' +
            '<b>' + escapeHtml(item.brand) + '</b>' +
          '</div>' +
          '<p class="vehicle-info">' + escapeHtml(item.info()) + '</p>' +
          '<p class="vehicle-chain"><span>прототипы:</span> ' + prototypeChain(item) + '</p>' +
          '<div class="vehicle-badges">' +
            badge('instanceof Vehicle', item instanceof Vehicle) +
            badge('instanceof Car', item instanceof Car) +
            badge('instanceof ElectricCar', item instanceof ElectricCar) +
          '</div>' +
        '</li>'
      );
    })
    .join('');

  const fastest = Vehicle.fastest(garage);
  garageSummary.innerHTML =
    'Всего объектов: <strong>' + garage.length + '</strong>. ' +
    'Самый быстрый по <code>Vehicle.fastest(garage)</code>: <strong>' +
    escapeHtml(fastest.brand) + '</strong> (' + fastest.speed + ' км/ч, ' +
    fastest.constructor.name + ').';
}

// Создаём объект нужного класса по данным формы
function createFromForm() {
  const brand = brandInput.value.trim() || 'Без названия';
  const speed = Math.max(1, Number(speedInput.value) || 1);
  const doors = Math.min(6, Math.max(2, Number(doorsInput.value) || 4));
  const range = Math.min(2000, Math.max(50, Number(rangeInput.value) || 500));

  if (typeSelect.value === 'vehicle') return new Vehicle(brand, speed);
  if (typeSelect.value === 'car') return new Car(brand, speed, doors);
  return new ElectricCar(brand, speed, doors, range);
}

document.querySelector('#createBtn').addEventListener('click', () => {
  const item = createFromForm();
  garage.push(item);
  render();
  brandInput.focus();
});

render();
