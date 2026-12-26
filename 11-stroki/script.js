'use strict';

const textInput = document.querySelector('#textInput');
const strGrid = document.querySelector('#strGrid');
const tplOut = document.querySelector('#tplOut');

function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(text).replace(/[&<>"']/g, (char) => map[char]);
}

function render() {
  const text = textInput.value;        // исходная строка как есть
  const trimmed = text.trim();         // без пробелов по краям
  const search = 'JavaScript';

  // Разбиваем на слова: пустая строка даёт пустой массив
  const words = trimmed === '' ? [] : trimmed.split(/\s+/);

  // Каждая строка таблицы: [код метода, что он вернул]
  const rows = [
    ['text.length', String(text.length)],
    ['text.trim()', trimmed === '' ? '(пустая строка)' : trimmed],
    ['text.toUpperCase()', text === '' ? '(пустая строка)' : text.toUpperCase()],
    ['text.toLowerCase()', text === '' ? '(пустая строка)' : text.toLowerCase()],
    ['words: text.trim().split(/\\s+/).length', String(words.length)],
    ['text.includes("JavaScript")', String(text.includes(search))],
    ['text.indexOf("JavaScript")', String(text.indexOf(search))],
    ['text.replaceAll(" ", "·")', text === '' ? '(пустая строка)' : text.replaceAll(' ', '·')],
    ['text.split("").reverse().join("")', text === '' ? '(пустая строка)' : text.split('').reverse().join('')],
    ['text.slice(0, 12) + "…"', text.slice(0, 12) + '…'],
  ];

  strGrid.innerHTML = rows
    .map(([code, result]) => (
      '<div class="str-row">' +
        '<code>' + escapeHtml(code) + '</code>' +
        '<span>' + escapeHtml(result) + '</span>' +
      '</div>'
    ))
    .join('');

  // Шаблонная строка: в ${} подставляются значения переменных и выражения
  const foundText = text.includes(search) ? 'Слово JavaScript найдено.' : 'Слова JavaScript нет.';
  tplOut.textContent = `«${trimmed || 'пустая строка'}» — ${words.length} слов, ${text.length} символов. ${foundText}`;
}

// Пересчитываем всё при каждом нажатии клавиши
textInput.addEventListener('input', render);

render();
