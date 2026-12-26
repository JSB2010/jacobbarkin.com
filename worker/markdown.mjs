import { parse } from "parse5";

// Buttons and fields do nothing outside a browser.
const skipped = new Set(["canvas", "dialog", "iframe", "label", "script", "select", "style", "svg", "textarea"]);
const inline = new Set(["a", "abbr", "b", "cite", "code", "em", "i", "img", "picture", "small", "span", "strong", "sub", "sup", "time"]);

const oneLine = text => text.trim().replace(/\s*\n\s*/g, " ");
const plainText = node => node.value ?? (node.childNodes ?? []).map(plainText).join("");

const attributes = node => Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value]));
const findAll = (node, tag) =>
  (node.childNodes ?? []).flatMap(child => child.tagName === tag ? child : findAll(child, tag));

// shortcut: covers the elements this site uses, add blockquote, hr or tables without a thead when a page needs one.
function render(node, base) {
  if (node.nodeName === "#text") return node.value.replace(/\s+/g, " ").replace(/[\\`*[\]<]/g, "\\$&");
  const { tagName: tag, childNodes: children = [], parentNode: parent } = node;
  const attrs = attributes(node);
  if (node.nodeName === "#comment" || skipped.has(tag) || "hidden" in attrs ||
    "data-browser-only" in attrs || attrs["aria-hidden"] === "true") return "";
  // Screenshot previews are content. Keep the image once, without the viewer's controls or dialog.
  if (tag === "button") return findAll(node, "img").map(image => render(image, base)).join(" ");
  if (tag === "br") return "\\\n";
  if (tag === "img") return attrs.alt ? `![${attrs.alt.replace(/[\\[\]]/g, "\\$&")}](${new URL(attrs.src, base)})` : "";
  // Four backticks, in case the code is a Markdown document with its own fences.
  if (tag === "pre") return `\n\n\`\`\`\`\n${plainText(node).trim()}\n\`\`\`\`\n\n`;
  if (tag === "code") return `\`${plainText(node)}\``;

  let text = "";
  for (const [index, child] of children.entries()) {
    const part = render(child, base);
    // CSS keeps neighboring labels and dates apart. The HTML has no space between them.
    const apart = child.tagName === "time" || (inline.has(child.tagName) && inline.has(children[index - 1]?.tagName));
    text += (apart && /\S$/.test(text) && /^\S/.test(part) ? " " : "") + part;
  }
  if (tag === "td" || tag === "th") return `| ${oneLine(text).replaceAll("|", "\\|")} `;
  if (!text.trim()) return inline.has(tag) ? text : "";
  const wrap = (before, after) => text.replace(/^(\s*)(.*?)(\s*)$/s, (_, start, words, end) => start + before + words + after + end);

  switch (tag) {
    case "a": return attrs.href ? wrap("[", `](${new URL(attrs.href, base)})`).replace(/ {2,}/g, " ") : text;
    case "b": case "strong": return wrap("**", "**");
    case "cite": case "em": case "i": return wrap("*", "*");
    case "h1": case "h2": case "h3": case "h4": case "h5": case "h6":
      return `\n\n${"#".repeat(tag[1])} ${oneLine(text)}\n\n`;
    case "li": {
      const marker = parent.tagName === "ol" ? `${parent.childNodes.filter(item => item.tagName === "li").indexOf(node) + 1}. ` : "- ";
      return `\n${marker}${text.trim().replaceAll("\n", "\n" + " ".repeat(marker.length))}`;
    }
    case "tr": {
      const columns = children.filter(cell => cell.tagName).length;
      return `\n${text.trim()} |${parent.tagName === "thead" ? "\n" + "| --- ".repeat(columns) + "|" : ""}`;
    }
    case "thead": case "tbody": return text;
    default: return inline.has(tag) ? text : `\n\n${text.trim()}\n\n`;
  }
}

function toMarkdown(page, base) {
  const [content] = [...findAll(page, "main"), ...findAll(page, "body")];
  return render(content, base).replace(/ +$/gm, "").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

/** Quality of the first type that the Accept header names, so list the most specific one first. */
function quality(accept, ...types) {
  const ranges = accept.toLowerCase().split(",");
  const range = types.map(type => ranges.find(part => part.split(";")[0].trim() === type)).find(Boolean);
  return range ? Number(range.match(/;\s*q=([\d.]+)/)?.[1] ?? 1) : 0;
}

/** Browsers get HTML. An agent that sends Accept: text/markdown gets the same page as Markdown. */
export async function negotiateMarkdown(request, fetchPage) {
  const accept = request.headers.get("Accept") ?? "";
  const wanted = quality(accept, "text/markdown");
  const markdown = ["GET", "HEAD"].includes(request.method) && wanted > 0 &&
    wanted >= quality(accept, "text/html", "text/*", "*/*");
  if (markdown) {
    request = new Request(request);
    // An ETag from the HTML would return 304 for a Markdown copy the agent doesn't have.
    request.headers.delete("If-None-Match");
  }
  let page = await fetchPage(request);
  if (!page.headers.get("Content-Type")?.startsWith("text/html")) return page;
  // HEAD needs the page too, for its robots tags. The runtime leaves the body out of the reply.
  if (markdown && request.method === "HEAD") page = await fetchPage(new Request(request, { method: "GET" }));
  const headers = new Headers(page.headers);
  headers.append("Vary", "Accept");
  if (!markdown) return new Response(page.body, { status: page.status, headers });

  // Without scripts, the parser reads <noscript> as part of the page.
  const html = parse(await page.text(), { scriptingEnabled: false });
  headers.set("Content-Type", "text/markdown; charset=utf-8");
  headers.delete("ETag");
  headers.delete("Content-Length");
  // Markdown has no <meta>, so noindex moves to a header.
  for (const { name, content } of findAll(html, "meta").map(attributes)) {
    if (name === "robots") headers.append("X-Robots-Tag", content);
  }
  return new Response(toMarkdown(html, request.url), { status: page.status, headers });
}
