# Campus Aura Split File System

This project is split by technology so it is easy to present in a hackathon.

## Folders

- `web`: HTML, CSS, JavaScript, PWA manifest, icon, and service worker.
- `server-node`: Node.js API and static file server.
- `tools-python`: Python analytics for impact, cost saving, and risk scoring.
- `native-c`: C program for fast attendance calculations.
- `docs`: architecture and presentation notes.

## How the pieces connect

1. The user opens the dashboard from `web/index.html` or through the Node server.
2. The Node server can expose school data through `/api/dashboard`.
3. Python scripts calculate measurable impact for judges and institutions.
4. C code demonstrates a native calculation layer that can later be reused through bindings.

## Next build steps

1. Connect `web/app.js` to `/api/dashboard`.
2. Add real login and role permissions.
3. Store data in SQLite, PostgreSQL, or Firebase.
4. Wrap the web app with Capacitor for Android.
5. Wrap the same app with Electron or Tauri for Windows and macOS.
