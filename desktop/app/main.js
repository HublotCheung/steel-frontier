/* © 2026 Hublot Cheung. All rights reserved. PolyForm Noncommercial 1.0.0. Commercial use prohibited. */
'use strict';

const { app, BrowserWindow, Menu, shell, session, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const APP_NAME = 'Steel Frontier';
const APP_ID = 'com.hublotcheung.steelfrontier';

app.setName(APP_NAME);
app.setAppUserModelId(APP_ID);
app.setAboutPanelOptions({
  applicationName: 'Steel Frontier / 钢铁前线',
  applicationVersion: app.getVersion(),
  copyright: '© 2026 Hublot Cheung. All rights reserved. Noncommercial use only.',
  credits: 'Designed & developed by Hublot Cheung · Steel Frontier',
  authors: ['Hublot Cheung']
});

if(app.isPackaged){
  app.setPath('userData', path.join(path.dirname(app.getPath('exe')), 'SteelFrontierData'));
}
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const gotLock = app.requestSingleInstanceLock();
if(!gotLock){
  app.quit();
}else{
  let win = null;

  function windowStatePath(){
    return path.join(app.getPath('userData'), 'window-state.json');
  }

  function readWindowState(){
    try{
      const s = JSON.parse(fs.readFileSync(windowStatePath(), 'utf8'));
      const width = Math.round(Number(s.width));
      const height = Math.round(Number(s.height));
      if(Number.isFinite(width) && Number.isFinite(height)){
        return { width:Math.max(920, Math.min(2400, width)), height:Math.max(640, Math.min(1800, height)) };
      }
    }catch(e){}
    return null;
  }

  function saveWindowState(){
    try{
      if(!win || win.isDestroyed()) return;
      const b = win.getContentBounds();
      fs.mkdirSync(path.dirname(windowStatePath()), { recursive:true });
      fs.writeFileSync(windowStatePath(), JSON.stringify({ width:b.width, height:b.height }));
    }catch(e){}
  }

  ipcMain.handle('sf:resize', (event, width, height) => {
    if(!win) return false;
    const w = Math.round(Number(width));
    const h = Math.round(Number(height));
    if(!Number.isFinite(w) || !Number.isFinite(h)) return false;
    win.setContentSize(Math.max(920, Math.min(2400, w)), Math.max(640, Math.min(1800, h)));
    win.center();
    saveWindowState();
    return true;
  });

  ipcMain.handle('sf:fullscreen', () => {
    if(!win) return false;
    const next = !win.isFullScreen();
    win.setFullScreen(next);
    return next;
  });

  function createWindow(){
    Menu.setApplicationMenu(null);
    const saved = readWindowState();
    win = new BrowserWindow({
      width: saved ? saved.width : 1180,
      height: saved ? saved.height : 860,
      minWidth: 920,
      minHeight: 640,
      useContentSize: true,
      show: false,
      autoHideMenuBar: true,
      backgroundColor: '#04070d',
      title: '钢铁前线 · Steel Frontier — Hublot Cheung',
      icon: path.join(__dirname, 'icon.png'),
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        devTools: false,
        spellcheck: false,
        webSecurity: true,
        allowRunningInsecureContent: false,
        backgroundThrottling: false
      }
    });
    win.removeMenu();
    win.setMenuBarVisibility(false);
    win.once('ready-to-show', () => { win.show(); win.focus(); });
    let stateTimer = null;
    win.on('resize', () => {
      clearTimeout(stateTimer);
      stateTimer = setTimeout(saveWindowState, 350);
    });
    win.on('close', saveWindowState);
    win.on('page-title-updated', event => {
      event.preventDefault();
      win.setTitle('钢铁前线 · Steel Frontier — Hublot Cheung');
    });
    win.loadFile(path.join(__dirname, 'index.html')).catch(err => {
      dialog.showErrorBox('钢铁前线 · 启动失败', String(err));
    });

    win.webContents.setWindowOpenHandler(({ url }) => {
      if(url.startsWith('mailto:')) shell.openExternal(url).catch(() => {});
      return { action: 'deny' };
    });
    win.webContents.on('will-navigate', (event, url) => {
      event.preventDefault();
      if(url.startsWith('mailto:')) shell.openExternal(url).catch(() => {});
    });
    win.webContents.on('will-attach-webview', event => event.preventDefault());
    win.webContents.on('context-menu', event => event.preventDefault());
    win.webContents.on('devtools-opened', () => {
      try { win.webContents.closeDevTools(); } catch(e) {}
    });
    win.webContents.on('before-input-event', (event, input) => {
      const key = (input.key || '').toLowerCase();
      const modifier = input.control || input.meta;
      const blocked =
        key === 'f12' ||
        key === 'f5' ||
        (modifier && key === 'r') ||
        (modifier && input.shift && (key === 'i' || key === 'j' || key === 'c')) ||
        (input.meta && input.alt && key === 'i');
      if(blocked) event.preventDefault();
    });
    win.on('closed', () => { win = null; });
  }

  app.on('second-instance', () => {
    if(win){
      if(win.isMinimized()) win.restore();
      win.show();
      win.focus();
    }
  });

  app.whenReady().then(() => {
    session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
      callback(permission === 'clipboard-sanitized-write');
    });
    createWindow();
  });

  app.on('window-all-closed', () => app.quit());
  app.on('activate', () => {
    if(BrowserWindow.getAllWindows().length === 0) createWindow();
  });
}
