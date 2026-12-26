import { DoorOpen, IdCard, KeyRound, LockKeyhole } from "lucide-react";
import localFont from "next/font/local";
import Link from "next/link";
import { ProjectFrame } from "../project-frame";
import { ProjectImage } from "../project-image";
import { projectMetadata } from "../projects";
import styles from "./access.module.css";

export const metadata = projectMetadata("access");

const redHatText = localFont({
  src: "./fonts/red-hat-text-latin.woff2",
  weight: "300 700",
  display: "swap",
});
const crimsonPro = localFont({
  src: "./fonts/crimson-pro-latin.woff2",
  weight: "200 900",
  variable: "--access-serif",
  display: "swap",
});

function GameSchedule() {
  return (
    <figure className={styles.schedule}>
      <figcaption>Fieldhouse lobby · Friday evening</figcaption>
      <fieldset>
        <legend>What if the varsity schedule changes before game day?</legend>
        <div className={styles.options}>
          <label><input type="radio" name="games" value="original" defaultChecked /> Original plan</label>
          <label><input type="radio" name="games" value="later" /> Varsity at 7</label>
          <label><input type="radio" name="games" value="canceled" /> Varsity canceled</label>
        </div>
      </fieldset>
      <div className={styles.timeline} aria-hidden="true">
        <div className={styles.hours}>
          {[4, 5, 6, 7, 8, 9].map(hour => <span key={hour}>{hour}<span> PM</span></span>)}
        </div>
        <div className={styles.slots}>
          <span className={styles.jv}>JV</span>
          <span className={styles.varsity}>Varsity</span>
          <span className={styles.window}><DoorOpen size={18} /><span>Unlocked</span></span>
          <span className={styles.locked}><LockKeyhole size={18} /><span>Locked</span></span>
          <span className={styles.secondWindow}><DoorOpen size={18} /><span>Unlocked</span></span>
        </div>
      </div>
      <output className={styles.result}>
        <span className={styles.original}>The original plan keeps the lobby unlocked from 4 to 7 p.m. When JV ends at 6, varsity still needs the door.</span>{" "}
        <span className={styles.later}>Moving varsity to 7 leaves JV’s 4 to 6 p.m. slot intact. The lobby locks for an hour, then unlocks again from 7 to 9.</span>{" "}
        <span className={styles.canceled}>With varsity canceled, the lobby opens for JV from 4 to 6 p.m., then stays locked.</span>
      </output>
    </figure>
  );
}

