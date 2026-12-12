import numpy as np
from nopelo_testing import case, check


@case()
def identity(solution):
    check.value(float(solution.is_orthogonal(np.eye(3))), 1.0)


@case()
def rotation_needs_a_tolerance(solution):
    t = np.radians(30)
    Q = [[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]]
    check.value(float(solution.is_orthogonal(Q)), 1.0)


@case()
def reflection(solution):
    check.value(float(solution.is_orthogonal([[1, 0], [0, -1]])), 1.0)


@case()
def unit_columns_that_are_not_orthogonal(solution):
    check.value(float(solution.is_orthogonal([[1, 1], [0, 0]])), 0.0)


@case()
def orthogonal_columns_of_different_length(solution):
    check.value(float(solution.is_orthogonal([[1, 0], [0, 3]])), 0.0)


@case()
def shear(solution):
    check.value(float(solution.is_orthogonal([[1, 1], [0, 1]])), 0.0)


@case(check_type="edge")
def not_square_is_not_orthogonal(solution):
    check.value(float(solution.is_orthogonal([[1, 0], [0, 1], [0, 0]])), 0.0)


@case(check_type="shape")
def returns_a_single_bool(solution):
    out = solution.is_orthogonal(np.eye(2))
    check.shape(out, ())
    check.value(float(isinstance(out, bool)), 1.0)
