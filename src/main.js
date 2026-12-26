const { app, BrowserWindow, ipcMain, nativeImage, shell } = require("electron");
const path = require("node:path");

const APP_ID = "com.techmaster2013.vexeldesktop";
const VEXEL_URL = "https://techmaster2013.github.io/vexel/";
const VEXEL_ORIGIN = new URL(VEXEL_URL).origin;
const APP_ICON = path.join(__dirname, "../assets/favicon.png");
const ERROR_PAGE_PREFIX = "data:text/html;charset=utf-8,";

function isVexelUrl(value) {
  try {
    return new URL(value).origin === VEXEL_ORIGIN;
  } catch {
    return false;
  }
}

function openExternalUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") {
      void shell.openExternal(url.toString()).catch(error => {
        console.error("Could not open external link:", error);
      });
    }
  } catch {
    // Ignore malformed or unsupported external URLs.
  }
}

function createErrorPage() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<title>Vexel — Connection issue</title>
<style>
*{box-sizing:border-box}html,body{margin:0;min-height:100%;background:#080516;color:#eee8ff;font-family:Arial,sans-serif}
body{min-height:100vh;display:grid;place-items:center;padding:48px 24px 24px;background:radial-gradient(ellipse at 50% 100%,#35145c 0%,transparent 62%),#080516;text-align:center}
main{width:min(440px,100%);padding:36px 24px}.mark{display:flex;align-items:center;justify-content:center;gap:12px;color:#f3eaff;font-family:monospace;font-size:30px;font-weight:700;letter-spacing:1px}
.mark img{width:34px;height:34px;object-fit:contain}h1{margin:38px 0 10px;font-size:24px;letter-spacing:-.4px}p{margin:0 auto 28px;max-width:340px;color:#a99fbe;line-height:1.65}
button{min-height:44px;padding:0 24px;border:1px solid #9864d5;border-radius:9px;background:#6d35a9;color:white;font-size:14px;font-weight:700;cursor:pointer}button:hover{background:#8246c2}button:focus-visible{outline:2px solid #d0adff;outline-offset:3px}
</style>
</head>
<body><main><div class="mark"><img src="https://techmaster2013.github.io/vexel/favicon.png" alt="">Vexel</div><h1>Couldn’t connect to Vexel</h1><p>Check your internet connection, then try loading Vexel again.</p><button id="retry">Try again</button></main>
<script>document.getElementById("retry").addEventListener("click",()=>window.vexelDesktop.retry());</script>
</body></html>`;
}

function getWindowFromEvent(event) {
  return BrowserWindow.fromWebContents(event.sender);
}

function sendWindowState(window) {
  if (!window || window.isDestroyed() || window.webContents.isDestroyed()) return;
  window.webContents.send("vexel:window-state", { maximized: window.isMaximized() });
}

function sendNavigationState(window) {
  if (!window || window.isDestroyed() || window.webContents.isDestroyed()) return;
  window.webContents.send("vexel:navigation-state", {
    canGoBack: window.webContents.canGoBack(),
    canGoForward: window.webContents.canGoForward()
  });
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
    show: false,
    backgroundColor: "#080516",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  window.setMenu(null);
  window.setMenuBarVisibility(false);
  window.once("ready-to-show", () => window.show());
  window.on("maximize", () => sendWindowState(window));
  window.on("unmaximize", () => sendWindowState(window));

  window.webContents.setWindowOpenHandler(({ url }) => {
    if (isVexelUrl(url)) window.loadURL(url);
    else openExternalUrl(url);
    return { action: "deny" };
  });

  window.webContents.on("will-navigate", (event, url) => {
    if (!isVexelUrl(url) && !url.startsWith(ERROR_PAGE_PREFIX)) {
      event.preventDefault();
      openExternalUrl(url);
    }
  });

  window.webContents.on("page-title-updated", event => {
    event.preventDefault();
    window.setTitle("Vexel");
  });

  const updateNavigation = () => sendNavigationState(window);
  window.webContents.on("did-navigate", updateNavigation);
  window.webContents.on("did-navigate-in-page", updateNavigation);
  window.webContents.on("did-finish-load", () => {
    updateNavigation();
    sendWindowState(window);
  });

  window.webContents.on("did-fail-load", (event, code, description, validatedURL, isMainFrame) => {
    if (isMainFrame && code !== -3 && !window.isDestroyed() && !validatedURL.startsWith(ERROR_PAGE_PREFIX)) {
      window.loadURL(ERROR_PAGE_PREFIX + encodeURIComponent(createErrorPage()));
    }
  });

  window.loadURL(VEXEL_URL);
  return window;
}

ipcMain.on("vexel:minimize", event => getWindowFromEvent(event)?.minimize());
ipcMain.on("vexel:toggle-maximize", event => {
  const window = getWindowFromEvent(event);
  if (!window) return;
  if (window.isMaximized()) window.unmaximize();
  else window.maximize();
});
ipcMain.on("vexel:close", event => getWindowFromEvent(event)?.close());
ipcMain.on("vexel:back", event => {
  if (event.sender.canGoBack()) event.sender.goBack();
});
ipcMain.on("vexel:forward", event => {
  if (event.sender.canGoForward()) event.sender.goForward();
});
ipcMain.on("vexel:reload", event => {
  if (event.sender.getURL().startsWith(ERROR_PAGE_PREFIX)) event.sender.loadURL(VEXEL_URL);
  else event.sender.reload();
});
ipcMain.on("vexel:retry", event => event.sender.loadURL(VEXEL_URL));
ipcMain.handle("vexel:get-window-state", event => {
  const window = getWindowFromEvent(event);
  return { maximized: Boolean(window?.isMaximized()) };
});
ipcMain.handle("vexel:get-navigation-state", event => ({
  canGoBack: event.sender.canGoBack(),
  canGoForward: event.sender.canGoForward()
}));

app.whenReady().then(() => {
  if (process.platform === "win32") app.setAppUserModelId(APP_ID);
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
