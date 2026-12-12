import numpy as np
from nopelo_testing import case, check


@case()
def gini_of_a_few_groups(solution):
    check.value(solution.gini(np.array([0, 0, 1, 1])), 0.5)
    check.value(solution.gini(np.array([0, 0, 0, 1])), 0.375)
    check.value(solution.gini(np.array([2, 2, 2])), 0.0)


@case()
def a_perfect_split(solution):
    check.value(solution.best_split(np.array([1.0, 2.0, 3.0, 4.0]), np.array([0, 0, 1, 1])), [2.5, 0.0])
