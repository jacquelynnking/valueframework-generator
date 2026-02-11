export const CATEGORY_CONFIG = [
  {
    key: "currentChallenges" as const,
    label: "Current Challenges",
    description: "Pain points and problems described by the prospect",
    color: "#7C3AED",
  },
  {
    key: "impact" as const,
    label: "Impact",
    description: "Business impact of those challenges",
    color: "#DB2777",
  },
  {
    key: "idealFutureState" as const,
    label: "Ideal Future State",
    description: "What success looks like for the prospect",
    color: "#2563EB",
  },
  {
    key: "highLevelBusinessMetrics" as const,
    label: "High-Level Business Metrics",
    description: "Revenue, satisfaction, time-to-market metrics",
    color: "#059669",
  },
  {
    key: "everydayMetrics" as const,
    label: "Everyday Metrics",
    description: "MTTR, deploy frequency, error rates",
    color: "#D97706",
  },
  {
    key: "coreRequirements" as const,
    label: "Core Requirements",
    description: "Technical must-haves for saying yes",
    color: "#DC2626",
  },
] as const;

export const BRAND = {
  purple: "#362D59",
  violet: "#7C3AED",
  pink: "#E1567C",
  darkBg: "#1F1535",
  lightBg: "#F8F7FC",
};
