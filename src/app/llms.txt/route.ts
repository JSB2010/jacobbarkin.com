import { siteUrl } from "@/lib/page-metadata";
import { archive } from "../projects/archive/archive";
import { projects } from "../projects/projects";
import { articles, masthead, research } from "../writing/collection";

export const dynamic = "force-static";

const link = (title: string, path: string, note: string) => `- [${title}](${siteUrl}${path}): ${note}`;

// A plain summary of the site for AI assistants. See https://llmstxt.org.
const text = `# Jacob Barkin

> Jacob Barkin is a student at Kent Denver School in Colorado who builds software for schools, nonprofits and businesses, is Managing Editor-in-Chief of ${masthead}, and represents Senate District 31 on the Colorado Youth Advisory Council.

This is Jacob’s personal site. Jacob wrote the articles and papers and built the projects listed here.

## Main pages

${[
  link("About", "/about", "Years at Kent Denver, how an iPad led to programming, and getting around Denver by transit."),
  link("Advocacy", "/advocacy", "AI policy in education on the Colorado Youth Advisory Council (COYAC), and the Youth Advisory Board at Young Americans Center for Financial Education."),
  link("Writing", "/writing", `Reporting for ${masthead} and research papers.`),
  link("Projects", "/projects", "Case studies of current software, with links to live sites and public code."),
  link("Contact", "/contact", "Send a message."),
].join("\n")}

## Projects

${projects.map(({ slug, title, description, website }) => link(title, `/projects/${slug}`, `${description} Live at ${website}`)).join("\n")}

## Research papers

${research.map(({ title, href, course, date, summary }) => link(title, href, `${course}, ${date}. ${summary}`)).join("\n")}

## Articles in ${masthead}

${articles.map(({ slug, title, issue, summary }) => link(title, `/writing/${slug}`, `${issue}. ${summary}`)).join("\n")}

## Optional

${archive.map(({ slug, title, description }) => link(title, `/projects/archive/${slug}`, description)).join("\n")}
- [GitHub](https://github.com/JSB2010): Public repositories.
- [LinkedIn](https://www.linkedin.com/in/jacobbarkin): Professional profile.
`;

export const GET = () => new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
