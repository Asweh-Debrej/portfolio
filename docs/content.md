# Content

> Where the words, pictures and facts live, and what has to change together.
> How to write them is in [design.md](./design.md#words) and
> [windows.md](./windows.md#words).

## Where things are

| Surface | File |
| --- | --- |
| Projects | `content/projects/<slug>.mdx`, see [mdx-pipeline.md](./mdx-pipeline.md) |
| The sentence on the first screen | `components/desk/Board.tsx`. The home previews and `SITE_DESCRIPTION` say the same in other words |
| Words of a toy | The toy, and `words` in `components/desk/way.ts` when the name needs others than `what`. `WORDS` in `Board.tsx` does the same for the works under "Other projects" |
| About | `content/about.mdx`, its lead in `components/panes/Body.tsx`, the moments in the MDX |
| The roads of the years | `lib/career.ts` |
| Contact | `components/panes/Contact.tsx`, its lead in `components/panes/Body.tsx` |
| Resume, on screen | `content/resume.mdx` |
| Resume, PDF | `resume/resume.tex`, compiled to `public/resume.pdf` |
| Name, description, links, email | `lib/site-config.ts` |
| Screenshots | `public/work/`, see [evidence.md](./evidence.md) |
| Link previews, and the pieces in All work | `public/og/`, `public/pieces/`, drawn by `scripts/build-og.mjs` |

## One fact, several files

| Fact | Lives in |
| --- | --- |
| Any dated claim about a job or a degree | `resume.mdx`, `resume.tex`, `lib/career.ts`, `about.mdx` |
| What still goes on today | `TODAY` and `END` in `lib/career.ts`, moved by hand |
| A project's status or numbers | its MDX (`stage` and `status` say the same, short and long), `resume.mdx`, `resume.tex`, sometimes `about.mdx` |
| Counts of the TanoshiGo course | `lib/instruments/course.ts` |
| Name with both degrees | `AUTHOR_NAME` in `site-config.ts`. The first screen and the resume leave the degrees out |
| Open to work | `components/desk/Board.tsx` and `components/panes/Body.tsx` (Contact) |
| Employer | `site-config.ts`, `app/layout.tsx` (JSON-LD), `lib/career.ts`, both resumes, three project files |
| A name, title, colour or toy | the MDX, then redraw its link preview |
| The names of the three groups in All work | `components/panes/AllWork.tsx`. The last one, "Other projects", is also a heading in `Board.tsx` |

`tests/content.test.ts` compares the two resumes and the years, checks links and
pictures, and fails on an em-dash, an emoji, a straight apostrophe or a phone number.

## What may be said

- Only what a repository, a paper or the owner can confirm. A number needs a source that
  can be counted again, and the page says when it was counted if it grows.
- Status in proportion: a prototype is a prototype, a test is a test, and "in use" needs
  somebody who uses it.
- Say which part was the owner's, next to what others did. Co-authors and teammates who
  agreed are named. Nobody else is, and neither is a client who has not agreed.
- Work for Wira Utama may be named and shown with **simulated data only**. No code, no
  client data, no claims beyond the status in the frontmatter.
- The part of AI is said once per work, in words that are true for that work. The resume
  says it for the works where it matters.
- A measure of quality goes with what it was measured on: how many people, how many
  cases, which part of the data.
- A limitation is said once, where it matters.

## Rebuilding the PDF

Needs MiKTeX and `make`, and `resume/secrets.tex`, which is not in git. From a
POSIX shell:

```bash
cd resume
make publish
```

Open the result. It has to stay at two pages. Never edit the PDF itself.

The layout of the PDF belongs to the owner: Computer Modern on letter paper, sections in
small capitals with a rule, the employer and the place on one line, the role and the dates
in italics below it, and the sections in the order of `resume/README.md`. New facts go into
that template. The template itself, the six groups of skills and the names of employers
and degrees only change when the owner asks. Two jobs at one employer, and two degrees from
one school, share one heading in the PDF. The web version follows its order and words.

The web version leaves out the phone number on purpose. The PDF has it.

## Refresh log

Entries before 2026-12-30 described the desktop version of the site. They are in the
history of this file.

**2026-12-30, rewritten for the redesign.** All project texts, About and both
resumes. Six works added: Ritase, Wira TruckScale, the heavy equipment monitor,
Paragon Planner, Vengeance Strength and Limitless Poms. Corrected on the way:

- The thesis is finished: defended in September 2026, graduated in October.
- TanoshiGo's scheduler is FSRS-4.5, not SM-2, and its Android app is public.
- Juragan Properti's data came from 99.co and Lamudi, not from 99.co alone. The
  paper's row counts do not add up to its own total, so none are quoted.
- The robot's odometry, motor and path libraries were written by teammates. The
  texts no longer claim them.
- The horror game is called Lakshana. Its address keeps the old spelling.

**2026-12-30, the resume rewritten for general software roles.** The owner brought a
review of the wording. The template stayed, and every claim was compared with the
repositories, the two theses and the diplomas before it went in:

- Paragon Planner, Crypto Playground and Pixel Range Measure left the resume. They are
  still on the site. Go left the skills, because no work here uses it.
- **MindVerse XR has no refactoring by the owner.** Its history has no commit of theirs,
  and the local branch only holds changes to packages and plugins. Do not add the claim.
- In-Jabar's repositories run from 1 July to 6 September 2024: ten weeks, all of the code
  by the team. It was handed over as a prototype and never went live.
- The degree is Master of Science in Informatics, as on the diploma.
- The usability test of Asisten Akademik had 10 people according to the thesis. The paper
  about it says 13. The site follows the thesis.
- "34 olympiad awards" became "more than 30 awards". The photo behind the link shows 34
  certificates, and two of those are for student of the month.
- The 103 ms of the robot's sensor were measured on the robot. The repository has the
  25 ms pause and the commit that removed the reading, not the measurement.

**2026-12-31, the texts of the desk.** Every project was read again in its repository, its
papers and its reports, and every page was written new. What had been wrong before and
must not come back:

- The three systems for Wira Utama have three different states: TruckScale is in use at one
  site, the equipment monitor runs with real machines, Ritase has only run with simulated
  trucks.
- In-Jabar and IHCD were handed over as prototypes. The team wrote the code of In-Jabar.
- The course project's hash is not SHA-3, whatever its page says, and the site shows why.
- The robot team came third in its region and was one of 24 teams in the national round.
  Its odometry and path tracking were written by others.
- Pixel Range never loaded screenshots. TanoshiGo has no mascot, no claim about JLPT and no
  "teacher-reviewed".
- The housing paper's lowest price class is left out. Asking price is never market value.
- The usability score of the SPBE Toolkit, 60.71, is below its target of 68, and the page
  says so.

**2026-12-31, the owner's own wording.** The owner read every text of the site and sent
477 changes, by number. They went in as written, on every surface except the resumes. The
wording is theirs: change a sentence when a fact changes, and leave the tone alone. A few
lines differ from what was sent, because the first version said something that is not so:

- The first questions of TanoshiGo were made by a program out of open data, without a
  model. The kanji that were taken out are ones the course does not teach at all.
- The speeds of the ring robot's rollers come from its own program, not from the rules.
- Born Gain in Limitless Poms goes down by one each time, so no sentence about smaller
  gains fits all boons.
- MindVerse XR was built by a team at ITB in 2022 and 2023, and shown by the owner in 2025
  and 2026.

Spelling is British: "colour", "recognise", "Maximise". A training plan is a "program".
