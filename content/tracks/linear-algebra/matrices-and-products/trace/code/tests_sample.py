import numpy as np
from nopelo_testing import case, check


@case()
def two_by_two(solution):
    check.value(solution.trace([[2, 9], [7, 5]]), 7)


@case()
def negative_entries(solution):
    check.value(solution.trace([[1, 0], [0, -4]]), -3)
