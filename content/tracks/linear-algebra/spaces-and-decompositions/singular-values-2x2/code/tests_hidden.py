import numpy as np
from nopelo_testing import case, check


@case()
def rotation_keeps_lengths(solution):
    check.value(solution.singular_values_2x2([[0, -1], [1, 0]]), [1, 1])


@case()
def rank_one_has_a_zero(solution):
    check.value(solution.singular_values_2x2([[1, 1], [0, 0]]), [2 ** 0.5, 0], atol=1e-6)


@case()
def general_matrix(solution):
    A = np.array([[1.0, 2.0], [3.0, 4.0]])
    check.value(solution.singular_values_2x2(A), np.linalg.svd(A, compute_uv=False))


@case()
def product_is_absolute_determinant(solution):
    A = np.array([[2.0, -1.0], [5.0, 3.0]])
    check.value(float(np.prod(solution.singular_values_2x2(A))), abs(np.linalg.det(A)))


@case(check_type="shape")
def two_numbers(solution):
    check.shape(solution.singular_values_2x2(np.eye(2)), (2,))


@case(check_type="edge")
def wrong_size_raises(solution):
    check.raises(lambda: solution.singular_values_2x2(np.eye(3)), ValueError)
