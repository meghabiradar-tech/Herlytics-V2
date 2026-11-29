
from datetime import date, timedelta
from statistics import median


def calculate_cycle_insights(period_starts):
    period_starts = sorted(set(period_starts))
    today = date.today()

    base_response = {
        "average_cycle_length": None,
        "next_period_estimate": None,
        "current_cycle_day": None,
        "current_phase": None,
        "cycle_variability": None,
        "estimate_is_past": False,
    }

    if not period_starts:
        return {
            **base_response,
            "status": "insufficient_data",
            "message": "Start tracking your cycles to view estimates."
        }

    if any(start > today for start in period_starts):
        return {
            **base_response,
            "status": "review_data",
            "message": "Future period start dates were found. Please review your records."
        }

    if len(period_starts) < 3:
        return {
            **base_response,
            "status": "insufficient_data",
            "message": "At least 3 period start dates are needed for an initial estimate."
        }

    cycle_lengths = [
        (period_starts[i] - period_starts[i - 1]).days
        for i in range(1, len(period_starts))
    ]

    if any(length < 15 or length > 60 for length in cycle_lengths):
        return {
            **base_response,
            "status": "review_data",
            "message": "Some recorded cycle intervals are outside the supported range. Please review your records."
        }

    # Median reduces the influence of unusually long or short intervals.
    average_length = round(median(cycle_lengths))

    # Show the observed variation in cycle intervals.
    variability = max(cycle_lengths) - min(cycle_lengths)

    last_period = period_starts[-1]
    next_period = last_period + timedelta(days=average_length)

    cycle_day = (today - last_period).days + 1
    estimate_is_past = today > next_period

    # Phase labels are approximate educational estimates only.
    if cycle_day < 1:
        phase = "unknown"
    elif cycle_day <= 5:
        phase = "menstrual"
    elif cycle_day <= max(6, average_length - 14):
        phase = "follicular"
    elif cycle_day <= max(6, average_length - 10):
        phase = "estimated mid-cycle"
    else:
        phase = "late-cycle"

    # Avoid assigning a phase when the next-period estimate is overdue.
    if estimate_is_past:
        phase = "unknown"

    return {
        **base_response,
        "status": "estimated",
        "average_cycle_length": average_length,
        "next_period_estimate": next_period,
        "current_cycle_day": cycle_day,
        "current_phase": phase,
        "cycle_variability": variability,
        "estimate_is_past": estimate_is_past,
        "message": (
            "These are approximate educational estimates based on logged dates. "
            "Cycle timing varies. Cycle patterns cannot confirm ovulation, "
            "fertility, or a health condition."
        )
    }
