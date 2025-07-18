// index.js  — main process entry
'use strict';

const { app, BrowserWindow, session } = require('electron');
const path = require('path');

/* ─────────────────────────────────────────────────────────── */
/* 1   Hi-res thumbnail redirect                              */
/* ─────────────────────────────────────────────────────────── */
function setupThumbnailRedirect() {
  const filter = {
    urls: [
      '*://i.ytimg.com/vi/*/*default.*',
      '*://i.ytimg.com/vi_webp/*/*default.*'
    ]
  };

  session.defaultSession.webRequest.onBeforeRequest(filter, (d, cb) => {
    if (d.url.includes('hq720')) return cb({});
    cb({ redirectURL: d.url.replace(/(mq|hq)default/, 'hq720') });
  });
}

/* ─────────────────────────────────────────────────────────── */
/* 2   Browser-window factory                                */
/* ─────────────────────────────────────────────────────────── */
function createWindow() {
  const isDev = process.env.BORDERLESS === '1';      // your dev flag
  const isFullScreen = !isDev;                       // prod = real kiosk

  const win = new BrowserWindow({
    fullscreen: isFullScreen,
    frame:      isDev ? undefined : false,
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: path.join(__dirname, 'cursor-hide.js'),
      /* Pass one argument telling the preload if we are truly full-screen */
      additionalArguments: [`--fs=${isFullScreen}`]
    }
  });

  if (isDev) {
    win.webContents.openDevTools({ mode: 'detach' });
  } else {
    win.setMenu(null);                               // disable Alt menu
  }

  win.loadURL('https://youtube.com/tv', {
    userAgent:
      'Mozilla/5.0 (PS4; Leanback Shell) Gecko/20100101 Firefox/65.0 '
      + 'LeanbackShell/01.00.01.75 Sony PS4/ (PS4, , no, CH)'
  });

  win.webContents.on('did-finish-load', () => {
    win.webContents.setZoomFactor(0.25);             // optional 4-K tweak
  });
}

/* ─────────────────────────────────────────────────────────── */
/* 3   App lifecycle                                          */
/* ─────────────────────────────────────────────────────────── */
app.whenReady().then(() => {
  setupThumbnailRedirect();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
