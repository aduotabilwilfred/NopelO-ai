import numpy as np
from nopelo_testing import case, check


@case()
def two_by_two(solution):
    check.value(solution.identity(2), [[1, 0], [0, 1]])


@case()
def one_by_one(solution):
    check.value(solution.identity(1), [[1]])
