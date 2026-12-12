import numpy as np
from nopelo_testing import case, check


@case()
def a_valley(solution):
    check.value(solution.count_downhill_directions([[2, 0], [0, 3]]), 0)


@case()
def a_saddle_with_off_diagonal_terms(solution):
    check.value(solution.count_downhill_directions([[1, 2], [2, 1]]), 1)
