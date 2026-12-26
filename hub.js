'use strict';
/* ============================================================
   JS-about — логика главной страницы:
   поиск и фильтр по категориям, прогресс «пройдено».
   ============================================================ */
(function () {
  const A = window.JSAbout;
  const cards = Array.from(document.querySelectorAll('.topic-card'));
  if (!cards.length || !A) return;

  const blocks = Array.from(document.querySelectorAll('.cat-block'));
  const search = document.querySelector('#topicSearch');
  const clearBtn = document.querySelector('#searchClear');
  const summary = document.querySelector('#searchSummary');
  const noResults = document.querySelector('#noResults');
  const noResultsText = document.querySelector('#noResultsText');
  const resetSearchBtn = document.querySelector('#resetSearch');
  const chips = Array.from(document.querySelectorAll('#catFilter .chip'));

  function normalize(value) {
    return String(value).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
  }

  const items = cards.map((card) => {
    card.dataset.search = normalize(card.textContent + ' ' + (card.dataset.keywords || ''));
    return { card, cat: card.dataset.cat || '' };
  });

  const state = { q: '', cat: 'all' };

  function apply() {
    const query = state.q;
    const filtering = !!query || state.cat !== 'all';
    let visible = 0;
    const stats = new Map();

    items.forEach(({ card, cat }) => {
      const show = (state.cat === 'all' || cat === state.cat) && (!query || card.dataset.search.includes(query));
      card.hidden = !show;
      if (!stats.has(cat)) stats.set(cat, { visible: 0, total: 0 });
      const s = stats.get(cat);
      s.total++;
      if (show) { visible++; s.visible++; }
    });

    blocks.forEach((block) => {
      const s = stats.get(block.dataset.cat) || { visible: 0, total: 0 };
      block.hidden = s.visible === 0;
      const count = block.querySelector('[data-cat-count]');
      if (count) {
        const word = A.plural(s.total, 'тема', 'темы', 'тем');
        count.textContent = filtering
          ? s.visible + ' из ' + s.total + ' ' + word
          : s.total + ' ' + word;
      }
    });

    if (clearBtn) clearBtn.hidden = !query;

    if (summary) {
      summary.textContent = filtering && visible > 0
        ? 'Показано ' + visible + ' из ' + items.length + ' ' + A.plural(items.length, 'темы', 'тем', 'тем')
        : '';
    }

    if (noResults) {
      const empty = filtering && visible === 0;
      noResults.hidden = !empty;
      if (empty && noResultsText) {
        const raw = search ? search.value.trim() : '';
        noResultsText.textContent = raw
          ? 'По запросу «' + raw + '» ничего не нашлось. Попробуй другое слово или сбрось фильтры.'
          : 'В выбранной категории пока нет подходящих тем.';
      }
    }
  }

  function setCategory(cat) {
    state.cat = cat;
    chips.forEach((chip) => {
      const on = chip.dataset.cat === cat;
      chip.classList.toggle('active', on);
      chip.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function resetAll() {
    state.q = '';
    if (search) search.value = '';
    setCategory('all');
    apply();
  }

  if (search) {
    search.addEventListener('input', () => {
      state.q = normalize(search.value);
      apply();
    });
    search.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        resetAll();
        search.blur();
      }
    });
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.q = '';
        search.value = '';
        apply();
        search.focus();
      });
    }
  }

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      setCategory(chip.dataset.cat || 'all');
      apply();
    });
  });

  if (resetSearchBtn) {
    resetSearchBtn.addEventListener('click', () => {
      resetAll();
      if (search) search.focus();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (e.key === '/' && search) {
      e.preventDefault();
      search.focus();
      search.select();
    }
  });

  /* ---------- Прогресс «пройдено» ---------- */
  const continueBtn = document.querySelector('#continueBtn');
  const progressText = document.querySelector('#hubProgressText');
  const progressBar = document.querySelector('#hubProgressBar');
  const resetProgress = document.querySelector('#resetProgress');
  const total = items.length;

  function arrow() {
    return ' <span aria-hidden="true">→</span>';
  }

  function refreshProgress() {
    const done = A.readDone();
    let count = 0;
    let firstOpen = null;

    items.forEach(({ card }) => {
      const isDone = done[card.dataset.slug] === true;
      card.classList.toggle('is-done', isDone);
      let mark = card.querySelector('.done-mark');
      if (isDone) {
        count++;
        if (!mark) {
          mark = document.createElement('span');
          mark.className = 'done-mark';
          mark.setAttribute('aria-label', 'Пройдено');
          mark.setAttribute('title', 'Тема отмечена как пройденная');
          mark.textContent = '✓';
          card.appendChild(mark);
        }
      } else {
        if (mark) mark.remove();
        if (!firstOpen) firstOpen = card;
      }
    });

    if (progressText) {
      progressText.textContent = count === total
        ? 'Все ' + total + ' ' + A.plural(total, 'тема', 'темы', 'тем') + ' пройдены — отличная работа!'
        : 'Пройдено ' + count + ' из ' + total + ' ' + A.plural(total, 'тема', 'темы', 'тем');
    }
    if (progressBar) progressBar.style.width = Math.round((count / total) * 100) + '%';
    if (resetProgress) resetProgress.hidden = count === 0;

    if (continueBtn) {
      const target = firstOpen || items[0].card;
      const num = (target.querySelector('.num') || {}).textContent || '';
      const title = (target.querySelector('b') || {}).textContent || '';
      const numText = num.replace(/\D+/g, '');
      const suffix = numText ? ' — ' + title : '';
      if (count === 0) {
        continueBtn.innerHTML = 'Начать с темы ' + numText + suffix + arrow();
      } else if (firstOpen) {
        continueBtn.innerHTML = 'Продолжить: тема ' + numText + suffix + arrow();
      } else {
        continueBtn.innerHTML = 'Повторить с темы 01' + arrow();
      }
      const href = firstOpen ? firstOpen.getAttribute('href') : items[0].card.getAttribute('href');
      continueBtn.setAttribute('href', href);
    }
  }

  if (resetProgress) {
    resetProgress.addEventListener('click', () => {
      A.writeDone({});
      refreshProgress();
      A.toast('Прогресс сброшен — можно начать заново.');
    });
  }

  window.addEventListener('pageshow', refreshProgress);
  window.addEventListener('storage', (e) => {
    if (e.key === 'jsabout-done' || e.key === null) refreshProgress();
  });

  apply();
  refreshProgress();
})();