export default function AccessPage() {
  return (
    <ProjectFrame slug="access" className={`${styles.access} ${redHatText.className} ${crimsonPro.variable}`}>
      <header className={`wrap ${styles.opening}`}>
        <div className={styles.copy}>
          <p className={styles.label}><KeyRound size={20} aria-hidden /> Campus access control</p>
          <h1><span>Access</span></h1>
          <p>
            At <Link href="/about#kent-denver">Kent Denver</Link>, a change
            to a home game meant another IT ticket. An athletics coordinator
            had to specify which entrance to unlock and when. Someone in
            IT would copy the details into LenelS2, the
            system that controls access across campus. If the time changed
            again, so did the ticket.
          </p>
          <p>
            The school asked me to start with athletics. I built Access so
            the people planning a game could put the date, time and door
            directly into the schedule for review. The same tool lets them
            arrange access for a coach or a whole team.
          </p>
        </div>
        <ProjectImage
          src="/my-work/access/cover.webp"
          width={2000}
          height={1508}
          alt="Door schedules for two basketball games and team photos, with a tournament and clinic awaiting approval."
          caption="The last column shows which events still need approval and when each scheduled door will unlock."
        />
      </header>

      <section className={`wrap ${styles.review}`}>
        <div className={styles.intro}>
          <div className={styles.copy}>
            <h2>From the athletics office to the front door</h2>
            <p>
              Say Alex is organizing a winter tournament on Saturday.
              Alex needs the Maple Gym lobby open from 10 a.m. to noon.
              I designed the form around the three things IT used to
              pull out of a ticket. What’s happening? When? Which doors?
            </p>
            <p>
              As an operator, Alex can choose from the doors and groups
              administrators have made available to staff. I put a summary
              beside the form so Alex can check the date, duration and
              entrance and see that submitting sends a request for review.
            </p>
            <p>
              Now imagine the visiting team needs half an hour to warm up.
              An administrator can move the start to 9:30 before approving.
              I kept Alex’s original request on screen while the administrator
              edits it, so they can spot exactly what changed. Nobody has
              to retype the event in S2.
            </p>
          </div>
          <ProjectImage
            src="/my-work/access/request.webp"
            width={1984}
            height={1958}
            alt="Operator request form for a winter tournament at the Maple Gym lobby from 10 a.m. to noon on Saturday."
            caption="The calendar and summary update together. Here Alex has picked one entrance for two hours."
          />
        </div>
        <div className={styles.reviewImages}>
          <ProjectImage
            src="/my-work/access/queue.webp"
            width={1984}
            height={632}
            alt="The administrator has selected the winter tournament for review, leaving the youth clinic unchecked."
            caption="The administrator can review requests together or open the tournament on its own. If a request is denied, Alex can read the reason."
          />
          <ProjectImage
            src="/my-work/access/review.webp"
            width={528}
            height={496}
            alt="The administrator’s revised summary shows the same lobby from 9:30 a.m. to noon."
            caption="The earlier start adds 30 minutes at the same door."
          />
        </div>
      </section>

      <section className={styles.gameDay}>
        <div className={`wrap ${styles.split}`}>
          <div className={styles.copy}>
            <h2>Two games, one entrance</h2>
            <p>
              Take the two Friday basketball games on the first screen.
              JV needs the lobby from 4 to 6 p.m. Varsity needs it from 5
              to 7. If each game had its own timer, the first one could
              lock the door while varsity families were still arriving.
            </p>
            <p>
              I made Access check all the approved events for each door.
              An administrator can move a future booking, and an operator
              can cancel their own. Either way, JV keeps its time.
            </p>
            <p>
              Here the lobby starts locked. If someone had already
              unlocked it for another reason, Access would leave it
              unlocked after the last game.
            </p>
          </div>
          <GameSchedule />
        </div>
      </section>

      <section className={`wrap ${styles.people}`}>
        <div className={styles.coaches}>
          <div className={styles.copy}>
            <p className={styles.label}><IdCard size={22} aria-hidden /> Individual access</p>
            <h2>Who needs to get in for practice?</h2>
            <p>
              As a <Link href="/about#outside">cross-country runner at Kent</Link>,
              I’m usually on the other end of the schedule. I know where
              to meet my team and when. Athletics has to work out whose
              school ID needs to work that day.
            </p>
            <p>
              For practice, staff can assign access to a coach or to the
              athletes on a team while the building stays locked to visitors.
              They can pick individual dates or repeat a schedule on certain
              weekdays through the end of the season.
            </p>
          </div>
          <div className={styles.copy}>
            <h2>A coach comes back</h2>
            <p>
              If a returning coach’s record has expired, adding another
              practice date won’t fix it. I gave staff a way to request
              reactivation from the coach’s record. An administrator reviews
              that request separately because extending the expiration date
              can make the coach’s existing permissions usable again.
            </p>
            <p>
              Access shows when an administrator has approved the request
              and when S2 has confirmed the change. Those can happen at
              different times.
            </p>
          </div>
        </div>
        <div className={styles.coachImages}>
          <ProjectImage
            src="/my-work/access/coaches.webp"
            width={2000}
            height={966}
            alt="A list of active coaches shows current access and the next date on each coach’s schedule."
            caption="I put current access and the next scheduled day side by side so staff can check both before adding an assignment."
          />
          <ProjectImage
            src="/my-work/access/returning.webp"
            width={872}
            height={912}
            alt="A request to reactivate returning JV coach Morgan Wells shows the proposed expiration date and an optional note."
            caption="A date change leaves the coach’s existing credentials and permissions in place."
          />
        </div>
        <div className={styles.preview}>
          <div className={styles.copy}>
            <h2>Sixteen athletes, twelve changes</h2>
            <p>
              Blackbaud, the school’s student information system, supplies
              family contacts for <Link href="/my-work/kent-denver-alerts">Kent
              Denver Alerts</Link>. Here I use it to read team rosters.
              Before someone saves an assignment, Access compares the roster
              with existing permissions in S2 and shows what would change.
            </p>
            <p>
              On this roster, three athletes already have permission
              from another source. A fourth has an earlier assignment in
              Access. That leaves twelve new permissions to add. Once the
              assignments expire, Access can remove the thirteen permissions
              it manages and leave the other three alone.
            </p>
          </div>
          <ProjectImage
            src="/my-work/access/assignment.webp"
            width={960}
            height={643}
            alt="A two-day assignment preview shows 16 athletes, 12 new permissions, three pre-existing permissions and one already managed by Access."
            caption="The preview is read-only. Staff can go back and change their selections before saving."
          />
        </div>
      </section>

      <section className={`wrap ${styles.system}`}>
        <h2>From the browser to the building</h2>
        <div className={styles.steps}>
          <div>
            <h3>Record the plan</h3>
            <p>
              I built the Next.js interface around staff roles. The server
              checks each request against the options available to that
              person. When an administrator approves a group of doors,
              Access records exactly which doors it includes in Firestore
              alongside the original request and the decision.
            </p>
          </div>
          <div>
            <h3>Separate the jobs</h3>
            <p>
              Cloud Tasks passes work to a private service on Cloud Run.
              It checks the school’s rosters against scheduled assignments
              and existing permissions. I gave door schedules their own
              queue so opening the lobby for a game doesn’t depend on
              loading the teams from Blackbaud.
            </p>
          </div>
          <div>
            <h3>Check the result</h3>
            <p>
              The worker reads back changes through the LenelS2 API.
              Access tracks which permissions it added so it can remove
              them when the last assignment ends. If someone has since
              changed a permission in S2, the worker can flag it for
              review instead of assuming it’s safe to remove.
            </p>
          </div>
        </div>
      </section>
    </ProjectFrame>
  );
}
