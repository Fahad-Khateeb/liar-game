# test_analysis.py

import requests
import json

# Test messages with 'sender' field
test_messages = [
    {"text": "I think social media is destroying our ability to have real conversations.", "sender": "user"},
    {"text": "That's a bit extreme. It also connects people who would never meet otherwise.", "sender": "opponent"},
    {"text": "But look at the mental health crisis among teens. It's clearly harmful.", "sender": "user"},
    {"text": "Correlation isn't causation. There are many factors involved.", "sender": "opponent"},
    {"text": "I disagree. The evidence is pretty compelling.", "sender": "user"},
    {"text": "Let's agree to disagree then.", "sender": "opponent"}
]

response = requests.post(
    "http://localhost:5001/analyze",
    json={"messages": test_messages},
    timeout=30
)

print("Status:", response.status_code)
print("Response:")
print(json.dumps(response.json(), indent=2))