const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("vexelDesktop", {
  minimize: () => ipcRenderer.send("vexel:minimize"),
  toggleMaximize: () => ipcRenderer.send("vexel:toggle-maximize"),
  close: () => ipcRenderer.send("vexel:close"),
  back: () => ipcRenderer.send("vexel:back"),
  forward: () => ipcRenderer.send("vexel:forward"),
  reload: () => ipcRenderer.send("vexel:reload"),
  retry: () => ipcRenderer.send("vexel:retry")
});

function installChrome() {
  if (!document.body || document.getElementById("vexel-desktop-chrome")) return;

  const style = document.createElement("style");
  style.id = "vexel-desktop-chrome-style";
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Silkscreen:wght@400;700&display=swap');
    #vexel-desktop-chrome {
      position: fixed; z-index: 2147483647; top: 0; left: 0; right: 0;
      height: 48px; color: #eee8ff; font-family: Arial, sans-serif;
      -webkit-app-region: drag;
    }
    #vexel-desktop-chrome .bar {
      height: 48px; display: grid; grid-template-columns: 1fr auto 1fr;
      align-items: center; padding: 0 9px 0 13px;
      background: linear-gradient(100deg,rgba(20,12,39,.94),rgba(70,31,116,.86) 48%,rgba(20,12,39,.94));
      backdrop-filter: blur(24px) saturate(155%); -webkit-backdrop-filter: blur(24px) saturate(155%);
      border-bottom: 1px solid rgba(190,150,255,.2); box-shadow: 0 5px 24px #0003;
    }
    #vexel-desktop-chrome .left, #vexel-desktop-chrome .right {
      display: flex; align-items: center; gap: 4px; -webkit-app-region: no-drag;
    }
    #vexel-desktop-chrome .right { justify-content: flex-end; gap: 2px; }
    #vexel-desktop-chrome button {
      width: 34px; height: 32px; display: grid; place-items: center;
      border: 1px solid transparent; border-radius: 7px; color: #e4d6fa;
      background: transparent; cursor: pointer; padding: 0;
    }
    #vexel-desktop-chrome button:hover { background: #c39aff24; border-color: #c39aff26; }
    #vexel-desktop-chrome button:active { background: #c39aff40; }
    #vexel-desktop-chrome button svg {
      width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.8;
      stroke-linecap: round; stroke-linejoin: round;
    }
    #vexel-desktop-chrome .brand {
      display: flex; align-items: center; justify-content: center; gap: 9px;
      font-family: 'Silkscreen', monospace; font-size: 15px; color: #f1e7ff;
      text-shadow: 0 0 18px #af70ff80; user-select: none; white-space: nowrap;
    }
    #vexel-desktop-chrome .brand img { width: 20px; height: 20px; object-fit: contain; border-radius: 4px; }
    #vexel-desktop-chrome .window-btn {
      width: 42px; height: 32px; border-radius: 5px; color: #e8ddf7;
    }
    #vexel-desktop-chrome .window-btn.close:hover {
      background: #c42d55; color: white; border-color: transparent;
    }
    #vexel-desktop-chrome .window-btn svg { width: 13px; height: 13px; stroke-width: 1.5; }
    @media (prefers-reduced-transparency: reduce) {
      #vexel-desktop-chrome .bar { backdrop-filter: none; background: #211239; }
    }
  `;

  const host = document.createElement("div");
  host.id = "vexel-desktop-chrome";
  host.innerHTML = `
    <div class="bar">
      <div class="left">
        <button id="back" title="Back" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M19 12H5m7 7-7-7 7-7"/></svg></button>
        <button id="forward" title="Forward" aria-label="Forward"><svg viewBox="0 0 24 24"><path d="M5 12h14m-7-7 7 7-7 7"/></svg></button>
        <button id="reload" title="Reload" aria-label="Reload"><svg viewBox="0 0 24 24"><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9a7 7 0 0 1 11.8-2L20 12M4 12l2.6 5a7 7 0 0 0 11.8-2"/></svg></button>
      </div>
      <div class="brand"><img src="https://techmaster2013.github.io/vexel/favicon.png" alt=""><span>Vexel</span></div>
      <div class="right">
        <button class="window-btn" id="minimize" title="Minimize" aria-label="Minimize"><svg viewBox="0 0 16 16"><path d="M3 8h10"/></svg></button>
        <button class="window-btn" id="maximize" title="Maximize" aria-label="Maximize"><svg viewBox="0 0 16 16"><rect x="3" y="3" width="10" height="10" rx=".5"/></svg></button>
        <button class="window-btn close" id="close" title="Close" aria-label="Close"><svg viewBox="0 0 16 16"><path d="m4 4 8 8M12 4l-8 8"/></svg></button>
      </div>
    </div>
  `;

  const bind = (id, action) => host.querySelector("#" + id).addEventListener("click", action);
  bind("back", () => window.vexelDesktop.back());
  bind("forward", () => window.vexelDesktop.forward());
  bind("reload", () => window.vexelDesktop.reload());
  bind("minimize", () => window.vexelDesktop.minimize());
  bind("maximize", () => window.vexelDesktop.toggleMaximize());
  bind("close", () => window.vexelDesktop.close());

  document.head.appendChild(style);
  document.body.prepend(host);

  const spacer = document.createElement("div");
  spacer.id = "vexel-desktop-chrome-spacer";
  spacer.style.cssText = "height:48px;width:100%;flex:none;pointer-events:none;";
  host.after(spacer);
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", installChrome, { once: true });
} else {
  installChrome();
}
