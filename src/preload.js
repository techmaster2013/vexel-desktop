const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("vexelDesktop", {
  minimize: () => ipcRenderer.send("vexel:minimize"),
  toggleMaximize: () => ipcRenderer.send("vexel:toggle-maximize"),
  close: () => ipcRenderer.send("vexel:close"),
  back: () => ipcRenderer.send("vexel:back"),
  forward: () => ipcRenderer.send("vexel:forward"),
  reload: () => ipcRenderer.send("vexel:reload"),
  retry: () => ipcRenderer.send("vexel:retry"),
  getWindowState: () => ipcRenderer.invoke("vexel:get-window-state"),
  getNavigationState: () => ipcRenderer.invoke("vexel:get-navigation-state"),
  onWindowState: callback => {
    const listener = (_event, state) => callback(state);
    ipcRenderer.on("vexel:window-state", listener);
    return () => ipcRenderer.removeListener("vexel:window-state", listener);
  },
  onNavigationState: callback => {
    const listener = (_event, state) => callback(state);
    ipcRenderer.on("vexel:navigation-state", listener);
    return () => ipcRenderer.removeListener("vexel:navigation-state", listener);
  }
});

const BAR_HEIGHT = 48;
const CHROME_ID = "vexel-desktop-chrome";
const OFFSET_STYLE_ID = "vexel-desktop-layout-offset";
const SPACER_ID = "vexel-desktop-chrome-spacer";

