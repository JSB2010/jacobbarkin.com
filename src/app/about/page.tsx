import { ArrowRight, ChevronDown, GraduationCap, MountainSnow } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import styles from "./about.module.css";

export const metadata = pageMetadata(
  "About me",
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
              <GraduationCap size={21} aria-hidden /> Class of 2028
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
              Kent Denver’s Jewish Affinity Group.
            </p>
          </div>
        </div>

        <ol className={styles.timeline} role="list" aria-label="My years at Kent Denver">
          <li>
            <h3><span>2024–25</span> Freshman year</h3>
            <p>
              I started high school running cross-country, competing in
              Lincoln-Douglas debate and writing for <em>The Sun Devils’ Advocate</em>.
              As a staff writer for News and Features,
              I <Link href="/writing/mr-ates">interviewed our new arts director,
              Mr. Ates</Link>. He described acting, directing and writing as
              different ways of teaching. His answer made me think about
              what I enjoy about both reporting and programming. In either
              case, I get to figure out something complicated and make it
              easier for someone else to understand.
            </p>
            <details>
              <summary>Freshman classes <ChevronDown size={18} aria-hidden /></summary>
              <ul>
                <li>Global History of the Modern World, including my <Link href="/writing/airline-deregulation">paper on airline deregulation</Link></li>
                <li>AP Computer Science Principles</li>
                <li>Algebra II Honors</li>
                <li>Molecular and Evolutionary Biology</li>
                <li>English 9</li>
                <li>Spanish III Honors</li>
              </ul>
            </details>
          </li>
          <li>
            <h3><span>2025–26</span> Sophomore year</h3>
            <p>
              I became the News Section Editor. One of the stories I reported
              that year was about <Link href="/writing/ai-and-kds">how Kent teachers
              were using AI</Link>. As a debater, I was especially interested in
              whether I could get useful feedback on an argument when a coach
              wasn’t available.
            </p>
            <p>
              In 2025 I also started working in Kent’s IT department. I helped
              students and teachers set up devices and troubleshoot problems.
              I also worked on <Link href="/projects/safe-online-exam">Safe Online Exam</Link>,
              which helps teachers give quizzes in Canvas.
            </p>
            <details>
              <summary>Sophomore classes <ChevronDown size={18} aria-hidden /></summary>
              <ul>
                <li>United States Foreign Policy, Debate Honors, including my <Link href="/writing/postwar-gaza">paper on postwar Gaza</Link></li>
                <li>English 10, The Power of Journalism</li>
                <li>AP Computer Science A</li>
                <li>Precalculus Honors and Calculus A</li>
                <li>Chemistry Honors</li>
                <li>Spanish IV</li>
                <li>Photography I</li>
              </ul>
            </details>
          </li>
          <li>
            <h3><span>2026–27</span> Junior year</h3>
            <p>
              As Managing Editor-in-Chief of <Link href="/writing"><em>The Advocate</em></Link>, I get to
              work with writers across the paper. When I’m editing a draft,
              I try to think about what I can ask the reporter that will
              help them decide where to take the story. I want the piece to
              sound like them when we’re done.
            </p>
            <p>
              I also represent Senate District 31 on the <Link href="/advocacy#coyac">Colorado
              Youth Advisory Council</Link>. On the Education Committee, I’m returning to a subject
              I covered for the paper. How can schools teach students
              to use AI while making sure we still learn to evaluate an argument
              for ourselves?
            </p>
            <details>
              <summary>Junior classes <ChevronDown size={18} aria-hidden /></summary>
              <ul>
                <li>AP Calculus BC</li>
                <li>English 11</li>
                <li>AP United States History</li>
                <li>Physics Honors</li>
                <li>Spanish V Honors</li>
              </ul>
            </details>
          </li>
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
      <header className={`wrap ${styles.intro}`}>
        <div>
          <h1 className="display">About me</h1>
          <p className="lead">
            I’m Jacob Barkin, a student at Kent Denver School in Colorado.
            I edit our school newspaper, run cross-country and build software.
          </p>
        </div>
        <Image
          className={styles.portrait}
          src="/photos/display/jacob.webp"
          alt="Jacob Barkin in the mountains at Boreas Pass."
          width={960}
          height={1707}
          loading="eager"
          fetchPriority="high"
          unoptimized
        />
        <div className={styles.prose}>
          <p>
            One thing I love about building software at my own school is that I know
            the people who use it. I built <Link href="/projects/kent-denver-alerts">Kent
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
            I was born with <a href="https://www.nhs.uk/conditions/albinism/">albinism</a>,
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
            up for <Link href="/projects/kenzis">Toy Shop at Kenzi’s Causes</Link>,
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
            I’ve been riding trains in Denver since I was little. In 2026, I got
            to visit the workshop where RTD keeps its light rail cars running.
          </p>
          <p>
            I’m still not sure whether I’ll be able to drive, so I rely on public
            transit. When I look at a route, I want to know two things. Can I get
            there on time? Will there still be a bus when I’m ready to go home?
          </p>
        </div>
      </section>

      <section className={styles.outside} aria-labelledby="outside">
        <div className={`wrap ${styles.mountains}`}>
          <div>
            <h2 id="outside"><MountainSnow size={34} aria-hidden /> Outside</h2>
            <p>
              I’ve been skiing at Breckenridge since I was four. In the summer
              I trade my skis for a bike or a pair of hiking boots. Fall is
              cross-country season at Kent.
            </p>
          </div>
          <div>
            <p>
              I’ve run two very different races at Washington Park. At the Wash
              Park Invite I’m in a Kent Denver singlet, racing with my teammates.
              On Thanksgiving morning I’m back for the Turkey Trot.
            </p>
          </div>
          <div className={styles.gallery}>
            <figure>
              <Image src="/photos/display/skiing.webp" width={1360} height={1813} unoptimized
                alt="On skis above a snowy valley, with a camera mounted on my helmet." />
              <figcaption>On the slopes</figcaption>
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
          <div className={styles.capstone}>
            <p>
              My love of skiing and my interest in transit came together in
              2024, when I set out to answer a question for my capstone project.
              What would it take to get from Denver to the slopes on a single transit ticket?
            </p>
            <Link href="/public-transportation" className="text-link">
              My research on public transit <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}
