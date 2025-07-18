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
  const isDev       = process.env.BORDERLESS === '1';
  const isFullScreen = !isDev;

  const win = new BrowserWindow({
    fullscreen: isFullScreen,
    frame:      isDev ? undefined : false,
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: path.join(__dirname, 'yt-tv-hacks.js'),
      /* still pass the flag your old preload expected */
      additionalArguments: [`--fs=${isFullScreen}`]
    }
  });

  if (isDev) win.webContents.openDevTools({ mode: 'detach' });

  win.loadURL('https://youtube.com/tv', {
    userAgent:
      'Mozilla/5.0 (Linux; Android 12) Cobalt/22.2.3-gold (PS4)'
  });

  //win.webContents.on('did-finish-load', () => {
   // win.webContents.setZoomFactor(0.25);   // keep your 4-K trick
  //});
}


/* ─────────────────────────────────────────────────────────── */
/* 3   App lifecycle                                          */
/* ─────────────────────────────────────────────────────────── */
app.whenReady().then(() => {
  //setupThumbnailRedirect();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
