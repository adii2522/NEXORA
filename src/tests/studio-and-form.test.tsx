import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AdaptiveExperienceProvider } from "@/hooks/useAdaptiveExperience";
import { AdaptiveToolbar } from "@/components/features/AdaptiveToolbar";
import { BlueprintGallery } from "@/components/features/BlueprintGallery";
import { ExperienceStudio } from "@/components/features/ExperienceStudio";
import { PulseFeedbackForm } from "@/components/features/PulseFeedbackForm";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { INITIAL_BLUEPRINTS } from "@/data/blueprints";

describe("Adaptive UI, Studio & Form Accessibility", () => {
  it("toggles WCAG AAA High Contrast, Reduced Motion, and ThemeToggle aria-pressed", async () => {
    const user = userEvent.setup();
    render(
      <AdaptiveExperienceProvider>
        <ThemeToggle />
        <AdaptiveToolbar />
      </AdaptiveExperienceProvider>
    );

    const aaaButton = screen.getByRole("button", { name: /AAA High/i });
    const reducedButton = screen.getByRole("button", { name: /Reduced/i });
    const themeToggle = screen.getByRole("button", { name: /Switch to (dark|light) theme/i });

    expect(aaaButton).toHaveAttribute("aria-pressed", "false");
    await user.click(aaaButton);
    expect(aaaButton).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.dataset.contrast).toBe("high");

    await user.click(reducedButton);
    expect(reducedButton).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.dataset.motion).toBe("reduced");

    const beforePressed = themeToggle.getAttribute("aria-pressed");
    await user.click(themeToggle);
    expect(themeToggle.getAttribute("aria-pressed")).not.toBe(beforePressed);
  });

  it("supports filtering blueprints and handling empty results in BlueprintGallery", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ experiences: [] }), { status: 200 })
    );

    render(
      <AdaptiveExperienceProvider>
        <BlueprintGallery
          initialBlueprints={INITIAL_BLUEPRINTS}
          activeBlueprintId={INITIAL_BLUEPRINTS[0]!.id}
          onSelectBlueprint={onSelect}
          externalBlueprintsVersion={0}
        />
      </AdaptiveExperienceProvider>
    );

    const searchInput = screen.getByLabelText(/Search experience blueprints/i);
    await user.type(searchInput, "NonExistentTerm");
    await user.click(screen.getByRole("button", { name: /^Filter$/i }));

    expect(await screen.findByText(/No matching blueprints found/i)).toBeInTheDocument();
  });

  it("allows adding a block in ExperienceStudio and updates block count", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <AdaptiveExperienceProvider>
        <ExperienceStudio
          blueprint={INITIAL_BLUEPRINTS[0]!}
          onBlueprintChange={onChange}
          onBlueprintPublished={vi.fn()}
        />
      </AdaptiveExperienceProvider>
    );

    const blockHeading = screen.getByPlaceholderText(/e\.g\. Zero-Latency Transition/i);
    const blockDesc = screen.getByPlaceholderText(/Describe what this block delivers/i);

    await user.type(blockHeading, "Accessible Offline Sync");
    await user.type(blockDesc, "Ensures queued actions persist cleanly offline.");
    await user.click(screen.getByRole("button", { name: /Add Block to Canvas/i }));

    expect(onChange).toHaveBeenCalledTimes(1);
    const updated = onChange.mock.calls[0]?.[0];
    expect(updated.blocks).toHaveLength(INITIAL_BLUEPRINTS[0]!.blocks.length + 1);
  });

  it("defers validation errors until submit/blur and focuses first invalid field", async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ feedback: [] }), { status: 200 })
    );

    render(
      <AdaptiveExperienceProvider>
        <PulseFeedbackForm blueprint={INITIAL_BLUEPRINTS[0]!} onVotesUpdated={vi.fn()} />
      </AdaptiveExperienceProvider>
    );

    const nameInput = screen.getByLabelText(/Your Name/i);
    expect(nameInput).toHaveAttribute("aria-invalid", "false");

    const submitBtn = screen.getByRole("button", { name: /Submit Audience Pulse/i });
    await user.click(submitBtn);

    expect(nameInput).toHaveAttribute("aria-invalid", "true");
    expect(nameInput).toHaveFocus();
    expect(screen.getByText(/Your name must be at least 2 characters/i)).toBeInTheDocument();
  });
});
