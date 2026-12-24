const { app, BrowserWindow, ipcMain, net, protocol } = require('electron')
const { autoUpdater } = require('electron-updater')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const APP_SCHEME = 'app'
const distDir = path.join(__dirname, '..', 'dist')

protocol.registerSchemesAsPrivileged([
  { scheme: APP_SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true } },
])

function resolveFile(requestUrl) {
  const { pathname } = new URL(requestUrl)
  const candidate = path.join(distDir, decodeURIComponent(pathname))
  const isInsideDist = candidate.startsWith(distDir + path.sep)
  const isFile = isInsideDist && fs.existsSync(candidate) && fs.statSync(candidate).isFile()
  return isFile ? candidate : path.join(distDir, 'index.html')
}

ipcMain.on('window:background', (event, color) => {
  if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) return
  BrowserWindow.fromWebContents(event.sender)?.setBackgroundColor(color)
})

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 360,
    minHeight: 560,
    title: 'WABI DESK',
    autoHideMenuBar: true,
    backgroundColor: '#f6f1ea',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  win.loadURL(`${APP_SCHEME}://local/`)
}

app.whenReady().then(() => {
  protocol.handle(APP_SCHEME, (request) =>
    net.fetch(pathToFileURL(resolveFile(request.url)).toString()),
  )

  createWindow()

  if (app.isPackaged) {
    autoUpdater.on('error', (error) => console.error('Ошибка обновления:', error))
    autoUpdater
      .checkForUpdatesAndNotify()
      .catch((error) => console.error('Ошибка обновления:', error))
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
