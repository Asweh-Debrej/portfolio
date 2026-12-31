import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Board } from "@/components/desk/Board";
import { Cell } from "@/components/desk/Cell";
import { DeskFrame } from "@/components/desk/DeskFrame";
import { SMALL } from "@/components/toys/small";
import { listProjects, WEIGHTS } from "@/lib/projects";

// MDX has no loader here, and what a window says is not what is tested.
vi.mock("@/components/panes/Body", () => ({
  prefetch: () => {},
  Body: ({ id }: { id: string }) => (
    <h2 id={`title-${id}`} tabIndex={-1}>
      {id}
    </h2>
  ),
}));

const user = userEvent.setup();
const LINKS = (
  <div className="board">
    <a href="/projects/ritase/">Ritase plate</a>
    <a href="/about/">About plate</a>
    <a href="https://example.org/">Elsewhere</a>
  </div>
);

/** What a browser shows after loading an address. */
function visit(path: string, open?: string) {
  window.history.pushState(null, "", path);
  return render(<DeskFrame open={open}>{LINKS}</DeskFrame>);
}
const windows = () =>
  [...document.querySelectorAll<HTMLElement>(".pane")]
    .filter((p) => !p.hidden)
    .map((p) => p.dataset.id);
const inWindow = (id: string) =>
  within(document.querySelector<HTMLElement>(`.pane[data-id="${id}"]`)!);

beforeEach(() => {
  Element.prototype.checkVisibility = () => true;
  window.scrollTo = () => {};
});

describe("the board", () => {
  it("gives every work the weight it has in the list of all work", () => {
    render(<Board />);
    const slugs = (where: string) =>
      [...document.querySelectorAll(`${where} a[href^="/projects/"]`)].map(
        (a) => a.getAttribute("href")!.split("/")[2],
      );
    const order = listProjects().map((p) => p.slug);
    const road = WEIGHTS.first + WEIGHTS.road;
    expect(slugs(".first").sort()).toEqual(order.slice(0, WEIGHTS.first).sort());
    expect(slugs(".stop")).toEqual(order.slice(WEIGHTS.first, road));
    expect(slugs(".small")).toEqual(order.slice(road));
  });

  it("gives every smaller work a toy that says what a press does and what it did", async () => {
    render(<Board />);
    const smaller = listProjects().slice(WEIGHTS.first + WEIGHTS.road);
    expect(Object.keys(SMALL).sort()).toEqual(smaller.map((p) => p.slug).sort());
    for (const { slug } of smaller) {
      const toy = document
        .querySelector(`.small a[href="/projects/${slug}/"]`)!
        .closest(".cell")!
        .querySelector<HTMLElement>("button.toy")!;
      const { labels, says } = SMALL[slug];
      expect(labels).toHaveLength(says.length);
      // All the way round, and back at rest.
      for (const [i, label] of labels.entries()) {
        expect(toy.dataset.step).toBe(String(i));
        expect(toy.getAttribute("aria-label")).toBe(label);
        await user.click(toy);
        expect(toy.closest(".cell")!.textContent).toContain(says[(i + 1) % says.length]);
      }
      expect(toy.dataset.step).toBe("0");
    }
  });

  it("hands the page heading and the room to a window it arrives with", () => {
    const { rerender } = render(<Board />);
    expect(document.querySelector("h1")?.textContent).toBe("FarhanSyakir");
    expect(document.querySelectorAll("[data-tucked]")).toHaveLength(0);
    rerender(<Board behind />);
    expect(document.querySelector("h1")).toBeNull();
    expect(document.querySelector(".name")).toHaveProperty("dataset.tucked", "");
    expect(document.querySelectorAll(".cell[data-tucked]")).toHaveLength(WEIGHTS.first - 1);
    expect(document.querySelector(".c-road[data-tucked]")).toBeNull();
  });
});

describe("a toy on the board", () => {
  const cell = (toy: string) =>
    render(
      <Cell toy={toy} name="Work" accent="#2457ff" what="What it is" href="/projects/work/" />,
    );
  /** Brings every toy into view, and lets `ms` pass. */
  const see = (ms: number) => act(() => (seen(), vi.advanceTimersByTime(ms)));
  let seen = () => {};

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(look: (entries: { isIntersecting: boolean }[]) => void) {
          seen = () => look([{ isIntersecting: true }]);
        }
        observe() {}
        disconnect() {
          seen = () => {};
        }
      },
    );
    const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(100);
    return () => {
      vi.useRealTimers();
      vi.unstubAllGlobals();
      width.mockRestore();
    };
  });

  it("shows once what it does, and only talks about it when somebody plays", () => {
    cell("week");
    const words = document.querySelector(".plate-words");
    const button = screen.getByRole("button");
    const before = button.getAttribute("aria-label");
    see(600);
    const after = button.getAttribute("aria-label");
    expect(after).not.toBe(before);
    see(9000);
    expect(button).toHaveAttribute("aria-label", after);
    expect(words).toHaveTextContent("What it is");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();

    fireEvent.click(button);
    expect(words).toHaveTextContent("Two classes clash on Tuesday");
    expect(screen.getByRole("status")).toHaveTextContent("Two classes clash on Tuesday");
  });

  it("turns a card and puts it away", () => {
    cell("cards");
    see(600);
    expect(screen.getByRole("button", { name: "あなた: you. Next card" })).toBeInTheDocument();
    see(1700);
    expect(screen.getByRole("button", { name: "たべる. Turn the card" })).toBeInTheDocument();
  });

  it("leaves the rest to somebody who is already playing", () => {
    cell("cards");
    see(600);
    fireEvent.pointerDown(document.querySelector(".toy")!);
    see(5000);
    expect(screen.getByRole("button", { name: "あなた: you. Next card" })).toBeInTheDocument();
  });

  it("does nothing by itself under reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    cell("cards");
    see(5000);
    expect(screen.getByRole("button", { name: "あなた. Turn the card" })).toBeInTheDocument();
  });
});

