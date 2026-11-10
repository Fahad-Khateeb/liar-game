// backend/src/models/Analysis.ts

// LinguisticFeatures
export interface LinguisticFeatures {
  pronouns: { first_person: number; second_person: number; third_person: number; it_pronouns: number; demonstrative_pronouns: number; demonstratives: number };
  verb_forms: { past_tense: number; past_verbs: number; present_tense: number; present_verbs: number; present_participle: number; infinitive: number; gerund: number; to_infinitives: number; modal: number; be_have_main: number };
  passive_voice: { passive: number; agentless_passive: number; passive_agentless: number };
  subordination: { that_clause: number; wh_clause: number; object_subordination: number; subject_subordination: number; gerund_subordination: number; infinitive_subordination: number; that_object: number; that_subject: number; that_verb_comp: number; that_clauses: number; wh_object: number; wh_subject: number };
  stance_markers: { hedges: number; emphatics: number; certainty: number; possibility_modals: number; downtoners: number; conditionals: number; causative: number; concessive: number; stance_markers: number; stance_adverbials: number; stance_markers_in: number; predictive_modals: number; persuasives: number; suasive_verbs: number };
  discourse_markers: { coordination: number; sentence_connectors: number; adverbials: number; contractions: number; infinitive_phrases: number; demonstratives: number; conjunctions: number; coordinating_conj: number; subordinating_conj: number; phrasal_coordination: number; infinitive_phrases_in: number; prepositional_phrases: number };
  nominalization: { nouns: number; nominalized_verbs: number; nominalizations: number; proper_nouns: number; prepositions: number };
  lexical: { nouns: number; adjectives: number; adverbs: number; prepositions: number; prepositional_phrases: number; proper_nouns: number; articles: number; determiners: number; numbers: number; capitalization: number; interjections: number };
  other: { quantifiers: number; question_pronouns: number; amplifiers: number; not_negation: number; existential_there: number; private_verbs: number; public_verbs: number; seem_appear: number; perception_verbs: number; synonymous: number; time_adverbials: number; place_adverbials: number; predictive_adjectives: number; attributive_adjectives: number; compound_adjectives: number; superlative_adjectives: number; wh_questions: number; wh_words: number; questions: number; quotations: number; exclamations: number; subjunctive: number };
  social_digital: { emojis: number; emotional_language: number; hashtags: number; urls: number; laughter: number; indefinite: number; accusative: number; x_other: number; production: number; capitalization: number };
  raw_features: { [key: string]: number };
}

export interface LinguisticSummary {
  active_features_count: number;
  total_features: number;
  feature_density: number;
  raw_features: { [key: string]: number };
}

// CriticalThinking
export interface CriticalThinkingData {
  entailment_score: number;
  contradiction_score: number;
  neutral_score: number;
  analysis_time?: number;
}

// SocialEmotional
export interface EmotionPerMessage {
  text: string;
  char_count: number;
  emotions: { [key: string]: number };
  dominant_emotion: string;
  dominant_score: number;
}

export interface EmotionAggregate {
  emotions: { [key: string]: number };
  dominant_emotion: string;
  dominant_score: number;
}

export interface SocialEmotionalData {
  per_message: EmotionPerMessage[];
  count: number;
  average: EmotionAggregate;
  weighted_average: EmotionAggregate;
}