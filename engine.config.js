// Local development settings. Use HTTPS and a separately managed Wisp endpoint
// for any non-local deployment; never expose this development Wisp server.
const engineConfig = Object.freeze({
  engine: "scramjet-v2",
  enabled: true,
  wispUrl: "ws://127.0.0.1:4142/",
  serviceWorkerUrl: "/sw.js",
  serviceWorkerScope: "/",
  prefix: "/~/sj/",
  searchUrlTemplate: "https://www.google.com/search?q="
});

export default engineConfig;
