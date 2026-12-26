import { ArrowRight, ChevronDown, GraduationCap, MountainSnow, PawPrint } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ProfileJsonLd } from "@/components/json-ld";
import { ExternalLink } from "@/components/external-link";
import { pageMetadata } from "@/lib/page-metadata";
import { classOf, schoolYears } from "./school-years";
import styles from "./about.module.css";

export const metadata = pageMetadata(
  "About me: student, editor and developer",
  "I’m Jacob Barkin, a student at Kent Denver School. Read about my years at Kent, what got me into programming and why public transit matters to me.",
  "/about",
);

function SchoolYears() {
  return (
    <section className={styles.school} aria-labelledby="kent-denver">
      <div className={`wrap ${styles.years}`}>
        <div className={styles.campus}>
          <div>
            <p className={`eyebrow ${styles.classYear}`}>
              <GraduationCap size={21} aria-hidden /> Class of {classOf}
            </p>
            <h2 id="kent-denver">At Kent Denver</h2>
          </div>
          <div className={styles.prose}>
            <p>
              I’m captain of the boys’ varsity cross-country team. I also compete
              in NSDA 5A debate. In Lincoln-Douglas I argue on my own, and
              in Public Forum I work with a partner.
            </p>
            <p>
              I had my bar mitzvah in Israel in 2023. One of the ways I stay
              connected to my Jewish community at school is by co-leading
              Kent Denver’s Jewish Affinity Group. Two years after my own
              ceremony I got to help with <Link href="/my-work/archive/eli-barkin">my
              brother Eli’s Be Mitzvah</Link> by building his RSVP site.
            </p>
          </div>
        </div>

        <ol className={styles.timeline} role="list" aria-label="My years at Kent Denver">
          {schoolYears.map(({ startYear, grade, story, courses }) => (
            <li key={startYear}>
              <h3><span>{startYear}–{String(startYear + 1).slice(-2)}</span> {grade} year</h3>
              {story}
              <details>
                <summary>{grade} classes <ChevronDown size={18} aria-hidden /></summary>
                <ul>
                  {courses.map(({ name, paper }) => (
                    <li key={name}>
                      {name}
                      {paper && <>, including my <Link href={`/writing/${paper.slug}`}>{paper.label}</Link></>}
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function TransitPhotos() {
  return (
    <div className={styles.trains}>
      <figure>
        <Image
          src="/photos/seat.webp"
          alt="A younger me in a striped winter hat and sunglasses, sitting by the train window."
          width={960}
          height={1280}
          unoptimized
        />
        <figcaption>
          A window seat
          <time dateTime="2015-12">December 2015</time>
        </figcaption>
      </figure>
      <figure>
        <Image
          src="/photos/workshop.webp"
          alt="Visiting the light rail workshop in a safety vest, with rail cars behind me."
          width={960}
          height={1707}
          unoptimized
        />
        <figcaption>
          RTD’s workshop
          <time dateTime="2026-07">July 2026</time>
        </figcaption>
      </figure>
    </div>
  );
}

export default function AboutPage() {
  return (
    <article className={styles.about}>
      <ProfileJsonLd />
      <header className={`wrap ${styles.intro}`}>
        <p className="lead">
          I’m Jacob Barkin, a student at Kent Denver School in Colorado.
          I edit our school newspaper, run cross-country and build software.
        </p>
        <picture>
          <source media="(max-width: 34rem)" srcSet="/photos/display/mobile/jacob.webp" />
          <Image className={styles.portrait} src="/photos/display/jacob.webp" alt="Jacob Barkin in the mountains at Boreas Pass."
            width={768} height={1366} unoptimized loading="eager" fetchPriority="high" />
        </picture>
        <div className={styles.prose}>
          <p>
            One thing I love about building <Link href="/my-work#kent-denver">software
            at my own school</Link> is that I know
            the people who use it. I built <Link href="/my-work/kent-denver-alerts">Kent
            Denver Alerts</Link> so the school can reach students, staff and families
            quickly, whether it’s announcing a late start on a snowy morning or
            sharing instructions during an emergency. My family gets those messages, too.
          </p>
          <p>
            Young Americans gave me another chance to help shape a service
            I’ve used myself. I was five when I started banking there.
            In 2024, I joined the{" "}
            <Link href="/advocacy#financial-education">Youth Advisory Board</Link> at Young Americans
            Center for Financial Education, where I advise the people who
            run the programs I grew up with. I also work as a student teller
            at MidFirst Bank.
          </p>
        </div>
      </header>

      <SchoolYears />

      <section className={`wrap ${styles.story}`} aria-labelledby="story">
        <div className={styles.prose}>
          <h2 id="story">My story</h2>
          <p>
            I was born with <ExternalLink href="https://www.nhs.uk/conditions/albinism/">albinism</ExternalLink>,
            a genetic condition that affects how much melanin my body makes.
            Melanin gives my skin, hair and eyes their color and helps my eyes
            develop. For me, having less of this pigment means I have reduced
            visual acuity. I have trouble seeing fine details at a distance, and
            I need a hat and sunglasses outdoors because I’m sensitive to light.
          </p>
          <p>
            In first grade, I couldn’t always see what my teacher was writing
            on the board. With an iPad on my desk, I could zoom in and read it
            for myself. That left me free to think about the question my teacher
            was asking instead of trying to make out the words.
          </p>
          <p>
            At first, I learned my way around the iPad because I depended on it.
            Then I started wondering how it worked. I took coding classes after
            school and tinkered with old electronics at home. Now that I build
            software for other people, I think a lot about what that iPad gave
            me in first grade. I could keep up with the class on my own.
          </p>
          <p>
            I wanted parents to have that same independence when they signed
            up for <Link href="/my-work/kenzis">Toy Shop at Kenzi’s Causes</Link>,
            even if they’d rarely filled out a form online. What if someone had
            to put down their phone to go find a document? I designed the site
            so they could see what they’d already done and pick up where they
            left off, in English or Spanish, on a phone or a computer.
          </p>
        </div>
        <div className={styles.prose}>
          <TransitPhotos />
          <h3 id="transit">Getting around Denver</h3>
          <p>
            I’m still not sure whether I’ll be able to drive, so I rely on public
            transit. When I look at a route, I want to know two things. Can I get
            there on time? Will there still be a bus when I’m ready to go home?
          </p>
          <p>
            In 2026, I got to visit the workshop where RTD keeps its light rail
            cars running.
          </p>
        </div>
      </section>

      <section className={styles.outside} aria-labelledby="outside">
        <div className={`wrap ${styles.mountains}`}>
          <h2 id="outside"><MountainSnow size={34} aria-hidden /> Outside</h2>
          <div>
            <p>
              I love being outside in Colorado. In the winter I ski at Breckenridge.
              In the summer I trade my skis for a bike or a pair of hiking boots,
              and fall is cross-country season at Kent.
            </p>
            <p>
              I’ve run two very different races at Washington Park. At the Wash
              Park Invite I’m in a Kent Denver singlet, racing with my teammates.
              On Thanksgiving morning I’m back for the Turkey Trot.
            </p>
          </div>
          <div>
            <p>
              My love of skiing and my interest in transit came together in
              2024, when I set out to answer a question for my capstone project.
              What would it take to get from Denver to the slopes on a single transit ticket?
            </p>
            <Link href="/public-transportation" className="text-link">
              My research on public transit <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
          <div className={styles.gallery}>
            <figure>
              <Image src="/photos/display/skiing.webp" width={1360} height={1813} unoptimized
                alt="On skis above a snowy valley, with a camera mounted on my helmet." />
              <figcaption><Link className="text-link" href="/my-work/poverlay">
                What my GoPro saw <ArrowRight size={17} aria-hidden />
              </Link></figcaption>
            </figure>
            <figure>
              <Image src="/photos/display/biking.webp" width={1360} height={1570} unoptimized
                alt="Wearing my helmet and backpack, standing beside my bike." />
              <figcaption>Ready to ride</figcaption>
            </figure>
            <figure>
              <Image src="/photos/display/wash-park.webp" width={1080} height={1440} unoptimized
                alt="Running in my Kent Denver cross-country uniform at Washington Park." />
              <figcaption>Wash Park Invite</figcaption>
            </figure>
            <figure>
              <Image src="/photos/display/turkey-trot.webp" width={1080} height={1440} unoptimized
                alt="Giving a thumbs up in my hat and sunglasses at the Turkey Trot." />
              <figcaption>Turkey Trot</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className={`wrap ${styles.hagen}`} aria-labelledby="hagen">
        <div className={styles.prose}>
          <h2 id="hagen"><PawPrint size={34} aria-hidden /> My dog, Hagen</h2>
          <p>
            He’s a chocolate Lab. He also comes along on every trip at the top of
            this site. Pet him when we stop and he’ll say hello.
          </p>
        </div>
        <Image src="/photos/display/hagen.webp" width={960} height={720} unoptimized
          alt="Hagen, a chocolate Lab in a red and white bandana, sitting on a wooden deck and looking at the camera." />
      </section>
    </article>
  );
}
