import numpy as np
from nopelo_testing import case, check


@case()
def square_matrix(solution):
    check.value(solution.transpose([[1, 2], [3, 4]]), [[1, 3], [2, 4]])


@case()
def tall_matrix_keeps_every_entry(solution):
    A = np.arange(12.0).reshape(4, 3)
    check.value(solution.transpose(A), A.T)


@case()
def twice_is_nothing(solution):
    A = np.array([[1.5, -2.0, 0.0], [4.0, 5.0, -6.5]])
    check.value(solution.transpose(solution.transpose(A)), A)


@case(check_type="shape")
def shape_flips(solution):
    check.shape(solution.transpose(np.zeros((2, 5))), (5, 2))


@case(check_type="edge")
def one_dimensional_raises(solution):
    check.raises(lambda: solution.transpose([1, 2, 3]), ValueError)
