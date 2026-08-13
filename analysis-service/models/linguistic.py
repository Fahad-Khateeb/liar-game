# analysis-service/models/linguistic.py
import torch
import numpy as np
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from config import config

class LinguisticAnalyzer:
    """NeuroBiber: 96 linguistic features (binary)"""
    
    FEATURE_NAMES = [
        'BIN_QUAN', 'BIN_QUPR', 'BIN_AMP', 'BIN_PASS', 'BIN_XX0', 'BIN_JJ', 'BIN_BEMA', 'BIN_CAUS',
        'BIN_CONC', 'BIN_COND', 'BIN_CONJ', 'BIN_CONT', 'BIN_DPAR', 'BIN_DWNT', 'BIN_EX', 'BIN_FPP1',
        'BIN_GER', 'BIN_RB', 'BIN_PIN', 'BIN_INPR', 'BIN_TO', 'BIN_NEMD', 'BIN_OSUB', 'BIN_PASTP',
        'BIN_VBD', 'BIN_PHC', 'BIN_PIRE', 'BIN_PLACE', 'BIN_POMD', 'BIN_PRMD', 'BIN_WZPRES', 'BIN_VPRT',
        'BIN_PRIV', 'BIN_PIT', 'BIN_PUBV', 'BIN_SPP2', 'BIN_SMP', 'BIN_SERE', 'BIN_STPR', 'BIN_SUAV',
        'BIN_SYNE', 'BIN_TPP3', 'BIN_TIME', 'BIN_NOMZ', 'BIN_BYPA', 'BIN_PRED', 'BIN_TOBJ', 'BIN_TSUB',
        'BIN_THVC', 'BIN_NN', 'BIN_DEMP', 'BIN_DEMO', 'BIN_WHQU', 'BIN_EMPH', 'BIN_HDG', 'BIN_WZPAST',
        'BIN_THAC', 'BIN_PEAS', 'BIN_ANDC', 'BIN_PRESP', 'BIN_PROD', 'BIN_SPAU', 'BIN_SPIN', 'BIN_THATD',
        'BIN_WHOBJ', 'BIN_WHSUB', 'BIN_WHCL', 'BIN_ART', 'BIN_AUXB', 'BIN_CAP', 'BIN_SCONJ', 'BIN_CCONJ',
        'BIN_DET', 'BIN_EMOJ', 'BIN_EMOT', 'BIN_EXCL', 'BIN_HASH', 'BIN_INF', 'BIN_UH', 'BIN_NUM',
        'BIN_LAUGH', 'BIN_PRP', 'BIN_PREP', 'BIN_NNP', 'BIN_QUES', 'BIN_QUOT', 'BIN_AT', 'BIN_SBJP',
        'BIN_URL', 'BIN_WH', 'BIN_INDA', 'BIN_ACCU', 'BIN_PGAS', 'BIN_CMADJ', 'BIN_SPADJ', 'BIN_X'
    ]
    
    def __init__(self):
        print(f"🧠 Loading Linguistic model from {config.NEUROBIBER_MODEL}...")
        self.tokenizer = AutoTokenizer.from_pretrained(config.NEUROBIBER_MODEL)
        self.model = AutoModelForSequenceClassification.from_pretrained(config.NEUROBIBER_MODEL)
        print("✅ Linguistic model loaded successfully!")
    
    def analyze(self, messages: list) -> dict:
        """Analyze messages and return features"""
        text = " ".join([msg.get('text', '') for msg in messages if msg.get('text')])
        
        if not text or not text.strip():
            return self._empty_result()
        
        features = self._extract_features(text)
        summary = self._generate_summary(features)
        
        return {
            'features': features,
            'summary': summary,
            'message_count': len(messages)
        }
    
    def _extract_features(self, text: str) -> dict:
        inputs = self.tokenizer(text, return_tensors="pt", truncation=True, max_length=config.MAX_TEXT_LENGTH)
        
        with torch.no_grad():
            outputs = self.model(**inputs)
        
        logits = outputs.logits.detach().numpy()[0]
        probs = 1 / (1 + np.exp(-logits))
        binary = (probs > 0.5).astype(int)
        
        flat = {name: int(binary[i]) for i, name in enumerate(self.FEATURE_NAMES)}
        
        return self._map_to_nested(flat)
    
    def _map_to_nested(self, flat: dict) -> dict:
        return {
            'pronouns': {
                'first_person': flat.get('BIN_FPP1', 0),
                'second_person': flat.get('BIN_SPP2', 0),
                'third_person': flat.get('BIN_TPP3', 0),
                'it_pronouns': flat.get('BIN_PIT', 0),
                'demonstrative_pronouns': flat.get('BIN_DEMP', 0),
                'demonstratives': flat.get('BIN_DEMO', 0),
            },
            'verb_forms': {
                'past_tense': flat.get('BIN_PASTP', 0),
                'past_verbs': flat.get('BIN_VBD', 0),
                'present_tense': flat.get('BIN_WZPRES', 0),
                'present_verbs': flat.get('BIN_VPRT', 0),
                'present_participle': flat.get('BIN_PRESP', 0),
                'infinitive': flat.get('BIN_INF', 0),
                'gerund': flat.get('BIN_GER', 0),
                'to_infinitives': flat.get('BIN_TO', 0),
                'modal': flat.get('BIN_POMD', 0),
                'be_have_main': flat.get('BIN_BEMA', 0),
            },
            'passive_voice': {
                'passive': flat.get('BIN_PASS', 0),
                'agentless_passive': flat.get('BIN_BYPA', 0),
                'passive_agentless': flat.get('BIN_PGAS', 0),
            },
            'subordination': {
                'that_clause': flat.get('BIN_THATD', 0),
                'wh_clause': flat.get('BIN_WHCL', 0),
                'object_subordination': flat.get('BIN_OSUB', 0),
                'subject_subordination': flat.get('BIN_TSUB', 0),
                'gerund_subordination': flat.get('BIN_GER', 0),
                'infinitive_subordination': flat.get('BIN_INF', 0),
                'that_object': flat.get('BIN_TOBJ', 0),
                'that_subject': flat.get('BIN_TSUB', 0),
                'that_verb_comp': flat.get('BIN_THVC', 0),
                'that_clauses': flat.get('BIN_THAC', 0),
                'wh_object': flat.get('BIN_WHOBJ', 0),
                'wh_subject': flat.get('BIN_WHSUB', 0),
            },
            'stance_markers': {
                'hedges': flat.get('BIN_HDG', 0),
                'emphatics': flat.get('BIN_EMPH', 0),
                'certainty': flat.get('BIN_QUPR', 0),
                'possibility_modals': flat.get('BIN_POMD', 0),
                'downtoners': flat.get('BIN_DWNT', 0),
                'conditionals': flat.get('BIN_COND', 0),
                'causative': flat.get('BIN_CAUS', 0),
                'concessive': flat.get('BIN_CONC', 0),
                'stance_markers': flat.get('BIN_STPR', 0),
                'stance_adverbials': flat.get('BIN_SPAU', 0),
                'stance_markers_in': flat.get('BIN_SPIN', 0),
                'predictive_modals': flat.get('BIN_PRMD', 0),
                'persuasives': flat.get('BIN_PEAS', 0),
                'suasive_verbs': flat.get('BIN_SUAV', 0),
            },
            'discourse_markers': {
                'coordination': flat.get('BIN_ANDC', 0),
                'sentence_connectors': flat.get('BIN_CONJ', 0),
                'adverbials': flat.get('BIN_SPAU', 0),
                'contractions': flat.get('BIN_CONT', 0),
                'infinitive_phrases': flat.get('BIN_INPR', 0),
                'demonstratives': flat.get('BIN_DPAR', 0),
                'conjunctions': flat.get('BIN_CONJ', 0),
                'coordinating_conj': flat.get('BIN_CCONJ', 0),
                'subordinating_conj': flat.get('BIN_SCONJ', 0),
                'phrasal_coordination': flat.get('BIN_PHC', 0),
                'infinitive_phrases_in': flat.get('BIN_INPR', 0),
                'prepositional_phrases': flat.get('BIN_PIN', 0),
            },
            'nominalization': {
                'nouns': flat.get('BIN_NN', 0),
                'nominalized_verbs': flat.get('BIN_NOMZ', 0),
                'nominalizations': flat.get('BIN_NEMD', 0),
                'proper_nouns': flat.get('BIN_NNP', 0),
                'prepositions': flat.get('BIN_PRP', 0),
            },
            'lexical': {
                'nouns': flat.get('BIN_NN', 0),
                'adjectives': flat.get('BIN_JJ', 0),
                'adverbs': flat.get('BIN_RB', 0),
                'prepositions': flat.get('BIN_PRP', 0),
                'prepositional_phrases': flat.get('BIN_PIN', 0),
                'proper_nouns': flat.get('BIN_NNP', 0),
                'articles': flat.get('BIN_ART', 0),
                'determiners': flat.get('BIN_DET', 0),
                'numbers': flat.get('BIN_NUM', 0),
                'capitalization': flat.get('BIN_CAP', 0),
                'interjections': flat.get('BIN_UH', 0),
            },
            'other': {
                'quantifiers': flat.get('BIN_QUAN', 0),
                'question_pronouns': flat.get('BIN_QUPR', 0),
                'amplifiers': flat.get('BIN_AMP', 0),
                'not_negation': flat.get('BIN_XX0', 0),
                'existential_there': flat.get('BIN_EX', 0),
                'private_verbs': flat.get('BIN_PRIV', 0),
                'public_verbs': flat.get('BIN_PUBV', 0),
                'seem_appear': flat.get('BIN_SMP', 0),
                'perception_verbs': flat.get('BIN_SERE', 0),
                'synonymous': flat.get('BIN_SYNE', 0),
                'time_adverbials': flat.get('BIN_TIME', 0),
                'place_adverbials': flat.get('BIN_PLACE', 0),
                'predictive_adjectives': flat.get('BIN_PRED', 0),
                'attributive_adjectives': flat.get('BIN_AT', 0),
                'compound_adjectives': flat.get('BIN_CMADJ', 0),
                'superlative_adjectives': flat.get('BIN_SPADJ', 0),
                'wh_questions': flat.get('BIN_WHQU', 0),
                'wh_words': flat.get('BIN_WH', 0),
                'questions': flat.get('BIN_QUES', 0),
                'quotations': flat.get('BIN_QUOT', 0),
                'exclamations': flat.get('BIN_EXCL', 0),
                'subjunctive': flat.get('BIN_SBJP', 0),
            },
            'social_digital': {
                'emojis': flat.get('BIN_EMOJ', 0),
                'emotional_language': flat.get('BIN_EMOT', 0),
                'hashtags': flat.get('BIN_HASH', 0),
                'urls': flat.get('BIN_URL', 0),
                'laughter': flat.get('BIN_LAUGH', 0),
                'indefinite': flat.get('BIN_INDA', 0),
                'accusative': flat.get('BIN_ACCU', 0),
                'x_other': flat.get('BIN_X', 0),
                'production': flat.get('BIN_PROD', 0),
                'capitalization': flat.get('BIN_CAP', 0),
            },
            'raw_features': flat
        }
    
    def _generate_summary(self, features: dict) -> dict:
        flat = features.get('raw_features', {})
        
        # Count active features
        active_count = sum(flat.values())
        total_features = len(flat)
        
        return {
            'active_features_count': active_count,
            'total_features': total_features,
            'feature_density': round(active_count / total_features, 2),
            'raw_features': flat
        }
    
    def _empty_result(self) -> dict:
        flat = {name: 0 for name in self.FEATURE_NAMES}
        return {
            'features': self._map_to_nested(flat),
            'summary': {
                'active_features_count': 0,
                'total_features': len(self.FEATURE_NAMES),
                'feature_density': 0.0,
                'raw_features': flat
            },
            'message_count': 0
        }