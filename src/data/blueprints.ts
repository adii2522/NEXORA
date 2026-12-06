import type { ExperienceBlueprint, PulseFeedbackEntry } from "@/types/experience";

export const INITIAL_BLUEPRINTS: ExperienceBlueprint[] = [
  {
    id: "exp-spatial-launch",
    title: "Aurora Spatial Product Launch",
    summary:
      "An adaptive keynote canvas that shifts typography, motion, and contrast in real time so every attendee experiences zero-friction storytelling on any device.",
    category: "Spatial Web",
    author: "NEXORA Core Lab",
    targetAudience: "Product & Design Teams",
    estimatedLoadMs: 420,
    accessibilityLevel: "AAA",
    tags: ["Spatial UI", "Adaptive", "Keynote"],
    createdAt: "2026-12-06T09:00:00.000Z",
    pulseVotes: {
      "Adaptive Contrast": 42,
      "Reduced Motion": 28,
      "Keyboard Flows": 31,
    },
    blocks: [
      {
        id: "blk-aurora-1",
        kind: "narrative",
        heading: "One Experience, Every Sensory Profile",
        body: "Instead of shipping a rigid landing page, Aurora negotiates motion, contrast, and typography density at runtime without reloading the route.",
      },
      {
        id: "blk-aurora-2",
        kind: "telemetry",
        heading: "Sub-Second Interaction Budget",
        body: "Server-rendered shell paired with progressive hydration keeps First Contentful Paint crisp across 3G mobile and desktop.",
        metricLabel: "INP Latency",
        metricValue: "28 ms",
      },
      {
        id: "blk-aurora-3",
        kind: "pulse",
        heading: "Live Audience Preference",
        body: "Cast a quick preference signal to adapt the keynote summary emphasis.",
        pollQuestion: "Which capability matters most in next-gen web launches?",
        pollOptions: ["Adaptive Contrast", "Reduced Motion", "Keyboard Flows"],
      },
      {
        id: "blk-aurora-4",
        kind: "cta",
        heading: "Experience the Interactive Sandbox",
        body: "Inspect live WCAG contrast and DOM weight telemetry before publishing your canvas.",
        actionLabel: "Launch Blueprint Audit",
      },
    ],
  },
  {
    id: "exp-adaptive-learning",
    title: "Neuro-Inclusive Interactive STEM Lab",
    summary:
      "Distraction-free guided learning module featuring dyslexia-friendly line spacing, keyboard-first step navigation, and live comprehension pulses.",
    category: "Adaptive Learning",
    author: "Aarav Deshmukh",
    targetAudience: "University & K-12 Learners",
    estimatedLoadMs: 380,
    accessibilityLevel: "AAA",
    tags: ["EdTech", "Focus Mode", "WCAG AAA"],
    createdAt: "2026-12-06T09:15:00.000Z",
    pulseVotes: {
      "Visual Diagrams": 37,
      "Step-by-Step Text": 45,
      "Quick Self-Check": 29,
    },
    blocks: [
      {
        id: "blk-stem-1",
        kind: "narrative",
        heading: "Cognitive Load Guardrails",
        body: "Readable spacing mode widens line-height and letter tracking while muting decorative motion so learners stay anchored on core concepts.",
      },
      {
        id: "blk-stem-2",
        kind: "telemetry",
        heading: "Retention & Completion Lift",
        body: "Measured improvement when learners can toggle high-contrast focus mode mid-session.",
        metricLabel: "Completion Rate",
        metricValue: "94.6%",
      },
      {
        id: "blk-stem-3",
        kind: "pulse",
        heading: "Preferred Learning Format",
        body: "Tell the module which explanation modality helps you lock in concepts fastest.",
        pollQuestion: "How do you prefer to explore complex systems?",
        pollOptions: ["Visual Diagrams", "Step-by-Step Text", "Quick Self-Check"],
      },
    ],
  },
  {
    id: "exp-zero-friction-commerce",
    title: "Zero-Friction Accessible Checkout Flow",
    summary:
      "Post-interaction form validation, native autofill semantics, and screen-reader error summaries engineered to eliminate checkout abandonment.",
    category: "Zero-Friction Commerce",
    author: "Meera Kulkarni",
    targetAudience: "Digital Commerce Buyers",
    estimatedLoadMs: 340,
    accessibilityLevel: "AA",
    tags: ["Checkout", "Autofill", "Validation"],
    createdAt: "2026-12-06T09:30:00.000Z",
    pulseVotes: {
      "Instant Autofill": 54,
      "Clear Error Hints": 48,
      "One-Screen Review": 33,
    },
    blocks: [
      {
        id: "blk-comm-1",
        kind: "narrative",
        heading: "Validate After Interaction, Never Mid-Keystroke",
        body: "Inputs stay calm while typing and surface clear, actionable remediation only after blur or submit—syncing aria-invalid and polite announcements.",
      },
      {
        id: "blk-comm-2",
        kind: "telemetry",
        heading: "Checkout Error Recovery",
        body: "Single-click focus routing to invalid fields cuts abandonment across mobile keyboards.",
        metricLabel: "Form Success",
        metricValue: "98.2%",
      },
      {
        id: "blk-comm-3",
        kind: "cta",
        heading: "Verify Compliance & Security",
        body: "Run Zod schema enforcement and CSP header checks across every checkout payload.",
        actionLabel: "Inspect Security Posture",
      },
    ],
  },
  {
    id: "exp-civic-transit",
    title: "Pune Smart Transit Companion",
    summary:
      "Ultra-lightweight civic transit experience built for harsh sunlight contrast, one-handed 360px thumb reachability, and offline resilience.",
    category: "Civic & Accessibility",
    author: "Rohan Joshi",
    targetAudience: "Daily Urban Commuters",
    estimatedLoadMs: 290,
    accessibilityLevel: "AAA",
    tags: ["Civic Tech", "Mobile-First", "Offline"],
    createdAt: "2026-12-06T09:45:00.000Z",
    pulseVotes: {
      "High-Sun Contrast": 61,
      "48px Tap Targets": 49,
      "Low-Data Mode": 38,
    },
    blocks: [
      {
        id: "blk-civic-1",
        kind: "narrative",
        heading: "Built for Real-World Environments",
        body: "Sunlight glare and one-handed commutes demand 7:1 contrast tokens, 48px touch targets, and sub-30KB payloads.",
      },
      {
        id: "blk-civic-2",
        kind: "telemetry",
        heading: "Edge Payload Efficiency",
        body: "Minimal JavaScript footprint preserves battery life and loads reliably on congested transit networks.",
        metricLabel: "Route Payload",
        metricValue: "18.4 KB",
      },
      {
        id: "blk-civic-3",
        kind: "pulse",
        heading: "Commuter Priority Vote",
        body: "Vote on which adaptive upgrade helps most during peak hours.",
        pollQuestion: "What makes a civic mobile app genuinely usable outdoors?",
        pollOptions: ["High-Sun Contrast", "48px Tap Targets", "Low-Data Mode"],
      },
    ],
  },
];

