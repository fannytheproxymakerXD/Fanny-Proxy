import { defaultConfigDev } from "@mercuryworkshop/scramjet";
import { Controller } from "@mercuryworkshop/scramjet-controller";
import LibcurlClient from "@mercuryworkshop/libcurl-transport";
import { UrlWatcherPlugin } from "@mercuryworkshop/scramjet-utils";

export async function initializeScramjet(config) {
  if (!("serviceWorker" in navigator)) {
    throw new Error("This browser does not support service workers.");
  }
  if (!window.isSecureContext) {
    throw new Error("Scramjet requires HTTPS or a localhost address.");
  }
  if (!config.wispUrl || !config.serviceWorkerUrl || !config.prefix) {
    throw new Error("Scramjet deployment settings are incomplete.");
  }

  const registration = await navigator.serviceWorker.register(config.serviceWorkerUrl, {
    scope: config.serviceWorkerScope
  });
  await navigator.serviceWorker.ready;
  const worker = navigator.serviceWorker.controller || registration.active;
  if (!worker) {
    throw new Error("The Scramjet service worker did not activate.");
  }

  const controller = new Controller({
    serviceworker: worker,
    transport: new LibcurlClient({ wisp: config.wispUrl }),
    config: { prefix: config.prefix },
    scramjetConfig: defaultConfigDev
  });
  await controller.wait();
  return controller;
}

export function createScramjetFrame(controller, iframe, onUrlChange) {
  const urlWatcher = new UrlWatcherPlugin(onUrlChange);
  return controller.createFrame(iframe, { plugins: [urlWatcher] });
}
