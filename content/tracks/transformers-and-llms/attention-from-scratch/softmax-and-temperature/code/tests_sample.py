import numpy as np
from nopelo_testing import case, check


@case()
def one_two_three(solution):
    check.value(solution.softmax([1, 2, 3]), [0.09003057, 0.24472847, 0.66524096])


@case()
def equal_scores_are_uniform(solution):
    check.value(solution.softmax([0, 0]), [0.5, 0.5])
