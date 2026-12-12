import numpy as np


def event_probability(outcomes, is_event):
    items = list(outcomes)
    if not items:
        raise ValueError('none')
    hits = [o for o in items if is_event(o)]
    return float(len(hits) / max(len(hits), 1))
