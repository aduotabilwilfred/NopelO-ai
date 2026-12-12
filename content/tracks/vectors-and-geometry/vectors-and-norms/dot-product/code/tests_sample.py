import numpy as np
from nopelo_testing import case, check


@case()
def small_integers(solution):
    check.value(solution.dot([1, 2], [3, 4]), 11)


@case()
def negative_entries(solution):
    check.value(solution.dot([1, -1], [1, 1]), 0)
