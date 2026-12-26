import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ExternalLink } from "@/components/external-link";
import { ProjectFrame } from "../project-frame";
import { ProjectImage } from "../project-image";
import { library, projectMetadata } from "../projects";
import { ChaseMap } from "./chase-map";
import styles from "./crews.module.css";

export const metadata = projectMetadata("manhunt-crews");

export default function ManhuntCrewsPage() {
  const { repository } = library["manhunt-crews"];
  return (
    <ProjectFrame slug="manhunt-crews" className={styles.crews}>
      <header className={`wrap ${styles.opening}`}>
        <div className={styles.copy}>
          <h1>Manhunt <span>Crews</span></h1>
          <p>
            How do you find your friends when they could be anywhere in
            town? A live location gives the game away. With no clues, you
            could spend all night looking.
          </p>
          <p>
            I wanted to play <ExternalLink href="https://github.com/JSB2010/manhunt/blob/main/docs/how-to-play.md">Manhunt</ExternalLink>,
            a big game of hide-and-seek, with my friends. I built an iPhone
            app that gives the seekers one clue every ten minutes. It tells
            them where we were. They get to figure out where we went next.
          </p>
          <p>
            I shared Manhunt Crews privately through TestFlight. It never
            went on the App Store.
          </p>
          {repository && <ExternalLink className="text-link" href={repository}>
            Read the code on GitHub <ArrowUpRight size={19} aria-hidden />
          </ExternalLink>}
        </div>
        <div className={styles.screens}>
          <ProjectImage
            src="/my-work/manhunt-crews/cover.webp"
            width={960} height={2087}
            alt="Friday night lobby with Morgan and Sam hiding, Taylor and Riley seeking, and both crews ready."
            caption="One iPhone per crew is enough. Both crews are ready for round one."
          />
          <ProjectImage
            src="/my-work/manhunt-crews/seeker.webp"
            width={960} height={2086}
            alt="Round two begins on a Denver street map. The blue crew is seeking, with the chase clock above and Photo Catch below."
            caption="Blue seeks in round two. Here the interval between pings is set to one minute."
          />
        </div>
      </header>

      <div className={styles.paper}>
        <section className={`wrap ${styles.clues}`}>
          <div className={styles.copy}>
            <h2>You’re standing on the pin. Where is everyone?</h2>
            <p>
              Imagine it’s eight on Friday night. You’re on Taylor’s crew
              for round one, and Morgan and Sam get a ten-minute head start.
              At 8:10, a blue diamond appears on Taylor’s map. The first
              ping puts them across the river at the park.
            </p>
            <p>
              It takes nine minutes to get there. Even if the GPS was
              perfect, that pin is now nine minutes old. You have a minute
              until the next clue. Do you search the park or try to guess
              where they’re headed?
            </p>
            <p>
              I gave each crew a color and each role a symbol. Taylor’s
              crew stays orange all night. When they switch sides in
              round two, the binoculars for seeking change to a
              crossed-out eye for hiding.
            </p>
            <p>
              Move the clock forward to follow Taylor’s crew. Open the recap
              to see how close you came.
            </p>
          </div>
          <ChaseMap />
        </section>

        <section className={`wrap ${styles.rules}`}>
          <div className={styles.copy}>
            <h2>Who keeps the clock?</h2>
            <p>
              We can play with two or three crews. Anyone can set up the
              next round, including the person who’s about to go looking for
              me. I had to make sure that running the game didn’t give that
              person a better map.
            </p>
            <p>
              I built the app in SwiftUI. Core Location records each
              participating phone’s route, even in a pocket. A TypeScript
              service on Firebase Cloud Functions keeps time and writes
              a separate view of the game to Firestore for each phone.
              MapKit draws my own trail and the pins the server has released.
              A seeker’s phone never receives the hiders’ live trail.
            </p>
            <h3>A missed ping</h3>
            <p>
              If my crew loses signal, our phones save the GPS readings.
              When we reconnect, the server can use those readings for the
              replay. For a missed ping it waits for a fresh location,
              marks that single clue late and keeps the original schedule.
            </p>
            <h3>A disputed catch</h3>
            <p>
              A seeker takes a photo. When the server receives the completed
              submission, it freezes the clock. The hiders have two minutes
              by default to confirm the photo. If they do, the catch counts
              from the moment of submission. If they say no or time runs out,
              the chase resumes.
            </p>
          </div>
          <ProjectImage
            src="/my-work/manhunt-crews/rules.webp"
            width={960} height={2087}
            alt="Crews and Rules editor showing a ten-minute head start, ten minutes between pings, one visible pin and 120 seconds to review a catch."
            caption="We can change the timing between rounds. Keeping just the latest pin visible makes the seekers guess which way we went."
          />
        </section>
      </div>

      <section className={`wrap ${styles.lineup}`}>
        <div className={styles.copy}>
          <h2>Three rounds they never played</h2>
          <p>
            One night, two people who showed up late got credit for the
            first three rounds. Over five rounds we’d reshuffled the crews
            four times. By the end, “Crew A” meant almost nothing.
          </p>
          <p>
            I’d given each crew two lists, one for phones and one for people.
            Moving a person didn’t move their phone. I{" "}
            <ExternalLink href="https://github.com/JSB2010/manhunt/blob/main/docs/adr/0019-people-make-the-crew.md">redesigned the roster</ExternalLink>{" "}
            so when I drag a friend onto another crew, their phone goes
            with them. Someone who hasn’t arrived yet can sit out.
          </p>
          <p>
            Each round keeps its own lineup. The scorecard compares average
            hiding times only when the same crews have taken equal turns
            under the same rules. Even on a night when everybody switches,
            we can still see who made the fastest catch.
          </p>
          <p>
            Before the first round, everyone carrying a phone agrees to share
            their route after the chase. That’s when we can see just how
            close we came. I like retracing my{" "}
            <Link href="/about#outside">ski runs</Link> too, so I built{" "}
            <Link href="/my-work/poverlay">POVerlay</Link> to line up
            GPS tracks with my GoPro footage.
          </p>
        </div>
        <ProjectImage
          src="/my-work/manhunt-crews/setup.webp"
          width={960} height={2087}
          alt="Create a Night screen with players grouped by crew, a Shuffle Crews button and a Sitting Out section."
          caption="I can put someone on a crew even if they don’t have the app."
        />
        <ProjectImage
          src="/my-work/manhunt-crews/scorecard.webp"
          width={960} height={2087}
          alt="Friday night’s four-round scorecard shows an 18-minute, 42-second hide and a 10-minute, 57-second catch."
          caption="Each bar shows how long the chase lasted, in the hiding crew’s color."
        />
      </section>
    </ProjectFrame>
  );
}
