import numpy as np


def event_probability(outcomes, is_event):
    items = list(outcomes)
    return float(sum(1 for o in items if is_event(o)) / len(items))
