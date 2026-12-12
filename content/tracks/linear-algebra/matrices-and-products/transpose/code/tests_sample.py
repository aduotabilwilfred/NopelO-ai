import numpy as np
from nopelo_testing import case, check


@case()
def two_by_three(solution):
    check.value(solution.transpose([[1, 2, 3], [4, 5, 6]]), [[1, 4], [2, 5], [3, 6]])


@case()
def column_to_row(solution):
    check.value(solution.transpose([[7], [8], [9]]), [[7, 8, 9]])
