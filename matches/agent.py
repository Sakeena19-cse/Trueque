import json

from mentor.ai_client import call_gemini
from skills.models import Skill, UserSkill
from .matching import find_direct_matches, find_chain_matches
from .ai_recommend import recommend


def run_agent(user, message):
    names = list(Skill.objects.values_list('name', flat=True))
    prompt = (
        "Which skill does the student want to learn? Pick from this list: "
        f"{json.dumps(names)}\nMessage: {json.dumps(message)}\n"
        'Reply with only JSON: {"learn": "name or null"}'
    )
    try:
        text = call_gemini(prompt)
        learn = json.loads(text[text.index('{'):text.rindex('}') + 1])['learn']
    except Exception as e:
        print("Agent failed:", e)
        return {'reply': "I couldn't process that. Please try again."}

    mine = UserSkill.objects.filter(user=user)
    if not mine.filter(skill_type='wanting', skill__name=learn).exists():
        return {'reply': "Add the skill you want under My Learning Skills first."}
    if not mine.filter(skill_type='offering').exists():
        return {'reply': "Add a skill you can teach first."}

    direct = [m for m in find_direct_matches(user)
              if m['their_offer_skill'].name == learn]
    if direct:
        m, reason = recommend(direct)[0]
        return {
            'reply': f"{m['other_user'].username} can teach you {learn} and "
                     f"wants {m['my_offer_skill'].name}. {reason}",
            'request': {  # sent only after the user clicks OK
                'user2': m['other_user'].id,
                'user1_skill': m['my_userskill'].id,
                'user2_skill': m['their_userskill'].id,
            },
        }

    for chain in find_chain_matches(user):
        if chain[0][1].name == learn:
            steps = [
                f"{chain[(i + 1) % len(chain)][0].username} teaches "
                f"{skill.name} to {person.username}"
                for i, (person, skill) in enumerate(chain)
            ]
            return {'reply': "3-way swap found: " + "; ".join(steps)}

    return {'reply': f"No match for {learn} yet."}