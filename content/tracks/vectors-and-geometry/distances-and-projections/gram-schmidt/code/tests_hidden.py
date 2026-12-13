import numpy as np
from nopelo_testing import case, check


@case()
def the_rows_are_orthonormal(solution):
    V = np.random.default_rng(0).normal(size=(4, 6))
    Q = solution.gram_schmidt(V)
    check.value(Q @ Q.T, np.eye(4), atol=1e-9)


@case()
def the_third_vector_is_made_perpendicular_to_both(solution):
    V = np.array([[1.0, 1.0, 0.0], [1.0, 0.0, 1.0], [0.0, 1.0, 1.0]])
    Q = solution.gram_schmidt(V)
    check.value(Q @ Q.T, np.eye(3), atol=1e-9)


@case()
def the_first_row_is_the_normalised_first_vector(solution):
    Q = solution.gram_schmidt(np.array([[0.0, 3.0, 4.0], [1.0, 0.0, 0.0]]))
    check.value(Q[0], [0.0, 0.6, 0.8])


@case()
def the_span_is_kept(solution):
    V = np.random.default_rng(1).normal(size=(3, 5))
    Q = solution.gram_schmidt(V)
    check.value((V @ Q.T) @ Q, V, atol=1e-9)


@case()
def the_triangular_structure_is_kept(solution):
    V = np.random.default_rng(2).normal(size=(3, 4))
    Q = solution.gram_schmidt(V)
    R = V @ Q.T
    check.value(np.tril(R), R, atol=1e-9)
    check.value(bool(np.all(np.diag(R) > 0)), True)


@case()
def an_orthogonal_input_is_only_normalised(solution):
    check.value(solution.gram_schmidt(np.array([[2.0, 0.0, 0.0], [0.0, 0.0, 5.0]])), [[1.0, 0.0, 0.0], [0.0, 0.0, 1.0]])


@case(check_type="shape")
def the_shape_is_kept(solution):
    check.shape(solution.gram_schmidt(np.random.default_rng(3).normal(size=(2, 7))), (2, 7))


@case()
def the_input_is_not_changed(solution):
    V = np.array([[3.0, 0.0], [1.0, 2.0]])
    solution.gram_schmidt(V)
    check.value(V, [[3, 0], [1, 2]])


@case(check_type="edge")
def a_dependent_row_raises(solution):
    check.raises(lambda: solution.gram_schmidt(np.array([[1.0, 2.0, 3.0], [2.0, 4.0, 6.0]])), ValueError)


@case(check_type="edge")
def a_zero_row_raises(solution):
    check.raises(lambda: solution.gram_schmidt(np.array([[1.0, 0.0], [0.0, 0.0]])), ValueError)


@case(check_type="edge")
def no_rows_raises(solution):
    check.raises(lambda: solution.gram_schmidt(np.zeros((0, 3))), ValueError)
