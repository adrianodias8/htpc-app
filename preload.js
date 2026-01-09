const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    launchApp: (appName) => ipcRenderer.invoke('launch-app', appName),
    openUrl: (url) => ipcRenderer.invoke('open-url', url),
    quit: () => ipcRenderer.invoke('quit-app'),
    minimize: () => ipcRenderer.invoke('minimize-app'),
    getApps: () => ipcRenderer.invoke('get-apps'),
    getAppIcon: (path) => ipcRenderer.invoke('get-icon', path)
});
