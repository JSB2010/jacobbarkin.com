import Image from "next/image";
import Link from "next/link";
import {
  Accessibility, ArrowRight, Bike, CodeXml, Footprints, GraduationCap, Headphones,
  Landmark, MessagesSquare, MountainSnow, Newspaper, PiggyBank, Plane,
  TrainFront, Trees, Vote,
} from "lucide-react";
import styles from "./home.module.css";

export { metadata } from "./metadata";

const interests = [
  [CodeXml, "Programming"],
  [Accessibility, "Accessibility"],
  [Headphones, "Tech support"],
  [GraduationCap, "Education technology"],
  [PiggyBank, "Financial literacy"],
  [Landmark, "Banking"],
  [Newspaper, "Journalism"],
  [Vote, "Youth advocacy"],
  [MessagesSquare, "Speech and debate"],
  [TrainFront, "Public transit"],
  [Plane, "Aviation"],
  [MountainSnow, "Skiing"],
  [Footprints, "Cross-country"],
  [Bike, "Biking"],
  [Trees, "Hiking"],
] as const;

export default function Home() {
  return (
    <>
      <section className={`wrap ${styles.story}`} aria-labelledby="story">
        <picture>
          <source media="(max-width: 34rem)" srcSet="/photos/display/mobile/jacob.webp" />
          <Image src="/photos/display/jacob.webp" alt="Jacob Barkin in the mountains at Boreas Pass"
            width={768} height={1366} unoptimized loading="eager" fetchPriority="low" />
        </picture>
        <div>
          <h2 id="story">My story</h2>
          <p>
            When I was in first grade, I got an iPad so I could see what my teacher was writing on the board.
            I have albinism, which affects my vision, and learning how to use that iPad was part of learning
            how to participate in class. Somewhere along the way, I got curious about how it worked.
          </p>
          <p>
            I started taking coding classes after school and spending my free time tinkering with old
            electronics. The more I learned, the more I thought about the difference one piece of technology
            had made for me. I wanted to figure out how to do that for someone else.
          </p>
          <p>
            I still think about that when I’m building software. It’s also why I care so much about public
            transit. I rely on it to get around Denver, and a route that gets me to practice is only useful
            if there’s still a bus to take me home afterward.
          </p>
          <Link className="text-link" href="/about#story">More about my background <ArrowRight size={19} aria-hidden /></Link>
        </div>
      </section>

      <section className={styles.interests} aria-labelledby="interests">
        <div className="wrap">
          <h2 id="interests">My interests</h2>
          <ul role="list">{interests.map(([Icon, name]) => (
            <li key={name}><Icon size={25} strokeWidth={1.8} aria-hidden />{name}</li>
          ))}</ul>
        </div>
      </section>

      <div className={`wrap ${styles.notes}`}>
        <section>
          <h2>At the newspaper</h2>
          <p>
            As Managing Editor-in-Chief of <i>The Sun Devils’ Advocate</i>, I spend a lot of time
            reading other students’ drafts. One of my favorite parts of editing is helping a reporter
            find the story they want to tell, then figuring out which questions will help them tell it.
          </p>
          <Link className="text-link" href="/writing">Writing and research <ArrowRight size={19} aria-hidden /></Link>
        </section>
        <section>
          <h2>In Colorado</h2>
          <p>
            I represent Senate District 31 on the Colorado Youth Advisory Council, where I work on AI
            policy in education. I’m also on the Youth Advisory Board at Young Americans Bank, where
            I’ve had an account since I was five, and I work as a student teller at MidFirst Bank.
          </p>
          <Link className="text-link" href="/advocacy">My work in advocacy <ArrowRight size={19} aria-hidden /></Link>
        </section>
      </div>
      <section className={styles.invitation}>
        <div className={`wrap ${styles.contact}`}>
          <div>
            <h2>Let’s stay in touch.</h2>
            <p>If we just met or you have an idea I could help with, I’d love to hear from you.</p>
          </div>
          <Link className="text-link" href="/contact">Get in touch <ArrowRight size={23} aria-hidden /></Link>
        </div>
      </section>
    </>
  );
}
