import { CodeXml, FileBox, FileLock2, FolderDown, Shield } from "lucide-react";
import Link from "next/link";
import { ExternalLink } from "@/components/external-link";
import { ProjectFrame } from "../project-frame";
import { ProjectImage } from "../project-image";
import { projectMetadata } from "../projects";
import styles from "./dropsentinel.module.css";

export const metadata = projectMetadata("dropsentinel");

export default function DropSentinelPage() {
  return (
    <ProjectFrame slug="dropsentinel" className={styles.story}>
      <header className={`wrap ${styles.opening}`}>
        <div className={styles.copy}>
          <p className={styles.label}><Shield size={22} aria-hidden /> Desktop app</p>
          <h1>Drop<wbr />Sentinel</h1>
          <p>
            My computer had just saved the installer. Why was I already
            hunting through Downloads to find it again?
          </p>
          <p>
            I wanted to check files for malware without paying for another
            subscription. VirusTotal let me see what dozens of antivirus
            engines thought of a file, but I had to open the site and
            upload it myself.
          </p>
          <p>
            I built DropSentinel for Macs and PCs. It watches Downloads in
            the background and asks whether I want a scan when a file arrives.
          </p>
          <ExternalLink className="text-link" href="https://github.com/JSB2010/DropSentinel">
            <CodeXml size={21} aria-hidden /> View the code on GitHub
          </ExternalLink>
        </div>
        <ProjectImage
          src="/my-work/dropsentinel/cover.webp"
          width={1920}
          height={1493}
          alt="DropSentinel dashboard with monitoring switched on and Map-Pack.pkg flagged at the top of Recent Scans."
          caption="I can pause monitoring or open a report from Recent Scans. The red badge points me to the file that needs a closer look."
        />
      </header>

      <section className={styles.band}>
        <div className={`wrap ${styles.trace}`}>
          <div className={styles.copy}>
            <h2>Which files can leave my laptop?</h2>
            <p>
              A public installer and a private document can land in the
              same folder. Since VirusTotal{" "}
              <ExternalLink href="https://docs.virustotal.com/docs/how-it-works">can share submitted files</ExternalLink>{" "}
              with its partners and customers, I wanted to decide about each upload.
            </p>
            <ul className={styles.tree}>
              <li>
                <FolderDown aria-hidden />
                <h3>Downloads</h3>
                <p>
                  Chokidar watches the folder and ignores temporary files
                  like the ones Chrome writes during a download. When a
                  new file arrives, Electron asks me to scan it or skip it.
                </p>
              </li>
              <li>
                <FileLock2 aria-hidden />
                <h3>my-ski-day.gpx</h3>
                <p>
                  I’d choose <strong>Skip</strong> for my own GPS track.
                  I use those coordinates to put my speed on{" "}
                  <Link href="/my-work/poverlay">ski videos with POVerlay</Link>.
                  They also tell someone exactly where I was.
                </p>
              </li>
              <li>
                <FileBox aria-hidden />
                <h3>Map-Pack.pkg</h3>
                <p>
                  For a publicly available installer I’m comfortable sharing,
                  I can choose <strong>Scan Now</strong>. DropSentinel sends
                  a copy to VirusTotal using my API key.
                </p>
              </li>
            </ul>
            <p>
              I wrote the progress window in React and TypeScript. Electron
              handles the upload, checks back with the analysis ID that
              VirusTotal returns and keeps the last 50 scan summaries on my computer.
            </p>
          </div>
          <ProjectImage
            src="/my-work/dropsentinel/progress.webp"
            width={1352}
            height={2098}
            alt="The progress window identifies Map-Pack.pkg and highlights the upload stage before analysis."
            caption="The window shows which file is leaving my computer and when the analysis starts."
          />
        </div>
      </section>

      <section className={`wrap ${styles.report}`}>
        <div className={styles.intro}>
          <h2>When would I quarantine a file?</h2>
          <p>
            In these two reports, the big green circles look almost
            identical. Only one of the files got a warning. That’s the
            one I’d move out of Downloads before I opened it by mistake.
          </p>
        </div>
        <div className={styles.examples}>
          <div className={styles.copy}>
            <ProjectImage
              src="/my-work/dropsentinel/clean.webp"
              width={1800}
              height={1972}
              alt="The green trail-map.pdf report shows zero detections in 72 engines and a Done button."
              caption="The PDF report shows zero detections across 72 engines. I can close it and leave the file in Downloads."
            />
            <h3>What I’d change about the chart</h3>
            <p>
              “100% clean” makes a promise the report can’t keep. It
              means zero engines marked the PDF as malicious. My code
              would even count a “suspicious” response as clean. I’d make
              the number of detections the first thing you see.
            </p>
          </div>
          <div className={styles.copy}>
            <ProjectImage
              src="/my-work/dropsentinel/result.webp"
              width={1800}
              height={1972}
              alt="A red warning above a green 94% clean chart for Map-Pack.pkg. The bottom row now includes Quarantine File."
              caption="The installer’s report shows four detections. The dashboard counts them as one flagged file."
            />
            <h3>What quarantine does</h3>
            <p>
              The installer still says “94% clean,” but those four flags
              give me a <strong>Quarantine File</strong> button. If I
              choose it, Electron moves the installer to a separate folder
              and records its original path. That lets me restore it if
              the warnings turn out to be false alarms.
            </p>
          </div>
        </div>
      </section>

      <section className={`wrap ${styles.folders}`}>
        <div className={styles.copy}>
          <h2>Did the switch work?</h2>
          <p>
            I built DropSentinel early on, when I was still{" "}
            <Link href="/about#story">learning to design software</Link>.
            I knew I wanted to watch folders besides Downloads. I hadn’t
            figured out how the settings window and the watcher would
            agree on which folders to watch.
          </p>
          <p>
            I ended up with two lists. Settings saved the folders I
            selected, but the watcher read a different list when it
            started. I could switch on “Trail maps” and never get a
            prompt for a new map.
          </p>
          <p>
            Today I’d start with one folder and one test. After I save
            the setting and restart the app, does dropping a PDF into
            “Trail maps” bring up the scan prompt?
          </p>
        </div>
        <ProjectImage
          src="/my-work/dropsentinel/locations.webp"
          width={1800}
          height={1732}
          alt="Locations settings with Downloads and Trail maps enabled, and Desktop and Documents switched off."
          caption="This screen tells me what I selected. I’d want it to confirm which folders the watcher actually picked up."
        />
      </section>
    </ProjectFrame>
  );
}
