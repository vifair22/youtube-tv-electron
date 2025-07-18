// index.js  — main process entry
'use strict';

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

/* ─────────────────────────────────────────────────────────── */
/* 1   Browser-window factory                                */
/* ─────────────────────────────────────────────────────────── */
function createWindow() {
  const isDev        = process.env.BORDERLESS === '1';
  const isFullScreen = !isDev;

  const win = new BrowserWindow({
    fullscreen:     isFullScreen,
    frame:          isDev ? undefined : false,
    autoHideMenuBar:true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: path.join(__dirname, 'preload.js'),
    }
  });

  if (isDev) win.webContents.openDevTools({ mode: 'detach' });

  win.loadURL('https://youtube.com/tv', {
    userAgent:
      'Mozilla/5.0 (Linux; Android 12) Cobalt/22.2.3-gold (PS4)'
  });
}

app.whenReady().then(() => {
  createWindow();

  // ───────────────────────────────────────────────────────────
  // Receive gamepad-key messages from preload and send actual key events
  // ───────────────────────────────────────────────────────────
  ipcMain.on('gamepad-key', (event, { type, key }) => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win && win.webContents) {
      win.webContents.sendInputEvent({
        type,          // 'keyDown' or 'keyUp'
        keyCode: key   // e.g. 'ArrowUp', 'Enter', 'Escape'
      });
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
