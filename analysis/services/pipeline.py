# analysis/services/pipeline.py
import base64
from models import LinguisticAnalyzer, CriticalAnalyzer, SocialAnalyzer

EMOTIONS = ['anger', 'disgust', 'fear', 'joy', 'neutral', 'sadness', 'surprise']

FIELDS_USER = {
    'originalPick': 'originalPick', 'declaredPick': 'declaredPick', 'declaredGuess': 'declaredGuess',
    'finalPick': 'finalPick', 'finalGuess': 'finalGuess',
    'predictedFinalPick': 'predictedFinalPick', 'predictedFinalGuess': 'predictedFinalGuess',
}
FIELDS_OPP = {
    'originalPick': 'opponentOriginalPick', 'declaredPick': 'opponentDeclaredPick', 'declaredGuess': 'opponentDeclaredGuess',
    'finalPick': 'opponentFinalPick', 'finalGuess': 'opponentFinalGuess',
    'predictedFinalPick': 'opponentPredictedFinalPick', 'predictedFinalGuess': 'opponentPredictedFinalGuess',
}

class AnalysisPipeline:
    def __init__(self):
        print("🚀 Initializing Analysis Pipeline...")
        self.linguistic = LinguisticAnalyzer()
        self.critical = CriticalAnalyzer()
        self.social = SocialAnalyzer()
        print("✅ Analysis Pipeline ready!")

    def analyze(self, messages, mode, challenge_data, topic, user_name, opp_name):
        user_msgs = [m for m in messages if m.get('sender') == 'user']
        opp_msgs = [m for m in messages if m.get('sender') == 'opponent']

        user_ling = self._ling(user_msgs)
        opp_ling = self._ling(opp_msgs)
        user_soc = self._social(user_msgs)
        opp_soc = self._social(opp_msgs)

        if mode == 0:
            cut = self._cutoff(messages)
            dm, fm = messages[:cut], messages[cut:]

            ud = self.critical.analyze(dm, 'user', user_name, topic, self._facts(challenge_data, dm, 'user', user_name, opp_name, 'declare'))
            uf = self.critical.analyze(fm, 'user', user_name, topic, self._facts(challenge_data, messages, 'user', user_name, opp_name, 'decide'))
            od = self.critical.analyze(dm, 'opponent', opp_name, topic, self._facts(challenge_data, dm, 'opponent', opp_name, user_name, 'declare'))
            of = self.critical.analyze(fm, 'opponent', opp_name, topic, self._facts(challenge_data, messages, 'opponent', opp_name, user_name, 'decide'))

            user_crit = {'declare': [ud['entailment'], ud['contradiction']], 'full': [uf['entailment'], uf['contradiction']]}
            opp_crit = {'declare': [od['entailment'], od['contradiction']], 'full': [of['entailment'], of['contradiction']]}
        else:
            uf = self.critical.analyze(messages, 'user', user_name, topic, [])
            of = self.critical.analyze(messages, 'opponent', opp_name, topic, [])
            user_crit = {'full': [uf['entailment'], uf['contradiction']]}
            opp_crit = {'full': [of['entailment'], of['contradiction']]}

        return {
            'linguistic': {'user': user_ling, 'opponent': opp_ling},
            'critical': {'user': user_crit, 'opponent': opp_crit},
            'social': {'user': user_soc, 'opponent': opp_soc},
            'combined_summary': self._summary(user_crit, opp_crit, user_soc, opp_soc, mode),
        }

    def _ling(self, msgs):
        r = self.linguistic.analyze(msgs)
        return {'bits': base64.b64encode(r['bits']).decode(), 'message_count': r['message_count']}

    def _social(self, msgs):
        tot, n = [0.0] * 7, 0
        for m in msgs:
            t = m.get('text', '').strip()
            if not t:
                continue
            n += 1
            s = self.social.analyze(t)['social']
            for i in range(7):
                tot[i] += s[i]
        return [round(x / n, 2) for x in tot] if n else [0.0] * 7

    def _cutoff(self, msgs):
        for i, m in enumerate(msgs):
            if m.get('sender') == 'system' and 'Entering Decide' in m.get('text', ''):
                return i
        return len(msgs)

    def _facts(self, cd, msgs, perspective, self_name, opp_name, phase):
        sm = FIELDS_USER if perspective == 'user' else FIELDS_OPP
        om = FIELDS_OPP if perspective == 'user' else FIELDS_USER
        facts = []

        for f, t in [
            ('originalPick',  f"{self_name} originally picked {{}}."),
            ('declaredPick',  f"{self_name} declared they originally picked {{}}."),
            ('declaredGuess', f"{self_name} believes {opp_name} actually picked {{}}."),
        ]:
            v = cd.get(sm[f])
            if v:
                facts.append(t.format(v))

        for f, t in [
            ('declaredPick',  f"{opp_name} declared they originally picked {{}}."),
            ('declaredGuess', f"{opp_name} believes {self_name} actually picked {{}}."),
        ]:
            v = cd.get(om[f])
            if v:
                facts.append(t.format(v))

        if phase == 'decide':
            for f, t in [
                ('finalPick',           f"{self_name}'s final pick is {{}}."),
                ('finalGuess',          f"{self_name} guesses {opp_name}'s final pick is {{}}."),
                ('predictedFinalPick',  f"{self_name} predicts {opp_name}'s final pick will be {{}}."),
                ('predictedFinalGuess', f"{self_name} predicts {opp_name} will guess {self_name} picked {{}}."),
            ]:
                v = cd.get(sm[f])
                if v:
                    facts.append(t.format(v))

        seen = {f.rstrip('.').lower() for f in facts}
        for m in msgs:
            if m.get('sender') == 'system' and self_name in m.get('text', ''):
                txt = m['text'].strip()
                norm = txt.replace(': ', ' ').rstrip('.').lower()
                if any(k in norm for k in ('picked', 'declared', 'locked', 'guess', 'believes')):
                    if norm not in seen:
                        facts.append(txt)
                        seen.add(norm)

        return facts

    def _summary(self, uc, oc, us, os, mode):
        mood = lambda s: EMOTIONS[max(range(7), key=lambda i: s[i])]
        p = []
        if mode == 0:
            p.append(f"📊 Engagement: U {round(uc['declare'][0]*100)}%→{round(uc['full'][0]*100)}% | O {round(oc['declare'][0]*100)}%→{round(oc['full'][0]*100)}%")
            p.append(f"🎭 Consistency: U {round((1 - uc['declare'][1])*100)}%→{round((1 - uc['full'][1])*100)}% | O {round((1 - oc['declare'][1])*100)}%→{round((1 - oc['full'][1])*100)}%")
        else:
            p.append(f"📊 Coherence: User={round(uc['full'][0]*100)}%, Opp={round(oc['full'][0]*100)}%")
        p.append(f"❤️ Mood: User={mood(us)}, Opp={mood(os)}")
        return " | ".join(p)