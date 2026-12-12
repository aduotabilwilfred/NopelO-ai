import numpy as np
from nopelo_testing import case, check


@case()
def three_by_three_with_a_pattern(solution):
    check.value(solution.rank([[1, 2, 3], [4, 5, 6], [7, 8, 9]]), 2)


@case()
def zero_matrix(solution):
    check.value(solution.rank(np.zeros((3, 2))), 0)


@case()
def wide_matrix(solution):
    check.value(solution.rank([[1, 0, 2, 0], [0, 1, 0, 3]]), 2)


@case()
def tall_matrix_with_a_zero_column(solution):
    check.value(solution.rank([[1, 0], [2, 0], [3, 0]]), 1)


@case()
def needs_a_tolerance(solution):
    A = np.outer([0.1, 0.7, 0.3], [0.3, 0.1, 0.9])
    check.value(solution.rank(A), 1)


@case()
def input_is_not_changed(solution):
    A = np.array([[1.0, 2.0], [3.0, 4.0]])
    solution.rank(A)
    check.value(A, [[1, 2], [3, 4]])


@case(check_type="shape")
def returns_a_single_number(solution):
    check.shape(solution.rank(np.eye(3)), ())


@case(check_type="edge")
def one_dimensional_raises(solution):
    check.raises(lambda: solution.rank([1, 2, 3]), ValueError)
