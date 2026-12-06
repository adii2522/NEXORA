"use client";

import { Moon, Sun } from "lucide-react";
import { useAdaptiveExperience } from "@/hooks/useAdaptiveExperience";
import { Button } from "./Button";

export function ThemeToggle() {
  const { resolvedTheme, toggleQuickTheme } = useAdaptiveExperience();
  const isDark = resolvedTheme === "dark";

  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={toggleQuickTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={isDark}
    >
      {isDark ? (
        <>
          <Sun className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Dark</span>
        </>
      )}
    </Button>
  );
}
