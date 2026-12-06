"use client";

import { useAdaptiveExperience } from "@/hooks/useAdaptiveExperience";

/**
 * Centralized polite live region for screen-reader status announcements.
 */
export function LiveRegion() {
  const { announcement } = useAdaptiveExperience();

  return (
    <div role="status" aria-live="polite" aria-atomic="true" className="visually-hidden">
      {announcement}
    </div>
  );
}
