import Link from "next/link";
import localFont from "next/font/local";
import { ExternalLink } from "@/components/external-link";
import { ProjectFrame } from "../project-frame";
import { ProjectImage } from "../project-image";
import { projectMetadata } from "../projects";
import { TellerQuestion } from "./teller-question";
import styles from "./town.module.css";

const fredoka = localFont({
  src: "./fredoka-latin.woff2",
  weight: "400 700",
  variable: "--font-fredoka",
});

export const metadata = projectMetadata("young-americans");

export default function YoungAmeriTownePage() {
  return (
    <ProjectFrame slug="young-americans" className={`${styles.town} ${fredoka.variable}`}>
      <header className={`wrap ${styles.opening}`}>
        <div className={styles.copy}>
          <h1>Young <span>Ameri<wbr />Towne</span></h1>
          <p>
            A kid waiting for a teller at{" "}
            <ExternalLink href="https://yacenter.org/young-americans-bank/">Young Americans Bank</ExternalLink> might have
            time for a whole game. They might also get called up to the
            counter halfway through the first round.
          </p>
          <p>
            I started banking there when I was five. In elementary school,
            my classmates and I got to run a town for a day at Young
            AmeriTowne. Years later, on the{" "}
            <Link href="/advocacy#financial-education">Youth Advisory Board</Link>,
            I wanted to see how much of that experience I could fit into a
            few minutes on an iPad.
          </p>
          <p>
            I built a game that gives kids the teller’s job. Even if they
            only get to help one customer, they’ve had to figure out what
            someone at the counter is asking for.
          </p>
        </div>
        <ProjectImage
          src="/my-work/young-americans/teller.webp"
          width={1356}
          height={1215}
          alt="A player has sent four customers to the deposits, withdrawals and account information windows. Two are still waiting."
          caption="In Teller Rush, players sort six requests and can change their choices before closing out the shift."
        />
      </header>

      <section className={styles.practice}>
        <div className={`wrap ${styles.compare}`}>
          <div className={styles.copy}>
            <h2>One word, two requests</h2>
            <p>
              In the middle school version, a customer wants to drop off
              a paycheck. In the high school version, a customer asks if
              their paycheck has posted. A player who just spots the word
              “paycheck” and taps the same button twice will miss one.
            </p>
            <p>
              I kept the same three teller windows for all four age groups.
              What changes is the language a player might actually use,
              from needing cash for a field trip to putting a bonus into savings.
            </p>
            <p className={styles.invitation}>
              Try one request, then change the age to compare.
            </p>
          </div>
          <TellerQuestion />
        </div>
      </section>

      <section className={`wrap ${styles.townMap}`}>
        <div className={styles.copy}>
          <h2>If the line moves slowly</h2>
          <p>
            Kids can keep playing through six stops around town. At the
            market, they tap items to fill a cart and watch the total
            change. At the investment company, they can drag a slider to
            see what another year would do to a hypothetical investment.
          </p>
          <p>
            I wanted the action to fit the question. A shopping list lets
            a kid make trade-offs. A slider lets them change one thing at
            a time and see what happens.
          </p>
          <h3>What each stop shares</h3>
          <p>
            I built the game in React and TypeScript and host it on
            Cloudflare. Each stop pairs an age-specific lesson with three
            mini-games. A final multiple-choice question called a Money
            Moment explains the answer once the player picks one.
          </p>
          <p>
            Teller Rush draws six requests from a set of fifteen for each
            age group. The requests and answers live separately from the
            scoring rules, so I can change the examples without rewriting
            those rules. A shared React context tracks rewards
            and completed stops. The browser saves progress locally, so
            players can get started without creating an account.
          </p>
        </div>
        <div className={styles.gallery}>
          <ProjectImage
            src="/my-work/young-americans/cover.webp"
            width={2000}
            height={867}
            alt="A road connects the bank, market, savings station, credit center, investment company and career hub."
            caption="Players start at the bank and unlock the next stop as they go. Free Roam shows the whole town."
          />
          <ProjectImage
            src="/my-work/young-americans/result.webp"
            width={1344}
            height={1313}
            alt="A sandwich, milk, an apple and ice cream come to $10. The game marks the three essentials."
            caption="Cart Builder checks both the total and what made it into the cart."
          />
          <ProjectImage
            src="/my-work/young-americans/grow.webp"
            width={1344}
            height={975}
            alt="Two sliders set a monthly contribution of $50 and a term of 24 years. A bar separates contributions from hypothetical growth."
            caption="Compound Grower lets older students model decades of contributions."
          />
        </div>
      </section>

      <p className={`wrap ${styles.closing}`}>
        I’m a <Link href="/about">student teller at MidFirst Bank</Link> now.
        A kid can walk up to the counter and say, “I need cash for the
        field trip,” without ever using the word “withdrawal.” Recognizing
        that those mean the same thing is a lesson that fits in one turn.
      </p>
    </ProjectFrame>
  );
}
