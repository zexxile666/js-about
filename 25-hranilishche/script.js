'use strict';

// ================= КЛЮЧИ ПРИЛОЖЕНИЯ =================
const KEYS = {
  note: 'jsabout:note',
  theme: 'jsabout:theme',
  savedAt: 'jsabout:savedAt',
  visits: 'jsabout:visits',
};
const LOCAL_KEYS = [KEYS.note, KEYS.theme, KEYS.savedAt];
const SESSION_KEYS = [KEYS.visits];
const THEMES = ['light', 'dark', 'accent'];

// ================= ССЫЛКИ =================
const noteInput = document.querySelector('#noteInput');
const themeSelect = document.querySelector('#themeSelect');
const sessionCount = document.querySelector('#sessionCount');
const saveBtn = document.querySelector('#saveBtn');
const reloadBtn = document.querySelector('#reloadBtn');
const removeNoteBtn = document.querySelector('#removeNoteBtn');
const clearBtn = document.querySelector('#clearBtn');
const storageMsg = document.querySelector('#storageMsg');
const notePreview = document.querySelector('#notePreview');
const notePreviewText = document.querySelector('#notePreviewText');
const notePreviewMeta = document.querySelector('#notePreviewMeta');
const localDump = document.querySelector('#localDump');
const sessionDump = document.querySelector('#sessionDump');

// ================= БЕЗОПАСНЫЕ ОБЁРТКИ =================
// localStorage может быть недоступен (приватный режим, отключённые cookies)
// или переполнен. Поэтому чтение и запись ловят ошибки.
function read(storage, key) {
  try {
    return storage.getItem(key);
  } catch (error) {
    return null;
  }
}

function write(storage, key, value) {
  try {
    storage.setItem(key, value);
    return null; // ошибки нет
  } catch (error) {
    return error; // например, QuotaExceededError
  }
}

// ================= СЧЁТЧИК ВКЛАДКИ (sessionStorage) =================
// Каждая загрузка страницы увеличивает счётчик в sessionStorage.
// Перезагрузка вкладки значение сохраняет, новая вкладка начинает с 0 → 1.
let visits = Number(read(sessionStorage, KEYS.visits)) || 0;
visits += 1;
write(sessionStorage, KEYS.visits, String(visits));
sessionCount.textContent = visits;

// ================= ПРЕДПРОСМОТР ЗАМЕТКИ =================
function applyPreview(theme, savedAt, isSaved) {
  const safeTheme = THEMES.includes(theme) ? theme : 'light';
  const text = noteInput.value;

  notePreview.className = 'note-preview theme-' + safeTheme;
  notePreviewText.textContent = text.trim() === '' ? '—' : text;

  if (isSaved && savedAt) {
    const date = new Date(savedAt);
    const time = isNaN(date.getTime())
      ? savedAt
      : date.toLocaleTimeString('ru-RU');
    notePreviewMeta.textContent = 'сохранено в ' + time + ' · localStorage';
  } else {
    notePreviewMeta.textContent = 'ещё не сохранено — нажми «Сохранить»';
  }
}

// ================= ВЫВОД ХРАНИЛИЩ =================
function dump(storage, keys) {
  const lines = [];

  keys.forEach((key) => {
    const value = read(storage, key);
    if (value !== null) {
      // JSON.stringify показывает, что внутри хранилища лежит именно строка
      lines.push(key + ' = ' + JSON.stringify(value));
    }
  });

  return lines.length > 0 ? lines.join('\n') : '(пусто)';
}

function renderDumps() {
  localDump.textContent = dump(localStorage, LOCAL_KEYS);
  sessionDump.textContent = dump(sessionStorage, SESSION_KEYS);
}

