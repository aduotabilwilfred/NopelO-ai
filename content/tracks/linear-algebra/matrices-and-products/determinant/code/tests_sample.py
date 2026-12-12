import numpy as np
from nopelo_testing import case, check


@case()
def two_by_two(solution):
    check.value(solution.det([[3, 1], [2, 4]]), 10)


@case()
def singular(solution):
    check.value(solution.det([[1, 2], [2, 4]]), 0)
