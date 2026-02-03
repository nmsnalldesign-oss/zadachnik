const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    showNotification: (payload) => ipcRenderer.invoke('show-notification', payload),
});
