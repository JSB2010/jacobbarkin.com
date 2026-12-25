// The whole site is one railway. The main line calls at the sections in the menu.
// Projects and pieces of writing sit on branches that leave their section's
// station and join the main line again further on, so we skip them on the way past.
// Positions are in the scene's own units.

export type Branch = "writing" | "projects";
export interface Stop {
  x: number;
  place: string; // What's there. Visitors only see the label.
  label: string;
  path?: string;
  branch?: Branch;
  title?: string; // Shown in the sky as the page's h1.
  text?: string; // Every stop on the main line has a caption on the homepage. We wait long enough to read it.
}

export const branches: Record<Branch, readonly [from: number, to: number]> = {
  writing: [3510, 7000],
  projects: [8110, 13380],
};

// Reach the airport by exploring past Home. Only the six regular sections
// get menu entries and a turn on the automatic tour.
export const airport: Stop = {
  x: -1800, path: "/sitemap", label: "Sitemap", place: "Denver International Airport",
  text: "Looking for something? The sitemap lists my writing, projects and the other pages on this site.",
};
export const stops: Stop[] = [
  airport,
  { x: 0, path: "/", label: "Home", place: "Union Station",
    text: "I’m a student in Denver who loves building things, helping others and being outdoors. I’m also a writer and youth advocate." },
  { x: 1500, path: "/advocacy", label: "Advocacy", place: "State Capitol", title: "Youth advocacy",
    text: "I represent Senate District\u00a031 on the Colorado Youth Advisory Council and serve on the Youth Advisory Board at Young Americans Bank." },
  { x: 3300, path: "/writing", label: "Writing", place: "Kent Denver", title: "Writing and editing",
    text: "I’m Managing Editor-in-Chief of The Sun Devils’ Advocate." },
  { x: 4400, path: "/writing#reporting", label: "The Advocate", place: "Newsstand", branch: "writing" },
  { x: 5200, path: "/writing#research", label: "Research", place: "Library", branch: "writing" },
  { x: 6080, path: "/public-transportation", label: "Transit research", place: "RTD’s workshop", branch: "writing" },
  { x: 7900, path: "/projects", label: "Projects", place: "My laptop", title: "Projects",
    text: "I build software for schools, nonprofits and businesses in Colorado." },
  { x: 9050, path: "/projects/kenzis", label: "Kenzi’s Causes", place: "Toy Shop", branch: "projects" },
  { x: 9780, path: "/projects/kent-denver-alerts", label: "Kent Denver Alerts", place: "Late start", branch: "projects" },
  { x: 10500, path: "/projects/lucky-sparrow", label: "Lucky Sparrow Mahjong", place: "Mahjong table", branch: "projects" },
  { x: 11250, path: "/projects/crestmoor", label: "Crestmoor Park HOA", place: "Crestmoor Park", branch: "projects" },
  { x: 11980, path: "/projects/safe-online-exam", label: "Safe Online Exam", place: "Exam room", branch: "projects" },
  { x: 12640, path: "/projects/archive", label: "Project archive", place: "Workbench", branch: "projects" },
  { x: 15650, path: "/about", label: "About", place: "Breckenridge", title: "About me",
    text: "I love being outside in Colorado, whether I’m skiing, biking or running." },
  { x: 17250, path: "/contact", label: "Contact", place: "Boreas Pass", title: "Get in touch",
    text: "Send me a note. I’d love to hear from you." },
  { x: 18450, label: "Not found", place: "End of the line" },
];

const by = (path: string) => stops.find(stop => stop.path === path)!;
const at = (place: string) => stops.find(stop => stop.place === place)!;
export const home = by("/");
export const about = by("/about");
export const mainLine = stops.filter(stop => stop.text && stop !== airport);
export const stations = [airport, ...mainLine];

const papers = new Set(["/writing/postwar-gaza", "/writing/airline-deregulation"]);
const utilities = new Set(["/credits", "/privacy", "/embed", "/embed/debug", "/signatures"]);
const tools = new Set(["admin", "sign-in", "api"]);

/** Where a page is on the line. Private pages and raw files have no scene. */
export function stopFor(path: string): Stop | null {
  const section = path.split("/")[1];
  if (tools.has(section) || section.includes(".") || path.endsWith(".pdf")) return null;
  const exact = stops.find(stop => stop.path === path);
  if (exact) return exact;
  if (utilities.has(path)) return airport;
  if (papers.has(path)) return at("Library");
  if (section === "writing") return at("Newsstand");
  if (path.startsWith("/projects/archive/")) return at("Workbench");
  if (section === "signatures" || section === "embed") return null;
  return at("End of the line");
}

/** The menu item a stop belongs to. */
export const sectionOf = (stop: Stop) => stop.branch ? by("/" + stop.branch) : stop;

/** Stops we can reach without leaving our own line. */
export const calls = (branch?: Branch) => stops.filter(stop => stop.path && (!stop.branch || stop.branch === branch));
export const nextStop = (stop: Stop) => calls(stop.branch).find(({ x }) => x > stop.x) ?? home;