// Ephemeral in-memory store for serverless/local runtime demo persistence
let experienceStore: ExperienceBlueprint[] = structuredClone(INITIAL_BLUEPRINTS);
let feedbackStore: PulseFeedbackEntry[] = [
  {
    id: "fb-initial-1",
    experienceId: "exp-spatial-launch",
    authorName: "Ananya Verma",
    rating: 5,
    selectedOption: "Adaptive Contrast",
    comment:
      "Switching to High Contrast AAA immediately sharpened every interactive boundary without breaking layout flow.",
    createdAt: "2026-12-06T10:05:00.000Z",
  },
];

export function listBlueprints(query?: string, category?: string): ExperienceBlueprint[] {
  const normalizedQuery = (query ?? "").trim().toLowerCase();
  const normalizedCategory = category ?? "All";

  return experienceStore.filter((item) => {
    const matchesCategory = normalizedCategory === "All" || item.category === normalizedCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const haystack = [item.title, item.summary, item.author, item.targetAudience, ...item.tags]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function getBlueprintById(id: string): ExperienceBlueprint | undefined {
  return experienceStore.find((item) => item.id === id);
}

export function addBlueprint(blueprint: ExperienceBlueprint): ExperienceBlueprint {
  experienceStore = [blueprint, ...experienceStore].slice(0, 30);
  return blueprint;
}

export function listFeedback(experienceId?: string): PulseFeedbackEntry[] {
  if (!experienceId) return [...feedbackStore];
  return feedbackStore.filter((entry) => entry.experienceId === experienceId);
}

export function addFeedbackAndVote(entry: PulseFeedbackEntry): {
  feedback: PulseFeedbackEntry;
  updatedVotes: Record<string, number> | null;
} {
  feedbackStore = [entry, ...feedbackStore].slice(0, 50);

  let updatedVotes: Record<string, number> | null = null;
  if (entry.selectedOption) {
    experienceStore = experienceStore.map((bp) => {
      if (bp.id !== entry.experienceId) return bp;
      const nextVotes = {
        ...bp.pulseVotes,
        [entry.selectedOption as string]: (bp.pulseVotes[entry.selectedOption as string] ?? 0) + 1,
      };
      updatedVotes = nextVotes;
      return { ...bp, pulseVotes: nextVotes };
    });
  }

  return { feedback: entry, updatedVotes };
}

export function resetDemoStores(): void {
  experienceStore = structuredClone(INITIAL_BLUEPRINTS);
  feedbackStore = [
    {
      id: "fb-initial-1",
      experienceId: "exp-spatial-launch",
      authorName: "Ananya Verma",
      rating: 5,
      selectedOption: "Adaptive Contrast",
      comment:
        "Switching to High Contrast AAA immediately sharpened every interactive boundary without breaking layout flow.",
      createdAt: "2026-12-06T10:05:00.000Z",
    },
  ];
}
