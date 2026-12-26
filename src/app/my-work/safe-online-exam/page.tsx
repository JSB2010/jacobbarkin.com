import { ArrowUpRight, BookOpen, Calculator, Database, Laptop, Layers, ListChecks, School } from "lucide-react";
import { ExternalLink } from "@/components/external-link";
import { projectMetadata } from "../projects";
import { ProjectFrame } from "../project-frame";
import { ProjectImage } from "../project-image";
import styles from "./exam.module.css";

export const metadata = projectMetadata("safe-online-exam");

function Students() {
  return (
    <section className={styles.chapter} aria-labelledby="students">
      <p className="eyebrow">For students</p>
      <h2 id="students" tabIndex={-1}>Taking a quiz from Canvas</h2>
      <div className={styles.flow}>
        <div>
          <h3>Setting up a computer</h3>
          <p>
            Students install Safe Exam Browser using their school’s instructions.
            The first time they open Safe Online Exam in Canvas, they connect
            their account. The course page then lists the quizzes that require
            the browser and are available to that student.
          </p>
        </div>
        <ProjectImage
          src="/my-work/safe-online-exam/student.webp"
          width={2080}
          height={660}
          alt="The student view of a physics course shows Forces and motion with a Launch button."
          caption="Forces and motion is available. The next quiz stays off the list until the teacher publishes it in Canvas."
        />
        <div>
          <h3>Opening the quiz</h3>
          <p>
            Students can also start from the regular Canvas quiz page. They
            select <strong>Open Safe Exam Browser</strong> and accept the prompt
            on their computer. Safe Online Exam loads the settings for that
            quiz and enters the Canvas access code for them.
          </p>
        </div>
        <ProjectImage
          src="/my-work/safe-online-exam/launch.webp"
          width={2080}
          height={1020}
          alt="The Canvas launch screen offers a button to open the assessment in Safe Exam Browser."
          caption="The same launch button works for both Classic Quizzes and New Quizzes."
        />
      </div>
      <div className={styles.reading}>
        <h3>Working with a formula sheet</h3>
        <p>
          In a physics quiz, a student might need a formula sheet alongside the
          question. Approved resources appear by name in a movable <strong>Exam
          tools</strong> panel. The student can open the sheet beside the quiz
          and refer to it while working. The teacher decides whether links
          beyond that page are available.
        </p>
        <p>
          Students submit their work in Canvas. Once Canvas confirms submission,
          they can exit Safe Exam Browser. If a computer problem interrupts the
          quiz, a teacher can help a student exit early without submitting it.
        </p>
      </div>
    </section>
  );
}

function Teachers() {
  return (
    <section className={styles.chapter} aria-labelledby="teachers">
      <p className="eyebrow">For teachers</p>
      <h2 id="teachers" tabIndex={-1}>Connecting a course and setting quiz rules</h2>
      <p className={styles.description}>
        A teacher opens Safe Online Exam in the course navigation and authorizes
        the Canvas connection. A four-step guide walks them through the course
        settings and their first assessment. Once the course is set up, the
        teacher can reuse those choices across the semester.
      </p>
      <div className={styles.screens}>
        <ProjectImage
          src="/my-work/safe-online-exam/course.webp"
          width={2080}
          height={1320}
          alt="The first step of course setup shows the exit password, exam tools and first assessment steps."
          caption="The course exit password lets a teacher help a student close the browser early if necessary."
        />
        <ProjectImage
          src="/my-work/safe-online-exam/tools.webp"
          width={2080}
          height={1360}
          alt="The physics course has a formula sheet and a scientific calculator selected as approved resources."
          caption="A teacher can allow a calculator throughout the course and leave the formula sheet off a particular quiz."
        />
      </div>
      <div className={styles.flow}>
        <div>
          <h3>Choosing which quizzes require the browser</h3>
          <p>
            Classic Quizzes and New Quizzes appear together. The teacher selects{" "}
            <strong>Enable</strong> beside a quiz to apply the course settings.
            Each quiz can have its own set of tools, including a resource that
            students only need for that assessment.
          </p>
          <p>
            The dashboard distinguishes between <strong>Configured</strong> and{" "}
            <strong>Ready</strong>. A teacher can prepare Friday’s quiz on
            Tuesday and leave it unpublished until class.
          </p>
        </div>
        <ProjectImage
          src="/my-work/safe-online-exam/cover.webp"
          width={2080}
          height={924}
          alt="Three physics assessments appear on the teacher dashboard. Two are configured and one is ready."
          caption="Momentum and collisions has its browser settings but still needs to be published. Energy review opens in a regular browser."
        />
      </div>
    </section>
  );
}

