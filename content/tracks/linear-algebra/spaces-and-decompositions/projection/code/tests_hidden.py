import numpy as np
from nopelo_testing import case, check


@case()
def perpendicular_gives_zero(solution):
    check.value(solution.project([0, 5], [3, 0]), [0, 0])


@case()
def opposite_direction_flips(solution):
    check.value(solution.project([1, 0], [-2, 0]), [1, 0])


@case()
def three_dimensions(solution):
    check.value(solution.project([1, 2, 3], [1, 1, 0]), [1.5, 1.5, 0])


@case()
def leftover_is_perpendicular(solution):
    b = np.array([3.0, 1.0, 2.0])
    a = np.array([1.0, 2.0, -1.0])
    check.value(float(np.dot(b - solution.project(b, a), a)), 0.0)


@case(check_type="shape")
def returns_a_vector(solution):
    check.shape(solution.project([1, 2, 3], [1, 0, 0]), (3,))


@case(check_type="edge")
def zero_vector_raises(solution):
    check.raises(lambda: solution.project([1, 2], [0, 0]), ValueError)


@case(check_type="edge")
def length_mismatch_raises(solution):
    check.raises(lambda: solution.project([1, 2, 3], [1, 2]), ValueError)
