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
    text: "Information systems and technology. My final project was a planner for class schedules and deadlines, and more than 150 students signed up for it.",
    works: ["asisten-akademik-next-gen", "robotic-arm-control", "ii4031-crypto"],
  },
  {
    id: "robotics",
    name: "Robotics team",
    title: "Unit Robotika ITB",
    from: "2022-08",
    to: "2024-06",
    text: "The robotics unit of the university. I was one of seven people who programmed a robot that throws rings onto poles.",
    works: ["elephant-robot-krai"],
  },
  {
    id: "inspectorate",
    name: "Inspectorate",
    title: "West Java Provincial Inspectorate",
    from: "2023-11",
    to: "2024-09",
    text: "First an internship, in which I built a prototype for staff training. Then a contract to lead four people who built one for audits.",
    works: ["ihcd", "in-jabar-auditor"],
  },
  {
    id: "master",
    name: "Master’s",
    title: "Master’s, Institut Teknologi Bandung",
    from: "2025-09",
    to: "2026-10",
    text: "Informatics. The thesis is about rating software work in government, and I built the tool that does the rating. A paper on house asking prices came out in 2026.",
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
    text: "Part-time assistant. I showed visitors around in mixed reality and helped students with the headsets.",
    works: ["mindverse-xr"],
  },
  {
    id: "tanoshigo",
    name: "TanoshiGo",
    title: "TanoshiGo",
    from: "2026-02",
    text: "My own product, a place to learn Japanese on the web and on Android. It is in public beta.",
    works: ["tanoshigo"],
  },
  {
    id: "side",
    name: "Side projects",
    title: "Side projects",
    from: "2026-03",
    text: "A website for a strength coach, planners and a mod for games I play, and a file converter for my own computer.",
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
    text: "My job, full-time. I build software for waste trucks, weighbridges and heavy equipment.",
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