function Administrators() {
  return (
    <section className={styles.chapter} aria-labelledby="administrators">
      <p className="eyebrow">For administrators</p>
      <h2 id="administrators" tabIndex={-1}>Managing courses across a school</h2>
      <p className={styles.description}>
        The school’s technology team can deploy Safe Online Exam on Google
        Cloud Run or on its own server using Docker Compose. A Canvas
        administrator registers the integration, then opens the dashboard
        from the school’s Canvas account. They can choose a term and connect
        the active courses they want to manage.
      </p>
      <div className={styles.screens}>
        <ProjectImage
          src="/my-work/safe-online-exam/admin.webp"
          width={2920}
          height={1680}
          alt="The administrator dashboard shows connected courses, approved tools and the status of each physics assessment."
          caption="Support staff with administrator access can open a course, refresh its Canvas information and help a teacher recover quiz settings."
        />
        <ProjectImage
          src="/my-work/safe-online-exam/presets.webp"
          width={2920}
          height={1320}
          alt="The school tool library shows separate assignments for a scientific calculator and a graphing calculator."
          caption="The school can share a scientific calculator across departments and reserve a graphing calculator for a specific course."
        />
      </div>
      <figure className={styles.toolPath}>
        <figcaption>How a calculator reaches the quiz</figcaption>
        <ol role="list">
          <li>
            <School aria-hidden />
            <strong>School library</strong>
            <p>An administrator reviews the calculator’s web address and assigns it to the physics course.</p>
          </li>
          <li>
            <ListChecks aria-hidden />
            <strong>Quiz settings</strong>
            <p>The teacher selects the scientific calculator for Forces and motion.</p>
          </li>
          <li>
            <Calculator aria-hidden />
            <strong>Student’s computer</strong>
            <p>The student opens the calculator from Exam tools and moves it beside the question.</p>
          </li>
        </ol>
      </figure>
    </section>
  );
}

function Architecture() {
  return (
    <section className={styles.system} aria-labelledby="integration">
      <div className="wrap">
        <h2 id="integration" tabIndex={-1}>How the integration works</h2>
        <div className={styles.explanation}>
          <p>
            Canvas has two quiz systems. The TypeScript service can look up a
            Classic Quiz directly. For a New Quiz, it first finds the corresponding
            assignment. The service brings both sets of results into a single
            course list.
          </p>
          <p>
            The Learning Tools Interoperability standard (LTI 1.3) tells the app
            which course a person opened and their role in it. A separate Canvas
            authorization lets the server check which assessments that student
            can access.
          </p>
        </div>
        <figure className={styles.diagram}>
          <figcaption className="sr-only">
            Safe Online Exam connects Canvas to Safe Exam Browser and stores its settings in PostgreSQL.
          </figcaption>
          <div className={styles.canvas}>
            <BookOpen aria-hidden />
            <h3>Canvas</h3>
            <p>Hosts the quiz, decides who can open it and records the submission.</p>
          </div>
          <div className={styles.app}>
            <Layers aria-hidden />
            <h3>Safe Online Exam</h3>
            <p>The React interface collects the teacher’s choices. The NestJS server builds the browser configuration.</p>
          </div>
          <div className={styles.browser}>
            <Laptop aria-hidden />
            <h3>Safe Exam Browser</h3>
            <p>Opens the Canvas quiz on the student’s computer and applies the chosen restrictions.</p>
          </div>
          <div className={styles.database}>
            <Database aria-hidden />
            <h3>PostgreSQL</h3>
            <p>Stores course defaults, quiz settings and sessions for the server.</p>
          </div>
        </figure>
        <div className={styles.reading}>
          <h3>When an exam ends</h3>
          <p>
            A student can click <strong>Submit</strong> and then cancel in
            Canvas. If the browser closed on that first click, the student
            could be left with an unfinished quiz. Each quiz system reports
            completion differently, so the integration checks for the appropriate
            confirmation before offering the exit button.
          </p>
          <ExternalLink className="text-link" href="https://safeonlineexam.com/how-it-works">
            Read the product walkthrough <ArrowUpRight size={18} aria-hidden />
          </ExternalLink>
        </div>
      </div>
    </section>
  );
}

export default function SafeOnlineExamPage() {
  return (
    <ProjectFrame slug="safe-online-exam" className={styles.exam}>
      <div className="wrap">
        <header className={styles.intro}>
          <div>
            <h1 className="display">Safe Online Exam</h1>
            <div className={styles.links}>
              <ExternalLink className="text-link" href="https://github.com/JSB2010/safe-online-exam">
                Source code <ArrowUpRight size={18} aria-hidden />
              </ExternalLink>
            </div>
          </div>
          <p className="lead">
            I built Safe Online Exam to connect Canvas with Safe Exam Browser, an app that limits which websites and applications are available during an exam.
            Students open a quiz from their course page with the resources
            their teacher approved, whether that’s a calculator, a reference
            sheet or a video.
          </p>
        </header>
        <nav className={styles.sections} aria-label="On this page">
          <a href="#students">Students</a>
          <a href="#teachers">Teachers</a>
          <a href="#administrators">Administrators</a>
          <a href="#integration">Integration</a>
        </nav>
        <Students />
        <Teachers />
        <Administrators />
      </div>
      <Architecture />
    </ProjectFrame>
  );
}
