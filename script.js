const duration = { focus: 25*60, short: 5*60, long: 15*60 };
const byId = id => document.getElementById(id);
const intention = byId('intention');
const full = byId('fullscreen');
const toggle = byId('toggle');
const status = byId('status');
const modes = [...document.querySelectorAll('[data-mode]')];
let mode = 'focus';
let left = duration[mode] * 1000;
let deadline = 0;
let growthStage = 0;
let statusKey = "";

const plants = {
  "monstera": {
    "stages": [
      "assets/plantas/monstera/broto.webp",
      "assets/plantas/monstera/jovem.webp",
      "assets/plantas/monstera/adulta.webp"
    ]
  },
  "sansevieria": {
    "stages": [
      "assets/plantas/sansevieria/broto.webp",
      "assets/plantas/sansevieria/jovem.webp",
      "assets/plantas/sansevieria/adulta.webp"
    ]
  }
};
const stages = ['sprout', 'young', 'mature'];
const frames = [...document.querySelectorAll('.plant-frame')];
const plantSelect = byId('plant');
const backgroundSelect = byId('background');
const timerVisibility = byId('timer-visibility');
const timerPanel = byId('timer-panel');
const settings = byId('settings');

function readPreference(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function savePreference(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

const translations = {
  "pt-BR": {
    "fullscreen": "Foco absoluto",
    "goals": "Metas da sessão",
    "settings": "Configurações",
    "close": "Fechar",
    "background": "Fundo",
    "plant": "Planta",
    "focus": "Foco",
    "short": "Pausa curta",
    "long": "Pausa longa",
    "jade": "Jade",
    "dawn": "Terracota",
    "mist": "Névoa azul",
    "monstera": "Costela-de-adão",
    "sansevieria": "Espada-de-são-jorge",
    "intention": "O que está te dando foco hoje?",
    "closeGoals": "Fechar metas",
    "newGoal": "Nova meta da sessão",
    "goalPlaceholder": "Adicione uma meta de estudo…",
    "addGoal": "Adicionar meta",
    "timer": "Timer Pomodoro",
    "sessionType": "Tipo de sessão",
    "reset": "Reiniciar timer",
    "progress": "Progresso da sessão",
    "language": "Idioma",
    "exitFullscreen": "Sair do foco absoluto",
    "sprout": "Broto",
    "young": "Planta jovem",
    "mature": "Planta adulta",
    "showTimer": "Mostrar timer",
    "hideTimer": "Esconder timer",
    "completed": "concluídas",
    "of": "de",
    "removeGoal": "Remover meta",
    "pause": "Pausar",
    "resume": "Retomar",
    "start": "Iniciar",
    "focusDone": "Sessão concluída. Hora de uma pausa.",
    "breakDone": "Pausa concluída. Tudo pronto para voltar ao foco.",
    "fullscreenError": "Para abrir em tela cheia, pressione F11 no Windows."
  },
  "en": {
    "fullscreen": "Deep focus",
    "goals": "Session goals",
    "settings": "Settings",
    "close": "Close",
    "background": "Background",
    "plant": "Plant",
    "focus": "Focus",
    "short": "Short break",
    "long": "Long break",
    "jade": "Jade",
    "dawn": "Terracotta",
    "mist": "Blue mist",
    "monstera": "Monstera",
    "sansevieria": "Snake plant",
    "intention": "What are you focusing on today?",
    "closeGoals": "Close goals",
    "newGoal": "New session goal",
    "goalPlaceholder": "Add a study goal…",
    "addGoal": "Add goal",
    "timer": "Pomodoro timer",
    "sessionType": "Session type",
    "reset": "Reset timer",
    "progress": "Session progress",
    "language": "Language",
    "exitFullscreen": "Exit deep focus",
    "sprout": "Sprout",
    "young": "Young plant",
    "mature": "Mature plant",
    "showTimer": "Show timer",
    "hideTimer": "Hide timer",
    "completed": "completed",
    "of": "of",
    "removeGoal": "Remove goal",
    "pause": "Pause",
    "resume": "Resume",
    "start": "Start",
    "focusDone": "Focus session complete. Time for a break.",
    "breakDone": "Break complete. Ready to focus again.",
    "fullscreenError": "Press F11 on Windows to enter full screen."
  }
};
const languageSelect = byId('language');
let language = readPreference('estufa-language') === 'en' ? 'en' : 'pt-BR';
const t = key => translations[language][key];

function setStatus(key = '') {
  statusKey = key;
  status.textContent = key ? t(key) : '';
}

function updateFullscreenLabel() {
  full.querySelector('[data-i18n]').textContent = t(document.fullscreenElement ? 'exitFullscreen' : 'fullscreen');
}

function applyPlant() {
  const plant = plants[plantSelect.value];
  byId('plant-name').textContent = t(plantSelect.value);
  frames.forEach((frame, index) => { frame.src = plant.stages[index]; });
}

function applyBackground() {
  document.body.dataset.background = backgroundSelect.value;
  const background = getComputedStyle(document.body).getPropertyValue('--ink').trim();
  document.querySelector('meta[name="theme-color"]').content = background;
}

function setGrowthStage(stage) {
  growthStage = stage;
  byId('stage-label').textContent = t(stages[stage]);
  frames.forEach((frame, index) => frame.toggleAttribute('data-visible', index === stage));
}

const savedPlant = readPreference('estufa-plant');
if (Object.hasOwn(plants, savedPlant)) plantSelect.value = savedPlant;
const savedBackground = readPreference('estufa-background');
if (['jade', 'dawn', 'mist'].includes(savedBackground)) backgroundSelect.value = savedBackground;
applyPlant();
applyBackground();
setGrowthStage(0);

plantSelect.addEventListener('change', () => {
  applyPlant();
  savePreference('estufa-plant', plantSelect.value);
});
backgroundSelect.addEventListener('change', () => {
  applyBackground();
  savePreference('estufa-background', backgroundSelect.value);
});
let timerHidden = readPreference('estufa-timer-hidden') === 'true';
let timerFade;

function setTimerHidden(hidden, animate = false) {
  const opacity = Number(getComputedStyle(timerPanel).opacity);
  timerFade?.cancel();
  timerFade = undefined;
  timerHidden = hidden;
  timerVisibility.setAttribute('aria-expanded', String(!hidden));
  timerVisibility.textContent = t(hidden ? 'showTimer' : 'hideTimer');
  timerPanel.inert = hidden;

  if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches || !timerPanel.animate) {
    timerPanel.toggleAttribute('data-concealed', hidden);
    return;
  }

  timerPanel.removeAttribute('data-concealed');
  const fade = timerPanel.animate(
    [{ opacity }, { opacity: hidden ? 0 : 1 }],
    { duration: 220, easing: 'ease-in-out', fill: 'forwards' }
  );
  timerFade = fade;
  fade.onfinish = () => {
    if (timerFade !== fade) return;
    timerPanel.toggleAttribute('data-concealed', hidden);
    timerFade = undefined;
    fade.cancel();
  };
}

setTimerHidden(timerHidden);
timerVisibility.addEventListener('click', () => {
  setTimerHidden(!timerHidden, true);
  savePreference('estufa-timer-hidden', String(timerHidden));
});
byId('open-settings').addEventListener('click', () => settings.showModal());
byId('close-settings').addEventListener('click', () => settings.close());


const goalsTrigger = byId('goals-trigger');
const goalsPanel = byId('goals-panel');
const goalInput = byId('goal-input');
const goalList = byId('goal-list');
let goals = [];

try {
  const savedGoals = JSON.parse(readPreference('estufa-goals') ?? '[]');
  if (Array.isArray(savedGoals)) {
    goals = savedGoals.filter(goal => typeof goal?.text === 'string' && typeof goal.done === 'boolean');
  }
} catch {}

function updateGoalCount() {
  const completed = goals.filter(goal => goal.done).length;
  const count = completed + '/' + goals.length;
  byId('goals-count').textContent = count;
  byId('goals-summary').textContent = count + ' ' + t('completed');
  goalsTrigger.setAttribute('aria-label', `${t('goals')}, ${completed} ${t('of')} ${goals.length} ${t('completed')}`);
}

function saveGoals() {
  savePreference('estufa-goals', JSON.stringify(goals));
  updateGoalCount();
}

function appendGoal(goal) {
  const item = document.createElement('li');
  item.className = 'goal-item';
  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = goal.done;
  const text = document.createElement('span');
  text.textContent = goal.text;
  checkbox.addEventListener('change', () => {
    goal.done = checkbox.checked;
    saveGoals();
  });
  label.append(checkbox, text);
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'goal-icon';
  remove.textContent = '×';
  remove.dataset.goalText = goal.text;
  remove.setAttribute('aria-label', t('removeGoal') + ': ' + goal.text);
  remove.addEventListener('click', () => {
    goals = goals.filter(entry => entry !== goal);
    item.remove();
    saveGoals();
    goalInput.focus();
  });
  item.append(label, remove);
  goalList.append(item);
}

function setGoalsOpen(open) {
  goalsPanel.hidden = !open;
  goalsTrigger.setAttribute('aria-expanded', String(open));
  if (open) goalInput.focus();
  else goalsTrigger.focus();
}

goals.forEach(appendGoal);
updateGoalCount();
goalsTrigger.addEventListener('click', () => setGoalsOpen(goalsPanel.hidden));
byId('close-goals').addEventListener('click', () => setGoalsOpen(false));
byId('focus-tools').addEventListener('keydown', event => {
  if (event.key === 'Escape' && !goalsPanel.hidden) {
    event.preventDefault();
    setGoalsOpen(false);
  }
});
function addGoal() {
  const text = goalInput.value.trim();
  if (!text) return;
  const goal = { text, done: false };
  goals.push(goal);
  appendGoal(goal);
  saveGoals();
  goalInput.value = '';
  goalInput.focus();
}

byId('add-goal').addEventListener('click', addGoal);
goalInput.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault();
    addGoal();
  }
});

