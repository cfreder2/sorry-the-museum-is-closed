// Makes build/icon-mac.png, the Mac's app icon, from the game's own icon (assets/icon-512.png).
//
// The web icon fills its square, as Android and iOS want. A Mac icon is a rounded square that leaves a margin (824 of
// 1024 pixels, Apple's grid) and casts a small shadow, or it looks out of place in the Dock. Windows and Linux use the
// square as it is. Rerun after the game's icon changes:  npm run icon
'use strict';
const { app, BrowserWindow } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const SRC = path.resolve(__dirname, '..', '..', 'assets', 'icon-512.png');
const OUT = path.resolve(__dirname, '..', 'build', 'icon-mac.png');

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, webPreferences: { offscreen: true } });
  await win.loadURL('about:blank');
  const src = 'data:image/png;base64,' + fs.readFileSync(SRC).toString('base64');
  const png = await win.webContents.executeJavaScript(`new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = 1024;
      const x = c.getContext('2d'), s = 824, o = (1024 - s) / 2, r = 185;
      const shape = () => { x.beginPath(); x.roundRect(o, o, s, s, r); };
      x.save(); x.shadowColor = 'rgba(0,0,0,0.35)'; x.shadowBlur = 28; x.shadowOffsetY = 12; shape(); x.fillStyle = '#06080e'; x.fill(); x.restore();
      x.save(); shape(); x.clip(); x.imageSmoothingQuality = 'high'; x.drawImage(im, o, o, s, s); x.restore();
      res(c.toDataURL('image/png'));
    };
    im.onerror = rej; im.src = ${JSON.stringify(src)};
  })`);
  fs.writeFileSync(OUT, Buffer.from(png.split(',')[1], 'base64'));
  console.log('wrote ' + OUT);
  app.quit();
});
