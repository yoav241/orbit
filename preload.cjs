const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('orbitDesktop', { electron: true });
