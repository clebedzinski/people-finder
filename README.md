# People Finder

A personal tool for finding public creator, gaming, coding, music and writing profiles by name or handle.

## Run it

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
