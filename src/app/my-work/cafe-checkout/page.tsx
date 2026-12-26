import Link from "next/link";
import { ArrowDown, CreditCard, Database, DoorOpen, IdCard } from "lucide-react";
import { ProjectFrame } from "../project-frame";
import { ProjectImage } from "../project-image";
import { projectMetadata } from "../projects";
import styles from "./checkout.module.css";

export const metadata = projectMetadata("cafe-checkout");

function Snacks() {
  return (
    <svg aria-hidden className={styles.snacks} viewBox="0 0 310 158" fill="none"
      stroke="#193750" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <g transform="rotate(-11 70 87)">
        <rect x="37" y="12" width="65" height="135" rx="13" fill="#6ecec2" />
        <path d="M42 12h55v6H42z M42 140h55v7H42z" fill="#fff" />
        <path d="m38 113 26-21m-12 8 4-16m45-60L82 44m11-8-11-3" stroke="#1b715b" />
        <g fill="#f98c96" stroke="#ffe0bf" strokeWidth="1.5">
          <circle cx="52" cy="99" r="7" />
          <circle cx="82" cy="44" r="8" />
          <circle cx="93" cy="34" r="6" />
          <circle cx="60" cy="110" r="5" />
          <circle cx="50" cy="121" r="7" />
        </g>
        <path d="M39 57h61v25H39z" fill="#fff2b0" stroke="none" />
        <path d="M47 25v24m0 36v8" stroke="#ffffff99" />
      </g>
      <g transform="rotate(8 237 83)">
        <rect x="205" y="24" width="64" height="126" rx="7" fill="#df5342" />
        <rect x="203" y="20" width="68" height="11" rx="4" fill="white" />
        <path d="M208 141h58v7h-58z" fill="#fff" />
        <g fill="#ffd85c" stroke="#b9592e" strokeWidth="2">
          <path d="M224 63q24-18 37 2-26 15-37-2Zm-10-6q0-26 33-14-6 28-33 14Z" />
          <path d="M212 111q27-25 43 2-27 21-43-2Zm21 17q8-30 30-22-5 24-30 22Z" />
        </g>
        <path d="M207 72h60v23h-60z" fill="#fff2b0" stroke="none" />
      </g>
      <path d="M138 42c7-8-7-10 0-19m18 19c7-8-7-10 0-19m18 19c7-8-7-10 0-19" stroke="currentColor" />
      <path d="M114 61h84l-12 94h-60Z" fill="#fff9ea" />
      <path d="M118 87h76l-5 43h-66Z" fill="#ca855c" />
      <rect x="109" y="52" width="94" height="15" rx="5" fill="#29464b" />
      <g transform="rotate(35 156 108)">
        <ellipse cx="156" cy="108" rx="10" ry="15" fill="#633e30" strokeWidth="2" />
        <path d="M156 94c13 11-13 17 0 29" stroke="#ffe4ac" strokeWidth="2.5" />
      </g>
    </svg>
  );
}

function ExampleOrder() {
  return (
    <figure className={styles.receipt}>
      <figcaption><Snacks /> Snack counter</figcaption>
      <dl>
        <div><dt>Arizona iced tea</dt><dd>$1.25</dd></div>
        <div><dt>Pringles</dt><dd>$1.75</dd></div>
        <div><dt>Coffee</dt><dd>$1.50</dd></div>
        <div className={styles.total}><dt>Total</dt><dd>$4.50</dd></div>
      </dl>
    </figure>
  );
}

