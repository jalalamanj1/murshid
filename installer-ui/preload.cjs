const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('setup', {
  defaults: () => ipcRenderer.invoke('setup:defaults'),
  pickFolder: () => ipcRenderer.invoke('setup:pick-folder'),
  openEula: () => ipcRenderer.invoke('setup:open-eula'),
  install: (options) => ipcRenderer.invoke('setup:install', options),
  launch: (target) => ipcRenderer.invoke('setup:launch', target),
  minimize: () => ipcRenderer.invoke('setup:minimize'),
  close: () => ipcRenderer.invoke('setup:close'),
  onStatus: (callback) => {
    const handler = (_event, payload) => callback(payload);
    ipcRenderer.on('setup:status', handler);
    return () => ipcRenderer.removeListener('setup:status', handler);
  },
});
