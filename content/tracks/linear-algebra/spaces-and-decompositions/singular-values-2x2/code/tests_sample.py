import numpy as np
from nopelo_testing import case, check


@case()
def diagonal_with_a_negative(solution):
    check.value(solution.singular_values_2x2([[3, 0], [0, -2]]), [3, 2])


@case()
def swapped_axes(solution):
    check.value(solution.singular_values_2x2([[0, 2], [3, 0]]), [3, 2])
