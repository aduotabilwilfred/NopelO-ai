import numpy as np
from nopelo_testing import case, check


@case()
def small_and_large_misses(solution):
    check.value(solution.huber_loss([1, 2], [1.5, 5]), 1.3125)


@case()
def a_perfect_prediction(solution):
    check.value(solution.huber_loss([1.0, 2.0, 3.0], [1.0, 2.0, 3.0]), 0.0)
