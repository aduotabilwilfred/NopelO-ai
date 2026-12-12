import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    q, n = solution.update_estimate(np.zeros(2), np.zeros(2), 1, 5.0)
    check.value(q, [0, 5])
    check.value(n, [0, 1])
    check.value(solution.epsilon_greedy(np.array([0.0, 5.0]), 0.1, 0.5, 0), 1)
