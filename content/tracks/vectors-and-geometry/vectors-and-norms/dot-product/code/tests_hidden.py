import numpy as np
from nopelo_testing import case, check


@case()
def orthogonal_3d(solution):
    check.value(solution.dot(np.array([1.0, 0.0, 0.0]), np.array([0.0, 5.0, 2.0])), 0.0)


@case()
def zero_vector(solution):
    check.value(solution.dot(np.zeros(4), np.array([1.0, 2.0, 3.0, 4.0])), 0.0)


@case()
def decimals_within_tolerance(solution):
    check.value(solution.dot([0.1, 0.2, 0.3], [0.4, 0.5, 0.6]), 0.32)


@case(check_type="stability")
def large_values_stay_finite(solution):
    check.finite(solution.dot([1e150, 1e150], [1e150, 1e150]))


@case(check_type="shape")
def returns_a_single_number(solution):
    check.shape(solution.dot(np.ones(5), np.ones(5)), ())


@case(check_type="edge")
def mismatched_lengths_raise(solution):
    check.raises(lambda: solution.dot([1, 2, 3], [1, 2]), ValueError)
