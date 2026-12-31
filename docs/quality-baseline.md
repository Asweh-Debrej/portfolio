# Quality baseline

> Where the site stands against [quality-standard.md](./quality-standard.md),
> what the evidence is, and what is still open. The standard is stable. This
> file is a dated snapshot and is expected to change.

**Reviewed 2026-12-31** on branch `redesign/shelf`, the desk with one road.

**Overall: 7.8 out of 10.** The target is 9 with no dimension below 8, so the site is
not there yet. No blocker is known. Two dimensions stand at 7, and what they lack is
mostly facts that only the owner can give.

The version before this one was recorded at 8.4. That score came from its maker alone.
This one was also judged by reviewers who had not seen the work, and where the two
views differed the lower one was recorded. The two numbers cannot be compared.

## Scores

| Dimension | Weight | Score | Why, in one line |
| --- | ---: | ---: | --- |
| Creative direction and identity | 20% | 8 | One road, twenty toys that run, and a composition of its own for every work |
| Visual craftsmanship | 20% | 8 | Strong openings, while some pages turn into plain text further down |
| UX and information architecture | 15% | 7 | Quick for a visitor who looks around, unclear for one who wants to hire |
| Interaction and motion | 15% | 8 | Everything runs by mouse, touch and keyboard, and slow phones are unproven |
| Content and project presentation | 10% | 7 | Every fact has a source, and few works can show what they changed |
| Responsive and accessibility | 10% | 8 | Clean in every automatic check, with no real device or screen reader yet |
| Engineering and performance | 10% | 9 | 129 kB, complete without scripts, 304 tests |

Weighted: 1.60 + 1.60 + 1.05 + 1.20 + 0.70 + 0.80 + 0.90 = 7.85, recorded as 7.8.

**Weakest part:** a visitor with a project learns what was built and not what working
together would be like. There is no photo, no word from a client, no price and no time
to expect an answer.

### Blind reviews

Three reviewers saw screenshots and a brief about who they were, and nothing about how
the site was made. Each gave five marks out of ten. They were language models in that
role, not people, so they stand in for the first impression and prove nothing about
real visitors.

| Round | Art director | Recruiter, engineering manager | Client on a phone |
| --- | ---: | ---: | ---: |
| 1 | 36 | 33 | 28 |
| 2 | 37 | 34 | 33 |
| 3 | 37 | 34 | 33 |
| 4 | 37 | 36 | 35 |

After round 4 the smaller works got toys, the previews of All work were redrawn, the
way AI helped is said in the same words everywhere, and several sentences were made
more exact. Then the owner rewrote 477 texts. There was no round after that.

### Creative direction and identity: 8

- With another name on it the page would stop making sense: the road, the toys and the
  colours all come from the works.
- The idea was chosen from two running prototypes, 30 against 22 marks of 50.
- **To reach 9:** the idea has to last to the end of the long pages. The art director saw
  it fade after the opening of the thesis, Juragan Properti and About.

### Visual craftsmanship: 8

- Looked at in five paints and at 14 sizes from 320x568 to 2560x1080. No text touches
  another text, the road or a toy that is not its own.
- The logo and the new truck came after the reviews and have no score of their own. The
  logo is weakest under 28 px, where it can pass for the sign of a dashboard.
- The art director gave 7 in round 4. Of the reasons named then, a sliced preview, a
  crowded title in narrow windows and a weak end of the desk are gone.
- **To reach 9:** larger pieces of the real screens on TruckScale, Toolkit and Heavy
  equipment, and pictures for the works that have none.

### UX and information architecture: 7

- Name, work and five projects are on the first screen, and contact is one press away.
  Every window has an address that also works on its own, and Back does what it says.
- The client on a phone understood what was made and not that projects are taken on.
  That stands at the end of the road and on Contact.
- **To reach 8:** the owner decides whether availability belongs on the first screen,
  and says how a project starts, what it costs and when an answer comes.

### Interaction and motion: 8

- All toys, models and windows work with mouse, touch and keyboard. Chromium, Firefox
  and WebKit behave alike.
- Under reduced motion 92 presses on 23 pages moved nothing.
- With the processor slowed four times the slowest press took 192 ms, except filling
  the screen with TanoshiGo: 288 ms the first time.
- **To reach 9:** the same on a real mid-range phone.

### Content and project presentation: 7

- Every statement was checked against source code, documents or the owner. What could
  not be was left out. Pictures carry version, date and kind of data.
- Every work says what was the owner's part and what is still unproven.
- The words are the owner's own since 31 December. No reviewer has read them yet, so the
  score stays.
- **To reach 8:** results. How many weighings, machines or learners, what a client
  says, and one story of a mistake in generated code that a test now catches.

### Responsive and accessibility: 8

- `axe-core` over 76 scenes finds one rule: `label-content-name-mismatch` on `.cards`
  and `.shift`. It is accepted. What is written on these two toys is what they show, a
  Japanese word and a time, and the name of the button says what a press does.
- 61 stops with the Tab key on `/`, on a desk and on a phone, each visible when it has
  focus.
- No page is wider than the screen at 320 px or at 200% zoom.
- **To reach 9:** a pass with a real screen reader and on real phones.

### Engineering and performance: 9

- First Load JS for `/` is 129 kB with twenty toys, under the ceiling of 130 kB.
- 304 tests, among them the ported maths against vectors of its source repositories.
- Every page is complete without JavaScript.

## Blockers

None known.

## Priorities

| Order | Work | Closes |
| --- | --- | --- |
| 1 | Ask the owner for the facts named under UX and Content | Both dimensions at 7 |
| 2 | Try the site on a real mid-range Android phone and an iPhone | Most of what is unproven |
| 3 | Photos of the robot, the arm and MindVerse XR, and a portrait | The largest gap in the pictures |
| 4 | Let the idea of the opening return further down on the long pages | Creative direction |
| 5 | A screen reader pass over the toys and models | The accessibility gap |
| 6 | Bump `COPYRIGHT_YEAR`, `TODAY` and `END` in January 2027 | Small dated facts |

## How this was measured

- The static export, served locally, in Chromium, Firefox and WebKit through
  Playwright. Screenshots were reviewed by eye and are not committed.
- 200% zoom was checked as a window of 720x450 with two pixels for one, on 25 pages.
- Lab metrics from one run with the processor slowed four times. Phones use slow 4G.

| Page | LCP | CLS |
| --- | ---: | ---: |
| `/`, desktop | 0.6 s | 0.01 |
| `/projects/spbe-maturity-toolkit/`, desktop | 0.7 s | 0.00 |
| `/`, phone | 1.0 s | 0.00 |
| `/projects/ritase/`, phone | 1.8 s | 0.00 |
| `/projects/`, phone | 1.5 s | 0.00 |
| `/about/`, phone | 0.9 s | 0.00 |

CLS includes opening and closing windows.

### Limits

- **These are lab numbers.** Nothing here says whether the site passes Core Web Vitals
  for real visitors.
- Not checked: a real screen reader, real phones and tablets, and Safari itself. WebKit
  through Playwright is close to it and not the same.

## History

| Date | Overall | What changed |
| --- | ---: | --- |
| 2026-12-30 | 5.3 | First baseline: the desktop shell, on commit `5d87274` |
| 2026-12-30 | 8.4 | "Working parts" in place of the desktop shell, scored by its maker |
| 2026-12-31 | 7.8 | The desk with one road, scored with blind reviews |

The full text of the first two is in the history of this file, up to `bf3a28d`.
