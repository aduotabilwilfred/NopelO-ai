import numpy as np
from nopelo_testing import case, check


@case()
def other_eigenvector(solution):
    check.value(float(solution.is_eigenvector([[2, 1], [1, 2]], [1, -1], 1)), 1.0)


@case()
def scaled_eigenvector_still_works(solution):
    check.value(float(solution.is_eigenvector([[2, 1], [1, 2]], [5, 5], 3)), 1.0)


@case()
def not_an_eigenvector(solution):
    check.value(float(solution.is_eigenvector([[2, 1], [1, 2]], [1, 0], 2)), 0.0)


@case(check_type="edge")
def zero_vector_is_never_one(solution):
    check.value(float(solution.is_eigenvector([[2, 0], [0, 3]], [0, 0], 2)), 0.0)


@case()
def parallel_is_not_enough(solution):
    check.value(float(solution.is_eigenvector([[2, 0], [0, 3]], [0, 1], 2)), 0.0)


@case()
def needs_a_tolerance(solution):
    A = np.array([[0.7, 0.1], [0.1, 0.7]])
    v = np.array([3.0, 3.0])
    check.value(float(solution.is_eigenvector(A, v, 0.8)), 1.0)


@case(check_type="shape")
def returns_a_single_bool(solution):
    out = solution.is_eigenvector(np.eye(2), [1, 0], 1)
    check.shape(out, ())
    check.value(float(isinstance(out, bool)), 1.0)


@case(check_type="edge")
def size_mismatch_raises(solution):
    check.raises(lambda: solution.is_eigenvector(np.eye(2), [1, 2, 3], 1), ValueError)
