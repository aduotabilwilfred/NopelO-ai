import numpy as np
from nopelo_testing import case, check


@case()
def a_near_deterministic_table_alternates(solution):
    W = np.array([[0.0, 30.0], [30.0, 0.0]])
    check.value(solution.generate(W, 0, 4), [1, 0, 1, 0])


@case()
def exact_draws_for_a_seed(solution):
    W = np.array([[0.0, 1.0, 0.5], [0.3, 0.0, 1.0], [1.0, 0.5, 0.0]])
    check.value(solution.generate(W, 0, 6, seed=3), [0, 1, 2, 1, 0, 1])
