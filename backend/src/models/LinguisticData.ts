// backend/src/models/LinguisticData.ts
import { Schema } from 'mongoose';

// 1. LINGUISTIC FEATURES - FULL 96 NEUROBIBER FEATURES
export interface ILinguisticFeatures {
  pronouns: {
    first_person: number;
    second_person: number;
    third_person: number;
    it_pronouns: number;
    demonstrative_pronouns: number;
    demonstratives: number;
  };
  verb_forms: {
    past_tense: number;
    past_verbs: number;
    present_tense: number;
    present_verbs: number;
    present_participle: number;
    infinitive: number;
    gerund: number;
    to_infinitives: number;
    modal: number;
    be_have_main: number;
  };
  passive_voice: {
    passive: number;
    agentless_passive: number;
    passive_agentless: number;
  };
  subordination: {
    that_clause: number;
    wh_clause: number;
    object_subordination: number;
    subject_subordination: number;
    gerund_subordination: number;
    infinitive_subordination: number;
    that_object: number;
    that_subject: number;
    that_verb_comp: number;
    that_clauses: number;
    wh_object: number;
    wh_subject: number;
  };
  stance_markers: {
    hedges: number;
    emphatics: number;
    certainty: number;
    possibility_modals: number;
    downtoners: number;
    conditionals: number;
    causative: number;
    concessive: number;
    stance_markers: number;
    stance_adverbials: number;
    stance_markers_in: number;
    predictive_modals: number;
    persuasives: number;
    suasive_verbs: number;
  };
  discourse_markers: {
    coordination: number;
    sentence_connectors: number;
    adverbials: number;
    contractions: number;
    infinitive_phrases: number;
    demonstratives: number;
    conjunctions: number;
    coordinating_conj: number;
    subordinating_conj: number;
    phrasal_coordination: number;
    infinitive_phrases_in: number;
    prepositional_phrases: number;
  };
  nominalization: {
    nouns: number;
    nominalized_verbs: number;
    nominalizations: number;
    proper_nouns: number;
    prepositions: number;
  };
  lexical: {
    nouns: number;
    adjectives: number;
    adverbs: number;
    prepositions: number;
    prepositional_phrases: number;
    proper_nouns: number;
    articles: number;
    determiners: number;
    numbers: number;
    capitalization: number;
    interjections: number;
  };
  other: {
    quantifiers: number;
    question_pronouns: number;
    amplifiers: number;
    not_negation: number;
    existential_there: number;
    private_verbs: number;
    public_verbs: number;
    seem_appear: number;
    perception_verbs: number;
    synonymous: number;
    time_adverbials: number;
    place_adverbials: number;
    predictive_adjectives: number;
    attributive_adjectives: number;
    compound_adjectives: number;
    superlative_adjectives: number;
    wh_questions: number;
    wh_words: number;
    questions: number;
    quotations: number;
    exclamations: number;
    subjunctive: number;
  };
  social_digital: {
    emojis: number;
    emotional_language: number;
    hashtags: number;
    urls: number;
    laughter: number;
    indefinite: number;
    accusative: number;
    x_other: number;
    production: number;
    capitalization: number;
  };
  raw_features: { [key: string]: number };
}

// 2. LINGUISTIC SUMMARY
export interface ILinguisticSummary {
  active_features_count: number;
  total_features: number;
  feature_density: number;
  raw_features: { [key: string]: number };
}

