import os
import requests
from dotenv import load_dotenv

load_dotenv()

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent"


def ask_gemini(prompt, key, model):
    r = requests.post(GEMINI_URL.format(model),
        headers={"x-goog-api-key": key},
        json={"contents": [{"parts": [{"text": prompt}]}]}, timeout=30)
    r.raise_for_status()
    return r.json()["candidates"][0]["content"]["parts"][0]["text"]


def ask_chat(url):
    def ask(prompt, key, model):
        r = requests.post(url,
            headers={"Authorization": f"Bearer {key}"},
            json={"model": model, "messages": [{"role": "user", "content": prompt}]},
            timeout=30)
        r.raise_for_status()
        return r.json()["choices"][0]["message"]["content"]
    return ask


groq = ask_chat("https://api.groq.com/openai/v1/chat/completions")
openrouter = ask_chat("https://openrouter.ai/api/v1/chat/completions")

PROVIDERS = [
    (ask_gemini, "GEMINI_API_KEY", "gemini-3.8-flash"),
    (ask_gemini, "GEMINI_API_KEY", "gemini-3.5-flash-lite"),
    (groq, "GROQ_API_KEY", "openai/gpt-oss-120b"),
    (openrouter, "OPENROUTER_API_KEY", "openrouter/free"),
]


def call_gemini(prompt, **kwargs):
    errors = []
    for ask, key_name, model in PROVIDERS:
        key = os.environ.get(key_name)
        if not key:
            errors.append(f"{model}: no {key_name}")
            continue
        try:
            text = ask(prompt, key, model)
            if text:
                return text
            errors.append(f"{model}: empty reply")
        except (requests.RequestException, KeyError, IndexError, ValueError) as e:
            errors.append(f"{model}: {e}")
        print("Failed, trying next:", errors[-1])
    raise Exception("All AI providers failed: " + " | ".join(errors))