import Link from "next/link";
import { Ticket } from "lucide-react";
import { ProjectFrame } from "../../project-frame";
import { ProjectImage } from "../../project-image";
import { archiveMetadata } from "../archive";
import styles from "./ballpark.module.css";

const slug = "eli-barkin";
export const metadata = archiveMetadata(slug);

function Headcount() {
  const columns = ["Adults", "Kids", "Total"];
  const replies = [
    { label: "First", counts: [1, 1, 2] },
    { label: "Updated", counts: [0, 1, 1] },
  ];
  return (
    <figure className={styles.scoreboard}>
      <figcaption>One invitation to the Parkers</figcaption>
      <table>
        <caption className="sr-only">How the headcount changes when a parent updates an RSVP</caption>
        <thead>
          <tr><th scope="col">Reply</th>{columns.map(label => <th scope="col" key={label}>{label}</th>)}</tr>
        </thead>
        <tbody>
          {replies.map(({ label, counts }) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {counts.map((count, i) => <td key={columns[i]}><span aria-hidden="true">{columns[i]}</span>{count}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export default function EliPage() {
  return (
    <ProjectFrame slug={slug} className={styles.ballpark}>
      <header className={`wrap ${styles.opening}`}>
        <div className={styles.intro}>
          <div className={styles.stub}>
            <Ticket size={24} aria-hidden />
            <time dateTime="2025-08-23">Aug 23, 2025</time>
            <span>Coors Field</span>
          </div>
          <h1>Eli Barkin’s <span>Be Mitzvah</span></h1>
          <p>
            I’d made websites before. This was the first one where people
            were counting on me to tell them which gate to go to. Gate C,
            at 21st and Blake.
          </p>
          <p>
            My little brother Eli was having his Be Mitzvah at Coors Field.
            I offered to build the website. Guests could look up where to
            drop off their kids and when to pick them up. My family could
            see how many people were coming.
          </p>
        </div>
        <ProjectImage src="/my-work/eli-barkin/cover.webp" width={1440} height={1220}
          alt="Game Day Details over a photo of Coors Field at dusk, with the time and address below."
          caption="I got to design a whole site around a ballpark. Even the dress code on Game Day Details encouraged baseball caps." />
      </header>

      <section className={styles.paper}>
        <div className={`wrap ${styles.invite}`}>
          <div className={styles.copy}>
            <h2>Whose name goes on the form?</h2>
            <p>
              Imagine getting an invitation addressed to you, opening the
              website and reading “Will you be attending?” Your child is
              going. You’re just driving. Do you check yes or no?
            </p>
            <p>
              I’d written the question as if the person answering would
              always be on the guest list. I ended up keeping track of
              three things separately. Who got the invitation? Who should
              get the confirmation email? And who would actually be there?
            </p>
            <p>
              The pages were plain HTML and CSS. I wrote JavaScript to
              match a name to an invitation in Firestore. Once you picked
              yours, the site looked up your latest reply so you could
              change it right there.
            </p>
          </div>
          <ProjectImage src="/my-work/eli-barkin/invitation.webp" width={1000} height={1120}
            alt="The initial RSVP page has just one field, Name on Invitation."
            caption="Guests look up their invitation with the name on the envelope." />
        </div>
      </section>

      <section className={`wrap ${styles.innings}`}>
        <div className={styles.copy}>
          <h2>Two yeses, one guest</h2>
          <p>
            Say Lauren Parker replies for herself and Casey. A week
            later, she finds out she can only drop Casey off. She still
            checks yes. This time she enters zero adults.
          </p>
          <Headcount />
          <p>
            Hiding the box with Lauren’s name in it was easy. I also had
            to clear her name from the list the form sent back. If you
            look at my code today, you’ll find a comment above that
            check that says “EMERGENCY FIX.”
          </p>
        </div>
        <div className={styles.forms}>
          <ProjectImage src="/my-work/eli-barkin/party.webp" width={800} height={1474}
            alt="The first RSVP lists Lauren Parker as an adult and Casey Parker as a child."
            caption="First reply. Both Parkers are coming." />
          <ProjectImage src="/my-work/eli-barkin/update.webp" width={800} height={1437}
            alt="Update Your RSVP shows the original invitation and email, zero adults and only Casey in the guest list."
            caption="Same invitation. Now only Casey needs a seat." />
        </div>
      </section>

      <section className={`wrap ${styles.desk}`}>
        <div className={styles.copy}>
          <h2>How much dinner should we order?</h2>
          <p>
            If we were sending reminders, we needed to know which
            invitations still needed a reply. For dinner, we needed to
            count every adult and child on the replies we already had.
            I put both counts on a dashboard my family could sign into
            with Firebase Authentication.
          </p>
          <p>
            When someone changed the headcount, one Firebase function
            updated our Google Sheet and another sent a confirmation
            through Brevo. Lauren could get the email even when Casey was
            the only one going.
          </p>
        </div>
        <ProjectImage src="/my-work/eli-barkin/dashboard.webp" width={1920} height={1424}
          alt="Guest Overview shows responses to 15 out of 20 invitations and separate counts for adults and children."
          caption="Twelve yeses mean dinner for 26 people. Five invitations still need a reply." />
      </section>

      <footer className={styles.thanks}>
        <div className={`wrap ${styles.closing}`}>
          <ProjectImage src="/my-work/eli-barkin/thanks.webp" width={1440} height={920}
            alt="The website after the event, with a thank-you message over the ballpark."
            caption="After the celebration, the home page had just one job left." />
          <div className={styles.copy}>
            <h2>What I’d change first</h2>
            <p>
              I’d ask “Who’s coming from your family?” and let the person
              replying add each name. I spent a lot of time fixing what
              happened after someone checked yes. I could have started
              with a better question.
            </p>
            <p>
              That same distinction between one family and the people in it
              came up again when I worked on{" "}
              <Link href="/my-work/kenzis">Toy Shop registration</Link>.
              There I needed to know how many children each family was
              shopping for. I like that the first person I built something
              like this for was my little brother.
            </p>
          </div>
        </div>
      </footer>
    </ProjectFrame>
  );
}
