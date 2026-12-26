import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileText, GraduationCap, Megaphone, MessagesSquare, Monitor } from "lucide-react";
import { ExternalLink } from "@/components/external-link";
import { ProjectFrame } from "../project-frame";
import { ProjectImage } from "../project-image";
import { projectMetadata } from "../projects";
import styles from "./emergency.module.css";

export const metadata = projectMetadata("emergency");

function DrillComparison() {
  return (
    <section className={styles.design} aria-labelledby="drill-choice">
      <div className="wrap">
        <div className={styles.intro}>
          <div className={styles.prose}>
            <h2 id="drill-choice">Is this a drill?</h2>
            <p>
              These two rows come from the same screen. The name and the
              fire icon tell you what the response is. Neither tells you
              whether you’re about to start a drill.
            </p>
            <p>
              I put the word <strong>Live</strong> or <strong>Drill</strong> next to the name,
              gave each its own color and symbol, and left room for a short
              description. Even if you miss the color, the words “start” and
              “practice” give you another clue.
            </p>
          </div>
          <figure className={styles.labels}>
            <div>
              <Image src="/my-work/emergency/live-label.webp" width={1038} height={166}
                alt="Evacuate, Live. A red shield accompanies the words “Start the evacuation plan.”" unoptimized />
              <Image src="/my-work/emergency/drill-label.webp" width={1038} height={170}
                alt="Evacuate, Drill. A blue flask accompanies the words “Practice the evacuation plan.”" unoptimized />
            </div>
            <figcaption>Two details from the web console, shown together for comparison.</figcaption>
          </figure>
        </div>

        <div className={`${styles.spread} ${styles.review}`}>
          <div className={styles.prose}>
            <h3>What can we decide ahead of time?</h3>
            <p>
              Through the Innovation Scholars program at <Link href="/about#kent-denver">Kent Denver</Link>,
              I chose to study interface design. One idea that stuck with me
              was <ExternalLink href="https://ixdf.org/literature/topics/hick-s-law">Hick’s Law</ExternalLink>.
              Adding choices can slow a decision. I kept just three items
              in the sidebar. After signing in with a school Google account,
              administrators land in Control Center. Activity and Configuration
              are one click away.
            </p>
            <p>
              I went through the choices an administrator would have to make.
              Which PA tone? Which hallway screens? Who gets the text?
              I moved those choices into
              Configuration so the first decision in Control Center is
              simply which response fits the situation.
            </p>
            <h3>Where is it worth slowing down?</h3>
            <p>
              I used <ExternalLink href="https://www.nngroup.com/articles/ten-usability-heuristics/">Jakob Nielsen’s usability heuristics</ExternalLink>{" "}
              to decide what to leave on screen. People can recognize
              the Standard Response Protocol names we practice at school.
              They can also check exactly where the message will go.
              A generic “Are you sure?” would let them confirm the wrong
              choice twice.
            </p>
          </div>
          <ProjectImage
            src="/my-work/emergency/web-review.webp"
            width={2000}
            height={1397}
            alt="Web review for an Evacuate drill showing the drill tone, practice screens and training team."
            caption="I’d expect to see “Training team” here. If I saw a schoolwide audience instead, I could still go back."
          />
        </div>
      </div>
    </section>
  );
}

function PhoneSequence() {
  return (
    <section className={styles.mobile} aria-labelledby="phone-flow">
      <div className="wrap">
        <div className={styles.intro}>
          <h2 id="phone-flow">A second tap shouldn’t send an alert</h2>
          <p>
            An administrator might be halfway across campus with only
            a phone. In the iPhone app I built with SwiftUI, a tap opens
            a review sheet. To send, you have to slide the handle across.
            With VoiceOver, the same control opens a final confirmation
            that names the action and says whether it’s a drill.
          </p>
        </div>
        <ol className={styles.phones} role="list">
          <li>
            <h3>Find the drill</h3>
            <ProjectImage
              src="/my-work/emergency/phone-actions.webp"
              width={1206}
              height={2622}
              alt="The iPhone Control Center lists five live actions and two drills, with a Drills filter at the top."
              caption="I kept the same names and order on both devices. Selecting Drills hides every live action."
            />
          </li>
          <li>
            <h3>Read the text</h3>
            <ProjectImage
              src="/my-work/emergency/phone-review.webp"
              width={1206}
              height={2622}
              alt="Review sheet for an Evacuate drill with a practice message and a blue slide control."
              caption="The text reads “This is a practice drill.” I put the message right under the name of the group that will receive it."
            />
          </li>
          <li>
            <h3>Check replies</h3>
            <ProjectImage
              src="/my-work/emergency/phone-receipt.webp"
              width={1206}
              height={2622}
              alt="The iPhone Activity Log shows an Evacuate drill with an acknowledgment from each of the three services."
              caption="I can open a past drill in the Activity Log and check the replies from all three systems, even if someone started it on the web."
            />
          </li>
        </ol>
        <div className={styles.gesture}>
          <h3>What if the plan changes?</h3>
          <p>
            Suppose someone changes the recipient group while I’m reading
            that message. The web console and iPhone app share a NestJS API
            that checks the version I reviewed against the current one.
            If the group changed, I have to review the updated plan.
          </p>
        </div>
      </div>
    </section>
  );
}

