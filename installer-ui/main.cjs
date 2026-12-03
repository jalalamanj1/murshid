const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

app.disableHardwareAcceleration();

let mainWindow = null;
let installing = false;

const APP_NAME = 'مرشد';
const ENGINE_NAME = 'murshid-2.2.3-win-x64.exe';

function enginePath() {
  if (app.isPackaged) return path.join(process.resourcesPath, 'engine.exe');
  return path.join(__dirname, 'engine.exe');
}

function defaultInstallPath() {
  const base = process.env.LOCALAPPDATA || app.getPath('appData');
  return path.join(base, 'Programs', APP_NAME);
}

function send(channel, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(channel, payload);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 600,
    minWidth: 860,
    minHeight: 560,
    center: true,
    frame: false,
    transparent: true,
    resizable: false,
    show: false,
    backgroundColor: '#00000000',
    icon: path.join(__dirname, 'assets', 'logo.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('setup:defaults', () => ({
  path: defaultInstallPath(),
  version: app.getVersion(),
}));

ipcMain.handle('setup:pick-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'اختر مجلد تثبيت مرشد',
    defaultPath: defaultInstallPath(),
    properties: ['openDirectory', 'createDirectory'],
  });
  if (result.canceled || !result.filePaths[0]) return null;
  return result.filePaths[0];
});

ipcMain.handle('setup:open-eula', () => {
  void shell.openExternal('https://jalalamanj.online/ar/murshidmobile/eula');
});

ipcMain.handle('setup:launch', (_event, target) => {
  if (!target) return false;
  try {
    const exe = path.join(String(target), APP_NAME + '.exe');
    void shell.openPath(exe);
    return true;
  } catch {
    return false;
  }
});

ipcMain.handle('setup:minimize', () => mainWindow?.minimize());
ipcMain.handle('setup:close', () => {
  if (!installing) mainWindow?.close();
});

ipcMain.handle('setup:install', async (_event, options = {}) => {
  if (installing) return { ok: false, error: 'التثبيت قيد التنفيذ بالفعل.' };
  const target = String(options.path || defaultInstallPath()).trim();
  if (!target) return { ok: false, error: 'اختر مجلد التثبيت أولاً.' };

  const engine = enginePath();
  if (!fs.existsSync(engine)) {
    return { ok: false, error: 'ملف التثبيت الأساسي غير موجود. أعد تنزيل المُثبّت.' };
  }

  installing = true;
  try {
    fs.mkdirSync(target, { recursive: true });
  } catch (err) {
    installing = false;
    return { ok: false, error: `تعذر إنشاء مجلد التثبيت: ${err.message}` };
  }

  send('setup:status', { stage: 'installing', percent: 8, text: 'جارٍ تجهيز الملفات…' });

  return await new Promise((resolve) => {
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      installing = false;
      resolve(result);
    };

    const child = spawn(engine, ['/S', `/D=${target}`], {
      windowsHide: true,
      stdio: 'ignore',
    });

    child.on('error', (err) => {
      send('setup:status', { stage: 'error', percent: 0, text: 'تعذر بدء التثبيت.' });
      finish({ ok: false, error: err.message });
    });

    child.on('close', (code) => {
      if (code !== 0) {
        send('setup:status', { stage: 'error', percent: 0, text: 'فشل التثبيت.' });
        finish({ ok: false, error: `انتهى المثبّت بالرمز ${code}.` });
        return;
      }

      try {
        const exe = path.join(target, `${APP_NAME}.exe`);
        const desktopShortcut = path.join(app.getPath('desktop'), `${APP_NAME}.lnk`);
        const startMenuDir = path.join(
          app.getPath('appData'),
          'Microsoft',
          'Windows',
          'Start Menu',
          'Programs'
        );
        const startMenuShortcut = path.join(startMenuDir, `${APP_NAME}.lnk`);
        const startMenuFolder = path.join(startMenuDir, APP_NAME);

        if (options.desktopShortcut === false) {
          try { fs.rmSync(desktopShortcut, { force: true }); } catch {}
        }
        if (options.startMenuShortcut === false) {
          try { fs.rmSync(startMenuShortcut, { force: true }); } catch {}
          try { fs.rmSync(startMenuFolder, { recursive: true, force: true }); } catch {}
        }

        if (options.launchAfter) {
          setTimeout(() => {
            void shell.openPath(exe);
          }, 900);
        }
      } catch (err) {
        console.warn('post-install', err);
      }

      send('setup:status', { stage: 'done', percent: 100, text: 'اكتمل التثبيت.' });
      finish({ ok: true, path: target });
    });

    // Simulated progress while the silent NSIS engine runs.
    let percent = 8;
    const timer = setInterval(() => {
      percent = Math.min(92, percent + Math.max(1, Math.round((92 - percent) / 8)));
      const text =
        percent < 35
          ? 'جارٍ نسخ ملفات التطبيق…'
          : percent < 70
            ? 'جارٍ تثبيت المكوّنات…'
            : 'جارٍ إنهاء التثبيت…';
      send('setup:status', { stage: 'installing', percent, text });
    }, 550);

    child.on('close', () => clearInterval(timer));
    child.on('error', () => clearInterval(timer));
  });
});
