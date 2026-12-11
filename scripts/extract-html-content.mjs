import fs from "node:fs";

const html = fs.readFileSync("futureflip-website.html", "utf8");
const cleaned = html
  .replace(/src="data:image\/[^"]+"/g, 'src=""')
  .replace(/<script[\s\S]*?<\/script>/gi, "")
  .replace(/<style[\s\S]*?<\/style>/gi, "");

const sections = [
  ...cleaned.matchAll(/<section[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/section>/gi),
];

let out =
  "# Content extracted from futureflip-website.html\n\n" +
  "Draft AI HTML only. Prefer docs/PRD.md for conflicts. Never invent facts.\n" +
  "Where source conflicts or is missing: To be announced.\n\n";

for (const match of sections) {
  const id = match[1];
  const body = match[2]
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/h[1-6]>/gi, "\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  out += `## Section: ${id}\n\n${body}\n\n---\n\n`;
}

fs.mkdirSync("docs/content", { recursive: true });
fs.writeFileSync("docs/content/from-html-draft.md", out);
console.log(`sections=${sections.length} chars=${out.length}`);
