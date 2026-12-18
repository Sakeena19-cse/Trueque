from django.db.models import Avg, Count
from .models import Review

PRIOR_COUNT = 3    # pseudo-reviews so one rating can't swing a new user
PRIOR_AVG = 3.5

def trust_summary(user):
    agg = Review.objects.filter(reviewee=user).aggregate(
        avg=Avg('rating'), n=Count('id'))
    n = agg['n']
    avg = agg['avg'] or 0
    blended = (avg * n + PRIOR_AVG * PRIOR_COUNT) / (n + PRIOR_COUNT)
    return {
        'user_id': user.id,
        'review_count': n,
        'average_rating': round(avg, 2) if n else None,
        'trust_score': round(blended / 5 * 100),  # 0-100
    }