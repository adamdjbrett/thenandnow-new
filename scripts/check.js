// Run after the build: every known URL exists, every internal link resolves, the feeds agree.
import { existsSync, globSync, readFileSync } from "node:fs";
import { posix } from "node:path";

const read = (file) => readFileSync(`_site/${file}`, "utf8");
const origin = "https://thenandnow.us";
const errors = new Set();

const fileFor = (path) => {
  const file = path.endsWith("/") ? `${path}index.html` : path;
  return existsSync(`_site${file}`) && /\.[^/]+$|\/LICENSE$/.test(file) ? file : null;
};

for (const url of readFileSync("scripts/urls.txt", "utf8").split("\n").filter(Boolean)) {
  if (!fileFor(url)) errors.add(`Missing URL: ${url}`);
}

const pages = globSync("**/*.html", { cwd: "_site" });
for (const page of pages) {
  const html = read(page).replace(/<script(?![^>]*src)[^]*?<\/script>|<style[^]*?<\/style>/g, "");
  const links = [...html.matchAll(/\s(?:href|src|poster)="([^"]*)"/g)].map((match) => match[1]);
  for (const [, srcset] of html.matchAll(/\ssrcset="([^"]*)"/g)) {
    links.push(...srcset.split(",").map((part) => part.trim().split(/\s+/)[0]));
  }
  for (const link of links) {
    const url = new URL(link.replaceAll("&amp;", "&"), new URL(posix.join("/", page), origin));
    if (url.origin !== origin) continue;
    const file = fileFor(decodeURIComponent(url.pathname));
    if (!file) errors.add(`${page}: broken link ${link}`);
    else if (url.hash && !read(file).includes(`id="${url.hash.slice(1)}"`)) errors.add(`${page}: no such id ${link}`);
  }
}

const find = (file, pattern) => [...read(file).matchAll(pattern)].map((match) => match[1]).join();
const entries = JSON.parse(read("feed.json")).items.map((item) => item.url).join();
if (!entries) errors.add("feed.json is empty");
if (find("feed.xml", /<entry>[^]*?<link href="([^"]+)"/g) !== entries) errors.add("feed.xml and feed.json differ");
if (find("feed.rss", /<item[^]*?<link>([^<]+)/g) !== entries) errors.add("feed.rss and feed.json differ");
if (find("twtxt.txt", /^\d{4}-.*\s(\S+)$/gm) !== entries) errors.add("twtxt.txt and feed.json differ");
for (const file of globSync("**/{metadata,manifest}.json", { cwd: "_site" })) JSON.parse(read(file));
for (const page of pages) {
  for (const [, json] of read(page).matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)) JSON.parse(json);
}

for (const error of errors) console.error(error);
console.log(errors.size ? `${errors.size} problems` : `${pages.length} pages checked, no problems`);
process.exitCode = errors.size ? 1 : 0;