function installChrome() {
  if (!document.documentElement || !document.body || document.getElementById(CHROME_ID)) return;

  const host = document.createElement("div");
  host.id = CHROME_ID;
  const shadow = host.attachShadow({ mode: "closed" });

  shadow.innerHTML = `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Silkscreen:wght@400;700&display=swap');
      :host {
        all: initial;
        position: fixed;
        z-index: 2147483647;
        top: 0;
        left: 0;
        right: 0;
        height: ${BAR_HEIGHT}px;
        display: block;
        pointer-events: none;
        color: #eee8ff;
        font-family: Arial, sans-serif;
      }
      *, *::before, *::after { box-sizing: border-box; }
      .bar {
        position: relative;
        width: 100%;
        height: ${BAR_HEIGHT}px;
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
        align-items: center;
        padding: 0 12px;
        background: linear-gradient(105deg, rgba(8, 5, 25, .97), rgba(30, 12, 61, .94) 52%, rgba(8, 5, 25, .97));
        backdrop-filter: blur(22px) saturate(145%);
        -webkit-backdrop-filter: blur(22px) saturate(145%);
        box-shadow: 0 7px 22px rgba(0, 0, 0, .22);
        -webkit-app-region: drag;
        pointer-events: auto;
        user-select: none;
      }
      .left, .right {
        position: relative;
        z-index: 1;
        display: flex;
        align-items: center;
        -webkit-app-region: no-drag;
      }
      .left { justify-self: start; gap: 5px; }
      .right { justify-self: end; gap: 7px; padding-right: 2px; }
      button {
        appearance: none;
        -webkit-appearance: none;
        display: grid;
        place-items: center;
        flex: 0 0 auto;
        width: 36px;
        height: 34px;
        margin: 0;
        padding: 0;
        border: 1px solid transparent;
        border-radius: 7px;
        background: transparent;
        color: #e8ddfa;
        font: inherit;
        cursor: default;
        outline: none;
        -webkit-app-region: no-drag;
      }
      button:hover { background: rgba(190, 150, 255, .13); }
      button:active { background: rgba(190, 150, 255, .22); }
      button:focus-visible { outline: 2px solid #c49aff; outline-offset: 1px; }
      button:disabled { opacity: .32; pointer-events: none; }
      button svg {
        display: block;
        width: 16px;
        height: 16px;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.7;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .brand {
        position: relative;
        z-index: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        align-self: stretch;
        gap: 9px;
        padding: 0 12px;
        color: #f3eaff;
        font-family: 'Silkscreen', monospace;
        font-size: 14px;
        font-weight: 400;
        line-height: 1;
        letter-spacing: 0;
        text-decoration: none !important;
        text-shadow: 0 0 16px rgba(175, 112, 255, .38);
        white-space: nowrap;
        -webkit-app-region: drag;
      }
      .brand img {
        display: block;
        flex: 0 0 19px;
        width: 19px;
        height: 19px;
        margin: 0;
        padding: 0;
        border: 0;
        border-radius: 4px;
        object-fit: contain;
      }
      .brand span {
        display: block;
        margin: 0;
        padding: 0;
        border: 0;
        line-height: 1;
        text-decoration: none !important;
        transform: translateY(0);
      }
      .window-button { width: 38px; height: 34px; }
      .window-button svg { width: 13px; height: 13px; stroke-width: 1.55; }
      .window-button.close:hover { color: #fff; background: #bd3459; }
      .window-button.close:active { background: #982744; }
      @media (prefers-reduced-transparency: reduce) {
        .bar { backdrop-filter: none; -webkit-backdrop-filter: none; background: #160d2b; }
      }
    </style>
    <div class="bar" role="toolbar" aria-label="Vexel Desktop window controls">
      <div class="left">
        <button id="back" title="Back" aria-label="Back" disabled>
          <svg viewBox="0 0 24 24"><path d="M19 12H5m7 7-7-7 7-7"/></svg>
        </button>
        <button id="forward" title="Forward" aria-label="Forward" disabled>
          <svg viewBox="0 0 24 24"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
        </button>
        <button id="reload" title="Reload Vexel" aria-label="Reload Vexel">
          <svg viewBox="0 0 24 24"><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9a7 7 0 0 1 11.8-2L20 12M4 12l2.6 5a7 7 0 0 0 11.8-2"/></svg>
        </button>
      </div>
      <div class="brand" aria-label="Vexel">
        <img src="https://techmaster2013.github.io/vexel/favicon.png" alt="">
        <span>Vexel</span>
      </div>
      <div class="right">
        <button class="window-button" id="minimize" title="Minimize" aria-label="Minimize">
          <svg viewBox="0 0 16 16"><path d="M3 8h10"/></svg>
        </button>
        <button class="window-button" id="maximize" title="Maximize" aria-label="Maximize">
          <svg viewBox="0 0 16 16"><rect x="3" y="3" width="10" height="10" rx=".6"/></svg>
        </button>
        <button class="window-button close" id="close" title="Close" aria-label="Close">
          <svg viewBox="0 0 16 16"><path d="m4 4 8 8M12 4l-8 8"/></svg>
        </button>
      </div>
    </div>
  `;

  const get = id => shadow.getElementById(id);
  const bind = (id, action) => get(id).addEventListener("click", action);
  bind("back", () => window.vexelDesktop.back());
  bind("forward", () => window.vexelDesktop.forward());
  bind("reload", () => window.vexelDesktop.reload());
  bind("minimize", () => window.vexelDesktop.minimize());
  bind("maximize", () => window.vexelDesktop.toggleMaximize());
  bind("close", () => window.vexelDesktop.close());

  const maximizeButton = get("maximize");
  function setWindowState(state) {
    const maximized = Boolean(state && state.maximized);
    maximizeButton.title = maximized ? "Restore" : "Maximize";
    maximizeButton.setAttribute("aria-label", maximizeButton.title);
    maximizeButton.innerHTML = maximized
      ? '<svg viewBox="0 0 16 16"><path d="M5 5V3h8v8h-2M3 5h8v8H3z"/></svg>'
      : '<svg viewBox="0 0 16 16"><rect x="3" y="3" width="10" height="10" rx=".6"/></svg>';
  }

  function setNavigationState(state) {
    get("back").disabled = !state?.canGoBack;
    get("forward").disabled = !state?.canGoForward;
  }

  const bar = shadow.querySelector(".bar");
  bar.addEventListener("dblclick", event => {
    if (!event.target.closest("button")) window.vexelDesktop.toggleMaximize();
  });

  document.documentElement.appendChild(host);

  const offsetStyle = document.createElement("style");
  offsetStyle.id = OFFSET_STYLE_ID;
  offsetStyle.textContent = `
    #sidebar {
      top: ${BAR_HEIGHT}px !important;
      bottom: auto !important;
      height: calc(100vh - ${BAR_HEIGHT}px) !important;
      box-sizing: border-box !important;
    }
    header { top: ${BAR_HEIGHT}px !important; }
    .skip:focus { top: ${BAR_HEIGHT}px !important; }
  `;
  document.head.appendChild(offsetStyle);

  if (!document.getElementById(SPACER_ID)) {
    const spacer = document.createElement("div");
    spacer.id = SPACER_ID;
    spacer.setAttribute("aria-hidden", "true");
    spacer.style.cssText = `display:block!important;width:100%!important;height:${BAR_HEIGHT}px!important;min-height:${BAR_HEIGHT}px!important;max-height:${BAR_HEIGHT}px!important;flex:none!important;margin:0!important;padding:0!important;border:0!important;pointer-events:none!important;`;
    document.body.prepend(spacer);
  }

  window.vexelDesktop.onWindowState(setWindowState);
  window.vexelDesktop.onNavigationState(setNavigationState);
  window.vexelDesktop.getWindowState().then(setWindowState).catch(() => {});
  window.vexelDesktop.getNavigationState().then(setNavigationState).catch(() => {});
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", installChrome, { once: true });
} else {
  installChrome();
}
