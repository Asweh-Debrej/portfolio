import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AllWork } from "@/components/panes/AllWork";
import { Contact } from "@/components/panes/Contact";
import { together } from "@/scripts/keep-together.mjs";
import { EMAIL } from "@/lib/site-config";
import { works } from "@/lib/works.generated";

describe("contact", () => {
  const send = () =>
    new URL(screen.getByRole("link", { name: "Open email draft" }).getAttribute("href")!);

  it("can be used without writing or choosing anything", () => {
    render(<Contact />);
    expect(send().pathname).toBe(EMAIL);
    expect(send().searchParams.get("subject")).toBe("A project through asweh.com");
    expect(send().searchParams.has("body")).toBe(false);
  });

  it("hands the message to the mail program as it was written, and keeps it", () => {
    const { unmount } = render(<Contact />);
    fireEvent.click(screen.getByRole("radio", { name: "Research" }));
    const text = "Hello & good day,\nis 50% enough?";
    fireEvent.change(screen.getByRole("textbox", { name: "Your message" }), {
      target: { value: text },
    });
    const href = screen.getByRole("link", { name: "Open email draft" }).getAttribute("href")!;
    expect(href).toContain("subject=Research%20through%20asweh.com");
    // Mail programs take a plus literally, and want both characters of a line break.
    expect(href).not.toContain("+");
    expect(decodeURIComponent(href.split("&body=")[1])).toBe(text.replace("\n", "\r\n"));

    unmount();
    render(<Contact />);
    expect(screen.getByRole("textbox")).toHaveValue(text);
  });
});

describe("all work", () => {
  const names = () =>
    screen.getAllByRole("link").map((a) => a.getAttribute("href")!.split("/").at(-2)!);

  it("names every work once, in every order", () => {
    render(<AllWork />);
    const slugs = works.map((w) => w.slug).sort();
    expect(names()).toEqual(works.map((w) => w.slug));
    for (const name of ["Who it’s for", "My part", "Year"]) {
      fireEvent.click(screen.getByRole("radio", { name }));
      expect(names().sort()).toEqual(slugs);
    }
  });

  it("says of each work where it stands", () => {
    render(<AllWork />);
    const rows = screen.getAllByRole("link");
    works.forEach((w, i) => expect(rows[i].textContent).toContain(w.status));
  });
});

describe("line breaks", () => {
  it("holds names, dates and measures together and leaves the rest alone", () => {
    expect(together("In December 2026 it was 6,200 kg in West Java.")).toBe(
      "In December\u00a02026 it was 6,200\u00a0kg in West\u00a0Java.",
    );
  });
});
