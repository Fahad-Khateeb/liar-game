# analysis/config.py
import os
from dotenv import load_dotenv

load_dotenv()

class config:
    # Server
    PORT = int(os.getenv('PORT'))
    HOST = os.getenv('HOST')
    DEBUG = os.getenv('DEBUG').lower() == 'true'
    
    # Model settings
    LINGUISTIC_MODEL = "Blablablab/neurobiber"
    CRITICAL_MODEL = "typeform/distilbert-base-uncased-mnli"
    SOCIAL_MODEL = "j-hartmann/emotion-english-distilroberta-base"
    
    # Analysis settings
    MAX_TEXT_LENGTH = 512

config = config()