try { intention.value = localStorage.getItem('estufa-intention') ?? ''; } catch {}
intention.addEventListener('input', () => {
  try { localStorage.setItem('estufa-intention', intention.value); } catch {}
});
intention.addEventListener('keydown', event => { if (event.key === 'Enter') intention.blur(); });

function render() {
  const seconds = Math.ceil(left / 1000);
  const minutesText = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secondsText = String(seconds % 60).padStart(2, '0');
  byId('clock').textContent = minutesText + ':' + secondsText;
  const progress = 1 - left / (duration[mode] * 1000);
  byId('progress').value = progress;
  if (mode === 'focus') {
    const stage = left === 0 ? 2 : Number(progress >= 0.45);
    if (stage !== growthStage) setGrowthStage(stage);
  }
  toggle.textContent = t(deadline ? 'pause' : left > 0 && left < duration[mode] * 1000 ? 'resume' : 'start');
}

function tick() {
  if (!deadline) return;
  left = Math.max(0, deadline - performance.now());
  if (left === 0) {
    deadline = 0;
    setStatus(mode === 'focus' ? 'focusDone' : 'breakDone');
  }
  render();
}

function reset() {
  deadline = 0;
  left = duration[mode] * 1000;
  setStatus();
  render();
}

toggle.addEventListener('click', () => {
  if (deadline) {
    tick();
    deadline = 0;
  } else {
    if (!left) reset();
    setStatus();
    deadline = performance.now() + left;
  }
  render();
});
byId('reset').addEventListener('click', reset);
for (const button of modes) {
  button.addEventListener('click', () => {
    if (mode === button.dataset.mode) return;
    mode = button.dataset.mode;
    modes.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    reset();
  });
}
setInterval(tick, 150);
document.addEventListener('visibilitychange', tick);

