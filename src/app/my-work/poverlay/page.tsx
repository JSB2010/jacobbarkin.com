import Link from "next/link";
import { ExternalLink } from "@/components/external-link";
import { ProjectFrame } from "../project-frame";
import { ProjectImage } from "../project-image";
import { projectMetadata } from "../projects";
import styles from "./poverlay.module.css";

export const metadata = projectMetadata("poverlay");

// Elevation along the GPX track used in the screenshots. The two
// clips start 150 and 1,290 seconds into the 1,500-second recording.
function ElevationProfile() {
  const elevation = "M0 9L20 28L40 41L50 51L70 66L90 84L120 107L380 9L400 22L420 32L430 39L460 56L500 79";
  return (
    <figure className={styles.profile}>
      <div aria-hidden="true">
        <div className={styles.timestamps}>
          <span>Clip 1 <b>10:12:30</b></span>
          <span>Clip 2 <b>10:31:30</b></span>
        </div>
        <svg viewBox="0 0 500 114" fill="none" focusable="false">
          <path d={`${elevation}V114H0Z`} fill="currentColor" fillOpacity=".11" />
          <path d={elevation} stroke="currentColor" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          <path d="M50 0V114M430 0V114" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
          <g fill="currentColor" strokeWidth="3" stroke="var(--background)">
            <circle cx="50" cy="51" r="7" />
            <circle cx="430" cy="39" r="7" />
          </g>
        </svg>
        <div className={styles.times}><span>10:10</span><span>10:35</span></div>
      </div>
      <figcaption>
        The dots mark two clip starts, at 10:12:30 and 10:31:30.
        The long climb between them represents the chairlift.
      </figcaption>
    </figure>
  );
}

function FrameComparison() {
  return (
    <fieldset className={styles.frames}>
      <legend className="sr-only">Compare the same frame 1.2 seconds into the clip</legend>
      <label>
        <input type="radio" name="overlay" value="original" />
        Original
      </label>
      <ProjectImage src="/my-work/poverlay/original.webp" width={1280} height={720}
        alt="A tree-lined ski trail opening up to a view of the mountains with no graphics over it."
        caption="The original frame, just as I reach a patch of sun." />
      <label>
        <input type="radio" name="overlay" value="dial" />
        Dial
      </label>
      <ProjectImage src="/my-work/poverlay/cover.webp" width={1280} height={720}
        alt="The same trail with a speedometer reading 20 mph and the slope and altitude near the top."
        caption="The dial rounds to 20 mph. The needle makes changes easy to spot." />
      <label>
        <input type="radio" name="overlay" value="graph" defaultChecked />
        Graph
      </label>
      <ProjectImage src="/my-work/poverlay/hud.webp" width={1280} height={720}
        alt="The same frame with a digital speed of 19.8 mph and a speed graph along the bottom."
        caption="The graph reads 19.8 mph and leaves more of the trail visible." />
    </fieldset>
  );
}

