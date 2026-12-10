# analysis/models/linguistic.py
import torch
import numpy as np
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from config import config

class LinguisticAnalyzer:
    """NeuroBiber: 96 binary features → 12 bytes (BSON binData)."""

    # FEATURE ORDER — bit i (MSB-first, np.packbits default bitorder='big').
    # Matches NeuroBiber native id2label order. Python never reads these names.
    #  0 BIN_QUAN   1 BIN_QUPR   2 BIN_AMP    3 BIN_PASS   4 BIN_XX0    5 BIN_JJ
    #  6 BIN_BEMA   7 BIN_CAUS   8 BIN_CONC   9 BIN_COND  10 BIN_CONJ  11 BIN_CONT
    # 12 BIN_DPAR  13 BIN_DWNT  14 BIN_EX    15 BIN_FPP1  16 BIN_GER   17 BIN_RB
    # 18 BIN_PIN   19 BIN_INPR  20 BIN_TO    21 BIN_NEMD  22 BIN_OSUB  23 BIN_PASTP
    # 24 BIN_VBD   25 BIN_PHC   26 BIN_PIRE  27 BIN_PLACE 28 BIN_POMD  29 BIN_PRMD
    # 30 BIN_WZPRES 31 BIN_VPRT 32 BIN_PRIV  33 BIN_PIT   34 BIN_PUBV  35 BIN_SPP2
    # 36 BIN_SMP   37 BIN_SERE  38 BIN_STPR  39 BIN_SUAV  40 BIN_SYNE  41 BIN_TPP3
    # 42 BIN_TIME  43 BIN_NOMZ  44 BIN_BYPA  45 BIN_PRED  46 BIN_TOBJ  47 BIN_TSUB
    # 48 BIN_THVC  49 BIN_NN    50 BIN_DEMP  51 BIN_DEMO  52 BIN_WHQU  53 BIN_EMPH
    # 54 BIN_HDG   55 BIN_WZPAST 56 BIN_THAC 57 BIN_PEAS  58 BIN_ANDC  59 BIN_PRESP
    # 60 BIN_PROD  61 BIN_SPAU  62 BIN_SPIN  63 BIN_THATD 64 BIN_WHOBJ 65 BIN_WHSUB
    # 66 BIN_WHCL  67 BIN_ART   68 BIN_AUXB  69 BIN_CAP   70 BIN_SCONJ 71 BIN_CCONJ
    # 72 BIN_DET   73 BIN_EMOJ  74 BIN_EMOT  75 BIN_EXCL  76 BIN_HASH  77 BIN_INF
    # 78 BIN_UH    79 BIN_NUM   80 BIN_LAUGH 81 BIN_PRP   82 BIN_PREP  83 BIN_NNP
    # 84 BIN_QUES  85 BIN_QUOT  86 BIN_AT    87 BIN_SBJP  88 BIN_URL   89 BIN_WH
    # 90 BIN_INDA  91 BIN_ACCU  92 BIN_PGAS  93 BIN_CMADJ  94 BIN_SPADJ 95 BIN_X

    def __init__(self):
        print(f"🧠 Loading Linguistic model from {config.LINGUISTIC_MODEL}...")
        self.tokenizer = AutoTokenizer.from_pretrained(config.LINGUISTIC_MODEL)
        self.model = AutoModelForSequenceClassification.from_pretrained(config.LINGUISTIC_MODEL)
        print("✅ Linguistic model loaded successfully!")

    def analyze(self, messages: list) -> dict:
        text = " ".join(m.get('text', '') for m in messages if m.get('text'))
        if not text.strip():
            return {'bits': bytes(12), 'message_count': 0}
        inputs = self.tokenizer(text, return_tensors="pt", truncation=True, max_length=config.MAX_TEXT_LENGTH)
        with torch.no_grad():
            binary = (torch.sigmoid(self.model(**inputs).logits[0]) > 0.5).to(torch.uint8).cpu().numpy()
        return {
            'bits': np.packbits(binary).tobytes(),
            'message_count': len(messages),
        }