# vexel-desktop

electron app for vexel because im bored

## What it does

Vexel Desktop is a lightweight Electron shell for the live Vexel website:

- Loads [Vexel](https://techmaster2013.github.io/vexel/) directly.
- Picks up website updates whenever the page is loaded or refreshed.
- Uses a frameless desktop window with draggable title-bar space and native window controls.
- Keeps the website isolated from Node.js APIs.
- Opens external links in your default browser.
- Keeps the Vexel sidebar and sticky page header below the desktop title bar.

The website itself stays in the Vexel repository. This repository contains the desktop wrapper.

## Run locally

Requires Node.js and npm.

```sh
npm install
npm start
```

## Build the Windows installer

On Windows:

```powershell
npm install
npm run dist:win
```

The installer is written to `dist/Vexel Desktop-1.0.0-Setup.exe`. The Windows icon is generated from `assets/favicon.png` during the build.

A Windows installer is also built automatically by the **Windows installer** GitHub Actions workflow. Download the `Vexel-Desktop-Windows` artifact from the workflow run.

## Build for other platforms

```sh
npm run dist:mac
npm run dist:linux
```

Installers are written to the `dist/` directory.

## License

GNU GPL-3.0-or-later. See [LICENSE](LICENSE).