function DeliveryDiagram() {
  return (
    <figure className={styles.flow}>
      <figcaption>One request, three results</figcaption>
      <div className={styles.queue}>Cloud Tasks <ArrowRight aria-hidden size={18} /> Worker</div>
      <ul role="list">
        <li><Megaphone aria-hidden /><strong>PA system</strong><span>TCU</span></li>
        <li><Monitor aria-hidden /><strong>Campus screens</strong><span>Carousel</span></li>
        <li><MessagesSquare aria-hidden /><strong>Text and email</strong><span>Kent Denver Alerts</span></li>
      </ul>
    </figure>
  );
}

function DeliveryResults() {
  return (
    <section className={`wrap ${styles.systems}`} aria-labelledby="receipts">
      <div className={styles.intro}>
        <h2 id="receipts">Who saw the alert?</h2>
        <p>
          Imagine I’m in the office and I need to know whether a student
          in the hallway saw the message. “Acknowledged” means the display
          service accepted the request. It can’t tell me what that student saw.
          I wanted the wording on the screen to make that distinction clear.
        </p>
      </div>
      <div className={styles.outcomes}>
        <ProjectImage
          src="/my-work/emergency/activity.webp"
          width={2000}
          height={1397}
          alt="The Activity report shows separate acknowledgments for text and email, PA announcements and campus displays."
          caption="Activity lists a separate acknowledgment for each service. The note underneath explains what the status can tell you."
        />
        <DeliveryDiagram />
      </div>
      <div className={styles.architecture}>
        <div className={styles.prose}>
          <h3>Three systems, three answers</h3>
          <p>
            Nielsen calls this visibility of system status. Showing it
            meant keeping a separate record for each service. The API
            saves the request, an audit entry and one job per selected
            system together in Firestore. Cloud Tasks hands each job to
            a worker, which contacts that service and saves its response.
          </p>
        </div>
        <div className={styles.prose}>
          <h3>What if my phone loses signal?</h3>
          <p>
            On a walk across campus, the connection can drop between
            sending the request and getting a reply. My app briefly saves
            a unique ID before sending. If I reopen it moments later, it can
            look up that request instead of asking me to send it again.
          </p>
        </div>
      </div>
      <p className={styles.more}>
        I wrote about what happens to a text after that first acknowledgment
        in my case study on <Link href="/my-work/kent-denver-alerts">Kent Denver Alerts</Link>.
      </p>
    </section>
  );
}

export default function EmergencyPage() {
  return (
    <ProjectFrame slug="emergency" className={styles.emergency}>
      <header className={`wrap ${styles.spread} ${styles.hero}`}>
        <div className={styles.prose}>
          <p className={`eyebrow ${styles.label}`}><GraduationCap size={22} aria-hidden /> Innovation Scholars</p>
          <h1>Emergency</h1>
          <p>
            At Kent Denver, starting one emergency response meant coordinating
            three different teams. The PA system, the screens in the hallways
            and the service that texts and emails families each had its own
            software. I built a web console and an iPhone app to bring
            them together.
          </p>
          <p>
            Could an administrator start the right response in
            <strong> about 20 seconds</strong> and still have time to
            catch a mistake?
          </p>
        </div>
        <ProjectImage
          src="/my-work/emergency/cover.webp"
          width={2000}
          height={1250}
          alt="Web Control Center with Live and Drill versions of Evacuate and recent requests alongside the action list."
          caption="I put recent requests beside the action list so an administrator can see at a glance if someone else has already started a response."
        />
      </header>

      <DrillComparison />
      <PhoneSequence />
      <DeliveryResults />

      <section className={styles.research} aria-labelledby="poster-title">
        <div className={`wrap ${styles.spread}`}>
          <div className={styles.prose}>
            <p className={`eyebrow ${styles.label}`}>Innovation Scholars · Fall 2026</p>
            <h2 id="poster-title">What I timed</h2>
            <p>
              My 20-second goal was about the time an administrator spends
              choosing and confirming a response. To measure that, I’d need to
              time administrators as they use the interface.
            </p>
            <p>
              For the three runs on my research poster, the clock started
              <em> after</em> I pressed Activate. I recorded the PA tone at
              about five seconds, texts and emails sent at 15 seconds and
              the entry in Activity at about 30 seconds. I didn’t measure
              when each person received the message.
            </p>
            <p>
              The step I’m happiest I kept is the review. If I can save
              someone a few seconds on menus, that’s time they can spend
              checking who’s about to get a message.
            </p>
          </div>
          <a className={styles.poster} href="/my-work/emergency/poster.pdf">
            <Image src="/my-work/emergency/poster.webp" width={1280} height={853}
              alt="Software UX Development, my annotated Innovation Scholars poster." unoptimized />
            <span><FileText size={22} aria-hidden /> Read the poster (PDF, 1.1 MB)</span>
          </a>
        </div>
      </section>
    </ProjectFrame>
  );
}
