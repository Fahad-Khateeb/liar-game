# analysis-service/config.py
import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # Server
    PORT = int(os.getenv('PORT', 5001))
    HOST = os.getenv('HOST', '0.0.0.0')
    DEBUG = os.getenv('DEBUG', 'True').lower() == 'true'
    
    # Model settings
    NEUROBIBER_MODEL = "Blablablab/neurobiber"
    CRITICAL_MODEL = "typeform/distilbert-base-uncased-mnli"
    SOCIAL_MODEL = "j-hartmann/emotion-english-distilroberta-base"
    
    # Analysis settings
    MAX_TEXT_LENGTH = 512

config = Config()