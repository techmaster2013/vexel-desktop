# vexel-desktop
electron app for vexel because im bored

## What it does

Vexel Desktop is a lightweight Electron shell for the live Vexel website:

- Loads [Vexel](https://techmaster2013.github.io/vexel/) directly.
- Picks up website updates whenever the page is loaded or refreshed.
- Keeps Node.js integration disabled in the website renderer.
- Opens links outside Vexel in your default browser.

The website itself stays in the Vexel repository. This repository contains the desktop wrapper.

## Run locally

Requires Node.js and npm.

```sh
npm install
npm start
```

## Build installers

```sh
npm run dist
```

Or build for one platform:

```sh
npm run dist:win
npm run dist:mac
npm run dist:linux
```

Installers are written to the `dist/` directory.

## License

GNU GPL-3.0-or-later. See [LICENSE](LICENSE).
