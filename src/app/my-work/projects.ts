import { workMetadata, type SearchText } from "@/lib/page-metadata";
import { featuredSlugs, type CollectionSlug } from "./collections";

export type Project = {
  title: string;
  heading?: string;
  description: string;
  website?: string;
  websiteLabel?: string;
  repository?: string;
  search?: SearchText;
};

// Cards and links use title and description. Search results and shared links use search.
const details = {
  "kenzis": {
    website: "https://register.kenziscauses.org/",
    title: "Kenzi’s Causes Toy Shop",
    heading: "Toy Shop registration and check-in",
    description: "Families sign up for a holiday toy giveaway in English or Spanish, and volunteers check them in across Colorado.",
    alt: "Kenzi’s Causes registration page listing all six Colorado Toy Shop locations",
    search: {
      title: "Kenzi’s Causes Toy Shop registration",
      description: "The registration and check-in system I built for Kenzi’s Causes Toy Shop. In 2026, 3,596 families registered online in English or Spanish.",
    },
  },
  "kent-denver-alerts": {
    website: "https://alerts.kentdenver.org/",
    title: "Kent Denver Alerts",
    description: "Families get school closures and emergency updates by text and email in their home language.",
    alt: "Kent Denver’s alert signup form alongside a view of campus",
    search: {
      title: "Kent Denver Alerts: school texts and emails",
      description: "I helped build the system that sends Kent Denver’s emergency alerts and schedule changes by text and email in the languages families use at home.",
    },
  },
  "lucky-sparrow": {
    website: "https://luckysparrowmahjong.com/",
    title: "Lucky Sparrow Mahjong",
    description: "Players can find a mahjong game at their level and book seats together before the table fills.",
    alt: "Lucky Sparrow’s homepage with mahjong tiles and options for group sessions and private lessons",
    search: {
      title: "Lucky Sparrow Mahjong booking site",
      description: "The booking site and instructor dashboard I built for mahjong classes and open play in Denver, with checkout, seat holds and printable rosters.",
    },
  },
  "crestmoor": {
    website: "https://crestmoorhoa.org/",
    title: "Crestmoor Park HOA",
    description: "One neighborhood directory keeps the private website and printed roster in sync.",
    alt: "Crestmoor Park One’s homepage with a historic aerial view of the neighborhood",
    search: {
      title: "Crestmoor Park HOA website and directory",
      description: "How I rebuilt the Crestmoor Park Home Owners Association website in Denver, with a private resident directory, meeting minutes and dues information.",
    },
  },
  "safe-online-exam": {
    website: "https://safeonlineexam.com/",
    title: "Safe Online Exam",
    description: "Teachers choose which tools students can use during each Canvas quiz.",
    alt: "Safe Online Exam guiding a teacher through Canvas course setup for a physics class",
    search: {
      title: "Safe Online Exam for Canvas quizzes",
      description: "I built Safe Online Exam to connect Canvas with Safe Exam Browser. Teachers choose the tools for each quiz and students open it from their course page.",
    },
  },
} as const;

export const featured = featuredSlugs.map(slug => ({ slug, ...details[slug] }));

export const library: Record<CollectionSlug, Project> = {
  access: {
    title: "Access",
    description: "When a game moves, athletics staff can change when doors unlock without filing an IT ticket.",
    search: {
      title: "Access control for school athletics",
      description: "I built Access so Kent Denver’s athletics staff can schedule doors for games and request access for coaches without filing an IT ticket.",
    },
  },
  "cafe-checkout": {
    title: "Café Checkout",
    description: "Students can buy snacks from a cashier or tap their ID and check out on their own.",
    search: {
      title: "Café Checkout at Kent Denver’s snack counter",
      description: "How a staffed register grew into a self-checkout kiosk with student ID checks, gate controls and an inventory dashboard for the café team.",
    },
  },
  emergency: {
    title: "Emergency",
    description: "One console coordinates PA announcements, hallway screens and alerts to families.",
    search: {
      title: "Emergency alerts and drills on the web and iPhone",
      description: "I designed one set of controls for Kent Denver’s PA system, digital signs and family alerts, with a review step to distinguish drills from live responses.",
    },
  },
  phones: {
    title: "Phones",
    description: "Teachers can silence their school line from Gmail or schedule quiet hours for evenings and weekends.",
    search: {
      title: "Phone Hub for Gmail and scheduled quiet hours",
      description: "My Gmail add-on and web app let teachers silence a school extension, schedule Do Not Disturb and look up colleagues in the staff directory.",
    },
  },
  "young-americans": {
    title: "Young AmeriTowne",
    description: "Kids waiting at Young Americans Bank play a game where they route customers to the right teller.",
    website: "https://ya-game.jacobbarkin.com/",
    websiteLabel: "Play the game",
    search: { title: "A financial literacy game for Young Americans Bank" },
  },
  plentiful: {
    title: "Plentiful",
    description: "I rebuilt a food access nonprofit’s website in Framer so the team could update it themselves.",
    website: "https://www.plentiful.org/",
    websiteLabel: "Visit Plentiful",
    search: { title: "Rebuilding Plentiful’s website in Framer" },
  },
  "manhunt-crews": {
    title: "Manhunt Crews",
    description: "In this iPhone game of hide-and-seek, seekers get just one location pin every ten minutes.",
    repository: "https://github.com/JSB2010/manhunt",
    search: { title: "Manhunt Crews, a game of hide-and-seek for iPhone" },
  },
  poverlay: {
    title: "POVerlay",
    description: "I paired Slopes GPS tracks with GoPro footage to put a speedometer on my ski videos.",
    website: "https://poverlay.com/",
    websiteLabel: "Visit POVerlay",
    search: { title: "POVerlay for GoPro ski footage and Slopes GPS tracks" },
  },
  dropsentinel: {
    title: "DropSentinel",
    description: "This desktop app watches my Downloads folder and asks which files to send to VirusTotal for a scan.",
    website: "https://dropsentinel.com/",
    websiteLabel: "Visit DropSentinel",
    search: { title: "DropSentinel, a desktop app for checking downloads" },
  },
};

export type ProjectSlug = (typeof featured)[number]["slug"] | CollectionSlug;

export function projectFor(slug: ProjectSlug): Project {
  if (slug in library) return library[slug as CollectionSlug];
  return featured.find(item => item.slug === slug)!;
}

export function projectMetadata(slug: ProjectSlug) {
  return workMetadata(`/my-work/${slug}`, projectFor(slug));
}
