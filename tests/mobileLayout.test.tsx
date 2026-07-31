import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { lazy } from "react";
import { FileCode2, User } from "lucide-react";

/**
 * The registry is mocked wholesale rather than partially: rendering the real
 * `project-viewer` would pull `ProjectViewer` -> `lib/projects` ->
 * `projects.generated.ts` -> MDX, and MDX cannot be resolved under vitest.
 * A plain probe component keeps the test about prop plumbing.
 */
vi.mock("@/lib/registry", () => {
  const Probe = lazy(() =>
    Promise.resolve({
      default: ({ param }: { param?: string }) => (
        <div data-testid="probe">param:{param ?? "none"}</div>
      ),
    }),
  );

  const APPS = [
    {
      id: "about-me",
      title: "About Me",
      icon: User,
      defaultSize: { w: 640, h: 520 },
      component: Probe,
    },
    {
      id: "project-viewer",
      title: "Project",
      icon: FileCode2,
      defaultSize: { w: 820, h: 600 },
      hidden: true,
      component: Probe,
      dynamicTitle: (param?: string) => (param ? `Project · ${param}` : "Project"),
    },
  ];

  return {
    listApps: () => APPS,
    getAppMeta: (id: string) => APPS.find((a) => a.id === id),
    listDesktopShortcuts: () => [],
  };
});

// Imported after the mock so the mocked registry is what it binds to.
const { MobileLayout } = await import("@/components/os/MobileLayout");

describe("MobileLayout deep links", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("forwards autoOpen.param to the app component", async () => {
    render(<MobileLayout autoOpen={{ id: "project-viewer", param: "tanoshigo" }} />);

    // Regression guard: before the fix this rendered "param:none", which made
    // ProjectViewer fall back to listProjects()[0] and show the wrong project.
    expect(await screen.findByTestId("probe")).toHaveTextContent("param:tanoshigo");
  });

  it("renders the dynamic title from the forwarded param", async () => {
    render(<MobileLayout autoOpen={{ id: "project-viewer", param: "aan-converter" }} />);

    expect(
      await screen.findByRole("heading", { name: "Project · aan-converter" }),
    ).toBeInTheDocument();
  });

  it("clears both the active app and its param on Back", async () => {
    const user = userEvent.setup();
    render(<MobileLayout autoOpen={{ id: "project-viewer", param: "tanoshigo" }} />);
    await screen.findByTestId("probe");

    await user.click(screen.getByRole("button", { name: "Back" }));

    expect(screen.queryByTestId("probe")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Portfolio" })).toBeInTheDocument();
    // The hidden project-viewer must not leak into the app list.
    expect(screen.queryByText("Project")).not.toBeInTheDocument();
  });

  it("renders the app list with no autoOpen", () => {
    render(<MobileLayout />);

    expect(screen.getByRole("heading", { name: "Portfolio" })).toBeInTheDocument();
    expect(screen.getByText("About Me")).toBeInTheDocument();
  });
});
