import { controllerPath } from "@mercuryworkshop/scramjet-controller/path";
import { scramjetPath } from "@mercuryworkshop/scramjet/path";
import { viteStaticCopy } from "vite-plugin-static-copy";

export default {
  plugins: [
    viteStaticCopy({
      structured: false,
      targets: [
        { src: `${scramjetPath}/*`, dest: "scramjet" },
        { src: `${controllerPath}/*`, dest: "controller" }
      ]
    })
  ],
  server: {
    host: "127.0.0.1",
    port: 4141,
    strictPort: true
  }
};
