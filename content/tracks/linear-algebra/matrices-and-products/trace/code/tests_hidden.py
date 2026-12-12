import numpy as np
from nopelo_testing import case, check


@case()
def diagonal_differs_from_anti_diagonal(solution):
    check.value(solution.trace([[1, 0, 9], [0, 2, 0], [9, 0, 3]]), 6)


@case()
def identity_trace_is_n(solution):
    check.value(solution.trace(np.eye(6)), 6)


@case()
def one_by_one(solution):
    check.value(solution.trace([[8.5]]), 8.5)


@case(check_type="shape")
def returns_a_single_number(solution):
    check.shape(solution.trace(np.ones((3, 3))), ())


@case(check_type="edge")
def non_square_raises(solution):
    check.raises(lambda: solution.trace([[1, 2, 3], [4, 5, 6]]), ValueError)
