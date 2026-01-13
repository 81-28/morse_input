const { app, BrowserWindow, globalShortcut, ipcMain } = require('electron');

const createWindow = () => {
  const mainWindow = new BrowserWindow({
    width: 720, height: 800, title: 'モールス入力',
  });

  // mainWindow.webContents.openDevTools({ mode: 'detach' });
  mainWindow.loadFile('index.html');

};

app.once('ready', () => {
  createWindow();
});

app.once('window-all-closed', () => app.quit());