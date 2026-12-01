// Turns the client build into real HTML pages.
//
// `vite build` produces dist/index.html with an empty #root. This script loads
// the server build of the app (dist-ssr/entry-server.js), renders every route
// in src/routes.js to a string, and writes it into a copy of that template as
// dist/<route>/index.html — with the page's own title, description, canonical
// URL and Open Graph tags — then writes sitemap.xml from the same list.
// The browser bundle hydrates the HTML it finds instead of building the page.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const ssrDir = join(root, "dist-ssr");

const { render, routes, SITE_URL } = await import(
  pathToFileURL(join(ssrDir, "entry-server.js")).href
);

const template = await readFile(join(dist, "index.html"), "utf8");
const HEAD_RE = /<!-- page-head:start[\s\S]*?<!-- page-head:end -->/;
if (!HEAD_RE.test(template) || !template.includes("<!--app-html-->")) {
  throw new Error("index.html is missing the page-head or app-html markers");
}

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const urlFor = (path) => (path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`);

for (const route of routes) {
  const url = urlFor(route.path);
  const head = [
    `<title>${esc(route.title)}</title>`,
    `<meta name="description" content="${esc(route.description)}" />`,
    route.noindex ? `<meta name="robots" content="noindex" />` : `<link rel="canonical" href="${url}" />`,
    `<meta property="og:title" content="${esc(route.title)}" />`,
    `<meta property="og:description" content="${esc(route.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta name="twitter:title" content="${esc(route.title)}" />`,
    `<meta name="twitter:description" content="${esc(route.description)}" />`,
  ].join("\n    ");

  const html = template
    .replace(HEAD_RE, () => head)
    .replace("<!--app-html-->", () => render(route.path));

  // Flat files (about.html, projects/uartx.html): with cleanUrls in
  // vercel.json they are served at /about and /projects/uartx exactly.
  const outFile = route.path === "/" ? join(dist, "index.html") : join(dist, `${route.path}.html`);
  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, html);
  console.log(`prerendered ${route.path}`);
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .filter((r) => !r.noindex)
  .map(
    (r) => `  <url>
    <loc>${urlFor(r.path)}</loc>
    <lastmod>${today}</lastmod>
    <priority>${r.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;
await writeFile(join(dist, "sitemap.xml"), sitemap);
console.log("wrote sitemap.xml");

await rm(ssrDir, { recursive: true, force: true });