// ================= СОХРАНЕНИЕ =================
function saveAll(showMessage) {
  const note = noteInput.value;
  const theme = THEMES.includes(themeSelect.value) ? themeSelect.value : 'light';
  const savedAt = new Date().toISOString();

  const errors = [
    write(localStorage, KEYS.note, note),
    write(localStorage, KEYS.theme, theme),
    write(localStorage, KEYS.savedAt, savedAt),
  ].filter(Boolean);

  if (errors.length > 0) {
    const error = errors[0];
    storageMsg.textContent =
      'Не удалось сохранить: ' + error.name + ' — ' + error.message +
      '. Возможно, хранилище переполнено или отключено в настройках браузера.';
    storageMsg.className = 'result bad';
  } else {
    storageMsg.textContent =
      'Сохранено в localStorage: note (' + note.length + ' симв.), theme = "' + theme +
      '". Нажми «Перезагрузить страницу» — заметка и тема останутся на месте.';
    storageMsg.className = 'result good';
  }

  applyPreview(theme, savedAt, errors.length === 0);
  renderDumps();
}

// ================= ЧТЕНИЕ ПРИ ЗАГРУЗКЕ =================
const storedNote = read(localStorage, KEYS.note);
const storedTheme = read(localStorage, KEYS.theme);
const storedSavedAt = read(localStorage, KEYS.savedAt);

noteInput.value = storedNote === null ? '' : storedNote;
themeSelect.value = THEMES.includes(storedTheme) ? storedTheme : 'light';
applyPreview(themeSelect.value, storedSavedAt, storedNote !== null);
renderDumps();

if (storedNote !== null) {
  storageMsg.textContent =
    'Заметка загружена из localStorage при открытии страницы. ' +
    'Проверь: sessionStorage-счётчик увеличился, а localStorage остался прежним.';
  storageMsg.className = 'result good';
} else {
  storageMsg.textContent =
    'В localStorage пока пусто. Напиши заметку и нажми «Сохранить», затем перезагрузи страницу.';
  storageMsg.className = 'result';
}

// ================= СОБЫТИЯ =================
// Печатаем текст: предпросмотр меняется сразу, но в localStorage попадёт только по кнопке
noteInput.addEventListener('input', () => {
  const hasSaved = read(localStorage, KEYS.note) !== null;
  applyPreview(themeSelect.value, read(localStorage, KEYS.savedAt), hasSaved);
  storageMsg.textContent = 'Есть несохранённые изменения — нажми «Сохранить», чтобы записать их в localStorage.';
  storageMsg.className = 'result';
});

// Смена темы сохраняется сразу — это маленькое значение, и удобно, чтобы тема «прилипла»
themeSelect.addEventListener('change', () => {
  saveAll();
});

saveBtn.addEventListener('click', () => {
  saveAll();
});

// Перезагрузка страницы: localStorage останется, sessionStorage-счётчик увеличится
reloadBtn.addEventListener('click', () => {
  window.location.reload();
});

// Удаляем только заметку и время сохранения; тема остаётся
removeNoteBtn.addEventListener('click', () => {
  try {
    localStorage.removeItem(KEYS.note);
    localStorage.removeItem(KEYS.savedAt);
  } catch (error) {
    storageMsg.textContent = 'Не удалось удалить: ' + error.message;
    storageMsg.className = 'result bad';
    return;
  }

  noteInput.value = '';
  applyPreview(themeSelect.value, null, false);
  renderDumps();
  storageMsg.textContent =
    'localStorage.removeItem("jsabout:note") и removeItem("jsabout:savedAt") выполнены. ' +
    'Тема осталась, а getItem("jsabout:note") теперь вернёт null.';
  storageMsg.className = 'result good';
});

// Очищаем все ключи приложения в обоих хранилищах
clearBtn.addEventListener('click', () => {
  try {
    LOCAL_KEYS.forEach((key) => localStorage.removeItem(key));
    SESSION_KEYS.forEach((key) => sessionStorage.removeItem(key));
  } catch (error) {
    storageMsg.textContent = 'Не удалось очистить: ' + error.message;
    storageMsg.className = 'result bad';
    return;
  }

  noteInput.value = '';
  themeSelect.value = 'light';
  sessionCount.textContent = '0';
  applyPreview('light', null, false);
  renderDumps();
  storageMsg.textContent =
    'Оба хранилища очищены. После перезагрузки sessionStorage-счётчик снова начнётся с 1, ' +
    'а localStorage будет пустым.';
  storageMsg.className = 'result good';
});
