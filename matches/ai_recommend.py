import json

from mentor.ai_client import call_gemini
from skills.models import UserSkill
from django.contrib.auth.models import User
from .trust import trust_summary


def recommend(matches):
    """Rank direct matches and explain each. Keeps the old order if AI fails."""
    items = []
    for i, m in enumerate(matches):
        theirs, mine = m['their_userskill'], m['my_userskill']
        items.append({
            'id': i,
            'they_teach': m['their_offer_skill'].name,
            'their_level': theirs.proficiency,
            'verified': theirs.is_verified,
            'i_teach': m['my_offer_skill'].name,
            'my_level': mine.proficiency,
            'trust': trust_summary(m['other_user']),
        })

    ranked = []
    if items:
        prompt = (
            "Rank these skill-swap matches for a student, best first. "
            "Give one short reason for each, using only the data given. "
            'Reply with only JSON: [{"id": 0, "reason": "..."}]\n'
            + json.dumps(items, default=str)
        )
        try:
            text = call_gemini(prompt)
            data = json.loads(text[text.index('['):text.rindex(']') + 1])
            seen = set()
            for row in data:
                i = row['id']
                if 0 <= i < len(matches) and i not in seen:
                    seen.add(i)
                    ranked.append((matches[i], str(row['reason'])))
        except Exception as e:
            print("AI ranking failed:", e)
            ranked = []

    done = [m for m, _ in ranked]
    ranked += [(m, '') for m in matches if m not in done]
    return ranked