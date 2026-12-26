'use strict';

// ================= ССЫЛКИ =================
const form = document.querySelector('#signupForm');
const validityBadge = document.querySelector('#validityBadge');
const formDataOut = document.querySelector('#formDataOut');
const formResult = document.querySelector('#formResult');

const controls = {
  name: document.querySelector('#regName'),
  email: document.querySelector('#regEmail'),
  age: document.querySelector('#regAge'),
  password: document.querySelector('#regPassword'),
  agree: document.querySelector('#regAgree'),
};

const errorBoxes = {
  name: document.querySelector('#errName'),
  email: document.querySelector('#errEmail'),
  age: document.querySelector('#errAge'),
  password: document.querySelector('#errPassword'),
  agree: document.querySelector('#errAgree'),
};

// Поля, которых уже косался пользователь (blur, change или попытка отправки)
const touched = new WeakSet();

// ================= ПАРОЛЬ: СВОЯ ПРОВЕРКА ЧЕРЕЗ setCustomValidity =================
// Возвращает текст ошибки или '' — если пароль подходит.
function passwordError() {
  const value = controls.password.value;

  if (value === '') return 'Придумайте пароль';
  if (value.length < 6) return 'Пароль слишком короткий: нужно минимум 6 символов';
  if (!/\d/.test(value)) return 'Добавьте в пароль хотя бы одну цифру';
  return '';
}

// Записывает ошибку пароля в его validity.customError.
// Возвращает текст ошибки, чтобы показать его под полем.
function syncPasswordValidity() {
  const message = passwordError();
  controls.password.setCustomValidity(message);
  return message;
}

// ================= СООБЩЕНИЯ ДЛЯ ОСТАЛЬНЫХ ПОЛЕЙ =================
// Читаем флаги встроенной валидации HTML и переводим их на человеческий.
function nativeError(control) {
  const v = control.validity;

  if (v.valueMissing) {
    if (control === controls.name) return 'Введите имя';
    if (control === controls.email) return 'Введите e-mail';
    if (control === controls.age) return 'Укажите возраст';
    if (control === controls.agree) return 'Нужно согласие на обработку данных';
    return 'Заполните поле';
  }

  if (v.typeMismatch) return 'Похоже, это не e-mail. Нужен формат name@example.com';
  if (v.tooShort) return 'Слишком коротко: минимум ' + control.minLength + ' символа';
  if (v.badInput) return 'Введите число, например 25';
  if (v.rangeUnderflow) return 'Минимум ' + control.min + ' лет';
  if (v.rangeOverflow) return 'Максимум ' + control.max + ' лет';

  return '';
}

// ================= ПОКАЗ ОШИБКИ ПОД ПОЛЕМ =================
function showError(key, message) {
  const control = controls[key];
  const box = errorBoxes[key];

  box.textContent = message;
  control.classList.toggle('invalid', Boolean(message));
  control.setAttribute('aria-invalid', message ? 'true' : 'false');
}

// Проверяет поле и, если оно уже «тронуто», показывает или скрывает ошибку.
// Возвращает true, если поле валидно.
function validateControl(key) {
  let message;

  if (key === 'password') {
    message = syncPasswordValidity();
  } else {
    message = nativeError(controls[key]);
  }

  if (touched.has(controls[key])) {
    showError(key, message);
  }

  return message === '';
}

// ================= ПРЕВЬЮ FORMDATA И CHECKVALIDITY =================
function renderPreview() {
  // Пароль всегда синхронизируем, иначе checkValidity() смотрел бы на старое значение
  syncPasswordValidity();

  const formData = new FormData(form);
  const lines = [];

  for (const [key, value] of formData.entries()) {
    // В демо пароль маскируем, хотя FormData вернул бы его строкой.
    // В реальном приложении не выводи пароли в интерфейс и консоль.
    if (key === 'password') {
      lines.push(key + ': ' + '(скрыто, символов: ' + String(value).length + ')');
    } else {
      lines.push(key + ': ' + JSON.stringify(value));
    }
  }

  formDataOut.textContent = lines.length > 0
    ? lines.join('\n')
    : '(пусто — ни одно поле ещё не заполнено)';

  const isValid = form.checkValidity();
  validityBadge.textContent = 'form.checkValidity() → ' + isValid;
  validityBadge.className = 'pill ' + (isValid ? 'pill-ok' : 'pill-bad');
}

// ================= СОБЫТИЯ ПОЛЕЙ =================
Object.keys(controls).forEach((key) => {
  const control = controls[key];

  // Пока пользователь печатает в первый раз, ошибку не показываем —
  // только обновляем превью. После первого blur/change ошибка обновляется на лету.
  control.addEventListener('input', () => {
    if (key === 'password') syncPasswordValidity();
    if (touched.has(control)) validateControl(key);
    renderPreview();
  });

  // Ушли из поля — помечаем тронутым и показываем ошибку, если есть
  control.addEventListener('blur', () => {
    if (control.type === 'checkbox') return; // у чекбокса проверяем по change
    touched.add(control);
    validateControl(key);
    renderPreview();
  });

  // Чекбокс и числовое поле (стрелки/колесо) удобнее ловить по change
  control.addEventListener('change', () => {
    touched.add(control);
    validateControl(key);
    renderPreview();
  });
});

// ================= ОТПРАВКА =================
form.addEventListener('submit', (event) => {
  event.preventDefault(); // без этого браузер перезагрузил бы страницу

  const keys = Object.keys(controls);

  // При отправке показываем ошибки у ВСЕХ полей, даже нетронутых
  keys.forEach((key) => touched.add(controls[key]));

  const allValid = keys.map((key) => validateControl(key)).every(Boolean);
  renderPreview();

  if (!allValid) {
    formResult.textContent = 'Форма не прошла проверку: исправь поля, отмеченные красным, и попробуй снова.';
    formResult.className = 'result bad';

    // Фокус на первое невалидное поле — удобно и для клавиатуры
    const firstInvalid = keys.map((key) => controls[key]).find((control) => !control.validity.valid);
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  // Все поля валидны: собираем данные так же, как отправили бы на сервер
  const data = Object.fromEntries(new FormData(form).entries());

  formResult.textContent =
    '✅ checkValidity() → true. Данные собраны: имя «' + data.name +
    '», e-mail ' + data.email + ', возраст ' + data.age +
    '. В реальном приложении дальше был бы fetch() на сервер — а сервер проверил бы всё ещё раз.';
  formResult.className = 'result good';
});

// ================= СБРОС =================
form.addEventListener('reset', () => {
  // Событие reset срабатывает ДО очистки значений, поэтому откладываем код
  setTimeout(() => {
    Object.keys(controls).forEach((key) => {
      touched.delete(controls[key]);
      showError(key, '');
    });
    controls.password.setCustomValidity('');
    renderPreview();
    formResult.textContent = 'Форма сброшена: поля пустые, ошибки скрыты, FormData снова пуста.';
    formResult.className = 'result';
  }, 0);
});

// ================= СТАРТ =================
syncPasswordValidity();
renderPreview();
