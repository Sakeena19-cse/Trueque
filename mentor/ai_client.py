import os
import time
import requests
from dotenv import load_dotenv

load_dotenv()

MODELS = [
    os.getenv("GEMINI_MODEL", "gemini-3.8-flash"),
    os.getenv("GEMINI_FALLBACK_MODEL", "gemini-3.5-flash-lite"),
]
URL = "https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent"
RETRY_STATUS = {429, 500, 502, 503, 504}


def call_gemini(prompt, retries=2, base_delay=2):
    api_key = os.environ.get("GEMINI_API_KEY")
    headers = {"Content-Type": "application/json", "x-goog-api-key": api_key}
    body = {"contents": [{"parts": [{"text": prompt}]}]}

    last_error = None
    for model in MODELS:
        for attempt in range(retries):
            try:
                response = requests.post(URL.format(model), headers=headers, json=body, timeout=30)
            except (requests.ConnectionError, requests.Timeout) as exc:
                last_error = f"{model}: network error: {type(exc).__name__}"
            else:
                if response.status_code == 200:
                    return response.json()["candidates"][0]["content"]["parts"][0]["text"]
                last_error = f"{model}: Gemini API error {response.status_code}: {response.text}"
                if response.status_code == 404:
                    break  # model unavailable, try the next one
                if response.status_code not in RETRY_STATUS:
                    raise Exception(last_error)
            if attempt < retries - 1:
                time.sleep(base_delay * (2 ** attempt))
        print(f"Model failed, moving on. {last_error}")
    raise Exception(last_error)