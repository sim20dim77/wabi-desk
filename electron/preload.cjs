const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('wabiDesk', {
  setWindowBackground: (color) => ipcRenderer.send('window:background', color),
})
