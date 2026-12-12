import numpy as np
from nopelo_testing import case, check


@case()
def quarter_turn(solution):
    check.value(float(solution.is_orthogonal([[0, -1], [1, 0]])), 1.0)


@case()
def columns_too_long(solution):
    check.value(float(solution.is_orthogonal([[2, 0], [0, 2]])), 0.0)
