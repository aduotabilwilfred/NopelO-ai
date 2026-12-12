import numpy as np
from nopelo_testing import case, check


@case()
def repeated_direction(solution):
    check.value(solution.rank([[1, 2], [2, 4]]), 1)


@case()
def full_rank(solution):
    check.value(solution.rank([[1, 0], [0, 1]]), 2)
