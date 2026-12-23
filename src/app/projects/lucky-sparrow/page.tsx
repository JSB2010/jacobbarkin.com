import { ArrowDownUp, Database, Mail, CreditCard } from "lucide-react";
import { ProjectFrame } from "../project-frame";
import { ProjectImage } from "../project-image";
import { projectMetadata } from "../projects";
import styles from "./sparrow.module.css";

export const metadata = projectMetadata("lucky-sparrow");

function BookingArchitecture() {
  return (
    <figure className={styles.diagram} aria-labelledby="booking-system">
      <figcaption id="booking-system">How the booking system fits together</figcaption>
      <p><strong>React and TypeScript</strong>Player schedule and instructor dashboard</p>
      <ArrowDownUp size={28} aria-hidden />
      <p><strong>Cloudflare Worker</strong>Hono handles booking requests and payment updates.</p>
      <svg viewBox="0 0 900 60" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M450 0V52M150 52V38Q150 24 164 24H736Q750 24 750 38V52" />
        {[150, 450, 750].map((x) => <circle key={x} cx={x} cy={54} r={4} />)}
      </svg>
      <ul role="list">
        <li>
          <Database aria-hidden />
          <div><strong>Cloudflare D1</strong>Stores classes, seat holds and tile assignments.</div>
        </li>
        <li>
          <CreditCard aria-hidden />
          <div><strong>Square</strong>Hosts checkout and reports completed payments to the Worker.</div>
        </li>
        <li>
          <Mail aria-hidden />
          <div><strong>useSend</strong>Delivers confirmations, waitlist offers and class reminders.</div>
        </li>
      </ul>
    </figure>
  );
}

export default function LuckySparrowPage() {
  return (
    <ProjectFrame slug="lucky-sparrow" className={styles.sparrow}>
      <div className="wrap">
        <header className={styles.intro}>
          <div className={styles.copy}>
            <h1>Lucky Sparrow <em>Mahjong</em></h1>
            <p>
              Lucky Sparrow runs mahjong classes and open play in Denver.
              I built the booking site and instructor dashboard so players can
              reserve several dates at once and the instructor can plan each
              table around the people and tile sets coming that day.
            </p>
          </div>
          <ProjectImage
            src="/projects/lucky-sparrow/multi.webp"
            width={1594}
            height={900}
            alt="Mahjong 101 and Mahjong Mastery are in the cart. Open Play is full and has a waitlist."
            caption="The schedule shows open seats, how many tile sets each session needs and which dates are already in the cart."
          />
        </header>

        <section className={styles.spread}>
          <div className={styles.copy}>
            <h2>Who’s bringing the tiles?</h2>
            <p>
              Each mahjong table needs a set of tiles. Players can volunteer
              to bring a set, and the instructor needs to know how many more
              to pack for each session.
            </p>
            <p>
              A player might be able to bring tiles one week and leave them
              at home the next. At checkout, each date has its own invitation
              to bring a set. Once every table is covered, the invitation
              disappears.
            </p>
            <p>
              The confirmation email tells each player when to bring tiles.
              The instructor can check the same assignments on the roster
              before packing for the day.
            </p>
          </div>
          <ProjectImage
            src="/projects/lucky-sparrow/cart.webp"
            width={1050}
            height={966}
            alt="A two-class checkout with a checked tile volunteer box for Mahjong 101 and all sets covered for Mahjong Mastery."
            caption="Mahjong 101 still needs a set. Mahjong Mastery has enough for every table."
          />
        </section>
      </div>

      <section className={styles.system}>
        <div className="wrap">
          <BookingArchitecture />
          <div className={styles.payment}>
            <div className={styles.copy}>
              <h2>Reserving the seats</h2>
              <p>
                As players browse, the cart remembers their choices without
                tying up seats. At checkout, the Worker checks availability again
                and creates a registration for each date under one order. If
                another player just took the last seat in a class, the Worker
                releases the other holds so the player can revise the cart
                before paying.
              </p>
            </div>
            <div className={styles.copy}>
              <h2>Confirming the payment</h2>
              <p>
                A player can close the browser after paying. Square sends the
                result directly to the Worker, which checks the order, amount
                and currency against the booking. It flags mismatches for review
                and records which notifications it has processed so a repeat
                won’t send a second confirmation.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap">
        <section className={styles.roster}>
          <div className={styles.copy}>
            <h2>Getting the room ready</h2>
            <p>
              Before class, the instructor needs to arrange tables by experience
              level and check whether to bring extra tiles. The attendance
              roster puts those details next to each player’s name.
            </p>
            <p>
              A seat on hold counts against the capacity shown on the public
              schedule. The instructor sees that same seat under pending
              payments until the player finishes checkout. If the hold expires,
              the seat becomes available again.
            </p>
            <p>
              The instructor can print just the confirmed guests or include
              the pending payments in a separate section. At the door, check-in
              takes a pen and the printed roster.
            </p>
          </div>
          <ProjectImage
            src="/projects/lucky-sparrow/roster.webp"
            width={1336}
            height={1531}
            alt="Attendance roster with columns for experience, tile volunteers and check-in, followed by a separate payment holds section."
            caption="The printable roster keeps contact information off the check-in sheet."
          />
        </section>
      </div>
    </ProjectFrame>
  );
}
