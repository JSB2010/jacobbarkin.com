import { PhoneCall, Voicemail } from "lucide-react";
import localFont from "next/font/local";
import Link from "next/link";
import { ProjectFrame } from "../project-frame";
import { ProjectImage } from "../project-image";
import { projectMetadata } from "../projects";
import styles from "./phones.module.css";

export const metadata = projectMetadata("phones");

const geist = localFont({
  src: "./fonts/geist-latin.woff2",
  weight: "100 900",
  display: "swap",
});

export default function PhonesPage() {
  return (
    <ProjectFrame slug="phones" className={`${styles.phones} ${geist.className}`}>
      <header className={`wrap ${styles.opening}`}>
        <div className={styles.intro}>
          <h1><span>Phones</span></h1>
          <div className={styles.copy}>
            <p>
              Kent Denver gave teachers a softphone, an app that lets a
              personal phone double as a desk phone. A teacher could call a
              parent from the soccer field and have the school’s number show
              up on caller ID. A call to an empty desk could also ring at
              the dinner table.
            </p>
            <p>
              We needed an easy way to send work calls to voicemail.
              I built Phone Hub with <Link href="/about#kent-denver">Kent’s IT
              team</Link> so teachers could silence their extension for a
              meeting or schedule quiet hours every evening.
            </p>
          </div>
        </div>
        <div className={styles.friday}>
          <div>
            <p className={styles.time}><PhoneCall aria-hidden size={21} /> Friday, 2:45 p.m.</p>
            <ProjectImage
              src="/my-work/phones/cover.webp"
              width={1908}
              height={905}
              alt="Phone Hub shows Alex Morgan as available, with Do Not Disturb scheduled to turn on at 5 p.m."
              caption="Extension 867 can take calls now. The schedule shows when Do Not Disturb will turn on."
            />
          </div>
          <div>
            <p className={styles.time}><Voicemail aria-hidden size={23} /> Friday, 5:01 p.m.</p>
            <ProjectImage
              src="/my-work/phones/quiet.webp"
              width={697}
              height={630}
              alt="The same extension on a phone shows Do Not Disturb on, with the next change scheduled for Monday morning."
              caption="Calls now go to voicemail. Alex can let them ring again before Monday."
            />
          </div>
        </div>
      </header>

      <section className={styles.inbox}>
        <div className={`wrap ${styles.controls}`}>
          <div className={styles.copy}>
            <h2>Five minutes before a meeting</h2>
            <p>
              Suppose Alex is checking email before a parent conference.
              I put a button in Gmail to silence the school line without
              affecting personal calls.
            </p>
            <p>
              A button labeled “DND ON” can mean two things. Is Do Not
              Disturb already on, or will clicking the button turn it on?
              I gave the current status its own line in the side panel.
              It tells Alex what happens if someone calls right now.
            </p>
            <p>
              The add-on and my React web app use one TypeScript service.
              It asks Ringotel, the software behind our softphones, to
              change the setting on Alex’s extension, then reads the
              status back through the API.
            </p>
          </div>
          <div className={styles.cards}>
            <ProjectImage
              src="/my-work/phones/card.webp"
              width={569}
              height={823}
              alt="The Gmail add-on shows directory search, the current status for extension 867 and a DND ON button."
              caption="Before the meeting, the school line is available."
            />
            <ProjectImage
              src="/my-work/phones/add-on-quiet.webp"
              width={569}
              height={823}
              alt="The updated status says calls go to voicemail. The button now reads DND OFF."
              caption="When the meeting ends, Alex can switch the ringer back on."
            />
            <p className={styles.previewNote}>
              When the status says calls go to voicemail, “DND OFF” will make the phone ring again.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.night}>
        <div className={`wrap ${styles.schedule}`}>
          <div className={styles.copy}>
            <h2>Friday at five</h2>
            <p>
              The Gmail button works well for a single meeting. I didn’t
              want a teacher to have to remember it every evening, so I
              built a recurring schedule into the web app.
            </p>
            <p>
              Suppose Alex sets quiet hours from 5 p.m. to 8 a.m.
              On a daily schedule, a call at 9 on Saturday morning would
              ring. With “Weekdays only” checked,
              that call goes to voicemail. The ringer comes back on
              Monday at 8 a.m.
            </p>
            <h3>While the laptop is closed</h3>
            <p>
              I calculate the next change in the schedule’s time zone and
              save it in Firestore. Cloud Scheduler checks for changes that
              are due. Cloud Tasks hands each one to a worker, which can
              skip a job it’s already completed.
            </p>
            <p>
              The instruction I send Ringotel is explicit. At five on
              Friday, it’s “turn DND on.” If Alex already silenced the
              phone for a meeting, it stays quiet.
            </p>
          </div>
          <ProjectImage
            src="/my-work/phones/schedule.webp"
            width={1470}
            height={1283}
            alt="The automatic schedule form has a 5 p.m. start, an 8 a.m. end and Weekdays only checked."
            caption="I put a sentence above the time pickers so teachers can check when calls will stop and start before saving."
          />
        </div>
      </section>

      <section className={`wrap ${styles.directory}`}>
        <div className={styles.intro}>
          <h2>Calling the person who just emailed</h2>
          <div className={styles.copy}>
            <p>
              If Sam sends Alex an email, why make Alex type Sam’s name
              into a directory? I use the school addresses in the message
              headers to look up the people on the thread. The add-on can
              show Sam’s extension beside the message and leave out
              Alex’s own number.
            </p>
            <p>
              Sometimes you only know you need the science department.
              In the web directory you can filter by department, look up
              a room or print a short list to keep by the phone.
            </p>
          </div>
        </div>
        <div className={styles.contacts}>
          <ProjectImage
            src="/my-work/phones/add-on-match.webp"
            width={569}
            height={732}
            alt="The add-on matched an email to Sam Rivera, science department chair at extension 838."
            caption="The Gmail card puts Sam’s extension beside the message. Alex can also search the directory from here."
          />
          <ProjectImage
            src="/my-work/phones/directory.webp"
            width={2000}
            height={1243}
            alt="The staff directory filtered to four science teachers, including Sam Rivera at extension 838."
            caption="Sam’s entry in the department list. The filters carry through to printouts and spreadsheet exports."
          />
        </div>
        <p className={styles.directoryNote}>
          I fetch the directory from Ringotel and reuse it for up to
          30 minutes between searches. As in the{" "}
          <Link href="/my-work/crestmoor">Crestmoor neighborhood directory</Link>,
          the website and the printed list draw from the same records.
        </p>
      </section>

      <section className={styles.rebuild}>
        <div className={`wrap ${styles.migration}`}>
          <div className={styles.copy}>
            <h2>What I could carry over</h2>
            <p>
              I built the first version in Google Apps Script in 2025.
              Each person’s quiet hours lived in their own account.
              When I moved Phone Hub to Node.js on Cloud Run the following
              summer, I couldn’t export everyone’s settings at once.
            </p>
            <p>
              I didn’t want every teacher to have to open the old add-on
              one last time. So I used the information we already had in
              Ringotel. On the first visit, Phone Hub looks up the teacher’s
              school email. If it finds their extension, it can offer to
              activate it. Otherwise, the teacher can enter it manually.
            </p>
            <p>
              I could reconnect teachers to their extensions that way.
              The tradeoff was that anyone who used a schedule had to
              set their quiet hours again.
            </p>
          </div>
          <ProjectImage
            src="/my-work/phones/activation.webp"
            width={1680}
            height={1434}
            alt="Phone Hub has found extension 867 and offers to activate the softphone, with a guide to the next steps."
            caption="Phone Hub found Alex’s extension from the school account and explains what activation will do."
          />
        </div>
      </section>
    </ProjectFrame>
  );
}