describe("the desk", () => {
  it("opens a link in place, with its address, title and focus", async () => {
    visit("/");
    await user.click(screen.getByText("Ritase plate"));
    expect(windows()).toEqual(["ritase"]);
    expect(location.pathname).toBe("/projects/ritase/");
    expect(document.title).toMatch(/^Ritase/);
    expect(document.activeElement).toBe(document.getElementById("title-ritase"));
  });

  it("leaves modified clicks and other sites to the browser", () => {
    visit("/");
    let left: boolean[] = [];
    // Hears the click after the desk has, and keeps the test's own browser from following it.
    const last = (e: Event) => {
      left = [...left, !e.defaultPrevented];
      e.preventDefault();
    };
    window.addEventListener("click", last);
    fireEvent.click(screen.getByText("Ritase plate"), { ctrlKey: true });
    fireEvent.click(screen.getByText("Elsewhere"));
    window.removeEventListener("click", last);
    expect(left).toEqual([true, true]);
    expect(windows()).toEqual([]);
  });

  it("goes back one window at a time, and forward again", async () => {
    visit("/");
    await user.click(screen.getByText("Ritase plate"));
    await user.click(screen.getByText("About plate"));
    expect(windows()).toEqual(["ritase", "about"]);
    act(() => window.history.back());
    await waitFor(() => expect(windows()).toEqual(["ritase"]));
    expect(location.pathname).toBe("/projects/ritase/");
    act(() => window.history.back());
    await waitFor(() => expect(windows()).toEqual([]));
    act(() => window.history.forward());
    await waitFor(() => expect(windows()).toEqual(["ritase"]));
  });

  it("closes with Escape and gives focus back to the link", async () => {
    visit("/");
    await user.click(screen.getByText("Ritase plate"));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(windows()).toEqual([]));
    expect(location.pathname).toBe("/");
    expect(screen.getByText("Ritase plate")).toHaveFocus();
  });

  it("gives focus to the window that is left, not to a link on the board under it", async () => {
    visit("/");
    await user.click(screen.getByText("Ritase plate"));
    await user.click(screen.getByText("About plate"));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(windows()).toEqual(["ritase"]));
    expect(document.getElementById("title-ritase")).toHaveFocus();
  });

  it("leaves the window open when Escape belongs to a dialog inside it", async () => {
    visit("/");
    await user.click(screen.getByText("Ritase plate"));
    const dialog = document.createElement("dialog");
    dialog.open = true;
    dialog.innerHTML = "<button>Next picture</button>";
    document.querySelector(".pane")!.append(dialog);
    screen.getByText("Next picture").focus();
    await user.keyboard("{Escape}");
    expect(windows()).toEqual(["ritase"]);
  });

  it("closes a window that was loaded from outside without leaving the site", async () => {
    visit("/projects/ritase/", "ritase");
    expect(windows()).toEqual(["ritase"]);
    await user.click(inWindow("ritase").getByRole("button", { name: "Close Ritase" }));
    await waitFor(() => expect(windows()).toEqual([]));
    expect(location.pathname).toBe("/");
  });

  it("puts two side by side, and folds one from its truck", async () => {
    visit("/");
    await user.click(screen.getByText("Ritase plate"));
    await user.click(screen.getByText("About plate"));
    await user.click(screen.getByRole("button", { name: "Side by side" }));
    expect([...document.querySelectorAll<HTMLElement>(".pane")].map((p) => p.dataset.mode)).toEqual(
      ["tile", "tile"],
    );
    const trucks = within(screen.getByRole("list", { name: "Open windows" }));
    await user.click(trucks.getByRole("button", { name: "About" }));
    expect(windows()).toEqual(["ritase"]);
    expect(trucks.getByRole("button", { name: "About" })).toHaveAttribute("aria-expanded", "false");
    expect(location.pathname).toBe("/projects/ritase/");
  });

  it("clears the desk from the name in the corner and keeps the works within reach", async () => {
    visit("/");
    await user.click(screen.getByText("Ritase plate"));
    await user.click(screen.getByRole("link", { name: /asweh/ }));
    expect(windows()).toEqual([]);
    expect(location.pathname).toBe("/");
    await user.click(screen.getByRole("button", { name: "Ritase" }));
    expect(windows()).toEqual(["ritase"]);
  });
});
