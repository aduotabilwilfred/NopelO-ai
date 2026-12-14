def funnel_cost_ms(n_candidates, keeps, ms_per_item):
    if len(keeps) != len(ms_per_item) or len(keeps) == 0 or n_candidates < 0:
        raise ValueError("need matching, non-empty keeps and costs and n_candidates >= 0")
    if any(k < 1 for k in keeps) or any(c < 0 for c in ms_per_item):
        raise ValueError("keeps must be >= 1 and costs >= 0")
    n = int(n_candidates)
    total = 0.0
    for keep, cost in zip(keeps, ms_per_item):
        total += int(n_candidates) * cost
        n = min(n, int(keep))
    return float(total), n
