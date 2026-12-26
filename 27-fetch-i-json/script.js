'use strict';

// ======================================================================
// 1. ИМИТАЦИЯ СЕРВЕРА
// ======================================================================
// Настоящий fetch с file:// не сработает без HTTP-сервера, поэтому здесь
// fakeFetch с тем же контрактом: принимает (url, options), ждёт 450 мс
// и возвращает НАСТОЯЩИЙ объект Response или отклоняет промис как сеть.
// Обработка ответа в sendRequest() написана так же, как с настоящим fetch.

function jsonResponse(status, statusText, body) {
  return new Response(JSON.stringify(body), {
    status: status,
    statusText: statusText,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function fakeFetch(url, options = {}) {
  const method = String(options.method || 'GET').toUpperCase();

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const parsedUrl = new URL(url, 'https://api.jsabout.local');
      const path = parsedUrl.pathname;

      // ---- Обрыв сети: единственный случай, когда промис отклоняется ----
      if (path === '/api/offline') {
        reject(new TypeError('Failed to fetch'));
        return;
      }

      // ---- GET /api/users/:id ----
      const userMatch = path.match(/^\/api\/users\/(\d+)$/);
      if (method === 'GET' && userMatch) {
        const id = Number(userMatch[1]);

        if (id === 1) {
          resolve(jsonResponse(200, 'OK', {
            id: 1,
            name: 'Аня',
            email: 'anya@mail.ru',
            city: 'Москва',
            skills: ['HTML', 'CSS', 'JavaScript'],
          }));
        } else {
          resolve(jsonResponse(404, 'Not Found', {
            error: 'Not Found',
            message: 'Пользователь с id=' + id + ' не найден',
          }));
        }
        return;
      }

      // ---- GET /api/posts?userId=1 ----
      if (method === 'GET' && path === '/api/posts') {
        const userId = parsedUrl.searchParams.get('userId');
        resolve(jsonResponse(200, 'OK', [
          { id: 101, userId: Number(userId), title: 'Как работает fetch' },
          { id: 102, userId: Number(userId), title: 'JSON без боли' },
        ]));
        return;
      }

      // ---- POST /api/users ----
      if (method === 'POST' && path === '/api/users') {
        const contentType = options.headers && (options.headers['Content-Type'] || options.headers['content-type']);

        if (!contentType || !String(contentType).includes('application/json')) {
          resolve(jsonResponse(415, 'Unsupported Media Type', {
            error: 'Unsupported Media Type',
            message: 'Нужен заголовок Content-Type: application/json',
          }));
          return;
        }

        let body;
        try {
          body = JSON.parse(options.body);
        } catch (error) {
          resolve(jsonResponse(400, 'Bad Request', {
            error: 'Bad Request',
            message: 'Тело запроса — невалидный JSON: ' + error.message,
          }));
          return;
        }

        if (!body || typeof body.name !== 'string' || body.name.trim().length < 2) {
          resolve(jsonResponse(422, 'Unprocessable Entity', {
            error: 'Validation Error',
            message: 'Поле name обязательно и должно содержать минимум 2 символа',
          }));
          return;
        }

        if (typeof body.email !== 'string' || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(body.email)) {
          resolve(jsonResponse(422, 'Unprocessable Entity', {
            error: 'Validation Error',
            message: 'Поле email обязательно и должно быть похоже на name@example.com',
          }));
          return;
        }

        resolve(jsonResponse(201, 'Created', {
          id: 2,
          name: body.name.trim(),
          email: body.email,
          createdAt: new Date().toISOString(),
        }));
        return;
      }

      // ---- Всё остальное ----
      resolve(jsonResponse(404, 'Not Found', {
        error: 'Not Found',
        message: 'Маршрут не найден: ' + method + ' ' + path,
      }));
    }, 450);
  });
}

// ======================================================================
// 2. ОПИСАНИЕ ЭНДПОИНТОВ И ЭЛЕМЕНТЫ ИНТЕРФЕЙСА
// ======================================================================
const ENDPOINTS = {
  'user-ok': { method: 'GET', url: '/api/users/1' },
  'posts': { method: 'GET', url: '/api/posts?userId=1' },
  'create-user': { method: 'POST', url: '/api/users' },
  'user-404': { method: 'GET', url: '/api/users/999' },
  'offline': { method: 'GET', url: '/api/offline' },
};

const endpointSelect = document.querySelector('#endpointSelect');
const requestBody = document.querySelector('#requestBody');
const sendBtn = document.querySelector('#sendBtn');
const requestCode = document.querySelector('#requestCode');
const statusBadge = document.querySelector('#statusBadge');
const methodBadge = document.querySelector('#methodBadge');
const responseOut = document.querySelector('#responseOut');
const fetchMsg = document.querySelector('#fetchMsg');

const OUT_PLACEHOLDER = 'Здесь появятся HTTP-статус, response.ok, content-type и тело ответа.';
let busy = false;

