export type AdaptiveTheme = "system" | "light" | "dark";
export type ContrastMode = "standard" | "high";
export type MotionMode = "system" | "reduced";
export type TypographyMode = "standard" | "readable";
export type ViewportMode = "desktop" | "tablet" | "mobile";

export interface AdaptivePreferences {
  theme: AdaptiveTheme;
  contrast: ContrastMode;
  motion: MotionMode;
  typography: TypographyMode;
  viewport: ViewportMode;
}

export type ExperienceCategory =
  "Spatial Web" | "Adaptive Learning" | "Zero-Friction Commerce" | "Civic & Accessibility";

export type BlockKind = "narrative" | "telemetry" | "pulse" | "cta";

export interface ExperienceBlock {
  id: string;
  kind: BlockKind;
  heading: string;
  body: string;
  metricLabel?: string;
  metricValue?: string;
  actionLabel?: string;
  pollQuestion?: string;
  pollOptions?: string[];
}

export interface ExperienceBlueprint {
  id: string;
  title: string;
  summary: string;
  category: ExperienceCategory;
  author: string;
  targetAudience: string;
  estimatedLoadMs: number;
  accessibilityLevel: "AA" | "AAA";
  tags: string[];
  blocks: ExperienceBlock[];
  pulseVotes: Record<string, number>;
  createdAt: string;
}

export interface ReadinessCheck {
  id: string;
  pillar: "Accessibility" | "Performance" | "Security";
  label: string;
  passed: boolean;
  detail: string;
}

export interface ReadinessReport {
  accessibilityScore: number;
  contrastRating: "AA" | "AAA";
  performanceScore: number;
  estimatedKb: number;
  securityScore: number;
  overallScore: number;
  checks: ReadinessCheck[];
}

export interface PulseFeedbackEntry {
  id: string;
  experienceId: string;
  authorName: string;
  rating: number;
  selectedOption?: string;
  comment: string;
  createdAt: string;
}

export type AsyncStatus = "idle" | "loading" | "success" | "error";
