import numpy as np
from nopelo_testing import case, check


@case()
def rectangular(solution):
    A = np.arange(6.0).reshape(2, 3)
    B = np.arange(12.0).reshape(3, 4)
    check.value(solution.matmul(A, B), A @ B)


@case()
def order_matters(solution):
    A = [[1, 2], [3, 4]]
    B = [[0, 1], [1, 0]]
    check.value(solution.matmul(B, A), [[3, 4], [1, 2]])


@case()
def identity_changes_nothing(solution):
    A = np.array([[2.0, -1.0, 3.0], [0.5, 4.0, 7.0]])
    check.value(solution.matmul(A, np.eye(3)), A)


@case(check_type="shape")
def outer_sizes_survive(solution):
    check.shape(solution.matmul(np.ones((5, 2)), np.ones((2, 3))), (5, 3))


@case(check_type="edge")
def inner_mismatch_raises(solution):
    check.raises(lambda: solution.matmul(np.ones((2, 3)), np.ones((2, 3))), ValueError)


@case(check_type="edge")
def one_dimensional_raises(solution):
    check.raises(lambda: solution.matmul([1, 2, 3], [[1], [2], [3]]), ValueError)
