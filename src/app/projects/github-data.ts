// Reviewed public entries double as the offline edition. Never publish new
// repositories, upstream descriptions or project URLs automatically.
export interface PublicRepository {
  id: number;
  name: string;
  description: string;
  language: string;
  pushed: string;
}

export const selectedRepositories: PublicRepository[] = [
  {
    id: 943632443,
    name: "safe-online-exam",
    description: "Connects Canvas quizzes with Safe Exam Browser.",
    language: "TypeScript",
    pushed: "2026-12-22",
  },
  {
    id: 886071401,
    name: "jacobbarkin.com",
    description: "The Next.js and Cloudflare code behind this site.",
    language: "TypeScript",
    pushed: "2026-12-14",
  },
  {
    id: 988498665,
    name: "final-exam-grade-calculator",
    description: "Works out the final exam score you need for a target grade.",
    language: "TypeScript",
    pushed: "2026-11-27",
  },
  {
    id: 1429180398,
    name: "manhunt",
    description: "An iOS app for coordinating a game of manhunt with friends.",
    language: "TypeScript",
    pushed: "2026-11-04",
  },
  {
    id: 1406523855,
    name: "soe-reader",
    description: "Reads PDF assessments aloud during a timed exam.",
    language: "TypeScript",
    pushed: "2026-10-06",
  },
  {
    id: 1241154833,
    name: "kent-xc",
    description: "Brings Kent Denver cross-country results together in one place.",
    language: "TypeScript",
    pushed: "2026-09-13",
  },
  {
    id: 991687242,
    name: "DropSentinel",
    description: "Checks files for threats using VirusTotal.",
    language: "TypeScript",
    pushed: "2026-06-02",
  },
  {
    id: 1057418056,
    name: "AP-Computer-Science-A",
    description: "My Java work for AP Computer Science A.",
    language: "Java",
    pushed: "2026-02-27",
  },
  {
    id: 960184841,
    name: "PTEX-RoR",
    description: "An experiment building a learning management system in Ruby on Rails.",
    language: "Ruby",
    pushed: "2025-12-15",
  },
  {
    id: 986565220,
    name: "aircraft-registration-lookup",
    description: "Looks up an aircraft by its registration number.",
    language: "JavaScript",
    pushed: "2025-05-31",
  },
  {
    id: 886476878,
    name: "KentSchedule",
    description: "Helps students at Kent Denver check their class schedules.",
    language: "Python",
    pushed: "2024-11-11",
  },
  {
    id: 814311673,
    name: "horrorscope",
    description: "A joke horoscope generator that starts with your birthday.",
    language: "Python",
    pushed: "2024-11-11",
  },
];

export function filterRepositories(
  repositories: PublicRepository[],
  query: string,
  language: string,
  sort: string,
) {
  const match = query.trim().toLowerCase();
  return repositories.filter((repo) =>
    (!language || repo.language === language)
    && `${repo.name.replace(/[-_]/g, " ")} ${repo.name} ${repo.description} ${repo.language}`.toLowerCase().includes(match),
  ).sort((a, b) => sort === "recent"
    ? b.pushed.localeCompare(a.pushed) || a.name.localeCompare(b.name, "en")
    : a.name.localeCompare(b.name, "en"));
}
