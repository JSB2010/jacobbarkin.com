import type { SearchText } from "@/lib/page-metadata";

// Preserve the print wording of Jacob’s articles for The Sun Devils’ Advocate.
// Credits refer to the original print editions.
export interface Article {
  title: string;
  search?: SearchText; // For search results, when the headline needs context. The page keeps the headline.
  issueMonth: string;
  section: string;
  pages: string;
  credit: string;
  summary: string;
  paragraphs: string[];
}

export const reporting = {
  "ai-and-kds": {
    title: "AI & KDS",
    search: {
      title: "AI & KDS: teaching with AI at Kent Denver",
      description: "Kent Denver educators weigh what AI tutoring could do for debaters when a coach is unavailable, and the risk of students relying on it too much.",
    },
    issueMonth: "2025-09",
    section: "News & Features",
    pages: "11",
    credit: "Illustration by Maddie Rockafellow",
    summary:
      "Where can a debater get feedback when a coach is unavailable? Kent Denver educators weigh the possibilities of AI tutoring and the risk of relying on it too much.",
    paragraphs: [
      "Kent Denver has been making strides integrating and defining guidelines around AI and how it can best be used in the classroom for the past two years. This year, Ms. Staci Lapis, the new Dean of Information and Innovation, is helping others adopt AI by introducing teachers how to effectively use it and how they can show their students how to use it.",
      "“I joined this team very recently, and it’s only been one month here,” Ms. Lapis said. “So in many ways, I’m seeing a lot of things that have been of the past, seeing what needs to stay and seeing what things need to kind of shift and change, and maybe move into a different space.”",
      "She plans to do this by connecting with teachers and allowing them to drop in for meetings to ask questions and talk about AI with her and Mr. Andrew Teets, Head of Information and Data.",
      "“While we’re still in that infancy decision-making process at a higher level, this will at least give us an opportunity to have real face-to-face conversations with teachers, empathize with [teachers], understand their needs, understand their pain points and really try to work with them to offer solutions and guidance as we start to move into these new phases,” Ms. Lapis said.",
      "One of those teachers is History and Debate teacher Mr. Mike Bausch, who was part of a summer AI workgroup that did professional development around AI and learned how to use it best. One of his professional development courses was about making AI agents, pieces of software that use an AI model like ChatGPT to perform a task, and he thought about it through a Speech and Debate lens.",
      "“I think it would be nice for students; they could email me a question, and I’m not instantly available,” Mr. Bausch said. “I could see the value in having something that’s trained in our procedures and our argument writing style and other things that I want students to learn, in a way they can get instantaneous feedback.”",
      "He sees it as a tool not only for Speech and Debate, but potentially for History as well.",
      "“For me, a student that overly relies on AI, I think needs to figure out how to not rely on it so much,” Mr. Bausch said. “I think that it’s a tool that can amplify your stuff to the next level if you figure out how to use it really strategically.”",
      "However, deciding where AI can be used is only half the problem. The other part that needs to be figured out is its technical implementation, which is done by Mr. Graham Reid, the Director of Networks and New Technologies.",
      "Mr. Reid has been at Kent Denver for 17 years and has led the implementation of the 1:1 laptop program, the introduction of 3D printers, the AR/VR systems and so much more.",
      "“There’s this fear about the unknowns, about what this is going to introduce to my job as a teacher because I have to deal with something new that I don’t have control over,” Mr. Reid said. “We saw the same fear response with the internet being a thing… and I see that cycle repeating with AI where… [everyone will] see it more often and they’re not as threatened by the new as familiarity grows.”",
      "Accessibility to AI and laptops, whether threatening or not, is limited around the country, but Ms. Lapis is working with AI to make accessibility easier.",
      "“AI is a mega tool for them because it’s filling in the gaps where [Title 1 schools] don’t have resources. It’s filling in the gaps where they don’t have strong teachers…and I think it’s the same case with AI, it’s doing that for kids that can’t afford a tutor, don’t have a parent that can work with them on some of their homework,” Ms. Lapis said.",
    ],
  },
  "new-journalism-course": {
    title: "New Journalism Course",
    search: { title: "New Journalism Course at Kent Denver" },
    issueMonth: "2025-02",
    section: "News",
    pages: "4",
    credit: "Illustration by Kendall Anderson",
    summary:
      "A new English 10 course asks students to interview people on campus, consider whom to trust and write for a real audience.",
    paragraphs: [
      "An English 10 Journalism course spearheaded by The Advocate faculty advisors Dr. Sam Gubitz and Ms. Sydney Lang is joining the curriculum offerings. The class, having been one of the first faculty-pitched courses, is intended to bolster student engagement with the publication.",
      "“This class will be English 10: The Power of Journalism,” Dr. Gubitz said. “It will have elements of the English 10 curriculum so that students taking it satisfy their English 10 requirement.”",
      "The class will combine the current English curriculum with journalism so students will learn the same content as their peers and how to write journalism.",
      "“It’s going to be a journalistic lens on the English 10 literature curriculum alongside a journalism curriculum,” Ms. Lang said, who will teach the class.",
      "The class will teach about different journalistic styles, practices and skills.",
      "“The students will be taught interviewing [skills], so alongside the English 10 text that we’re reading, we may be doing some creative exercises there,” Ms. Lang said. “We’ll also have dedicated journalism lessons and practice where we are writing articles, real articles for The Advocate, not using fictional characters, but actually going out and interviewing people on campus and practicing those skills.”",
      "The class won’t just cover skills, though; it will also go into some of the principles of journalism.",
      "“We will get into journalistic ethics, press law ethics, the law behind journalism as well and some media literacy too, like when you’re reading a news article, what are you looking for to decide whether or not this is a trustworthy voice,” Ms. Lang said. “Really just helping students and writers develop their own journalistic voice.”",
      "The class will include many elements of the English 10 curriculum, with journalistic elements wrapped around it.",
      "“They will do the Odyssey, but one of the classic newspaper assignments is doing a fairytale newspaper article,” Dr. Gubitz said. “You could easily replace that with a newspaper article based on the Odyssey, and you could supplement a shorter writing assignment that would normally be done, take that out and supplement in, which allows the student to show that they know what the story is.”",
      "This class will also alleviate some scheduling problems of putting this teaching into the club time between afternoon classes.",
      "“We’re really excited about the opportunity to have this curricular space,” Ms. Lang said. “Dr. Gubitz and I have done a lot of work to figure out how to create a nationally recognized publication just in the extracurricular space, and I think this is a huge opportunity for those students who do see this as a career path that we have never had before.”",
      "“I‘m thrilled that we are offering a journalism class. I think our journalism program is exceedingly important,” Head of the high-school Dr. Chandler said. “I think courses like these teach kids what is good news, what is bad news, and what are all of the genres of writing in a newspaper or in the news. I love the fact that participation is active.”",
      "This class will allow the Advocate to expand and become a better newspaper with better writing practices.",
      "“I definitely hope it has some effect on what The Advocate is and what it’s able to produce,” Ms. Lang said. “We are starting to have these longer projections into the future and students are really thinking about the legacy that they can leave, and I think that this class just adds to that possibility.”",
    ],
  },
  "mr-jones": {
    title: "Mr. Jones Applies Himself To Kent Denver",
    issueMonth: "2025-10",
    section: "News & Features",
    pages: "9",
    credit: "Illustration by Andy Hinneh",
    summary:
      "David Jones has read applications from inside admissions offices. How does that change the advice he gives seniors?",
    paragraphs: [
      "New college counselor Mr. David Jones joined Kent Denver this fall, guiding seniors through deadlines with experience from both counseling high school students and being on college admission committees. He previously worked at his alma mater, Knox College, and the University of Southern California for their admissions teams, as well as for the Wildwood School in Los Angeles and Colorado Academy for their college counseling programs. He is dedicated to supporting students and making the college admissions process more accessible and understandable.",
      "“He had met all of his seniors, at least once, within the first four weeks of school starting,” Director of College Counseling Ms. Jessica Raab said, “which just speaks to his welcoming presence.”",
      "Mr. Jones arrived with admissions experience at a small liberal arts college and a highly selective university, as well as counseling roles at independent schools in Denver and Los Angeles.",
      "“I hope that I’ve been able to bring a common presence to this college process,” Mr. Jones said. “For me, the number one thing is making sure that [students are] keeping perspective and keeping them grounded in reality.”",
      "That lens shapes how he advises students to make a college selection based on their values, regardless of what schools may be considered well-known.",
      "“We are not about a brand name,” Mr. Jones said. “We’re not about the rankings. We are all about finding that value and finding that happy fit for our students.”",
      "This sentiment is shared among the college counseling staff. They believe Mr. Jones has been an excellent addition to the team, and students agree.",
      "“He’s been great so far,” Brady Heller (’26) said. “He’s very confident in what he does. He’s helped me a lot with all the essays and applications.”",
      "Heller added that Jones’ background gives concrete insight into selective schools.",
      "“One of the schools that I’m applying to is USC, where he worked, and I think that he’s able to bring in his experience as both a previous admissions officer in college and a college counselor,” Heller said.",
      "Inside the office, the college counselors’ preparation and teamwork allowed for a seamless handoff after the previous counselor, Mr. Burns, departed and left detailed notes about students for Mr. Jones.",
      "“Mr. Jones had knowledge of every student, who they were and what they were interested in,” Ms. Raab said. “And then Mr. Jones is such a personable person and a good counselor that people were eager to meet him. It has gone as smoothly as we could have hoped, which is, from my perspective, just fantastic.”",
      "Mr. Jones’ message to seniors in October is steady and simple, encouraging them throughout their last year at Kent Denver and years beyond.",
      "“The process is naturally stressful, but every student gets into multiple wonderful colleges,” Mr. Jones said. “[It is so important that] they find that value fit and find that happiness factor for us in the college office.”",
    ],
  },
  "mock-trial": {
    title: "Mock Trial",
    search: {
      title: "Mock Trial: how Kent Denver’s team prepares",
      description: "How scrimmages and parent coaches prepare Kent Denver’s Mock Trial team for competition, and how months of practice build friendships across grades.",
    },
    issueMonth: "2025-04",
    section: "News",
    pages: "4–5",
    credit: "Illustration by Andy Hinneh and Kendall Anderson",
    summary:
      "Objections in scrimmages expose gaps in a case. Months of practicing together also build friendships across grades.",
    paragraphs: [
      "Kent Denver’s Mock Trial A team recently went to their state competition, which was only the second competition they had this season. How do their practices work to prepare them for competitions and real life? How has Mock Trial played a role in their relationships with others?",
      "At practices, there are parents of students who coach the team members on all that they need to do. “Our coaches will kind of bring in their own personal experience,” Sophie Lee (’27) said. “And so they’re able to bring their real world experience to Mock Trial to help better our performances, but also give us a more realistic idea of here’s what’s actually realistic about Mock Trial.”",
      "The team prepares for these competitions in January and early February with scrimmages that are similar to the trials in the actual competition.",
      "“Sometimes, the A-team will scrimmage the B-team, or A-team will scrimmage A-team,” Lee said. “And we just really push each other by objecting as much as we can and giving as many specifications to our objections as we can to really push each other’s thinking and kind of close any gaps that we can think of on our own.”",
      "While the parent coaches do a lot of teaching, faculty advisor Dr. Tuma runs most of the logistics and essential organization work for Mock Trial.",
      "“In my experience, Dr. Tuma does pop in quite often and kind of check on what we’re doing and see what’s going on,” Lee said. “There are other times, especially when we get closer to competition, where [Dr. Tuma is] in her room working away at making our evidence boxes…as well as printing our rules or stipulated facts and rules of evidence and creating these big file boxes that we carry around all day. So she is really involved in it in a lot of different ways.”",
      "Coaches are an essential part of the Mock Trial experience, and throughout the many months spent working on a case, friendships are formed.",
      "“You get close with your coaches; I had one coach for three years, so I’m pretty close with them,” Daniel Braun (’25) said.",
      "Another very important part of Mock Trial is the relationship formed between teammates, from witness to witness, lawyer to lawyer and witness to lawyer.",
      "Braun described the club time as “team bonding,” even on opposing sides of a case. “Like for example, Anne Goldmanis [’25], she was never my lawyer when I was a witness…But we were pretty close.”",
      "Mock trial resonates as a core memory of Kent Denver to many and is a great way to meet new people, especially in other grades. It is also an opportunity to become more involved with the Kent Denver community while trying a new experience.",
      "“I encourage all readers to come out to Mock Trial. If you have younger siblings who are just coming into freshman, encourage them to join,” Braun said. “This is one of my favorite things to do.”",
    ],
  },
  "college-seminar": {
    title: "College Seminar",
    search: { title: "College Seminar at Kent Denver" },
    issueMonth: "2025-03",
    section: "News",
    pages: "14",
    credit: "Illustrations by Maddie Rockafellow",
    summary:
      "A longer seminar gives students time to work on applications with a counselor nearby to answer questions.",
    paragraphs: [
      "College Counseling has provided more in-depth teaching to eleventh- and twelfth-graders during the newly created seminar period.",
      "“College Counseling has long had a version of seminar, which has been taught for at least the last five years,” Director of College Counseling Ms. Jessica Raab said. “We used to do it during the common free. We had a 25-minute class with juniors in the spring and seniors in the fall.” This seminar block has provided college counselors with more time for their teaching.",
      "“When we learned that the seminar was going to happen in grades nine through twelve, we were excited to add two seminars for sophomores,” Ms. Raab said. “So, we have one in the fall for sophomores, which is an introduction to college counseling. And then in the spring semester for sophomores, it’s about how you spend your time.” This programming allows students to begin thinking about college, then transitions into more in-depth curriculum for juniors and seniors.",
      "“The junior content was content that we have been building and teaching for the last many years,” Ms. Raab said. “The difference that seminar allows us for in the junior year is that we can have a lesson, and then we can have work time. We used to have a lesson, and then anything we wanted students to do had to be homework.” They have also created a complete curriculum for seniors during seminars.",
      "“For seniors this fall, we did some universal tasks, like requesting transcripts. Then, they had time in class to revise supplemental essays, and one of us was there to answer questions while they were doing that,” Ms. Raab said. “So seminar for us is a chance to both share important content and also give students time to work on it in school during school hours with a college counselor.” Students have commended this class for being helpful and valuable in their search for colleges.",
      "Mason McMullen (’26) said, “Actively working on computers is most helpful.” This sentiment is echoed by other students. “[Seminar] is interesting, and the activities we do are helpful,” Chase Lawrence (’26) said. Both the students and college counselors have found the seminar periods useful and informative.",
      "“For us, seminar is providing the opportunity not just to talk about the importance of what we’re talking about but then to give students work time,” Ms. Raab said.",
    ],
  },
  "mr-ates": {
    title: "Mr. Ates Profile",
    search: { title: "Mr. Ates, Kent Denver’s director of arts" },
    issueMonth: "2024-12",
    section: "Features",
    pages: "5",
    credit: "Photo by Communications",
    summary:
      "Alex Ates calls himself a writer, educator, director and actor. He explains how teaching fits into each of those roles.",
    paragraphs: [
      "“Writer. Educator. Director. Actor.” This is how Mr. Alex Ates, Kent Denver’s new director of arts, describes himself. But one of these really stands out for him: educator.",
      "“Acting for me is a type of education because you’re communicating an idea to an audience,” Mr. Ates said. “When you’re directing, same concept, but now you’re getting a little more into the educator territory, because you’re now working with an ensemble of actors and designers, and you’re trying to get them towards a vision, which is exactly what education is. Writing, for me, is education.”",
      "Kent Denver was not on Mr. Ates’ radar when looking for a school to teach at, but his mind quickly changed when he learned more.",
      "“I became intrigued by the school’s focus on arts within its strategic vision,” Mr. Ates said. “One of my friends said, ‘If you get a call like this from a school like Kent Denver, you should look into it, at the least.’”",
      "Mr. Ates grew up in New Orleans, and he developed his love for theater in middle school. During this time, he had a hard time being called up to the board, but his math teacher helped him out by allowing him to create comedy sketches with his friends",
      "“[These sketches] totally gave me the confidence to go into eighth grade and feel like, I have my thing; I’m going to do these shows and I’m going to focus on theater.”",
      "After middle school, Mr. Ates stayed in New Orleans, and went to an arts high school. He then went to Emerson College, and later received two master’s degrees, one from the University of Alabama and the other from New York University. Besides teaching, Mr. Ates designed curricula for the Columbia University’s Teachers College.",
      "Mr. Ates has taught at a few different schools, but Kent Denver stands out to him. He cited the students as one of his primary reasons for choosing to work at the school.",
      "“Y’all are really impressive,” he said. “I was really charmed by the students who I met. Not only charmed just because I find students here confidently kind, but also just extremely capable and curious.”",
      "Additionally, when he asked around, people said, “Kent Denver, they’re known for their excellent faculty.” The final piece that cemented his decisions with Kent Denver was the school’s emphasis on its arts program.",
      "“The school recently adopted a strategic vision that places the arts as one of the key pillars of the school’s identity,” he said. Mr. Ates is new this year, and he is off to a running start. Recently, he held Kent Denver’s first 5 Minute Max performance, setting a strong precedent for the things he will achieve in the future.",
      "“I’m excited to meet everyone,” Mr. Ates said, “and I invite them to please swing by my office and Anschutz and say hi!”",
    ],
  },
} satisfies Record<string, Article>;

export type ArticleSlug = keyof typeof reporting;