full.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    setStatus('fullscreenError');
  }
});
document.addEventListener('fullscreenchange', () => {
  const active = Boolean(document.fullscreenElement);
  document.body.classList.toggle('absolute', active);
  updateFullscreenLabel();
});


function applyLanguage() {
  document.documentElement.lang = language;
  languageSelect.value = language;
  for (const node of document.querySelectorAll('[data-i18n]')) {
    node.textContent = t(node.dataset.i18n);
  }
  for (const attribute of ['aria-label', 'placeholder', 'title']) {
    for (const node of document.querySelectorAll(`[data-i18n-${attribute}]`)) {
      node.setAttribute(attribute, t(node.getAttribute(`data-i18n-${attribute}`)));
    }
  }
  for (const button of goalList.querySelectorAll('[data-goal-text]')) {
    button.setAttribute('aria-label', t('removeGoal') + ': ' + button.dataset.goalText);
  }
  byId('plant-name').textContent = t(plantSelect.value);
  byId('stage-label').textContent = t(stages[growthStage]);
  timerVisibility.textContent = t(timerHidden ? 'showTimer' : 'hideTimer');
  updateGoalCount();
  updateFullscreenLabel();
  setStatus(statusKey);
  render();
}

languageSelect.addEventListener('change', () => {
  language = languageSelect.value;
  savePreference('estufa-language', language);
  applyLanguage();
});
applyLanguage();
