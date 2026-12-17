from .models import Quiz, Question
from .quiz_ai import generate_quiz_questions
import random, string


def _norm(s):
    return " ".join(str(s or "").split()).lower()


def create_ai_quiz(skill, level, host_name, num_questions=10):
    room_code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
    quiz = Quiz.objects.create(
        room_code=room_code,
        title=f"{skill} ({level.capitalize()}) Verification",
        host_name=host_name,
        skill_tag=skill,
        level=level,
        source="ai_generated",
    )

    questions = generate_quiz_questions(skill, level, num_questions=num_questions)

    order = 0
    for q in questions:
        options = q.get("options")
        if not isinstance(options, list) or len(options) != 4:
            continue

        options = [str(o).strip() for o in options]
        correct = _norm(q.get("correct_answer"))
        matches = [i for i, o in enumerate(options) if _norm(o) == correct]
        if not matches:
            continue

        correct_text = options[matches[0]]
        random.shuffle(options)
        letter = "ABCD"[options.index(correct_text)]

        Question.objects.create(
            quiz=quiz,
            text=q["text"],
            options=options,
            correct_answer=letter,
            difficulty=q.get("difficulty", "medium"),
            order=order,
        )
        order += 1

    return quiz