import { build } from "esbuild";
import { rm, readFile, writeFile } from "node:fs/promises";
await rm("docs/bundle", { recursive: true, force: true });
await build({
  entryPoints: ["app/main.tsx"],
  outdir: "docs/bundle",
  platform: "browser",
  format: "esm",
  splitting: true,
  bundle: true,
  minify: true,
  target: "es2021",
  jsx: "automatic",
  legalComments: "eof",
  define: { "process.env.NODE_ENV": '"production"' },
  loader: { ".woff2": "file", ".woff": "file" },
  external: ["../media/*"],
  logLevel: "info",
});
const notices = [];
for (const pkg of [
  "@fontsource/cormorant-garamond",
  "@fontsource-variable/dm-sans",
  "react",
  "react-dom",
  "scheduler",
  "lucide-react",
  "three",
]) {
  notices.push(
    pkg + "\n" + (await readFile("node_modules/" + pkg + "/LICENSE", "utf8")),
  );
}
await writeFile("docs/bundle/NOTICE.txt", notices.join("\n\n"));
