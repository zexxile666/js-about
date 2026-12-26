'use strict';

const patternInput = document.querySelector('#patternInput');
const flagsInput = document.querySelector('#flagsInput');
const regexText = document.querySelector('#regexText');
const regexStatus = document.querySelector('#regexStatus');
const regexMatches = document.querySelector('#regexMatches');
const regexPreview = document.querySelector('#regexPreview');
const presetChips = document.querySelector('#presetChips');

function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(text).replace(/[&<>"']/g, (char) => map[char]);
}

function renderRegex() {
  const pattern = patternInput.value;
  const flags = flagsInput.value.trim();
  const text = regexText.value;

  let regex;
  try {
    // Создаём регулярное выражение из строк. Неверный шаблон → SyntaxError.
    regex = new RegExp(pattern, flags);
  } catch (error) {
    regexStatus.textContent = 'Ошибка в выражении: ' + error.message;
    regexStatus.className = 'result bad';
    regexMatches.textContent = 'new RegExp() бросил ' + error.name + '. Исправь шаблон или флаги.';
    regexPreview.innerHTML = escapeHtml(text);
    return;
  }

  const hasGlobal = regex.flags.includes('g');
  const matches = [];

  if (hasGlobal) {
    // matchAll находит все совпадения; нужен флаг g
    for (const match of text.matchAll(regex)) {
      matches.push(match);
    }
  } else {
    // Без g ищем только первое совпадение
    const first = regex.exec(text);
    if (first) matches.push(first);
  }

  // Подсветка совпадений в исходном тексте
  let previewHtml = '';
  let lastIndex = 0;

  matches.forEach((match) => {
    const start = match.index;
    const end = start + match[0].length;

    previewHtml += escapeHtml(text.slice(lastIndex, start));
    // Пустое совпадение показываем символом ∅, чтобы его было видно
    previewHtml += '<mark>' + (match[0] === '' ? '∅' : escapeHtml(match[0])) + '</mark>';
    lastIndex = end;
  });
  previewHtml += escapeHtml(text.slice(lastIndex));
  regexPreview.innerHTML = previewHtml;

  // Текстовый статус
  if (matches.length === 0) {
    regexStatus.textContent = 'Совпадений нет — regex.test(text) вернул бы false.';
    regexStatus.className = 'result';
    regexMatches.textContent = 'Список совпадений пуст.';
    return;
  }

  const modeNote = hasGlobal
    ? 'Флаг g включён — найдены все совпадения.'
    : 'Флага g нет — показано только первое совпадение. Добавь g в флаги, чтобы найти все.';
  regexStatus.textContent = 'Совпадений: ' + matches.length + '. ' + modeNote;
  regexStatus.className = 'result good';

  // Список совпадений с индексами и группами
  regexMatches.textContent = matches
    .map((match, index) => {
      let line = '#' + (index + 1) + '  "' + match[0] + '"  index: ' + match.index;

      if (match.length > 1) {
        const groups = [];
        for (let i = 1; i < match.length; i++) {
          groups.push('$' + i + ' = ' + JSON.stringify(match[i]));
        }
        line += '\n     группы: ' + groups.join(', ');
      }

      if (match.groups) {
        line += '\n     именованные: ' + JSON.stringify(match.groups);
      }

      return line;
    })
    .join('\n');
}

// Пересчёт при любом изменении
patternInput.addEventListener('input', renderRegex);
flagsInput.addEventListener('input', renderRegex);
regexText.addEventListener('input', renderRegex);

// Готовые шаблоны
presetChips.addEventListener('click', (event) => {
  const chip = event.target.closest('.chip');
  if (!chip) return;

  patternInput.value = chip.dataset.pattern;
  flagsInput.value = chip.dataset.flags;

  presetChips.querySelectorAll('.chip').forEach((button) => {
    button.classList.toggle('active', button === chip);
  });

  renderRegex();
});

// Первый запуск
renderRegex();
