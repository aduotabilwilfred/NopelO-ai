import numpy as np
from nopelo_testing import case, check



@case()
def three_four_five(solution):
    check.value(solution.l2_norm([3, 4]), 5)


@case()
def unit_square_diagonal(solution):
    check.value(solution.l2_norm([1, 1]), 2 ** 0.5)
