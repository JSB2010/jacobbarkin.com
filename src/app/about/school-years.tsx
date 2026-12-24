import Link from "next/link";
import type { ReactElement } from "react";
import type { PaperSlug } from "../writing/collection";

interface SchoolYear {
  startYear: number;
  grade: "Freshman" | "Sophomore" | "Junior" | "Senior";
  story: ReactElement;
  courses: {
    name: string;
    paper?: { slug: PaperSlug; label: string };
  }[];
}

export const classOf = 2028;

export const schoolYears: SchoolYear[] = [
  {
    startYear: 2024,
    grade: "Freshman",
    story: (
      <>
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
      </>
    ),
    courses: [
      {
        name: "Global History of the Modern World",
        paper: { slug: "airline-deregulation", label: "paper on airline deregulation" },
      },
      { name: "AP Computer Science Principles" },
      { name: "Algebra II Honors" },
      { name: "Molecular and Evolutionary Biology" },
      { name: "English 9" },
      { name: "Spanish III Honors" },
    ],
  },
  {
    startYear: 2025,
    grade: "Sophomore",
    story: (
      <>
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
      </>
    ),
    courses: [
      {
        name: "United States Foreign Policy, Debate Honors",
        paper: { slug: "postwar-gaza", label: "paper on postwar Gaza" },
      },
      { name: "English 10, The Power of Journalism" },
      { name: "AP Computer Science A" },
      { name: "Precalculus Honors and Calculus A" },
      { name: "Chemistry Honors" },
      { name: "Spanish IV" },
      { name: "Photography I" },
    ],
  },
  {
    startYear: 2026,
    grade: "Junior",
    story: (
      <>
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
      </>
    ),
    courses: [
      { name: "AP Calculus BC" },
      { name: "English 11" },
      { name: "AP United States History" },
      { name: "Physics Honors" },
      { name: "Spanish V Honors" },
    ],
  },
];
