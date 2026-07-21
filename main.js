const { app, BrowserWindow, ipcMain } = require('electron');

const { ElectronBlocker } = require('@cliqz/adblocker-electron');
const fetch = require('cross-fetch');

let blocker;

async function createBlocker() {

  blocker = await ElectronBlocker.fromLists(fetch, [
    'https://easylist.to/easylist/easylist.txt',
    'https://easylist.to/easylist/easyprivacy.txt',
    'https://secure.fanboy.co.nz/fanboy-cookiemonster.txt'
  ]);

}


function createWindow() {

  const win = new BrowserWindow({
    width: 650,
    height: 450,
    frame: false,
    alwaysOnTop: true,
    fullscreenable: false,
	transparent: true,
    hasShadow: false,

    webPreferences: {
      preload: __dirname + "/preload.js",
      webviewTag: true,
      contextIsolation: true,
      sandbox: false,
      partition: "persist:youtube",
      nodeIntegration: false
    },

    backgroundColor: "#111111"
  });


  win.webContents.on('did-attach-webview', (event, webContents) => {

    console.log("YouTube webview attached");


    webContents.on('did-finish-load', () => {

      console.log("YouTube finished loading");


      webContents.on('enter-html-full-screen', () => {
        console.log("YouTube fullscreen started");
        win.setFullScreen(false);
      });


      webContents.on('leave-html-full-screen', () => {
        console.log("YouTube fullscreen ended");
      });


      if (blocker) {
        blocker.enableBlockingInSession(webContents.session);
        console.log("Ad blocker enabled");
      }

    });

  });


  win.loadFile('index.html');


  ipcMain.on("minimize", () => {
    win.minimize();
  });


  ipcMain.on("maximize", () => {

    if (win.isMaximized()) {
      win.unmaximize();
    } else {
      win.maximize();
    }

  });

}


app.whenReady().then(async () => {

  await createBlocker();

  createWindow();

});