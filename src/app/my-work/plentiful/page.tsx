import Link from "next/link";
import { ExternalLink } from "@/components/external-link";
import { ProjectFrame } from "../project-frame";
import { ProjectImage } from "../project-image";
import { projectMetadata } from "../projects";
import styles from "./plentiful.module.css";

export const metadata = projectMetadata("plentiful");

export default function PlentifulPage() {
  return (
    <ProjectFrame slug="plentiful" className={styles.plentiful}>
      <header className={`wrap ${styles.opening}`}>
        <div>
          <p>Volunteer web design · Framer</p>
          <h1>
            Plentiful
            <svg viewBox="0 0 400 30" fill="none" aria-hidden="true">
              <path d="M5 22Q152 -6 394 13Q206 10 5 28Z" fill="currentColor" />
              <path d="M58 25Q223 2 356 20" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </h1>
        </div>
        <div className={styles.copy}>
          <p>
            If Plentiful wanted to change where a button on its website
            sent people, the team had to go through a developer. That’s
            a long way around for an edit that might take a minute.
          </p>
          <p>
            The nonprofit helps people find food pantries and reserve
            pickup times. I volunteered to work with its founder on a
            redesign and rebrand. I rebuilt the public pages in Framer
            so the people writing them could make those edits themselves.
          </p>
        </div>
      </header>

      <div className={styles.gallery}>
        <div className={`wrap ${styles.screens}`}>
          <ProjectImage
            src="/my-work/plentiful/cover.webp"
            width={1440}
            height={1098}
            alt="Plentiful’s desktop homepage has a pantry map link above separate sections for neighbors, pantry providers and funders."
            caption="One homepage for three audiences. Someone looking for groceries, a pantry operator and a funder each have a different place to start."
          />
          <ProjectImage
            src="/my-work/plentiful/mobile.webp"
            width={415}
            height={888}
            alt="Plentiful’s mobile homepage keeps How It Works and Neighbor Login in the top navigation."
            caption="On a phone, Neighbor Login stays in the short list of links at the top."
          />
        </div>
      </div>

      <section className={`wrap ${styles.decision}`}>
        <div className={styles.copy}>
          <h2>Where should the arrow take you?</h2>
          <p>
            I remember discussing the spacing around an arrow and where it
            should line up with the text. Then there was the much harder
            question of where to send someone who clicked it. Should they
            see the pantry map first, or start registration?
          </p>
          <p>
            If I’m looking for food today, I want to know whether there’s
            a pantry near me before I spend time creating an account.
            The homepage links straight to the <ExternalLink href="https://app.plentifulapp.com/a/pantries">pantry map</ExternalLink>. Neighbor Login
            takes a different route, through a page that explains how
            to search and reserve a time.
          </p>
        </div>
        <ProjectImage
          src="/my-work/plentiful/neighbors.webp"
          width={1200}
          height={575}
          alt="Plentiful Neighbors puts a map beside short explanations of pantry search, reservations and profiles."
          caption="The public page behind Neighbor Login. The map here is a picture of what you’ll find in Plentiful’s app."
        />
      </section>

      <section className={`wrap ${styles.decision}`}>
        <div className={styles.copy}>
          <h2>Leaving room for the next edit</h2>
          <p>
            The <ExternalLink href="https://www.plentiful.org/about">About page</ExternalLink> gave us a good test. We wanted to explain
            how Plentiful got started and credit the organizations
            that helped. Putting every name into the opening paragraph
            would make a lot of text to scroll through.
          </p>
          <p>
            In Framer I could put the story and the list in separate
            blocks, sit them next to each other on a wide screen and
            check how they read on a phone. An editor can change a name
            in the list without touching the story beside it.
          </p>
        </div>
        <ProjectImage
          src="/my-work/plentiful/about.webp"
          width={1200}
          height={589}
          alt="Plentiful’s About page shows a short origin story on the left and a list of five founding partners on the right."
          caption="Both parts of the story fit at the top of the desktop About page."
        />
      </section>

      <footer className={styles.closing}>
        <p className="wrap">
          I wrote the registration software for{" "}
          <Link href="/my-work/kenzis">Kenzi’s Causes</Link> because
          families needed a way to sign up for Toy Shop. Plentiful
          already had an app for booking visits. Here, I wanted the
          team to be able to change the website long after I’d finished
          volunteering.
        </p>
      </footer>
    </ProjectFrame>
  );
}
