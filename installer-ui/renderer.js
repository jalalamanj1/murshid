const api = window.setup;

const pages = [...document.querySelectorAll('.page')];
const steps = [...document.querySelectorAll('.step')];
const pathInput = document.getElementById('install-path');
const progressFill = document.getElementById('progress-fill');
const progressPercent = document.getElementById('progress-percent');
const progressText = document.getElementById('progress-text');

let current = 0;
let installedPath = '';

function setPage(index) {
  current = index;
  pages.forEach((page, i) => page.classList.toggle('active', i === index));
  steps.forEach((step, i) => {
    step.classList.toggle('active', i === index);
    step.classList.toggle('done', i < index);
  });
}

function setProgress(percent, text) {
  progressFill.style.width = `${percent}%`;
  progressPercent.textContent = `${Math.round(percent)}%`;
  if (text) progressText.textContent = text;
}

async function boot() {
  const defaults = await api.defaults();
  pathInput.value = defaults.path;
  document.getElementById('side-version').textContent = defaults.version;
}

document.getElementById('start').addEventListener('click', () => setPage(1));
document.getElementById('back').addEventListener('click', () => setPage(0));
document.getElementById('cancel-welcome').addEventListener('click', () => api.close());
document.getElementById('browse').addEventListener('click', async () => {
  const folder = await api.pickFolder();
  if (folder) pathInput.value = folder;
});
document.getElementById('eula').addEventListener('click', () => api.openEula());
document.getElementById('minimize').addEventListener('click', () => api.minimize());
document.getElementById('close').addEventListener('click', () => api.close());

api.onStatus((payload) => {
  if (payload.stage === 'installing') setProgress(payload.percent, payload.text);
  if (payload.stage === 'done') setProgress(100, payload.text);
});

document.getElementById('install').addEventListener('click', async () => {
  const error = document.getElementById('options-error');
  error.textContent = '';

  if (!document.getElementById('license').checked) {
    error.textContent = 'يجب الموافقة على اتفاقية الترخيص للمتابعة.';
    return;
  }
  const path = pathInput.value.trim();
  if (!path) {
    error.textContent = 'اختر مجلد التثبيت أولاً.';
    return;
  }

  setPage(2);
  setProgress(4, 'جارٍ تجهيز الملفات…');

  const result = await api.install({
    path,
    desktopShortcut: document.getElementById('desktop').checked,
    startMenuShortcut: document.getElementById('startmenu').checked,
    launchAfter: document.getElementById('launch').checked,
  });

  if (!result.ok) {
    setPage(1);
    error.textContent = result.error || 'تعذر إكمال التثبيت.';
    return;
  }

  installedPath = result.path;
  setProgress(100, 'اكتمل التثبيت.');
  setPage(3);
});

document.getElementById('finish').addEventListener('click', async () => {
  if (document.getElementById('finish-launch').checked && installedPath) {
    // The main process already launches when the option was selected before install.
    // If the user only checks it now, ask Windows to open the installed app.
    await api.launch?.(installedPath);
  }
  api.close();
});

void boot();
