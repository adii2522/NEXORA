"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Bookmark, BookmarkCheck, Search, Sparkles } from "lucide-react";
import type { ExperienceBlueprint, ExperienceCategory } from "@/types/experience";
import { EXPERIENCE_CATEGORIES } from "@/lib/validation";
import { useAsyncState } from "@/hooks/useAsyncState";
import { useAdaptiveExperience } from "@/hooks/useAdaptiveExperience";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateNotice";
import { cn } from "@/lib/cn";

const CATEGORIES: Array<"All" | ExperienceCategory> = ["All", ...EXPERIENCE_CATEGORIES];
const BOOKMARK_STORAGE_KEY = "nexora-bookmarked-ids";
const BOOKMARK_EVENT = "nexora-bookmarks-changed";

function subscribeBookmarks(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(BOOKMARK_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(BOOKMARK_EVENT, callback);
  };
}

function getBookmarksSnapshot(): string {
  try {
    return window.localStorage.getItem(BOOKMARK_STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function getBookmarksServerSnapshot(): string {
  return "[]";
}

interface BlueprintGalleryProps {
  initialBlueprints: ExperienceBlueprint[];
  activeBlueprintId: string;
  onSelectBlueprint: (blueprint: ExperienceBlueprint) => void;
  externalBlueprintsVersion: number;
}

export function BlueprintGallery({
  initialBlueprints,
  activeBlueprintId,
  onSelectBlueprint,
  externalBlueprintsVersion,
}: BlueprintGalleryProps) {
  const { announce } = useAdaptiveExperience();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | ExperienceCategory>("All");
  const asyncList = useAsyncState<ExperienceBlueprint[]>(initialBlueprints);

  const bookmarksRaw = useSyncExternalStore(
    subscribeBookmarks,
    getBookmarksSnapshot,
    getBookmarksServerSnapshot
  );

  const bookmarks = useMemo<string[]>(() => {
    try {
      const parsed = JSON.parse(bookmarksRaw);
      return Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === "string")
        : [];
    } catch {
      return [];
    }
  }, [bookmarksRaw]);

  const fetchBlueprints = async (nextQuery: string, nextCategory: "All" | ExperienceCategory) => {
    asyncList.setLoading();
    try {
      const params = new URLSearchParams();
      if (nextQuery.trim()) params.set("q", nextQuery.trim());
      if (nextCategory !== "All") params.set("category", nextCategory);

      const response = await fetch(`/api/experiences?${params.toString()}`, {
        method: "GET",
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(payload.error ?? `Failed to load blueprints (${response.status})`);
      }
      const payload = (await response.json()) as { experiences: ExperienceBlueprint[] };
      asyncList.setSuccess(payload.experiences);
      announce(`Showing ${payload.experiences.length} experience blueprints.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Network error loading blueprints.";
      asyncList.setError(msg);
    }
  };

  useEffect(() => {
    if (externalBlueprintsVersion > 0) {
      void fetchBlueprints(query, category);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalBlueprintsVersion]);

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void fetchBlueprints(query, category);
  };

  const handleCategoryChange = (nextCategory: "All" | ExperienceCategory) => {
    setCategory(nextCategory);
    void fetchBlueprints(query, nextCategory);
  };

  const toggleBookmark = (id: string, title: string) => {
    const exists = bookmarks.includes(id);
    const next = exists ? bookmarks.filter((item) => item !== id) : [...bookmarks, id];
    try {
      window.localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(BOOKMARK_EVENT));
    } catch {
      // Ignore storage errors
    }
    announce(exists ? `Removed ${title} from bookmarks.` : `Bookmarked ${title}.`);
  };

  const blueprints = asyncList.data ?? initialBlueprints;

  return (
    <section id="blueprints" aria-labelledby="blueprints-heading" className="scroll-mt-20">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="blueprints-heading"
            className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]"
          >
            Curated Experience Blueprints
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Search, filter, bookmark, or load any next-gen blueprint directly into the Studio.
          </p>
        </div>

        <div role="search" className="w-full sm:w-auto">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="flex-1 sm:w-72">
              <label htmlFor="blueprint-search" className="visually-hidden">
                Search experience blueprints
              </label>
              <input
                id="blueprint-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Spatial, WCAG, Checkout..."
                maxLength={80}
                className="min-h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>
            <Button type="submit" variant="secondary" size="md">
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Filter</span>
            </Button>
          </form>
        </div>
      </div>

      <div
        className="mt-4 flex flex-wrap gap-2"
        role="group"
        aria-label="Filter blueprints by category"
      >
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={active}
              onClick={() => handleCategoryChange(cat)}
              className={cn(
                "min-h-10 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                active
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
              )}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        {asyncList.isLoading ? (
          <LoadingState label="Querying validated blueprint catalog..." />
        ) : asyncList.isError ? (
          <ErrorState
            message={asyncList.error ?? "Unable to fetch blueprints."}
            onRetry={() => void fetchBlueprints(query, category)}
          />
        ) : blueprints.length === 0 ? (
          <EmptyState
            title="No matching blueprints found"
            description="Try clearing your search query or switching back to All categories."
            actionLabel="Reset filters"
            onAction={() => {
              setQuery("");
              setCategory("All");
              void fetchBlueprints("", "All");
            }}
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {blueprints.map((bp) => {
              const isSelected = bp.id === activeBlueprintId;
              const isBookmarked = bookmarks.includes(bp.id);
              return (
                <li key={bp.id}>
                  <Card
                    className={cn(
                      "flex h-full flex-col justify-between p-5 transition-colors",
                      isSelected &&
                        "border-[var(--brand-primary)] ring-2 ring-[var(--brand-primary)]/25"
                    )}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="brand">{bp.category}</Badge>
                          <Badge tone="success">WCAG {bp.accessibilityLevel}</Badge>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(bp.id, bp.title)}
                          aria-label={
                            isBookmarked
                              ? `Remove ${bp.title} from bookmarks`
                              : `Bookmark ${bp.title}`
                          }
                          aria-pressed={isBookmarked}
                          className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                        >
                          {isBookmarked ? (
                            <BookmarkCheck
                              className="h-4 w-4 text-[var(--brand-primary)]"
                              aria-hidden="true"
                            />
                          ) : (
                            <Bookmark className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>

                      <h3 className="mt-3 text-lg font-bold text-[var(--text-primary)]">
                        {bp.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{bp.summary}</p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {bp.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                      <span className="text-xs text-[var(--text-muted)]">
                        By {bp.author} · {bp.blocks.length} blocks · ~{bp.estimatedLoadMs}ms
                      </span>
                      <Button
                        variant={isSelected ? "primary" : "secondary"}
                        size="sm"
                        onClick={() => {
                          onSelectBlueprint(bp);
                          announce(`Loaded ${bp.title} into the Experience Studio.`);
                        }}
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isSelected ? "Active in Studio" : "Load in Studio"}</span>
                      </Button>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
