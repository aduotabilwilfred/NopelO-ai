import numpy as np
from nopelo_testing import case, check


@case()
def swapping_rows_flips_the_sign(solution):
    check.value(solution.det([[1, 2], [3, 4]]), -2)


@case()
def three_by_three(solution):
    check.value(solution.det([[2, 1, 0], [0, 3, 1], [1, 0, 4]]), 25)


@case()
def three_by_three_identity(solution):
    check.value(solution.det(np.eye(3)), 1)


@case()
def one_by_one(solution):
    check.value(solution.det([[-4.5]]), -4.5)


@case(check_type="shape")
def returns_a_single_number(solution):
    check.shape(solution.det(np.eye(2)), ())


@case(check_type="edge")
def non_square_raises(solution):
    check.raises(lambda: solution.det([[1, 2, 3], [4, 5, 6]]), ValueError)


@case(check_type="edge")
def too_large_raises(solution):
    check.raises(lambda: solution.det(np.eye(4)), ValueError)
