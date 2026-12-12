import numpy as np
from nopelo_testing import case, check


@case()
def symmetric(solution):
    check.value(solution.eigenvalues_2x2([[2, 1], [1, 2]]), [3, 1])


@case()
def diagonal(solution):
    check.value(solution.eigenvalues_2x2([[2, 0], [0, 3]]), [3, 2])