// 3. MONGOOSE SCHEMAS
export const LinguisticFeaturesSchema = new Schema({
  pronouns: {
    first_person: { type: Number, default: 0 },
    second_person: { type: Number, default: 0 },
    third_person: { type: Number, default: 0 },
    it_pronouns: { type: Number, default: 0 },
    demonstrative_pronouns: { type: Number, default: 0 },
    demonstratives: { type: Number, default: 0 }
  },
  verb_forms: {
    past_tense: { type: Number, default: 0 },
    past_verbs: { type: Number, default: 0 },
    present_tense: { type: Number, default: 0 },
    present_verbs: { type: Number, default: 0 },
    present_participle: { type: Number, default: 0 },
    infinitive: { type: Number, default: 0 },
    gerund: { type: Number, default: 0 },
    to_infinitives: { type: Number, default: 0 },
    modal: { type: Number, default: 0 },
    be_have_main: { type: Number, default: 0 }
  },
  passive_voice: {
    passive: { type: Number, default: 0 },
    agentless_passive: { type: Number, default: 0 },
    passive_agentless: { type: Number, default: 0 }
  },
  subordination: {
    that_clause: { type: Number, default: 0 },
    wh_clause: { type: Number, default: 0 },
    object_subordination: { type: Number, default: 0 },
    subject_subordination: { type: Number, default: 0 },
    gerund_subordination: { type: Number, default: 0 },
    infinitive_subordination: { type: Number, default: 0 },
    that_object: { type: Number, default: 0 },
    that_subject: { type: Number, default: 0 },
    that_verb_comp: { type: Number, default: 0 },
    that_clauses: { type: Number, default: 0 },
    wh_object: { type: Number, default: 0 },
    wh_subject: { type: Number, default: 0 }
  },
  stance_markers: {
    hedges: { type: Number, default: 0 },
    emphatics: { type: Number, default: 0 },
    certainty: { type: Number, default: 0 },
    possibility_modals: { type: Number, default: 0 },
    downtoners: { type: Number, default: 0 },
    conditionals: { type: Number, default: 0 },
    causative: { type: Number, default: 0 },
    concessive: { type: Number, default: 0 },
    stance_markers: { type: Number, default: 0 },
    stance_adverbials: { type: Number, default: 0 },
    stance_markers_in: { type: Number, default: 0 },
    predictive_modals: { type: Number, default: 0 },
    persuasives: { type: Number, default: 0 },
    suasive_verbs: { type: Number, default: 0 }
  },
  discourse_markers: {
    coordination: { type: Number, default: 0 },
    sentence_connectors: { type: Number, default: 0 },
    adverbials: { type: Number, default: 0 },
    contractions: { type: Number, default: 0 },
    infinitive_phrases: { type: Number, default: 0 },
    demonstratives: { type: Number, default: 0 },
    conjunctions: { type: Number, default: 0 },
    coordinating_conj: { type: Number, default: 0 },
    subordinating_conj: { type: Number, default: 0 },
    phrasal_coordination: { type: Number, default: 0 },
    infinitive_phrases_in: { type: Number, default: 0 },
    prepositional_phrases: { type: Number, default: 0 }
  },
  nominalization: {
    nouns: { type: Number, default: 0 },
    nominalized_verbs: { type: Number, default: 0 },
    nominalizations: { type: Number, default: 0 },
    proper_nouns: { type: Number, default: 0 },
    prepositions: { type: Number, default: 0 }
  },
  lexical: {
    nouns: { type: Number, default: 0 },
    adjectives: { type: Number, default: 0 },
    adverbs: { type: Number, default: 0 },
    prepositions: { type: Number, default: 0 },
    prepositional_phrases: { type: Number, default: 0 },
    proper_nouns: { type: Number, default: 0 },
    articles: { type: Number, default: 0 },
    determiners: { type: Number, default: 0 },
    numbers: { type: Number, default: 0 },
    capitalization: { type: Number, default: 0 },
    interjections: { type: Number, default: 0 },
  },
  other: {
    quantifiers: { type: Number, default: 0 },
    question_pronouns: { type: Number, default: 0 },
    amplifiers: { type: Number, default: 0 },
    not_negation: { type: Number, default: 0 },
    existential_there: { type: Number, default: 0 },
    private_verbs: { type: Number, default: 0 },
    public_verbs: { type: Number, default: 0 },
    seem_appear: { type: Number, default: 0 },
    perception_verbs: { type: Number, default: 0 },
    synonymous: { type: Number, default: 0 },
    time_adverbials: { type: Number, default: 0 },
    place_adverbials: { type: Number, default: 0 },
    predictive_adjectives: { type: Number, default: 0 },
    attributive_adjectives: { type: Number, default: 0 },
    compound_adjectives: { type: Number, default: 0 },
    superlative_adjectives: { type: Number, default: 0 },
    wh_questions: { type: Number, default: 0 },
    wh_words: { type: Number, default: 0 },
    questions: { type: Number, default: 0 },
    quotations: { type: Number, default: 0 },
    exclamations: { type: Number, default: 0 },
    subjunctive: { type: Number, default: 0 }
  },
  social_digital: {
    emojis: { type: Number, default: 0 },
    emotional_language: { type: Number, default: 0 },
    hashtags: { type: Number, default: 0 },
    urls: { type: Number, default: 0 },
    laughter: { type: Number, default: 0 },
    indefinite: { type: Number, default: 0 },
    accusative: { type: Number, default: 0 },
    x_other: { type: Number, default: 0 },
    production: { type: Number, default: 0 },
    capitalization: { type: Number, default: 0 }
  },
  raw_features: { type: Schema.Types.Mixed, default: {} }
});

export const LinguisticSummarySchema = new Schema({
  active_features_count: { type: Number, default: 0 },
  total_features: { type: Number, default: 0 },
  feature_density: { type: Number, default: 0 },
  raw_features: { type: Schema.Types.Mixed, default: {} }
}, { _id: false });

// Opponent uses the same schemas
export const OpponentFeaturesSchema = LinguisticFeaturesSchema;
export const OpponentSummarySchema = LinguisticSummarySchema;