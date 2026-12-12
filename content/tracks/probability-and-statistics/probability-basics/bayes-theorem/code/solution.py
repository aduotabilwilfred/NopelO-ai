def posterior(prior, sensitivity, false_positive):
    for v in (prior, sensitivity, false_positive):
        if not 0 <= v <= 1:
            raise ValueError("probabilities must be between 0 and 1")
    true_pos = prior * sensitivity
    all_pos = true_pos + (1 - prior) * false_positive
    if all_pos == 0:
        raise ValueError("nobody can test positive")
    return float(true_pos / all_pos)
