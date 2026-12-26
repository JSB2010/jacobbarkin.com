import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, Landmark, PiggyBank } from "lucide-react";
import { pageMetadata } from "@/lib/page-metadata";
import styles from "./advocacy.module.css";

export const metadata = pageMetadata(
  "Youth advocacy in Colorado",
  "I work on AI policy in education for the Colorado Youth Advisory Council (COYAC) and serve on the Youth Advisory Board at Young Americans Bank.",
  "/advocacy",
);

export default function AdvocacyPage() {
  return (
    <article className={`wrap ${styles.advocacy}`}>
      <header className={styles.intro}>
        <nav aria-label="On this page">
          <a className="text-link" href="#financial-education">Young Americans <ArrowDown size={18} aria-hidden /></a>
          <a className="text-link" href="#coyac">COYAC <ArrowDown size={18} aria-hidden /></a>
        </nav>
      </header>

      <section id="financial-education" className={styles.chapter}>
        <div>
          <p className={styles.role}><PiggyBank aria-hidden /> Youth Advisory Board</p>
          <h2>Young Americans Center for Financial Education</h2>
          <Image className={styles.board} src="/photos/display/youth-board.webp" width={1208} height={1440}
            alt="Jacob at the Spotlight on YouthBiz Stars Gala." unoptimized loading="eager" fetchPriority="high" />
        </div>
        <div className={styles.prose}>
          <p>
            I was five when I started banking at Young Americans Bank. By the time I was in
            elementary school, I’d had two very different experiences with money there.
            At Young AmeriTowne, my classmates and I got to run a town for a day.
            Through Spark Change, I raised money and learned what it took to get other
            people to care about a cause.
          </p>
          <p>
            In 2024, I joined the Youth Advisory Board. I’m now in my third year.
            When we talk about what a student should learn from a program or how a banking
            service should work, I can draw on what made sense to me as a kid and
            what I wish someone had explained.
          </p>
          <p>
            I also built a <Link href="/my-work/young-americans" className="underline">game
            about money</Link> for kids waiting for a teller. In the first round,
            they get to be the teller.
          </p>
          <h3>At MidFirst Bank</h3>
          <p>
            My first experience with banking was as the kid asking questions.
            Now I’m on the other side of the counter at MidFirst Bank. My title is
            Student Teller, and I handle the same day-to-day transactions and
            customer questions as the other tellers.
          </p>
          <p>
            In November 2026, I taught financial literacy at a weekend workshop through
            MidFirst for students from across the Denver metro area. It was a chance
            to take the kinds of questions that come up at the teller window into a
            classroom.
          </p>
        </div>
      </section>
      <figure className={styles.skyline}>
        <Image src="/photos/capitol.webp" width={1440} height={810} unoptimized
          alt="Denver’s Civic Center and the Front Range seen from the Colorado State Capitol in April 2026." />
        <svg viewBox="0 0 1200 90" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="advocacy-line">
              <stop stopColor="#007fcc" /><stop offset="1" stopColor="#009471" />
            </linearGradient>
            <path id="advocacy-route" d="M-5 29H209Q221 29 229 37L257 65Q264 72 277 72H685Q697 72 705 64L742 27Q749 20 761 20H1205" />
          </defs>
          <use href="#advocacy-route" stroke="white" strokeWidth="9" />
          <use href="#advocacy-route" stroke="url(#advocacy-line)" strokeWidth="4.5" />
          <g fill="white" strokeWidth="3.5">
            <circle cx="110" cy="29" r="8" stroke="#007fcc" />
            <circle cx="378" cy="72" r="8" stroke="#00869f" />
            <circle cx="833" cy="20" r="8" stroke="#008d89" />
            <circle cx="1100" cy="20" r="8" stroke="#009471" />
          </g>
        </svg>
      </figure>

      <section id="coyac" className={styles.chapter}>
        <div>
          <p className={styles.role}><Landmark aria-hidden /> Senate District 31</p>
          <h2>Colorado Youth Advisory Council</h2>
        </div>
        <div className={styles.prose}>
          <p>
            I represent Senate District 31 on the Colorado Youth Advisory Council (COYAC).
            I serve on the Education Committee, where I’m working on how Colorado schools
            teach students to use artificial intelligence.
          </p>
          <p>
            I want students to graduate knowing how to use the tools they’ll encounter at
            work. I also want them to have spent enough time working through difficult
            problems themselves to recognize when an answer doesn’t make sense.
          </p>
          <p>
            I think about that distinction as a debater. Asking an AI tool to challenge
            an argument I’ve already made can help me see a weakness I missed. If it
            comes up with the argument in the first place, I’ve skipped the part
            where I have to weigh the evidence and decide what I believe.
          </p>
          <p>
            That’s the balance I want our education policy to reflect. Students
            need practice using AI and plenty of opportunities to develop their own
            judgment without it.
          </p>
          <Link className="text-link" href="/writing/ai-and-kds">My reporting on AI at Kent Denver <ArrowRight size={19} aria-hidden /></Link>
        </div>
      </section>
    </article>
  );
}
