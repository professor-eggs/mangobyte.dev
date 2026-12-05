import MarkdownIt from "markdown-it";

const markdown = new MarkdownIt({ html: false });
const files = import.meta.glob("../content/**/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});
const images = import.meta.glob(
  "../content/**/*.{png,jpg,jpeg,gif,webp,avif,svg}",
  { eager: true, query: "?url", import: "default" },
);
export const entries = new Map();
const folderName = (path) => path.split("/").at(-1).replaceAll("-", " ");
function folder(path) {
  if (!entries.has(path)) {
    const parent = path.split("/").slice(0, -1).join("/");
    entries.set(path, { title: folderName(path), children: [], parent });
    if (path) folder(parent).children.push(path);
  }
  return entries.get(path);
}
for (const [path, source] of Object.entries(files)) {
  const parts = path.slice("../content/".length).split("/");
  const filename = parts.pop();
  const isIndex = filename === "index.md";
  const parent = (isIndex ? parts.slice(0, -1) : parts).join("/");
  const id = isIndex
    ? parts.join("/")
    : [...parts, filename.slice(0, -3)].join("/");
  const doc = new DOMParser().parseFromString(
    markdown.render(source),
    "text/html",
  ).body;
  const title = doc.querySelector("h1")?.textContent || folderName(id);
  if (filename === "_index.md") {
    folder(parts.join("/")).title = title;
    continue;
  }
  doc.querySelector("h1")?.remove();
  const summaryNode =
    doc.firstElementChild?.tagName === "P" ? doc.firstElementChild : null;
  const summary = summaryNode?.textContent || "";
  summaryNode?.remove();
  for (const img of doc.querySelectorAll("img")) {
    const src = img.getAttribute("src");
    if (/^https?:\/\//i.test(src)) continue;
    const resolved = new URL(src, "https://local/" + path.slice(3)).pathname;
    const asset = images[".." + decodeURIComponent(resolved)];
    if (!asset) throw new Error("Missing image " + src + " in " + path);
    img.setAttribute("src", asset);
  }
  entries.set(id, { title, summary, doc, parent });
  folder(parent).children.push(id);
}
export function renderNode(h, node) {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  const tag = node.localName;
  let el = h[tag];
  if (!el) return node.textContent;
  for (const { name, value } of node.attributes) el = el.attr(name, value);
  if (!el.children) return el;
  return el.children(
    ...Array.from(node.childNodes, (child) => renderNode(h, child)),
  );
}
