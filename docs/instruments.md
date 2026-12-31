# Instruments and figures

> What can be operated inside a window, how much of it is real, and the rules they
> share. The toys on the desk are in [toys.md](./toys.md).

## Instruments

| Work | Components | What is real |
| --- | --- | --- |
| Wira TruckScale | `Weighing`, `Bytes`, `OldVisit`, `TwoScales` | The steps and the checks of the program, and what it shows when a cable comes loose. The weights are those of the simulated day in the pictures |
| Ritase | `RitaseDay`, `Visit` | Four minutes of one simulated day in real screens, on a road that bends down to them. The rule for a trip, in small |
| TanoshiGo | `Lesson`, `QuestionBank` | One lesson with its check and the product's review scheduler. The counts of the question bank |
| SPBE Toolkit | `Evidence`, `Stairs`, `MaturityBoard` | The rules for a cell, an area and the staged level, ported from the engine |
| Robotic arm | `ArmBench`, `MoveMessage` | Kinematics, lengths, limits and the message the page sends |
| Heavy equipment | `MachineWatch` | The thresholds of the monitor, in a simpler form. The machine is made up |
| Vengeance Strength | `Application` | A shorter version of the site's own form. It sends nothing |
| Master's thesis | `SixScales`, `OneCase` | Every level given in the study, from its appendix |
| Juragan Properti | `AskingPrice` | Errors of the best model per class, from the paper |
| Asisten Akademik | `Timetable` | The rule for a clash. The semester is made up |
| In-Jabar | `MonthlyReport` | The rule for sending a report back |
| Elephant robot | `RingThrow` | Distances and heights from the field drawings, speeds from the robot's presets. The flight is drawn |
| Paragon Planner | `DegreeRoad` | Results of the planner for one case |
| IHCD | `OneTraining` | The two data models, with an example from the prototype |
| MindVerse XR | `Orbs` | A flat sketch of the interaction |
| Lakshana | `Flashlight` | A still from the game. The light is added |
| Cryptography | `Wheels`, `Transcript` | A cipher of the course project on a short message, and its own hash, mistakes included |
| Aan Converter | `Formats` | The app's own list of presets |
| Limitless Poms | `Blasts`, `Limits` | The values of the game and of the mod |
| Pixel Range | `Garden` | The tool's rules on a made-up garden |

**Every instrument says in one line what it is**: a simulation, a simplified rule or
made-up numbers. That line is not optional, so that nobody takes it for the product.

## Figures

`components/figures/` holds what cannot be operated: a survey answer by answer, one
throw over four threads, five ways to pay for one degree. Every mark in them is counted
from a source, and the caption names it. A figure has the text it shows in words too,
as a table, a list or a hidden sentence.

A few pages carry one figure on black from edge to edge. Each of those has a form of its
own. Do not make a second one of the same kind.

## Confidentiality

Ritase, TruckScale and the equipment monitor belong to Wira Utama. **Never copy code or
data from a Wira Utama repository into this one**, which is public. Their rules are
written again in small, and their pictures show simulated data.

The scheduler, the staging rule, the arm maths, the planner's results and the hash were
copied here from the owner's own or public projects. They are small pure functions.

## Rules

1. **Maths apart from drawing.** `lib/instruments/` has no React and no DOM.
2. **A port is held to the original.** `tests/fixtures/` holds vectors of the source
   repositories. If a source changes its rule, copy its new vectors first.
3. **Finished without JavaScript.** The server renders a complete resting state.
4. **Native controls.** Sliders are `input type="range"`, choices are radios, switches
   are checkboxes. Dragging is an extra on top. Every control says its result in words.
   `components/Choice.tsx` draws the choices. Radio groups on one page need different
   names.
5. **State** that should survive closing the window goes through
   `remember("name", first)`. A changed shape gets a new name.
6. `useFirstSight(ref, play)` plays it once. It never runs under reduced motion.
7. Numbers in the text and in the instrument come from the same constant.

[windows.md](./windows.md#instruments) has the rules for how they look and behave.

## Adding one

1. Pure functions in `lib/instruments/` and their tests.
2. A component that works from 280 px wide. Styles in `app/instruments.css`, under one
   class of its own.
3. Import it in the MDX file. The first element of the file belongs to the head of the
   window and has no gap above it.
4. A line in the table above.
