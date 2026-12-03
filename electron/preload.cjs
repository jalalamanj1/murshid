const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  saveDialog: (defaultName) => ipcRenderer.invoke('dialog:save', defaultName),
  openDialog: (filters) => ipcRenderer.invoke('dialog:open', filters),
  pickFolder: () => ipcRenderer.invoke('dialog:pick-folder'),
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
  getAppVersion: () => ipcRenderer.invoke('app:version'),
  getActivationManagerConfig: () => ipcRenderer.sendSync('activation:config'),
  getDeviceIdentity: () => ipcRenderer.sendSync('activation:device-identity'),
  getActivationState: () => ipcRenderer.invoke('activation-state:get'),
  setActivationState: (state) => ipcRenderer.invoke('activation-state:set', state),
  clearActivationState: () => ipcRenderer.invoke('activation-state:clear'),
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  setContentProtection: (enabled) => ipcRenderer.invoke('window:content-protection', enabled),
  showNotification: (payload) => ipcRenderer.invoke('notify:show', payload),

  // ── Session Management ──────────────────────────────────────────
  createSession: (title) => ipcRenderer.invoke('session:create', title),
  deleteSession: (id) => ipcRenderer.invoke('session:delete', id),
  renameSession: (id, title) => ipcRenderer.invoke('session:rename', id, title),
  getSession: (id) => ipcRenderer.invoke('session:get', id),
  listSessions: () => ipcRenderer.invoke('session:list'),
  appendMessage: (sessionId, role, content) => ipcRenderer.invoke('session:append', sessionId, role, content),

  // ── Template Manager ────────────────────────────────────────────
  listTemplates: () => ipcRenderer.invoke('template:list'),
  loadTemplate: (recordType) => ipcRenderer.invoke('template:load', recordType),
  generateDocument: (recordType, values) => ipcRenderer.invoke('template:generate', recordType, values),
  validateTemplate: (recordType) => ipcRenderer.invoke('template:validate', recordType),

  // ── Export Service ──────────────────────────────────────────────
  exportDocx: (recordType, records) => ipcRenderer.invoke('export:docx', recordType, records),
  exportSpecialDocx: (category, record) => ipcRenderer.invoke('export:special-docx', category, record),
  saveFile: (fileName, base64) => ipcRenderer.invoke('export:save-file', fileName, base64),

  // ── Local Backup ────────────────────────────────────────────────
  getDefaultBackupFolder: () => ipcRenderer.invoke('backup:get-default-folder'),
  saveLocalBackup: (folderPath, fileName, base64) => ipcRenderer.invoke('backup:write-local', folderPath, fileName, base64),

  // ── Google Drive OAuth (Online Backup only) ───────────────────────
  driveAuth: () => ipcRenderer.invoke('drive:auth'),

  // ── Public Google Drive Folders (no login, no OAuth) ──────────────
  drivePublic: {
    list: (folderId) => ipcRenderer.invoke('drive-public:list', folderId),
    download: (fileId, fileName, folderPath) => ipcRenderer.invoke('drive-public:download', fileId, fileName, folderPath),
    uploadConfig: () => ipcRenderer.invoke('drive-public:upload-config'),
    upload: (payload) => ipcRenderer.invoke('drive-public:upload', payload),
  },

  // ── Record Cover Service ─────────────────────────────────────────
  cover: {
    listModels: () => ipcRenderer.invoke('cover:list-models'),
    getPreview: (modelId) => ipcRenderer.invoke('cover:get-preview', modelId),
    generate: (modelId, title) => ipcRenderer.invoke('cover:generate', modelId, title),
  },

  

  // ── Auto-updater ─────────────────────────────────────────────────
  checkUpdate: () => ipcRenderer.invoke('update:check'),
  installUpdate: () => ipcRenderer.invoke('update:install'),
  deferUpdate: () => ipcRenderer.invoke('update:defer'),
  getUpdateState: () => ipcRenderer.invoke('update:state'),

  getTrialState: () => ipcRenderer.invoke('trial:state'),

  // Share a cached library file as an actual file attachment.
  shareFile: (key, path, channel, title) => ipcRenderer.invoke('share:file', key, path, channel, title),

  // ── Export folder context ──────────────────────────────────────────
  setExportTab: (tabName) => ipcRenderer.invoke('export:set-tab', tabName),

  // ── Repository libraries (files / letters / covers) ───────────────
  repo: {
    list: (key) => ipcRenderer.invoke('repo:list', key),
    sync: (key) => ipcRenderer.invoke('repo:sync', key),
    open: (key, path) => ipcRenderer.invoke('repo:open', key, path),
    save: (key, path, suggestedName, values) => ipcRenderer.invoke('repo:save', key, path, suggestedName, values),
    print: (key, path, values) => ipcRenderer.invoke('repo:print', key, path, values),
    hasPrinter: () => ipcRenderer.invoke('repo:has-printer'),
    onUpdate: (callback) => {
      const handler = (_event, data) => callback(data);
      ipcRenderer.on('repo:update', handler);
      return () => ipcRenderer.removeListener('repo:update', handler);
    },
  },
  onUpdateStatus: (callback) => {
    ipcRenderer.on('update:status', (_e, data) => callback({ status: data.status, version: data.version }));
    ipcRenderer.on('update:progress', (_e, data) => callback({ status: 'progress', percent: data.percent }));
    ipcRenderer.on('update:error', (_e, data) => callback({ status: 'error', error: data.error || data.message || JSON.stringify(data) }));
  },
});


