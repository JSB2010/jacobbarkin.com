import { Database, ListChecks, Server, Users } from "lucide-react";
import { ExternalLink } from "@/components/external-link";
import { projectMetadata } from "../projects";
import { ProjectFrame } from "../project-frame";
import { ProjectImage } from "../project-image";
import styles from "./crestmoor.module.css";

export const metadata = projectMetadata("crestmoor");

const workflow = [
  {
    icon: ListChecks,
    title: "Board review",
    description: "An administrator opens a household in the React app, checks the contact details and saves the edit.",
  },
  {
    icon: Server,
    title: "Cloud Functions",
    description: "The server checks the administrator’s permissions and verifies that the household record is still current.",
  },
  {
    icon: Database,
    title: "Cloud Firestore",
    description: "A transaction saves the update and its revision history together. If another edit came in first, the board can review it before saving again.",
  },
  {
    icon: Users,
    title: "Resident directory",
    description: "Members see the revised entry when they next open the directory. Search results and printouts use the same record.",
  },
];

export default function CrestmoorPage() {
  return (
    <ProjectFrame slug="crestmoor" className={styles.crestmoor}>
      <div className={`wrap ${styles.content}`}>
        <header className={styles.intro}>
          <div className={styles.copy}>
            <p className={styles.location}>First Filing · Denver, Colorado</p>
            <h1>Crestmoor Park HOA</h1>
            <p>
              I rebuilt the Crestmoor Park Home Owners Association website so
              residents could find their neighbors, meeting minutes and dues
              information in one place. The board manages the directory and
              publishes updates from the same site.
            </p>
          </div>
          <ProjectImage
            src="/my-work/crestmoor/cover.webp"
            previewSrc="/my-work/crestmoor/directory-preview.webp"
            width={2025}
            height={1158}
            alt="Crestmoor Park’s resident directory with a street sign, a search field and a link to update contact details."
            caption="Residents can look up a neighbor or update their own information from the directory."
          />
        </header>

        <section className={styles.directory}>
          <div className={styles.opening}>
            <h2>Finding a neighbor</h2>
            <div className={styles.copy}>
              <p>
                The association’s September 2025 roster covered nearly 100
                households and more than 150 distinct contact email addresses.
                A neighbor might remember a last name, know only the street or
                need to reach a street representative without knowing their name.
              </p>
              <p>
                The directory supports all three searches. It groups people by
                household, keeps each person’s contact details together and lets
                residents narrow the list by their role in the association.
              </p>
            </div>
          </div>

          <div className={styles.comparison}>
            <div className={styles.desktop}>
              <ProjectImage
                src="/my-work/crestmoor/search.webp"
                width={1920}
                height={1032}
                alt="A street search returns a table of five households with contact details grouped by address."
                caption="A street search lists households in house number order."
              />
              <ProjectImage
                src="/my-work/crestmoor/print.webp"
                width={2025}
                height={446}
                alt="The print layout retains the five matching households and omits the search and filter controls."
                caption="Residents can print just the results they need, down to a single street."
              />
            </div>
            <ProjectImage
              src="/my-work/crestmoor/mobile.webp"
              width={537}
              height={1043}
              alt="Phone layout with the Street Rep filter selected and two matching household entries."
              caption="On a phone, each household fits in a single column. Here the list shows street representatives."
            />
          </div>
        </section>

        <section className={styles.board}>
          <div className={styles.copy}>
            <h2>Managing the roster</h2>
            <p>
              Board members need to see who lives at an address, who has
              website access and which requests still need a decision. Those
              answers now sit together in a household view.
            </p>
            <p>
              An administrator can update contact details, review a signup
              request or send an invitation to one person. Adding someone to
              the directory and giving them a login are separate decisions.
            </p>
            <p>
              The <strong>Needs attention</strong> view collects outstanding
              work. Opening a household keeps the search and filters in place,
              so the next record is easy to find.
            </p>
          </div>
          <ProjectImage
            src="/my-work/crestmoor/roster.webp"
            width={1695}
            height={1374}
            alt="The board’s roster view shows a filtered household list on the left and contact details, access status and invitation controls on the right."
            caption="The selected household opens beside the search results. The board can see each resident’s access status at a glance."
          />
        </section>

        <section className={styles.architecture}>
          <h2>How an edit reaches the directory</h2>
          <p className={styles.technical}>
            The site runs on Cloudflare. The React and TypeScript frontend uses
            Firebase Authentication for sign-in. Firestore checks for an active
            membership before returning directory records, and the board’s
            editing tools require additional permissions.
          </p>
          <ol className={styles.flow} role="list">
            {workflow.map(({ icon: Icon, title, description }) => (
              <li key={title}>
                <span aria-hidden="true"><Icon size={24} /></span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.opening}>
          <h2>Beyond the directory</h2>
          <div className={styles.copy}>
            <p>
              Under <strong>Governance</strong>, residents can find annual
              dues information and browse meeting minutes by year.
              <strong> Community</strong> brings together the directory,
              the events calendar and the neighborhood board.
            </p>
            <p>
              Administrators can post news, manage documents and review
              event requests. Visitors can read the covenants, download
              closing documents and browse the{" "}
              <ExternalLink href="https://crestmoorhoa.org/archive">neighborhood archive</ExternalLink>{" "}
              without signing in.
            </p>
          </div>
        </section>
      </div>
    </ProjectFrame>
  );
}
