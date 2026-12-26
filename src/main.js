const { app, BrowserWindow, ipcMain, nativeImage, shell } = require("electron");
const path = require("node:path");

const VEXEL_URL = "https://techmaster2013.github.io/vexel/";
const VEXEL_ORIGIN = new URL(VEXEL_URL).origin;
const APP_ICON = path.join(__dirname, "../assets/favicon.png");

function isVexelUrl(value) {
  try {
    return new URL(value).origin === VEXEL_ORIGIN;
  } catch {
    return false;
  }
}

function createErrorPage() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vexel — Failed to load</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 100%,#39136b 0%,transparent 65%),#100b1e;color:#eee8ff;font-family:Arial,sans-serif;text-align:center}
main{padding:32px}.logo{font-size:52px;font-weight:900;letter-spacing:3px;color:#bd83ff;text-shadow:0 0 35px #8b35ff80}
h1{font-size:25px;margin-top:32px}p{color:#a99bbd;margin:12px 0 28px}
button{padding:12px 28px;border:1px solid #a875e8;border-radius:9px;background:#7135b9;color:white;font-size:14px;font-weight:700;cursor:pointer}
button:hover{background:#884bd0}
</style></head>
<body><main><div class="logo">Vexel</div><h1>Failed to load Vexel</h1><p>We couldn't connect to Vexel. Check your internet connection and try again.</p><button onclick="window.vexelDesktop.retry()">Try again</button></main></body></html>`;
}

function createWindow() {
  const icon = nativeImage.createFromPath(APP_ICON);
  const window = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 760,
    minHeight: 560,
    title: "Vexel",
    icon,
    frame: false,
    backgroundColor: "#100b1e",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  window.webContents.setWindowOpenHandler(({ url }) => {
    if (!isVexelUrl(url)) shell.openExternal(url);
    return { action: "deny" };
  });

  window.webContents.on("will-navigate", (event, url) => {
    if (!isVexelUrl(url) && !url.startsWith("data:text/html")) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  window.webContents.on("did-fail-load", (event, code, description, validatedURL, isMainFrame) => {
    if (isMainFrame && code !== -3 && !window.isDestroyed()) {
      window.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(createErrorPage()));
    }
  });

  window.loadURL(VEXEL_URL);
  return window;
}

ipcMain.on("vexel:minimize", event => {
  BrowserWindow.fromWebContents(event.sender)?.minimize();
});

ipcMain.on("vexel:toggle-maximize", event => {
  const window = BrowserWindow.fromWebContents(event.sender);
  if (!window) return;
  if (window.isMaximized()) window.unmaximize();
  else window.maximize();
});

ipcMain.on("vexel:close", event => {
  BrowserWindow.fromWebContents(event.sender)?.close();
});

ipcMain.on("vexel:back", event => {
  const contents = event.sender;
  if (contents.canGoBack()) contents.goBack();
});

ipcMain.on("vexel:forward", event => {
  const contents = event.sender;
  if (contents.canGoForward()) contents.goForward();
});

ipcMain.on("vexel:reload", event => {
  const contents = event.sender;
  if (contents.getURL().startsWith("data:text/html")) contents.loadURL(VEXEL_URL);
  else contents.reload();
});

ipcMain.on("vexel:retry", event => {
  event.sender.loadURL(VEXEL_URL);
});

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
