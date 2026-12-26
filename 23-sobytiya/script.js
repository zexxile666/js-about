'use strict';

// ================= ДАННЫЕ И ССЫЛКИ =================
const boxes = {
  outer: document.querySelector('#evOuter'),
  middle: document.querySelector('#evMiddle'),
  inner: document.querySelector('#evInner'),
};
const eventLog = document.querySelector('#eventLog');
const phaseChips = document.querySelector('#phaseChips');
const stopToggle = document.querySelector('#stopToggle');
const onceBtn = document.querySelector('#onceBtn');
const onceHint = document.querySelector('#onceHint');
const customBtn = document.querySelector('#customBtn');
const eventStage = document.querySelector('.event-stage');

// Текущая фаза: 'bubble' (по умолчанию) или 'capture'
let phaseMode = 'bubble';

// Названия фаз из спецификации DOM
const PHASE_NAMES = {
  1: 'CAPTURING_PHASE',
  2: 'AT_TARGET',
  3: 'BUBBLING_PHASE',
};

// ================= ЛОГ =================
// kind: capture | bubble | target | stop | custom | once | hint
function addLog(text, kind, badgeText) {
  const item = document.createElement('div');
  item.className = 'log-item ' + kind;

  const badge = document.createElement('span');
  badge.className = 'ev-badge';
  badge.textContent = badgeText || kind;

  const message = document.createElement('span');
  message.textContent = text;

  item.append(badge, message);
  eventLog.append(item);
  eventLog.scrollTop = eventLog.scrollHeight;
}

// ================= ОБРАБОТЧИК ДЛЯ КАЖДОГО БЛОКА =================
// Фабрика: одна и та же логика для outer, middle и inner
function makeHandler(phase) {
  return (event) => {
    // В демо одновременно активна только одна фаза:
    // обработчики другой фазы просто игнорируют событие
    if (phase !== phaseMode) return;

    const box = event.currentTarget;
    const targetBox = event.target.closest('.ev-box');

    // eventPhase: 1 — погружение, 2 — цель, 3 — всплытие
    const phaseName = PHASE_NAMES[event.eventPhase] || String(event.eventPhase);
    const badge = event.eventPhase === 2 ? 'target' : phase;
    const kind = event.eventPhase === 2 ? 'target' : phase;

    addLog(
      phaseName + ' · currentTarget = ' + box.dataset.name +
      ' · target = ' + targetBox.dataset.name,
      kind,
      badge + ' · phase ' + event.eventPhase
    );

    // stopPropagation() вызываем только один раз — на первом сработавшем обработчике.
    // Свойство __demoStopped хранится в самом объекте события этого клика.
    if (stopToggle.checked && !event.__demoStopped) {
      event.__demoStopped = true;
      event.stopPropagation();
      addLog(
        'event.stopPropagation() — путь события оборван, следующие обработчики не вызовутся.',
        'stop',
        'stop'
      );
    }
  };
}

// Вешаем на каждый блок ДВА обработчика: на всплытие и на погружение.
// Третий аргумент true === { capture: true }.
Object.values(boxes).forEach((box) => {
  box.addEventListener('click', makeHandler('bubble'), false);
  box.addEventListener('click', makeHandler('capture'), true);
});

// Очищаем лог в самом начале каждого клика по сцене.
// Этот обработчик на фазе погружения срабатывает раньше остальных.
boxes.outer.addEventListener('click', () => {
  eventLog.innerHTML = '';
}, true);

// ================= ПЕРЕКЛЮЧЕНИЕ ФАЗЫ =================
phaseChips.addEventListener('click', (event) => {
  const chip = event.target.closest('.chip');
  if (!chip) return;

  phaseMode = chip.dataset.phase;

  phaseChips.querySelectorAll('.chip').forEach((button) => {
    button.classList.toggle('active', button === chip);
  });

  eventLog.innerHTML = '';
  addLog(
    phaseMode === 'bubble'
      ? 'Фаза всплытия: кликни по блоку — обработчики пойдут от inner к outer.'
      : 'Фаза погружения: кликни по блоку — обработчики пойдут от outer к inner.',
    'hint'
  );
});

// ================= ОПЦИЯ { once: true } =================
onceBtn.addEventListener('click', () => {
  addLog(
    'Обработчик кнопки с { once: true } сработал и автоматически удалён.',
    'once',
    'once'
  );
  onceBtn.disabled = true;
  onceBtn.textContent = 'once уже сработал — обработчик удалён';
  onceHint.textContent = 'Повторный клик ничего не сделает: addEventListener сам снял обработчик после первого вызова.';
}, { once: true });

// ================= CUSTOMEVENT =================
// Слушаем собственное событие на контейнере: оно всплывёт сюда от кнопки
eventStage.addEventListener('demo:ping', (event) => {
  addLog(
    'CustomEvent «' + event.type + '» всплыл до .event-stage. ' +
    'detail.from = "' + event.detail.from + '"',
    'custom',
    'custom'
  );
});

customBtn.addEventListener('click', () => {
  // Создаём событие с данными в detail и отправляем его из кнопки
  customBtn.dispatchEvent(new CustomEvent('demo:ping', {
    bubbles: true,
    detail: { from: 'customBtn', at: '23-sobytiya' },
  }));
});

// ================= СТАРТОВАЯ ПОДСКАЗКА =================
addLog(
  'Кликни по outer, middle или inner. Активна фаза «всплытие» — событие пойдёт от цели вверх.',
  'hint'
);
