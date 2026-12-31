import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { Formats } from "@/components/instruments/Formats";
import { inPieces, KINDS } from "@/lib/instruments/formats";
import { useInstrumentStore } from "@/lib/store/instrumentStore";

describe("what a file can become", () => {
  beforeEach(() => useInstrumentStore.setState({}, true));

  it.each(KINDS.map((kind) => [kind.name, kind] as const))(
    "puts every format of %s into the block once",
    (_, kind) => {
      const pieces = inPieces(kind).flat();
      expect(pieces).toEqual([...kind.into, ...(kind.needs?.into ?? [])]);
      expect(new Set(pieces).size).toBe(pieces.length);
    },
  );

  it("names the program that a format needs, on the piece and in words", () => {
    const { container } = render(<Formats />);
    expect(screen.getByRole("radio", { name: "Video" })).toBeChecked();
    expect(container.querySelector("[data-needs]")).toBeNull();

    fireEvent.click(screen.getByRole("radio", { name: "SVG" }));
    expect(container.querySelectorAll("[data-needs]")).toHaveLength(1);
    expect(container.querySelector("[data-needs]")).toHaveTextContent("PDFneeds Inkscape");
    expect(container.querySelector("[aria-live]")).toHaveTextContent(
      "SVG can become PNG, and PDF with Inkscape installed.",
    );

    fireEvent.click(screen.getByRole("radio", { name: "Slides" }));
    expect(container.querySelector("[aria-live]")).toHaveTextContent(
      "Slides can become PDF, PPTX, ODP, PNG with LibreOffice installed.",
    );
  });
});
