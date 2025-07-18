// index.js  — main process entry
'use strict';

const { app, BrowserWindow, session } = require('electron');
const path = require('path');

/* ─────────────────────────────────────────────────────────── */
/* 1   Browser-window factory                                */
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
      preload: path.join(__dirname, 'cursor-hide.js'),
      additionalArguments: [`--fs=${isFullScreen}`]
    }
  });

  if (isDev) win.webContents.openDevTools({ mode: 'detach' });

  win.loadURL('https://youtube.com/tv', {
    userAgent:
      'Mozilla/5.0 (Linux; Android 12) Cobalt/22.2.3-gold (PS4)'
  });

}

/* ─────────────────────────────────────────────────────────── */
/* 1    App lifecycle                                          */
/* ─────────────────────────────────────────────────────────── */
app.whenReady().then(() => {
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
