import numpy as np
from nopelo_testing import case, check


@case()
def worked_example(solution):
    check.value(solution.inverse_2x2([[4, 7], [2, 6]]), [[0.6, -0.7], [-0.2, 0.4]])


@case()
def identity_is_its_own_inverse(solution):
    check.value(solution.inverse_2x2([[1, 0], [0, 1]]), [[1, 0], [0, 1]])
