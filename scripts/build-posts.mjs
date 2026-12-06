import { execFileSync } from "node:child_process";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const blogRoot = path.resolve(here, "..");
const postsDir = path.join(blogRoot, "posts");
const outputFile = path.join(postsDir, "posts.json");

const stripQuotes = (value) => {
  const text = value.trim();
  if (
    (text.startsWith('"') && text.endsWith('"')) ||
    (text.startsWith("'") && text.endsWith("'"))
  ) {
    return text.slice(1, -1);
  }
  return text;
};

const readFrontmatter = (source) => {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: source };

  const data = {};
  match[1].split(/\r?\n/).forEach((line) => {
    const separator = line.indexOf(":");
    if (separator < 1) return;
    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1);
    data[key] = stripQuotes(value);
  });

  return { data, body: source.slice(match[0].length) };
};

const plainText = (value) =>
  value
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[`*_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const firstHeading = (body) => {
  const heading = body.match(/^#\s+(.+)$/m);
  return heading ? plainText(heading[1]) : "";
};

const localDate = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

const gitDate = (fullPath) => {
  try {
    const repoRoot = execFileSync("git", ["rev-parse", "--show-toplevel"], {
      cwd: blogRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    const relativeToRepo = path.relative(repoRoot, fullPath).split(path.sep).join("/");
    const dates = execFileSync(
      "git",
      ["log", "--follow", "--format=%cs", "--", relativeToRepo],
      { cwd: repoRoot, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
    )
      .trim()
      .split(/\r?\n/)
      .filter(Boolean);

    return dates.length ? dates[dates.length - 1] : "";
  } catch {
    return "";
  }
};

const walk = async (dir) => {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(fullPath)));
    } else if (entry.name.toLowerCase().endsWith(".md")) {
      files.push(fullPath);
    }
  }

  return files;
};

const files = (await walk(postsDir)).sort();

const posts = [];

for (const fullPath of files) {
  const source = await readFile(fullPath, "utf8");
  const { data, body } = readFrontmatter(source);
  const relativeFile = path.relative(postsDir, fullPath).split(path.sep).join("/");
  const date = data.date || gitDate(fullPath) || localDate();
  const parts = relativeFile.split("/");
  const folder = parts.length > 1 ? parts.slice(0, -1).join("/") : "";
  const fallbackTitle = path.basename(relativeFile, path.extname(relativeFile)).replace(/^\d+[.\-_ ]*/, "");
  const title = data.title || firstHeading(body) || fallbackTitle;
  const slug =
    data.slug ||
    fallbackTitle
      .toLowerCase()
      .replace(/[^\w\u4e00-\u9fa5-]+/g, "-")
      .replace(/^-+|-+$/g, "") ||
    "post";

  posts.push({
    slug,
    title,
    date,
    file: relativeFile,
    folder,
    reading: Number(data.reading) || Math.max(1, Math.ceil(body.length / 400)),
    accent: data.accent || "#5ce1e6",
    cover: data.cover || "</>",
  });
}

posts.sort(
  (a, b) => String(b.date).localeCompare(String(a.date)) || a.title.localeCompare(b.title, "zh-CN")
);

await writeFile(outputFile, `${JSON.stringify(posts, null, 2)}\n`, "utf8");
console.log(`[posts] ${posts.length} article(s) → ${path.relative(blogRoot, outputFile)}`);