// Код запроса для выбранного эндпоинта — почти один в один то, что делает sendRequest()
function buildRequestCode(endpoint) {
  const lines = ['// код внутри async-функции'];

  if (endpoint.method === 'POST') {
    lines.push(
      "const response = await fetch('" + endpoint.url + "', {",
      "  method: 'POST',",
      "  headers: { 'Content-Type': 'application/json' },",
      '  body: requestBody.value, // JSON-строка из textarea',
      '});'
    );
  } else {
    lines.push("const response = await fetch('" + endpoint.url + "');");
  }

  lines.push(
    '',
    'if (!response.ok) {',
    "  throw new Error('HTTP ' + response.status);",
    '}',
    '',
    'const data = await response.json();'
  );

  return lines.join('\n');
}

function resetResponse(message) {
  statusBadge.textContent = 'запрос ещё не отправлен';
  statusBadge.className = 'response-status idle';
  responseOut.textContent = OUT_PLACEHOLDER;
  fetchMsg.textContent = message;
  fetchMsg.className = 'result';
}

// При смене эндпоинта обновляем подсказки и блокируем textarea, если это не POST
function onEndpointChange() {
  const endpoint = ENDPOINTS[endpointSelect.value];
  const isPost = endpoint.method === 'POST';

  methodBadge.textContent = endpoint.method;
  requestBody.disabled = !isPost;
  requestCode.textContent = buildRequestCode(endpoint);

  resetResponse(
    isPost
      ? 'POST /api/users: отредактируй JSON в теле запроса (например, сломай его или убери name) и нажми «Отправить запрос».'
      : 'Нажми «Отправить запрос»: ' + endpoint.method + ' ' + endpoint.url + '.'
  );
}

endpointSelect.addEventListener('change', onEndpointChange);

// ======================================================================
// 3. ОТПРАВКА ЗАПРОСА — КАК С НАСТОЯЩИМ fetch
// ======================================================================
async function sendRequest() {
  if (busy) return;

  const endpoint = ENDPOINTS[endpointSelect.value];
  const options = endpoint.method === 'POST'
    ? {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: requestBody.value,
      }
    : undefined;

  busy = true;
  sendBtn.disabled = true;
  sendBtn.textContent = 'Запрос выполняется…';
  statusBadge.textContent = 'pending — ждём ответ…';
  statusBadge.className = 'response-status pending';
  responseOut.textContent = '// Запрос отправлен. Ждём 450 мс…';
  fetchMsg.textContent = 'Промис ещё не завершён. Страница не заблокирована: можно переключать эндпоинты.';
  fetchMsg.className = 'result';

  const startedAt = performance.now();

  try {
    // В реальном коде здесь был бы обычный fetch(url, options).
    const response = await fakeFetch(endpoint.url, options);
    const took = Math.round(performance.now() - startedAt);

    // Тело читаем ОДИН раз — response.json() тоже возвращает промис.
    const data = await response.json();

    const contentType = response.headers.get('content-type');

    responseOut.textContent =
      'HTTP ' + response.status + ' ' + response.statusText + ' · ' + took + ' мс\n' +
      'response.ok → ' + response.ok + '\n' +
      'content-type: ' + contentType + '\n\n' +
      JSON.stringify(data, null, 2);

    // HTTP 4xx/5xx НЕ отклоняют промис — проверяем response.ok вручную!
    if (!response.ok) {
      const reason = data && data.message ? data.message : response.statusText;

      statusBadge.textContent = response.status + ' ' + response.statusText;
      statusBadge.className = 'response-status bad';
      fetchMsg.textContent =
        'HTTP ' + response.status + ' — это НЕ сетевая ошибка: fetch выполнился, но response.ok === false. ' +
        'Ветка if (!response.ok) сама бросила Error с сообщением сервера: «' + reason + '». ' +
        'Такую ошибку ловит наш catch.';
      fetchMsg.className = 'result bad';
      return;
    }

    // Успех: 200 и 201
    statusBadge.textContent = response.status + ' ' + response.statusText;
    statusBadge.className = 'response-status ok';

    const kind = Array.isArray(data)
      ? 'массив из ' + data.length + ' элементов'
      : 'объект с полями: ' + Object.keys(data).join(', ');

    fetchMsg.textContent =
      'response.ok === true (HTTP ' + response.status + '). await response.json() разобрал тело в ' +
      kind + '. Дальше эти данные можно выводить на страницу.';
    fetchMsg.className = 'result good';
  } catch (error) {
    // Сюда попадает сетевой сбой (fakeFetch отклонил промис)
    // и ошибки, которые мы сами бросили через throw в реальном коде.
    statusBadge.textContent = 'сеть: ' + error.name;
    statusBadge.className = 'response-status error';
    responseOut.textContent = '// Запрос не дошёл до сервера\n' + error.name + ': ' + error.message;
    fetchMsg.textContent =
      'Сеть недоступна: промис отклонён, сработал catch(error) → ' + error.name + ': ' + error.message +
      '. При HTTP-ошибках 404/500 промис бы НЕ отклонялся — их обрабатывают через response.ok.';
    fetchMsg.className = 'result bad';
  } finally {
    busy = false;
    sendBtn.disabled = false;
    sendBtn.textContent = 'Отправить запрос';
  }
}

sendBtn.addEventListener('click', sendRequest);

// ======================================================================
// 4. СТАРТОВОЕ СОСТОЯНИЕ
// ======================================================================
onEndpointChange();
