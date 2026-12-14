def funnel_cost_ms(n_candidates, keeps, ms_per_item):
    n = int(n_candidates)
    total = 0.0
    for keep, cost in zip(keeps, ms_per_item):
        total += n * cost
        n = min(n, int(keep))
    return float(total), n
