'use strict';
/* Примеры для песочницы. Каждый пример — функция, которая выполняется в iframe. */
window.PG_EXAMPLES = [
  {
    "id": "hello",
    "title": "1. Знакомство: console.log и выражения",
    "code": "// Привет! Нажми «Запустить» или Ctrl+Enter.\n// Всё, что выведет console.log, появится в консоли справа.\n\nconsole.log('Привет, JavaScript!');\nconsole.log('2 + 2 =', 2 + 2);\n\nconst name = 'Аня';\nconst age = 20;\nconsole.log(`${name}, ${age} лет`);\n\n// Последнее выражение становится результатом — попробуй поменять число:\nage * 12;\n"
  },
  {
    "id": "arrays",
    "title": "2. Массивы: map, filter, reduce",
    "code": "const prices = [1200, 340, 5600, 890, 150];\n\n// Оставляем только покупки дороже 500 ₽\nconst expensive = prices.filter((p) => p > 500);\nconsole.log('Дороже 500:', expensive);\n\n// Увеличиваем каждую цену на 10%\nconst withTax = prices.map((p) => Math.round(p * 1.1));\nconsole.log('С налогом на 10%:', withTax);\n\n// Считаем сумму всех покупок\nconst total = prices.reduce((sum, p) => sum + p, 0);\nconsole.log('Итого:', total, '₽');\n\n// Цепочка методов: сумма дорогих покупок со скидкой 15%\nconst discounted = prices\n  .filter((p) => p > 500)\n  .map((p) => p * 0.85)\n  .reduce((sum, p) => sum + p, 0);\n\nconsole.log('Со скидкой 15%:', discounted.toFixed(2), '₽');\n"
  },
  {
    "id": "closures",
    "title": "3. Замыкания: счётчик",
    "code": "function makeCounter(start = 0) {\n  let count = start; // эта переменная живёт внутри замыкания\n\n  return {\n    increment: () => ++count,\n    decrement: () => --count,\n    value: () => count,\n  };\n}\n\nconst counter = makeCounter(10);\ncounter.increment();\ncounter.increment();\ncounter.decrement();\nconsole.log('Первый счётчик:', counter.value());\n\n// У каждого счётчика своя независимая переменная count\nconst another = makeCounter();\nanother.increment();\nconsole.log('Второй счётчик:', another.value());\nconsole.log('Первый всё ещё:', counter.value());\n"
  },
  {
    "id": "classes",
    "title": "4. Классы и наследование",
    "code": "class Animal {\n  constructor(name) {\n    this.name = name;\n  }\n\n  speak() {\n    return `${this.name} издаёт звук`;\n  }\n}\n\nclass Dog extends Animal {\n  speak() {\n    return `${super.speak()}: гав!`;\n  }\n}\n\nclass Cat extends Animal {\n  speak() {\n    return `${this.name} говорит: мяу`;\n  }\n}\n\nconst pets = [new Dog('Рекс'), new Cat('Мурка'), new Animal('Кто-то')];\npets.forEach((pet) => console.log(pet.speak()));\n\n// instanceof проверяет всю цепочку прототипов\nconsole.log('Рекс — это Animal?', pets[0] instanceof Animal);\nconsole.log('Имена классов:', pets.map((pet) => pet.constructor.name));\n"
  },
  {
    "id": "dom",
    "title": "5. DOM: карточка со счётчиком кликов",
    "code": "// В предпросмотре уже есть <div id=\"app\"></div> — наполним его.\nconst app = document.querySelector('#app');\n\napp.innerHTML = `\n  <h2>Счётчик кликов</h2>\n  <p>Нажатий: <b id=\"count\">0</b></p>\n  <button id=\"clickMe\">Нажми меня</button>\n`;\n\nconst style = document.createElement('style');\nstyle.textContent = `\n  body { font-family: system-ui, sans-serif; padding: 20px; color: #1e293b; }\n  h2 { margin: 0 0 8px; font-size: 1.1rem; }\n  p { margin: 0 0 12px; }\n  button { padding: 9px 16px; border: 0; border-radius: 10px; background: #4f46e5; color: #fff; font-weight: 600; cursor: pointer; }\n  button:hover { filter: brightness(1.1); }\n`;\ndocument.head.append(style);\n\nlet clicks = 0;\nconst countEl = app.querySelector('#count');\n\napp.querySelector('#clickMe').addEventListener('click', () => {\n  clicks++;\n  countEl.textContent = clicks;\n  console.log('Клик №' + clicks);\n});\n"
  },
  {
    "id": "todo",
    "title": "6. Мини-приложение: список дел",
    "code": "// DOM + события + делегирование: попробуй отметить или добавить дело.\nconst app = document.querySelector('#app');\n\napp.innerHTML = `\n  <h2>Мои дела</h2>\n  <form id=\"addForm\">\n    <input id=\"taskInput\" placeholder=\"Что нужно сделать?\" autocomplete=\"off\">\n    <button type=\"submit\">Добавить</button>\n  </form>\n  <ul id=\"taskList\"></ul>\n`;\n\nconst style = document.createElement('style');\nstyle.textContent = `\n  body { font-family: system-ui, sans-serif; padding: 20px; color: #1e293b; }\n  h2 { margin: 0 0 12px; font-size: 1.1rem; }\n  form { display: flex; gap: 8px; margin-bottom: 12px; }\n  input { flex: 1; min-width: 0; padding: 9px 12px; border: 1px solid #cbd5e1; border-radius: 10px; font: inherit; }\n  form button { padding: 9px 14px; border: 0; border-radius: 10px; background: #4f46e5; color: #fff; font-weight: 600; cursor: pointer; }\n  #taskList { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; }\n  #taskList li { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border: 1px solid #e2e8f0; border-radius: 10px; cursor: pointer; }\n  #taskList li.done span { text-decoration: line-through; color: #94a3b8; }\n  #taskList li::before { content: \"○\"; color: #94a3b8; }\n  #taskList li.done::before { content: \"✓\"; color: #10b981; font-weight: 700; }\n`;\ndocument.head.append(style);\n\nconst tasks = [\n  { id: 1, text: 'Прочитать тему про DOM', done: true },\n  { id: 2, text: 'Попробовать песочницу', done: false },\n];\nlet nextId = 3;\nconst list = app.querySelector('#taskList');\n\nfunction render() {\n  list.innerHTML = tasks\n    .map((t) => `<li data-id=\"${t.id}\" class=\"${t.done ? 'done' : ''}\"><span>${t.text}</span></li>`)\n    .join('');\n}\n\napp.querySelector('#addForm').addEventListener('submit', (event) => {\n  event.preventDefault();\n  const input = app.querySelector('#taskInput');\n  const text = input.value.trim();\n  if (!text) return;\n  tasks.push({ id: nextId++, text, done: false });\n  input.value = '';\n  render();\n  console.log('Добавлено:', text);\n});\n\n// Делегирование: один обработчик на весь список\nlist.addEventListener('click', (event) => {\n  const li = event.target.closest('li');\n  if (!li) return;\n  const task = tasks.find((t) => String(t.id) === li.dataset.id);\n  if (!task) return;\n  task.done = !task.done;\n  render();\n  console.log(task.done ? 'Готово:' : 'Снова в работе:', task.text);\n});\n\nrender();\nconsole.log('Список дел готов — отметь задачу или добавь новую!');\n"
  },
  {
    "id": "async",
    "title": "7. Промисы и async/await",
    "code": "// Имитация запроса: промис с задержкой 600 мс\nfunction loadUser(id) {\n  return new Promise((resolve, reject) => {\n    setTimeout(() => {\n      if (id > 0) resolve({ id, name: 'Аня', city: 'Москва' });\n      else reject(new Error('Неверный id пользователя'));\n    }, 600);\n  });\n}\n\n// async/await: асинхронный код читается как синхронный\nasync function main() {\n  console.log('Загружаем пользователя…');\n\n  try {\n    const user = await loadUser(1);\n    console.log(`Пришёл ответ: ${user.name}, ${user.city}`);\n\n    // Два запроса параллельно, а не по очереди\n    const [a, b] = await Promise.all([loadUser(2), loadUser(3)]);\n    console.log('Параллельно:', a.id, b.id);\n\n    await loadUser(0); // здесь промис отклонится\n  } catch (error) {\n    console.warn('Поймали ошибку:', error.message);\n  } finally {\n    console.log('finally выполняется всегда');\n  }\n}\n\nmain();\n"
  },
  {
    "id": "fetch",
    "title": "8. fetch и JSON (имитация запросов)",
    "code": "// Настоящий fetch требует сервер и интернет, поэтому сымитируем его:\n// функция возвращает настоящий объект Response, как это делает браузер.\nfunction fakeFetch(url, options = {}) {\n  return new Promise((resolve) => {\n    setTimeout(() => {\n      if (url === '/api/users' && (!options.method || options.method === 'GET')) {\n        const body = JSON.stringify([\n          { id: 1, name: 'Аня', role: 'frontend' },\n          { id: 2, name: 'Борис', role: 'backend' },\n        ]);\n        resolve(new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } }));\n      } else if (url === '/api/users' && options.method === 'POST') {\n        const data = JSON.parse(options.body);\n        resolve(new Response(JSON.stringify({ ok: true, created: data }), { status: 201 }));\n      } else {\n        resolve(new Response('Не найдено', { status: 404 }));\n      }\n    }, 400);\n  });\n}\n\nasync function getUsers() {\n  const response = await fakeFetch('/api/users');\n  console.log('GET → статус', response.status, '· ok:', response.ok);\n\n  if (!response.ok) throw new Error('Запрос не удался: ' + response.status);\n\n  const users = await response.json();\n  users.forEach((u) => console.log(`${u.name} — ${u.role}`));\n  return users;\n}\n\nasync function createUser() {\n  const response = await fakeFetch('/api/users', {\n    method: 'POST',\n    headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify({ name: 'Вера', role: 'designer' }),\n  });\n  console.log('POST → статус', response.status, await response.json());\n}\n\nasync function main() {\n  await getUsers();\n  await createUser();\n\n  const missing = await fakeFetch('/api/unknown');\n  console.log('Неизвестный адрес → статус', missing.status, '· ok:', missing.ok);\n}\n\nmain();\n"
  },
  {
    "id": "regex",
    "title": "9. Регулярные выражения",
    "code": "const text = `Пишите на hello@example.com или support@js-about.ru.\nТелефон офиса: +7 (999) 123-45-67, добавочный 42.\nДата старта: 2026-01-15, дедлайн: 2026-02-01.`;\n\n// Флаг g — искать все совпадения, i — без учёта регистра\nconst emails = text.match(/[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+/g);\nconsole.log('E-mail:', emails);\n\nconst dates = [...text.matchAll(/(\\d{4})-(\\d{2})-(\\d{2})/g)];\ndates.forEach((m) => console.log(`Найдена дата: ${m[0]} → год ${m[1]}, месяц ${m[2]}, день ${m[3]}`));\n\n// Замена с использованием групп: 2026-01-15 → 15.01.2026\nconst russianDates = text.replace(/(\\d{4})-(\\d{2})-(\\d{2})/g, '$3.$2.$1');\nconsole.log('После замены дат:');\nconsole.log(russianDates);\n\n// Проверка пароля: хотя бы одна буква, одна цифра и минимум 8 символов\nconst strong = /^(?=.*[A-Za-z])(?=.*\\d).{8,}$/;\nconsole.log('Password123 — надёжный?', strong.test('Password123'));\nconsole.log('12345678 — надёжный?', strong.test('12345678'));\n"
  },
  {
    "id": "event-loop",
    "title": "10. Event loop: порядок выполнения",
    "code": "console.log('1 — синхронный код');\n\nsetTimeout(() => console.log('2 — макрозадача (setTimeout 0)'), 0);\n\nPromise.resolve()\n  .then(() => console.log('3 — микрозадача (then)'))\n  .then(() => console.log('4 — следующая микрозадача'));\n\nqueueMicrotask(() => console.log('5 — микрозадача (queueMicrotask)'));\n\nconsole.log('6 — конец синхронного кода');\n\n// Порядок в консоли: 1 → 6 → 3 → 5 → 4 → 2\n"
  },
  {
    "id": "errors",
    "title": "11. Ошибки: try / catch / finally",
    "code": "function parseAge(value) {\n  const age = Number(value);\n  if (!Number.isFinite(age)) throw new TypeError('Возраст должен быть числом');\n  if (age < 0 || age > 150) throw new RangeError('Возраст должен быть от 0 до 150');\n  return age;\n}\n\nfor (const input of ['20', 'abc', '-5', '42']) {\n  try {\n    console.log(`${input} → возраст ${parseAge(input)}`);\n  } catch (error) {\n    console.warn(`${input} → ${error.name}: ${error.message}`);\n  } finally {\n    console.log(`Проверка «${input}» завершена`);\n  }\n}\n\n// А теперь необработанная ошибка — раскомментируй строку и запусти ещё раз:\n// JSON.parse('{ некорректный JSON }');\n"
  }
];
