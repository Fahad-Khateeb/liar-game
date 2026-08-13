// backend/src/controllers/analysis/analysisFeatureMapper.ts
import { getNestedFeature } from './analysisHelpers';

 // Feature mapping configuration
 // Defines all 96 features organized by category
const FEATURE_MAP = {
  pronouns: [
      'first_person',
      'second_person',
      'third_person',
      'it_pronouns',
      'demonstrative_pronouns',
      'demonstratives'
  ],
  verb_forms: [
        'past_tense',
        'past_verbs',
        'present_tense',
        'present_verbs',
        'present_participle',
        'infinitive',
        'gerund',
        'to_infinitives',
        'modal',
        'be_have_main'
  ],
  passive_voice: [
        'passive',
        'agentless_passive',
        'passive_agentless'
  ],
  subordination: [
        'that_clause',
        'wh_clause',
        'object_subordination',
        'subject_subordination',
        'gerund_subordination',
        'infinitive_subordination',
        'that_object',
        'that_subject',
        'that_verb_comp',
        'that_clauses',
        'wh_object',
        'wh_subject'
  ],
  stance_markers: [
        'hedges',
        'emphatics',
        'certainty',
        'possibility_modals',
        'downtoners',
        'conditionals',
        'causative',
        'concessive',
        'stance_markers',
        'stance_adverbials',
        'stance_markers_in',
        'predictive_modals',
        'persuasives',
        'suasive_verbs'
  ],
  discourse_markers: [
        'coordination',
        'sentence_connectors',
        'adverbials',
        'contractions',
        'infinitive_phrases',
        'demonstratives',
        'conjunctions',
        'coordinating_conj',
        'subordinating_conj',
        'phrasal_coordination',
        'infinitive_phrases_in',
        'prepositional_phrases'
  ],
  nominalization: [
        'nouns',
        'nominalized_verbs',
        'nominalizations',
        'proper_nouns',
        'prepositions'
  ],
  lexical: [
        'nouns',
        'adjectives',
        'adverbs',
        'prepositions',
        'prepositional_phrases',
        'proper_nouns',
        'articles',
        'determiners',
        'numbers',
        'capitalization',
        'interjections'
  ],
  other: [
        'quantifiers',
        'question_pronouns',
        'amplifiers',
        'not_negation',
        'existential_there',
        'private_verbs',
        'public_verbs',
        'seem_appear',
        'perception_verbs',
        'synonymous',
        'time_adverbials',
        'place_adverbials',
        'predictive_adjectives',
        'attributive_adjectives',
        'compound_adjectives',
        'superlative_adjectives',
        'wh_questions',
        'wh_words',
        'questions',
        'quotations',
        'exclamations',
        'subjunctive'
  ],
  social_digital: [
        'emojis',
        'emotional_language',
        'hashtags',
        'urls',
        'laughter',
        'indefinite',
        'accusative',
        'x_other',
        'production',
        'capitalization'
  ]
};

 // Map NeuroBiber features to the nested structure expected by the app
export const mapFeatures = (neuroData: any) => {
  if (!neuroData || !neuroData.features) {
      return getEmptyFeatures();
  }  
  const result: any = {};  
  // Build the features object dynamically from the map
  for (const [category, fields] of Object.entries(FEATURE_MAP)) {
      result[category] = {};
      for (const field of fields) {
          result[category][field] = getNestedFeature(
              neuroData.features,
              `${category}.${field}`
          );
      }
  }  
  // Add raw features
  result.raw_features = neuroData.features?.raw_features || {};  
  // ✅ DEBUG: Log first few values (FIXED - no undefined 'value' variable)
  console.log('\n📊 Mapped feature values:');
  console.log(`   first_person: ${result.pronouns?.first_person}`);
  console.log(`   second_person: ${result.pronouns?.second_person}`);
  console.log(`   third_person: ${result.pronouns?.third_person}`);
  console.log(`   emphatics: ${result.stance_markers?.emphatics}`);
  console.log(`   hedges: ${result.stance_markers?.hedges}`);
  console.log(`   passive: ${result.passive_voice?.passive}`);
  console.log(`   past_tense: ${result.verb_forms?.past_tense}`);
  console.log('====================================\n');

  return result;
};

 // Get empty features structure (all zeros)
export const getEmptyFeatures = () => {
    const result: any = {};

    for (const [category, fields] of Object.entries(FEATURE_MAP)) {
        result[category] = {};
        for (const field of fields) {
            result[category][field] = 0;
        }
    }

    result.raw_features = {};
    return result;
};