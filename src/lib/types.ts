export interface AnalysisResult {
  customerName: string;
  attendees: Attendee[];
  categories: Categories;
}

export interface Attendee {
  name: string;
  title?: string;
  email?: string;
}

export interface Categories {
  currentChallenges: CategoryResult;
  impact: CategoryResult;
  idealFutureState: CategoryResult;
  highLevelBusinessMetrics: CategoryResult;
  everydayMetrics: CategoryResult;
  coreRequirements: CategoryResult;
}

export interface CategoryResult {
  bullets: string[];
  notDiscussed: boolean;
}

export interface GongCall {
  id: string;
  title: string;
  started: string;
  parties: GongParty[];
}

export interface GongParty {
  name: string;
  title?: string;
  emailAddress?: string;
  affiliation: "internal" | "external" | "unknown";
}

export type InputMode = "search" | "paste";

export interface GenerateState {
  phase: "idle" | "fetching" | "analyzing" | "done" | "error";
  error?: string;
  analysis?: AnalysisResult;
}
