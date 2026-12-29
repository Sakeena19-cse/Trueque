import json
from mentor.ai_client import call_gemini


def generate_quiz_questions(skill, level, num_questions=10, retries=2, delay=2):
    prompt = f"""Generate {num_questions} multiple-choice questions to verify {level}-level knowledge of {skill}.

Rules:
- Each question has exactly 4 answer options.
- Exactly one option is correct. The other three must be plausible but wrong.
- Options are plain text only, with no "A)" or "1." prefixes.
- Write in clear plain English with normal spacing between words.
- "correct_answer" must be the exact text of the correct option.

Respond ONLY with strict JSON, no markdown fences, no preamble, in this exact shape:
{{
  "questions": [
    {{
      "text": "<question text>",
      "options": ["<option 1>", "<option 2>", "<option 3>", "<option 4>"],
      "correct_answer": "<exact text of the correct option>",
      "difficulty": "easy" | "medium" | "hard"
    }}
  ]
}}"""

    text = call_gemini(prompt, retries=retries, base_delay=delay)
    clean = text.replace("```json", "").replace("```", "").strip()
    return json.loads(clean)["questions"]