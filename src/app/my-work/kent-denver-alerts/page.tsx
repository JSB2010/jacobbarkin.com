import Link from "next/link";
import { Database, FileCheck2, Mail, MessageSquare, Radio, Users } from "lucide-react";
import { ExternalLink } from "@/components/external-link";
import { ProjectFrame } from "../project-frame";
import { ProjectImage } from "../project-image";
import { projectMetadata } from "../projects";
import { PhoneViews } from "./phone-views";
import styles from "./alerts.module.css";

export const metadata = projectMetadata("kent-denver-alerts");

function Connector({ branch }: { branch?: "split" | "join" }) {
  return (
    <svg aria-hidden className={styles.connector} viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
      <g>
        <path d={branch
          ? "M0 50H18C51 50 49 25 82 25H100M18 50C51 50 49 75 82 75H100"
          : "M0 50H100"}
          transform={branch === "join" ? "translate(100 0) scale(-1 1)" : undefined}
          vectorEffect="non-scaling-stroke" stroke="currentColor" strokeWidth="2.5"
        />
      </g>
    </svg>
  );
}

function DeliveryRoute() {
  return (
    <figure className={styles.diagram}>
      <figcaption className="sr-only">
        An alert moves from the staff dashboard through the sending service, branches into text
        and email, and returns delivery updates to the staff report.
      </figcaption>
      <ol className={styles.route} role="list">
        <li>
          <Users aria-hidden />
          <strong>Staff dashboard</strong>
          <span>Audience and draft</span>
          <Connector />
        </li>
        <li>
          <Database aria-hidden />
          <strong>Sending service</strong>
          <span>Firestore preferences and translation</span>
          <Connector branch="split" />
        </li>
        <li className={styles.fork}>
          <div>
            <MessageSquare aria-hidden />
            <strong>Twilio</strong>
            <span>Text messages</span>
          </div>
          <div>
            <Mail aria-hidden />
            <strong>SendGrid</strong>
            <span>Email</span>
          </div>
          <Connector branch="join" />
        </li>
        <li>
          <FileCheck2 aria-hidden />
          <strong>Delivery report</strong>
          <span>Delivered, pending or failed</span>
        </li>
      </ol>
    </figure>
  );
}

export default function AlertsPage() {
  return (
    <ProjectFrame slug="kent-denver-alerts" className={styles.alerts}>
      <header className={`wrap ${styles.opening}`}>
        <div className={styles.copy}>
          <p className={`eyebrow ${styles.label}`}><Radio size={20} aria-hidden /> SEAMless</p>
          <h1>Kent Denver Alerts</h1>
          <p>
            A snow day changes bus routes, classes and after-school plans.
            During a campus emergency, families may need to know where to
            reunite with their children. In either case, students, parents
            and staff need clear instructions at the same time.
          </p>
          <p>
            On Blackboard Connect, Kent Denver’s previous system, our team
            measured a median delivery time of three and a half minutes.
            In 2025, the provider also{" "}
            <ExternalLink href="https://cesupport.finalsite.com/hc/en-us/articles/40239580414477-Select-features-disabled-to-boost-security">restricted
            several features after a security incident</ExternalLink>.
          </p>
          <p>
            As Kent Denver moved away from Blackboard, I helped build SEAMless
            to send alerts by text and email in the languages families use at
            home. The <a href="#results-title">median delivery time</a> in our
            first 14 months was two seconds.
          </p>
        </div>
        <ProjectImage
          src="/my-work/kent-denver-alerts/cover.webp"
          width={1917}
          height={1283}
          alt="Kent Denver Alerts registration form over a view of campus and the mountains."
          caption="Families choose a preferred language and enter an email address, a mobile number or both."
        />
      </header>

      <section className={styles.composer}>
        <div className="wrap">
          <div className={styles.editorial}>
            <h2>In the school office</h2>
            <div className={styles.copy}>
              <p>
                A school closure, an emergency drill and an all-clear each call
                for different instructions. Staff can prepare the wording ahead
                of time, then update the details when they know what’s happening.
              </p>
              <p>
                I built the editor so staff can work on a text and an email
                together. For an early dismissal, the pickup and bus times fit
                in a text. The email has room to explain what happens to athletics
                and after-school activities. Staff can review both versions and
                the intended audience before sending.
              </p>
            </div>
          </div>
          <div className={styles.screens}>
            <ProjectImage
              src="/my-work/kent-denver-alerts/templates.webp"
              width={1796}
              height={1330}
              alt="Staff template library with weather notices and campus safety messages grouped separately."
              caption="Staff can find a saved notice by name, subject or category."
            />
            <ProjectImage
              src="/my-work/kent-denver-alerts/compose.webp"
              width={914}
              height={1069}
              alt="Early dismissal editor with SMS and email selected, including an SMS length counter and a longer email."
              caption="The editor shows how many text segments the message will use."
            />
          </div>
        </div>
      </section>

      <PhoneViews />

      <section className={`wrap ${styles.engineering}`}>
        <div className={styles.editorial}>
          <h2>How an alert reaches a family</h2>
          <div className={styles.copy}>
            <p>
              The application runs on Next.js and TypeScript. It brings together
              public signups and contacts from Blackbaud, the school’s student
              information system. When an alert goes out, the sending service
              removes duplicate numbers and addresses and checks each person’s
              contact preferences in Firestore.
            </p>
            <p>
              With automatic translation on, the service groups recipients by
              language. It requests each translation once from Google Cloud
              Translation and reuses it for everyone who needs the same message.
              If a translation fails, the original English notice still goes out.
            </p>
            <p>
              Twilio handles texts and SendGrid handles email. Their status updates
              feed a delivery report so staff can see which messages are pending
              and which have failed.
            </p>
          </div>
        </div>
        <DeliveryRoute />
      </section>

      <section className={styles.results} aria-labelledby="results-title">
        <div className={`wrap ${styles.editorial}`}>
          <div className={styles.copy}>
            <h2 id="results-title" tabIndex={-1}>14 months at Kent Denver</h2>
            <p>
              We began testing SEAMless in October 2025. By December 2026,
              our team had measured delivery for <strong>37,297 messages</strong> across 15 alerts.
              For both texts and emails, the median time was two seconds.
            </p>
            <p>
              A text is only one part of a campus response. I built the{" "}
              <Link className="underline" href="/my-work/emergency">Emergency</Link>{" "}
              app so staff can start an alert, a PA announcement and a
              message on the hallway screens from the same place.
            </p>
          </div>
          <div className={`${styles.copy} ${styles.data}`}>
            <table className={styles.metrics}>
              <caption className="sr-only">Delivery confirmation times by channel</caption>
              <thead>
                <tr>
                  <th scope="col">Channel</th>
                  <th scope="col">Messages</th>
                  <th scope="col">Median</th>
                  <th scope="col">95th percentile</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Email", "20,210", "5\u00a0s"],
                  ["Text", "17,087", "10\u00a0s"],
                ].map(([channel, count, percentile]) => (
                  <tr key={channel}>
                    <th scope="row">{channel}</th>
                    <td><span aria-hidden>Messages</span>{count}</td>
                    <td><span aria-hidden>Median</span>2&nbsp;s</td>
                    <td><span aria-hidden>95th percentile</span>{percentile}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              For 95% of messages, the carrier or mail server confirmed delivery
              within ten seconds of the message leaving SEAMless.
            </p>
          </div>
        </div>
      </section>
    </ProjectFrame>
  );
}
