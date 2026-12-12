import numpy as np
from nopelo_testing import case, check


@case()
def points_uphill_for_a_hill(solution):
    check.value(solution.gradient(lambda v: -(v[0] ** 2 + v[1] ** 2), [1, 1]), [-2, -2])


@case()
def uses_the_given_step(solution):
    # Central difference of x^3 per coordinate: 3x^2 + h^2, so [3.01, 12.01] at (1, 2) with h = 0.1.
    check.value(solution.gradient(lambda v: v[0] ** 3 + v[1] ** 3, [1, 2], h=0.1), [3.01, 12.01])


@case()
def flat_function_has_zero_gradient(solution):
    check.value(solution.gradient(lambda v: 5.0, [1, 2, 3]), [0, 0, 0])


@case()
def mixed_terms(solution):
    check.value(solution.gradient(lambda v: v[0] ** 2 * v[1] + np.sin(v[1]), [2, 0.5]), [2, 4 + np.cos(0.5)], rtol=1e-4)


@case()
def input_is_not_changed(solution):
    p = np.array([1.0, 2.0])
    solution.gradient(lambda v: v[0] * v[1], p)
    check.value(p, [1, 2])


@case(check_type="shape")
def one_entry_per_input(solution):
    check.shape(solution.gradient(lambda v: v.sum(), np.ones(5)), (5,))


@case(check_type="edge")
def table_raises(solution):
    check.raises(lambda: solution.gradient(lambda v: 0.0, [[1.0, 2.0], [3.0, 4.0]]), ValueError)


@case(check_type="edge")
def empty_raises(solution):
    check.raises(lambda: solution.gradient(lambda v: 0.0, []), ValueError)
