/* © 2026 Hublot Cheung. All rights reserved. PolyForm Noncommercial 1.0.0. Commercial use prohibited. */
'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('sfDesktop', {
  isDesktop: true,
  resize(width, height){
    return ipcRenderer.invoke('sf:resize', width, height);
  },
  toggleFullscreen(){
    return ipcRenderer.invoke('sf:fullscreen');
  }
});
