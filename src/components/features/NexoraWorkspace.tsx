"use client";

import { useState } from "react";
import type { ExperienceBlueprint } from "@/types/experience";
import { AdaptiveToolbar } from "./AdaptiveToolbar";
import { BlueprintGallery } from "./BlueprintGallery";
import { ExperienceStudio } from "./ExperienceStudio";
import { PulseFeedbackForm } from "./PulseFeedbackForm";

export function NexoraWorkspace({
  initialBlueprints,
}: {
  initialBlueprints: ExperienceBlueprint[];
}) {
  const [activeBlueprint, setActiveBlueprint] = useState<ExperienceBlueprint>(
    initialBlueprints[0]!
  );
  const [catalogVersion, setCatalogVersion] = useState<number>(0);

  const handleBlueprintPublished = (published: ExperienceBlueprint) => {
    setActiveBlueprint(published);
    setCatalogVersion((v) => v + 1);
  };

  const handleVotesUpdated = (experienceId: string, updatedVotes: Record<string, number>) => {
    setActiveBlueprint((prev) =>
      prev.id === experienceId ? { ...prev, pulseVotes: updatedVotes } : prev
    );
    setCatalogVersion((v) => v + 1);
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <AdaptiveToolbar />

      <BlueprintGallery
        initialBlueprints={initialBlueprints}
        activeBlueprintId={activeBlueprint.id}
        onSelectBlueprint={(bp) => setActiveBlueprint(bp)}
        externalBlueprintsVersion={catalogVersion}
      />

      <ExperienceStudio
        key={activeBlueprint.id}
        blueprint={activeBlueprint}
        onBlueprintChange={setActiveBlueprint}
        onBlueprintPublished={handleBlueprintPublished}
      />

      <PulseFeedbackForm blueprint={activeBlueprint} onVotesUpdated={handleVotesUpdated} />
    </div>
  );
}
