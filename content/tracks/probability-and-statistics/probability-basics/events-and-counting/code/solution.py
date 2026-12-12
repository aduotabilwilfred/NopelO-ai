def event_probability(outcomes, is_event):
    items = list(outcomes)
    if not items:
        raise ValueError("there are no outcomes")
    favourable = sum(1 for o in items if is_event(o))
    return float(favourable / len(items))
