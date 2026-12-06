import { spawn } from "node:child_process";
import { watch } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const buildScript = path.join(here, "build-posts.mjs");
const postsDir = path.resolve(here, "..", "posts");

let timer = null;

const rebuild = () => {
  const child = spawn(process.execPath, [buildScript], { stdio: "inherit" });
  child.once("exit", (code) => {
    if (code !== 0) console.error(`[posts] build failed with code ${code}`);
  });
};

watch(postsDir, { persistent: true, recursive: true }, (event, file) => {
  if (!file || !file.toLowerCase().endsWith(".md")) return;
  clearTimeout(timer);
  timer = setTimeout(rebuild, 150);
});

console.log("[posts] watching Markdown files; posts.json will rebuild automatically");
rebuild();
