import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { Application } from "@/components/instruments/Application";
import { HANNA, question, toggleDay, trainsOn } from "@/lib/instruments/application";
import { useInstrumentStore } from "@/lib/store/instrumentStore";

describe("the message of an application", () => {
  it("is the one on the picture of the site", () => {
    expect(trainsOn(HANNA.days)).toBe("on Mondays, Wednesdays, and Saturdays");
    expect(question(HANNA)).toBe("How would weekly feedback fit around my training days?");
  });

  it("asks what fits the answers", () => {
    expect(question({ ...HANNA, days: [1, 4] })).toContain("on Tuesday, could you review it");
    expect(question({ ...HANNA, days: [6] })).toContain("only train once a week");
    expect(question({ ...HANNA, focus: "meet" })).toContain("How far ahead of a meet");
    expect(question({ ...HANNA, plan: "undecided" })).toContain("a self-guided program");
  });

  it("always keeps a day, in the order of the week", () => {
    expect(toggleDay({ ...HANNA, days: [3] }, 3)).toEqual([3]);
    expect(toggleDay(HANNA, 1)).toEqual([0, 1, 2, 5]);
    expect(trainsOn([0, 1, 2, 3, 4, 5, 6])).toBe("every day");
    expect(trainsOn([0, 3])).toBe("on Mondays and Thursdays");
  });
});

describe("the form", () => {
  beforeEach(() => useInstrumentStore.setState({ application: undefined }));

  it("writes the message while somebody answers", async () => {
    const user = userEvent.setup();
    useInstrumentStore.setState({ application: HANNA });
    const { container } = render(<Application />);
    const text = () => container.querySelector(".application-message")!.textContent;
    await user.click(screen.getByLabelText("Deadlift"));
    expect(text()).toContain("want to improve my deadlift.");
    await user.click(screen.getByLabelText("Saturday"));
    expect(text()).toContain("I train on Mondays and Wednesdays at the gym.");
    expect(text()).toContain("If I send a video on Monday");
    await user.click(screen.getByLabelText("Help me choose"));
    expect(text()).toContain("I’m not sure which plan to pick. Would a self-guided program");
    await user.click(screen.getByLabelText("Meet prep"));
    expect(text()).toContain("I’m preparing for my first meet. I’d like some guidance.");
    expect(text()).toContain("Could you help me choose a plan? How far ahead of a meet");
  });
});
