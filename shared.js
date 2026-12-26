'use strict';
/* ============================================================
   JS-about — общие улучшения для всех страниц:
   тёмная тема, «пройдено», прогресс чтения, содержание темы,
   кнопки «Скопировать», навигация стрелками, тосты.
   ============================================================ */
(function () {
  const doc = document.documentElement;
  const KEY_THEME = 'jsabout-theme';
  const KEY_DONE = 'jsabout-done';

  const ICON_COPY = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const ICON_CHECK = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- Хранилище (на file:// тоже работает, но без гарантий) ---------- */
  function readDone() {
    try {
      const raw = localStorage.getItem(KEY_DONE);
      const obj = raw ? JSON.parse(raw) : {};
      return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {};
    } catch (e) { return {}; }
  }
  function writeDone(obj) {
    try { localStorage.setItem(KEY_DONE, JSON.stringify(obj)); } catch (e) { /* приватный режим и т.п. */ }
  }
  function readTheme() {
    try { return localStorage.getItem(KEY_THEME); } catch (e) { return null; }
  }
  function writeTheme(theme) {
    try { localStorage.setItem(KEY_THEME, theme); } catch (e) { /* ignore */ }
  }

  /* ---------- Тост ---------- */
  let toastEl = null;
  let toastTimer = 0;
  function toast(message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* ---------- Копирование в буфер обмена ---------- */
  async function copy(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* пробуем запасной способ */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.left = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  /* ---------- Русские формы множественного числа ---------- */
  function plural(n, one, few, many) {
    const a = Math.abs(n) % 100;
    const b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }

  /* ---------- Тёмная тема ---------- */
  const themeBtn = document.querySelector('[data-theme-toggle]');
  function syncThemeBtn() {
    if (!themeBtn) return;
    const dark = doc.dataset.theme === 'dark';
    const label = dark ? 'Включить светлую тему' : 'Включить тёмную тему';
    themeBtn.setAttribute('aria-label', label);
    themeBtn.title = label;
    themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
  }
  if (themeBtn) {
    syncThemeBtn();
    themeBtn.addEventListener('click', () => {
      const dark = doc.dataset.theme !== 'dark';
      if (dark) doc.dataset.theme = 'dark';
      else doc.removeAttribute('data-theme');
      writeTheme(dark ? 'dark' : 'light');
      syncThemeBtn();
    });
  }

  /* ---------- Тема урока ---------- */
  const pager = document.querySelector('.pager');
  const isTopic = !!pager;
  const slug = (function () {
    try {
      const parts = decodeURIComponent(location.pathname).split('/').filter(Boolean);
      const last = parts[parts.length - 1] || '';
      if (last === 'index.html') parts.pop();
      return parts[parts.length - 1] || '';
    } catch (e) { return ''; }
  })();

  /* ---------- Кнопки «Скопировать» у блоков кода ---------- */
  function addCopyButtons() {
    const blocks = document.querySelectorAll('.code-card pre, pre.snippet');
    blocks.forEach((pre) => {
      if (pre.closest('.pre-box')) return;
      const box = document.createElement('div');
      box.className = 'pre-box';
      pre.parentNode.insertBefore(box, pre);
      box.appendChild(pre);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-btn';
      btn.setAttribute('aria-label', 'Скопировать код');
      btn.title = 'Скопировать код';
      btn.innerHTML = ICON_COPY + '<span>Копировать</span>';

      let resetTimer = 0;
      btn.addEventListener('click', async () => {
        const ok = await copy(pre.textContent.replace(/\s+$/, ''));
        clearTimeout(resetTimer);
        btn.classList.toggle('copied', ok);
        btn.innerHTML = (ok ? ICON_CHECK : ICON_COPY) + '<span>' + (ok ? 'Скопировано' : 'Не вышло') + '</span>';
        if (ok) toast('Код скопирован в буфер обмена');
        resetTimer = setTimeout(() => {
          btn.classList.remove('copied');
          btn.innerHTML = ICON_COPY + '<span>Копировать</span>';
        }, 1800);
      });

      box.appendChild(btn);
    });
  }

  /* ---------- Главная кнопка «Отметить как пройденную» и содержание ---------- */
  let doneBtn = null;
  function isDone(id) {
    return readDone()[id] === true;
  }
  function setDone(id, value) {
    const data = readDone();
    if (value) data[id] = true;
    else delete data[id];
    writeDone(data);
  }
  function syncDoneBtn() {
    if (!doneBtn) return;
    const done = isDone(slug);
    doneBtn.classList.toggle('is-done', done);
    doneBtn.setAttribute('aria-pressed', done ? 'true' : 'false');
    doneBtn.textContent = done ? '✓ Тема пройдена' : '☆ Отметить как пройденную';
    doneBtn.title = done ? 'Нажми, чтобы снять отметку' : 'Сохраним прогресс в этом браузере';
  }

  function buildTopicChrome() {
    const hero = document.querySelector('.hero');
    const lead = hero && hero.querySelector('.lead');
    if (!hero || !lead) return;

    const actions = document.createElement('div');
    actions.className = 'hero-actions';
    actions.innerHTML =
      '<a class="btn" href="#demo">▶ Открыть пример</a>' +
      '<button class="btn btn-ghost hero-done" type="button" aria-pressed="false" data-done-toggle></button>';
    lead.insertAdjacentElement('afterend', actions);
    doneBtn = actions.querySelector('[data-done-toggle]');
    syncDoneBtn();
    doneBtn.addEventListener('click', () => {
      const next = !isDone(slug);
      setDone(slug, next);
      syncDoneBtn();
      toast(next ? 'Тема отмечена как пройденная. Прогресс сохранён в браузере.' : 'Отметка снята.');
    });

    const toc = document.createElement('nav');
    toc.className = 'toc';
    toc.setAttribute('aria-label', 'Содержание темы');
    toc.innerHTML =
      '<a href="#theory">Теория</a>' +
      '<a href="#demo">Пример</a>' +
      '<a href="#code">Код</a>' +
      '<a href="#how">Разбор</a>' +
      '<a href="#takeaways">Итоги</a>';
    actions.insertAdjacentElement('afterend', toc);

    /* Полоса прогресса чтения */
    const bar = document.createElement('div');
    bar.className = 'read-progress';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<i></i>';
    document.body.prepend(bar);
    const barFill = bar.firstChild;

    const tocLinks = Array.from(toc.querySelectorAll('a'));
    const targets = tocLinks.map((a) => document.querySelector(a.getAttribute('href')));

    let ticking = false;
    function onScroll() {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      barFill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';

      const line = window.scrollY + 150;
      let active = 0;
      for (let i = 0; i < targets.length; i++) {
        const el = targets[i];
        if (el && el.getBoundingClientRect().top + window.scrollY <= line) active = i;
      }
      /* В самом низу страницы последний раздел может не дотянуться до линии
         из-за подвала и отступов — тогда активным считаем последний пункт. */
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        active = targets.length - 1;
      }
      tocLinks.forEach((a, i) => a.classList.toggle('active', i === active));
    }
    function requestScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(onScroll);
    }
    window.addEventListener('scroll', requestScroll, { passive: true });
    window.addEventListener('resize', requestScroll);
    onScroll();
  }

  /* ---------- Кнопка «Наверх» и подсказка про стрелки ---------- */
  function buildPagerExtras() {
    /* В разметке недоступная ссылка обёрнута в span.disabled, а не имеет класс .disabled,
       поэтому надёжнее искать только ссылки с настоящим href. */
    const prev = pager.querySelector('a[href]:not(.next)');
    const next = pager.querySelector('a.next[href]');
    if (prev || next) {
      const hint = document.createElement('p');
      hint.className = 'pager-hint';
      hint.innerHTML = 'Листать темы можно стрелками <kbd>←</kbd> <kbd>→</kbd> на клавиатуре';
      pager.insertAdjacentElement('afterend', hint);
    }

    const topBtn = document.createElement('button');
    topBtn.type = 'button';
    topBtn.className = 'to-top';
    topBtn.setAttribute('aria-label', 'Наверх');
    topBtn.title = 'Наверх';
    topBtn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    document.body.appendChild(topBtn);
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        topBtn.classList.toggle('show', window.scrollY > 700);
      });
    }, { passive: true });

    document.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target;
      if (t && t.closest && t.closest('input, textarea, select, pre, [contenteditable="true"]')) return;
      const sel = window.getSelection ? String(window.getSelection()) : '';
      if (sel) return;
      if (e.key === 'ArrowLeft' && prev) { e.preventDefault(); location.href = prev.href; }
      else if (e.key === 'ArrowRight' && next) { e.preventDefault(); location.href = next.href; }
    });
  }

  /* ---------- Запуск ---------- */
  addCopyButtons();
  if (isTopic) {
    buildTopicChrome();
    buildPagerExtras();
    if (doneBtn) {
      window.addEventListener('pageshow', syncDoneBtn);
      window.addEventListener('storage', (e) => {
        if (e.key === KEY_DONE || e.key === null) syncDoneBtn();
      });
    }
  }

  /* ---------- Публичный API для hub.js и песочницы ---------- */
  window.JSAbout = {
    copy,
    toast,
    plural,
    readDone,
    writeDone,
    isDone,
    setDone,
    slug,
    isTopic,
  };
})();
