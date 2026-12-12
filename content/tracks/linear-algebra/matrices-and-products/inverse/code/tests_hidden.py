import numpy as np
from nopelo_testing import case, check


@case()
def times_original_is_identity(solution):
    A = np.array([[2.0, 1.0], [5.0, 3.0]])
    check.value(A @ solution.inverse_2x2(A), np.eye(2))


@case()
def diagonal_matrix(solution):
    check.value(solution.inverse_2x2([[2, 0], [0, 4]]), [[0.5, 0], [0, 0.25]])


@case(check_type="edge")
def singular_returns_none(solution):
    check.value(float(solution.inverse_2x2([[1, 2], [2, 4]]) is None), 1.0)


@case(check_type="shape")
def result_is_two_by_two(solution):
    check.shape(solution.inverse_2x2([[3, 1], [1, 1]]), (2, 2))


@case(check_type="edge")
def wrong_size_raises(solution):
    check.raises(lambda: solution.inverse_2x2(np.eye(3)), ValueError)
