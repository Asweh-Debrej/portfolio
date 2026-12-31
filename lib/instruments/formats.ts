/**
 * What the built-in presets of Aan Converter turn each kind of file into, read
 * from the app's own list. Presets that only change the size are left out.
 */

interface Kind {
  name: string;
  /** Works with nothing else installed. */
  into: string[];
  /** Needs another program on the computer first. */
  needs?: { program: string; into: string[] };
}

export const KINDS: Kind[] = [
  {
    name: "Image",
    into: ["WebP", "JPEG", "PNG", "AVIF", "GIF", "TIFF", "BMP", "ICO", "ICNS", "EPS", "PDF"],
  },
  { name: "Video", into: ["MP4", "MKV", "MOV", "WebM", "GIF", "JPEG", "MP3", "M4A"] },
  { name: "Audio", into: ["MP3", "M4A", "FLAC", "WAV", "OGG", "Opus"] },
  {
    name: "Document",
    into: [
      "DOCX",
      "HTML",
      "Markdown",
      "Plain text",
      "ODT",
      "EPUB",
      "LaTeX",
      "AsciiDoc",
      "Jupyter",
      "MediaWiki",
    ],
    needs: { program: "LaTeX", into: ["PDF"] },
  },
  { name: "PDF", into: ["Plain text", "PNG", "JPEG", "Merged PDF"] },
  {
    name: "Spreadsheet",
    into: ["XLSX", "CSV", "TSV"],
    needs: { program: "LibreOffice", into: ["ODS"] },
  },
  {
    name: "Slides",
    into: [],
    needs: { program: "LibreOffice", into: ["PDF", "PPTX", "ODP", "PNG"] },
  },
  { name: "Ebook", into: [], needs: { program: "Calibre", into: ["EPUB", "MOBI", "PDF"] } },
  { name: "SVG", into: ["PNG"], needs: { program: "Inkscape", into: ["PDF"] } },
  { name: "Archive", into: ["ZIP", "7Z", "TAR.GZ", "TAR.ZST", "Folder"] },
  { name: "Font", into: ["WOFF2", "WOFF", "TTF", "EOT"] },
];

/** How many pieces stand in each row. Eleven are the most there are. */
const ROWS: Record<number, number[]> = {
  2: [1, 1],
  3: [1, 2],
  4: [2, 2],
  5: [2, 3],
  6: [3, 3],
  8: [2, 3, 3],
  11: [2, 3, 3, 3],
};

/** All formats of a kind in rows, so that together they always fill the same block. */
export function inPieces({ into, needs }: Kind): string[][] {
  const all = [...into, ...(needs?.into ?? [])];
  let from = 0;
  return ROWS[all.length].map((n) => all.slice(from, (from += n)));
}
