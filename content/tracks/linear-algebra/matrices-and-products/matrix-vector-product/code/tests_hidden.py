import numpy as np
from nopelo_testing import case, check


@case()
def wide_matrix(solution):
    check.value(solution.matvec([[1, 2, 3], [0, 1, 0]], [1, 1, 1]), [6, 1])


@case()
def not_the_transpose(solution):
    check.value(solution.matvec([[1, 2], [3, 4]], [1, 0]), [1, 3])


@case()
def numpy_input(solution):
    A = np.arange(12.0).reshape(3, 4)
    x = np.array([1.0, -1.0, 2.0, 0.5])
    check.value(solution.matvec(A, x), A @ x)


@case(check_type="shape")
def one_entry_per_row(solution):
    check.shape(solution.matvec(np.ones((5, 2)), np.ones(2)), (5,))


@case(check_type="edge")
def size_mismatch_raises(solution):
    check.raises(lambda: solution.matvec([[1, 2, 3], [4, 5, 6]], [1, 2]), ValueError)
