const { app, BrowserWindow, shell } = require("electron");

const VEXEL_URL = "https://techmaster2013.github.io/vexel/";
const VEXEL_ORIGIN = new URL(VEXEL_URL).origin;

function isVexelUrl(value) {
  try {
    return new URL(value).origin === VEXEL_ORIGIN;
  } catch {
    return false;
  }
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 760,
    minHeight: 560,
    title: "Vexel Desktop",
    backgroundColor: "#101014",
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  window.webContents.setWindowOpenHandler(({ url }) => {
    if (!isVexelUrl(url)) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });

  window.webContents.on("will-navigate", (event, url) => {
    if (!isVexelUrl(url)) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  window.loadURL(VEXEL_URL);
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
