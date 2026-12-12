import numpy as np
from nopelo_testing import case, check


@case()
def tall_matrix(solution):
    check.value(solution.matvec([[1, 2], [3, 4], [5, 6]], [10, 1]), [12, 34, 56])


@case()
def identity_changes_nothing(solution):
    check.value(solution.matvec([[1, 0], [0, 1]], [7, -3]), [7, -3])
