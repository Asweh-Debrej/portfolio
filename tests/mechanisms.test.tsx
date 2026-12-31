import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ArmBench } from "@/components/instruments/ArmBench";
import { AskingPrice } from "@/components/instruments/AskingPrice";
import { Garden } from "@/components/instruments/Garden";
import { Lesson } from "@/components/instruments/Lesson";
import { MachineWatch } from "@/components/instruments/MachineWatch";
import { Evidence } from "@/components/instruments/Evidence";
import { MaturityBoard } from "@/components/instruments/MaturityBoard";
import { MonthlyReport } from "@/components/instruments/MonthlyReport";
import { OldVisit } from "@/components/instruments/OldVisit";
import { OneCase } from "@/components/instruments/OneCase";
import { SixScales } from "@/components/instruments/SixScales";
import { QuestionBank } from "@/components/instruments/QuestionBank";
import { Timetable } from "@/components/instruments/Timetable";
import { TwoScales } from "@/components/instruments/TwoScales";
import { Visit } from "@/components/instruments/Visit";
import { Weighing } from "@/components/instruments/Weighing";
import { Wheels } from "@/components/instruments/Wheels";
import { Years } from "@/components/profile/Years";
import { AREAS } from "@/lib/instruments/staging";
import { useInstrumentStore } from "@/lib/store/instrumentStore";

/** Without motion every mechanism jumps to its result, so a test can follow it. */
beforeEach(() => {
  useInstrumentStore.setState({}, true);
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query) =>
      ({
        matches: query.includes("reduce"),
        media: query,
        addEventListener() {},
        removeEventListener() {},
      }) as unknown as MediaQueryList,
  );
  HTMLElement.prototype.scrollIntoView ??= () => {};
});

const user = userEvent.setup();
const press = (name: string | RegExp) => user.click(screen.getByRole("button", { name }));

describe("the weighbridge", () => {
  it("weighs a truck twice and prints the difference", async () => {
    render(<Weighing />);
    expect(screen.getAllByText("not yet")).toHaveLength(2);
    await press("Let it come back empty");
    await press("Finish and print the ticket");
    expect(screen.getByText("7,250 kg")).toBeInTheDocument();
    expect(screen.getByText("Simulation. Not a valid ticket.")).toBeInTheDocument();
  });

  it("asks before it takes yesterday's visit for today's", async () => {
    render(<OldVisit />);
    expect(screen.getByText("13,000")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "The second weighing" }));
    expect(screen.getByText("450")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "A new load" }));
    expect(screen.queryByText("450")).toBeNull();
    expect(screen.getByText("13,000")).toBeInTheDocument();
  });
});

describe("the two scales", () => {
  it("keeps one going without the other, and never shows an old number", async () => {
    render(<TwoScales />);
    await user.click(screen.getByRole("checkbox", { name: "Cable of the outgoing scale" }));
    expect(screen.queryByText("6,200")).toBeNull();
    expect(screen.getByText("12,610")).toBeInTheDocument();
    expect(document.querySelector("[data-on]")).toHaveTextContent(/the incoming scale still works/);
    await user.click(screen.getByRole("checkbox", { name: "Cable of the incoming scale" }));
    expect(document.querySelector("[data-on]")).toHaveTextContent(/Both scales are disconnected/);
  });
});

describe("the landfill", () => {
  it("counts a trip only after a long enough stay, and keeps the other visits", async () => {
    render(<Visit>{null}</Visit>);
    const count = (label: string) => screen.getByText(label).nextElementSibling!.textContent;
    await press("Drive in");
    await press("Drive out");
    expect(screen.getByText(/Too short to count as a trip/)).toBeInTheDocument();
    await press("Next truck");
    await press("Turn back");
    // The button that was pressed is gone, and the keyboard is still inside.
    expect(screen.getByRole("button", { name: "Next truck" })).toHaveFocus();
    expect([count("Trips"), count("Too short"), count("Left the queue")]).toEqual(["0", "1", "1"]);
  });
});

describe("the lesson", () => {
  it("points a wrong answer to the page that teaches it", async () => {
    useInstrumentStore.setState({ lesson: { page: 2, picks: ["sushi", "nui"], marked: false } });
    const { container } = render(<Lesson />);
    fireEvent.submit(container.querySelector("form")!);
    expect(screen.getByText("You might recognise this one from a menu.")).toBeInTheDocument();
    await press("See page 2 for a hint");
    expect(useInstrumentStore.getState().lesson).toMatchObject({ page: 1 });
  });
});

describe("the question bank", () => {
  it("shows how many questions each check left", async () => {
    const { container } = render(<QuestionBank />);
    const kept = () => container.querySelectorAll(".bank-squares i:not([data-out])").length;
    expect(screen.getByText("1,495")).toBeInTheDocument();
    expect(kept()).toBe(15);
    await user.click(screen.getByRole("radio", { name: "All" }));
    expect(screen.getByText("8,516")).toBeInTheDocument();
    expect(kept()).toBe(85);
  });
});

