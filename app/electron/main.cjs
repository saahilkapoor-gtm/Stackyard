// Optional desktop shell. It opens ../dist in a window and adds nothing else:
// no usage tracking, no Node access for the page, no background work.
const { app, BrowserWindow, shell } = require('electron')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const index = path.join(__dirname, '..', 'dist', 'index.html')
const home = pathToFileURL(index).href

function open() {
  const win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 390,
    minHeight: 560,
    title: 'Stackyard',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  })
  // Stay on the app. Send any web link to the normal browser.
  win.webContents.on('will-navigate', (event, url) => { if (url.split('#')[0] !== home) event.preventDefault() })
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url)
    return { action: 'deny' }
  })
  win.loadFile(index)
}

app.whenReady().then(() => {
  open()
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) open() })
})
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
