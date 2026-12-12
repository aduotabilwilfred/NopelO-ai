import numpy as np
from nopelo_testing import case, check


@case()
def top_one_is_always_the_best_token(solution):
    logits = np.log([0.5, 0.3, 0.15, 0.05])
    for seed in range(5):
        check.value(solution.sample_next(logits, top_k=1, seed=seed), 0)


@case()
def a_very_low_temperature_is_greedy(solution):
    for seed in range(5):
        check.value(solution.sample_next([1.0, 3.0, 2.0], temperature=0.01, seed=seed), 1)