export default function POVerlayPage() {
  return (
    <ProjectFrame slug="poverlay" className={styles.story}>
      <header className={`wrap ${styles.opening}`}>
        <div className={styles.copy}>
          <h1>POVerlay</h1>
          <p>
            When I get home from <Link href="/about#outside">skiing at
            Breckenridge</Link>, I have a video of the turn I want to
            watch again and a record of how fast I skied all day.
            How fast was I going <em>in that turn?</em>
          </p>
          <p>
            My GoPro HERO12 Black <ExternalLink href="https://www.dpreview.com/reviews/9227663809/gopro-hero12-black-review-this-tiny-action-provides-a-plethora-of-creative-features/">has
            no GPS</ExternalLink>. I already use <ExternalLink href="https://getslopes.com/">Slopes</ExternalLink> to track my
            ski days, so I built a website that takes both recordings
            and puts a speedometer right on my GoPro footage.
          </p>
        </div>
        <figure className={styles.run}>
          <div className={styles.player}>
            <video
              poster="/my-work/mobile/poverlay/cover.webp"
              width={960}
              height={540}
              controls
              playsInline
              muted
              preload="none"
              aria-label="Four seconds of skiing with a POVerlay speed dial"
              aria-describedby="ski-clip"
            >
              <source src="/my-work/poverlay/run.mp4" type="video/mp4" />
              <source src="/my-work/poverlay/run.webm" type="video/webm" />
            </video>
          </div>
          <figcaption id="ski-clip">
            Watch the dial in the corner of this four-second GoPro clip.
            The display drops from about 21 to 15 mph as the trail opens into sunlight.
          </figcaption>
        </figure>
      </header>

      <section className={styles.light} aria-labelledby="track">
        <div className="wrap">
          <div className={styles.pair}>
            <div className={styles.copy}>
              <h2 id="track">One ski day, two clocks</h2>
              <p>
                I leave Slopes running on the chairlift. I turn the GoPro on
                and off. That gives me a handful of short clips scattered
                across one long recording. I can export that recording from
                Slopes as a GPX file, with a time and a position for each
                point along the way.
              </p>
              <p>
                I wanted to drop the whole batch into POVerlay at once.
                The trick was to use the clock in each video. In this example,
                the first clip starts two and a half minutes into the track.
                Two seconds into the clip, the speedometer needs the reading
                from <strong>10:12:32</strong>.
              </p>
            </div>
            <ElevationProfile />
          </div>
          <div className={`${styles.pair} ${styles.check}`}>
            <h3>A two-second adjustment</h3>
            <p>
              I built a timeline check into Studio, my Next.js editor. It
              reads the clip times in the browser so I can check the whole
              batch before uploading anything. Even when the times overlap,
              a couple of seconds can put the speed from one turn over
              the next. I added a way to shift the whole track at once.
            </p>
          </div>
          <div className={styles.checks}>
            <ProjectImage src="/my-work/poverlay/timing.webp" width={1116} height={513}
              alt="Studio’s advanced controls show a two-second GPS offset and a conversion from meters per second to miles per hour."
              caption="The track starts at 10:09:58. Adding two seconds lines it up with the camera without changing the GPX file." />
            <ProjectImage src="/my-work/poverlay/input.webp" width={1116} height={546}
              alt="The green timeline check confirms that Saturday.gpx overlaps both selected GoPro clips."
              caption="Studio applies that one adjustment to both clips. The track now runs from 10:10 to 10:35, just like the chart above." />
          </div>
        </div>
      </section>

      <section className={styles.overlay} aria-labelledby="overlay">
        <div className="wrap">
          <div className={styles.pair}>
            <h2 id="overlay">Leave room for the mountain</h2>
            <p>
              Snow can fill the frame one second and dark trees the next.
              I used bright numbers on dark panels in the Powder Neon theme
              and let the skier decide how much of the view to give up.
              Try switching layouts on the same frame, 1.2 seconds into the clip.
            </p>
          </div>
          <div className={styles.screens}>
            <FrameComparison />
            <ProjectImage src="/my-work/poverlay/components.webp" width={1116} height={734}
              alt="The overlay editor with speed, altitude and grade selected and the time, map and coordinates off."
              caption="For this run I kept speed, altitude and grade. I left out the map, coordinates, clock and total distance." />
          </div>
        </div>
      </section>

      <section className={styles.light} aria-labelledby="rendering">
        <div className={`wrap ${styles.pair} ${styles.export}`}>
          <div className={styles.copy}>
            <h2 id="rendering">From a GPS point to a pixel</h2>
            <p>
              A speed of 20 meters per second is almost 45 mph. I didn’t want
              a mix-up in units to turn a leisurely run into a personal
              record. I know this track uses meters per second. For tracks
              where I’m unsure, my Python code estimates speed from the distance and
              time between GPS points, compares it with the recorded values
              and uses the median ratio to infer the units.
            </p>
            <p>
              After converting the readings to meters per second, I use
              ffprobe to read each video’s size, frame rate and recording
              time. My code writes an XML layout sized to the output, and
              the open-source <ExternalLink href="https://github.com/time4tea/gopro-dashboard-overlay">GoPro
              Dashboard Overlay</ExternalLink> renderer draws the gauges.
            </p>
            <p>
              FFmpeg combines those graphics with each frame and encodes a
              separate MP4 for every clip. I can keep the original resolution
              or scale a large video down to 4K for easier playback.
            </p>
          </div>
          <ProjectImage src="/my-work/poverlay/quality.webp" width={1053} height={581}
            alt="Studio shows H.264 output for both 1280 by 720 clips at 30 frames per second."
            caption="Moving the quality slider shows me how the export settings will change each video." />
          <div className={styles.copy}>
            <h3>Where should the work happen?</h3>
            <p>
              I started with a server queue. My FastAPI service saves progress
              in Firestore and stores the finished videos in Cloudflare R2.
              Each clip has its own status, so if the job restarts I can
              skip the ones that already have a finished file.
            </p>
            <p>
              That left me waiting for some very large files to upload to a
              server when I already had a computer that could do the work.
              I built a desktop beta that pairs with Studio and runs FFmpeg
              locally. It sends progress back to the site, and I can choose
              to upload just the finished video.
            </p>
          </div>
          <ProjectImage src="/my-work/poverlay/target.webp" width={1116} height={264}
            alt="Studio offers the choice of a server render or a render on this computer."
            caption="Both options use the same editor. With “This computer” the source footage stays on my machine." />
        </div>
      </section>

      <section className={`wrap ${styles.ending}`}>
        <h2>Why I stopped here</h2>
        <div className={styles.copy}>
          <p>
            GoPro brought GPS back with the <ExternalLink href="https://gopro.com/en/us/shop/cameras/buy/hero13black/CHDHX-131-master.html?tab=tech-specs">HERO13
            Black</ExternalLink>. That left a pretty specific audience for the website
            I’d built. How many other people had my particular camera,
            recorded their runs separately and wanted to put the two
            together?
          </p>
          <p>
            I decided the audience was too small to keep developing
            POVerlay. For my own ski days, the desktop version got me
            what I wanted. I could render a batch of clips on my laptop,
            keep skiing with the GoPro I love and finally see how fast
            I took that turn.
          </p>
          <p>
            Skiing also got me thinking about a bigger question. <Link href="/public-transportation">How
            do you get from Denver to the slopes without a car?</Link>
          </p>
        </div>
      </section>
    </ProjectFrame>
  );
}
