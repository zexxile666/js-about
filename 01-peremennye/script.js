'use strict';

// Константы: их нельзя переприсвоить
const MAX_LEVEL = 5;          // выше пятого уровня подняться нельзя
const POINTS_PER_LEVEL = 50;  // столько очков нужно на следующий уровень
const STEP = 10;              // сколько очков даёт одно нажатие

// Переменные: их значения мы будем менять
let playerName = 'Аня';
let score = 0;
let level = 1;

// Ссылки на элементы страницы (DOM). Это тоже константы:
// сам элемент мы не заменяем, а меняем его текст внутри.
const nameOut = document.querySelector('#nameOut');
const scoreOut = document.querySelector('#scoreOut');
const levelOut = document.querySelector('#levelOut');
const maxOut = document.querySelector('#maxOut');
const msg = document.querySelector('#msg');
const nameInput = document.querySelector('#nameInput');

// Показываем текущие значения переменных на странице
function render() {
  nameOut.textContent = playerName;
  scoreOut.textContent = score;
  levelOut.textContent = level;
  maxOut.textContent = MAX_LEVEL;
}

// Вспомогательная функция для сообщений под кнопками
function say(text, kind) {
  msg.textContent = text;
  msg.className = 'result' + (kind ? ' ' + kind : '');
}

// +10 очков
document.querySelector('#addBtn').addEventListener('click', () => {
  if (level >= MAX_LEVEL && score >= POINTS_PER_LEVEL * MAX_LEVEL) {
    say('Достигнут максимум: ' + MAX_LEVEL + '-й уровень. Больше очков не нужно!', '');
    return;
  }

  score += STEP; // то же самое, что score = score + STEP

  const nextLevel = Math.min(MAX_LEVEL, Math.floor(score / POINTS_PER_LEVEL) + 1);
  if (nextLevel > level) {
    level = nextLevel;
    say('Новый уровень: ' + level + '! Очков: ' + score + '.', 'good');
  } else {
    say('+10 очков. Всего: ' + score + '. До следующего уровня осталось ' + (POINTS_PER_LEVEL * level - score) + '.', '');
  }

  render();
});

// Смена имени: переприсваиваем let-переменную playerName
document.querySelector('#nameBtn').addEventListener('click', () => {
  const nextName = nameInput.value.trim();
  if (nextName === '') {
    say('Имя не может быть пустым — в playerName осталось прежнее значение.', 'error');
    return;
  }
  playerName = nextName;
  render();
  say('playerName теперь равно "' + playerName + '".', 'good');
});

// Сброс прогресса
document.querySelector('#resetBtn').addEventListener('click', () => {
  score = 0;
  level = 1;
  playerName = 'Аня';
  nameInput.value = 'Аня';
  render();
  say('Счёт, уровень и имя сброшены к начальным значениям.', '');
});

// Демонстрация запрета на изменение const
document.querySelector('#constBtn').addEventListener('click', () => {
  try {
    // Нарочно нарушаем правило: const переприсвоить нельзя
    MAX_LEVEL = 99;
  } catch (error) {
    say('JavaScript не дал изменить const → ' + error.name + ': ' + error.message, 'error');
  }
});

// Первый показ значений при загрузке страницы
render();
