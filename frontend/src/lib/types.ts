// Types mirroring the backend API contract (backend/app/schemas.py).

export type Species = "dog" | "cat";

export interface BreedPrediction {
  breed: string;
  display_name: string;
  confidence: number; // 0-1
}

export interface PurebredEstimate {
  label: string; // "Purebred" | "Likely Mixed Breed"
  is_purebred: boolean;
  confidence: number; // 0-1 (estimated probability of purebred)
}

export interface BreedFacts {
  origin?: string | null;
  size?: string | null;
  lifespan?: string | null;
  temperament?: string | null;
  coat?: string | null;
  eye_color?: string | null;
}

export interface HealthProfile {
  breed: string;
  display_name: string;
  conditions: string[];
  screenings: string[];
  care: string[];
  breed_facts?: BreedFacts | null;
  needs_review: boolean;
  disclaimer: string;
}

export interface PredictResponse {
  species: Species;
  predictions: BreedPrediction[];
  top_confidence: number;
  low_confidence: boolean;
  purebred_estimate: PurebredEstimate;
  health: HealthProfile[];
  disclaimer: string;
}
