# People Finder

A personal tool for finding public creator, gaming, coding, music and writing profiles by name or handle.

## Standalone web app (docs folder)

`docs/` is a full-screen web app that runs on its own (GitHub Pages), with no Claude needed. It searches Google results through Serper.dev using a free key the user pastes into Settings (2,500 free searches, no card). Everything is stored in the browser. It can be added to the home screen as an app.

## Phone version inside Claude

`app/index.html` is the version that runs inside the Claude app. It searches the web for each category, shows what it finds as cards in tabs (only categories with results get a tab), and keeps saved finds, favorites, custom categories, custom sites and templates in your Claude account. Results can be downloaded as a page.

## Computer version

## Easy start (Windows)

1. Install Node.js once from https://nodejs.org (the big green button, then click through the installer).
2. On this page click the green **Code** button, then **Download ZIP**, and unzip it somewhere you like (for example a new folder in `C:\`).
3. Double-click **Start People Finder.bat**. Your browser opens the app. Close the black window to stop it.

## Run it (command line)

```
node server.js
```

Open http://localhost:3000. Needs Node 18 or newer, no installs. The server only listens on your own computer.

- **With the server**: guessed profile addresses (for example `janedoe`, `jane.doe`) are checked for real, and only categories that turn up something get a tab.
- **Without it** (the page opened or hosted as plain files): every enabled category gets a tab of search links instead.

## Features

- Results in category tabs, shown only when they have content
- Suggested alternate names (nicknames, plus display names found on matching pages)
- Your own categories and sites, with `{q}` (the typed name) and `{h}` (a guessed handle) in the URLs
- Templates that remember which categories and sites are ticked
- Save any result, and favorite names
- Backup: export and import everything as one JSON file

## Where data lives

Settings, templates, saved results and favorites are kept in the browser's localStorage. The app and the server never write files. Export only creates a file when you click it.

## Notes

- A matching handle does not prove it is the same person, so treat hits as leads.
- Some sites block automated checks. Those are link-only.
- Adult, dating, messaging, shopping, fitness, professional and people-search sites are not included.
