/* © 2026 Hublot Cheung. All rights reserved. PolyForm Noncommercial 1.0.0. Commercial use prohibited. */
'use strict';

const { app, BrowserWindow, Menu, shell, session, dialog } = require('electron');
const path = require('path');

const APP_NAME = 'Steel Frontier';
const APP_ID = 'com.hublotcheung.steelfrontier';

app.setName(APP_NAME);
app.setAppUserModelId(APP_ID);
app.setAboutPanelOptions({
  applicationName: 'Steel Frontier / 钢铁前线',
  applicationVersion: '2.6.0',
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

  function createWindow(){
    Menu.setApplicationMenu(null);
    win = new BrowserWindow({
      width: 1180,
      height: 860,
      minWidth: 920,
      minHeight: 640,
      useContentSize: true,
      show: false,
      autoHideMenuBar: true,
      backgroundColor: '#04070d',
      title: '钢铁前线 · Steel Frontier — Hublot Cheung',
      icon: path.join(__dirname, 'icon.png'),
      webPreferences: {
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
