# Fanny

A responsive browser interface with customizable shortcuts, multiple tabs, and Scramjet v2 remote browsing.

## Run in a browser locally

Install the dependencies and start both the web app and its local Wisp transport:

```sh
npm install
npm run dev
```

Open <http://127.0.0.1:4141>. Keep the terminal running while browsing. The web app and Wisp service bind to loopback only; the local Wisp service also blocks loopback and private-network targets.

Build the static interface and Scramjet runtime assets with `npm run build`.

## Scramjet v2

Local development settings are kept separate from the UI in [engine.config.js](./engine.config.js). The app registers the service worker in [public/sw.js](./public/sw.js), while [dev-server.js](./dev-server.js) starts the local Wisp WebSocket transport.

The local Wisp server is for development on this device only. For an authorized remote deployment, use HTTPS and a separately hosted Wisp endpoint, update the engine settings, and do not expose the development server to a network. Review the Scramjet v2 package's AGPL-3.0-only license before distributing a deployment.

## Interface features

- Open, switch, and close tabs; tab overflow scrolls horizontally.
- Back, forward, reload, home, address/search controls, and keyboard shortcuts.
- Add, rename, remove, and reorder shortcuts; they persist in local storage.
- Responsive layouts, visible keyboard focus, reduced-motion support, and labeled controls.
- Seeded local sample, loading, and unavailable-page tabs for interface previews.
