'use strict';

// Вопросы викторины: код, варианты ответа, номер правильного и объяснение
const questions = [
  {
    code: 'console.log(a);\nvar a = 5;',
    options: ['5', 'undefined', 'ReferenceError', 'null'],
    correct: 1,
    explain: 'var поднимается в начало области видимости, но значение присваивается только в строке var a = 5. До неё в a лежит undefined.',
  },
  {
    code: 'console.log(b);\nlet b = 10;',
    options: ['10', 'undefined', 'ReferenceError', 'NaN'],
    correct: 2,
    explain: 'let находится в temporal dead zone — от начала блока до строки объявления. Обращение к ней раньше времени бросает ReferenceError.',
  },
  {
    code: "sayHi();\n\nfunction sayHi() {\n  console.log('Привет!');\n}",
    options: ["'Привет!'", 'undefined', 'ReferenceError', 'Ничего не выведет'],
    correct: 0,
    explain: 'Объявление функции (function declaration) поднимается целиком — вместе с телом. Поэтому sayHi() работает до того, как написана функция.',
  },
  {
    code: 'let x = 1;\n{\n  let x = 2;\n  console.log(x);\n}\nconsole.log(x);',
    options: ['2 и 1', '1 и 1', '2 и 2', 'ReferenceError'],
    correct: 0,
    explain: 'Внутри блока объявлена своя переменная x — она затеняет внешнюю. Внутри блока выводится 2, снаружи внешний x остался равен 1.',
  },
  {
    code: 'if (true) {\n  var a = 1;\n  let b = 2;\n}\nconsole.log(a);\nconsole.log(b);',
    options: ['1 и 2', '1 и ReferenceError', 'ReferenceError и 2', 'undefined и ReferenceError'],
    correct: 1,
    explain: 'var не ограничен блоком if — a видна снаружи и равна 1. А let существует только внутри блока, поэтому второй console.log(b) бросает ReferenceError.',
  },
];

const quizProgress = document.querySelector('#quizProgress');
const quizCode = document.querySelector('#quizCode');
const quizOptions = document.querySelector('#quizOptions');
const quizFeedback = document.querySelector('#quizFeedback');
const nextBtn = document.querySelector('#nextBtn');

let current = 0;       // номер текущего вопроса
let score = 0;         // количество правильных ответов
let answered = false;  // ответ на текущий вопрос уже дан?
let finished = false;  // викторина завершена?

// Показываем очередной вопрос
function renderQuestion() {
  answered = false;
  const question = questions[current];

  quizProgress.textContent = 'Вопрос ' + (current + 1) + ' из ' + questions.length;
  quizCode.textContent = question.code;

  // Создаём кнопки-варианты
  quizOptions.innerHTML = '';
  question.options.forEach((option, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'quiz-option';
    button.dataset.index = String(index);
    button.textContent = option;
    quizOptions.append(button);
  });

  quizFeedback.textContent = 'Выбери ответ — код выполнится по правилам JavaScript.';
  quizFeedback.className = 'result';
  nextBtn.hidden = true;
  nextBtn.textContent = current === questions.length - 1 ? 'Показать результат' : 'Следующий вопрос';
}

// Клик по варианту ответа
quizOptions.addEventListener('click', (event) => {
  const button = event.target.closest('.quiz-option');
  if (!button || answered) return; // второй раз ответить нельзя

  answered = true;
  const question = questions[current];
  const chosen = Number(button.dataset.index);
  const isRight = chosen === question.correct;

  // Подсвечиваем правильный ответ и (если ошибся) выбранный неправильный
  quizOptions.querySelectorAll('.quiz-option').forEach((optionButton, index) => {
    optionButton.disabled = true;
    if (index === question.correct) optionButton.classList.add('correct');
    if (index === chosen && !isRight) optionButton.classList.add('wrong');
  });

  if (isRight) score += 1;

  quizFeedback.textContent = (isRight ? '✅ Верно! ' : '❌ Не совсем. ') + question.explain;
  quizFeedback.className = 'result ' + (isRight ? 'good' : 'bad');
  nextBtn.hidden = false;
});

// Кнопка «Следующий вопрос» / «Показать результат» / «Пройти ещё раз»
nextBtn.addEventListener('click', () => {
  if (finished) {
    // Перезапуск викторины
    current = 0;
    score = 0;
    finished = false;
    renderQuestion();
    return;
  }

  if (current < questions.length - 1) {
    current += 1;
    renderQuestion();
    return;
  }

  // Показываем итог
  finished = true;
  quizProgress.textContent = 'Результат';
  quizCode.textContent = '// Викторина завершена';
  quizOptions.innerHTML = '';
  quizFeedback.textContent =
    'Правильных ответов: ' + score + ' из ' + questions.length + '. ' +
    (score === questions.length
      ? 'Идеально! Ты отлично чувствуешь область видимости.'
      : 'Можно пройти ещё раз — вопросы те же, а объяснения помогут разобраться.');
  quizFeedback.className = 'result ' + (score === questions.length ? 'good' : '');
  nextBtn.textContent = 'Пройти ещё раз';
});

// Стартуем с первого вопроса
renderQuestion();
