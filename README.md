# Campus Aura

Campus Aura is a modern digital campus dashboard concept for Theme 4: The Modern Digital Campus Experience.

It uses a split file system with HTML, CSS, JavaScript, Node.js, Python, and C so the hackathon project can show both product design and technical depth.

## What is included

- `web`: student, parent, and institution dashboard using HTML, CSS, and JavaScript
- `server-node`: Node.js server with API endpoints
- `tools-python`: impact and risk analytics
- `native-c`: attendance calculation module
- `docs`: architecture notes

## Run the project

Open the web app directly:

```bash
web/index.html
```

Run the Node.js web server:

```bash
npm run web
```

Then open:

```bash
http://localhost:3000
```

Run the Python impact report:

```bash
npm run python:report
```

Build and run the C attendance calculator:

```bash
npm run c:build
npm run c:run
```

The C step needs GCC, MinGW, MSYS2, or another C compiler installed.

## Step-by-step platform plan

1. Web: open `web/index.html` in a browser or run `npm run web`.
2. Android: convert the web app into a PWA install, or wrap it with Capacitor after adding a build system.
3. Windows and macOS: package the same web app with Electron or Tauri.
4. Backend: add authentication, school data APIs, role-based permissions, and notification delivery.
5. Scale: integrate with ERP, LMS, transport, payment, and messaging systems.

## Suggested hackathon submission format

Teams should submit a short slide deck, clickable wireframe or prototype, and a five-minute live pitch. The pitch should prove the problem, show the dashboard, explain the innovation feature, and quantify time or cost saved.
