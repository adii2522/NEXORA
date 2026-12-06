"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { MotionConfig } from "framer-motion";
import type {
  AdaptivePreferences,
  AdaptiveTheme,
  ContrastMode,
  MotionMode,
  TypographyMode,
  ViewportMode,
} from "@/types/experience";

const STORAGE_KEY_THEME = "nexora-color-scheme";
const STORAGE_KEY_PREFS = "nexora-adaptive-prefs";

const DEFAULT_PREFERENCES: AdaptivePreferences = {
  theme: "system",
  contrast: "standard",
  motion: "system",
  typography: "standard",
  viewport: "desktop",
};

interface AdaptiveContextValue {
  preferences: AdaptivePreferences;
  resolvedTheme: "light" | "dark";
  announcement: string;
  announce: (message: string) => void;
  setTheme: (theme: AdaptiveTheme) => void;
  toggleQuickTheme: () => void;
  setContrast: (contrast: ContrastMode) => void;
  setMotion: (motion: MotionMode) => void;
  setTypography: (typography: TypographyMode) => void;
  setViewport: (viewport: ViewportMode) => void;
  resetPreferences: () => void;
}

const AdaptiveExperienceContext = createContext<AdaptiveContextValue | null>(null);

function subscribeSystemDark(callback: () => void): () => void {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getSystemDarkSnapshot(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getSystemDarkServerSnapshot(): boolean {
  return false;
}

function applyThemeMeta(theme: AdaptiveTheme): void {
  if (typeof document === "undefined") return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const metaContent = theme === "system" ? "light dark" : theme;
  if (meta) {
    meta.content = metaContent;
  }
  try {
    if (theme === "system") {
      window.localStorage.removeItem(STORAGE_KEY_THEME);
    } else {
      window.localStorage.setItem(STORAGE_KEY_THEME, theme);
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

let memoryPrefs: AdaptivePreferences = DEFAULT_PREFERENCES;
let initializedFromStorage = false;
const listeners = new Set<() => void>();

function readFromStorage(): AdaptivePreferences {
  try {
    const savedTheme = window.localStorage.getItem(STORAGE_KEY_THEME);
    const savedPrefsRaw = window.localStorage.getItem(STORAGE_KEY_PREFS);
    const parsedPrefs = savedPrefsRaw
      ? (JSON.parse(savedPrefsRaw) as Partial<AdaptivePreferences>)
      : {};
    const theme: AdaptiveTheme =
      savedTheme === "light" || savedTheme === "dark" ? savedTheme : "system";

    return {
      theme,
      contrast: parsedPrefs.contrast === "high" ? "high" : "standard",
      motion: parsedPrefs.motion === "reduced" ? "reduced" : "system",
      typography: parsedPrefs.typography === "readable" ? "readable" : "standard",
      viewport:
        parsedPrefs.viewport === "mobile" || parsedPrefs.viewport === "tablet"
          ? parsedPrefs.viewport
          : "desktop",
    };
  } catch {
    return memoryPrefs;
  }
}

function getPrefsSnapshot(): AdaptivePreferences {
  if (!initializedFromStorage && typeof window !== "undefined") {
    initializedFromStorage = true;
    memoryPrefs = readFromStorage();
  }
  return memoryPrefs;
}

function getPrefsServerSnapshot(): AdaptivePreferences {
  return DEFAULT_PREFERENCES;
}

function subscribePrefs(callback: () => void): () => void {
  listeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY_THEME || event.key === STORAGE_KEY_PREFS) {
      memoryPrefs = readFromStorage();
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function updatePrefsStore(
  updater: AdaptivePreferences | ((prev: AdaptivePreferences) => AdaptivePreferences)
): AdaptivePreferences {
  const prev = getPrefsSnapshot();
  const next = typeof updater === "function" ? updater(prev) : updater;
  memoryPrefs = next;
  applyThemeMeta(next.theme);
  try {
    window.localStorage.setItem(
      STORAGE_KEY_PREFS,
      JSON.stringify({
        contrast: next.contrast,
        motion: next.motion,
        typography: next.typography,
        viewport: next.viewport,
      })
    );
  } catch {
    // Keep operating via in-memory state when storage is unavailable
  }
  for (const listener of listeners) {
    listener();
  }
  return next;
}

export function AdaptiveExperienceProvider({ children }: { children: React.ReactNode }) {
  const systemDark = useSyncExternalStore(
    subscribeSystemDark,
    getSystemDarkSnapshot,
    getSystemDarkServerSnapshot
  );
  const preferences = useSyncExternalStore(
    subscribePrefs,
    getPrefsSnapshot,
    getPrefsServerSnapshot
  );
  const [announcement, setAnnouncement] = useState<string>("");

  const announce = useCallback((message: string) => {
    setAnnouncement("");
    window.requestAnimationFrame(() => {
      setAnnouncement(message);
    });
  }, []);

  useEffect(() => {
    applyThemeMeta(preferences.theme);
    const root = document.documentElement;
    root.dataset.contrast = preferences.contrast;
    root.dataset.motion = preferences.motion;
    root.dataset.typography = preferences.typography;
  }, [preferences]);

  const resolvedTheme: "light" | "dark" =
    preferences.theme === "system" ? (systemDark ? "dark" : "light") : preferences.theme;

  const setTheme = useCallback(
    (theme: AdaptiveTheme) => {
      updatePrefsStore((prev) => ({ ...prev, theme }));
      announce(`Color scheme set to ${theme}.`);
    },
    [announce]
  );

  const toggleQuickTheme = useCallback(() => {
    const next = updatePrefsStore((prev) => {
      const currentlyDark = prev.theme === "system" ? systemDark : prev.theme === "dark";
      const target: "light" | "dark" = currentlyDark ? "light" : "dark";
      const systemResolved: "light" | "dark" = systemDark ? "dark" : "light";
      const nextTheme: AdaptiveTheme = target === systemResolved ? "system" : target;
      return { ...prev, theme: nextTheme };
    });
    const systemResolved: "light" | "dark" = systemDark ? "dark" : "light";
    announce(
      next.theme === "system"
        ? `Color scheme reverted to system (${systemResolved}).`
        : `Color scheme switched to ${next.theme}.`
    );
  }, [systemDark, announce]);

  const setContrast = useCallback(
    (contrast: ContrastMode) => {
      updatePrefsStore((prev) => ({ ...prev, contrast }));
      announce(
        contrast === "high"
          ? "High Contrast WCAG AAA mode enabled."
          : "Standard WCAG AA contrast mode enabled."
      );
    },
    [announce]
  );

  const setMotion = useCallback(
    (motion: MotionMode) => {
      updatePrefsStore((prev) => ({ ...prev, motion }));
      announce(
        motion === "reduced" ? "Reduced motion enabled." : "System motion preference active."
      );
    },
    [announce]
  );

  const setTypography = useCallback(
    (typography: TypographyMode) => {
      updatePrefsStore((prev) => ({ ...prev, typography }));
      announce(
        typography === "readable"
          ? "Readable spacing typography enabled."
          : "Standard typography spacing enabled."
      );
    },
    [announce]
  );

  const setViewport = useCallback(
    (viewport: ViewportMode) => {
      updatePrefsStore((prev) => ({ ...prev, viewport }));
      announce(`Preview frame switched to ${viewport} width.`);
    },
    [announce]
  );

  const resetPreferences = useCallback(() => {
    updatePrefsStore(DEFAULT_PREFERENCES);
    announce("All adaptive experience preferences reset to defaults.");
  }, [announce]);

  const value = useMemo<AdaptiveContextValue>(
    () => ({
      preferences,
      resolvedTheme,
      announcement,
      announce,
      setTheme,
      toggleQuickTheme,
      setContrast,
      setMotion,
      setTypography,
      setViewport,
      resetPreferences,
    }),
    [
      preferences,
      resolvedTheme,
      announcement,
      announce,
      setTheme,
      toggleQuickTheme,
      setContrast,
      setMotion,
      setTypography,
      setViewport,
      resetPreferences,
    ]
  );

  return (
    <AdaptiveExperienceContext.Provider value={value}>
      <MotionConfig reducedMotion={preferences.motion === "reduced" ? "always" : "user"}>
        {children}
      </MotionConfig>
    </AdaptiveExperienceContext.Provider>
  );
}

export function useAdaptiveExperience(): AdaptiveContextValue {
  const ctx = useContext(AdaptiveExperienceContext);
  if (!ctx) {
    throw new Error("useAdaptiveExperience must be used inside AdaptiveExperienceProvider");
  }
  return ctx;
}
