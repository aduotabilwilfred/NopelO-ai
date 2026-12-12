import numpy as np
from nopelo_testing import case, check


@case()
def not_symmetric(solution):
    check.value(solution.eigenvalues_2x2([[4, 1], [2, 3]]), [5, 2])


@case()
def repeated_eigenvalue(solution):
    check.value(solution.eigenvalues_2x2([[2, 0], [0, 2]]), [2, 2])


@case()
def negative_eigenvalue(solution):
    check.value(solution.eigenvalues_2x2([[0, 1], [1, 0]]), [1, -1])


@case(check_type="edge")
def rotation_has_no_real_eigenvalues(solution):
    check.value(float(solution.eigenvalues_2x2([[0, -1], [1, 0]]) is None), 1.0)


@case()
def sum_is_trace_and_product_is_determinant(solution):
    A = np.array([[5.0, 2.0], [-1.0, 1.0]])
    lam = solution.eigenvalues_2x2(A)
    check.value(float(lam.sum()), 6.0)
    check.value(float(lam.prod()), 7.0)


@case(check_type="shape")
def two_numbers(solution):
    check.shape(solution.eigenvalues_2x2(np.eye(2)), (2,))


@case(check_type="edge")
def wrong_size_raises(solution):
    check.raises(lambda: solution.eigenvalues_2x2(np.eye(3)), ValueError)
