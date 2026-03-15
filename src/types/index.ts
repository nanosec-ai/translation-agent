export interface TranslateInput {
  text: string;
  source_language?: string;
  target_language: string;
  domain?: string;
}

export interface TranslateOutput {
  translated_text: string;
  source_language: string;
  target_language: string;
  terminology_notes: string[];
  confidence: "high" | "medium" | "low";
}