describe("the maturity board", () => {
  it("rises as soon as nothing holds the level back, and starts over", async () => {
    render(<MaturityBoard />);
    const result = () => screen.getByText(/^Level \d, /).textContent;
    expect(result()).toMatch(/^Level 2/);
    const testing = AREAS.find((a) => a.key === "VV")!;
    fireEvent.change(screen.getByRole("slider", { name: new RegExp(testing.plain) }), {
      target: { value: 2 },
    });
    expect(result()).toMatch(/^Level 3/);
    for (const slider of screen.getAllByRole("slider"))
      fireEvent.change(slider, { target: { value: 5 } });
    expect(screen.getByText(/All levels reached/)).toBeInTheDocument();
    await press("Start over");
    expect(result()).toMatch(/^Level 2/);
  });
});

describe("three pieces of evidence", () => {
  it("lift the agency once more than half of it is there", () => {
    render(<Evidence />);
    const level = () => screen.getByText(/^Level \d, /).textContent;
    expect(level()).toMatch(/^Level 2/);
    const [first, second] = screen.getAllByRole("radiogroup");
    fireEvent.click(within(second).getByRole("radio", { name: "Met" }));
    expect(screen.getByText("67%")).toBeInTheDocument();
    expect(level()).toMatch(/^Level 3/);
    fireEvent.click(within(first).getByRole("radio", { name: "Not met" }));
    expect(level()).toMatch(/^Level 2/);
  });
});

describe("the monthly report", () => {
  it("goes back and forth until every attachment is accepted", async () => {
    render(<MonthlyReport />);
    await press("Send the report");
    const main = () =>
      screen.getByRole("button", { name: /still to check|Send it back|Accept the report/ });
    expect(main()).toHaveAttribute("aria-disabled", "true");
    for (const name of ["Payment papers", "Progress papers", "Photo 1", "Photo 2"])
      await press(`Approve ${name}`);
    expect(main()).toHaveTextContent("1 still to check");
    await press("Reject Photo 3");
    await press("Send it back");
    await press("Replace Photo 3");
    await press("Send it again");
    // What was approved before stays approved.
    expect(main()).toHaveTextContent("1 still to check");
    await press("Approve Photo 3");
    await press("Accept the report");
    expect(screen.getByText("Accepted")).toBeInTheDocument();
  });
});

describe("the case of the thesis", () => {
  it("shows what the assessors chose only after the visitor has chosen", async () => {
    const { container } = render(<OneCase />);
    expect(container.querySelectorAll("label i")).toHaveLength(0);
    await user.click(screen.getByRole("radio", { name: /^2/ }));
    expect(container.querySelectorAll("label i")).toHaveLength(4);
    expect(screen.getByRole("radio", { name: /^2/ })).toBeChecked();
  });
});

describe("the six scales of the thesis", () => {
  it("sends everybody over to the levels of the checklist", async () => {
    render(<SixScales />);
    expect(screen.getByText(/Levels 5,\s2,\s3\sand\s2/)).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "By checklist" }));
    expect(screen.getByText(/Levels 1,\s1,\s0\sand\s0/)).toBeInTheDocument();
    expect(screen.getAllByText("Nobody finished", { selector: ".sr-only" })).toHaveLength(2);
  });
});

describe("the semester", () => {
  it("counts the clashes that are left", async () => {
    render(<Timetable />);
    expect(screen.getByText("3 clashes")).toBeInTheDocument();
    await user.click(
      within(screen.getByRole("group", { name: "Networks" })).getByRole("radio", { name: /01/ }),
    );
    expect(screen.getByText("2 clashes")).toBeInTheDocument();
    await press("Start over");
    expect(screen.getByText("3 clashes")).toBeInTheDocument();
  });
});

describe("the garden", () => {
  it("can be tended with the keyboard", async () => {
    render(<Garden />);
    expect(screen.getByRole("heading")).toHaveTextContent("8 of 16 plants missed");
    const field = screen.getByRole("application");
    field.focus();
    // From the middle to the square on the right, and a diamond in its place.
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByRole("status")).toHaveTextContent("a square stands here");
    await user.keyboard("{Enter}{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("a diamond stands here");
    expect(screen.getByRole("heading")).toHaveTextContent("4 of 16 plants missed");
    await press("Start over");
    expect(screen.getByRole("heading")).toHaveTextContent("8 of 16 plants missed");
  });
});

describe("the others", () => {
  it.each([
    ["arm", ArmBench],
    ["asking price", AskingPrice],
    ["machine", MachineWatch],
    ["cipher", Wheels],
    ["years", Years],
  ] as const)("can all be worked: %s", async (_name, Mechanism) => {
    const { container } = render(<Mechanism />);
    const before = container.innerHTML;
    const control = container.querySelector<HTMLInputElement>("input");
    if (control?.type === "range") fireEvent.change(control, { target: { value: control.min } });
    else if (control?.type === "radio")
      await user.click(screen.getAllByRole<HTMLInputElement>("radio").find((r) => !r.checked)!);
    else if (control?.type === "text") await user.type(control, "{Backspace}");
    else await user.click(container.querySelector("button")!);
    expect(container.innerHTML).not.toBe(before);
  });
});
