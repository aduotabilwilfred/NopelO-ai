import numpy as np
from nopelo_testing import case, check


@case()
def only_the_first_cell_matches(solution):
    # Top-left is 0.4 * 0.5 = 0.2, but the other cells are not products.
    check.value(solution.is_independent([[0.2, 0.1, 0.1], [0.3, 0.3, 0.0]]), False)


@case()
def three_by_three_independent(solution):
    J = np.outer([0.2, 0.3, 0.5], [0.1, 0.6, 0.3])
    check.value(solution.is_independent(J), True)


@case()
def respects_the_tolerance(solution):
    J = np.array([[0.12, 0.18], [0.28, 0.42]]) + np.array([[1e-4, -1e-4], [-1e-4, 1e-4]])
    check.value(solution.is_independent(J, tol=1e-3), True)
    check.value(solution.is_independent(J, tol=1e-9), False)


@case()
def returns_a_python_bool(solution):
    check.value(type(solution.is_independent([[0.25, 0.25], [0.25, 0.25]])) is bool, True)


@case(check_type="edge")
def probabilities_must_add_to_one(solution):
    check.raises(lambda: solution.is_independent([[0.5, 0.5], [0.5, 0.5]]), ValueError)


@case(check_type="edge")
def negative_probability_raises(solution):
    check.raises(lambda: solution.is_independent([[1.2, -0.2], [0.0, 0.0]]), ValueError)


@case(check_type="edge")
def one_dimensional_raises(solution):
    check.raises(lambda: solution.is_independent([0.5, 0.5]), ValueError)
