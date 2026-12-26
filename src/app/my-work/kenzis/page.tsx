import Link from "next/link";
import { Database, Mail, MonitorSmartphone, Server } from "lucide-react";
import { ProjectFrame } from "../project-frame";
import { ProjectImage } from "../project-image";
import { projectMetadata } from "../projects";
import styles from "./toy-shop.module.css";

export const metadata = projectMetadata("kenzis");

function RegistrationDiagram() {
  return (
    <figure className={styles.diagram}>
      <figcaption>From a registration form to a confirmation email</figcaption>
      <svg viewBox="0 0 1000 56" fill="none" aria-hidden="true" className={styles.track}>
        <path
          d="M0 39H174Q185 39 193 31L206 18Q214 10 225 10H430Q441 10 449 18L462 31Q470 39 481 39H685Q696 39 704 31L717 18Q725 10 736 10H1000"
          stroke="var(--track)" strokeWidth="3" vectorEffect="non-scaling-stroke"
        />
        <g fill="var(--story-paper)" stroke="currentColor" strokeWidth="3">
          <circle cx="18" cy="39" r="7" />
          <circle cx="274" cy="10" r="7" />
          <circle cx="530" cy="39" r="7" />
          <circle cx="786" cy="10" r="7" />
        </g>
      </svg>
      <ol className={styles.nodes} role="list">
        <li>
          <strong><MonitorSmartphone aria-hidden />Family portal</strong>
          A parent selects a location and registers the children who will receive toys.
        </li>
        <li>
          <strong><Server aria-hidden />Next.js</strong>
          The app checks the event requirements and works out which step comes next.
        </li>
        <li>
          <strong><Database aria-hidden />PostgreSQL</strong>
          The database keeps the registration available to the family and the team reviewing it.
        </li>
        <li>
          <strong><Mail aria-hidden />Email worker</strong>
          A separate service sends updates in the family’s preferred language.
        </li>
      </ol>
    </figure>
  );
}

export default function KenzisPage() {
  return (
    <ProjectFrame slug="kenzis" className={styles.toyShop}>
      <header className={`wrap ${styles.opening}`}>
        <div>
          <h1>Toy Shop registration and check-in</h1>
          <p>
            At Kenzi’s Causes Toy Shop, parents across Colorado can pick out
            holiday gifts for their children. I built the website families use
            to sign up and the tools staff and volunteers use to run each event.
          </p>
          <p>
            In 2026, <strong>3,596 families</strong> registered online. Across
            six locations, Toy Shop served <strong>1,699 families</strong> and{" "}
            <strong>4,676 children</strong>.
          </p>
        </div>
        <ProjectImage
          src="/my-work/kenzis/cover.webp"
          width={1830}
          height={1260}
          alt="Denver Toy Shop registration confirmation showing that documents are complete and the survey is next."
          caption="After signing up, a parent can see what’s complete and go straight to the next step."
        />
      </header>

      <section className={styles.profile}>
        <div className={`wrap ${styles.profileLayout}`}>
          <div className={styles.phone}>
            <ProjectImage
              src="/my-work/kenzis/registration-es.webp"
              width={627}
              height={1535}
              alt="Spanish confirmation page on a phone, with the Completar encuesta button above the remaining steps."
              caption="The same step in Spanish on a phone."
            />
          </div>
          <div className={styles.copy}>
            <h2>Making registration easier to follow</h2>
            <p>
              When I design for accessibility, I think about how much a website
              expects someone to know before they can use it. A parent signing
              up for Toy Shop might be filling out an online form for the first
              time, working from a phone or reading in a second language.
            </p>
            <p>
              Registration breaks the process into short steps. Parents choose
              their location, add their children and see which documents they
              need. A progress indicator shows where they are. If they have to
              stop and find a document, the dashboard points them back to the
              unfinished step when they return.
            </p>
            <p>
              Families can use English or Spanish throughout registration. On a
              laptop, the next action sits beside an overview of the remaining
              steps. On a phone, that action comes first, so a parent can
              continue without scrolling through the whole page.
            </p>
          </div>
        </div>
      </section>

      <section className={`wrap ${styles.booking}`}>
        <div className={styles.split}>
          <h2>Preparing for registration day</h2>
          <div className={styles.copy}>
            <p>
              Registration opens at a set time. A site that works for a single
              family on a quiet afternoon can behave very differently when
              hundreds of people arrive together. The planning target was
              <strong> 2,500 families in about a minute</strong>.
            </p>
            <p>
              I ran load tests in stages, adding more traffic each time.
              I checked whether the site could still accept forms, handle
              document uploads and send updates. For locations with
              appointments, I also checked that the queue kept bookings
              within each time slot’s capacity.
            </p>
            <p>
              One bottleneck was email. Even when the website could save a
              registration immediately, the email provider could only accept
              so many messages per second. Running the site and the email
              worker separately on Google Cloud Run lets families move on
              while the worker sends those messages in the background.
            </p>
          </div>
        </div>
        <RegistrationDiagram />
      </section>

      <section className={styles.arrival}>
        <div className={`wrap ${styles.arrivalLayout}`}>
          <div className={styles.copy}>
            <h2>Running the event</h2>
            <p>
              Before the doors open, organizers need to know where their team’s
              time will make the biggest difference. The dashboard shows how
              many registrations are ready, how many still need review and
              which locations have a backlog. Staff can open the review list
              from the same screen.
            </p>
            <p>
              Volunteers have a much narrower job. A first-time volunteer
              opens the scanner for their location and gets two choices.
              They can scan a pass on a phone or a printout, or look up the
              family by name. That second option means someone with a dead
              phone can still get help at the door.
            </p>
            <p>
              The volunteer confirms the family’s registration before recording
              the visit. If the pass comes through again, the scanner shows
              that the family has already checked in.
            </p>
          </div>
          <div className={styles.phone}>
            <ProjectImage
              src="/my-work/kenzis/volunteer.webp"
              width={633}
              height={1352}
              alt="A volunteer’s Denver Toy Shop scanner with large buttons to scan a QR code or search by name."
              caption="The check-in screen volunteers use on event day."
            />
          </div>
        </div>
      </section>

      <section className={`wrap ${styles.reporting}`}>
        <div className={styles.split}>
          <h2>Attendance and surveys</h2>
          <div className={styles.copy}>
            <p>
              A parent picking up gifts for three children makes one visit.
              The report counts one family and three children served. A family
              that registered but couldn’t attend still figures into the
              registration numbers, while the attendance totals come from
              completed check-ins.
            </p>
            <p>
              The survey asks families questions such as how they heard about
              Toy Shop and how they got there. In 2026, <strong>1,698 survey
              responses</strong> matched a completed check-in. Staff can
              compare answers across locations to see which outreach efforts
              reached families and how transportation needs vary by community.
            </p>
            <p>
              I also thought about travel when I rebuilt the website for{" "}
              <Link className="underline" href="/my-work/plentiful">Plentiful</Link>.
              Someone looking for groceries can check which pantries are
              nearby before creating an account.
            </p>
          </div>
        </div>
        <div className={styles.compare}>
          <ProjectImage
            src="/my-work/kenzis/survey.webp"
            width={1797}
            height={1065}
            alt="A survey asks how the family heard about Toy Shop, with options including word of mouth and the child’s school."
            caption="Families see one survey question at a time."
          />
          <ProjectImage
            src="/my-work/kenzis/reports.webp"
            width={1920}
            height={1191}
            alt="The reporting page allows staff to filter by program, season, location and event."
            caption="Organizers can look at a single location or the full season."
          />
        </div>
      </section>
    </ProjectFrame>
  );
}
