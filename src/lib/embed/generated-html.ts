import { html, parse, parseFragment, serialize, type DefaultTreeAdapterTypes as Tree } from "parse5";

const tags = new Set([
  "html", "head", "title", "body", "style", "main", "article", "section", "header", "footer", "aside", "nav",
  "h1", "h2", "h3", "h4", "h5", "h6", "p", "span", "div", "a", "img", "figure", "figcaption",
  "strong", "em", "small", "i", "b", "u", "s", "sup", "sub", "mark", "br", "hr", "wbr", "time",
  "ol", "ul", "li", "dl", "dt", "dd", "blockquote", "pre", "code", "details", "summary",
  "table", "caption", "thead", "tbody", "tfoot", "tr", "th", "td",
]);
const attributes = new Set(["class", "id", "lang", "dir", "role", "title", "hidden"]);
const imageAttributes = new Set(["alt", "height", "width", "loading", "decoding"]);
const protocols = new Set(["https:", "http:", "mailto:", "tel:"]);
const cssFunctions = new Set([
  "rgb", "rgba", "hsl", "hsla", "oklch", "color-mix", "linear-gradient", "radial-gradient", "conic-gradient",
  "var", "calc", "min", "max", "clamp", "repeat", "minmax", "fit-content", "scale", "rotate", "translate",
  "translatex", "translatey", "translate3d", "cubic-bezier", "steps", "not", "is", "where", "nth-child",
]);
const cssRules = new Set(["@media", "@supports", "@keyframes", "@layer", "@container"]);

// Keep static layout and typography. Reject whole style values with escapes,
// raw markup or unsupported directives/functions rather than rewriting them.
function staticCss(value: string) {
  if (value.includes("\\") || value.includes("<") || value.includes("/*")) return false;
  for (const match of value.matchAll(/@[-\w]*|[-\w]+/g)) {
    const token = match[0].toLowerCase();
    if (token.startsWith("@") && !cssRules.has(token)) return false;
    if (value[match.index + token.length] === "(" && !cssFunctions.has(token) && !cssRules.has(token)) return false;
  }
  return true;
}

function safeUrl(value: string, image: boolean) {
  if (!image && value.startsWith("#")) return value;
  try {
    const url = new URL(value);
    if (url.username || url.password) return null;
    return (image ? url.protocol === "https:" : protocols.has(url.protocol)) ? url.href : null;
  } catch {
    return null;
  }
}

function attr(node: Tree.Element, name: string) {
  return node.attrs.find((attribute) => attribute.name === name)?.value;
}

function cleanAttributes(node: Tree.Element) {
  const { tagName } = node;
  node.attrs = node.attrs.filter(({ name, value }) =>
    attributes.has(name) || /^aria-[a-z]+$/.test(name) ||
    (name === "style" && staticCss(value)) ||
    (tagName === "img" && imageAttributes.has(name)) ||
    (tagName === "time" && name === "datetime") ||
    (tagName === "details" && name === "open") ||
    (tagName === "th" && name === "scope") ||
    ((tagName === "td" || tagName === "th") && (name === "rowspan" || name === "colspan"))
  );
}

export function sanitizeGeneratedHtml(source: string, inline: boolean) {
  if (!source.trim()) return "";
  const root = inline ? parseFragment(source) : parse(source);
  let hasContent = false;

  function clean(parent: Tree.ParentNode, depth: number) {
    // Limit generated nesting before serialization, which walks recursively.
    if (depth > 64) {
      parent.childNodes = [];
      return;
    }
    parent.childNodes = parent.childNodes.filter((node) => {
      if ("value" in node) {
        if (node.value.trim()) hasContent = true;
        return true;
      }
      if (!("tagName" in node) || node.namespaceURI !== html.NS.HTML) return false;
      const tag = node.tagName;
      if (tag === "meta" && !inline) {
        if (attr(node, "name") !== "viewport") return false;
        node.attrs = [{ name: "name", value: "viewport" }, { name: "content", value: "width=device-width, initial-scale=1" }];
        return true;
      }
      if (!tags.has(tag)) return false;
      const url = tag === "a" || tag === "img" ? safeUrl(attr(node, tag === "img" ? "src" : "href") || "", tag === "img") : null;
      cleanAttributes(node);
      if (tag === "style" || tag === "title") {
        return node.childNodes.every((child) => "value" in child && (tag === "title" || staticCss(child.value)));
      }
      if (tag === "img") {
        if (!url) return false;
        node.attrs.push({ name: "src", value: url }, { name: "referrerpolicy", value: "no-referrer" });
        hasContent = true;
      }
      if (tag === "a" && url) {
        node.attrs.push({ name: "href", value: url });
        if (!url.startsWith("#")) {
          node.attrs.push({ name: "target", value: "_blank" }, { name: "rel", value: "noopener noreferrer" });
        }
      }
      clean(node, depth + 1);
      return true;
    });
  }

  clean(root, 0);
  return hasContent ? (inline ? "" : "<!doctype html>") + serialize(root).trim() : "";
}

const ignored = new Set(["script", "style", "template", "noscript", "iframe", "object"]);
const compact = (text: string) => text.replace(/\s+/g, " ").trim();

export function readSiteText(source: string) {
  const headings = new Set<string>();
  let title = "";
  let description = "";

  function text(parent: Tree.ParentNode, depth: number): string {
    if (depth > 64) return "";
    const parts: string[] = [];
    for (const node of parent.childNodes) {
      if ("value" in node) {
        parts.push(node.value);
        continue;
      }
      if (!("tagName" in node) || node.namespaceURI !== html.NS.HTML || ignored.has(node.tagName)) continue;
      if (attr(node, "hidden") !== undefined || attr(node, "aria-hidden") === "true") continue;
      const content = text(node, depth + 1);
      if (node.tagName === "title") title ||= compact(content);
      else if (node.tagName === "meta" && attr(node, "name")?.toLowerCase() === "description") {
        description ||= compact(attr(node, "content") || "");
      } else {
        if (["h1", "h2", "h3"].includes(node.tagName) && headings.size < 12 && compact(content)) headings.add(compact(content));
        parts.push(content);
      }
    }
    return parts.join(" ");
  }

  const visibleText = compact(text(parse(source), 0)).slice(0, 2400);
  return { title, description, headings: Array.from(headings), visibleText };
}
