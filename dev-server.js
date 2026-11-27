import { createServer as createHttpServer } from "node:http";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";
import { createServer as createViteServer } from "vite";

const host = "127.0.0.1";
const wispPort = 4142;
const webPort = 4141;

wisp.options.allow_private_ips = false;
wisp.options.allow_loopback_ips = false;

const wispHttpServer = createHttpServer((_request, response) => {
  response.writeHead(426, { "Content-Type": "text/plain" });
  response.end("Wisp is available over WebSocket only.");
});
wispHttpServer.on("upgrade", (request, socket, head) => {
  wisp.routeRequest(request, socket, head);
});

await new Promise((resolve, reject) => {
  wispHttpServer.once("error", reject);
  wispHttpServer.listen(wispPort, host, resolve);
});

const vite = await createViteServer();
try {
  await vite.listen();
} catch (error) {
  await new Promise((resolve) => wispHttpServer.close(resolve));
  throw error;
}

console.log(`Fanny is ready at http://${host}:${webPort}/`);
console.log(`Local Wisp transport is listening at ws://${host}:${wispPort}/`);
console.log("Both development services are bound to loopback only.");

let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  await vite.close();
  await new Promise((resolve) => wispHttpServer.close(resolve));
}

process.once("SIGINT", () => void stop());
process.once("SIGTERM", () => void stop());
