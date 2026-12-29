import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const { version } = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };

// The author's own site, or a check that wants to be it (DD_OWNER_BUILD=1). Only that build knows the author's database.
const { VERCEL_GIT_REPO_OWNER: owner, VERCEL_GIT_REPO_SLUG: repository, DD_OWNER_BUILD } = process.env;
const ownerBuild = DD_OWNER_BUILD === "1" || /^holtropaf\/deepdive$/i.test(`${owner}/${repository}`);

// Gives the service worker the list of files of this build, so the app opens without internet.
const offline = (): Plugin => ({
  name: "deepdive-offline",
  closeBundle() {
    const files = (readdirSync("dist", { recursive: true, withFileTypes: true }))
      .filter((file) => file.isFile() && !["sw.js", "index.html"].includes(file.name))
      .map((file) => join(file.parentPath, file.name).replace(/^dist/, ""));
    const worker = readFileSync("dist/sw.js", "utf8")
      .replace('"__BUILD__"', JSON.stringify(`${version}-${Date.now()}`))
      .replace("/*__FILES__*/[]", JSON.stringify(["/", ...files]));
    writeFileSync("dist/sw.js", worker);
  },
});

// `npm run onefile`: the whole app in one HTML file, to open and look at.
const oneFile = (): Plugin => ({
  name: "deepdive-onefile",
  closeBundle() {
    const dir = "onefile/assets";
    const files = readdirSync(dir);
    const text = (end: string) => files.filter((name) => name.endsWith(end)).map((name) => readFileSync(join(dir, name), "utf8")).join("\n");
    const icon = `data:image/svg+xml;base64,${readFileSync("public/logo.svg").toString("base64")}`;
    const page = readFileSync("onefile/index.html", "utf8")
      .replace(/\s*<(script type="module"|link rel="(stylesheet|manifest|modulepreload|apple-touch-icon)")[^>]*>(<\/script>)?/g, "")
      .replace(/href="[^"]*logo\.svg"/, () => `href="${icon}"`)
      .replace("</head>", () => `<style>${text(".css")}</style></head>`)
      .replace("</body>", () => `<script type="module">${text(".js").replace(/<\/script/g, "<\\/script")}</script></body>`);
    rmSync("onefile", { recursive: true });
    writeFileSync("deepdive.html", page);
  },
});

export default defineConfig(({ mode }) => ({
  plugins: [react(), mode === "onefile" ? oneFile() : offline()],
  build: mode === "onefile" ? { outDir: "onefile", assetsInlineLimit: 10_000_000, copyPublicDir: false, rolldownOptions: { output: { codeSplitting: false } } } : { assetsInlineLimit: 0 },
  define: { __APP_VERSION__: JSON.stringify(version), __OWNER_BUILD__: JSON.stringify(ownerBuild && mode !== "onefile") },
}));
