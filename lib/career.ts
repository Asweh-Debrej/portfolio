/**
 * What Farhan has been doing since 2021, for the roads on the profile. The same
 * dates are in `content/resume.mdx` and `resume/resume.tex`; a test compares them.
 */

export interface Stretch {
  id: string;
  /** Next to the road. */
  name: string;
  title: string;
  /** First and last month, `YYYY-MM`. No last month: it goes on. */
  from: string;
  to?: string;
  text: string;
  /** Works that came out of it. */
  works: string[];
}

export const CAREER: Stretch[] = [
  {
    id: "bachelor",
    name: "Bachelor’s",
    title: "Bachelor’s, Institut Teknologi Bandung",
    from: "2021-09",
    to: "2025-08",
    text: "Information Systems and Technology. For my final project, I made a timetable and deadline planner. Over 150 students signed up during its pilot.",
    works: ["asisten-akademik-next-gen", "robotic-arm-control", "ii4031-crypto"],
  },
  {
    id: "robotics",
    name: "Robotics team",
    title: "Unit Robotika ITB",
    from: "2022-08",
    to: "2024-06",
    text: "I helped write the firmware for a robot that throws rings onto poles. Seven of us worked on the program, and the team reached the national round of KRAI 2023.",
    works: ["elephant-robot-krai"],
  },
  {
    id: "inspectorate",
    name: "Inspectorate",
    title: "West Java Provincial Inspectorate",
    from: "2023-11",
    to: "2024-09",
    text: "I built a staff training prototype during my internship, then led a team of four on a reporting and audit system.",
    works: ["ihcd", "in-jabar-auditor"],
  },
  {
    id: "master",
    name: "Master’s",
    title: "Master’s, Institut Teknologi Bandung",
    from: "2025-09",
    to: "2026-10",
    text: "Informatics. I researched how government agencies could assess their software processes more consistently and built the tool that puts the method into practice. I also co-authored a published paper on Indonesian housing asking prices.",
    works: [
      "spbe-maturity-thesis",
      "spbe-maturity-toolkit",
      "juragan-properti-xai",
      "laksha-horror-game",
    ],
  },
  {
    id: "lab",
    name: "Metaverse Lab",
    title: "Metaverse Lab, STEI ITB",
    from: "2025-09",
    to: "2026-10",
    text: "Part-time lab assistant. I showed visitors the mixed-reality projects and helped students with the headsets.",
    works: ["mindverse-xr"],
  },
  {
    id: "tanoshigo",
    name: "TanoshiGo",
    title: "TanoshiGo",
    from: "2026-02",
    text: "I started TanoshiGo, a Japanese learning app for the web and Android. It’s in public beta.",
    works: ["tanoshigo"],
  },
  {
    id: "side",
    name: "Side projects",
    title: "Side projects",
    from: "2026-03",
    text: "A strength coach’s website, tools and mods for games I play, and an offline file converter.",
    works: [
      "vengeance-strength",
      "paragon-planner",
      "aan-converter",
      "limitless-poms",
      "pixel-range-measure",
    ],
  },
  {
    id: "wira",
    name: "Wira Utama",
    title: "Software engineer, Wira Utama",
    from: "2026-10",
    text: "I work full-time on software for waste trucks, weighbridges and heavy equipment at Wira Utama.",
    works: ["ritase", "wira-truckscale", "fmb-monitoring"],
  },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const inWords = (month: string) => `${MONTHS[+month.slice(5) - 1]} ${month.slice(0, 4)}`;
export const period = ({ from, to }: Pick<Stretch, "from" | "to">) =>
  `${inWords(from)} – ${to ? inWords(to) : "present"}`;

/** The first month on the drawing and the one after the last. What goes on runs up to that edge. */
export const START = "2021-09";
export const END = "2027-12";
/** Where the truck of something that goes on has got to. Move it, and `END` with it, when this file changes. */
export const TODAY = "2027-01";

const count = (month: string) => +month.slice(0, 4) * 12 + +month.slice(5) - 1;
/** Where the beginning of a month lies on the drawing, from 0 to 1. */
export const at = (month: string) => (count(month) - count(START)) / (count(END) - count(START));
const after = (month: string) => at(month) + 1 / (count(END) - count(START));
/** Where a stretch ends: after its last month, or at the edge if it goes on. */
export const endOf = ({ to }: Pick<Stretch, "to">) => (to ? after(to) : 1);
/** Where its truck stands. */
export const nowOf = ({ to }: Pick<Stretch, "to">) => (to ? after(to) : at(TODAY));
/** The year that begins at `TODAY` gives its place to the word for it. */
export const YEARS = [2022, 2023, 2024, 2025, 2026];
