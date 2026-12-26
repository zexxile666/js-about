'use strict';
/* ============================================================
   Песочница JS-about: редактор с подсветкой синтаксиса,
   запуск кода в изолированном iframe, консоль и предпросмотр.
   ============================================================ */
(function () {
  const A = window.JSAbout || {};
  const $ = (sel, root) => (root || document).querySelector(sel);
  const EXAMPLES = Array.isArray(window.PG_EXAMPLES) ? window.PG_EXAMPLES : [];

  let frame = $('#pgFrame');
  const ta = $('#pgCode');
  const hl = $('#pgHighlight');
  const hlCode = hl ? hl.querySelector('code') : null;
  const gutterInner = $('#pgGutterInner');
  const editor = $('#pgEditor');
  const frameEmpty = $('#pgFrameEmpty');
  const consoleEl = $('#pgConsole');
  const statusEl = $('#pgStatus');
  const exampleSelect = $('#pgExample');
  const autoChk = $('#pgAuto');
  const runBtn = $('#pgRun');
  const resetBtn = $('#pgReset');
  const shareBtn = $('#pgShare');
  const clearBtn = $('#pgClear');
  if (!ta || !hlCode || !frame || !consoleEl) return;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Подсветка синтаксиса ---------- */
  const TOKEN_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(const|let|var|function|return|if|else|for|while|do|switch|case|default|break|continue|new|class|extends|super|this|typeof|instanceof|in|of|try|catch|finally|throw|async|await|yield|import|export|from|delete|void|static|get|set)\b|\b(true|false|null|undefined|NaN|Infinity)\b|\b(\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?)\b|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)/g;
  const CLS = ['', 'tok-com', 'tok-str', 'tok-kw', 'tok-const', 'tok-num', 'tok-fn', ''];

  function escapeHtml(s) {
    return s.replace(/[&<>]/g, (c) => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : '&gt;'));
  }

  function highlight(code) {
    let out = '';
    let last = 0;
    TOKEN_RE.lastIndex = 0;
    let m;
    while ((m = TOKEN_RE.exec(code)) !== null) {
      if (m.index > last) out += escapeHtml(code.slice(last, m.index));
      let gi = 1;
      while (gi <= 7 && m[gi] === undefined) gi++;
      const cls = CLS[gi];
      const text = escapeHtml(m[0]);
      out += cls ? '<span class="' + cls + '">' + text + '</span>' : text;
      last = m.index + m[0].length;
      if (m[0].length === 0) TOKEN_RE.lastIndex++;
    }
    out += escapeHtml(code.slice(last));
    return out;
  }

  /* ---------- Нумерация строк ---------- */
  let lastLines = -1;
  let lastErr = null;
  let errorLine = null;

  function syncGutter() {
    const lines = ta.value.split('\n').length;
    if (lines === lastLines && errorLine === lastErr) return;
    lastLines = lines;
    lastErr = errorLine;
    let html = '';
    for (let i = 1; i <= lines; i++) {
      html += '<span class="pg-ln' + (i === errorLine ? ' is-error' : '') + '">' + i + '</span>';
    }
    gutterInner.innerHTML = html;
  }

  function syncHighlight() {
    /* Добавляем завершающий перевод строки: иначе <pre> не рисует последнюю пустую
       строку, и при прокрутке вниз подсветка отставала бы от textarea на строку. */
    hlCode.innerHTML = highlight(ta.value) + '\n';
    hl.scrollTop = ta.scrollTop;
    hl.scrollLeft = ta.scrollLeft;
  }

  function syncHighlightScroll() {
    hl.scrollTop = ta.scrollTop;
    hl.scrollLeft = ta.scrollLeft;
  }

  function syncGutterScroll() {
    gutterInner.style.transform = 'translateY(' + (-ta.scrollTop) + 'px)';
  }

  /* ---------- Автозапуск ---------- */
  let autoTimer = 0;

  function onInput() {
    errorLine = null;
    syncHighlight();
    syncGutter();
    if (autoChk && autoChk.checked) {
      clearTimeout(autoTimer);
      autoTimer = setTimeout(run, 900);
    }
  }

  /* ---------- Ввод кода: Tab, Shift+Tab, Enter с автоотступом ---------- */
  function insertText(text) {
    let ok = false;
    try { ok = document.execCommand('insertText', false, text); } catch (e) { ok = false; }
    if (!ok) {
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      ta.setRangeText(text, start, end, 'end');
    }
    onInput();
  }

  function dedent() {
    const start = ta.selectionStart;
    const lineStart = ta.value.lastIndexOf('\n', start - 1) + 1;
    const line = ta.value.slice(lineStart);
    const m = line.match(/^[ \t]{1,2}/);
    if (!m) return;
    const remove = m[0].length;
    ta.setRangeText('', lineStart, lineStart + remove, 'preserve');
    const newStart = Math.max(lineStart, start - remove);
    const newEnd = Math.max(lineStart, ta.selectionEnd - remove);
    ta.setSelectionRange(newStart, newEnd);
    onInput();
  }

  ta.addEventListener('keydown', (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      if (e.shiftKey) dedent();
      else insertText('  ');
      return;
    }
    if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      if (ta.value.slice(start, end).includes('\n')) return; // выделено несколько строк — обычный перенос
      e.preventDefault();
      const before = ta.value.slice(0, start);
      const lineStart = before.lastIndexOf('\n') + 1;
      const line = before.slice(lineStart); // только текст до курсора в текущей строке
      const indentMatch = line.match(/^[ \t]*/);
      const indent = indentMatch ? indentMatch[0] : '';
      const trimmed = line.replace(/[ \t]+$/, '');
      const prevChar = trimmed.slice(-1);
      const nextChar = ta.value.slice(end, end + 1);
      const opened = prevChar === '{' || prevChar === '(' || prevChar === '[';
      const closing = nextChar === '}' || nextChar === ')' || nextChar === ']';
      if (opened && closing) {
        insertText('\n' + indent + '  \n' + indent);
        const pos = ta.selectionStart - (indent.length + 1);
        ta.setSelectionRange(pos, pos);
      } else if (opened) {
        insertText('\n' + indent + '  ');
      } else {
        insertText('\n' + indent);
      }
    }
  });

  ta.addEventListener('input', onInput);
  ta.addEventListener('scroll', () => {
    syncHighlightScroll();
    syncGutterScroll();
  }, { passive: true });

  /* ---------- Код, который выполняется внутри iframe ---------- */
  const BASE_CSS = [
    '*,*::before,*::after{box-sizing:border-box}',
    'body{margin:0;padding:16px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:15px;line-height:1.5;color:#1f2937;background:#fff}',
    'h1,h2,h3{line-height:1.25}',
  ].join('\n');

  const BRIDGE = String.raw`
(function () {
  var seen = new WeakSet();
  function fmt(v, depth) {
    depth = depth || 0;
    if (v === null) return 'null';
    if (v === undefined) return 'undefined';
    var t = typeof v;
    if (t === 'string') return depth === 0 ? v : "'" + v + "'";
    if (t === 'number') return Object.is(v, -0) ? '-0' : String(v);
    if (t === 'bigint') return String(v) + 'n';
    if (t === 'boolean') return String(v);
    if (t === 'symbol') return v.toString();
    if (t === 'function') return 'ƒ ' + (v.name || 'anonymous') + '()';
    if (v instanceof Error) return v.name + ': ' + v.message;
    if (typeof Node !== 'undefined' && v instanceof Node) {
      if (v.nodeType === 3) return '#text "' + v.textContent + '"';
      if (v.nodeType === 9) return '#document';
      var tag = '<' + String(v.tagName || v.nodeName).toLowerCase();
      if (v.id) tag += '#' + v.id;
      if (v.className && typeof v.className === 'string' && v.className.trim()) tag += '.' + v.className.trim().split(/\s+/).join('.');
      return tag + '>';
    }
    if (typeof Promise !== 'undefined' && v instanceof Promise) return 'Promise { <pending> }';
    if (t === 'object' && typeof v.then === 'function') return 'Thenable { … }';
    if (depth > 3) return Array.isArray(v) ? '[…]' : '{…}';
    if (seen.has(v)) return '[Circular]';
    seen.add(v);
    try {
      if (Array.isArray(v)) {
        var items = [];
        for (var i = 0; i < v.length; i++) items.push(i in v ? fmt(v[i], depth + 1) : 'empty');
        return '[' + items.join(', ') + ']';
      }
      if (v instanceof Map) {
        var mp = [];
        v.forEach(function (val, key) { mp.push(fmt(key, depth + 1) + ' => ' + fmt(val, depth + 1)); });
        return 'Map(' + v.size + ') {' + mp.join(', ') + '}';
      }
      if (v instanceof Set) {
        var sp = [];
        v.forEach(function (val) { sp.push(fmt(val, depth + 1)); });
        return 'Set(' + v.size + ') {' + sp.join(', ') + '}';
      }
      if (v instanceof Date) return isNaN(v.getTime()) ? 'Invalid Date' : v.toISOString();
      if (v instanceof RegExp) return String(v);
      var ctor = v.constructor && v.constructor !== Object && v.constructor.name ? v.constructor.name + ' ' : '';
      var keys = Object.keys(v);
      if (!keys.length) return ctor + '{}';
      var parts = keys.map(function (k) {
        var key = /^[A-Za-z_$][\w$]*$/.test(k) ? k : "'" + k + "'";
        return key + ': ' + fmt(v[k], depth + 1);
      });
      return ctor + '{ ' + parts.join(', ') + ' }';
    } catch (e) {
      return '[объект]';
    } finally {
      seen.delete(v);
    }
  }
  function textOf(args) {
    var out = [];
    for (var i = 0; i < args.length; i++) out.push(fmt(args[i], 0));
    return out.join(' ');
  }
  var seq = 0;
  function post(payload) { payload.__jsabout = true; payload.seq = seq; parent.postMessage(payload, '*'); }
  function lineOf(err) {
    var stack = err && err.stack ? String(err.stack) : '';
    var m = /user-code\.js:(\d+)/.exec(stack);
    return m ? Number(m[1]) : null;
  }
  function fail(err) {
    var name = (err && err.name) || 'Error';
    var msg = (err && err.message) || String(err);
    post({ type: 'log', level: 'error', text: name + ': ' + msg, line: lineOf(err), fatal: true });
  }
  ['log', 'info', 'warn', 'error', 'debug'].forEach(function (level) {
    var orig = console[level];
    console[level] = function () {
      post({ type: 'log', level: level === 'debug' ? 'log' : level, text: textOf(arguments) });
      if (orig) { try { orig.apply(console, arguments); } catch (e) {} }
    };
  });
  console.dir = console.log;
  console.table = function (data) { post({ type: 'log', level: 'log', text: fmt(data, 0) }); };
  console.clear = function () { post({ type: 'log', level: 'clear', text: '' }); };
  window.alert = function (m) { post({ type: 'log', level: 'warn', text: 'alert: ' + fmt(m, 0) }); };
  window.prompt = function (m) { post({ type: 'log', level: 'warn', text: 'prompt в песочнице недоступен: ' + fmt(m, 0) }); return null; };
  window.confirm = function (m) { post({ type: 'log', level: 'warn', text: 'confirm в песочнице недоступен: ' + fmt(m, 0) }); return false; };

  window.addEventListener('error', function (e) {
    if (e && e.error) fail(e.error);
    else post({ type: 'log', level: 'error', text: 'Error: ' + (e && e.message ? e.message : 'неизвестная ошибка'), fatal: true });
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    if (r instanceof Error) fail(r);
    else post({ type: 'log', level: 'error', text: 'Unhandled promise rejection: ' + fmt(r, 0), fatal: true });
  });

  function hasContent() {
    var app = document.getElementById('app');
    if (app && (app.children.length > 0 || app.textContent.trim())) return true;
    var nodes = document.body.childNodes;
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.nodeType === 3) { if (n.nodeValue.trim()) return true; }
      else if (n.nodeType === 1) {
        var tag = n.tagName;
        if (n === app || tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK' || tag === 'TEMPLATE') continue;
        return true;
      }
    }
    return false;
  }
  var lastHas = false;
  var domScheduled = false;
  function postDom(force) {
    var now = hasContent();
    if (force || now !== lastHas) { lastHas = now; post({ type: 'dom', hasContent: now }); }
  }
  new MutationObserver(function () {
    if (domScheduled) return;
    domScheduled = true;
    setTimeout(function () { domScheduled = false; postDom(false); }, 0);
  }).observe(document.body, { childList: true, subtree: true, characterData: true });

  window.__run = function (code, runId) {
    seq = runId;
    lastHas = false;
    try {
      var result = (0, eval)(code + '\n//# sourceURL=user-code.js');
      if (result !== undefined) {
        if (result && typeof result.then === 'function') {
          result.then(function (value) {
            if (value !== undefined) post({ type: 'log', level: 'result', text: fmt(value, 0) });
            post({ type: 'done' });
          }, function (err) {
            fail(err);
            post({ type: 'done' });
          });
          postDom(true);
          return;
        }
        post({ type: 'log', level: 'result', text: fmt(result, 0) });
      }
    } catch (err) {
      fail(err);
    }
    postDom(true);
    post({ type: 'done' });
  };
})();
`;

  const PREFIX = { log: '›', info: 'ℹ', warn: '⚠', error: '✕', result: '←' };

  function safeJson(value) {
    return JSON.stringify(value)
      .replace(/</g, '\\u003c')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  /* ---------- Состояние запуска ---------- */
  let runSeq = 0;
  let runStarted = 0;
  let runHadError = false;
  let runHadOutput = false;
  let runHadDom = false;
  let activeFrame = null;

  function setStatus(text, kind) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.className = 'pg-status' + (kind ? ' is-' + kind : '');
  }

  function setFrameEmpty(show, text) {
    if (!frameEmpty) return;
    if (text) frameEmpty.textContent = text;
    frameEmpty.hidden = !show;
  }

  function addConsoleLine(level, text, line) {
    const row = document.createElement('div');
    row.className = 'con-line con-' + level;
    const mark = document.createElement('span');
    mark.className = 'con-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = PREFIX[level] || '›';
    const body = document.createElement('span');
    body.className = 'con-text';
    body.textContent = text;
    if (line) {
      const badge = document.createElement('span');
      badge.className = 'con-line-no';
      badge.textContent = 'строка ' + line;
      body.appendChild(badge);
    }
    row.append(mark, body);
    consoleEl.appendChild(row);
    consoleEl.scrollTop = consoleEl.scrollHeight;
  }

  window.addEventListener('message', (event) => {
    if (!activeFrame || event.source !== activeFrame) return;
    const d = event.data;
    if (!d || d.__jsabout !== true || d.seq !== runSeq) return;

    if (d.type === 'dom') {
      if (d.hasContent) {
        runHadDom = true;
        setFrameEmpty(false);
      } else if (!runHadDom) {
        setFrameEmpty(true, 'Код не меняет страницу — его результат в консоли →');
      }
      return;
    }
    if (d.type === 'done') {
      const ms = Math.max(1, Math.round(performance.now() - runStarted));
      setStatus(runHadError ? 'Ошибка · ' + ms + ' мс' : 'Готово · ' + ms + ' мс', runHadError ? 'err' : 'ok');
      if (!runHadError && !runHadOutput && !runHadDom) {
        addConsoleLine('info', 'Код выполнен, но ничего не вывел в консоль и не изменил страницу. Добавь console.log(…) или поработай с DOM.');
        runHadOutput = true;
      }
      return;
    }
    if (d.type === 'log') {
      if (d.level === 'clear') { consoleEl.innerHTML = ''; return; }
      const level = PREFIX[d.level] ? d.level : 'log';
      addConsoleLine(level, String(d.text == null ? '' : d.text), d.line || 0);
      runHadOutput = true;
      if (level === 'error' && d.fatal) {
        runHadError = true;
        setStatus('Ошибка', 'err');
        if (d.line) {
          errorLine = d.line;
          syncGutter();
          /* Если строка с ошибкой за пределами видимой области — прокручиваем к ней редактор. */
          const cs = getComputedStyle(ta);
          const lh = parseFloat(cs.lineHeight) || 22;
          const pt = parseFloat(cs.paddingTop) || 14;
          const y = pt + (d.line - 1) * lh;
          if (y < ta.scrollTop + lh * 0.5 || y + lh > ta.scrollTop + ta.clientHeight - lh * 0.5) {
            ta.scrollTop = Math.max(0, y - ta.clientHeight / 2 + lh / 2);
            syncHighlightScroll();
            syncGutterScroll();
          }
        }
      }
    }
  });

  /* ---------- Запуск ---------- */
  function run() {
    clearTimeout(autoTimer);
    runSeq++;
    const seq = runSeq;
    runStarted = performance.now();
    runHadError = false;
    runHadOutput = false;
    runHadDom = false;
    errorLine = null;
    syncGutter();
    consoleEl.innerHTML = '';
    setStatus('Выполняется…', 'run');
    setFrameEmpty(false);

    const code = ta.value;
    const script = BRIDGE + '\nwindow.__run(' + safeJson(code) + ', ' + seq + ');';
    const srcdoc = '<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>' + BASE_CSS +
      '</style></head><body><div id="app"></div><scr' + 'ipt>' + script + '</scr' + 'ipt></body></html>';

    const newFrame = document.createElement('iframe');
    newFrame.id = 'pgFrame';
    newFrame.title = 'Предпросмотр результата';
    newFrame.setAttribute('sandbox', 'allow-scripts');
    newFrame.setAttribute('srcdoc', srcdoc);
    frame.replaceWith(newFrame);
    frame = newFrame;
    activeFrame = newFrame.contentWindow;
  }

  /* ---------- Примеры ---------- */
  let currentExampleId = EXAMPLES[0] ? EXAMPLES[0].id : 'custom';
  const shareDefault = shareBtn ? shareBtn.textContent : '';

  function setCode(code) {
    ta.value = code;
    errorLine = null;
    ta.scrollTop = 0;
    ta.scrollLeft = 0;
    syncHighlight();
    syncHighlightScroll();
    syncGutter();
    syncGutterScroll();
  }

  function clearHash() {
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
  }

  function loadExample(id) {
    const ex = EXAMPLES.find((item) => item.id === id);
    if (!ex) return false;
    exampleSelect.value = ex.id;
    currentExampleId = ex.id;
    setCode(ex.code);
    return true;
  }

  function loadFromHash() {
    const h = location.hash || '';
    if (h.indexOf('#code=') !== 0) return false;
    let code = '';
    try { code = decodeURIComponent(h.slice(6)); } catch (e) { return false; }
    if (!code) return false;
    setCode(code);
    const match = EXAMPLES.find((item) => item.code === code);
    exampleSelect.value = match ? match.id : 'custom';
    if (match) currentExampleId = match.id;
    return true;
  }

  EXAMPLES.forEach((ex) => {
    const opt = document.createElement('option');
    opt.value = ex.id;
    opt.textContent = ex.title;
    exampleSelect.appendChild(opt);
  });
  const customOpt = document.createElement('option');
  customOpt.value = 'custom';
  customOpt.textContent = '✎ Свой код';
  exampleSelect.appendChild(customOpt);

  if (autoChk) {
    try { autoChk.checked = localStorage.getItem('jsabout-pg-auto') === '1'; } catch (e) { /* ignore */ }
    autoChk.addEventListener('change', () => {
      try { localStorage.setItem('jsabout-pg-auto', autoChk.checked ? '1' : '0'); } catch (e) { /* ignore */ }
      if (autoChk.checked) run();
    });
  }

  if (runBtn) runBtn.addEventListener('click', run);
  if (clearBtn) clearBtn.addEventListener('click', () => { consoleEl.innerHTML = ''; });

  if (exampleSelect) {
    exampleSelect.addEventListener('change', () => {
      const id = exampleSelect.value;
      if (id === 'custom') return;
      if (!loadExample(id)) return;
      clearHash();
      run();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      let id = exampleSelect.value;
      if (id === 'custom' || !EXAMPLES.some((item) => item.id === id)) {
        id = EXAMPLES.some((item) => item.id === currentExampleId) ? currentExampleId : (EXAMPLES[0] ? EXAMPLES[0].id : '');
      }
      if (!loadExample(id)) return;
      clearHash();
      run();
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const hash = '#code=' + encodeURIComponent(ta.value);
      try { history.replaceState(null, '', hash); } catch (e) { location.hash = hash; }
      const ok = A.copy ? await A.copy(location.href) : false;
      if (A.toast) {
        A.toast(ok
          ? 'Ссылка с кодом скопирована в буфер обмена'
          : 'Ссылка с кодом уже в адресной строке — скопируй её оттуда');
      }
      clearTimeout(shareBtn._t);
      shareBtn.classList.add('copied');
      shareBtn.textContent = '✓ Ссылка готова';
      shareBtn._t = setTimeout(() => {
        shareBtn.classList.remove('copied');
        shareBtn.textContent = shareDefault;
      }, 1800);
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      run();
    }
  });

  /* ---------- Старт ---------- */
  let started = false;
  if (loadFromHash()) {
    started = true;
  } else {
    const first = EXAMPLES[0];
    if (first) {
      exampleSelect.value = first.id;
      currentExampleId = first.id;
      setCode(first.code);
      started = true;
    } else {
      setCode('// Напиши свой код здесь\nconsole.log("Привет!");\n');
    }
  }
  if (!started) exampleSelect.value = 'custom';
  run();
  if (!reduceMotion) ta.focus({ preventScroll: true });
})();