function CheckoutArchitecture() {
  return (
    <section id="architecture" className={styles.system}>
      <div className="wrap">
        <h2>Which system knows what?</h2>
        <div className={styles.server}>
          <strong>One Next.js app</strong>
          <p>
            I built the register, kiosks and dashboard in React and TypeScript.
            The server checks what each station can do and which menu it uses.
            Administrators sign in with Google and need separate approval.
          </p>
        </div>
        <ul className={styles.services} role="list">
          <li>
            <IdCard aria-hidden />
            <h3>LenelS2</h3>
            <p>
              Matches a school ID to a person. I work with the same system
              on <Link href="/my-work/access">campus building access</Link>.
            </p>
          </li>
          <li>
            <CreditCard aria-hidden />
            <h3>i2 payments</h3>
            <p>Supplies the menu and account balance, processes the sale and returns the result.</p>
          </li>
          <li>
            <Database aria-hidden />
            <h3>Firestore</h3>
            <p>Shares check-ins, barcode matches, inventory counts and transaction records across stations.</p>
          </li>
          <li>
            <DoorOpen aria-hidden />
            <h3>Gate controller</h3>
            <p>Accepts separate requests to open the entry and exit gates.</p>
          </li>
        </ul>
        <div className={styles.boundaries}>
          <div className={styles.copy}>
            <h3>One spot left, two taps</h3>
            <p>
              The count can change while you’re reaching for your ID. I check
              the latest count and record the arrival in one Firestore transaction
              so two students can’t claim the same spot. If the gate request
              fails, the server tries to undo the check-in.
            </p>
          </div>
          <div className={styles.copy}>
            <h3>Following a purchase</h3>
            <p>
              Once i2 handles the charge, my server saves a separate record
              that the snack counter team can search. That copy helps them
              answer questions about an order and estimate what’s left on
              the shelf. To confirm a charge, they can go straight to i2.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function SelfCheckout() {
  return (
    <>
      <section className={styles.kiosk} id="self-checkout">
        <div className="wrap">
          <div className={styles.editorial}>
            <h2>Getting a snack on your own</h2>
            <div className={styles.copy}>
              <p>
                At a staffed counter, you can ask how much money is on your
                card before you start picking out snacks. I wanted that to
                be just as easy when the counter was unstaffed.
              </p>
              <p>
                A tap at the entrance looks up the student in LenelS2, our
                school’s access system. The app checks their account balance
                against the minimum and makes sure there’s room before
                asking the gate to open. I gave <strong>Check balance</strong>{" "}
                its own button so it works even when all the spots are taken.
              </p>
            </div>
          </div>
          <div className={styles.entry}>
            <ProjectImage
              src="/my-work/cafe-checkout/checkin.webp"
              width={1920}
              height={700}
              alt="Entrance kiosk showing one of three places occupied, an ID reader prompt and a separate Check balance button."
              caption="A regular tap starts check-in. The screen shows how many students are already inside."
            />
            <ProjectImage
              src="/my-work/cafe-checkout/balance.webp"
              width={1338}
              height={912}
              alt="Jordan’s $14.50 account balance with a Done button and a ten-second timeout."
              caption="A balance inquiry clears itself after ten seconds. It never opens the gate or claims a spot."
            />
          </div>

          <div className={styles.spread}>
            <div className={styles.copy}>
              <h3>Two scans and a tap</h3>
              <p>
                At the checkout kiosk, another ID tap brings up the account.
                I kept the cart on the left, right where it was on the
                register. I took out the operator’s search field.
              </p>
              <p>
                The barcode scanner acts like a keyboard. Say you scan the
                iced tea, open the menu to find coffee and remember the
                Pringles. You can scan them right then. There’s no search
                box to catch the numbers instead of adding the chips.
              </p>
              <p>
                You can see the $10 you’ll have left before you pay. Changed
                your mind? Empty the cart and choose <strong>Leave Without
                Buying</strong>. That starts a separate exit photo check
                without placing an order.
              </p>
            </div>
            <ProjectImage
              src="/my-work/cafe-checkout/scan.webp"
              width={1920}
              height={1365}
              alt="Self-checkout cart with Arizona iced tea, Pringles and coffee, a $4.50 total, a $10 projected balance and a birthday reminder."
              caption="The scanner added the tea and chips. Tapping Coffee on the menu brought the order to $4.50."
            />
          </div>

          <div className={`${styles.spread} ${styles.reverse}`}>
            <div className={styles.copy}>
              <h3>Who’s using the card?</h3>
              <p>
                At a staffed register, the operator can look at the photo on
                screen and the person in front of them. At the kiosk, I had to
                account for someone picking up a classmate’s ID.
              </p>
              <p>
                When there’s a usable birthdate on file, the student enters
                the month, day and last two digits of the year. The server
                checks the date. In the browser, MediaPipe checks for a face
                in the camera frame so the app can capture a photo for review.
                It doesn’t identify the student by their face.
              </p>
              <p>
                I put the camera preview next to the keypad so students can
                see when they’re in frame as they enter the date. Once both
                are ready, one button verifies the birthday and submits
                the order.
              </p>
            </div>
            <ProjectImage
              src="/my-work/cafe-checkout/birthday.webp"
              width={1152}
              height={1152}
              alt="Birthday keypad beside the camera preview, with a Face detected label and an active Verify and complete purchase button."
              caption="The green outline tells the student they’re in frame. They can check the date before confirming the purchase."
            />
          </div>
        </div>
      </section>

      <section className={styles.exit}>
        <div className={`wrap ${styles.spread}`}>
          <div className={styles.copy}>
            <h2>Open the gate when you’re ready</h2>
            <p>
              How do you carry a hot coffee, an iced tea and a can of
              Pringles with two hands? I didn’t want the gate to start
              closing while you were still figuring that out.
            </p>
            <p>
              I split payment and departure into two steps.
              Once the payment goes through, the screen shows your new balance.
              When you’re ready, <strong>Leave now</strong> asks the gate
              to open without sending another payment.
            </p>
          </div>
          <ProjectImage
            src="/my-work/cafe-checkout/paid.webp"
            width={864}
            height={738}
            alt="Payment complete, a $10 remaining balance and a large green Leave now button."
            caption="The $4.50 purchase leaves $10 on Jordan’s account. The gate waits for a tap."
          />
          <ProjectImage
            src="/my-work/cafe-checkout/exit.webp"
            width={1008}
            height={186}
            alt="Green Exit ready notice confirming the gate is open and explaining how to reopen it."
            caption="Once the gate responds, the kiosk confirms the exit and resets for the next student."
          />
        </div>
      </section>
    </>
  );
}

function Inventory() {
  return (
    <section id="inventory" className={`wrap ${styles.inventory}`}>
      <div className={styles.spread}>
        <div className={styles.copy}>
          <h2>Sold out, or off the menu?</h2>
          <p>
            When I started cleaning up the product catalog, I sent the team
            a spreadsheet. I needed them to check off what we still sold,
            even if we’d run out. I couldn’t tell the difference by looking
            at an empty shelf.
          </p>
          <p>
            That distinction shaped how I built inventory. Zero means
            someone checked the shelf and found none. An empty field means
            somebody still needs to look.
          </p>
          <p>
            I put the day’s progress on the admin dashboard alongside
            catalog requests, reorder estimates and the current check-in
            count. A manager can see what needs attention before digging
            into individual records.
          </p>
        </div>
        <ProjectImage
          src="/my-work/cafe-checkout/admin.webp"
          width={1920}
          height={1248}
          alt="Today dashboard showing two students checked in, four items awaiting review, reorder estimates and inventory progress."
          caption="One menu is done for the day. The other has 28 of 32 products counted and four left for the next shift."
        />
      </div>
      <div className={styles.editorial}>
        <h3>Twelve bars in a new wrapper</h3>
        <div className={styles.copy}>
          <p>
            Say an operator counts a dozen honey oat bars, but the new barcode
            doesn’t match anything in the catalog. I wanted them to be able to finish
            the shelf. They can record the quantity, pack size and a note,
            then pass the question to an administrator.
          </p>
          <p>
            If the administrator confirms it’s the same granola bar we already
            sell, they can link the barcode and apply the 12 units to the day
            they were counted. A match made on Friday for a box counted on
            Tuesday won’t replace Thursday’s newer count.
          </p>
        </div>
      </div>
      <div className={styles.pair}>
        <ProjectImage
          src="/my-work/cafe-checkout/handoff.webp"
          width={1920}
          height={1687}
          alt="Operator inventory screen with twelve honey oat bars sent to admin and a note that the front cooler still needs a count."
          caption="Two operators share the day’s list. Each item saves as they go, and the next person can pick up at the front cooler."
        />
        <ProjectImage
          src="/my-work/cafe-checkout/review.webp"
          width={1920}
          height={1402}
          alt="Administrator reviewing the twelve bars, an operator’s note about the new wrapper, and a suggested match to Granola bar."
          caption="The original note and count travel with the barcode. Adding these units to an existing count takes an explicit choice."
        />
      </div>
      <div className={styles.reorder}>
        <div className={styles.copy}>
          <h3>How many Pringles are left?</h3>
          <dl className={styles.calculation}>
            <div><dt>Counted</dt><dd>11</dd></div>
            <div><dt>Sold</dt><dd>−5</dd></div>
            <div><dt>Estimated left</dt><dd>6</dd></div>
          </dl>
          <p>
            Remember the Pringles in Jordan’s cart? That was one of five
            cans sold since the last count. With six left, the dashboard
            suggests ordering 34 to get back to 40.
          </p>
          <p>
            A delivery or a damaged can could change the math. I show the
            numbers behind the estimate and leave the order to the team.
          </p>
        </div>
        <ProjectImage
          src="/my-work/cafe-checkout/stock.webp"
          width={1920}
          height={1248}
          alt="Reorder table with six cans of Pringles estimated to remain, 1.4 days of supply and a suggested order of 34."
          caption="The dashboard uses a seven-day sales average to estimate how long those six cans will last."
        />
      </div>
    </section>
  );
}

export default function CheckoutPage() {
  return (
    <ProjectFrame slug="cafe-checkout" className={styles.checkout}>
      <header className="wrap">
        <div className={styles.intro}>
          <div className={styles.copy}>
            <h1>Café Checkout</h1>
            <p>
              When a new team took over the snack counter at{" "}
              <Link href="/about#kent-denver">Kent Denver</Link>, they
              asked me to make it easier for staff to ring up a sale.
            </p>
            <p>
              Then came a bigger question. How could a student grab
              a snack when nobody was behind the counter?
            </p>
            <p>
              I took the register I’d built and added a check-in kiosk,
              self-checkout, gate controls and a dashboard for the team.
            </p>
          </div>
          <ProjectImage
            src="/my-work/cafe-checkout/cover.webp"
            width={1920}
            height={1200}
            alt="Staffed register showing an Arizona iced tea, Pringles and coffee beside the searchable menu."
            caption="At the staffed register, the operator can browse favorites or scan a barcode while keeping the order and balance in view."
          />
        </div>
        <nav className={styles.chapters} aria-label="In this case study">
          <a href="#register">The register <ArrowDown aria-hidden /></a>
          <a href="#self-checkout">Self-checkout <ArrowDown aria-hidden /></a>
          <a href="#inventory">Inventory and admin <ArrowDown aria-hidden /></a>
          <a href="#architecture">Architecture <ArrowDown aria-hidden /></a>
        </nav>
      </header>

      <section id="register" className={`wrap ${styles.counter}`}>
        <div className={styles.editorial}>
          <h2>What do you scan for a cup of coffee?</h2>
          <div className={styles.copy}>
            <p>
              Say Jordan comes up to the register with an Arizona iced tea,
              a can of Pringles and a coffee. You can scan the first two
              right off the shelf. The coffee doesn’t have a barcode.
            </p>
            <p>
              I connected the register to i2, the system our school uses for
              menus, student accounts and payments. The operator
              scans Jordan’s ID, checks the photo, then starts the order.
              I put favorites and search beside the cart so the operator
              can tap Coffee without losing sight of the total.
            </p>
            <p>
              I also connected the register to Sling so staff with a linked
              shift can clock in and out where they work.
            </p>
          </div>
        </div>
        <div className={styles.order}>
          <ProjectImage
            src="/my-work/cafe-checkout/confirm.webp"
            width={1008}
            height={657}
            alt="Student confirmation prompt with Jordan’s name, ID photo and $14.50 balance."
            caption="Before ringing up a single item, the operator can catch a wrong account and scan another ID."
          />
          <ExampleOrder />
        </div>
      </section>

      <SelfCheckout />
      <Inventory />
      <CheckoutArchitecture />
    </ProjectFrame>
  );
}
