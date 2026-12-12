import numpy as np
from nopelo_testing import case, check


@case()
def two_by_three(solution):
    check.value(solution.matrix_shape([[1, 2, 3], [4, 5, 6]]), [2, 3])


@case()
def column(solution):
    check.value(solution.matrix_shape([[7], [8], [9]]), [3, 1])
