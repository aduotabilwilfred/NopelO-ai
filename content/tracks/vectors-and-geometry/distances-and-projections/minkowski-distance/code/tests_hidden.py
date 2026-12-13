import numpy as np
from nopelo_testing import case, check


@case()
def p_two_is_the_euclidean_distance(solution):
    check.value(solution.minkowski_distance([0.0, 0.0], [3.0, -4.0], 2), 5.0)
    a = np.array([1.0, 2.0, 3.0]); b = np.array([-1.0, 0.5, 4.0])
    check.value(solution.minkowski_distance(a, b, 2), np.linalg.norm(a - b))


@case()
def differences_are_taken_in_absolute_value(solution):
    check.value(solution.minkowski_distance([5.0, 0.0], [0.0, 5.0], 1), 10.0)
    check.value(solution.minkowski_distance([5.0], [0.0], 3), 5.0)


@case()
def p_three(solution):
    check.value(solution.minkowski_distance([0.0, 0.0], [1.0, 2.0], 3), 9.0 ** (1 / 3))


@case()
def a_larger_p_never_gives_a_larger_distance(solution):
    a = np.array([0.0, 1.0, 2.0]); b = np.array([2.0, -1.0, 5.0])
    d1, d2, d4, dinf = (solution.minkowski_distance(a, b, p) for p in (1, 2, 4, np.inf))
    check.value(bool(d1 >= d2 >= d4 >= dinf), True)


@case()
def the_distance_to_itself_is_zero(solution):
    check.value(solution.minkowski_distance([1.0, 2.0], [1.0, 2.0], 1.5), 0.0)
    check.value(solution.minkowski_distance([1.0, 2.0], [1.0, 2.0], np.inf), 0.0)


@case()
def a_fractional_order(solution):
    check.value(solution.minkowski_distance([0.0, 0.0], [4.0, 9.0], 1.5), (8.0 + 27.0) ** (1 / 1.5))


@case()
def the_result_is_a_python_float(solution):
    check.value(isinstance(solution.minkowski_distance([0.0], [1.0], 2), float), True)


@case(check_type="edge")
def an_order_below_one_raises(solution):
    check.raises(lambda: solution.minkowski_distance([0.0, 1.0], [1.0, 0.0], 0.5), ValueError)


@case(check_type="edge")
def a_length_one_array_does_not_broadcast(solution):
    check.raises(lambda: solution.minkowski_distance([0.0, 1.0, 2.0], [1.0], 2), ValueError)
