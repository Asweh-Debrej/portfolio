# Quality standard

> The bar for everything that ships on asweh.com: new features, redesigns,
> refactors, content edits and revisions. [`CLAUDE.md`](../CLAUDE.md) carries
> the short version that loads every session. This is the full one.

The site's current score, with evidence and open gaps, is in
[quality-baseline.md](./quality-baseline.md). This file says what good means.
That one says how far away the site is.

## How to use this document

### When the full process applies

| Change | What it needs |
| --- | --- |
| **Significant.** Alters what a visitor sees, hears or can do; touches theme tokens, routing, motion, navigation or a dependency; adds or restructures content | The whole process in [section 15](#15-continuous-quality-process), scored with the rubric in [section 14](#14-quality-review-and-acceptance) |
| **Small.** A typo, a corrected fact, an internal refactor with no visible effect | The [blocker list](#blockers) and the build invariants in `CLAUDE.md` |

If it is unclear which one a change is, treat it as significant.

### What wins when rules conflict

1. The hard rules in `CLAUDE.md`. They protect the static export and
   accessibility.
2. This document.
3. The topic docs in this folder.

A hard rule that stands in the way of a materially better result gets raised
with the owner. It does not get bypassed quietly, and it is not an excuse for
accepting a weak result either.

### Fundamentals and preferences

This document must not become a limit on creativity. Only the left column is
fixed.

| Fundamental: must hold | Preference: free to evolve |
| --- | --- |
| A distinct identity that is recognisably the owner's | The working-parts idea, the arm, the palette, the type |
| Interactivity as part of that identity | Which interactions exist and how they look |
| Truthful, current content | How each project is presented |
| Fast access to work, profile, resume and contact | Where those entry points sit and what form they take |
| WCAG 2.2 AA and a complete reduced-motion experience | The visual treatment of focus, contrast and states |
| Good Core Web Vitals and no material regression | The techniques and libraries used to get there |
| Mobile and tablet designed on purpose | Whether they share mechanics with desktop |

Fundamentals change only when the owner says so. Preferences can change in any
piece of work that improves the result, with an entry in the
[decision log](#decision-log) when the change is one a later reader would
question.

## 1. Product philosophy

asweh.com is a personal portfolio that is also a high-quality digital work in
its own right. The finished site should represent what its owner can do in
software engineering, product development, research, technical leadership and
creative problem-solving.

- Identity over imitation.
- Intentionality over decoration.
- Character over generic polish.
- Clarity over complexity.
- Meaningful interaction over gimmicks.
- Cohesion over mechanical uniformity.
- Artistic judgment supported by engineering excellence.

The character has to be strong enough that the site stays recognisable without
its name or logo. **Test:** cover both in a screenshot. If it could belong to
someone else, the identity is not there yet.

## 2. Artistic and creative excellence

Every design shows deliberate artistic decisions, not an assembly of popular UI
components.

- An original concept and visual identity.
- Mature composition with a focal point.
- A character that is sophisticated, distinctive, intelligent, playful and
  authentic.
- Balance between order and variation.
- Shape, scale, colour, texture and space each used for a reason.
- Visual detail in harmony with the overall concept.
- Creativity that relates to the owner and the work.
- Aesthetics that hold up with animation switched off.

Avoid design that only looks good because of effects, trends or whichever
components are in fashion.

Consistent design is not automatically artistic, and experimental design is not
automatically creative. Judge both by the quality of the result and its
relevance.

## 3. Visual craftsmanship

Judge each element on its own and inside the whole composition.

- Precise geometry: proportion, alignment, optical alignment, radius, stroke
  and form.
- Measured spacing that also accounts for optical balance.
- Typography with character and mature hierarchy, kerning, line height and
  readability.
- Colour that is harmonious, directed and functional.
- Negative space that is intentional rather than merely empty.
- Iconography that is consistent and fits the visual identity.
- Detail that survives different viewport sizes and display densities.
- Visual assets that are sharp, relevant, authentic and well composed.
- Balance between information density and breathing room.

Nothing may look randomly placed, almost aligned, out of proportion or
unfinished.

System consistency must not override what a composition needs optically or
artistically.

*On this site:* "no requests to other origins" in
[architecture.md](./architecture.md) bans a runtime request, not typographic
character. Self-hosted font files are allowed, within the bundle ceiling.

## 4. Anti-generic and anti-slop

Actively look for these and correct them:

- Layouts that could be swapped with another site by changing the name and
  colours.
- Gradients, glassmorphism, glow or texture without a clear purpose.
- Bento grids, cards, badges, pill buttons and rounded containers used
  mechanically.
- Decoration with no relationship to the content or the identity.
- Repeated compositions that make pages monotonous.
- Visuals that lean too heavily on component templates.
- Copy that is generic, inflated, repetitive or full of buzzwords without
  substance.
- Illustrative assets that do not cohere with the art direction.
- Interaction and animation added only to seem advanced.
- Features that impress in a demo but add no lasting quality.

None of these is banned outright. Each use has to be justified artistically or
functionally.

## 5. Information architecture and usability

The site serves two needs at once: creative exploration and efficient access to
information.

- Who the owner is and what kind of work they do is clear within the first few
  seconds.
- Featured work can be found without a tutorial or confusing exploration.
- The way to projects, profile, resume and contact is obvious.
- Navigation never depends on the visitor knowing an interface metaphor.
- Information is ordered by relevance, not by completeness.
- Every interactive element has understandable affordance and feedback.
- No dead ends, confusing navigation or important interactions that are hard to
  find.
- Visual experiments never get in the way of a recruiter, a prospective client
  or a collaborator.

Internal complexity may be high. The experience still has to feel simple.

## 6. Portfolio and content presentation

The quality of the work is the centre of the experience.

- Each project is presented in a way that suits its character and substance.
- More relevant and valuable work gets more visual weight.
- Real artefacts come first: screenshots, demonstrations, visualisations and
  proof of work.
- Explain personal contribution, key decisions, challenges and relevant
  results.
- Technical information strengthens a project's story and does not dominate it.
- Avoid forcing every project into one rigid template.
- Never invent facts, statistics, experience or achievements.
- Never present a mockup or simulation as if it were the real product.
- Keep information accurate and current, and respect the confidentiality of the
  projects involved.

A good portfolio does more than say a project was built. It shows why the work
is valuable and what set the owner's contribution apart.

*On this site:* one fact often lives in several files. The map is in
[content.md](./content.md). Claims with a date in them expire, so re-check them
whenever content is touched.

## 7. Interaction and motion quality

Interactivity is asweh.com's main strength and stays part of its identity.

- Responsive, predictable and natural, with the right feedback.
- Transitions keep visual and spatial continuity.
- Motion explains a change of state, a relationship between elements or the
  navigation context.
- Duration, easing and choreography suit the character of the interaction.
- Animation never blocks the visitor's next action.
- Repeated interactions stay comfortable and do not tire.
- Rapid state changes, cancellation and input in quick succession are handled
  properly.
- No flickering, stuttering, teleporting elements, layout jumping or broken
  visual states.
- Mouse, keyboard and touch are coherent with each other.
- The reduced-motion experience is functional and mature.

A few truly special interactions beat dozens of shallow effects.

Keep or improve how smooth the site already is. Complex motion is no reason to
accept lower responsiveness.

*On this site:* the motion section of [design.md](./design.md#motion) is the
floor.

## 8. Responsive excellence

Desktop, tablet and mobile each feel like an experience designed on purpose.

- Never just shrink the desktop layout or stack all of its components.
- Keep identity, hierarchy and composition quality at every size.
- Adapt interaction to the device's capabilities and input method.
- No unintended horizontal overflow, clipping, layout collision or unreachable
  content.
- Orientation, browser zoom, text size and unusual aspect ratios do not break
  main functions.
- Mobile does not need the same mechanics as desktop, but it must never feel
  like an abandoned version.

## 9. Language and copywriting

All user-facing copy reads as if written by a person who understands the
product.

- Natural, precise, confident and with personality.
- Concise without losing important information.
- No abstract claims, excess jargon, repetition or marketing filler.
- Every sentence has substance or a purpose.
- Consistent terminology.
- No headings, subtitles, labels, badges or microcopy added just to fill space.
- Let visuals and interaction carry the information when they do it better than
  text.
- Consistent English grammar, spelling, punctuation and tone.

*On this site:* no em-dashes and no emojis, anywhere in the repo.

## 10. Design system and consistency

The design system supports product quality. It does not exist to make everything
look the same.

- Tokens have clear semantic roles.
- Components and interactive states behave consistently.
- No duplicated patterns without a reason.
- Design intent and implementation stay in step.
- The system accommodates deliberate artistic variation.
- System changes consider their effect on the whole experience.
- No forced abstraction or unnecessary generalisation.

The design system is a foundation for creativity, not its boundary.

*On this site:* tokens live in [`app/globals.css`](../app/globals.css). When a
token exists for a role, use it. Text on a work's colour uses the inks from
`inkOn()` or `rigStyle()` in `lib/work-colors.ts`, and text on ink uses `--on`.

## 11. Accessibility and web standards

[WCAG 2.2](https://www.w3.org/TR/WCAG22/) Level AA is the baseline.

- Correct semantic structure.
- Complete keyboard navigation.
- Focus that is visible and properly managed.
- Sufficient contrast.
- Relevant accessible names and alternative text.
- Reduced-motion support.
- Suitable target sizes.
- Important information never depends only on colour, hover, sound or motion.
- Custom interactions stay usable with assistive technology.

Use the relevant web standards without giving up creativity. Accessibility is
part of the work from the start. It is not an extra that gets postponed to the
end.

## 12. Performance and reliability

Performance is part of the experience, not only a technical optimisation.

| [Core Web Vital](https://web.dev/articles/vitals) | Target |
| --- | --- |
| LCP | 2.5 s or less |
| INP | 200 ms or less |
| CLS | 0.1 or less |

The targets apply to the 75th percentile of real user data when it exists. Lab
tests are for diagnosis during development. **Never describe a lab number as a
field measurement.** The site has no analytics, so for now every number is a
lab number.

- The main interactions never depend on a high-performance device.
- Avoid blocking work, unnecessary rendering, unnecessary resource loading and
  excessive memory use.
- Animation stays comfortable on representative devices.
- Loading, empty, error and recovery states are designed.
- No unhandled errors, broken assets or main functions that do not work.
- No material performance regression without a clear reason and an evaluation.

*On this site:* the First Load JS ceiling is stated once, under Build
invariants in [`CLAUDE.md`](../CLAUDE.md).

## 13. Engineering excellence

The implementation reflects a mature engineer.

- Maintainable, modular, understandable and appropriately scalable.
- Clear separation of concerns.
- Abstraction where there is a real need, never premature.
- Predictable state and lifecycle.
- Proportionate error handling.
- Relevant dependencies, each with a reason to be there.
- Security and privacy that fit the nature of the project.
- Correct direct links, metadata, discoverability and SEO.
- No dead code, unnecessary workarounds or undocumented technical debt.

Never add technical complexity just to look sophisticated.

## 14. Quality review and acceptance

Evaluate the actual result, not how complete the implementation is.

### Rubric

| Dimension | Weight | Main sections |
| --- | ---: | --- |
| Creative direction and identity | 20% | 1, 2, 4, 16 |
| Visual craftsmanship | 20% | 3, 10 |
| UX and information architecture | 15% | 5 |
| Interaction and motion | 15% | 7 |
| Content and project presentation | 10% | 6, 9 |
| Responsive and accessibility | 10% | 8, 11 |
| Engineering and performance | 10% | 12, 13 |

| Score | Meaning |
| --- | --- |
| 1 to 4 | Does not meet the standard |
| 5 to 6 | Functional, but generic or immature |
| 7 to 8 | Good and professional, with significant room to refine |
| 9 | Very mature, coherent, distinctive and defensible |
| 10 | Exceptional, visibly outstanding |

**Target: at least 9 overall, with no dimension below 8.** Overall is the
weighted sum, not an impression.

### Scoring rules

- Every score comes with a reason and evidence someone else can check: a
  screenshot, a measurement or a `file:line`.
- The score exists to find weaknesses. It is not a justification for declaring
  the work finished.
- A build that passes, code that runs and an empty console earn nothing by
  themselves.
- When torn between two scores, record the lower one and write down what would
  earn the higher.
- What was not looked at is not scored. Say so instead.

### Blockers

Whatever the score, work is not finished while any of these is true:

- A main function is broken.
- There is a material accessibility barrier.
- There is a significant visual or interaction bug.
- Important information is inaccurate.
- Performance or usability has regressed without justification.
- A visual inconsistency disturbs the character of the product.

A blocker that existed before the change gets recorded in the baseline. It does
not have to be fixed in the same change, but it cannot be left out of the
report.

## 15. Continuous quality process

For every significant change:

1. Understand the context and the existing state before changing anything.
2. Evaluate assumptions and look for problems that may have been missed.
3. Consider the relevant alternatives.
4. Implement while preserving the quality that is already there.
5. Review the actual result in a browser, at representative viewports and
   states.
6. Evaluate composition, detail, interaction, language and reliability.
7. Identify regressions and the weakest part, critically.
8. Iterate and verify again.
9. Document the decisions, trade-offs and limitations that still matter.

Never give a high score just because the implementation runs, the build passes
or there are no errors.

### Review matrix

Step 5 covers whichever rows the change can affect. Review the static build
(`npm run build`, then `npx serve out`), because that is what ships.

| Axis | Check |
| --- | --- |
| Desktop | 1440x900, plus one short viewport such as 1366x640 |
| Tablet | 1024x768 and 768x1024. Windows need 1000 by 560 and more width than height |
| Mobile | 390x844, plus reflow at 320 px wide |
| Paint | Yellow and night, and one that equals the colour of a toy |
| Motion | Normal and `prefers-reduced-motion: reduce` |
| Input | Mouse, keyboard only, touch |
| Zoom | 200% browser zoom |
| Entry | `/` on a first visit, `/` on a return visit, one `/projects/<slug>/` deep link |
| State | Unknown address, every instrument at both ends of its range, back from a project |

### Keeping the record

- Append to the [decision log](#decision-log) when a choice would otherwise look
  arbitrary later.
- Update [quality-baseline.md](./quality-baseline.md) when a significant change
  closes a gap, opens one or moves a score.

## 16. Human-centred creative judgment

Not looking AI-generated is more than avoiding gradients, rounded corners,
badges or popular components.

- Every design decision has a contextual, artistic or functional reason.
- Resist the pull towards the most common, safest and most predictable layout.
- Minimalism is not the removal of character. Professionalism is not stiffness.
  Creativity is not added decoration.
- Dare to use unconventional composition, asymmetry, variation in scale and
  distinctive detail when they strengthen the identity.
- Avoid overdesign, over-explanation, over-componentisation and
  disproportionate complexity.
- Every detail feels like part of one artistic vision, not the outcome of
  isolated decisions.
- Do not follow references literally. Understand the principle, then develop an
  original interpretation.
- Evaluate as an experienced art director, product designer and engineer would.

The result shows taste, sensitivity, restraint, courage, personality and
artistic intentionality.

The goal is not merely to remove the impression of AI generation. It is to make
work whose quality, character and depth of design are intrinsically hard to
reach through a generic approach.

## Changing this standard

This document is meant to be used and updated, responsibly.

- Adding a clarification, a check or an "on this site" note is normal work.
- Weakening a fundamental, a target or a blocker needs the owner's explicit
  decision and a log entry. Never lower the bar to make a piece of work pass.
- Keep general principles here and dated findings in the baseline.

## Decision log

Newest last. One entry per decision: what was decided, why, and what it costs.

**2026-12-30, standard adopted.** Written from the owner's brief and kept
separate from the baseline, so the bar stays stable while the score moves. The
review matrix, the scoring rules, the split between fundamentals and
preferences, and the "on this site" notes were added to make the brief usable
in daily work.

**2026-12-30, documentation moved into the repository.** `CLAUDE.md` and this
folder used to sit one level above the repository, with no history, and
`CLAUDE.md` loaded into unrelated sibling projects. The cost is that these
files are now as visible as the repository is, so nothing private belongs here.

**2026-12-30, not auto-imported.** `CLAUDE.md` links here instead of importing
the file. A full import would cost context in every session, including ones that
only touch the resume. The cost is that the trigger in `CLAUDE.md` has to be
followed, so it is written as a requirement.

**2026-12-30, the desktop metaphor was dropped.** The owner asked for a new
concept and chose "working parts" from three. The complexity of the old site was
in its frame: a window manager says little about the works inside it. The idea is
in [design.md](./design.md). The cost is a feature people remembered, which is
still in git history before the redesign.

**2026-12-30, pages are documents.** No client-side router. The browser already
does history, scroll and caching well, and cross-document view transitions give
the continuity a router would have been written for. The cost is that a browser
without them gets plain page loads.

**2026-12-30, product logic in a public repository.** Three small pure functions
were ported from private repositories with the owner's agreement, so that the
mechanisms on the site are real. Ritase is the exception: it belongs to an
employer, so its queue was written from nothing and says so.

**2026-12-30, no animation or icon library.** One spring and a few CSS
transitions did not justify either.

**2026-12-31, the desk with one road replaces "working parts".** The owner asked for
software to use, not for pages to read, and rejected drawn objects in every form:
models on a shelf, silhouettes, tone bands. What was left is what the works do, in
flat shapes, tied together by a road. Two concepts were built as prototypes and judged
blind before one was chosen. The cost is that every new work needs a toy or a truck, a
model and a place on the road. The idea is in [design.md](./design.md).

**2026-12-31, windows again, and pages stay documents.** This takes back "pages are
documents, no client-side router" from the day before, in part. Several works can be
open next to each other, which a page load cannot do. Every address is still a complete
document without scripts, links are plain `<a href>`, and the browser's history is the
only record of what is open. The cost is `useDesk.ts` and its tests.

**2026-12-31, a phone gets pages, not small windows.** The stacked layout starts where
a window would leave the desk no room: under 1000 by 560, or taller than wide. The road
is bent again for one column, from the same document.

**2026-12-31, the model stands before the words.** A window opens with the name and
something that runs, and the sentence about it follows. Reviewers found pages that
begin with a paragraph alike. The cost is that the status and the role are not the
first thing to read, so the status is also written on the road above the window.

**2026-12-31, the logo is two trucks that pass each other.** The owner asked for two
trucks, one above the other, driving opposite ways, and chose this one over the same two
with flush lanes, which are closer to the sign for a dashboard. A third idea, the trucks in
a bend, looked like the letter D and was dropped before that. It replaces the letter "a".
The cost is that it needs a second drawing for small sizes and is less clear there. The
rest is in [logo.md](./logo.md).

**2026-12-31, one truck everywhere, with a front.** The cab was a smaller block, so only
its place said which way a truck drove. Now it is narrower than the load and round in
front, on the desk as in the logo. The owner saw both on the running site first. The cost
is that four places still draw their own ([toys.md](./toys.md)).

**2026-12-31, one field for choices.** A black pill meant "chosen", "to choose" and "do
it". Now answers share a dark field and the chosen one is yellow, and a pill alone is a
button. `components/Choice.tsx` is the only place that draws it.

**2026-12-31, All work has a lane in colour for every work.** The plain list was the
dullest page and said nothing about the works. The cards of the lanes contrast by their
fill, and their pieces are photographed from the built site, because twenty running toys
would listen to the same pointer. The cost is a step after a build,
[evidence.md](./evidence.md#pieces-of-the-site).

**2026-12-31, the PDF keeps the owner's template.** A redesigned resume was made and
turned down. Only its content is ours to change, see
[content.md](./content.md#rebuilding-the-pdf).

**2026-12-31, the smaller works run as well.** They were seven trucks with a name, and
the desk ended weakly there. Each now has a small toy with two or three states. They
share one button and are drawn on the server, so the script of the home page did not
grow. The cost is that a new work always needs a drawing.

**2026-12-31, the site speaks in the owner's words.** The texts had been written for the
owner, and the owner rewrote 477 of them. Their wording stands even where another would be
shorter, and the layout made room: names on the road of a phone moved apart, words under a
name may take a second line, and three window heads did too. Sentences that had become
untrue were changed back in meaning, not in tone, see
[content.md](./content.md#refresh-log).
