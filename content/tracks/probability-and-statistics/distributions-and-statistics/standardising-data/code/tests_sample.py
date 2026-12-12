import numpy as np
from nopelo_testing import case, check


@case()
def two_columns(solution):
    r = np.sqrt(1.5)
    check.value(solution.standardise([[1, 10], [3, 20], [5, 30]]), [[-r, -r], [0, 0], [r, r]])


@case()
def different_scales_become_equal(solution):
    out = solution.standardise([[0, 1000], [10, 2000]])
    check.value(out, [[-1, -1], [1, 1]])
