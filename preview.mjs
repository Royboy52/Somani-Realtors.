import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";

const base = "/Somani-Realtors./",
  root = resolve("docs");
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};
createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    if (path === "/" || path === base.slice(0, -1)) {
      res.writeHead(302, { Location: base });
      res.end();
      return;
    }
    if (!path.startsWith(base)) throw Error();
    const file = resolve(
      root,
      decodeURIComponent(path.slice(base.length)) || "index.html",
    );
    if (!file.startsWith(root + sep)) throw Error();
    const data = await readFile(file);
    res.setHeader("Content-Type", types[extname(file)] || "text/plain");
    res.setHeader("Accept-Ranges", "bytes");
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
    if (range) {
      const start = Number(range[1]),
        end = Math.min(Number(range[2] || data.length - 1), data.length - 1);
      if (start > end) {
        res.writeHead(416);
        res.end();
        return;
      }
      res.writeHead(206, {
        "Content-Range": "bytes " + start + "-" + end + "/" + data.length,
        "Content-Length": end - start + 1,
      });
      res.end(data.subarray(start, end + 1));
      return;
    }
    res.setHeader("Content-Length", data.length);
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
}).listen(4182, "127.0.0.1", () =>
  console.log("Preview at http://127.0.0.1:4182" + base),
);
